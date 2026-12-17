"""Non-destructive live tests against one disposable PostgreSQL cluster.

Run from backend/ with python -m tests.postgres_smoke --bin PATH_TO_PG_BIN.
Only tools in the requested bin directory and the new instance are used.
"""
import argparse
import os
import secrets
import shutil
import socket
import subprocess
import tempfile
from contextlib import contextmanager
from pathlib import Path
from unittest import TestCase

import psycopg

from tiecheng.config import Settings
from tiecheng.storage import connect, is_ready, migrate, seed
from .test_api import FEATURES, request, serving


def free_port():
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        return sock.getsockname()[1]


class TestInstance:
    def __init__(self, bin_dir, root):
        self.bin_dir = bin_dir.resolve(strict=True)
        self.root = root
        self.data = root / "data"
        self.port = free_port()
        self.running = False

    def tool(self, name, *args):
        cmd = self.bin_dir / (name + (".exe" if os.name == "nt" else ""))
        with (self.root / "commands.log").open("ab") as log:
            result = subprocess.run(
                [str(cmd), *map(str, args)], cwd=self.root, stdin=subprocess.DEVNULL,
                stdout=log, stderr=subprocess.STDOUT, timeout=70,
                creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
            )
        if result.returncode:
            # No connection strings, credentials or fixture rows are passed to the log.
            tail = (self.root / "commands.log").read_text("utf-8", errors="replace")[-900:]
            raise RuntimeError(f"{name} failed ({result.returncode}): {tail}")

    def initialize(self):
        password = secrets.token_hex(24)
        private = self.root / "init.pass"
        with private.open("x", encoding="ascii") as f:
            f.write(password + "\n")
        self.tool("initdb", "-D", self.data, "-U", "b01_test", "-E", "UTF8", "--no-locale",
                  "--auth=scram-sha-256", "--pwfile", private)
        private.unlink()
        # Do not inherit a machine-wide listening address or write outside the test folder.
        with (self.data / "postgresql.conf").open("a", encoding="ascii") as f:
            f.write(f"\nlisten_addresses = '127.0.0.1'\nport = {self.port}\nunix_socket_directories = ''\n")
        self.start()
        with psycopg.connect(host="127.0.0.1", hostaddr="127.0.0.1", port=self.port, dbname="postgres",
                             user="b01_test", password=password, autocommit=True, sslmode="disable",
                             connect_timeout=3) as admin:
            actual = Path(admin.execute("SHOW data_directory").fetchone()[0])
            if not actual.samefile(self.data):
                raise RuntimeError("Unexpected database instance")
            admin.execute("CREATE DATABASE tiecheng_b01")
        return Settings(environment="test", database_url=(
            f"postgresql://b01_test:{password}@127.0.0.1:{self.port}/tiecheng_b01"
        ))

    def start(self):
        self.tool("pg_ctl", "-D", self.data, "-l", self.root / "postgres.log", "-t", "35", "-w", "start")
        self.running = True

    def stop(self):
        if self.running:
            self.tool("pg_ctl", "-D", self.data, "-m", "fast", "-t", "35", "-w", "stop")
            self.running = False


@contextmanager
def disposable(bin_dir):
    # No user-provided data directory and no drop/truncate operation.
    parent = Path(tempfile.gettempdir()).resolve()
    root = Path(tempfile.mkdtemp(prefix="tiecheng-b01-", dir=parent)).resolve()
    instance = TestInstance(bin_dir, root)
    try:
        yield instance, instance.initialize()
    finally:
        instance.stop()
        if (instance.data / "postmaster.pid").exists():
            raise RuntimeError("PostgreSQL shutdown unconfirmed. Retained " + str(root))
        if root.parent != parent or not root.name.startswith("tiecheng-b01-") or root.resolve() != root:
            raise RuntimeError("Unexpected temporary path")
        shutil.rmtree(root)
        print("PASS removed only the newly created test instance")


def exercise(instance, settings, classes):
    check = TestCase()
    with serving(settings) as port:
        def verify(ready):
            check.assertEqual(request(port, "/health/live")[0], 200)
            status, _, probe = request(port, "/health/ready")
            check.assertEqual(status, 200 if ready else 503)
            status, _, cap = request(port, "/capabilities")
            check.assertEqual(status, 200 if ready else 503)
            if ready:
                check.assertEqual(probe["data"]["status"], "ready")
                check.assertEqual(cap["data"]["capabilities"], dict.fromkeys(FEATURES, False))
            else:
                check.assertEqual(cap["error"]["code"], "NOT_READY")
                check.assertTrue(cap["error"]["retryable"])
            if classes:
                subprocess.run(["java", "-cp", str(classes), "cn.tiecheng.atlas.CloudProbeTest",
                                str(port), str(status)], check=True, timeout=15)

        verify(False)
        print("PASS empty database: live 200, ready and capabilities 503")
        check.assertEqual(migrate(settings), 1)
        check.assertEqual(migrate(settings), 0)
        check.assertEqual(seed(settings), 2)
        check.assertEqual(seed(settings), 0)
        with connect(settings) as db:
            check.assertEqual(db.execute("SELECT count(*) FROM tc_b01.local_fixtures").fetchone()[0], 2)
        verify(True)
        print("PASS migrations 1/0, seed 2/0, ready 200 and five disabled capabilities")
        instance.stop()
        verify(False)
        print("PASS stopped PostgreSQL: live 200, ready and capabilities 503")
        instance.start()
        verify(True)
        print("PASS restored PostgreSQL: ready and capabilities 200 without restarting API")
        with connect(settings) as db:
            db.execute("UPDATE tc_b01.migrations SET checksum='changed' WHERE version=1")
        check.assertFalse(is_ready(settings))
        with check.assertRaises(ValueError):
            migrate(settings)
        verify(False)
        print("PASS altered migration rejected and readiness withdrawn")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--bin", type=Path, required=True, help="folder containing initdb and pg_ctl")
    parser.add_argument("--client-classes", type=Path)
    parser.add_argument("--demo", action="store_true", help="temporary API at 127.0.0.1:8787 until Ctrl+C")
    args = parser.parse_args()
    with disposable(args.bin) as (instance, settings):
        if args.demo:
            import uvicorn
            from tiecheng.api import create_app
            migrate(settings)
            seed(settings)
            try:
                uvicorn.run(create_app(settings), host="127.0.0.1", port=8787, access_log=False,
                            proxy_headers=False, server_header=False, ws="none")
            except KeyboardInterrupt:
                pass
        else:
            exercise(instance, settings, args.client_classes)


if __name__ == "__main__":
    main()

"""HTTP contract tests. Bind only an ephemeral IPv4 loopback socket."""
import http.client
import json
import socket
import threading
import time
import unittest
import uuid
from contextlib import contextmanager
from datetime import datetime
from pathlib import Path
from unittest.mock import patch

HERE = Path(__file__).resolve().parents[1]
PREFIX = "/api/v1"
FEATURES = {"account", "sync", "ai", "entitlements", "orders"}


@contextmanager
def serving(settings):
    import uvicorn
    from tiecheng.api import create_app

    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        server = uvicorn.Server(uvicorn.Config(
            create_app(settings), log_level="critical", access_log=False, proxy_headers=False,
        ))
        thread = threading.Thread(target=server.run, kwargs={"sockets": [sock]}, daemon=True)
        thread.start()
        try:
            deadline = time.monotonic() + 10
            while not server.started:
                if not thread.is_alive() or time.monotonic() > deadline:
                    raise RuntimeError("Test listener failed to start")
                time.sleep(0.03)
            yield sock.getsockname()[1]
        finally:
            server.should_exit = True
            thread.join(10)
            if thread.is_alive():
                raise RuntimeError("Test listener did not stop")


def request(port, path, headers=None, method="GET"):
    conn = http.client.HTTPConnection("127.0.0.1", port, timeout=8)
    try:
        conn.request(method, PREFIX + path, headers=headers or {})
        response = conn.getresponse()
        return response.status, response.headers, json.loads(response.read())
    finally:
        conn.close()


class ContractTests(unittest.TestCase):
    def setUp(self):
        self.assertTrue((HERE / "tiecheng" / "api.py").is_file(), "B01 has no API entry point")
        from tiecheng.config import Settings
        self.settings = Settings.from_env({})

    def test_offline_contract(self):
        with serving(self.settings) as port:
            for path, expected in [("/health/live", 200), ("/health/ready", 503),
                                   ("/capabilities", 503), ("/account", 404)]:
                rid = str(uuid.uuid4())
                status, headers, body = request(port, path, {"X-Request-ID": rid})
                self.assertEqual(status, expected)
                self.assertEqual(body["request_id"], rid)
                self.assertEqual(headers["X-Request-ID"], rid)
                self.assertEqual(headers["Cache-Control"], "no-store")
                self.assertEqual(body["api_version"], "v1")
                self.assertTrue(body["time"].endswith("Z"))
                self.assertEqual(datetime.fromisoformat(body["time"].replace("Z", "+00:00")).utcoffset().total_seconds(), 0)
                if expected == 200:
                    self.assertEqual(body["data"], {"status": "live"})
                else:
                    self.assertNotIn("data", body)
                    self.assertEqual(body["error"]["retryable"], expected == 503)
            status, _, body = request(port, "/capabilities", method="POST")
            self.assertEqual((status, body["error"]["code"]), (405, "METHOD_NOT_ALLOWED"))

    def test_bad_ids_and_unexpected_errors_are_redacted(self):
        with serving(self.settings) as port:
            status, headers, body = request(port, "/health/live", {"X-Request-ID": "sensitive-example"})
            self.assertEqual((status, body["error"]["code"]), (400, "INVALID_REQUEST_ID"))
            self.assertEqual(uuid.UUID(headers["X-Request-ID"]).version, 4)
            self.assertNotIn("sensitive-example", json.dumps(body))
            with patch("tiecheng.api.is_ready", side_effect=RuntimeError("private-value")):
                status, _, body = request(port, "/capabilities")
                self.assertEqual((status, body["error"]["code"]), (500, "INTERNAL_ERROR"))
                self.assertNotIn("private-value", json.dumps(body))

    def test_only_implemented_operations_have_paths(self):
        from tiecheng.api import create_app
        app = create_app(self.settings)
        spec = app.openapi()
        self.assertEqual(set(spec["paths"]), {PREFIX + p for p in ["/health/live", "/health/ready", "/capabilities"]})
        required = set(spec["components"]["schemas"]["Capabilities"].get("required", []))
        self.assertEqual(required, FEATURES, "capability flags must all be present on the wire")
        for name, schema in spec["components"]["schemas"].items():
            if name.startswith("Success") or name == "Failure":
                self.assertIn("api_version", schema["required"])
        for item in spec["paths"].values():
            self.assertEqual(set(item), {"get"})
            self.assertIn("X-Request-ID", item["get"]["responses"]["200"]["headers"])
        self.assertEqual(spec, json.loads((HERE / "openapi.json").read_text("utf-8")))

    def test_guards_and_mock_isolation(self):
        from tiecheng.config import Settings
        from tiecheng.simulation import simulate
        for field in ["IDENTITY", "MODEL", "SMS", "PAYMENT"]:
            with self.assertRaises(ValueError):
                Settings.from_env({"TC_ENV": "production", "TC_" + field: "mock"})
            with self.assertRaises(ValueError):
                Settings.from_env({"TC_" + field: "real"})
        with self.assertRaises(ValueError):
            Settings.from_env({"TC_ENV": "prdouction"})
        with self.assertRaises(ValueError):
            Settings.from_env({"TC_MOCK_PAYMENTS": "1"})
        with self.assertRaises(ValueError):
            simulate(self.settings)
        simulated = simulate(Settings.from_env({"TC_ENV": "test", "TC_IDENTITY": "mock",
                                               "TC_MODEL": "mock", "TC_SMS": "mock", "TC_PAYMENT": "mock"}))
        self.assertEqual(set(simulated), {"identity", "model", "sms", "payment"})
        self.assertTrue(all(s["simulation"] for s in simulated.values()))
        self.assertFalse(simulated["payment"]["charged"])
        self.assertFalse(simulated["sms"]["sent"])
        with serving(self.settings) as port, patch("tiecheng.api.is_ready", return_value=True):
            status, _, body = request(port, "/capabilities")
            self.assertEqual(status, 200)
            self.assertEqual(body["data"]["capabilities"], dict.fromkeys(FEATURES, False))

    def test_no_external_database_or_unsafe_target(self):
        from tiecheng.config import Settings
        for url in ("postgresql://other.invalid/tiecheng_b01", "postgresql://127.0.0.1/postgres",
                    "postgresql://127.0.0.1/tiecheng_b01?hostaddr=192.0.2.1",
                    "postgresql://127.0.0.1:0/tiecheng_b01", "sqlite:///example"):
            with self.assertRaises(ValueError):
                Settings.from_env({"TC_DATABASE_URL": url})
        settings = Settings.from_env({"TC_DATABASE_URL": "postgresql://local:example-only@127.0.0.1:5432/tiecheng_b01"})
        self.assertNotIn("example-only", repr(settings))

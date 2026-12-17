"""Transactional migration ledger and a read-only readiness check for the local database."""
import hashlib
from pathlib import Path
from urllib.parse import unquote, urlsplit

import psycopg

from .config import Settings

MIGRATIONS = Path(__file__).resolve().parents[1] / "migrations"


def _scripts():
    scripts = {}
    for path in sorted(MIGRATIONS.glob("[0-9][0-9][0-9]_*.sql")):
        # text mode normalizes Windows checkouts to the same migration digest.
        statement = path.read_text("utf-8")
        version = int(path.name[:3])
        if version != len(scripts) + 1:
            raise ValueError("Missing or duplicate migration")
        scripts[version] = (hashlib.sha256(statement.encode()).hexdigest(), statement)
    if not scripts:
        raise ValueError("No database migrations found")
    return scripts


def connect(settings: Settings):
    if not settings.database_url:
        raise ValueError("TC_DATABASE_URL is required for database commands")
    url = urlsplit(settings.database_url)
    return psycopg.connect(
        host="127.0.0.1", hostaddr="127.0.0.1", port=url.port or 5432,
        dbname="tiecheng_b01", user=unquote(url.username or "tiecheng"),
        password=unquote(url.password) if url.password else None,
        connect_timeout=2, sslmode="disable", application_name="tiecheng_b01",
        options="-c statement_timeout=2000 -c lock_timeout=1500 -c search_path=pg_catalog",
    )


def _applied(db):
    return dict(db.execute("SELECT version, checksum FROM tc_b01.migrations ORDER BY version"))


def migrate(settings: Settings):
    scripts = _scripts()
    with connect(settings) as db:
        db.execute("SELECT pg_advisory_xact_lock(19450211)")
        db.execute("CREATE SCHEMA IF NOT EXISTS tc_b01")
        db.execute("""CREATE TABLE IF NOT EXISTS tc_b01.migrations (
            version integer PRIMARY KEY, checksum text NOT NULL,
            applied_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
        )""")
        known = _applied(db)
        if list(known) != list(scripts)[:len(known)] or any(known[v] != scripts[v][0] for v in known):
            raise ValueError("Migration history differs from the source")
        for version, (checksum, sql) in scripts.items():
            if version not in known:
                db.execute(sql)
                db.execute("INSERT INTO tc_b01.migrations(version,checksum) VALUES (%s,%s)", (version, checksum))
        return len(scripts) - len(known)


def seed(settings: Settings):
    if settings.environment not in {"local", "test"}:
        raise ValueError("No fixtures in production")
    with connect(settings) as db:
        return db.execute("""INSERT INTO tc_b01.local_fixtures(code,label)
            VALUES ('demo-passenger', '虚构旅客甲'), ('demo-route', '虚构甲站至乙站')
            ON CONFLICT(code) DO NOTHING""").rowcount


def is_ready(settings: Settings):
    if not settings.database_url:
        return False
    try:
        with connect(settings) as db:
            db.execute("SET TRANSACTION READ ONLY")
            if _applied(db) != {v: s[0] for v, s in _scripts().items()}:
                return False
            db.execute("SELECT code, label, created_at FROM tc_b01.local_fixtures LIMIT 0")
            return True
    except (psycopg.Error, OSError, ValueError):
        return False

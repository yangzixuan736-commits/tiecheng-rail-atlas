"""Local-only service configuration. Secrets are neither logged nor serialized."""
import os
from dataclasses import dataclass, field
from pathlib import Path
from urllib.parse import urlsplit

SERVICES = ("identity", "model", "sms", "payment")
KEYS = {"TC_ENV", "TC_DATABASE_URL"} | {"TC_" + key.upper() for key in SERVICES}


@dataclass(frozen=True)
class Settings:
    environment: str = "local"
    database_url: str = field(default="", repr=False)
    identity: str = "disabled"
    model: str = "disabled"
    sms: str = "disabled"
    payment: str = "disabled"

    def __post_init__(self):
        if self.environment not in {"local", "test", "production"}:
            raise ValueError("Unknown TC_ENV")
        for service in SERVICES:
            mode = getattr(self, service)
            if mode not in {"disabled", "mock"} or (mode == "mock" and self.environment == "production"):
                raise ValueError(f"Unsafe or unknown mode for {service}")
        if self.database_url:
            # Constrain both the URL and the eventual libpq connection to the local test instance.
            try:
                url = urlsplit(self.database_url)
                valid = (url.scheme == "postgresql" and url.hostname == "127.0.0.1"
                         and url.path == "/tiecheng_b01" and not url.query and not url.fragment
                         and url.port != 0 and not any(c.isspace() for c in self.database_url))
            except ValueError:
                valid = False
            if not valid:
                raise ValueError("Invalid local database target")

    @classmethod
    def from_env(cls, env):
        if any(k.startswith("TC_") and k not in KEYS for k in env):
            raise ValueError("Unknown TC_ setting")
        return cls(environment=env.get("TC_ENV") or "local",
                   database_url=env.get("TC_DATABASE_URL", ""),
                   **{s: env.get("TC_" + s.upper()) or "disabled" for s in SERVICES})


def load_settings():
    path = Path(__file__).resolve().parents[1] / "config.env"
    values = {}
    if path.exists():
        for raw in path.read_text(encoding="utf-8-sig").splitlines():
            line = raw.strip()
            if not line or line.startswith("#"):
                continue
            key, sep, value = line.partition("=")
            if not sep or key not in KEYS or key in values:
                raise ValueError("Invalid or duplicate config.env entry")
            values[key] = value.strip()
    values.update({k: v for k, v in os.environ.items() if k.startswith("TC_")})
    return Settings.from_env(values)

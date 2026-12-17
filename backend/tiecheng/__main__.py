"""python -m tiecheng {serve,migrate,seed,simulate,contract}"""
import argparse
import json
import sys

import psycopg
import uvicorn

from .api import create_app
from .config import Settings, load_settings
from .simulation import simulate
from .storage import migrate, seed


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("action", choices=("serve", "migrate", "seed", "simulate", "contract"))
    action = parser.parse_args().action
    if action == "contract":
        print(json.dumps(create_app(Settings()).openapi(), indent=2, ensure_ascii=False, sort_keys=True))
        return 0
    try:
        settings = load_settings()
        if action == "migrate":
            print("Migrations applied:", migrate(settings))
        elif action == "seed":
            print("Fixtures added:", seed(settings))
        elif action == "simulate":
            print(json.dumps(simulate(settings), ensure_ascii=False))
        else:
            uvicorn.run(create_app(settings), host="127.0.0.1", port=8787,
                        access_log=False, proxy_headers=False, server_header=False, ws="none")
        return 0
    except ValueError as exc:
        print("Configuration or migration refused:", exc, file=sys.stderr)
    except (psycopg.Error, OSError):
        print("Local storage unavailable. Check the dedicated database and migration status.", file=sys.stderr)
    return 2


if __name__ == "__main__":
    raise SystemExit(main())

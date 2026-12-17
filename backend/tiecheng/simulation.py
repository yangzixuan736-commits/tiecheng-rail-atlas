"""Deliberately unreachable from HTTP. No providers, credentials, sockets or persisted orders."""
from .config import SERVICES, Settings


def _identity():
    return {"fixture": "demo-passenger", "authenticated": False}


def _model():
    return {"text": "离线演示，不提供车次或票价。", "billed": False}


def _sms():
    return {"sent": False, "channel": "memory"}


def _payment():
    return {"charged": False, "amount_fen": 0, "state": "simulation_only"}


def simulate(settings: Settings):
    if settings.environment not in ("test", "local"):
        raise ValueError("Simulation is disabled in production")
    providers = dict(identity=_identity, model=_model, sms=_sms, payment=_payment)
    results = {k: {"simulation": True, **providers[k]()} for k in SERVICES if getattr(settings, k) == "mock"}
    if not results:
        raise ValueError("No simulation enabled")
    return results

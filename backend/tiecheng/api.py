"""Loopback-only read endpoints. No contact with the database on import or startup."""
from datetime import datetime, timezone
from uuid import UUID, uuid4

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException

from .config import Settings
from .contract import Capabilities, Client, Error, Failure, Probe, Success
from .storage import is_ready

PREFIX = "/api/v1"
ERRORS = {
    400: ("INVALID_REQUEST_ID", "请求标识格式无效"),
    404: ("NOT_FOUND", "接口未开放"),
    405: ("METHOD_NOT_ALLOWED", "不支持该请求方式"),
    500: ("INTERNAL_ERROR", "服务暂时异常"),
    503: ("NOT_READY", "服务尚未就绪"),
}
HEADERS = {
    "X-Request-ID": {"description": "UUID v4", "schema": {"type": "string", "format": "uuid"}},
    "Cache-Control": {"schema": {"type": "string", "const": "no-store"}},
}
META = {"parameters": [{
    "name": "X-Request-ID", "in": "header", "required": False,
    "description": "Optional canonical UUID v4. Invalid input is replaced and rejected.",
    "schema": {"type": "string", "format": "uuid"},
}]}


def responses(*statuses):
    return {200: {"headers": HEADERS}, **{
        s: {"model": Failure, "description": ERRORS[s][0], "headers": HEADERS}
        for s in (400, 404, 405, 500, *statuses)
    }}


def stamp(req):
    return {"request_id": req.state.request_id, "time": datetime.now(timezone.utc)}


def failure(req, status):
    code, message = ERRORS[status]
    body = Failure(**stamp(req), error=Error(code=code, message=message, retryable=status >= 500))
    return JSONResponse(body.model_dump(mode="json"), status_code=status)


def create_app(settings: Settings):
    app = FastAPI(
        title="铁程 · 本地服务", version="1.0.0", openapi_url=None, redirect_slashes=False,
        description="Only the three documented GET routes are public. No tokens or user data are required.",
    )

    @app.middleware("http")
    async def identify(req: Request, call_next):
        req.state.request_id = uuid4()
        raw = req.headers.getlist("x-request-id")
        try:
            if raw:
                value = UUID(raw[0])
                if len(raw) != 1 or value.version != 4 or str(value) != raw[0]:
                    raise ValueError
                req.state.request_id = value
        except ValueError:
            response = failure(req, 400)
        else:
            try:
                response = await call_next(req)
            except Exception:
                # Never expose or log connection strings, request data or exception text.
                response = failure(req, 500)
        response.headers["X-Request-ID"] = str(req.state.request_id)
        response.headers["Cache-Control"] = "no-store"
        return response

    @app.exception_handler(HTTPException)
    async def http_error(req: Request, exc: HTTPException):
        response = failure(req, exc.status_code if exc.status_code in ERRORS else 500)
        if exc.status_code == 405:
            response.headers["Allow"] = "GET"
        return response

    @app.get(PREFIX + "/health/live", response_model=Success[Probe], responses=responses(), openapi_extra=META)
    def live(req: Request):
        return Success(**stamp(req), data=Probe(status="live"))

    @app.get(PREFIX + "/health/ready", response_model=Success[Probe], responses=responses(503), openapi_extra=META)
    def ready(req: Request):
        if not is_ready(settings):
            return failure(req, 503)
        return Success(**stamp(req), data=Probe(status="ready"))

    @app.get(PREFIX + "/capabilities", response_model=Success[Client], responses=responses(503), openapi_extra=META)
    def capabilities(req: Request):
        if not is_ready(settings):
            return failure(req, 503)
        return Success(**stamp(req), data=Client(capabilities=Capabilities()))

    return app

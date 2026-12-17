"""Versioned public surface. B01 exposes no authenticated or write operations."""
from datetime import datetime
from typing import Generic, Literal, TypeVar
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

T = TypeVar("T")


class Record(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True, json_schema_serialization_defaults_required=True)


class Envelope(Record):
    api_version: Literal["v1"] = "v1"
    request_id: UUID
    time: datetime = Field(description="UTC, RFC 3339, Z suffix")


class Success(Envelope, Generic[T]):
    data: T


class Probe(Record):
    status: Literal["live", "ready"]


class Capabilities(Record):
    # Only implemented business operations may opt in, never a local simulator.
    account: Literal[False] = Field(default=False, description="账号身份与会话")
    sync: Literal[False] = Field(default=False, description="个人行程同步与冲突")
    ai: Literal[False] = Field(default=False, description="托管模型调用与计量")
    entitlements: Literal[False] = Field(default=False, description="商品使用权与有效期")
    orders: Literal[False] = Field(default=False, description="订单、结算与退款")


class Client(Record):
    capabilities: Capabilities


class Error(Record):
    code: Literal["INVALID_REQUEST_ID", "NOT_FOUND", "METHOD_NOT_ALLOWED", "NOT_READY", "INTERNAL_ERROR"]
    message: str
    retryable: bool


class Failure(Envelope):
    error: Error

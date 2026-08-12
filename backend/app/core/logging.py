import logging
import os
from collections.abc import Callable
from typing import Any

from fastapi import Request

LOG_FORMAT = os.getenv("LOG_FORMAT", "structured")
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO").upper()


class _StructuredFormatter(logging.Formatter):
    def format(self, record: logging.LogRecord) -> str:
        base: dict[str, Any] = {
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
        }
        if record.exc_info and record.exc_info[0]:
            base["exception"] = self.formatException(record.exc_info)
        # Include any extras passed via logger.info(..., extra={...})
        for key in (
            "request_id",
            "method",
            "path",
            "status_code",
            "duration_ms",
            "client_host",
            "user_id",
        ):
            value = getattr(record, key, None)
            if value is not None:
                base[key] = value
        return _compact_json(base)


def _compact_json(data: dict[str, Any]) -> str:
    import json

    return json.dumps(data, default=str, separators=(",", ":"))


def _build_handler(stream=None) -> logging.Handler:
    handler = logging.StreamHandler(stream)
    handler.setLevel(getattr(logging, LOG_LEVEL, logging.INFO))
    if LOG_FORMAT == "structured":
        handler.setFormatter(_StructuredFormatter())
    else:
        handler.setFormatter(
            logging.Formatter(
                "%(asctime)s | %(levelname)-5s | %(name)s | %(message)s",
                datefmt="%Y-%m-%dT%H:%M:%S%z",
            )
        )
    return handler


def setup_logging() -> None:
    root = logging.getLogger()
    root.setLevel(getattr(logging, LOG_LEVEL, logging.INFO))
    if not root.handlers:
        root.addHandler(_build_handler())
    # Reduce noisy loggers
    for noisy in ("uvicorn.access", "httpx"):
        logging.getLogger(noisy).setLevel(logging.WARNING)


def get_logger(name: str) -> logging.Logger:
    return logging.getLogger(name)


def get_request_logger(request: Request | None = None) -> logging.Logger:
    logger = logging.getLogger("app.request")
    logger.propagate = False
    if not logger.handlers:
        logger.addHandler(_build_handler())
    if request is not None:
        request_id: str = getattr(request.state, "request_id", "unknown")
        logger = logging.LoggerAdapter(logger, extra={"request_id": request_id})
        return logger  # type: ignore[return-value]
    return logger


def request_logger_factory(request: Request) -> Callable[[], logging.Logger]:
    """Return a callable suitable for use in dependency-injected helpers."""
    request_id: str = getattr(request.state, "request_id", "unknown")

    def _get() -> logging.Logger:
        return logging.getLogger("app.request")

    _get.request_id = request_id  # type: ignore[attr-defined]
    return _get

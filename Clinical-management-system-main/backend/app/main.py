from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.core.config import settings
from app.core.security import validate_jwt_secret
from app.middleware import LoginRateLimiter, RequestIdMiddleware, SecurityHeadersMiddleware, TimingMiddleware


def create_app() -> FastAPI:
    validate_jwt_secret(settings.JWT_SECRET)
    from app.core.logging import setup_logging
    setup_logging()

    app = FastAPI(title="Henvora API", version="0.1.0")

    app.add_middleware(SecurityHeadersMiddleware)
    app.add_middleware(RequestIdMiddleware)
    app.add_middleware(TimingMiddleware)
    app.add_middleware(LoginRateLimiter)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[origin.strip() for origin in settings.CORS_ORIGINS.split(",") if origin.strip()],
        allow_credentials=True,
        allow_methods=["GET", "POST", "PATCH", "DELETE"],
        allow_headers=["Authorization", "Content-Type"],
    )

    @app.get("/health")
    def health():
        return {"status": "ok"}

    from app.api.v1.router import api_router
    from app.database import Base, engine
    from app.models.user import User  # noqa: F401
    from app.models.patient import Patient  # noqa: F401

    app.include_router(api_router, prefix="/api/v1")

    if settings.ENV == "development":
        Base.metadata.create_all(bind=engine)

    return app


app = create_app()


@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(request, exc):
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": {"code": "HTTP_ERROR", "message": str(exc.detail)}},
    )

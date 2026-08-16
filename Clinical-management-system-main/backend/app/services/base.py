from __future__ import annotations

from datetime import datetime
from typing import Any
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.logging import get_logger


class BaseService:
    model: type | None = None
    _logger_name: str = "app.services"

    def __init__(self, db: Session) -> None:
        self.db = db
        self.logger = get_logger(self._logger_name)

    def get_by_id(self, model_id: Any, *, include_deleted: bool = False):
        assert self.model is not None, "model must be set on subclass"
        if not isinstance(model_id, UUID):
            try:
                model_id = UUID(str(model_id))
            except (ValueError, TypeError):
                return None
        stmt = select(self.model).where(self.model.id == model_id)
        if not include_deleted:
            stmt = stmt.where(self.model.deleted_at.is_(None))
        return self.db.execute(stmt).scalar_one_or_none()

    def list(self, *, limit: int = 100, include_deleted: bool = False):
        assert self.model is not None, "model must be set on subclass"
        stmt = select(self.model)
        if not include_deleted:
            stmt = stmt.where(self.model.deleted_at.is_(None))
        stmt = stmt.limit(min(limit, 500))
        return self.db.execute(stmt).scalars().all()

    def create(self, payload: dict[str, Any], created_by_id: Any | None = None) -> Any:
        assert self.model is not None, "model must be set on subclass"
        if created_by_id is not None and "created_by_id" not in payload and hasattr(self.model, "created_by_id"):
            payload = {**payload, "created_by_id": created_by_id}
        instance = self.model(**payload)
        self.db.add(instance)
        self.db.commit()
        self.db.refresh(instance)
        self.logger.info("created %s id=%s", self.model.__tablename__, instance.id, extra={"user_id": getattr(instance, "created_by_id", None)})
        return instance

    def update(self, model_id: Any, payload: dict[str, Any], updated_by_id: Any | None = None) -> Any | None:
        instance = self.get_by_id(model_id)
        if not instance:
            return None
        for key, value in payload.items():
            setattr(instance, key, value)
        if updated_by_id is not None:
            instance.updated_by_id = updated_by_id
        self.db.add(instance)
        self.db.commit()
        self.db.refresh(instance)
        self.logger.info("updated %s id=%s", self.model.__tablename__, instance.id, extra={"user_id": updated_by_id})
        return instance

    def delete(self, model_id: Any) -> Any | None:
        instance = self.get_by_id(model_id, include_deleted=True)
        if not instance:
            return None
        instance.deleted_at = datetime.utcnow()
        self.db.add(instance)
        self.db.commit()
        self.logger.info("soft_deleted %s id=%s", self.model.__tablename__, instance.id)
        return instance

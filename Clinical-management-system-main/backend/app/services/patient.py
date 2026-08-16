from __future__ import annotations

from typing import Any
from uuid import UUID

from sqlalchemy import select, or_
from sqlalchemy.orm import Session

from app.core.logging import get_logger
from app.models.patient import Patient
from app.schemas.patient import PatientCreate, PatientUpdate
from app.services.base import BaseService


class PatientService(BaseService):
    model = Patient
    _logger_name = "app.services.patient"

    def __init__(self, db: Session) -> None:
        super().__init__(db)
        self.logger = get_logger(self._logger_name)

    def create(self, payload: PatientCreate, created_by_id: Any) -> Patient:
        self.logger.info("creating patient for user=%s", created_by_id, extra={"user_id": created_by_id})
        return super().create(payload.model_dump(), created_by_id=created_by_id)

    def list(self, *, limit: int = 100) -> list[Patient]:
        self.logger.debug("listing patients limit=%s", limit)
        return super().list(limit=limit)

    def get(self, patient_id: str) -> Patient | None:
        self.logger.debug("getting patient id=%s", patient_id)
        try:
            model_uuid = UUID(patient_id)
        except (ValueError, TypeError):
            return None
        return self.get_by_id(model_uuid)

    def update(self, patient_id: str, payload: PatientUpdate) -> Patient | None:
        patient = self.get(patient_id)
        if not patient:
            self.logger.warning("update failed: patient not found id=%s", patient_id)
            return None
        self.logger.info("updating patient id=%s", patient_id, extra={"user_id": getattr(patient, "created_by_id", None)})
        return super().update(patient.id, payload.model_dump(exclude_unset=True), updated_by_id=getattr(patient, "created_by_id", None))

    def delete(self, patient_id: str) -> Patient | None:
        patient = self.get(patient_id)
        if not patient:
            self.logger.warning("delete failed: patient not found id=%s", patient_id)
            return None
        self._delete(patient)
        return patient

    def search(self, query: str, *, limit: int = 50) -> list[Patient]:
        if not query:
            return []
        pattern = f"%{query}%"
        stmt = (
            select(self.model)
            .where(
                self.model.deleted_at.is_(None),
                or_(
                    self.model.first_name.ilike(pattern),
                    self.model.last_name.ilike(pattern),
                    self.model.email.ilike(pattern),
                    self.model.phone.ilike(pattern),
                ),
            )
            .limit(min(limit, 200))
        )
        results = self.db.execute(stmt).scalars().all()
        self.logger.debug("patient search query=%s count=%s", query, len(results))
        return results

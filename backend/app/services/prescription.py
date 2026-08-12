from __future__ import annotations

from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.logging import get_logger
from app.models.prescription import Medicine, Prescription, PrescriptionItem, Supplier
from app.schemas.prescription import MedicineCreate, PrescriptionCreate, SupplierCreate
from app.services.base import BaseService


class MedicineService(BaseService):
    model = Medicine
    _logger_name = "app.services.medicine"

    def create(self, payload: MedicineCreate, created_by_id: Any) -> Medicine:
        return super().create(payload.model_dump(), created_by_id=created_by_id)

    def list(self, *, limit: int = 100):
        return super().list(limit=limit)

    def get(self, medicine_id: str):
        try:
            from uuid import UUID
            return self.get_by_id(UUID(medicine_id))
        except (ValueError, TypeError):
            return None


class SupplierService(BaseService):
    model = Supplier
    _logger_name = "app.services.supplier"

    def create(self, payload: SupplierCreate, created_by_id: Any) -> Supplier:
        return super().create(payload.model_dump(), created_by_id=created_by_id)

    def list(self, *, limit: int = 100):
        return super().list(limit=limit)


class PrescriptionService(BaseService):
    model = Prescription
    _logger_name = "app.services.prescription"

    def create(self, payload: PrescriptionCreate, created_by_id: Any) -> Prescription:
        prescription = self.model(
            patient_id=payload.patient_id,
            physician_id=payload.physician_id,
            notes=payload.notes,
            created_by_id=created_by_id,
        )
        self.db.add(prescription)
        self.db.flush()
        for item in payload.items:
            self.db.add(
                PrescriptionItem(
                    prescription_id=prescription.id,
                    medicine_id=item.medicine_id,
                    dosage=item.dosage,
                    frequency=item.frequency,
                    duration=item.duration,
                    instructions=item.instructions,
                    quantity=item.quantity,
                    unit_price=item.unit_price,
                )
            )
        self.db.commit()
        self.db.refresh(prescription)
        self.logger.info("created prescription id=%s", prescription.id, extra={"user_id": created_by_id})
        return prescription

    def list(self, *, limit: int = 100) -> list[Prescription]:
        return super().list(limit=limit)

    def get(self, prescription_id: str) -> Prescription | None:
        try:
            from uuid import UUID
            return self.get_by_id(UUID(prescription_id))
        except (ValueError, TypeError):
            return None

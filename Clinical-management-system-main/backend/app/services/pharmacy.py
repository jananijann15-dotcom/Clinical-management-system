from __future__ import annotations

from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.logging import get_logger
from app.models.prescription import Inventory, InventoryMovement, Medicine, Supplier
from app.schemas.prescription import MedicineCreate, SupplierCreate
from app.services.base import BaseService


class PharmacyService(BaseService):
    model = Medicine
    _logger_name = "app.services.pharmacy"

    def list_medicines(self, *, limit: int = 100) -> list[Medicine]:
        return super().list(limit=limit)

    def create_medicine(self, payload: MedicineCreate, created_by_id: Any) -> Medicine:
        return super().create(payload.model_dump(), created_by_id=created_by_id)


class SupplierService(BaseService):
    model = Supplier
    _logger_name = "app.services.supplier"

    def list_suppliers(self, *, limit: int = 100) -> list[Supplier]:
        return super().list(limit=limit)

    def create_supplier(self, payload: SupplierCreate, created_by_id: Any) -> Supplier:
        return super().create(payload.model_dump(), created_by_id=created_by_id)


class InventoryService(BaseService):
    model = Inventory
    _logger_name = "app.services.inventory"

    def list_inventory(self, *, limit: int = 100) -> list[Inventory]:
        return super().list(limit=limit)

    def create_movement(self, inventory_id: str, quantity_change: int, reason: str | None, created_by_id: Any) -> InventoryMovement:
        movement = InventoryMovement(
            inventory_id=inventory_id,
            quantity_change=quantity_change,
            reason=reason,
            created_by_id=created_by_id,
        )
        self.db.add(movement)
        self.db.commit()
        self.db.refresh(movement)
        self.logger.info("created inventory movement id=%s", movement.id, extra={"user_id": created_by_id})
        return movement

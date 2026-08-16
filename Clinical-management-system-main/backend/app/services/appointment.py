from __future__ import annotations

from datetime import datetime
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.logging import get_logger
from app.models.medical import Appointment, AppointmentStatus
from app.schemas.medical import AppointmentCreate, AppointmentUpdate
from app.services.base import BaseService


class AppointmentService(BaseService):
    model = Appointment
    _logger_name = "app.services.appointment"

    ALLOWED_TRANSITIONS: dict[AppointmentStatus, set[AppointmentStatus]] = {
        AppointmentStatus.pending: {AppointmentStatus.approved, AppointmentStatus.cancelled, AppointmentStatus.no_show},
        AppointmentStatus.approved: {AppointmentStatus.confirmed, AppointmentStatus.cancelled, AppointmentStatus.no_show},
        AppointmentStatus.confirmed: {AppointmentStatus.in_progress, AppointmentStatus.cancelled, AppointmentStatus.no_show},
        AppointmentStatus.in_progress: {AppointmentStatus.completed, AppointmentStatus.cancelled},
        AppointmentStatus.completed: set(),
        AppointmentStatus.cancelled: set(),
        AppointmentStatus.no_show: set(),
    }

    def __init__(self, db: Session) -> None:
        super().__init__(db)
        self.logger = get_logger(self._logger_name)

    def create(self, payload: AppointmentCreate, created_by_id: Any) -> Appointment:
        self._check_overlap(payload.physician_id, payload.scheduled_at)
        return super().create(payload.model_dump(), created_by_id=created_by_id)

    def _check_overlap(self, physician_id: Any, scheduled_at: datetime) -> None:
        stmt = (
            select(self.model)
            .where(
                self.model.physician_id == physician_id,
                self.model.scheduled_at == scheduled_at,
                self.model.deleted_at.is_(None),
                self.model.status.in_([
                    AppointmentStatus.pending,
                    AppointmentStatus.approved,
                    AppointmentStatus.confirmed,
                    AppointmentStatus.in_progress,
                ]),
            )
            .limit(1)
        )
        existing = self.db.execute(stmt).scalar_one_or_none()
        if existing:
            raise ValueError("Double booking detected for this physician at this time.")

    def update_status(self, appointment_id: str, new_status: AppointmentStatus) -> Appointment | None:
        appointment = self.get_by_id(appointment_id)
        if not appointment:
            return None
        allowed = self.ALLOWED_TRANSITIONS.get(appointment.status, set())
        if new_status not in allowed:
            raise ValueError(f"Invalid status transition from {appointment.status} to {new_status}")
        appointment.status = new_status
        self.db.add(appointment)
        self.db.commit()
        self.db.refresh(appointment)
        self.logger.info("updated appointment status id=%s %s->%s", appointment_id, appointment.status, new_status)
        return appointment

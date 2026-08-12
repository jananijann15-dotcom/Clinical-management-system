from pydantic import BaseModel
from datetime import date, datetime
from uuid import UUID
from app.models.medical import AppointmentStatus


class MedicalRecordBase(BaseModel):
    diagnosis: str | None = None
    notes: str | None = None


class MedicalRecordCreate(MedicalRecordBase):
    patient_id: UUID
    physician_id: UUID | None = None
    visit_date: datetime | None = None


class MedicalRecordRead(MedicalRecordBase):
    id: UUID
    patient_id: UUID
    physician_id: UUID | None = None
    visit_date: datetime
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class MedicalHistoryBase(BaseModel):
    condition: str
    onset_date: date | None = None
    resolved: str | None = "no"
    notes: str | None = None


class MedicalHistoryCreate(MedicalHistoryBase):
    patient_id: UUID


class MedicalHistoryRead(MedicalHistoryBase):
    id: UUID
    patient_id: UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class AppointmentBase(BaseModel):
    patient_id: UUID
    physician_id: UUID
    scheduled_at: datetime
    reason: str | None = None
    notes: str | None = None


class AppointmentCreate(AppointmentBase):
    pass


class AppointmentUpdate(BaseModel):
    status: AppointmentStatus | None = None
    reason: str | None = None
    notes: str | None = None
    scheduled_at: datetime | None = None


class AppointmentRead(AppointmentBase):
    id: UUID
    status: AppointmentStatus
    created_by_id: UUID | None = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

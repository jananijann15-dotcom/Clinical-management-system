from datetime import date, datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class PatientBase(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    first_name: str
    last_name: str
    dob: date | None = None
    gender: str | None = None
    phone: str | None = None
    email: str | None = None
    address: str | None = None
    emergency_contact: str | None = None
    insurance_id: str | None = None


class PatientCreate(PatientBase):
    pass


class PatientUpdate(PatientBase):
    first_name: str | None = None
    last_name: str | None = None
    dob: date | None = None
    gender: str | None = None
    phone: str | None = None
    email: str | None = None
    address: str | None = None
    emergency_contact: str | None = None
    insurance_id: str | None = None


class PatientRead(PatientBase):
    id: UUID
    created_at: datetime
    updated_at: datetime

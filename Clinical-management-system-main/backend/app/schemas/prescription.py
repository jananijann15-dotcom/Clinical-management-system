from pydantic import BaseModel
from datetime import datetime
from uuid import UUID


class MedicineBase(BaseModel):
    name: str
    strength: str | None = None
    dosage_form: str | None = None
    manufacturer: str | None = None


class MedicineCreate(MedicineBase):
    pass


class MedicineRead(MedicineBase):
    id: UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class SupplierBase(BaseModel):
    name: str
    contact: str | None = None
    email: str | None = None
    phone: str | None = None
    address: str | None = None


class SupplierCreate(SupplierBase):
    pass


class SupplierRead(SupplierBase):
    id: UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class PrescriptionItemBase(BaseModel):
    medicine_id: UUID
    dosage: str | None = None
    frequency: str | None = None
    duration: str | None = None
    instructions: str | None = None
    quantity: int = 1
    unit_price: float = 0


class PrescriptionItemCreate(PrescriptionItemBase):
    pass


class PrescriptionItemRead(PrescriptionItemBase):
    id: UUID
    medicine: MedicineRead | None = None

    class Config:
        from_attributes = True


class PrescriptionBase(BaseModel):
    patient_id: UUID
    physician_id: UUID
    notes: str | None = None


class PrescriptionCreate(PrescriptionBase):
    items: list[PrescriptionItemCreate]


class PrescriptionRead(PrescriptionBase):
    id: UUID
    created_at: datetime
    updated_at: datetime
    items: list[PrescriptionItemRead] = []

    class Config:
        from_attributes = True

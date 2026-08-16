from pydantic import BaseModel
from datetime import datetime
from uuid import UUID


class InvoiceItemBase(BaseModel):
    description: str | None = None
    quantity: float = 1
    unit_price: float = 0


class InvoiceItemCreate(InvoiceItemBase):
    pass


class InvoiceItemRead(InvoiceItemBase):
    id: UUID
    amount: float

    class Config:
        from_attributes = True


class InvoiceBase(BaseModel):
    patient_id: UUID
    invoice_number: str
    tax_amount: float = 0
    due_at: datetime | None = None


class InvoiceCreate(InvoiceBase):
    items: list[InvoiceItemCreate]


class InvoiceRead(InvoiceBase):
    id: UUID
    total_amount: float
    status: str
    issued_at: datetime
    items: list[InvoiceItemRead] = []

    class Config:
        from_attributes = True


class PaymentBase(BaseModel):
    amount: float
    method: str | None = None
    reference: str | None = None
    notes: str | None = None


class PaymentCreate(PaymentBase):
    invoice_id: UUID


class PaymentRead(PaymentBase):
    id: UUID
    invoice_id: UUID
    paid_at: datetime

    class Config:
        from_attributes = True

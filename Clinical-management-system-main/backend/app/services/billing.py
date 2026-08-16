from __future__ import annotations

from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.logging import get_logger
from app.models.billing import Invoice, InvoiceItem, Payment
from app.schemas.billing import InvoiceCreate, PaymentCreate
from app.services.base import BaseService


class InvoiceService(BaseService):
    model = Invoice
    _logger_name = "app.services.invoice"

    def list(self, *, limit: int = 100) -> list[Invoice]:
        return super().list(limit=limit)

    def create(self, payload: InvoiceCreate, created_by_id: Any) -> Invoice:
        invoice = Invoice(
            patient_id=payload.patient_id,
            invoice_number=payload.invoice_number,
            tax_amount=payload.tax_amount,
            due_at=payload.due_at,
            created_by_id=created_by_id,
        )
        self.db.add(invoice)
        self.db.flush()
        total = 0.0
        for item in payload.items:
            amount = float(item.quantity) * float(item.unit_price)
            total += amount
            self.db.add(
                InvoiceItem(
                    invoice_id=invoice.id,
                    description=item.description,
                    quantity=item.quantity,
                    unit_price=item.unit_price,
                    amount=amount,
                )
            )
        invoice.total_amount = total + float(invoice.tax_amount or 0)
        self.db.commit()
        self.db.refresh(invoice)
        self.logger.info("created invoice id=%s", invoice.id, extra={"user_id": created_by_id})
        return invoice


class PaymentService(BaseService):
    model = Payment
    _logger_name = "app.services.payment"

    def create(self, payload: PaymentCreate, created_by_id: Any) -> Payment:
        payment = Payment(
            invoice_id=payload.invoice_id,
            amount=payload.amount,
            method=payload.method,
            reference=payload.reference,
            notes=payload.notes,
            created_by_id=created_by_id,
        )
        self.db.add(payment)
        self.db.commit()
        self.db.refresh(payment)
        self.logger.info("created payment id=%s", payment.id, extra={"user_id": created_by_id})
        return payment

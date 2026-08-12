from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.billing import Invoice, Payment
from app.schemas.billing import InvoiceCreate, InvoiceRead, PaymentCreate, PaymentRead
from app.services.billing import InvoiceService, PaymentService
from app.dependencies import get_current_user, require_roles

router = APIRouter()


@router.post("/invoices", response_model=InvoiceRead, status_code=status.HTTP_201_CREATED)
def create_invoice(payload: InvoiceCreate, db: Session = Depends(get_db), current_user: User = Depends(require_roles("admin", "billing", "receptionist"))):
    return InvoiceService(db).create(payload, created_by_id=current_user.id)


@router.get("/invoices", response_model=list[InvoiceRead])
def list_invoices(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return InvoiceService(db).list()


@router.post("/payments", response_model=PaymentRead, status_code=status.HTTP_201_CREATED)
def create_payment(payload: PaymentCreate, db: Session = Depends(get_db), current_user: User = Depends(require_roles("admin", "billing", "receptionist"))):
    return PaymentService(db).create(payload, created_by_id=current_user.id)

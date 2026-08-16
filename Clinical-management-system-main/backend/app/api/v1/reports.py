from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from collections import defaultdict

from app.database import get_db
from app.models.user import User
from app.models.billing import Invoice, Payment
from app.models.medical import Appointment
from app.dependencies import get_current_user

router = APIRouter()


@router.get("/patients")
def patient_report(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    from app.models.patient import Patient
    total = db.query(Patient).filter(Patient.deleted_at.is_(None)).count()
    return {"total_patients": total}


@router.get("/revenue")
def revenue_report(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    invoices = db.query(Invoice).limit(200).all()
    payments = db.query(Payment).limit(200).all()
    revenue = sum(float(p.amount) for p in payments)
    return {"invoices": len(invoices), "payments": len(payments), "collected_revenue": revenue}


@router.get("/appointments")
def appointment_report(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    appts = db.query(Appointment).limit(200).all()
    summary = defaultdict(int)
    for appt in appts:
        summary[appt.status.value] += 1
    return {"appointments": len(appts), "by_status": dict(summary)}

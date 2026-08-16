from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.prescription import Prescription, PrescriptionItem, Medicine
from app.schemas.prescription import PrescriptionCreate, PrescriptionRead
from app.services.prescription import PrescriptionService, MedicineService
from app.dependencies import get_current_user, require_roles

router = APIRouter()


@router.post("", response_model=PrescriptionRead, status_code=status.HTTP_201_CREATED)
def create_prescription(payload: PrescriptionCreate, db: Session = Depends(get_db), current_user: User = Depends(require_roles("admin", "doctor", "nurse"))):
    return PrescriptionService(db).create(payload, created_by_id=current_user.id)


@router.get("", response_model=list[PrescriptionRead])
def list_prescriptions(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return PrescriptionService(db).list()


@router.get("/{prescription_id}", response_model=PrescriptionRead)
def get_prescription(prescription_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    prescription = PrescriptionService(db).get(prescription_id)
    if not prescription:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Prescription not found")
    return prescription

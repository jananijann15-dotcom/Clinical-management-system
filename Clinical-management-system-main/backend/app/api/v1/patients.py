from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.logging import get_request_logger
from app.database import get_db
from app.models.medical import MedicalHistory, MedicalRecord
from app.models.user import User
from app.schemas.medical import MedicalHistoryCreate, MedicalHistoryRead, MedicalRecordCreate, MedicalRecordRead
from app.schemas.patient import PatientCreate, PatientRead, PatientUpdate
from app.services.patient import PatientService
from app.dependencies import get_current_user, require_roles

router = APIRouter()


@router.post("", response_model=PatientRead, status_code=status.HTTP_201_CREATED)
def create_patient(
    payload: PatientCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "receptionist", "doctor", "nurse")),
):
    logger = get_request_logger()
    patient = PatientService(db).create(payload, created_by_id=current_user.id)
    logger.info("created patient id=%s", patient.id, extra={"user_id": current_user.id})
    return patient


@router.get("", response_model=list[PatientRead])
def list_patients(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    logger = get_request_logger()
    patients = PatientService(db).list()
    logger.info("listed patients count=%s", len(patients), extra={"user_id": current_user.id})
    return patients


@router.get("/search", response_model=list[PatientRead])
def search_patients(
    q: str = Query("", min_length=1),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    logger = get_request_logger()
    results = PatientService(db).search(q)
    logger.info("patient search q=%s count=%s", q, len(results), extra={"user_id": current_user.id})
    return results


@router.get("/{patient_id}", response_model=PatientRead)
def get_patient(patient_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    logger = get_request_logger()
    patient = PatientService(db).get(patient_id)
    if not patient:
        logger.warning("patient not found id=%s", patient_id, extra={"user_id": current_user.id})
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Patient not found")
    return {"id": patient.id, "first_name": patient.first_name, "last_name": patient.last_name, "created_at": patient.created_at, "updated_at": patient.updated_at}


@router.patch("/{patient_id}", response_model=PatientRead)
def update_patient(
    patient_id: str,
    payload: PatientUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "receptionist", "doctor", "nurse")),
):
    logger = get_request_logger()
    patient = PatientService(db).update(patient_id, payload)
    if not patient:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Patient not found")
    logger.info("updated patient id=%s", patient_id, extra={"user_id": current_user.id})
    return patient


@router.delete("/{patient_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_patient(
    patient_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "receptionist", "doctor", "nurse")),
):
    logger = get_request_logger()
    patient = PatientService(db).delete(patient_id)
    if not patient:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Patient not found")
    logger.info("deleted patient id=%s", patient_id, extra={"user_id": current_user.id})
    return None


@router.post("/{patient_id}/medical-history", response_model=MedicalHistoryRead, status_code=status.HTTP_201_CREATED)
def create_medical_history(
    patient_id: str,
    payload: MedicalHistoryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "doctor", "nurse")),
):
    logger = get_request_logger()
    patient = PatientService(db).get(patient_id)
    if not patient:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Patient not found")
    item = MedicalHistory(**payload.model_dump(), patient_id=patient.id)
    db.add(item)
    db.commit()
    db.refresh(item)
    logger.info("created medical history id=%s for patient=%s", item.id, patient_id, extra={"user_id": current_user.id})
    return item


@router.get("/{patient_id}/medical-history", response_model=list[MedicalHistoryRead])
def list_medical_history(
    patient_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    logger = get_request_logger()
    patient = PatientService(db).get(patient_id)
    if not patient:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Patient not found")
    items = db.query(MedicalHistory).filter(MedicalHistory.patient_id == patient.id, MedicalHistory.deleted_at.is_(None)).order_by(MedicalHistory.onset_date.desc().nulls_last()).all()
    logger.info("listed medical history patient=%s count=%s", patient_id, len(items), extra={"user_id": current_user.id})
    return items


@router.post("/{patient_id}/medical-records", response_model=MedicalRecordRead, status_code=status.HTTP_201_CREATED)
def create_medical_record(
    patient_id: str,
    payload: MedicalRecordCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "doctor", "nurse")),
):
    logger = get_request_logger()
    patient = PatientService(db).get(patient_id)
    if not patient:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Patient not found")
    item = MedicalRecord(**payload.model_dump(), patient_id=patient.id, created_by_id=current_user.id)
    db.add(item)
    db.commit()
    db.refresh(item)
    logger.info("created medical record id=%s for patient=%s", item.id, patient_id, extra={"user_id": current_user.id})
    return item

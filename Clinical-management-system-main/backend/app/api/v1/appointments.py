from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.medical import AppointmentStatus
from app.models.user import User
from app.schemas.medical import AppointmentCreate, AppointmentRead, AppointmentUpdate
from app.services.appointment import AppointmentService
from app.dependencies import get_current_user, require_roles

router = APIRouter()


@router.post("", response_model=AppointmentRead, status_code=status.HTTP_201_CREATED)
def create_appointment(payload: AppointmentCreate, db: Session = Depends(get_db), current_user: User = Depends(require_roles("admin", "receptionist", "doctor", "nurse"))):
    return AppointmentService(db).create(payload, created_by_id=current_user.id)


@router.get("", response_model=list[AppointmentRead])
def list_appointments(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return AppointmentService(db).list()


@router.patch("/{appointment_id}", response_model=AppointmentRead)
def update_appointment(appointment_id: str, payload: AppointmentUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    appointment = AppointmentService(db).get(appointment_id)
    if not appointment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Appointment not found")
    if payload.status:
        appointment = AppointmentService(db).update_status(appointment_id, payload.status)
        if not appointment:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Appointment not found")
        return appointment
    for field, value in payload.model_dump(exclude_unset=True).items():
        if field != "status":
            setattr(appointment, field, value)
    db.add(appointment)
    db.commit()
    db.refresh(appointment)
    return appointment

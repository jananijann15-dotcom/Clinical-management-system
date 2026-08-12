from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.schemas.user import UserRead
from app.dependencies import get_current_user, require_roles

router = APIRouter()


@router.get("", response_model=list[UserRead])
def list_physicians(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(User).filter(User.deleted_at.is_(None)).limit(100).all()


@router.get("/{user_id}", response_model=UserRead)
def get_physician(user_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    user = db.query(User).filter(User.id == user_id, User.deleted_at.is_(None)).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Physician not found")
    return user

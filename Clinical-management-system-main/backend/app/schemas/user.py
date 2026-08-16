from pydantic import BaseModel
from uuid import UUID


class RoleRead(BaseModel):
    id: UUID
    name: str
    description: str | None = None

    class Config:
        from_attributes = True


class PhysicianProfileBase(BaseModel):
    specialty: str | None = None
    license_number: str | None = None
    department: str | None = None
    consultation_fee: str | None = None
    bio: str | None = None
    available: bool = True

    class Config:
        from_attributes = True


class PhysicianProfileCreate(PhysicianProfileBase):
    user_id: UUID


class PhysicianProfileRead(PhysicianProfileBase):
    id: UUID
    user_id: UUID


class UserRead(BaseModel):
    id: UUID
    email: str
    full_name: str | None = None
    is_active: bool
    role: RoleRead | None = None
    physician_profile: PhysicianProfileRead | None = None

    class Config:
        from_attributes = True

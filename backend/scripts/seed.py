import sys
from pathlib import Path
from sqlalchemy.orm import Session

sys.path.append(str(Path(__file__).resolve().parent.parent))

from app.database import SessionLocal, engine, Base
from app.models.user import User, Role
from app.core.security import hash_password

Base.metadata.create_all(bind=engine)


def seed():
    db: Session = SessionLocal()
    try:
        if db.query(Role).count() == 0:
            roles = [
                Role(name="super_admin", description="Full system access"),
                Role(name="admin", description="Administrative access"),
                Role(name="doctor", description="Clinical access"),
                Role(name="nurse", description="Clinical support access"),
                Role(name="receptionist", description="Front desk access"),
                Role(name="pharmacist", description="Pharmacy access"),
                Role(name="billing", description="Billing access"),
                Role(name="patient", description="Patient access"),
            ]
            db.add_all(roles)
            db.commit()

        admin_role = db.query(Role).filter(Role.name == "admin").first()
        if admin_role and not db.query(User).filter(User.email == "admin@henvora.com").first():
            user = User(
                email="admin@henvora.com",
                full_name="Admin User",
                hashed_password=hash_password("admin123"),
                is_active=True,
                role_id=admin_role.id,
            )
            db.add(user)
            db.commit()
    finally:
        db.close()


if __name__ == "__main__":
    seed()
    print("Seed complete")

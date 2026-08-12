import pytest
from datetime import datetime
from fastapi.testclient import TestClient

from app.models.user import User, Role
from app.core.security import hash_password
from app.models.medical import Appointment


@pytest.fixture()
def client(db):
    from app.main import app
    from app.database import get_db as app_get_db

    def _get_test_db():
        yield db

    app.dependency_overrides[app_get_db] = _get_test_db
    try:
        yield TestClient(app)
    finally:
        app.dependency_overrides.pop(app_get_db, None)


def test_health(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_login_returns_tokens(client, db):
    role = Role(name="admin", description="admin")
    db.add(role)
    db.commit()
    user = User(email="admin@henvora.com", full_name="Admin", hashed_password=hash_password("admin123"), is_active=True, role_id=role.id)
    db.add(user)
    db.commit()

    response = client.post("/api/v1/auth/login", json={"email": "admin@henvora.com", "password": "admin123"})
    assert response.status_code == 200
    body = response.json()
    assert body["token_type"] == "bearer"
    assert "access_token" in body
    assert "refresh_token" in body


def test_patients_list_requires_auth(client):
    response = client.get("/api/v1/patients")
    assert response.status_code == 401


def test_physicians_list_requires_auth(client):
    response = client.get("/api/v1/physicians")
    assert response.status_code == 401


def test_appointments_list_requires_auth(client):
    response = client.get("/api/v1/appointments")
    assert response.status_code == 401


def test_physicians_list_with_auth(client, db):
    role = Role(name="admin", description="admin")
    db.add(role)
    db.commit()
    user = User(email="admin@henvora.com", full_name="Admin", hashed_password=hash_password("admin123"), is_active=True, role_id=role.id)
    db.add(user)
    db.commit()

    login_response = client.post("/api/v1/auth/login", json={"email": "admin@henvora.com", "password": "admin123"})
    token = login_response.json()["access_token"]

    response = client.get("/api/v1/physicians", headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_appointments_list_with_auth(client, db):
    role = Role(name="admin", description="admin")
    db.add(role)
    db.commit()
    user = User(email="admin@henvora.com", full_name="Admin", hashed_password=hash_password("admin123"), is_active=True, role_id=role.id)
    db.add(user)
    db.commit()

    login_response = client.post("/api/v1/auth/login", json={"email": "admin@henvora.com", "password": "admin123"})
    token = login_response.json()["access_token"]

    appointment = Appointment(patient_id=user.id, physician_id=user.id, scheduled_at=datetime.utcnow(), status="pending")
    db.add(appointment)
    db.commit()

    response = client.get("/api/v1/appointments", headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == 200
    assert isinstance(response.json(), list)
    assert len(response.json()) >= 1

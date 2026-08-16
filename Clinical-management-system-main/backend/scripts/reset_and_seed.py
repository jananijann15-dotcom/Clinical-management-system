import sys
from pathlib import Path
from datetime import date, datetime, timedelta
from sqlalchemy.orm import Session

sys.path.append(str(Path(__file__).resolve().parent.parent))

from app.database import SessionLocal, engine, Base
from app.models.user import User, Role, PhysicianProfile
from app.models.patient import Patient
from app.models.medical import Appointment, MedicalRecord, MedicalHistory
from app.models.prescription import (
    Medicine,
    Supplier,
    Inventory,
    Prescription,
    PrescriptionItem,
)
from app.models.billing import Invoice, InvoiceItem, Payment
from app.core.security import hash_password

Base.metadata.drop_all(bind=engine)
Base.metadata.create_all(bind=engine)


def utcnow():
    return datetime.utcnow()


def seed():
    db: Session = SessionLocal()
    try:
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

        role_map = {role.name: role for role in db.query(Role).all()}

        users = [
            User(email="admin@henvora.local", full_name="Admin User", hashed_password=hash_password("admin123"), is_active=True, role_id=role_map["admin"].id),
            User(email="sarah.medic@henvora.local", full_name="Dr. Sarah Malik", hashed_password=hash_password("doctor123"), is_active=True, role_id=role_map["doctor"].id),
            User(email="james.nurse@henvora.local", full_name="James Carter", hashed_password=hash_password("nurse123"), is_active=True, role_id=role_map["nurse"].id),
            User(email="reception@henvora.local", full_name="Mia Patel", hashed_password=hash_password("recept123"), is_active=True, role_id=role_map["receptionist"].id),
            User(email="pharma@henvora.local", full_name="Liam Ortiz", hashed_password=hash_password("pharma123"), is_active=True, role_id=role_map["pharmacist"].id),
            User(email="billing@henvora.local", full_name="Noah Kim", hashed_password=hash_password("bill123"), is_active=True, role_id=role_map["billing"].id),
            User(email="patient1@henvora.local", full_name="Ava Thompson", hashed_password=hash_password("patient123"), is_active=True, role_id=role_map["patient"].id),
            User(email="patient2@henvora.local", full_name="Lucas Reed", hashed_password=hash_password("patient123"), is_active=True, role_id=role_map["patient"].id),
        ]
        db.add_all(users)
        db.commit()

        physician_profiles = [
            PhysicianProfile(user_id=users[1].id, specialty="General Medicine", license_number="LIC-1001", department="Primary Care", consultation_fee="80", bio="Board-certified general physician.", available=True),
        ]
        db.add_all(physician_profiles)
        db.commit()

        patients = [
            Patient(first_name="Ava", last_name="Thompson", dob=date(1992, 4, 18), gender="Female", phone="+1-555-0101", email="ava.thompson@example.com", address="12 Maple St", emergency_contact="+1-555-0199", insurance_id="INS-9001", created_by_id=users[3].id),
            Patient(first_name="Lucas", last_name="Reed", dob=date(1987, 11, 2), gender="Male", phone="+1-555-0102", email="lucas.reed@example.com", address="34 Oak Ave", emergency_contact="+1-555-0198", insurance_id="INS-9002", created_by_id=users[3].id),
            Patient(first_name="Maya", last_name="Singh", dob=date(1999, 1, 25), gender="Female", phone="+1-555-0103", email="maya.singh@example.com", address="56 Pine Rd", emergency_contact="+1-555-0197", insurance_id="INS-9003", created_by_id=users[3].id),
            Patient(first_name="Ethan", last_name="Brooks", dob=date(1975, 7, 9), gender="Male", phone="+1-555-0104", email="ethan.brooks@example.com", address="78 Cedar Ln", emergency_contact="+1-555-0196", insurance_id="INS-9004", created_by_id=users[3].id),
        ]
        db.add_all(patients)
        db.commit()

        medicines = [
            Medicine(name="Amoxicillin", strength="500mg", dosage_form="Capsule", manufacturer="PharmaCo"),
            Medicine(name="Ibuprofen", strength="400mg", dosage_form="Tablet", manufacturer="MediGen"),
            Medicine(name="Paracetamol", strength="650mg", dosage_form="Tablet", manufacturer="HealthRx"),
            Medicine(name="Metformin", strength="850mg", dosage_form="Tablet", manufacturer="PharmaCo"),
        ]
        db.add_all(medicines)
        db.commit()

        suppliers = [
            Supplier(name="MediSupply Inc", contact="Support Team", email="support@medisupply.example", phone="+1-555-0301", address="100 Supply Way"),
            Supplier(name="PharmaDistro", contact="Orders Desk", email="orders@pharmadistro.example", phone="+1-555-0302", address="200 Distro Blvd"),
        ]
        db.add_all(suppliers)
        db.commit()

        inventory = [
            Inventory(medicine_id=medicines[0].id, supplier_id=suppliers[0].id, batch_number="B001", quantity=120, expiry_date=datetime.utcnow() + timedelta(days=180), reorder_level=30),
            Inventory(medicine_id=medicines[1].id, supplier_id=suppliers[1].id, batch_number="B002", quantity=75, expiry_date=datetime.utcnow() + timedelta(days=210), reorder_level=20),
            Inventory(medicine_id=medicines[2].id, supplier_id=suppliers[0].id, batch_number="B003", quantity=200, expiry_date=datetime.utcnow() + timedelta(days=150), reorder_level=50),
            Inventory(medicine_id=medicines[3].id, supplier_id=suppliers[1].id, batch_number="B004", quantity=10, expiry_date=datetime.utcnow() + timedelta(days=90), reorder_level=25),
        ]
        db.add_all(inventory)
        db.commit()

        appointments = [
            Appointment(patient_id=patients[0].id, physician_id=users[1].id, scheduled_at=datetime.utcnow() + timedelta(days=1, hours=10), status="confirmed", reason="Follow-up visit", notes="Review recent labs", created_by_id=users[3].id),
            Appointment(patient_id=patients[1].id, physician_id=users[1].id, scheduled_at=datetime.utcnow() + timedelta(days=2, hours=11), status="pending", reason="Chest pain evaluation", notes="", created_by_id=users[3].id),
            Appointment(patient_id=patients[2].id, physician_id=users[1].id, scheduled_at=datetime.utcnow() - timedelta(days=1, hours=9), status="completed", reason="Routine checkup", notes="Stable", created_by_id=users[3].id),
        ]
        db.add_all(appointments)
        db.commit()

        prescriptions = [
            Prescription(patient_id=patients[0].id, physician_id=users[1].id, notes="Take after meals"),
            Prescription(patient_id=patients[1].id, physician_id=users[1].id, notes="Short course"),
        ]
        db.add_all(prescriptions)
        db.commit()

        prescription_items = [
            PrescriptionItem(prescription_id=prescriptions[0].id, medicine_id=medicines[0].id, dosage="500mg", frequency="3 times/day", duration="7 days", instructions="Complete course", quantity=21, unit_price=12),
            PrescriptionItem(prescription_id=prescriptions[0].id, medicine_id=medicines[2].id, dosage="650mg", frequency="as needed", duration="5 days", instructions="Do not exceed 4 per day", quantity=10, unit_price=5),
            PrescriptionItem(prescription_id=prescriptions[1].id, medicine_id=medicines[1].id, dosage="400mg", frequency="2 times/day", duration="3 days", instructions="With food", quantity=6, unit_price=8),
        ]
        db.add_all(prescription_items)
        db.commit()

        invoices = [
            Invoice(patient_id=patients[0].id, invoice_number="INV-1001", total_amount=140, tax_amount=12, status="paid", issued_at=utcnow() - timedelta(days=3), due_at=utcnow() + timedelta(days=7), created_by_id=users[5].id),
            Invoice(patient_id=patients[1].id, invoice_number="INV-1002", total_amount=220, tax_amount=18, status="pending", issued_at=utcnow(), due_at=utcnow() + timedelta(days=14), created_by_id=users[5].id),
            Invoice(patient_id=patients[2].id, invoice_number="INV-1003", total_amount=90, tax_amount=7, status="draft", issued_at=utcnow(), due_at=utcnow() + timedelta(days=10), created_by_id=users[5].id),
        ]
        db.add_all(invoices)
        db.commit()

        invoice_items = [
            InvoiceItem(invoice_id=invoices[0].id, description="Consultation", quantity=1, unit_price=100, amount=100),
            InvoiceItem(invoice_id=invoices[0].id, description="Medicines", quantity=1, unit_price=40, amount=40),
            InvoiceItem(invoice_id=invoices[1].id, description="Diagnostics", quantity=1, unit_price=180, amount=180),
            InvoiceItem(invoice_id=invoices[1].id, description="Medicines", quantity=1, unit_price=40, amount=40),
            InvoiceItem(invoice_id=invoices[2].id, description="Consultation", quantity=1, unit_price=90, amount=90),
        ]
        db.add_all(invoice_items)
        db.commit()

        payments = [
            Payment(invoice_id=invoices[0].id, amount=152, method="card", reference="TXN-501", notes="Visa ending 1234", paid_at=utcnow() - timedelta(days=2), created_by_id=users[5].id),
        ]
        db.add_all(payments)
        db.commit()

        medical_records = [
            MedicalRecord(patient_id=patients[0].id, physician_id=users[1].id, visit_date=utcnow() - timedelta(days=5), diagnosis="Upper respiratory infection", notes="Prescribed rest and fluids", created_by_id=users[1].id),
            MedicalRecord(patient_id=patients[1].id, physician_id=users[1].id, visit_date=utcnow() - timedelta(days=12), diagnosis="Hypertension follow-up", notes="BP slightly elevated", created_by_id=users[1].id),
        ]
        db.add_all(medical_records)
        db.commit()

        medical_history = [
            MedicalHistory(patient_id=patients[1].id, condition="Hypertension", onset_date=date(2020, 5, 1), resolved="no", notes="Ongoing monitoring"),
            MedicalHistory(patient_id=patients[3].id, condition="Asthma", onset_date=date(2018, 3, 15), resolved="no", notes="Inhaler prescribed"),
        ]
        db.add_all(medical_history)
        db.commit()

        print("Reset and seed complete")
    finally:
        db.close()


if __name__ == "__main__":
    seed()

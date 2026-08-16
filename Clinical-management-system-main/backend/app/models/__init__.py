from app.models.user import User, Role, Permission
from app.models.patient import Patient
from app.models.medical import MedicalRecord, MedicalHistory, Appointment
from app.models.prescription import (
    Medicine,
    Supplier,
    Inventory,
    InventoryMovement,
    Prescription,
    PrescriptionItem,
)
from app.models.billing import Invoice, InvoiceItem, Payment
from app.models.ai import AIConversation, AIMessage, AIGeneration

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.prescription import Medicine, Supplier, Inventory
from app.schemas.prescription import MedicineCreate, MedicineRead, SupplierCreate, SupplierRead
from app.services.pharmacy import PharmacyService, SupplierService, InventoryService
from app.dependencies import get_current_user, require_roles

router = APIRouter()


@router.post("/medicines", response_model=MedicineRead, status_code=status.HTTP_201_CREATED)
def create_medicine(payload: MedicineCreate, db: Session = Depends(get_db), current_user: User = Depends(require_roles("admin", "pharmacist"))):
    return PharmacyService(db).create_medicine(payload, created_by_id=current_user.id)


@router.get("/medicines", response_model=list[MedicineRead])
def list_medicines(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return PharmacyService(db).list_medicines()


@router.post("/suppliers", response_model=SupplierRead, status_code=status.HTTP_201_CREATED)
def create_supplier(payload: SupplierCreate, db: Session = Depends(get_db), current_user: User = Depends(require_roles("admin", "pharmacist"))):
    return SupplierService(db).create_supplier(payload, created_by_id=current_user.id)


@router.get("/suppliers", response_model=list[SupplierRead])
def list_suppliers(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return SupplierService(db).list_suppliers()


@router.get("/inventory", response_model=list[dict])
def list_inventory(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    items = InventoryService(db).list_inventory()
    return [
        {
            "id": str(item.id),
            "medicine_id": str(item.medicine_id),
            "supplier_id": str(item.supplier_id) if item.supplier_id else None,
            "batch_number": item.batch_number,
            "quantity": item.quantity,
            "expiry_date": item.expiry_date.isoformat() if item.expiry_date else None,
            "reorder_level": item.reorder_level,
        }
        for item in items
    ]


@router.post("/inventory/movements")
def create_inventory_movement(payload: dict, db: Session = Depends(get_db), current_user: User = Depends(require_roles("admin", "pharmacist"))):
    return InventoryService(db).create_movement(
        inventory_id=payload["inventory_id"],
        quantity_change=payload["quantity_change"],
        reason=payload.get("reason"),
        created_by_id=current_user.id,
    )

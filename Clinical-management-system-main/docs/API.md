# Henvora — API Design

## Conventions
- Versioned under `/api/v1`
- JSON request/response bodies
- Authorization via JWT Bearer token
- Consistent error shape:
  {
    "error": {
      "code": "ERROR_CODE",
      "message": "Human-readable message"
    }
  }

## Core Endpoints
- POST /api/v1/auth/login
- POST /api/v1/auth/refresh
- POST /api/v1/auth/logout
- GET /api/v1/patients
- POST /api/v1/patients
- GET /api/v1/patients/{id}
- PUT /api/v1/patients/{id}
- GET /api/v1/patients/{id}/medical-records
- GET /api/v1/physicians
- POST /api/v1/physicians
- GET /api/v1/physicians/{id}/availability
- PUT /api/v1/physicians/{id}/availability
- GET /api/v1/appointments
- POST /api/v1/appointments
- PUT /api/v1/appointments/{id}/status
- GET /api/v1/appointments/queue
- GET /api/v1/prescriptions
- POST /api/v1/prescriptions
- GET /api/v1/medicines
- POST /api/v1/inventory/movements
- GET /api/v1/invoices
- POST /api/v1/invoices
- POST /api/v1/payments
- GET /api/v1/reports/patients
- GET /api/v1/reports/revenue
- POST /api/v1/ai/chat
- POST /api/v1/ai/patient-summary/{id}
- POST /api/v1/ai/ocr-prescription
- GET /api/v1/search
- GET /api/v1/notifications

## Requirements
- Auth required on all sensitive endpoints
- Role checks enforced per route/resource
- Validation via Pydantic schemas
- Pagination for large collections
- Filtering and search where specified

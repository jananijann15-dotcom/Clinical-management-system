# Henvora — Architecture

## Frontend Architecture
- React app in `frontend/src`
- Feature-based folders: auth, patients, physicians, appointments, prescriptions, pharmacy, inventory, billing, reports, ai
- Shared UI components in `components/ui`
- Layout shell in `components/layout`
- Services in `services`, API client centralized
- State split: server state via data fetching, UI state via component state, form state via form libraries where needed

## Backend Architecture
- FastAPI app in `backend/app`
- API routes versioned under `api/v1`
- Core config, security, database in `core`
- Models in `models`, schemas in `schemas`
- Business logic in `services`
- Data access in `repositories`
- AI-specific logic in `ai/`
- Prompts in `prompts/`

## API Communication
- REST over HTTPS
- JWT in Authorization header
- Centralized error format with stable codes
- Request validation via Pydantic
- CORS configured for frontend origin

## Authentication & RBAC
- JWT access tokens with backend validation
- Roles: super_admin, admin, doctor, nurse, pharmacist, receptionist, billing, patient
- Permission checks enforced on backend routes
- Frontend uses auth state for UX only; never for security

## AI Architecture
- Backend AI service layer under `app/ai/`
- LangChain orchestration where useful
- Gemini API calls routed through AI services
- OCR pipeline under AI services with human review step
- RAG retrieval respects authorization boundaries

## Database Communication
- SQLAlchemy async/sync sessions
- Alembic or custom migration workflow under `migrations`
- Repository pattern for query organization
- Indexes aligned to real query patterns

## Deployment Architecture
- Backend: FastAPI service behind process manager
- Frontend: static build served separately or via same origin proxy
- Database: managed PostgreSQL
- Secrets via environment variables

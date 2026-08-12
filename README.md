# Henvora

AI-powered Clinical Management System.

## Architecture
- Frontend: React + Tailwind + shadcn/ui + Framer Motion
- Backend: FastAPI + SQLAlchemy + Pydantic
- Database: PostgreSQL or SQLite for local development
- AI: Gemini API via LangChain; EasyOCR optional

## Prerequisites
- Node.js 18+
- Python 3.11+
- PostgreSQL optional for local dev

## Setup
1. Copy `backend/.env.example` to `backend/.env` and set values.
2. Backend:
   - `cd backend`
   - `python3 -m venv .venv`
   - `source .venv/bin/activate`
   - `pip install -r requirements.txt`
   - `python3 scripts/seed.py`
   - `uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload`
3. Frontend:
   - `cd frontend`
   - `npm install`
   - `npm run dev`
4. Open `http://localhost:5173` and sign in with `admin@henvora.com` / `admin123`.

## Testing
- Backend: `pytest tests/backend`
- Frontend: add Vitest/React Testing Library
- E2E: add Playwright or Cypress

## Documentation
See `docs/` for plan, architecture, database, API, AI, security, and decisions.

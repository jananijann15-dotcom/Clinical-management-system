# Henvora — Decisions

## Stack
- Chose FastAPI for rapid, typed backend API development
- Chose PostgreSQL for relational clinical data integrity
- Chose React + Tailwind + shadcn/ui for consistent accessible UI
- Chose JWT for stateless authentication

## RBAC
- Chose backend-enforced RBAC with multiple clinical/admin roles
- Frontend visibility hiding is not considered security

## AI
- Chose dedicated AI service layer to avoid scattered provider calls
- Chose assistive-only clinical AI with explicit labeling and human review

## Frontend State
- Chose feature-based organization for scalability
- Chose centralized API client and service layer to avoid duplicated request logic

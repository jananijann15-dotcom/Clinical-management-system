# Henvora — Security Review

## Authentication
- JWT access tokens required on protected routes
- Refresh token flow implemented
- Password hashing uses bcrypt
- No plaintext passwords stored

## Authorization
- RBAC enforced on backend routes
- Sensitive routes require specific roles
- Frontend hiding is UX-only; backend is source of truth

## Data Protection
- Sensitive patient data handled via ORM
- CORS restricted to configured origins
- No secrets exposed in responses

## Audit & AI Safety
- AI routes are user-scoped
- AI outputs are labeled assistive
- OCR/clinical AI requires human review before persistence

## Hardening Next Steps
- Add rate limiting
- Add input sanitization and stricter Pydantic validation
- Add secure headers
- Add API versioning contract tests
- Add penetration tests for auth and authorization

# Henvora — Security

## Authentication
- JWT-based authentication
- Secure password hashing
- Token expiration and refresh strategy
- No plaintext secrets or keys in source

## Authorization
- RBAC enforced backend-side
- Role checks on sensitive endpoints
- Frontend access control is UX-only

## Data Protection
- Sensitive medical data treated as highly confidential
- Encryption strategy for records and transport
- Secure CORS and headers
- Input/output validation

## Audit Logging
- Action, user, resource, resource ID, timestamp, metadata
- Avoid logging sensitive medical content

## Secrets & Infrastructure
- Environment-based secrets
- No committed credentials
- Secure API communication

## AI Safety
- AI must respect auth and authorization
- Clinical AI requires human review
- Traceability for AI-assisted actions

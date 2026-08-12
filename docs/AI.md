# Henvora — AI Architecture

## Architecture
- Centralized AI services in `backend/app/ai/`
- LangChain for orchestration where useful
- Gemini API for generation and summarization
- EasyOCR for prescription scanning

## Boundaries
- AI never bypasses RBAC or auth
- Retrieval is constrained to authorized data
- Clinical AI output is assistive and reviewable
- No silent modification of clinical records

## Features
- AI Clinical Assistant: authorized-context chat
- AI Patient Summary: reviewable generated summary
- OCR Prescription Scanner: upload -> validate -> OCR -> structured review -> save
- Drug Interaction Detection: assistive warnings
- Medical History Analysis: timeline and pattern summaries
- Clinical Decision Support: assistive suggestions only
- RAG Smart Search: grounded retrieval within permissions
- Automated Report Generation: reviewable draft output

## Safety
- Clear AI-generated labeling
- Human review before clinical save
- No fabricated drug interactions
- Audit AI generation metadata where practical

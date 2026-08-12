from pydantic import BaseModel
from datetime import datetime
from uuid import UUID


class AIChatRequest(BaseModel):
    message: str
    conversation_id: UUID | None = None


class AIChatResponse(BaseModel):
    conversation_id: UUID
    reply: str
    metadata: dict | None = None


class AIPatientSummaryRequest(BaseModel):
    patient_id: UUID
    focus: str | None = None


class AIPatientSummaryResponse(BaseModel):
    patient_id: UUID
    summary: str
    sections: dict | None = None

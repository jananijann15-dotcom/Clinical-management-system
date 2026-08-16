from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from uuid import UUID, uuid4

from app.core.config import settings
from app.database import get_db
from app.models.user import User
from app.models.ai import AIConversation, AIMessage
from app.schemas.ai import AIChatRequest, AIChatResponse, AIPatientSummaryRequest, AIPatientSummaryResponse
from app.dependencies import get_current_user

router = APIRouter()


@router.post("/chat", response_model=AIChatResponse)
async def ai_chat(payload: AIChatRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    conversation = None
    if payload.conversation_id:
        conversation = db.query(AIConversation).filter(AIConversation.id == payload.conversation_id, AIConversation.user_id == current_user.id).first()
    if not conversation:
        conversation = AIConversation(user_id=current_user.id, context="assistant")
        db.add(conversation)
        db.flush()
    user_message = AIMessage(conversation_id=conversation.id, role="user", content=payload.message)
    db.add(user_message)
    reply = f"Echo: {payload.message}"
    assistant_message = AIMessage(conversation_id=conversation.id, role="assistant", content=reply, extra_metadata='{"mode":"assistant"}')
    db.add(assistant_message)
    db.commit()
    return AIChatResponse(conversation_id=conversation.id, reply=reply)


@router.post("/groq-chat", response_model=AIChatResponse)
async def ai_groq_chat(payload: AIChatRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if not settings.GROQ_API_KEY:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="GROQ_API_KEY is not configured")

    conversation = None
    if payload.conversation_id:
        conversation = db.query(AIConversation).filter(AIConversation.id == payload.conversation_id, AIConversation.user_id == current_user.id).first()
    if not conversation:
        conversation = AIConversation(user_id=current_user.id, context="assistant")
        db.add(conversation)
        db.flush()

    user_message = AIMessage(conversation_id=conversation.id, role="user", content=payload.message)
    db.add(user_message)

    try:
        import httpx
        reply = await _groq_complete(payload.message)
    except HTTPException:
        raise
    except Exception as exc:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=f"Groq request failed: {exc}") from exc

    assistant_message = AIMessage(conversation_id=conversation.id, role="assistant", content=reply, extra_metadata='{"mode":"groq"}')
    db.add(assistant_message)
    db.commit()
    return AIChatResponse(conversation_id=conversation.id, reply=reply)


async def _groq_complete(message: str) -> str:
    import httpx

    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.post(
            f"{settings.GROQ_API_BASE}/chat/completions",
            headers={
                "Authorization": f"Bearer {settings.GROQ_API_KEY}",
                "Content-Type": "application/json",
            },
            json={
                "model": settings.GROQ_MODEL,
                "messages": [
                    {"role": "system", "content": "You are Henvora AI, a clinical operations assistant."},
                    {"role": "user", "content": message},
                ],
            },
        )
    if response.status_code != 200:
        raise HTTPException(status_code=response.status_code, detail=response.text)
    data = response.json()
    return data["choices"][0]["message"]["content"]


@router.post("/patient-summary/{patient_id}", response_model=AIPatientSummaryResponse)
def ai_patient_summary(patient_id: UUID, payload: AIPatientSummaryRequest | None = None, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    from app.models.patient import Patient
    patient = db.query(Patient).filter(Patient.id == patient_id, Patient.deleted_at.is_(None)).first()
    if not patient:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Patient not found")
    summary = f"AI-assisted summary for {patient.first_name} {patient.last_name}."
    sections = {
        "overview": f"{patient.first_name} {patient.last_name}",
        "contact": patient.phone or patient.email or "Not provided",
        "history": "No additional history in this demo summary.",
    }
    return AIPatientSummaryResponse(patient_id=patient.id, summary=summary, sections=sections)

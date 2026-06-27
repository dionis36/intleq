from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.schemas.chat import AskRequest, AskResponse
from app.database.connection import get_db
from app.llm.factory import get_llm_provider
from app.llm.provider_base import BaseLLMProvider
from app.chat.chat_service import ChatService
from app.chat.prompt_service import PromptService
from app.chat.memory_service import MemoryService
from app.api.dependencies import get_optional_user
from app.models.user import User
from typing import Optional

router = APIRouter()

def get_chat_service(
    db: Session = Depends(get_db),
    llm: BaseLLMProvider = Depends(get_llm_provider)
) -> ChatService:
    """Dependency factory that automatically wires the ChatService."""
    return ChatService(
        db_session=db,
        llm_provider=llm,
        prompt_service=PromptService(),
        memory_service=MemoryService()
    )

@router.post("/ask", response_model=AskResponse, tags=["Chat"])
async def ask_question(
    request: AskRequest, 
    chat_service: ChatService = Depends(get_chat_service),
    current_user: Optional[User] = Depends(get_optional_user)
):
    """
    Submit a question to the AI platform.
    """
    if not request.question or request.question.strip() == "":
        raise HTTPException(status_code=400, detail="Question cannot be empty.")
        
    try:
        user_id = current_user.id if current_user else None
        result = await chat_service.generate_reply(
            question=request.question, 
            history=request.history,
            context_document=request.context_document,
            user_id=user_id
        )
        return AskResponse(
            answer=result["answer"],
            log_id=str(result["log_id"])
        )
    except Exception as e:
        # LLM Provider down or connection error
        raise HTTPException(status_code=503, detail=str(e))

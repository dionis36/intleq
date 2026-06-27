from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.schemas.chat import AskRequest, AskResponse
from app.database.connection import get_db
from app.llm.factory import get_llm_provider
from app.llm.provider_base import BaseLLMProvider
from app.chat.chat_service import ChatService
from app.chat.prompt_service import PromptService
from app.chat.memory_service import MemoryService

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
async def ask_question(request: AskRequest, chat_service: ChatService = Depends(get_chat_service)):
    """
    Submit a question to the AI platform.
    """
    if not request.question or request.question.strip() == "":
        raise HTTPException(status_code=400, detail="Question cannot be empty.")
        
    try:
        result = await chat_service.generate_reply(request.question)
        return AskResponse(
            answer=result["answer"],
            log_id=str(result["log_id"])
        )
    except Exception as e:
        # LLM Provider down or connection error
        raise HTTPException(status_code=503, detail=str(e))

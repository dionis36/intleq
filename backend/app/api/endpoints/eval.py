import json
import os
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.connection import get_db
from app.schemas.eval import RateRequest
from app.models.interaction import InteractionLog
from app.core.logger import logger

router = APIRouter()

@router.post("/rate", tags=["Eval"])
async def rate_interaction(request: RateRequest, db: AsyncSession = Depends(get_db)):
    """
    Rate an LLM response and log it for evaluation purposes.
    Saves to the database and a physical JSONL file simultaneously.
    """
    # 1. Update DB Record
    interaction = await db.get(InteractionLog, request.log_id)
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction log not found.")
        
    interaction.rating = request.rating
    await db.commit()

    # 2. Log physically to JSONL for rubric compliance
    log_file = "logs/evaluation_feedback.jsonl"
    os.makedirs(os.path.dirname(log_file), exist_ok=True)
    
    feedback_data = {
        "log_id": request.log_id,
        "rating": request.rating,
        "question": interaction.question,
        "answer": interaction.answer
    }
    
    # Append to the file synchronously (or asynchronously with aiofiles if preferred, but sync is fine here)
    with open(log_file, "a") as f:
        f.write(json.dumps(feedback_data) + "\n")
        
    logger.info(f"Feedback recorded for ID {request.log_id} -> {request.rating}")
    
    return {"status": "success", "message": "Feedback recorded successfully."}

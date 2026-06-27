from pydantic import BaseModel, Field
from typing import List, Dict, Optional

class AskRequest(BaseModel):
    question: str = Field(..., description="The user's question to ask the AI platform.")
    history: List[Dict[str, str]] = Field(default=[], description="Previous conversation turns to maintain context.")
    context_document: Optional[str] = Field(default=None, description="Extracted text from an uploaded file for personal context.")

    model_config = {
        "json_schema_extra": {
            "example": {
                "question": "What are the rules for the university ICT support?",
                "history": [{"role": "user", "content": "Hi"}],
                "context_document": "ICT rules document text here."
            }
        }
    }

class AskResponse(BaseModel):
    answer: str = Field(..., description="The LLM generated answer.")
    log_id: str = Field(..., description="The database UUID for this interaction log.")

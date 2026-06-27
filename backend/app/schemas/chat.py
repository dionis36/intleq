from pydantic import BaseModel, Field

class AskRequest(BaseModel):
    question: str = Field(..., description="The user's question to ask the AI platform.")

    model_config = {
        "json_schema_extra": {
            "example": {
                "question": "What are the rules for the university ICT support?"
            }
        }
    }

class AskResponse(BaseModel):
    answer: str = Field(..., description="The LLM generated answer.")
    log_id: str = Field(..., description="The database UUID for this interaction log.")

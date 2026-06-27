from pydantic import BaseModel, Field
from typing import Literal

class RateRequest(BaseModel):
    log_id: str = Field(..., description="The ID of the interaction log to rate.")
    rating: Literal["Good", "Average", "Poor"] = Field(..., description="The user's rating of the LLM response.")

from pydantic import BaseModel, Field
from typing import Literal

class RateRequest(BaseModel):
    log_id: str = Field(..., description="The ID of the interaction log to rate.")
    rating: Literal["Good", "Average", "Poor"] = Field(..., description="The user's rating of the LLM response.")

    model_config = {
        "json_schema_extra": {
            "example": {
                "log_id": "123e4567-e89b-12d3-a456-426614174000",
                "rating": "Good"
            }
        }
    }

from pydantic import BaseModel, Field

class UserCreate(BaseModel):
    email: str = Field(..., description="The user's login email.")
    password: str = Field(..., min_length=6, description="A secure password (min 6 characters).")

    model_config = {
        "json_schema_extra": {
            "example": {
                "email": "student@university.edu",
                "password": "securepassword123"
            }
        }
    }

class Token(BaseModel):
    access_token: str
    token_type: str

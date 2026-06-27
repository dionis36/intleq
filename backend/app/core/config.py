from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    PROJECT_NAME: str = "INTLEQ AI Platform"
    DATABASE_URL: str = "postgresql+asyncpg://admin:pass@localhost:5433/intleq"
    MAX_UPLOAD_CHARS: int = 6000
    MODEL_PROVIDER: str = "ollama"
    MODEL_NAME: str = "llama3.2:1b"
    OLLAMA_HOST: str = "http://localhost:11434"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

settings = Settings()

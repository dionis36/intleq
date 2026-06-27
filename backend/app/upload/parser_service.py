from fastapi import UploadFile, HTTPException
from app.core.config import settings
from app.core.logger import logger

class ParserService:
    async def parse_and_validate(self, file: UploadFile) -> str:
        """
        Safely reads the uploaded file, decodes it, and violently enforces the MAX_UPLOAD_CHARS 
        limit to protect the LLM context window from overflowing on CPU hardware.
        """
        try:
            content = await file.read()
            text = content.decode('utf-8')
        except Exception:
            raise HTTPException(status_code=400, detail="Failed to decode file. Must be UTF-8 text (.txt or .md).")

        if len(text) > settings.MAX_UPLOAD_CHARS:
            logger.warning(f"File upload rejected: {len(text)} characters exceeds limit of {settings.MAX_UPLOAD_CHARS}.")
            raise HTTPException(
                status_code=400, 
                detail=f"File too large. Maximum allowed is {settings.MAX_UPLOAD_CHARS} characters to prevent context window crash."
            )
            
        return text

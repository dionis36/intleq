from fastapi import APIRouter, Depends, UploadFile, File
from app.api.dependencies import get_current_user
from app.models.user import User
from app.upload.parser_service import ParserService
from app.chat.memory_service import MemoryService

router = APIRouter()
parser = ParserService()
memory = MemoryService()

@router.post("/document", tags=["Uploads", "Students"])
async def upload_document(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user)
):
    """
    Allows an authenticated student to upload a private .txt or .md file.
    The text is validated against MAX_UPLOAD_CHARS and temporarily saved 
    in session memory so the LLM can reference it during /ask requests.
    """
    text = await parser.parse_and_validate(file)
    memory.set_context(current_user.id, text)
    return {"status": "success", "message": f"Document '{file.filename}' loaded into active session memory."}

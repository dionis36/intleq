from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.connection import get_db
from app.api.dependencies import get_current_admin
from app.models.user import User
from app.rag.ingest_service import IngestService

router = APIRouter()

@router.post("/ingest-faq", tags=["Admin", "RAG"])
async def ingest_faq(
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(get_current_admin)
):
    """
    Admin-only endpoint. Upload a .md or .txt file containing global knowledge (e.g., University Rules).
    The file will be chunked, embedded via Ollama, and permanently saved to the Postgres Vector database.
    """
    if not file.filename.endswith(('.md', '.txt')):
        raise HTTPException(status_code=400, detail="Only .md and .txt files are supported for ingestion.")
    
    try:
        content = await file.read()
        text = content.decode('utf-8')
    except Exception:
        raise HTTPException(status_code=400, detail="Failed to read the file. Ensure it is valid text.")
    
    if not text.strip():
        raise HTTPException(status_code=400, detail="The provided file is completely empty.")
        
    # Trigger the ingestion pipeline
    ingest_service = IngestService(db)
    await ingest_service.ingest_document(text)
    
    return {"status": "success", "message": f"Successfully vectorized and ingested '{file.filename}' into the global knowledge base."}

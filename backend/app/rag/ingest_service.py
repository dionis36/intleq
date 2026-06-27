from sqlalchemy.ext.asyncio import AsyncSession
from app.rag.embeddings_service import EmbeddingsService
from app.models.faq import FAQChunk
from app.core.logger import logger

class IngestService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.embeddings = EmbeddingsService()

    def chunk_text(self, text: str, chunk_size: int = 500, overlap: int = 50) -> list[str]:
        """
        Basic algorithm to split a large document into overlapping chunks.
        Overlap ensures we don't cut a sentence exactly in half without context.
        """
        chunks = []
        start = 0
        while start < len(text):
            end = start + chunk_size
            chunk = text[start:end]
            chunks.append(chunk)
            start += chunk_size - overlap
        return chunks

    async def ingest_document(self, text: str):
        """
        Takes raw document text, chunks it, embeds each chunk, and saves it to Postgres.
        """
        chunks = self.chunk_text(text)
        logger.info(f"Splitting document into {len(chunks)} chunks for vectorization.")
        
        for idx, chunk in enumerate(chunks):
            embedding = await self.embeddings.get_embedding(chunk)
            if embedding:
                faq_chunk = FAQChunk(content=chunk, embedding=embedding)
                self.db.add(faq_chunk)
                logger.info(f"Successfully vectorized and queued chunk {idx + 1}/{len(chunks)}")
                
        # Commit the entire batch to the database at once
        await self.db.commit()
        logger.info("Knowledge Base successfully updated in Postgres pgvector.")

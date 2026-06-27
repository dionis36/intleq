from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.models.faq import FAQChunk
from app.rag.embeddings_service import EmbeddingsService

class RetrieveService:
    def __init__(self, db: AsyncSession):
        self.db = db
        self.embeddings = EmbeddingsService()
        
    async def search(self, query: str, limit: int = 3) -> str:
        """
        Vectorizes the user's question, performs an L2 distance nearest-neighbor 
        search against the Postgres database, and returns the combined context.
        """
        query_embedding = await self.embeddings.get_embedding(query)
        if not query_embedding:
            return ""
            
        # Perform L2 distance search (<->) using pgvector
        stmt = select(FAQChunk).order_by(FAQChunk.embedding.l2_distance(query_embedding)).limit(limit)
        result = await self.db.execute(stmt)
        chunks = result.scalars().all()
        
        if not chunks:
            return ""
            
        # Combine the most relevant knowledge blocks into a single string
        context = "\n---\n".join([chunk.content for chunk in chunks])
        return context

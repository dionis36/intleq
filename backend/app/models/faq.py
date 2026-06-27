import uuid
from sqlalchemy import Column, String, Text
from pgvector.sqlalchemy import Vector
from app.models.base import Base

class FAQChunk(Base):
    __tablename__ = "faq_chunks"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()), index=True)
    content = Column(Text, nullable=False)
    
    # Embedding column size for nomic-embed-text is 768
    embedding = Column(Vector(768))

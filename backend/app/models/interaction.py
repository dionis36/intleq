import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Text, DateTime
from app.models.base import Base

class InteractionLog(Base):
    __tablename__ = "interaction_logs"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()), index=True)
    user_id = Column(String, nullable=True, index=True)  # Ready for Auth layer later
    question = Column(Text, nullable=False)
    answer = Column(Text, nullable=False)
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    error = Column(Text, nullable=True)
    rating = Column(String, nullable=True)

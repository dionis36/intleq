import uuid
from sqlalchemy import Column, String
from app.models.base import Base

class User(Base):
    """
    SQLAlchemy model representing an authenticated user.
    """
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()), index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(String, default="student", nullable=False)  # Acceptable: 'student', 'admin'

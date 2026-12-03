from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, Integer

from .meta import Base


class BaseModel(Base):
    """Class dasar abstrak dengan kolom id, created_at, dan updated_at."""
    __abstract__ = True

    id = Column(Integer, primary_key=True, autoincrement=True)
    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    updated_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

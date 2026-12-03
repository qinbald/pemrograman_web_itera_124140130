from sqlalchemy import Boolean, Column, Date, String
from sqlalchemy.orm import relationship

from .base import BaseModel


class User(BaseModel):
    """Model ORM untuk tabel users."""
    __tablename__ = 'users'

    name = Column(String(100), nullable=False, index=True)
    email = Column(String(120), unique=True, nullable=False)
    birth_date = Column(Date, nullable=False)
    is_active = Column(Boolean, default=True)

    # Relasi One-to-Many: satu user dapat memiliki banyak order
    orders = relationship(
        'Order',
        back_populates='user',
        cascade='all, delete-orphan',
    )

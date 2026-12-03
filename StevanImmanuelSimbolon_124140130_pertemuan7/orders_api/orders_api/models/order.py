from sqlalchemy import Boolean, Column, Float, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from .base import BaseModel


class Order(BaseModel):
    """Model ORM untuk tabel orders."""
    __tablename__ = 'orders'

    order_code = Column(String(50), unique=True, nullable=False)
    item_name = Column(String(150), nullable=False)
    total_price = Column(Float, nullable=False)
    status = Column(String(30), default='pending', nullable=False)
    is_active = Column(Boolean, default=True)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False)

    # Relasi Many-to-One: setiap order dimiliki oleh satu user
    user = relationship('User', back_populates='orders')

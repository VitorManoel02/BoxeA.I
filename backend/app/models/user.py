from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column

from app.core.security import hash_password
from app.db.base import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)

    def set_password(self, plain_password: str) -> None:
        self.password_hash = hash_password(plain_password)

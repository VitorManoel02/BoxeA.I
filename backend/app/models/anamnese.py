import datetime

from sqlalchemy import Date, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class Anamnese(Base):
    __tablename__ = "anamneses"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), unique=True, nullable=False)

    # Formulário
    birth_date: Mapped[datetime.date] = mapped_column(Date, nullable=False)
    sex: Mapped[str] = mapped_column(String(50), nullable=False)
    weight_kg: Mapped[float] = mapped_column(Float, nullable=False)
    height_cm: Mapped[float] = mapped_column(Float, nullable=False)
    weight_category: Mapped[str] = mapped_column(String(50), nullable=False)
    experience_months: Mapped[int] = mapped_column(Integer, nullable=False)
    dominant_hand: Mapped[str] = mapped_column(String(20), nullable=False)
    injury_history: Mapped[str | None] = mapped_column(Text, nullable=True)
    main_goal: Mapped[str] = mapped_column(String(100), nullable=False)

    # Perguntas de estilo de luta
    preferred_distance: Mapped[str] = mapped_column(String(20), nullable=False)
    pressure_behavior: Mapped[str] = mapped_column(String(20), nullable=False)
    predominant_trait: Mapped[str] = mapped_column(String(20), nullable=False)

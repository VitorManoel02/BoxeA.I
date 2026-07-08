import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class AnamneseCreate(BaseModel):
    birth_date: datetime.date
    age: int = Field(ge=0, le=120)
    sex: str = Field(min_length=1, max_length=50)
    weight_kg: float = Field(gt=0)
    height_cm: float = Field(gt=0)
    weight_category: str = Field(min_length=1, max_length=50)
    experience_level: Literal["iniciante", "intermediario", "avancado"]
    dominant_hand: str = Field(min_length=1, max_length=20)
    has_injury: bool
    injury_history: str | None = None
    goal: Literal["perder_peso", "condicionamento", "tecnica", "competir"]

    preferred_distance: str = Field(min_length=1, max_length=20)
    pressure_behavior: str = Field(min_length=1, max_length=20)
    predominant_trait: str = Field(min_length=1, max_length=20)


class AnamneseOut(AnamneseCreate):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int

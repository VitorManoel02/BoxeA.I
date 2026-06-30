import datetime

from pydantic import BaseModel, ConfigDict


class AnaliseOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    metrics: dict
    feedback: list[str]
    created_at: datetime.datetime

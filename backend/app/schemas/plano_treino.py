import datetime

from pydantic import BaseModel, ConfigDict


class PlanoTreinoOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    based_on_analise_id: int | None
    plano: dict
    created_at: datetime.datetime
    updated_at: datetime.datetime

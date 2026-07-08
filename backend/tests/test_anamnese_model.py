import datetime

import pytest
from sqlalchemy.exc import IntegrityError

from app.models.anamnese import Anamnese
from app.models.user import User


def _create_user(db_session, email="lutador@example.com"):
    user = User(email=email, name="Lutador")
    user.set_password("senha-segura-123")
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user


def test_create_anamnese_for_user(db_session):
    user = _create_user(db_session)

    anamnese = Anamnese(
        user_id=user.id,
        birth_date=datetime.date(1995, 5, 20),
        age=30,
        sex="masculino",
        weight_kg=70.5,
        height_cm=175,
        weight_category="leve",
        experience_level="intermediario",
        dominant_hand="destro",
        has_injury=True,
        injury_history="Nenhuma lesão relevante",
        goal="competir",
        preferred_distance="curta",
        pressure_behavior="avanca",
        predominant_trait="potencia",
    )

    db_session.add(anamnese)
    db_session.commit()
    db_session.refresh(anamnese)

    assert anamnese.id is not None
    assert anamnese.user_id == user.id
    assert anamnese.weight_category == "leve"


def test_user_can_have_only_one_anamnese(db_session):
    user = _create_user(db_session)

    common_fields = dict(
        user_id=user.id,
        birth_date=datetime.date(1995, 5, 20),
        age=30,
        sex="masculino",
        weight_kg=70.5,
        height_cm=175,
        weight_category="leve",
        experience_level="intermediario",
        dominant_hand="destro",
        has_injury=False,
        goal="competir",
        preferred_distance="curta",
        pressure_behavior="avanca",
        predominant_trait="potencia",
    )

    db_session.add(Anamnese(**common_fields))
    db_session.commit()

    db_session.add(Anamnese(**common_fields))
    with pytest.raises(IntegrityError):
        db_session.commit()

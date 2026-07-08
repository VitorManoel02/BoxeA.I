import pytest
from sqlalchemy.exc import IntegrityError

from app.models.analise import AnaliseTecnica
from app.models.plano_treino import PlanoTreino
from app.models.user import User


def _create_user(db_session, email="lutador@example.com"):
    user = User(email=email, name="Lutador")
    user.set_password("senha-segura-123")
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user


def test_create_plano_treino_for_user(db_session):
    user = _create_user(db_session)

    plano = PlanoTreino(
        user_id=user.id,
        plano={"dias_por_semana": 3, "sessoes": []},
    )

    db_session.add(plano)
    db_session.commit()
    db_session.refresh(plano)

    assert plano.id is not None
    assert plano.user_id == user.id
    assert plano.based_on_analise_id is None
    assert plano.plano["dias_por_semana"] == 3
    assert plano.created_at is not None
    assert plano.updated_at is not None


def test_plano_treino_can_reference_an_analise(db_session):
    user = _create_user(db_session)
    analise = AnaliseTecnica(user_id=user.id, metrics={}, feedback=[])
    db_session.add(analise)
    db_session.commit()
    db_session.refresh(analise)

    plano = PlanoTreino(user_id=user.id, based_on_analise_id=analise.id, plano={})
    db_session.add(plano)
    db_session.commit()
    db_session.refresh(plano)

    assert plano.based_on_analise_id == analise.id


def test_user_can_have_only_one_plano_treino(db_session):
    user = _create_user(db_session)

    db_session.add(PlanoTreino(user_id=user.id, plano={}))
    db_session.commit()

    db_session.add(PlanoTreino(user_id=user.id, plano={}))
    with pytest.raises(IntegrityError):
        db_session.commit()

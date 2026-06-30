from app.models.analise import AnaliseTecnica
from app.models.user import User


def _create_user(db_session, email="lutador@example.com"):
    user = User(email=email, name="Lutador")
    user.set_password("senha-segura-123")
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user


def test_create_analise_for_user(db_session):
    user = _create_user(db_session)

    analise = AnaliseTecnica(
        user_id=user.id,
        metrics={"elbow_angle_avg": 95.2, "guard_height_avg": 0.1},
        feedback=["Mantenha a guarda mais alta", "Boa largura de base"],
    )

    db_session.add(analise)
    db_session.commit()
    db_session.refresh(analise)

    assert analise.id is not None
    assert analise.user_id == user.id
    assert analise.metrics["elbow_angle_avg"] == 95.2
    assert "Mantenha a guarda mais alta" in analise.feedback
    assert analise.created_at is not None


def test_user_can_have_multiple_analises(db_session):
    user = _create_user(db_session)

    db_session.add(AnaliseTecnica(user_id=user.id, metrics={}, feedback=["a"]))
    db_session.add(AnaliseTecnica(user_id=user.id, metrics={}, feedback=["b"]))
    db_session.commit()

    analises = db_session.query(AnaliseTecnica).filter(AnaliseTecnica.user_id == user.id).all()
    assert len(analises) == 2

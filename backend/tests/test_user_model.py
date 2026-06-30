from app.core.security import verify_password
from app.models.user import User


def test_create_user_hashes_password(db_session):
    user = User(email="lutador@example.com", name="Lutador Teste")
    user.set_password("senha-segura-123")

    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)

    assert user.id is not None
    assert user.password_hash != "senha-segura-123"
    assert verify_password("senha-segura-123", user.password_hash)


def test_email_must_be_unique(db_session):
    user1 = User(email="duplicado@example.com", name="Primeiro")
    user1.set_password("senha-123")
    db_session.add(user1)
    db_session.commit()

    user2 = User(email="duplicado@example.com", name="Segundo")
    user2.set_password("outra-senha")
    db_session.add(user2)

    import pytest
    from sqlalchemy.exc import IntegrityError

    with pytest.raises(IntegrityError):
        db_session.commit()

def _register(client, email="lutador@example.com", password="senha-segura-123"):
    return client.post(
        "/auth/register",
        json={"email": email, "name": "Lutador", "password": password},
    )


def test_login_success_returns_access_token(client):
    _register(client)

    response = client.post(
        "/auth/login",
        json={"email": "lutador@example.com", "password": "senha-segura-123"},
    )

    assert response.status_code == 200
    body = response.json()
    assert body["token_type"] == "bearer"
    assert isinstance(body["access_token"], str) and len(body["access_token"]) > 0


def test_login_wrong_password_returns_401(client):
    _register(client)

    response = client.post(
        "/auth/login",
        json={"email": "lutador@example.com", "password": "senha-errada"},
    )

    assert response.status_code == 401


def test_login_user_not_found_returns_401(client):
    response = client.post(
        "/auth/login",
        json={"email": "inexistente@example.com", "password": "qualquer-senha"},
    )

    assert response.status_code == 401

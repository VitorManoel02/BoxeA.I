def _register_and_login(client, email="lutador@example.com", name="Lutador Teste"):
    client.post(
        "/auth/register",
        json={"email": email, "name": name, "password": "senha-segura-123"},
    )
    login_response = client.post(
        "/auth/login", json={"email": email, "password": "senha-segura-123"}
    )
    token = login_response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_get_me_returns_current_user_data(client):
    headers = _register_and_login(client)

    response = client.get("/auth/me", headers=headers)

    assert response.status_code == 200
    body = response.json()
    assert body["email"] == "lutador@example.com"
    assert body["name"] == "Lutador Teste"


def test_get_me_requires_authentication(client):
    response = client.get("/auth/me")

    assert response.status_code == 401

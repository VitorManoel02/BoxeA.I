def test_register_creates_user(client):
    response = client.post(
        "/auth/register",
        json={
            "email": "novo@example.com",
            "name": "Novo Lutador",
            "password": "senha-segura-123",
        },
    )

    assert response.status_code == 201
    body = response.json()
    assert body["email"] == "novo@example.com"
    assert body["name"] == "Novo Lutador"
    assert "password" not in body
    assert "password_hash" not in body


def test_register_rejects_duplicate_email(client):
    payload = {"email": "duplicado@example.com", "name": "A", "password": "senha-123456"}
    client.post("/auth/register", json=payload)

    response = client.post("/auth/register", json={**payload, "name": "B"})

    assert response.status_code == 409
    assert "email" in response.json()["detail"].lower()


def test_register_rejects_invalid_data(client):
    response = client.post(
        "/auth/register",
        json={"email": "nao-eh-email", "name": "", "password": "123"},
    )

    assert response.status_code == 422

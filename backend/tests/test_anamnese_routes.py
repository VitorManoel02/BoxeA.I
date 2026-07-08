VALID_ANAMNESE_PAYLOAD = {
    "birth_date": "1995-05-20",
    "age": 30,
    "sex": "masculino",
    "weight_kg": 70.5,
    "height_cm": 175,
    "weight_category": "leve",
    "experience_level": "intermediario",
    "dominant_hand": "destro",
    "has_injury": True,
    "injury_history": "Nenhuma lesão relevante",
    "goal": "competir",
    "preferred_distance": "curta",
    "pressure_behavior": "avanca",
    "predominant_trait": "potencia",
}


def _register_and_login(client, email="lutador@example.com"):
    client.post(
        "/auth/register",
        json={"email": email, "name": "Lutador", "password": "senha-segura-123"},
    )
    login_response = client.post(
        "/auth/login", json={"email": email, "password": "senha-segura-123"}
    )
    token = login_response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_create_anamnese_for_authenticated_user(client):
    headers = _register_and_login(client)

    response = client.post("/anamnese", json=VALID_ANAMNESE_PAYLOAD, headers=headers)

    assert response.status_code == 201
    body = response.json()
    assert body["weight_category"] == "leve"
    assert body["preferred_distance"] == "curta"


def test_create_anamnese_rejects_invalid_data(client):
    headers = _register_and_login(client)
    invalid_payload = {**VALID_ANAMNESE_PAYLOAD, "weight_kg": "não é número"}

    response = client.post("/anamnese", json=invalid_payload, headers=headers)

    assert response.status_code == 422


def test_create_anamnese_requires_authentication(client):
    response = client.post("/anamnese", json=VALID_ANAMNESE_PAYLOAD)

    assert response.status_code == 401


def test_resubmitting_anamnese_updates_the_existing_record(client):
    headers = _register_and_login(client)

    first = client.post("/anamnese", json=VALID_ANAMNESE_PAYLOAD, headers=headers)
    assert first.status_code == 201
    original_id = first.json()["id"]

    updated_payload = {**VALID_ANAMNESE_PAYLOAD, "weight_category": "medio", "goal": "tecnica"}
    second = client.post("/anamnese", json=updated_payload, headers=headers)

    assert second.status_code == 201
    body = second.json()
    assert body["id"] == original_id
    assert body["weight_category"] == "medio"
    assert body["goal"] == "tecnica"

    me = client.get("/anamnese/me", headers=headers)
    assert me.json()["weight_category"] == "medio"

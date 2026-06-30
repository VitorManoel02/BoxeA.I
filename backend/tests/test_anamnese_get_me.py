from tests.test_anamnese_routes import VALID_ANAMNESE_PAYLOAD, _register_and_login


def test_get_my_anamnese_returns_saved_data(client):
    headers = _register_and_login(client)
    client.post("/anamnese", json=VALID_ANAMNESE_PAYLOAD, headers=headers)

    response = client.get("/anamnese/me", headers=headers)

    assert response.status_code == 200
    body = response.json()
    assert body["weight_category"] == "leve"
    assert body["main_goal"] == "competir"


def test_get_my_anamnese_returns_404_when_not_created(client):
    headers = _register_and_login(client)

    response = client.get("/anamnese/me", headers=headers)

    assert response.status_code == 404


def test_get_my_anamnese_requires_authentication(client):
    response = client.get("/anamnese/me")

    assert response.status_code == 401

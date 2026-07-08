from app.routers.analise import get_extrair_metricas
from tests.test_analise_routes import _fake_video_file, _override_metrics
from tests.test_anamnese_routes import VALID_ANAMNESE_PAYLOAD, _register_and_login


def test_create_plano_requires_authentication(client):
    response = client.post("/plano-treino")

    assert response.status_code == 401


def test_create_plano_without_anamnese_returns_400(client):
    headers = _register_and_login(client)

    response = client.post("/plano-treino", headers=headers)

    assert response.status_code == 400


def test_create_plano_for_authenticated_user_with_anamnese(client):
    headers = _register_and_login(client)
    client.post("/anamnese", json=VALID_ANAMNESE_PAYLOAD, headers=headers)

    response = client.post("/plano-treino", headers=headers)

    assert response.status_code == 201
    body = response.json()
    assert body["plano"]["nivel_experiencia"] == VALID_ANAMNESE_PAYLOAD["experience_level"]


def test_create_plano_without_analise_has_no_based_on_analise_id(client):
    headers = _register_and_login(client)
    client.post("/anamnese", json=VALID_ANAMNESE_PAYLOAD, headers=headers)

    response = client.post("/plano-treino", headers=headers)

    body = response.json()
    assert body["based_on_analise_id"] is None
    assert body["plano"]["pontos_de_atencao"] == []


def test_create_plano_uses_latest_analise(client):
    from app.main import app

    headers = _register_and_login(client)
    client.post("/anamnese", json=VALID_ANAMNESE_PAYLOAD, headers=headers)

    _override_metrics(client, app, metrics={"elbow_angle_avg": 150})
    analise = client.post("/analises", files=_fake_video_file(), headers=headers)
    app.dependency_overrides.pop(get_extrair_metricas, None)

    response = client.post("/plano-treino", headers=headers)

    body = response.json()
    assert body["based_on_analise_id"] == analise.json()["id"]
    assert len(body["plano"]["pontos_de_atencao"]) > 0


def test_create_plano_uses_the_most_recent_analise_when_multiple_exist(client):
    from app.main import app

    headers = _register_and_login(client)
    client.post("/anamnese", json=VALID_ANAMNESE_PAYLOAD, headers=headers)

    _override_metrics(client, app, metrics={"elbow_angle_avg": 90})
    client.post("/analises", files=_fake_video_file(), headers=headers)
    _override_metrics(client, app, metrics={"elbow_angle_avg": 150})
    ultima = client.post("/analises", files=_fake_video_file(), headers=headers)
    app.dependency_overrides.pop(get_extrair_metricas, None)

    response = client.post("/plano-treino", headers=headers)

    assert response.json()["based_on_analise_id"] == ultima.json()["id"]


def test_regenerating_plano_updates_the_existing_record_in_place(client):
    headers = _register_and_login(client)
    client.post("/anamnese", json=VALID_ANAMNESE_PAYLOAD, headers=headers)

    first = client.post("/plano-treino", headers=headers)
    second = client.post("/plano-treino", headers=headers)

    assert first.json()["id"] == second.json()["id"]


def test_get_my_plano_returns_the_plan(client):
    headers = _register_and_login(client)
    client.post("/anamnese", json=VALID_ANAMNESE_PAYLOAD, headers=headers)
    client.post("/plano-treino", headers=headers)

    response = client.get("/plano-treino/me", headers=headers)

    assert response.status_code == 200
    assert response.json()["plano"]["dias_por_semana"] > 0


def test_get_my_plano_requires_authentication(client):
    response = client.get("/plano-treino/me")

    assert response.status_code == 401


def test_get_my_plano_not_found_returns_404(client):
    headers = _register_and_login(client)

    response = client.get("/plano-treino/me", headers=headers)

    assert response.status_code == 404


def test_plano_de_um_usuario_nao_vaza_para_outro(client):
    headers_a = _register_and_login(client, email="lutador-a@example.com")
    headers_b = _register_and_login(client, email="lutador-b@example.com")
    client.post("/anamnese", json=VALID_ANAMNESE_PAYLOAD, headers=headers_a)

    client.post("/plano-treino", headers=headers_a)
    response = client.get("/plano-treino/me", headers=headers_b)

    assert response.status_code == 404

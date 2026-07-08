import io

from app.routers.analise import get_extrair_metricas

ANAMNESE_PAYLOAD = {
    "birth_date": "1995-05-20",
    "age": 30,
    "sex": "masculino",
    "weight_kg": 70.5,
    "height_cm": 175,
    "weight_category": "leve",
    "experience_level": "intermediario",
    "dominant_hand": "destro",
    "has_injury": False,
    "goal": "competir",
    "preferred_distance": "curta",
    "pressure_behavior": "avanca",
    "predominant_trait": "potencia",
}

FAKE_METRICS = {
    "elbow_angle_avg": 90,
    "guard_height_avg": -0.1,
    "stance_width_ratio": 1.0,
    "head_movement_variance": 0.01,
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


def _fake_video_file():
    return {"video": ("clipe.mp4", io.BytesIO(b"fake-video-bytes"), "video/mp4")}


def _override_metrics(client, app, metrics=None, raise_error: Exception | None = None):
    def fake_extrair_metricas():
        def _extract(path: str):
            if raise_error:
                raise raise_error
            return metrics or FAKE_METRICS

        return _extract

    app.dependency_overrides[get_extrair_metricas] = fake_extrair_metricas


def test_create_analise_returns_feedback(client):
    from app.main import app

    headers = _register_and_login(client)
    client.post("/anamnese", json=ANAMNESE_PAYLOAD, headers=headers)
    _override_metrics(client, app)

    response = client.post("/analises", files=_fake_video_file(), headers=headers)

    assert response.status_code == 201
    body = response.json()
    assert body["metrics"]["elbow_angle_avg"] == 90
    assert len(body["feedback"]) > 0
    app.dependency_overrides.pop(get_extrair_metricas, None)


def test_create_analise_works_without_anamnese(client):
    from app.main import app

    headers = _register_and_login(client, email="sem-anamnese@example.com")
    _override_metrics(client, app)

    response = client.post("/analises", files=_fake_video_file(), headers=headers)

    assert response.status_code == 201
    app.dependency_overrides.pop(get_extrair_metricas, None)


def test_create_analise_requires_authentication(client):
    response = client.post("/analises", files=_fake_video_file())

    assert response.status_code == 401


def test_create_analise_returns_422_when_no_pose_detected(client):
    from app.main import app

    headers = _register_and_login(client, email="sem-pose@example.com")
    _override_metrics(client, app, raise_error=ValueError("Nenhuma pose detectada"))

    response = client.post("/analises", files=_fake_video_file(), headers=headers)

    assert response.status_code == 422
    assert "pose" in response.json()["detail"].lower()
    app.dependency_overrides.pop(get_extrair_metricas, None)


def test_list_analises_returns_only_current_user_analises(client):
    from app.main import app

    headers_a = _register_and_login(client, email="lutador-a@example.com")
    headers_b = _register_and_login(client, email="lutador-b@example.com")
    _override_metrics(client, app)

    client.post("/analises", files=_fake_video_file(), headers=headers_a)
    client.post("/analises", files=_fake_video_file(), headers=headers_a)
    client.post("/analises", files=_fake_video_file(), headers=headers_b)
    app.dependency_overrides.pop(get_extrair_metricas, None)

    response = client.get("/analises", headers=headers_a)

    assert response.status_code == 200
    assert len(response.json()) == 2


def test_get_analise_by_id(client):
    from app.main import app

    headers = _register_and_login(client, email="lutador-c@example.com")
    _override_metrics(client, app)
    created = client.post("/analises", files=_fake_video_file(), headers=headers)
    app.dependency_overrides.pop(get_extrair_metricas, None)
    analise_id = created.json()["id"]

    response = client.get(f"/analises/{analise_id}", headers=headers)

    assert response.status_code == 200
    assert response.json()["id"] == analise_id


def test_get_analise_not_found_returns_404(client):
    headers = _register_and_login(client, email="lutador-d@example.com")

    response = client.get("/analises/99999", headers=headers)

    assert response.status_code == 404


def test_list_analises_requires_authentication(client):
    response = client.get("/analises")

    assert response.status_code == 401

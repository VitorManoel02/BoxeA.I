from app.core.feedback_rules import gerar_feedback


def test_guarda_aberta_gera_alerta():
    metrics = {
        "elbow_angle_avg": 150,
        "guard_height_avg": -0.1,
        "stance_width_ratio": 1.0,
        "head_movement_variance": 0.01,
    }
    feedback = gerar_feedback(metrics)
    assert any("guarda" in f.lower() and "aberta" in f.lower() for f in feedback)


def test_guarda_fechada_nao_gera_alerta_de_guarda_aberta():
    metrics = {
        "elbow_angle_avg": 90,
        "guard_height_avg": -0.1,
        "stance_width_ratio": 1.0,
        "head_movement_variance": 0.01,
    }
    feedback = gerar_feedback(metrics)
    assert not any("guarda" in f.lower() and "aberta" in f.lower() for f in feedback)


def test_maos_baixas_gera_alerta():
    metrics = {
        "elbow_angle_avg": 90,
        "guard_height_avg": 0.1,
        "stance_width_ratio": 1.0,
        "head_movement_variance": 0.01,
    }
    feedback = gerar_feedback(metrics)
    assert any("mãos baixas" in f.lower() for f in feedback)


def test_base_muito_estreita_gera_alerta():
    metrics = {
        "elbow_angle_avg": 90,
        "guard_height_avg": -0.1,
        "stance_width_ratio": 0.5,
        "head_movement_variance": 0.01,
    }
    feedback = gerar_feedback(metrics)
    assert any("base" in f.lower() and "estreita" in f.lower() for f in feedback)


def test_base_muito_aberta_gera_alerta():
    metrics = {
        "elbow_angle_avg": 90,
        "guard_height_avg": -0.1,
        "stance_width_ratio": 2.0,
        "head_movement_variance": 0.01,
    }
    feedback = gerar_feedback(metrics)
    assert any("base" in f.lower() and "aberta" in f.lower() for f in feedback)


def test_pouca_movimentacao_de_cabeca_gera_alerta():
    metrics = {
        "elbow_angle_avg": 90,
        "guard_height_avg": -0.1,
        "stance_width_ratio": 1.0,
        "head_movement_variance": 0.0001,
    }
    feedback = gerar_feedback(metrics)
    assert any("cabeça" in f.lower() for f in feedback)


def test_cruza_com_anamnese_potencia_e_base_estreita():
    metrics = {
        "elbow_angle_avg": 90,
        "guard_height_avg": -0.1,
        "stance_width_ratio": 0.5,
        "head_movement_variance": 0.01,
    }
    feedback = gerar_feedback(metrics, predominant_trait="potencia")
    assert any("potência" in f.lower() for f in feedback)


def test_cruza_com_anamnese_distancia_curta_e_maos_baixas():
    metrics = {
        "elbow_angle_avg": 90,
        "guard_height_avg": 0.1,
        "stance_width_ratio": 1.0,
        "head_movement_variance": 0.01,
    }
    feedback = gerar_feedback(metrics, preferred_distance="curta")
    assert any("curta distância" in f.lower() for f in feedback)


def test_retorna_lista_nao_vazia_mesmo_sem_metricas_problematicas():
    metrics = {
        "elbow_angle_avg": 90,
        "guard_height_avg": -0.1,
        "stance_width_ratio": 1.0,
        "head_movement_variance": 0.01,
    }
    feedback = gerar_feedback(metrics)
    assert len(feedback) > 0

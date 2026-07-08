from app.core.plano_treino import FOCOS_RESTRITOS_INICIANTE, gerar_plano


def _anamnese(**overrides):
    base = {
        "experience_level": "intermediario",
        "goal": "condicionamento",
        "has_injury": False,
        "injury_history": None,
    }
    base.update(overrides)
    return base


def test_iniciante_tem_3_dias_por_semana():
    plano = gerar_plano(_anamnese(experience_level="iniciante"))
    assert plano["dias_por_semana"] == 3


def test_intermediario_tem_4_dias_por_semana():
    plano = gerar_plano(_anamnese(experience_level="intermediario"))
    assert plano["dias_por_semana"] == 4


def test_avancado_tem_5_dias_por_semana():
    plano = gerar_plano(_anamnese(experience_level="avancado"))
    assert plano["dias_por_semana"] == 5


def test_numero_de_sessoes_bate_com_dias_por_semana():
    plano = gerar_plano(_anamnese(experience_level="avancado"))
    assert len(plano["sessoes"]) == plano["dias_por_semana"]


def test_objetivo_perder_peso_prioriza_condicionamento():
    plano = gerar_plano(_anamnese(experience_level="avancado", goal="perder_peso"))
    focos = [s["foco"] for s in plano["sessoes"]]
    assert focos.count("condicionamento") > len(focos) / 2


def test_objetivo_tecnica_prioriza_sessoes_de_tecnica():
    plano = gerar_plano(_anamnese(experience_level="avancado", goal="tecnica"))
    focos = [s["foco"] for s in plano["sessoes"]]
    assert focos.count("tecnica") > len(focos) / 2


def test_objetivo_competir_inclui_forca_potencia_e_aplicacao_para_avancado():
    plano = gerar_plano(_anamnese(experience_level="avancado", goal="competir"))
    focos = {s["foco"] for s in plano["sessoes"]}
    assert "forca_potencia" in focos
    assert "aplicacao" in focos


def test_iniciante_nunca_recebe_sessao_de_aplicacao_ou_forca_potencia():
    plano = gerar_plano(_anamnese(experience_level="iniciante", goal="competir"))
    focos = {s["foco"] for s in plano["sessoes"]}
    assert focos.isdisjoint(FOCOS_RESTRITOS_INICIANTE)


def test_sem_metrics_nao_gera_pontos_de_atencao_nem_drills():
    plano = gerar_plano(_anamnese())
    assert plano["pontos_de_atencao"] == []
    assert all(s["exercicios_complementares"] == [] for s in plano["sessoes"])


def test_cotovelo_aberto_gera_ponto_de_atencao_e_drill_de_guarda_fechada():
    plano = gerar_plano(_anamnese(), metrics={"elbow_angle_avg": 150})
    assert any("guarda" in p.lower() and "aberta" in p.lower() for p in plano["pontos_de_atencao"])
    drills = [d for s in plano["sessoes"] for d in s["exercicios_complementares"]]
    assert any("guarda fechada" in d.lower() for d in drills)


def test_maos_baixas_gera_ponto_de_atencao_e_drill_de_guarda_alta():
    plano = gerar_plano(_anamnese(), metrics={"guard_height_avg": 0.1})
    assert any("mãos baixas" in p.lower() for p in plano["pontos_de_atencao"])
    drills = [d for s in plano["sessoes"] for d in s["exercicios_complementares"]]
    assert any("guarda alta" in d.lower() for d in drills)


def test_base_estreita_gera_drill_de_base():
    plano = gerar_plano(_anamnese(), metrics={"stance_width_ratio": 0.5})
    assert any("base" in p.lower() and "estreita" in p.lower() for p in plano["pontos_de_atencao"])
    drills = [d for s in plano["sessoes"] for d in s["exercicios_complementares"]]
    assert any("base" in d.lower() for d in drills)


def test_base_aberta_gera_drill_de_base():
    plano = gerar_plano(_anamnese(), metrics={"stance_width_ratio": 2.0})
    assert any("base" in p.lower() and "aberta" in p.lower() for p in plano["pontos_de_atencao"])
    drills = [d for s in plano["sessoes"] for d in s["exercicios_complementares"]]
    assert any("base" in d.lower() for d in drills)


def test_pouca_movimentacao_de_cabeca_gera_drill_de_esquiva():
    plano = gerar_plano(_anamnese(), metrics={"head_movement_variance": 0.0001})
    assert any("cabeça" in p.lower() for p in plano["pontos_de_atencao"])
    drills = [d for s in plano["sessoes"] for d in s["exercicios_complementares"]]
    assert any("esquiva" in d.lower() for d in drills)


def test_drills_sao_inseridos_na_primeira_sessao_de_tecnica():
    plano = gerar_plano(_anamnese(experience_level="avancado"), metrics={"elbow_angle_avg": 150})
    primeira_tecnica = next(s for s in plano["sessoes"] if s["foco"] == "tecnica")
    assert primeira_tecnica["exercicios_complementares"] != []
    outras = [s for s in plano["sessoes"] if s is not primeira_tecnica]
    assert all(s["exercicios_complementares"] == [] for s in outras)


def test_has_injury_true_com_historico_gera_aviso_com_texto_do_historico():
    plano = gerar_plano(_anamnese(has_injury=True, injury_history="Lesão no ombro direito"))
    assert plano["aviso_lesao"] is not None
    assert "ombro direito" in plano["aviso_lesao"]


def test_has_injury_true_sem_historico_gera_aviso_generico():
    plano = gerar_plano(_anamnese(has_injury=True, injury_history=None))
    assert plano["aviso_lesao"] is not None


def test_has_injury_false_nao_gera_aviso():
    plano = gerar_plano(_anamnese(has_injury=False))
    assert plano["aviso_lesao"] is None


def test_estrutura_do_dict_retornado():
    plano = gerar_plano(_anamnese())
    assert set(plano.keys()) == {
        "dias_por_semana",
        "objetivo",
        "nivel_experiencia",
        "sessoes",
        "pontos_de_atencao",
        "aviso_lesao",
    }
    for sessao in plano["sessoes"]:
        assert set(sessao.keys()) == {
            "dia",
            "foco",
            "titulo",
            "duracao_min",
            "exercicios",
            "exercicios_complementares",
        }

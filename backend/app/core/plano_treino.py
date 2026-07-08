from app.core.feedback_rules import (
    ELBOW_ANGLE_ABERTA,
    GUARD_HEIGHT_BAIXA,
    HEAD_MOVEMENT_BAIXO,
    STANCE_WIDTH_ABERTA,
    STANCE_WIDTH_ESTREITA,
)

DIAS_POR_EXPERIENCIA = {
    "iniciante": 3,
    "intermediario": 4,
    "avancado": 5,
}

# Rotação de foco de sessão por objetivo, na ordem em que preenche os dias da semana.
ROTACAO_POR_OBJETIVO = {
    "perder_peso": [
        "condicionamento", "tecnica", "condicionamento", "forca_funcional", "condicionamento",
    ],
    "condicionamento": [
        "condicionamento", "tecnica", "condicionamento", "aplicacao", "mobilidade_recuperacao",
    ],
    "tecnica": [
        "tecnica", "condicionamento", "tecnica", "aplicacao", "tecnica",
    ],
    "competir": [
        "tecnica", "forca_potencia", "aplicacao", "condicionamento", "aplicacao",
    ],
}

# Focos de alta intensidade/contato — não recomendados para quem está começando.
FOCOS_RESTRITOS_INICIANTE = {"aplicacao", "forca_potencia"}

FOCO_DETALHES = {
    "tecnica": {
        "titulo": "Técnica e fundamentos",
        "duracao_min": 60,
        "exercicios": [
            "Shadow boxing técnico (4x3min) — foco em postura e trajetória dos golpes",
            "Trabalho de aparelhos: combinações básicas (1-2, 1-2-3) (6x2min)",
            "Exercícios de guarda e defesa: bloqueio e esquiva (3x3min)",
        ],
    },
    "condicionamento": {
        "titulo": "Condicionamento físico",
        "duracao_min": 50,
        "exercicios": [
            "Aquecimento cardio (corrida leve ou pular corda) — 10min",
            "HIIT de boxe: 8 rounds de 2min intenso / 1min de descanso",
            "Circuito de core (prancha, abdominal, mountain climbers) — 3 séries",
        ],
    },
    "forca_funcional": {
        "titulo": "Força funcional",
        "duracao_min": 55,
        "exercicios": [
            "Agachamento, afundo e flexões (4x12)",
            "Socos com elástico/faixa de resistência (4x10 por lado)",
            "Estabilidade de core (prancha lateral, dead bug) — 3 séries",
        ],
    },
    "forca_potencia": {
        "titulo": "Força e potência de socos",
        "duracao_min": 55,
        "exercicios": [
            "Golpes no saco pesado com foco em potência (6x2min)",
            "Explosão: saltos + combinações rápidas (4x10)",
            "Força de tronco e pernas: agachamento com salto (4x8)",
        ],
    },
    "aplicacao": {
        "titulo": "Aplicação / sparring técnico",
        "duracao_min": 60,
        "exercicios": [
            "Sparring técnico leve, com controle, foco em aplicar combinações (4x3min)",
            "Trabalho de distância e timing com parceiro (3x3min)",
            "Simulação de round de luta com feedback do treinador (2x3min)",
        ],
    },
    "mobilidade_recuperacao": {
        "titulo": "Mobilidade e recuperação ativa",
        "duracao_min": 40,
        "exercicios": [
            "Alongamento dinâmico de ombros e quadril — 15min",
            "Corrida leve ou bicicleta em ritmo confortável — 20min",
            "Respiração e relaxamento — 5min",
        ],
    },
}


def gerar_plano(anamnese: dict, metrics: dict | None = None) -> dict:
    experiencia = anamnese["experience_level"]
    objetivo = anamnese["goal"]

    dias = DIAS_POR_EXPERIENCIA[experiencia]
    rotacao = ROTACAO_POR_OBJETIVO[objetivo][:dias]

    if experiencia == "iniciante":
        rotacao = [
            "tecnica" if foco in FOCOS_RESTRITOS_INICIANTE else foco for foco in rotacao
        ]

    sessoes = []
    for i, foco in enumerate(rotacao, start=1):
        detalhes = FOCO_DETALHES[foco]
        sessoes.append(
            {
                "dia": i,
                "foco": foco,
                "titulo": detalhes["titulo"],
                "duracao_min": detalhes["duracao_min"],
                "exercicios": list(detalhes["exercicios"]),
                "exercicios_complementares": [],
            }
        )

    pontos_de_atencao: list[str] = []
    drills: list[str] = []
    if metrics:
        elbow = metrics.get("elbow_angle_avg")
        if elbow is not None and elbow > ELBOW_ANGLE_ABERTA:
            pontos_de_atencao.append(
                "Guarda muito aberta (cotovelos estendidos) detectada na última análise."
            )
            drills.append(
                "Drill de guarda fechada: 3x2min de shadow boxing mantendo cotovelos colados ao tronco."
            )

        guard = metrics.get("guard_height_avg")
        if guard is not None and guard > GUARD_HEIGHT_BAIXA:
            pontos_de_atencao.append("Mãos baixas detectadas na última análise.")
            drills.append(
                "Drill de guarda alta: 3x2min mantendo as mãos próximas ao queixo durante deslocamentos."
            )

        stance = metrics.get("stance_width_ratio")
        if stance is not None and stance < STANCE_WIDTH_ESTREITA:
            pontos_de_atencao.append("Base muito estreita detectada na última análise.")
            drills.append(
                "Drill de base: 3x10 deslocamentos curtos mantendo os pés na largura dos ombros."
            )
        elif stance is not None and stance > STANCE_WIDTH_ABERTA:
            pontos_de_atencao.append("Base muito aberta detectada na última análise.")
            drills.append(
                "Drill de base: 3x10 deslocamentos rápidos para reduzir a abertura da base."
            )

        head_var = metrics.get("head_movement_variance")
        if head_var is not None and head_var < HEAD_MOVEMENT_BAIXO:
            pontos_de_atencao.append("Pouca movimentação de cabeça detectada na última análise.")
            drills.append("Drill de esquiva: 3x2min de slip lateral no elástico ou com parceiro.")

    if drills:
        alvo = next((s for s in sessoes if s["foco"] == "tecnica"), sessoes[0])
        alvo["exercicios_complementares"] = drills

    aviso_lesao = None
    if anamnese.get("has_injury"):
        historico = anamnese.get("injury_history") or "uma lesão"
        aviso_lesao = (
            f"Você reportou histórico de lesão ({historico}). Este plano é genérico — "
            "reduza a intensidade em caso de dor e consulte um profissional de saúde antes "
            "de exercícios de alto impacto ou contato."
        )

    return {
        "dias_por_semana": dias,
        "objetivo": objetivo,
        "nivel_experiencia": experiencia,
        "sessoes": sessoes,
        "pontos_de_atencao": pontos_de_atencao,
        "aviso_lesao": aviso_lesao,
    }

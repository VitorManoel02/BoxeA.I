ELBOW_ANGLE_ABERTA = 130
GUARD_HEIGHT_BAIXA = 0.05
STANCE_WIDTH_ESTREITA = 0.8
STANCE_WIDTH_ABERTA = 1.8
HEAD_MOVEMENT_BAIXO = 0.0005


def gerar_feedback(
    metrics: dict,
    predominant_trait: str | None = None,
    preferred_distance: str | None = None,
) -> list[str]:
    feedback: list[str] = []

    elbow = metrics.get("elbow_angle_avg")
    if elbow is not None:
        if elbow > ELBOW_ANGLE_ABERTA:
            feedback.append(
                "Sua guarda está muito aberta (cotovelos muito estendidos) — "
                "mantenha os cotovelos mais dobrados para proteger o tronco."
            )
        else:
            feedback.append("Boa proteção de tronco: ângulo dos cotovelos dentro do esperado.")

    guard_height = metrics.get("guard_height_avg")
    if guard_height is not None:
        if guard_height > GUARD_HEIGHT_BAIXA:
            feedback.append(
                "Mãos baixas durante a sequência — suba a guarda para proteger melhor o queixo."
            )
        else:
            feedback.append("Boa altura de guarda, mãos próximas ao rosto.")

    stance = metrics.get("stance_width_ratio")
    if stance is not None:
        if stance < STANCE_WIDTH_ESTREITA:
            feedback.append(
                "Base muito estreita — abra um pouco mais os pés para ganhar estabilidade."
            )
        elif stance > STANCE_WIDTH_ABERTA:
            feedback.append("Base muito aberta — isso pode prejudicar sua mobilidade.")
        else:
            feedback.append("Boa largura de base, equilíbrio adequado.")

    head_var = metrics.get("head_movement_variance")
    if head_var is not None:
        if head_var < HEAD_MOVEMENT_BAIXO:
            feedback.append(
                "Pouca movimentação de cabeça — você fica mais previsível como alvo. "
                "Tente mexer a cabeça entre as trocas."
            )
        else:
            feedback.append("Boa movimentação de cabeça, dificulta que te acertem.")

    if predominant_trait == "potencia" and stance is not None and stance < STANCE_WIDTH_ESTREITA:
        feedback.append(
            "Seu perfil indica potência como característica forte, mas a base estreita "
            "reduz a transferência de peso nos golpes — vale focar nisso."
        )

    if (
        preferred_distance == "curta"
        and guard_height is not None
        and guard_height > GUARD_HEIGHT_BAIXA
    ):
        feedback.append(
            "Como você prefere lutar de curta distância, manter a guarda alta é ainda mais "
            "importante para se proteger no clinch."
        )

    return feedback

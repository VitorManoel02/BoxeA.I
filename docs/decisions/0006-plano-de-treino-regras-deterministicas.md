# 0006 — Plano de treino gerado por regras determinísticas

## Status
Aceito — 2026-07-08

## Contexto
Última grande peça da visão original do produto: gerar um plano de treino
personalizado a partir do perfil do lutador (anamnese) e da análise técnica
mais recente. Mesma restrição de orçamento das decisões
[0003](0003-analise-por-camera-abordagem-futura.md) e
[0004](0004-analise-pose-estimation-sem-custo.md): sem verba para API de IA
paga (Claude/GPT-4V). O plano precisa ser gerado sem custo por chamada.

## Decisão
Função pura `gerar_plano(anamnese, metrics=None)` em
`backend/app/core/plano_treino.py`, sem LLM, baseada em:
1. Dias de treino por semana conforme `experience_level` (iniciante=3,
   intermediario=4, avancado=5).
2. Rotação de foco de sessão conforme `goal` (perder_peso, condicionamento,
   tecnica, competir), cada foco com título/duração/lista de exercícios
   pré-definida.
3. Drills complementares derivados das **mesmas constantes de threshold já
   usadas em `feedback_rules.py`** (`ELBOW_ANGLE_ABERTA`,
   `GUARD_HEIGHT_BAIXA`, `STANCE_WIDTH_ESTREITA/ABERTA`,
   `HEAD_MOVEMENT_BAIXO`), aplicadas às métricas da análise técnica mais
   recente do usuário, quando existir.
4. Aviso textual simples quando `has_injury=True` (sem tentar adaptar
   exercícios a uma lesão específica).

Resultado armazenado em `planos_treino` (tabela nova, um registro por
usuário, regenerável via upsert em `POST /plano-treino` — mesmo padrão já
usado no endpoint de anamnese).

## Justificativa
- Custo zero, consistente com a decisão 0004.
- Reaproveita os thresholds de `feedback_rules.py` como fonte única de
  verdade: qualquer ajuste de sensibilidade lá se propaga automaticamente
  para os drills do plano, sem duplicar constantes.
- Fácil de trocar por geração via LLM no futuro — a função retorna um
  dict; trocar o "internals" não exige tocar rotas nem mobile (mesmo
  argumento já usado em 0004 para `vision.py`).

## Trade-offs
- Plano é "templated": rotação fixa de focos + biblioteca fixa de
  exercícios por foco, não há periodização/progressão de carga ao longo
  das semanas.
- Não individualiza exercícios por lesão específica — apenas um aviso
  textual genérico.
- Conteúdo dos exercícios é um ponto de partida razoável, não validado
  por um treinador de boxe — calibrar depois conforme feedback de uso.

## Alternativas descartadas
- Geração via Claude/GPT-4V: mais rico e adaptativo, mas tem custo por
  chamada — mesma razão pela qual 0004 já descartou essa via para a
  análise de técnica.
- Adiar a feature até haver orçamento de IA: descartado porque o valor de
  um plano básico e determinístico já é maior que não ter plano nenhum.

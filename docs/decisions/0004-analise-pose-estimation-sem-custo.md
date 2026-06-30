# 0004 — Análise de técnica via MediaPipe + regras (sem custo de API)

## Status
Aceito — 2026-06-30 (atualiza e detalha a decisão registrada em
[0003](0003-analise-por-camera-abordagem-futura.md))

## Contexto
O usuário não tem orçamento para APIs pagas de IA (ex: Claude com visão,
GPT-4V), portanto a abordagem proposta no ADR 0003 (modelo de visão via
API Anthropic) foi descartada. Precisamos de uma análise técnica do
lutador que rode sem custo por chamada.

## Decisão
Visão computacional local (MediaPipe Pose Landmarker v2 Tasks API) +
geração de feedback por regras de negócio.

**Fluxo:**
1. Mobile: `expo-camera` grava clipe curto (≤ 10s) e faz upload via
   multipart para `POST /analises` (backend FastAPI).
2. Backend: salva vídeo temporariamente, processa com MediaPipe
   (extração de landmarks via `pose_landmarker_lite.task`, ~5.5MB),
   calcula métricas de pose (ângulo de cotovelo, altura de guarda,
   largura de base, variação de movimento de cabeça), gera feedback em
   texto via `gerar_feedback()` (cruzando métricas com a anamnese do
   usuário), **descarta o vídeo** após o processamento, salva resultado
   no banco.
3. Mobile: exibe o feedback em `ResultadoAnaliseScreen`.

**Modelo MediaPipe:** `pose_landmarker_lite.task` (~5.5MB, baixado
separadamente — ver runbook). Não comitado no repositório. Carregado via
`model_asset_buffer` (bytes) em vez de `model_asset_path` porque a lib
nativa do MediaPipe falha ao abrir caminhos com caracteres acentuados
(ex: "Área de Trabalho") no Windows — bug de encoding da camada C++.

## Justificativa
- Zero custo por análise (roda 100% localmente no servidor).
- MediaPipe é produção-ready, mantido pelo Google.
- Lógica de feedback isolada em `app/core/feedback_rules.py` (função
  pura, 9 testes unitários) — fácil de substituir por um LLM real quando
  houver orçamento, sem tocar no restante da stack.

## Trade-offs
- Feedback mais limitado que um modelo generativo: descreve erros
  objetivos mensuráveis (guarda, cotovelo, base) mas não dá coaching
  contextual livre.
- Requer corpo visível e iluminação razoável para detectar a pose; falha
  com ValueError se nenhum landmark for detectado (tratado como HTTP 422).
- Processamento síncrono no backend: clipes longos poderiam atrasar a
  resposta. Para MVP com ≤ 10s, é aceitável.

## Alternativas descartadas
- Claude/GPT-4V com visão: análise mais rica, mas tem custo por chamada.
  Fácil de adicionar como upgrade futuro trocando apenas o internals de
  `vision.py`.
- MediaPipe on-device (expo): complexidade de build nativo, mantém
  consistência de inferência no servidor (mesmos thresholds para todos
  os usuários).

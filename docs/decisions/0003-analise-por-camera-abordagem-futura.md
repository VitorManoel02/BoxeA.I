# 0003 — Abordagem futura para análise por câmera (não implementada ainda)

## Status
Proposto — 2026-06-30 (decisão registrada para orientar a Fatia 2, ainda fora
do escopo da Fatia 1: Cadastro + Anamnese)

## Contexto
O diferencial do produto é analisar a técnica do lutador via câmera e usar IA
para gerar um treino personalizado. Existem duas abordagens possíveis: análise
em tempo real on-device (pose estimation embarcado) ou vídeo gravado enviado
para análise assíncrona no backend.

## Decisão
Começar pela abordagem de vídeo gravado → upload → análise assíncrona no
backend via modelo de visão (ex: Claude com visão, ou pipeline de pose
estimation em Python).

## Justificativa
- Muito mais rápido de entregar num MVP: não exige expertise em ML embarcado
  nem otimização de modelo para rodar no celular.
- Permite iterar na qualidade da análise (prompt/pipeline) sem precisar
  republicar o app a cada ajuste.
- O backend em Python (ver [0001](0001-stack-mobile-e-backend.md)) já fica
  preparado para essa carga de trabalho.

## Alternativas consideradas
- Pose estimation on-device em tempo real (MediaPipe/TensorFlow Lite): dá
  feedback instantâneo, mas é significativamente mais complexo e arriscado
  para um MVP. Fica como possível evolução (Fatia futura) se o produto validar
  a necessidade de feedback ao vivo.

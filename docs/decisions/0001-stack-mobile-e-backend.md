# 0001 — Stack mobile e backend

## Status
Aceito — 2026-06-30

## Contexto
Precisamos de uma stack para o MVP do app de boxe amador (cadastro, anamnese,
e futuramente análise por câmera via IA e geração de treino). O usuário pediu
algo fácil de manter, seguro e escalável, sem preferência prévia de tecnologia.

## Decisão
- **Mobile**: React Native + Expo + TypeScript.
- **Backend**: Python + FastAPI + PostgreSQL + SQLAlchemy + Alembic.
- **Testes**: pytest (backend), Jest + React Native Testing Library (mobile).

## Justificativa
- Expo acelera setup de câmera, build e updates OTA, com um único codebase
  para iOS/Android.
- TypeScript dá segurança de tipos para escalar o app com menos bugs.
- FastAPI + Pydantic dá tipagem forte e validação automática de schemas.
- Python é a escolha natural pensando na Fatia 2 (análise por câmera), que vai
  depender do ecossistema de visão computacional em Python
  (mediapipe/opencv/torch) — evita reescrever o backend mais tarde.

## Alternativas consideradas
- Flutter: descartado por ter ecossistema de IA/ML mais limitado que JS/Python.
- Node.js no backend: descartado para não duplicar esforço quando a Fatia 2
  precisar de bibliotecas de visão computacional Python-only.

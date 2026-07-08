# Bage (BoxeA.I)

App para boxeadores amadores: cadastro → anamnese (dados objetivos + estilo
de luta) → análise de técnica por câmera (IA) → (futuro) plano de treino
personalizado.

Desenvolvido seguindo o **Método Akita** (TDD rigoroso, fatias verticais,
commits pequenos) — ver [CLAUDE.md](CLAUDE.md) para as regras de processo.

## Stack

- **Mobile**: React Native + Expo (SDK 54) + TypeScript. Jest + React Native
  Testing Library.
- **Backend**: FastAPI + SQLAlchemy + Alembic + JWT auth. SQLite local/testes
  (Postgres em produção). pytest.

Decisões de arquitetura documentadas em [docs/decisions/](docs/decisions/).

## Status atual (2026-07-08)

**Fatia 1 — Cadastro + Anamnese: concluída**, com UI redesenhada (visual
escuro/vermelho, a partir de telas desenhadas no Claude Design):
- `AuthScreen` — login/cadastro em abas.
- `OnboardingScreen` — wizard de 10 passos (dados objetivos: gênero, idade,
  altura, peso, nascimento, categoria de peso, mão dominante, experiência,
  objetivo, lesão). Roda só no primeiro cadastro/login — quem já tem
  anamnese pula direto pro perfil.
- `AnamneseEstiloScreen` — wizard de 3 passos (distância, comportamento sob
  pressão, característica predominante).
- `HomeScreen` ("Perfil do Lutador") — mostra os dados coletados; permite
  refazer a anamnese (atualiza o registro existente).

**Fatia 2 — Análise de técnica: concluída.** Gravação de vídeo →
upload → extração de métricas de pose (MediaPipe) no backend → feedback
textual baseado em regras.

**Fatia 3 — Plano de treino personalizado: concluída.** A partir da
anamnese + última análise técnica, gera um plano semanal (dias de treino,
foco de cada sessão, exercícios, drills complementares para os pontos
fracos detectados) — tudo por regras determinísticas, sem custo de API de
IA (ver [docs/decisions/0006-plano-de-treino-regras-deterministicas.md](docs/decisions/0006-plano-de-treino-regras-deterministicas.md)).
Acessível pela Home ("Ver meu plano de treino").

**Pendente / próximos passos:**
- Persistência do token JWT no mobile entre sessões do app (hoje é só em
  memória).
- `ResultadoAnaliseScreen` ainda está no visual claro antigo (redesign
  pendente).
- Atalho para regenerar o plano de treino direto após uma nova análise
  (hoje precisa voltar pra Home e tocar em "Ver meu plano de treino").
- Ver [docs/decisions/0005-redesign-ui-onboarding-anamnese.md](docs/decisions/0005-redesign-ui-onboarding-anamnese.md)
  para detalhes do redesign de UI e pendências conhecidas.

## Rodando o projeto

Ver [docs/runbook.md](docs/runbook.md) — inclui setup de backend/mobile,
variáveis de ambiente, e o fluxo de teste manual ponta a ponta.

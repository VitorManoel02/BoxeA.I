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
- `PerfilScreen` ("Perfil do Lutador") — mostra os dados coletados; permite
  refazer a anamnese (atualiza o registro existente).

**Fatia 2 — Análise de técnica: concluída.** Gravação de vídeo →
upload → extração de métricas de pose (MediaPipe) no backend → feedback
textual baseado em regras.

**Fatia 3 — Plano de treino personalizado: concluída.** A partir da
anamnese + última análise técnica, gera um plano semanal (dias de treino,
foco de cada sessão, exercícios, drills complementares para os pontos
fracos detectados) — tudo por regras determinísticas, sem custo de API de
IA (ver [docs/decisions/0006-plano-de-treino-regras-deterministicas.md](docs/decisions/0006-plano-de-treino-regras-deterministicas.md)).
Acessível pela Início, no card "Próximo treino" ("Ver plano completo").

**Fatia 4 — Área de Módulos: em andamento (área criada, conteúdo pendente).**
Nova aba "Módulos" na navegação inferior (`MainTabs`), listando os 5 módulos
de treino planejados, em ordem: 1) Conceitos básicos (todos os golpes),
2) Postura, 3) Movimentação de corpo, 4) Movimentação de cabeça,
5) Movimentação com os pés. Por enquanto nenhum módulo pode ser aberto
(todos marcados "Em breve") — a ideia de cada módulo é pedir um vídeo com
instruções específicas, analisar os movimentos e gerar um treino
direcionado para aquele aspecto da técnica do lutador. Próximo passo:
implementar o primeiro módulo (Conceitos básicos) de ponta a ponta.

**Fatia 5 — Redesign da Home como dashboard: primeira iteração de layout,
com dados mockados.** `MainTabs` agora tem 3 abas: **Início** (dashboard),
**Módulos**, e **Perfil** (o antigo conteúdo de perfil completo, que morava
na Home). A Início mostra, de cima pra baixo: calendário mockado da semana
(dias com treino registrado em vermelho, dias perdidos sinalizados com
contorno vermelho, dia atual com halo), mini-dashboard mockado (sequência de
dias, treinos da semana, % de módulos concluídos), card com a próxima sessão
do plano de treino (dado real) e atalho pra aba Módulos. Streak/dashboard/
calendário ainda são só mockup visual — sem dado real de histórico de
treino por trás ainda.

**Pendente / próximos passos:**
- Plugar dado real no mini-dashboard e no calendário da Home (hoje mockados).
- Implementar o conteúdo do módulo "Conceitos básicos" (gravação guiada +
  análise + treino específico).
- Persistência do token JWT no mobile entre sessões do app (hoje é só em
  memória).
- `ResultadoAnaliseScreen` ainda está no visual claro antigo (redesign
  pendente).
- Atalho para regenerar o plano de treino direto após uma nova análise
  (hoje precisa voltar pra Início e tocar em "Ver plano completo").
- Ver [docs/decisions/0005-redesign-ui-onboarding-anamnese.md](docs/decisions/0005-redesign-ui-onboarding-anamnese.md)
  para detalhes do redesign de UI e pendências conhecidas.

## Rodando o projeto

Ver [docs/runbook.md](docs/runbook.md) — inclui setup de backend/mobile,
variáveis de ambiente, e o fluxo de teste manual ponta a ponta.

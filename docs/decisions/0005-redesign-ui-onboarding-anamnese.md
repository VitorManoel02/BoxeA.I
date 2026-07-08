# 0005 — Redesign de UI (Claude Design) e schema de anamnese

## Status
Aceito — 2026-07-08

## Contexto
O usuário desenhou as telas de Cadastro/Login, Onboarding e Estilo de Luta no
Claude Design (formato `.dc.html`, exportado via zip ou "Send to Claude Code
Web" para `front/`) num visual escuro/vermelho, substituindo o visual simples
original das fatias 1 e 2. O novo design de onboarding não corresponde
1:1 ao schema de anamnese existente.

## Decisão
- **Telas**: `LoginScreen`+`CadastroScreen` → `AuthScreen` único (abas
  Entrar/Criar conta). `AnamneseFormularioScreen` → `OnboardingScreen`
  (wizard de 10 passos). `AnamneseEstiloScreen` reescrita como wizard de 3
  passos no mesmo visual. `HomeScreen` redesenhada no visual do
  `FighterProfile.dc.html` exportado (fica com o nome de arquivo
  `HomeScreen.tsx`, mas na UI é "Perfil do Lutador").
- **Schema da anamnese** (`backend/app/models/anamnese.py`) mudou para bater
  com o design: `experience_months` (int) → `experience_level` (enum
  iniciante/intermediario/avancado); `main_goal` (texto livre) → `goal` (enum
  perder_peso/condicionamento/tecnica/competir); adicionados `age` (int) e
  `has_injury` (bool). Migration `97b344cfddbd`.
- **Categoria de peso**: lista reduzida de 16 para as 9 opções do design
  (`mobile/src/constants/boxe.ts`).
- **Fluxo de login**: depois de logar, o app chama `GET /anamnese/me` — se
  existir, pula o Onboarding e vai direto pro Perfil; se não, segue pro
  Onboarding. Onboarding fica exclusivo do primeiro cadastro/login.
- **Reenvio de anamnese**: `POST /anamnese` virou upsert (atualiza o registro
  existente do usuário em vez de retornar 409), pra suportar o botão "Refazer
  anamnese" na Home.

## Justificativa
- Manter fidelidade ao design aprovado pelo usuário em vez de forçar os
  campos novos (enums fechados, idade separada da data de nascimento) a
  caber no formato antigo.
- Upsert na anamnese é mais simples e com UX melhor do que expor uma rota de
  update separada (`PUT`) só para o caso de "refazer".

## Pendências conhecidas
- As perguntas de estilo de luta (`AnamneseEstiloScreen`) foram reescritas no
  visual novo, mas os *labels* de pressão/objetivo tiveram pequenos ajustes
  de copy em relação à v1 (ex.: "Avanço" em vez de "Avança") — sem impacto
  nos valores salvos (`preferred_distance`, `pressure_behavior`,
  `predominant_trait` mantêm os mesmos slugs).
- `uvicorn --reload` (WatchFiles) não detecta mudanças de forma confiável
  dentro desta pasta por estar sincronizada pelo OneDrive — ver nota no
  runbook. Reiniciar o servidor manualmente após mudanças no backend.

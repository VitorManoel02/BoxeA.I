# 0002 — Autenticação própria com JWT

## Status
Aceito — 2026-06-30

## Contexto
O app coleta dados sensíveis de saúde/desempenho esportivo na anamnese.
Precisamos de autenticação para proteger esses dados desde o cadastro.

## Decisão
Autenticação própria no backend FastAPI: JWT (access token de curta duração +
refresh token), senha com hash bcrypt via passlib.

## Justificativa
- Controle total sobre onde e como os dados sensíveis ficam armazenados,
  importante pensando em conformidade com a LGPD.
- Evita dependência de um provedor terceiro (Auth0/Firebase) e custo
  associado em escala.
- JWT é um padrão simples, testável (fácil de cobrir com TDD) e amplamente
  suportado por bibliotecas mobile.

## Alternativas consideradas
- Firebase Auth / Supabase Auth: mais rápido de implementar no início, mas
  descartado por reduzir controle sobre dados sensíveis e adicionar
  dependência externa não essencial para o MVP.

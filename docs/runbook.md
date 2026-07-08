# Runbook — Bage

Como rodar, testar e fazer deploy do projeto localmente.

## Pré-requisitos

- Python 3.12+
- Node.js 20+ (testado com Node 24) e npm
- App Expo Go no celular (ou emulador Android/iOS) para rodar o mobile

## Backend (FastAPI)

```bash
cd backend
python -m venv venv
venv/Scripts/activate        # Windows (PowerShell: venv\Scripts\Activate.ps1)
pip install -r requirements.txt
```

Variáveis de ambiente (crie `backend/.env` a partir de exemplo abaixo —
nunca commitar este arquivo):

```
DATABASE_URL=sqlite:///./bage.db
JWT_SECRET_KEY=troque-por-um-valor-aleatorio-forte
```

Em produção/staging, troque `DATABASE_URL` para uma conexão PostgreSQL,
ex: `postgresql://user:senha@host:5432/bage`.

**Baixar o modelo de pose estimation (MediaPipe):**

```bash
curl -L -o backend/models/pose_landmarker_lite.task \
  "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task"
```

O arquivo `backend/models/` está no `.gitignore` (não é comitado — são ~5.5MB
de modelo binário). Sem esse arquivo, o endpoint `POST /analises` falha ao
tentar processar vídeos.

Aplicar as migrations:

```bash
python -m alembic upgrade head
```

Subir o servidor:

```bash
uvicorn app.main:app --reload
```

A API sobe em `http://localhost:8000`. Docs interativas em
`http://localhost:8000/docs`.

**Atenção — `--reload` não é confiável neste projeto.** O repositório vive
dentro de uma pasta sincronizada pelo OneDrive
(`OneDrive\Área de Trabalho\Bage`), e o WatchFiles do uvicorn às vezes não
detecta mudanças em arquivos dentro de `app/` (só em `tests/`, por algum
motivo). Já aconteceu de editar uma rota, rodar os testes localmente (que
passam, pois usam `TestClient` direto, sem depender do processo do
servidor), e o app continuar batendo no comportamento antigo porque o
servidor rodando não recarregou. Se mexer no backend e o app não refletir a
mudança, **mate o processo e suba de novo sem depender do reload**:

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

Rodar a suíte de testes (usa SQLite em memória, não toca no banco local):

```bash
python -m pytest -v
```

Criar uma nova migration depois de alterar modelos:

```bash
python -m alembic revision --autogenerate -m "descrição da mudança"
python -m alembic upgrade head
```

## Mobile (Expo + React Native)

```bash
cd mobile
npm install
```

Variável de ambiente (crie `mobile/.env` — nunca commitar):

```
EXPO_PUBLIC_API_URL=http://SEU-IP-LOCAL:8000
```

Use o IP da sua máquina na rede local (não `localhost`) para que o app
rodando no celular físico via Expo Go consiga acessar o backend.

Subir o app:

```bash
npm start
```

Escaneie o QR code com o Expo Go (Android/iOS) ou pressione `a`/`i` para
abrir em emulador.

Rodar a suíte de testes:

```bash
npm test
```

Checar tipos TypeScript:

```bash
npx tsc --noEmit
```

## Fluxo de teste manual ponta a ponta

**Fatia 1 — Cadastro + Anamnese** (telas com visual escuro/vermelho,
redesenhadas a partir do Claude Design — ver
[docs/decisions/0005-redesign-ui-onboarding-anamnese.md](decisions/0005-redesign-ui-onboarding-anamnese.md)):
1. Subir backend e mobile.
2. Tela **Auth** (aba "Criar conta") → cadastra e loga automaticamente →
   como é usuário novo (sem anamnese), vai direto pro **Onboarding** (wizard
   de 10 passos) → ao concluir, vai pro wizard de **Estilo de Luta** (3
   passos) → termina na **Início** (dashboard, aba padrão).
3. Deslogar e logar de novo com a mesma conta (aba "Entrar") — como já tem
   anamnese, deve pular o Onboarding e cair direto na Início.
4. Tocar na aba inferior **"Perfil"** → tocar em "Refazer anamnese" →
   refazer o wizard com respostas diferentes → confirmar que os dados no
   Perfil foram atualizados (não deve dar erro de "anamnese já cadastrada").

**Fatia 2 — Análise de técnica:**
1. Na Início, no card "Próximo treino", tocar em **"Começar treino"**.
2. Conceder permissões de câmera e microfone.
3. Gravar uma sequência de ~5-8 segundos com o corpo visível, iluminação
   razoável.
4. Tocar em "Parar gravação" → preview → "Enviar para análise".
5. Aguardar processamento (o backend roda MediaPipe no clipe).
6. Verificar que a tela de resultado exibe feedback coerente com os
   movimentos gravados.

**Atenção:** câmera não funciona em emuladores sem webcam configurada.
Testar em dispositivo físico real.

**Fatia 4 — Área de Módulos (área criada, sem módulos abertos ainda):**
1. Na tela de Início, tocar na aba inferior **"Módulos"**.
2. Conferir os 5 módulos, na ordem: Conceitos básicos, Postura,
   Movimentação de corpo, Movimentação de cabeça, Movimentação com os pés.
3. Confirmar que nenhum módulo abre ainda (todos com a tag "Em breve") —
   esperado até o primeiro módulo (Conceitos básicos) ser implementado.

**Fatia 3 — Plano de treino personalizado:**
1. Na Início, card "Próximo treino": sem plano ainda, tocar em "Gerar meu
   plano" → conferir que o número de dias/semana bate com o nível de
   experiência da anamnese e o foco das sessões bate com o objetivo.
2. Tocar em "Ver plano completo" pra ver a semana inteira (tela
   PlanoTreino).
3. Se já tiver feito uma análise de técnica com algum problema (ex: guarda
   aberta), conferir que aparece a seção "Pontos de atenção" e um drill
   complementar na primeira sessão de técnica.

**Fatia 5 — Redesign da Home como dashboard (mockado):**
1. Na Início, conferir a ordem de cima pra baixo: calendário "Sua semana" →
   mini-dashboard (3 números) → card "Próximo treino" → banner "Ver
   módulos".
2. No calendário, confirmar que 2 dias aparecem preenchidos de vermelho
   (treino feito), 1 dia com contorno vermelho sobre fundo cinza (treino
   perdido), e o dia atual com um halo vermelho ao redor — todos mockados
   por enquanto, não refletem histórico real ainda.
3. Tocar no banner "Ver módulos" → deve trocar pra aba Módulos.
4. Tocar em "Atualizar plano" → conferir que regenera sem duplicar
   registro (mesmo `id`).

## Observações

- Testes do backend usam SQLite em memória (não há Postgres/Docker
  configurado neste ambiente de desenvolvimento) — ver
  [docs/decisions/0001-stack-mobile-e-backend.md](decisions/0001-stack-mobile-e-backend.md).
- O token JWT do mobile é mantido apenas em memória (`src/api/session.ts`),
  ou seja, se perde ao fechar o app. Persistência (ex: `expo-secure-store`)
  fica para uma iteração futura, fora do escopo desta fatia.
- Fluxo de design: o usuário desenha telas no Claude Design e exporta pra
  `front/` (zip ou "Send to Claude Code Web"). Depois de uma tela ser
  reimplementada em `mobile/src/screens/`, os arquivos `.dc.html`
  correspondentes em `front/` são apagados — `front/` só deve conter export
  ainda pendente de implementação, nunca fica com telas já integradas.

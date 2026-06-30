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

**Fatia 1 — Cadastro + Anamnese:**
1. Subir backend e mobile.
2. Cadastrar → Login → preencher anamnese completa → tela de Perfil mostrando
   os dados do lutador.

**Fatia 2 — Análise de técnica:**
1. Na tela de Perfil, tocar em **"Analisar minha técnica"**.
2. Conceder permissões de câmera e microfone.
3. Gravar uma sequência de ~5-8 segundos com o corpo visível, iluminação
   razoável.
4. Tocar em "Parar gravação" → preview → "Enviar para análise".
5. Aguardar processamento (o backend roda MediaPipe no clipe).
6. Verificar que a tela de resultado exibe feedback coerente com os
   movimentos gravados.

**Atenção:** câmera não funciona em emuladores sem webcam configurada.
Testar em dispositivo físico real.

## Observações

- Testes do backend usam SQLite em memória (não há Postgres/Docker
  configurado neste ambiente de desenvolvimento) — ver
  [docs/decisions/0001-stack-mobile-e-backend.md](decisions/0001-stack-mobile-e-backend.md).
- O token JWT do mobile é mantido apenas em memória (`src/api/session.ts`),
  ou seja, se perde ao fechar o app. Persistência (ex: `expo-secure-store`)
  fica para uma iteração futura, fora do escopo desta fatia.

from fastapi import FastAPI

from app.routers import analise, anamnese, auth, plano_treino

app = FastAPI(title="Bage API")

app.include_router(auth.router)
app.include_router(anamnese.router)
app.include_router(analise.router)
app.include_router(plano_treino.router)


@app.get("/health")
def health():
    return {"status": "ok"}

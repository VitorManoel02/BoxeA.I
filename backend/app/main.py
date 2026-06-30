from fastapi import FastAPI

from app.routers import anamnese, auth

app = FastAPI(title="Bage API")

app.include_router(auth.router)
app.include_router(anamnese.router)


@app.get("/health")
def health():
    return {"status": "ok"}

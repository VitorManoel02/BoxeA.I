import os
import tempfile

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.core.feedback_rules import gerar_feedback
from app.core.vision import extrair_metricas
from app.db.session import get_db
from app.models.anamnese import Anamnese
from app.models.analise import AnaliseTecnica
from app.models.user import User
from app.schemas.analise import AnaliseOut

router = APIRouter(prefix="/analises", tags=["analises"])


def get_extrair_metricas():
    """Indireção para permitir mock em testes (MediaPipe não roda na suíte de rotas)."""
    return extrair_metricas


@router.post("", response_model=AnaliseOut, status_code=status.HTTP_201_CREATED)
async def create_analise(
    video: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    extrair_metricas_fn=Depends(get_extrair_metricas),
):
    suffix = os.path.splitext(video.filename or "")[1] or ".mp4"
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
        tmp.write(await video.read())
        tmp_path = tmp.name

    try:
        try:
            metrics = extrair_metricas_fn(tmp_path)
        except ValueError as e:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(e)
            )
    finally:
        os.unlink(tmp_path)

    anamnese = db.query(Anamnese).filter(Anamnese.user_id == current_user.id).first()
    feedback = gerar_feedback(
        metrics,
        predominant_trait=anamnese.predominant_trait if anamnese else None,
        preferred_distance=anamnese.preferred_distance if anamnese else None,
    )

    analise = AnaliseTecnica(user_id=current_user.id, metrics=metrics, feedback=feedback)
    db.add(analise)
    db.commit()
    db.refresh(analise)
    return analise


@router.get("", response_model=list[AnaliseOut])
def list_analises(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(AnaliseTecnica)
        .filter(AnaliseTecnica.user_id == current_user.id)
        .order_by(AnaliseTecnica.created_at.desc())
        .all()
    )


@router.get("/{analise_id}", response_model=AnaliseOut)
def get_analise(
    analise_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    analise = (
        db.query(AnaliseTecnica)
        .filter(AnaliseTecnica.id == analise_id, AnaliseTecnica.user_id == current_user.id)
        .first()
    )
    if analise is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Análise não encontrada"
        )
    return analise

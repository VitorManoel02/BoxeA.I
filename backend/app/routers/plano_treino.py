from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.core.plano_treino import gerar_plano
from app.db.session import get_db
from app.models.analise import AnaliseTecnica
from app.models.anamnese import Anamnese
from app.models.plano_treino import PlanoTreino
from app.models.user import User
from app.schemas.plano_treino import PlanoTreinoOut

router = APIRouter(prefix="/plano-treino", tags=["plano-treino"])


def _anamnese_to_dict(anamnese: Anamnese) -> dict:
    return {
        "experience_level": anamnese.experience_level,
        "goal": anamnese.goal,
        "has_injury": anamnese.has_injury,
        "injury_history": anamnese.injury_history,
    }


@router.post("", response_model=PlanoTreinoOut, status_code=status.HTTP_201_CREATED)
def create_or_regenerate_plano(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    anamnese = db.query(Anamnese).filter(Anamnese.user_id == current_user.id).first()
    if anamnese is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="É necessário preencher a anamnese antes de gerar um plano de treino.",
        )

    ultima_analise = (
        db.query(AnaliseTecnica)
        .filter(AnaliseTecnica.user_id == current_user.id)
        .order_by(AnaliseTecnica.created_at.desc(), AnaliseTecnica.id.desc())
        .first()
    )

    plano_dict = gerar_plano(
        _anamnese_to_dict(anamnese),
        metrics=ultima_analise.metrics if ultima_analise else None,
    )

    plano = db.query(PlanoTreino).filter(PlanoTreino.user_id == current_user.id).first()
    if plano is None:
        plano = PlanoTreino(
            user_id=current_user.id,
            based_on_analise_id=ultima_analise.id if ultima_analise else None,
            plano=plano_dict,
        )
        db.add(plano)
    else:
        plano.based_on_analise_id = ultima_analise.id if ultima_analise else None
        plano.plano = plano_dict

    db.commit()
    db.refresh(plano)
    return plano


@router.get("/me", response_model=PlanoTreinoOut)
def get_my_plano(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    plano = db.query(PlanoTreino).filter(PlanoTreino.user_id == current_user.id).first()
    if plano is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Plano de treino não encontrado. Gere um plano primeiro.",
        )
    return plano

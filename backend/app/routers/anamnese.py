from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.db.session import get_db
from app.models.anamnese import Anamnese
from app.models.user import User
from app.schemas.anamnese import AnamneseCreate, AnamneseOut

router = APIRouter(prefix="/anamnese", tags=["anamnese"])


@router.post("", response_model=AnamneseOut, status_code=status.HTTP_201_CREATED)
def create_anamnese(
    payload: AnamneseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    anamnese = Anamnese(user_id=current_user.id, **payload.model_dump())

    db.add(anamnese)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail="Anamnese já cadastrada para este usuário"
        )

    db.refresh(anamnese)
    return anamnese


@router.get("/me", response_model=AnamneseOut)
def get_my_anamnese(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    anamnese = db.query(Anamnese).filter(Anamnese.user_id == current_user.id).first()
    if anamnese is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Anamnese não encontrada")
    return anamnese

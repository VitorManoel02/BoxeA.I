"""redesign anamnese fields to match new onboarding UI

Revision ID: 97b344cfddbd
Revises: f0289bd654fb
Create Date: 2026-07-08 09:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '97b344cfddbd'
down_revision: Union[str, None] = 'f0289bd654fb'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    with op.batch_alter_table('anamneses') as batch_op:
        batch_op.add_column(sa.Column('age', sa.Integer(), nullable=False, server_default='0'))
        batch_op.add_column(sa.Column('experience_level', sa.String(length=20), nullable=False, server_default='iniciante'))
        batch_op.add_column(sa.Column('has_injury', sa.Boolean(), nullable=False, server_default=sa.false()))
        batch_op.add_column(sa.Column('goal', sa.String(length=20), nullable=False, server_default='condicionamento'))
        batch_op.drop_column('experience_months')
        batch_op.drop_column('main_goal')

    with op.batch_alter_table('anamneses') as batch_op:
        batch_op.alter_column('age', server_default=None)
        batch_op.alter_column('experience_level', server_default=None)
        batch_op.alter_column('has_injury', server_default=None)
        batch_op.alter_column('goal', server_default=None)


def downgrade() -> None:
    with op.batch_alter_table('anamneses') as batch_op:
        batch_op.add_column(sa.Column('experience_months', sa.Integer(), nullable=False, server_default='0'))
        batch_op.add_column(sa.Column('main_goal', sa.String(length=100), nullable=False, server_default='condicionamento'))
        batch_op.drop_column('age')
        batch_op.drop_column('experience_level')
        batch_op.drop_column('has_injury')
        batch_op.drop_column('goal')

    with op.batch_alter_table('anamneses') as batch_op:
        batch_op.alter_column('experience_months', server_default=None)
        batch_op.alter_column('main_goal', server_default=None)

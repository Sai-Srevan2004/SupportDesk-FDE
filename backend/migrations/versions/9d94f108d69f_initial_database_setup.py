"""initial database setup

Revision ID: 9d94f108d69f
Revises: 
Create Date: 2026-11-25 22:17:26.784180

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '9d94f108d69f'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "tickets",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("title", sa.String(length=100), nullable=False),
        sa.Column("description", sa.Text(), nullable=False),
        sa.Column("priority", sa.String(length=20), nullable=False),
        sa.Column("status", sa.String(length=20), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )

    op.create_index(
        "ix_tickets_id",
        "tickets",
        ["id"],
        unique=False,
    )


def downgrade() -> None:
    op.drop_index("ix_tickets_id", table_name="tickets")
    op.drop_table("tickets")

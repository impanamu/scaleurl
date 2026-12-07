
"""add users and URL ownership

Revision ID: 331fcd9bb665
Revises:
Create Date: 2026-10-30 19:43:35.805485
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "331fcd9bb665"
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Create the users table.
    op.create_table(
        "users",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("hashed_password", sa.String(length=255), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )

    op.create_index(
        "ix_users_email",
        "users",
        ["email"],
        unique=True,
    )

    op.create_index(
        "ix_users_id",
        "users",
        ["id"],
        unique=False,
    )

    # 2. Add user_id as nullable temporarily.
    op.add_column(
        "urls",
        sa.Column("user_id", sa.Integer(), nullable=True),
    )

    # 3. Existing URLs have no owner.
    # Create a temporary legacy user to own those URLs.
    op.execute(
        """
        INSERT INTO users (email, hashed_password, created_at)
        VALUES (
            'legacy@scaleurl.local',
            '!legacy-account-disabled!',
            CURRENT_TIMESTAMP
        )
        """
    )

    # 4. Assign existing URLs to the legacy user.
    op.execute(
        """
        UPDATE urls
        SET user_id = (
            SELECT id
            FROM users
            WHERE email = 'legacy@scaleurl.local'
        )
        WHERE user_id IS NULL
        """
    )

    # 5. Make user_id mandatory after backfilling existing records.
    op.alter_column(
        "urls",
        "user_id",
        existing_type=sa.Integer(),
        nullable=False,
    )

    # 6. Add index and named foreign key.
    op.create_index(
        "ix_urls_user_id",
        "urls",
        ["user_id"],
        unique=False,
    )

    op.create_foreign_key(
        "fk_urls_user_id_users",
        "urls",
        "users",
        ["user_id"],
        ["id"],
        ondelete="CASCADE",
    )


def downgrade() -> None:
    op.drop_constraint(
        "fk_urls_user_id_users",
        "urls",
        type_="foreignkey",
    )

    op.drop_index(
        "ix_urls_user_id",
        table_name="urls",
    )

    op.drop_column("urls", "user_id")

    op.drop_index("ix_users_id", table_name="users")
    op.drop_index("ix_users_email", table_name="users")

    op.drop_table("users")

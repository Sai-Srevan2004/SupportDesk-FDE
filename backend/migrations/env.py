
from alembic import context

from app.database import Base, engine
from app.models.ticket import Ticket
from app.models.user import User
from app.models.refresh_token import RefreshToken


# Alembic configuration
config = context.config

# SQLAlchemy metadata containing our database models
target_metadata = Base.metadata


def run_migrations_offline():
    """Run migrations without creating a database connection."""

    url = engine.url.render_as_string(hide_password=False)

    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        compare_type=True,
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online():
    """Run migrations using a live database connection."""

    with engine.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            compare_type=True,
        )

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()

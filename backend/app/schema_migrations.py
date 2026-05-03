from sqlalchemy import text
from app.database import engine


def run_lightweight_migrations():
    """Small safe migrations for assignment/demo use.

    SQLAlchemy create_all creates new tables but does not add new columns to
    existing Docker volumes. These ALTER statements keep old running databases
    compatible after small feature upgrades.
    """
    statements = [
        "ALTER TABLE incidents ADD COLUMN IF NOT EXISTS owner VARCHAR DEFAULT 'Unassigned'",
        "ALTER TABLE rca_records ADD COLUMN IF NOT EXISTS summary TEXT DEFAULT ''",
    ]

    with engine.begin() as connection:
        for statement in statements:
            connection.execute(text(statement))

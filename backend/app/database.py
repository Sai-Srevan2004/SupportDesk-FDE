import os

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise ValueError("DATABASE_URL is missing from environment variables")


# Base class for all SQLAlchemy models
class Base(DeclarativeBase):
    pass


# Creates the database engine
engine = create_engine(
    DATABASE_URL,
    echo=True,
    pool_pre_ping=True,
)


# Creates database sessions
SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False,
)
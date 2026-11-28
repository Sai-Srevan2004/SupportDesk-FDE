
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import hash_password, verify_password
from app.models.user import User
from app.schemas.user import UserRegister


def get_user_by_email(db: Session, email: str):
    statement = select(User).where(User.email == email)
    return db.scalar(statement)


def create_user(db: Session, user_data: UserRegister):
    existing_user = get_user_by_email(db, user_data.email)

    if existing_user:
        raise ValueError("Email is already registered")

    user = User(
        name=user_data.name,
        email=user_data.email,
        hashed_password=hash_password(user_data.password),
        role="customer",
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return user


def authenticate_user(
    db: Session,
    email: str,
    password: str,
):
    user = get_user_by_email(db, email)

    if not user:
        return None

    if not verify_password(password, user.hashed_password):
        return None

    if not user.is_active:
        return None

    return user



def get_all_users(db: Session, role: str | None = None):
    statement = select(User).order_by(User.id)

    if role:
        statement = statement.where(User.role == role)

    return db.scalars(statement).all()


def update_user_status(
    db: Session,
    user_id: int,
    is_active: bool,
):
    user = db.get(User, user_id)

    if user is None:
        return None

    user.is_active = is_active

    db.commit()
    db.refresh(user)

    return user


def update_user_role(
    db: Session,
    user_id: int,
    role: str,
):
    allowed_roles = {"customer", "agent", "admin"}

    if role not in allowed_roles:
        raise ValueError("Invalid role")

    user = db.get(User, user_id)

    if user is None:
        return None

    user.role = role

    db.commit()
    db.refresh(user)

    return user


def count_active_admins(db: Session) -> int:
    statement = select(User).where(
        User.role == "admin",
        User.is_active == True,
    )

    return len(db.scalars(statement).all())

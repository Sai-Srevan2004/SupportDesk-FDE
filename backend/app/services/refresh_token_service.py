
from datetime import datetime, timezone
from uuid import uuid4

from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.core.security import (
    create_refresh_token,
    hash_refresh_token,
    get_refresh_token_expiry,
)
from app.models.refresh_token import RefreshToken
from app.models.user import User


def get_current_utc_time() -> datetime:
    # MySQL DATETIME stores naive timestamps.
    return datetime.now(timezone.utc).replace(tzinfo=None)


def create_refresh_session(db: Session, user_id: int) -> str:
    raw_token = create_refresh_token()

    refresh_token = RefreshToken(
        user_id=user_id,
        token_hash=hash_refresh_token(raw_token),
        family_id=str(uuid4()),
        expires_at=get_refresh_token_expiry().replace(tzinfo=None),
    )

    db.add(refresh_token)
    db.commit()

    return raw_token


def rotate_refresh_token(
    db: Session,
    raw_token: str,
) -> tuple[str, User] | None:
    token_hash = hash_refresh_token(raw_token)

    statement = (
        select(RefreshToken)
        .where(RefreshToken.token_hash == token_hash)
        .with_for_update()
    )

    stored_token = db.scalar(statement)

    if stored_token is None:
        return None

    now = get_current_utc_time()

    # Detect reuse of an already rotated refresh token.
    if stored_token.revoked_at is not None:
        if stored_token.replaced_by_token_hash is not None:
            db.execute(
                update(RefreshToken)
                .where(
                    RefreshToken.family_id == stored_token.family_id,
                    RefreshToken.revoked_at.is_(None),
                )
                .values(revoked_at=now)
            )
            db.commit()

        return None

    if stored_token.expires_at <= now:
        stored_token.revoked_at = now
        db.commit()
        return None

    user = db.get(User, stored_token.user_id)

    if user is None or not user.is_active:
        stored_token.revoked_at = now
        db.commit()
        return None

    # Generate the replacement token.
    new_raw_token = create_refresh_token()
    new_token_hash = hash_refresh_token(new_raw_token)

    new_stored_token = RefreshToken(
        user_id=stored_token.user_id,
        token_hash=new_token_hash,
        family_id=stored_token.family_id,
        expires_at=get_refresh_token_expiry().replace(tzinfo=None),
    )

    # Revoke the old token and link it to its replacement.
    stored_token.revoked_at = now
    stored_token.replaced_by_token_hash = new_token_hash

    db.add(new_stored_token)
    db.commit()

    return new_raw_token, user


def revoke_refresh_session(db: Session, raw_token: str) -> None:
    token_hash = hash_refresh_token(raw_token)

    statement = select(RefreshToken).where(
        RefreshToken.token_hash == token_hash
    )

    stored_token = db.scalar(statement)

    if stored_token is None:
        return

    now = get_current_utc_time()

    db.execute(
        update(RefreshToken)
        .where(
            RefreshToken.family_id == stored_token.family_id,
            RefreshToken.revoked_at.is_(None),
        )
        .values(revoked_at=now)
    )

    db.commit()

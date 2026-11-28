
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.dependencies import get_db
from app.core.dependencies import require_roles
from app.models.user import User
from app.schemas.user import (
    UserResponse,
    UserStatusUpdate,
    UserRoleUpdate,
    
)
from app.services.user_service import (
    get_all_users,
    update_user_status,
    update_user_role,
    count_active_admins
)


router = APIRouter(
    prefix="/api/users",
    tags=["User Management"],
)


# Only admins can view all registered users.
@router.get("", response_model=list[UserResponse])
def list_users(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin")),
):
    return get_all_users(db)


# Only admins can activate or deactivate users.

@router.patch("/{user_id}/status", response_model=UserResponse)
def change_user_status(
    user_id: int,
    data: UserStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin")),
):
    user = db.get(User, user_id)

    if user is None:
        raise HTTPException(
            status_code=404,
            detail="User not found",
        )

    if not data.is_active:
        if user.role == "admin" and user.is_active:
            if count_active_admins(db) <= 1:
                raise HTTPException(
                    status_code=400,
                    detail="Cannot deactivate the last active admin",
                )

    updated_user = update_user_status(
        db,
        user_id,
        data.is_active,
    )

    return updated_user


# Only admins can change user roles.

@router.patch("/{user_id}/role", response_model=UserResponse)
def change_user_role(
    user_id: int,
    data: UserRoleUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin")),
):
    user = db.get(User, user_id)

    if user is None:
        raise HTTPException(
            status_code=404,
            detail="User not found",
        )

    if (
        user.role == "admin"
        and user.is_active
        and data.role != "admin"
    ):
        if count_active_admins(db) <= 1:
            raise HTTPException(
                status_code=400,
                detail="Cannot remove the role of the last active admin",
            )

    return update_user_role(
        db,
        user_id,
        data.role,
    )

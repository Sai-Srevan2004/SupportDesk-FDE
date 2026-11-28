
import os

from fastapi import (
    APIRouter,
    Cookie,
    Depends,
    HTTPException,
    Request,
    Response,
    status,
)
from sqlalchemy.orm import Session

from app.core.security import (
    create_access_token,
    REFRESH_TOKEN_EXPIRE_DAYS,
)
from app.core.dependencies import get_current_user, require_roles
from app.dependencies import get_db
from app.models.user import User
from app.schemas.user import (
    UserRegister,
    UserResponse,
    UserLogin,
    TokenResponse,
)
from app.services.user_service import (
    create_user,
    authenticate_user,
)
from app.services.refresh_token_service import (
    create_refresh_session,
    rotate_refresh_token,
    revoke_refresh_session,
)


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"],
)


REFRESH_COOKIE_NAME = "refresh_token"

COOKIE_SECURE = (
    os.getenv("COOKIE_SECURE", "false").lower() == "true"
)

COOKIE_SAMESITE = os.getenv("COOKIE_SAMESITE", "lax")


TRUSTED_ORIGINS = {
    origin.strip().rstrip("/")
    for origin in os.getenv(
        "FRONTEND_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:8000,https://supportdesk-fde-1.onrender.com",
    ).split(",")
    if origin.strip()
}


# Validate the origin of cookie-based authentication requests.
def validate_request_origin(request: Request):
    origin = request.headers.get("origin")

    if origin not in TRUSTED_ORIGINS:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Untrusted request origin",
        )


# Set the refresh token as an HttpOnly cookie.
def set_refresh_cookie(response: Response, token: str):
    response.set_cookie(
        key=REFRESH_COOKIE_NAME,
        value=token,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite=COOKIE_SAMESITE,
        max_age=REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60,
        path="/",
    )


# Remove the refresh token cookie.
def clear_refresh_cookie(response: Response):
    response.delete_cookie(
        key=REFRESH_COOKIE_NAME,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite=COOKIE_SAMESITE,
        path="/",
    )


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
def register_user(
    user_data: UserRegister,
    db: Session = Depends(get_db),
):
    try:
        return create_user(db, user_data)

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error),
        )


@router.post("/login", response_model=TokenResponse)
def login_user(
    user_data: UserLogin,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
):
    validate_request_origin(request)

    user = authenticate_user(
        db,
        user_data.email,
        user_data.password,
    )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    access_token = create_access_token(
        data={"sub": str(user.id)}
    )

    refresh_token = create_refresh_session(
        db,
        user.id,
    )

    set_refresh_cookie(response, refresh_token)

    return {
        "access_token": access_token,
        "token_type": "bearer",
    }


@router.post("/refresh", response_model=TokenResponse)
def refresh_access_token(
    request: Request,
    response: Response,
    refresh_token: str | None = Cookie(
        default=None,
        alias=REFRESH_COOKIE_NAME,
    ),
    db: Session = Depends(get_db),
):
    validate_request_origin(request)

    if not refresh_token:
        clear_refresh_cookie(response)

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token missing",
        )

    result = rotate_refresh_token(
        db,
        refresh_token,
    )

    if result is None:
        clear_refresh_cookie(response)

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token",
        )

    new_refresh_token, user = result

    access_token = create_access_token(
        data={"sub": str(user.id)}
    )

    set_refresh_cookie(response, new_refresh_token)

    return {
        "access_token": access_token,
        "token_type": "bearer",
    }


@router.post("/logout")
def logout_user(
    request: Request,
    response: Response,
    refresh_token: str | None = Cookie(
        default=None,
        alias=REFRESH_COOKIE_NAME,
    ),
    db: Session = Depends(get_db),
):
    validate_request_origin(request)

    if refresh_token:
        revoke_refresh_session(
            db,
            refresh_token,
        )

    clear_refresh_cookie(response)

    return {
        "message": "Logged out successfully"
    }


@router.get("/me", response_model=UserResponse)
def get_my_profile(
    current_user: User = Depends(get_current_user),
):
    return current_user


@router.get("/admin-check")
def admin_check(
    current_user: User = Depends(require_roles("admin")),
):
    return {
        "message": "Welcome Admin!",
        "user": current_user.name,
        "role": current_user.role,
    }

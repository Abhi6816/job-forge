"""JWT verification for Supabase access tokens.

The frontend signs the user in via Supabase, gets an access_token (a JWT signed
with HS256 using the project's JWT secret), and forwards it on every backend
request as `Authorization: Bearer <token>`. This dependency verifies that
token, extracts the user UUID from `sub`, and exposes it to route handlers.

We verify the signature locally rather than calling `supabase.auth.get_user(jwt)`
because:

* it's a network call avoided per request,
* it works even if the Supabase REST endpoint is having a bad day,
* the JWT secret is enough — Supabase's access tokens are HS256.

The `SUPABASE_JWT_SECRET` env var is the same value as in the Supabase dashboard
under Project Settings → API → "JWT Secret".
"""

from __future__ import annotations

import os
from uuid import UUID

import jwt
from fastapi import Header, HTTPException, status


def _jwt_secret() -> str:
    secret = os.getenv("SUPABASE_JWT_SECRET", "").strip()
    if not secret:
        raise RuntimeError("SUPABASE_JWT_SECRET is not configured on the backend")
    return secret


def extract_bearer(authorization: str | None) -> str:
    if not authorization:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing Authorization header",
            headers={"WWW-Authenticate": "Bearer"},
        )

    parts = authorization.split(" ", 1)
    if len(parts) != 2 or parts[0].lower() != "bearer" or not parts[1].strip():
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authorization header must be 'Bearer <token>'",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return parts[1].strip()


def _decode(token: str) -> dict:
    try:
        # Supabase access tokens are HS256 and include `sub` = user UUID.
        # We accept some clock skew (60 s) so a slightly stale token doesn't 401.
        return jwt.decode(
            token,
            _jwt_secret(),
            algorithms=["HS256"],
            options={"require": ["sub", "exp"]},
            leeway=60,
        )
    except jwt.ExpiredSignatureError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token expired",
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc
    except jwt.InvalidTokenError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Invalid token: {exc}",
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc


def get_current_user(authorization: str | None = Header(default=None)) -> UUID:
    """FastAPI dependency. Pulls `Authorization: Bearer <jwt>`, verifies it,
    returns the user UUID from `sub`."""
    token = extract_bearer(authorization)
    claims = _decode(token)
    sub = claims.get("sub")
    if not isinstance(sub, str):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token missing 'sub' claim",
        )
    try:
        return UUID(sub)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token 'sub' is not a valid UUID",
        ) from exc
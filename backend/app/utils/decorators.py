from functools import wraps
from flask import jsonify
from flask_jwt_extended import get_jwt_identity, verify_jwt_in_request
from app.extensions import db
from app.models.user import User


def get_current_user():
    """Load the authenticated, active User from the JWT subject."""
    identity = get_jwt_identity()
    if identity is None:
        return None
    try:
        user_id = int(identity)
    except (TypeError, ValueError):
        return None
    user = db.session.get(User, user_id)
    if not user or not user.is_active:
        return None
    return user


def role_required(*allowed_roles):
    """Verify JWT and enforce that the authenticated user holds an allowed role."""

    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            verify_jwt_in_request()
            user = get_current_user()
            if not user:
                return jsonify({"error": "User account not found or inactive."}), 401
            if allowed_roles and user.role not in allowed_roles:
                return (
                    jsonify(
                        {
                            "error": f"Access denied. Required role: {', '.join(allowed_roles)}."
                        }
                    ),
                    403,
                )
            return fn(*args, **kwargs)

        return wrapper

    return decorator

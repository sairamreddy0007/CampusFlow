from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required
from app.extensions import db
from app.models.audit import Notification
from app.utils.decorators import get_current_user

notification_bp = Blueprint("notifications", __name__, url_prefix="/api/notifications")


@notification_bp.get("")
@jwt_required()
def list_notifications():
    user = get_current_user()
    if not user:
        return jsonify({"error": "Invalid session."}), 401

    items = (
        Notification.query.filter_by(user_id=user.id)
        .order_by(Notification.created_at.desc())
        .limit(30)
        .all()
    )
    unread_count = Notification.query.filter_by(user_id=user.id, is_read=False).count()
    return (
        jsonify(
            {
                "notifications": [n.to_dict() for n in items],
                "unread_count": unread_count,
            }
        ),
        200,
    )


@notification_bp.patch("/<int:notif_id>/read")
@jwt_required()
def mark_notification_read(notif_id):
    user = get_current_user()
    notif = db.session.get(Notification, notif_id)
    if not notif or notif.user_id != user.id:
        return jsonify({"error": "Notification not found."}), 404

    notif.is_read = True
    db.session.commit()
    return jsonify({"notification": notif.to_dict()}), 200


@notification_bp.patch("/read-all")
@jwt_required()
def mark_all_read():
    user = get_current_user()
    Notification.query.filter_by(user_id=user.id, is_read=False).update(
        {"is_read": True}
    )
    db.session.commit()
    return jsonify({"message": "All notifications marked as read."}), 200

from app.extensions import db
from app.models.audit import Notification
from app.models.user import User


def notify_user(
    user_id: int,
    request_id: int | None,
    title: str,
    message: str,
    notif_type: str = "status",
):
    if not user_id:
        return None
    notif = Notification(
        user_id=user_id,
        request_id=request_id,
        title=title[:150],
        message=message,
        notif_type=notif_type,
    )
    db.session.add(notif)
    return notif


def notify_admins(request_id: int | None, title: str, message: str, notif_type: str = "escalation"):
    admins = User.query.filter_by(role="admin", is_active=True).all()
    for admin in admins:
        notify_user(admin.id, request_id, title, message, notif_type)


def notify_department_staff(
    department_id: int,
    request_id: int | None,
    title: str,
    message: str,
    notif_type: str = "assignment",
):
    staff_members = User.query.filter_by(
        role="staff", department_id=department_id, is_active=True
    ).all()
    for staff in staff_members:
        notify_user(staff.id, request_id, title, message, notif_type)

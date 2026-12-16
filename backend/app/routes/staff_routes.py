from flask import Blueprint, jsonify, request
from sqlalchemy import case, or_
from app.extensions import db
from app.models.audit import RequestStatusHistory
from app.models.request import CampusRequest
from app.models.user import utcnow
from app.routes.request_routes import _apply_request_filters
from app.services.notification_service import notify_user
from app.utils.decorators import get_current_user, role_required

staff_bp = Blueprint("staff", __name__, url_prefix="/api/staff")


def _staff_owns_request(user, req: CampusRequest) -> bool:
    return req.assigned_staff_id == user.id or (
        user.department_id is not None and req.department_id == user.department_id
    )


@staff_bp.get("/requests")
@role_required("staff")
def list_assigned_requests():
    user = get_current_user()
    conditions = [CampusRequest.assigned_staff_id == user.id]
    if user.department_id is not None:
        conditions.append(CampusRequest.department_id == user.department_id)

    query = CampusRequest.query.filter(or_(*conditions))
    query = _apply_request_filters(query)

    priority_rank = case(
        (CampusRequest.priority == "Critical", 1),
        (CampusRequest.priority == "High", 2),
        (CampusRequest.priority == "Medium", 3),
        else_=4,
    )
    items = query.order_by(priority_rank.asc(), CampusRequest.created_at.desc()).all()
    return jsonify({"requests": [r.to_dict() for r in items]}), 200


@staff_bp.patch("/requests/<int:req_id>/status")
@role_required("staff")
def update_progress(req_id):
    user = get_current_user()
    campus_req = db.session.get(CampusRequest, req_id)
    if not campus_req:
        return jsonify({"error": "Request not found."}), 404

    if not _staff_owns_request(user, campus_req):
        return jsonify({"error": "This request is not assigned to you or your department."}), 403

    data = request.get_json(silent=True) or {}
    new_status = (data.get("status") or "").strip()
    note = (data.get("note") or "").strip()

    if new_status not in {"In Progress", "Resolved"}:
        return (
            jsonify({"error": "Staff can only update status to 'In Progress' or 'Resolved'."}),
            400,
        )

    old_status = campus_req.status
    campus_req.status = new_status
    if not campus_req.assigned_staff_id:
        campus_req.assigned_staff_id = user.id

    if new_status == "Resolved":
        campus_req.resolved_at = utcnow()
        campus_req.is_overdue = False

    db.session.add(
        RequestStatusHistory(
            request_id=campus_req.id,
            old_status=old_status,
            new_status=new_status,
            changed_by=user.id,
            note=note or f"Status updated to {new_status} by {user.full_name}.",
        )
    )
    notify_user(
        user_id=campus_req.student_id,
        request_id=campus_req.id,
        title=f"{campus_req.tracking_code} is now {new_status}",
        message=note or f"Department staff ({user.full_name}) marked your request as {new_status}.",
        notif_type="status",
    )
    db.session.commit()

    return jsonify({"request": campus_req.to_dict()}), 200

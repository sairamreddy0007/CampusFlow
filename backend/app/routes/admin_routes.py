from flask import Blueprint, jsonify, request
from app.extensions import db
from app.models.audit import EscalationHistory, RequestStatusHistory
from app.models.request import CampusRequest, RequestAssignment
from app.models.user import Department, User, utcnow
from app.routes.request_routes import _apply_request_filters
from app.services.catalog_bootstrap import ensure_default_catalog
from app.services.escalation_service import run_sla_escalation_check
from app.services.notification_service import notify_department_staff, notify_user
from app.utils.decorators import get_current_user, role_required

admin_bp = Blueprint("admin", __name__, url_prefix="/api/admin")

ADMIN_ALLOWED_STATUSES = {"Under Review", "Approved", "Rejected", "Resolved"}


@admin_bp.get("/requests")
@role_required("admin")
def list_all_requests():
    run_sla_escalation_check(triggered_by="AUTO_ON_ADMIN_FETCH")
    query = _apply_request_filters(CampusRequest.query)
    items = query.order_by(CampusRequest.created_at.desc()).all()
    return jsonify({"requests": [r.to_dict() for r in items]}), 200


@admin_bp.get("/departments")
@role_required("admin")
def list_departments():
    ensure_default_catalog()
    depts = Department.query.order_by(Department.name.asc()).all()
    return jsonify({"departments": [d.to_dict() for d in depts]}), 200


@admin_bp.get("/staff")
@role_required("admin")
def list_staff():
    dept_id = request.args.get("department_id", type=int)
    query = User.query.filter_by(role="staff", is_active=True)
    if dept_id:
        query = query.filter_by(department_id=dept_id)
    staff = query.order_by(User.full_name.asc()).all()
    return jsonify({"staff": [s.to_dict() for s in staff]}), 200


@admin_bp.patch("/requests/<int:req_id>/status")
@role_required("admin")
def update_request_status(req_id):
    user = get_current_user()
    campus_req = db.session.get(CampusRequest, req_id)
    if not campus_req:
        return jsonify({"error": "Request not found."}), 404

    data = request.get_json(silent=True) or {}
    new_status = (data.get("status") or "").strip()
    note = (data.get("note") or "").strip()
    rejection_reason = (data.get("rejection_reason") or "").strip()

    if new_status not in ADMIN_ALLOWED_STATUSES:
        return (
            jsonify(
                {
                    "error": f"Invalid status. Allowed: {', '.join(sorted(ADMIN_ALLOWED_STATUSES))}."
                }
            ),
            400,
        )

    if new_status == "Rejected" and not rejection_reason:
        return jsonify({"error": "A rejection reason is required."}), 400

    old_status = campus_req.status
    campus_req.status = new_status

    if new_status == "Rejected":
        campus_req.rejection_reason = rejection_reason
        campus_req.is_overdue = False
        note = note or f"Rejected: {rejection_reason}"
    elif new_status == "Resolved":
        campus_req.resolved_at = utcnow()
        campus_req.is_overdue = False

    db.session.add(
        RequestStatusHistory(
            request_id=campus_req.id,
            old_status=old_status,
            new_status=new_status,
            changed_by=user.id,
            note=note or f"Status updated to {new_status} by administrator.",
        )
    )
    notify_user(
        user_id=campus_req.student_id,
        request_id=campus_req.id,
        title=f"{campus_req.tracking_code} marked {new_status}",
        message=note or f"Administrator updated your request status to {new_status}.",
        notif_type="status",
    )
    db.session.commit()
    return jsonify({"request": campus_req.to_dict()}), 200


@admin_bp.post("/requests/<int:req_id>/assign")
@role_required("admin")
def assign_request(req_id):
    user = get_current_user()
    campus_req = db.session.get(CampusRequest, req_id)
    if not campus_req:
        return jsonify({"error": "Request not found."}), 404

    data = request.get_json(silent=True) or {}
    department_id = data.get("department_id")
    staff_id = data.get("staff_id")
    note = (data.get("note") or "").strip()

    if not department_id:
        return jsonify({"error": "Target department is required."}), 400

    dept = db.session.get(Department, int(department_id))
    if not dept:
        return jsonify({"error": "Department not found."}), 404

    staff_user = None
    if staff_id:
        staff_user = db.session.get(User, int(staff_id))
        if not staff_user or staff_user.role != "staff":
            return jsonify({"error": "Invalid staff member selected."}), 400

    # Deactivate prior active assignments to keep clean assignment history
    RequestAssignment.query.filter_by(request_id=campus_req.id, is_active=True).update(
        {"is_active": False}
    )

    assignment = RequestAssignment(
        request_id=campus_req.id,
        department_id=dept.id,
        staff_id=staff_user.id if staff_user else None,
        assigned_by=user.id,
        is_active=True,
    )
    db.session.add(assignment)

    old_status = campus_req.status
    campus_req.department_id = dept.id
    campus_req.assigned_staff_id = staff_user.id if staff_user else None
    campus_req.status = "Assigned"

    assignee_label = staff_user.full_name if staff_user else dept.name
    timeline_note = note or f"Assigned to {dept.name}" + (
        f" ({staff_user.full_name})" if staff_user else ""
    )

    db.session.add(
        RequestStatusHistory(
            request_id=campus_req.id,
            old_status=old_status,
            new_status="Assigned",
            changed_by=user.id,
            note=timeline_note,
        )
    )

    notify_user(
        user_id=campus_req.student_id,
        request_id=campus_req.id,
        title=f"{campus_req.tracking_code} Assigned",
        message=f"Your request has been assigned to {assignee_label}.",
        notif_type="assignment",
    )

    if staff_user:
        notify_user(
            user_id=staff_user.id,
            request_id=campus_req.id,
            title=f"New Task Assigned: {campus_req.tracking_code}",
            message=f"[{campus_req.priority}] {campus_req.title}",
            notif_type="assignment",
        )
    else:
        notify_department_staff(
            department_id=dept.id,
            request_id=campus_req.id,
            title=f"Department Task: {campus_req.tracking_code}",
            message=f"[{campus_req.priority}] {campus_req.title}",
            notif_type="assignment",
        )

    db.session.commit()
    return jsonify({"request": campus_req.to_dict()}), 200


@admin_bp.get("/escalations")
@role_required("admin")
def list_escalations():
    run_sla_escalation_check(triggered_by="AUTO_ON_ESCALATION_VIEW")
    items = EscalationHistory.query.order_by(EscalationHistory.created_at.desc()).all()
    return jsonify({"escalations": [e.to_dict() for e in items]}), 200


@admin_bp.post("/escalations/check")
@role_required("admin")
def trigger_escalation_check():
    summary = run_sla_escalation_check(triggered_by="MANUAL_ADMIN_SCAN")
    return jsonify(summary), 200

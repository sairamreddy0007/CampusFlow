from datetime import datetime, timedelta
from flask import Blueprint, current_app, jsonify, request, send_file
from flask_jwt_extended import jwt_required
from sqlalchemy import or_
from app.extensions import db
from app.models.audit import Comment, RequestStatusHistory
from app.models.request import CampusRequest, RequestCategory
from app.models.user import utcnow
from app.services.catalog_bootstrap import ensure_default_catalog
from app.services.notification_service import notify_admins, notify_user
from app.services.priority_engine import evaluate_priority
from app.utils.decorators import get_current_user, role_required
from app.utils.file_handler import resolve_safe_upload_path, save_uploaded_file

request_bp = Blueprint("requests", __name__, url_prefix="/api/requests")


def _generate_tracking_code() -> str:
    year = utcnow().year
    latest = CampusRequest.query.order_by(CampusRequest.id.desc()).first()
    next_seq = (latest.id + 1) if latest else 1
    return f"CF-{year}-{next_seq:04d}"


def _apply_request_filters(query):
    search = (request.args.get("search") or "").strip()
    status = (request.args.get("status") or "").strip()
    category = (request.args.get("category") or "").strip()
    priority = (request.args.get("priority") or "").strip()
    date_from = (request.args.get("date_from") or "").strip()
    overdue_only = (request.args.get("overdue_only") or "").lower() == "true"

    if search:
        pattern = f"%{search}%"
        query = query.filter(
            or_(
                CampusRequest.tracking_code.ilike(pattern),
                CampusRequest.title.ilike(pattern),
            )
        )
    if status:
        query = query.filter(CampusRequest.status == status)
    if priority:
        query = query.filter(CampusRequest.priority == priority)
    if category:
        query = query.join(RequestCategory).filter(RequestCategory.name == category)
    if date_from:
        try:
            dt = datetime.strptime(date_from, "%Y-%m-%d")
            query = query.filter(CampusRequest.created_at >= dt)
        except ValueError:
            pass
    if overdue_only:
        query = query.filter(CampusRequest.is_overdue.is_(True))
    return query


def _can_view_request(user, req: CampusRequest) -> bool:
    if user.role == "admin":
        return True
    if user.role == "student":
        return req.student_id == user.id
    if user.role == "staff":
        return (
            req.assigned_staff_id == user.id
            or (user.department_id is not None and req.department_id == user.department_id)
        )
    return False


@request_bp.get("/categories")
@jwt_required()
def get_categories():
    ensure_default_catalog()
    cats = RequestCategory.query.order_by(RequestCategory.id.asc()).all()
    return jsonify({"categories": [c.to_dict() for c in cats]}), 200


@request_bp.post("/preview-priority")
@jwt_required()
def preview_priority():
    data = request.get_json(silent=True) or {}
    result = evaluate_priority(
        data.get("category", ""),
        data.get("title", ""),
        data.get("description", ""),
    )
    return jsonify(result), 200


@request_bp.post("")
@role_required("student")
def create_request():
    ensure_default_catalog()
    user = get_current_user()

    if request.content_type and "multipart/form-data" in request.content_type:
        category_name = (request.form.get("category") or "").strip()
        title = (request.form.get("title") or "").strip()
        description = (request.form.get("description") or "").strip()
        location_detail = (request.form.get("location_detail") or "").strip() or None
        uploaded_file = request.files.get("attachment")
    else:
        data = request.get_json(silent=True) or {}
        category_name = (data.get("category") or "").strip()
        title = (data.get("title") or "").strip()
        description = (data.get("description") or "").strip()
        location_detail = (data.get("location_detail") or "").strip() or None
        uploaded_file = None

    if not category_name or not title or not description:
        return (
            jsonify({"error": "Category, title, and description are required."}),
            400,
        )

    category = RequestCategory.query.filter_by(name=category_name).first()
    if not category:
        return jsonify({"error": f"Unknown category '{category_name}'."}), 400

    stored_name = None
    original_name = None
    if uploaded_file and uploaded_file.filename:
        try:
            stored_name, original_name = save_uploaded_file(
                uploaded_file,
                current_app.config["UPLOAD_FOLDER"],
                current_app.config["ALLOWED_EXTENSIONS"],
            )
        except ValueError as exc:
            return jsonify({"error": str(exc)}), 400

    prio = evaluate_priority(category.name, title, description)
    sla_hours = min(category.default_sla_hours, prio["sla_hours"])
    sla_deadline = utcnow() + timedelta(hours=sla_hours)

    campus_req = CampusRequest(
        tracking_code=_generate_tracking_code(),
        student_id=user.id,
        category_id=category.id,
        department_id=category.default_department_id,
        title=title,
        description=description,
        location_detail=location_detail,
        attachment_path=stored_name,
        attachment_name=original_name,
        status="Submitted",
        priority=prio["priority"],
        priority_reason=prio["priority_reason"],
        sla_deadline=sla_deadline,
    )
    db.session.add(campus_req)
    db.session.flush()

    db.session.add(
        RequestStatusHistory(
            request_id=campus_req.id,
            old_status=None,
            new_status="Submitted",
            changed_by=user.id,
            note="Request submitted by student.",
        )
    )
    db.session.commit()

    return jsonify({"request": campus_req.to_dict()}), 201


@request_bp.get("")
@role_required("student")
def list_my_requests():
    user = get_current_user()
    query = CampusRequest.query.filter(CampusRequest.student_id == user.id)
    query = _apply_request_filters(query)
    items = query.order_by(CampusRequest.created_at.desc()).all()
    return jsonify({"requests": [r.to_dict() for r in items]}), 200


@request_bp.get("/<int:req_id>")
@role_required("student", "admin", "staff")
def get_request_detail(req_id):
    user = get_current_user()
    campus_req = db.session.get(CampusRequest, req_id)
    if not campus_req:
        return jsonify({"error": "Request not found."}), 404

    if not _can_view_request(user, campus_req):
        return jsonify({"error": "You do not have permission to view this request."}), 403

    visible_comments = [
        c.to_dict()
        for c in campus_req.comments
        if not (user.role == "student" and c.is_internal)
    ]

    return (
        jsonify(
            {
                "request": campus_req.to_dict(),
                "status_history": [h.to_dict() for h in campus_req.status_history],
                "comments": visible_comments,
            }
        ),
        200,
    )


@request_bp.get("/<int:req_id>/attachment")
@role_required("student", "admin", "staff")
def download_attachment(req_id):
    user = get_current_user()
    campus_req = db.session.get(CampusRequest, req_id)
    if not campus_req:
        return jsonify({"error": "Request not found."}), 404

    if not _can_view_request(user, campus_req):
        return jsonify({"error": "Access denied."}), 403

    file_path = resolve_safe_upload_path(
        current_app.config["UPLOAD_FOLDER"], campus_req.attachment_path
    )
    if not file_path:
        return jsonify({"error": "Attachment not found."}), 404

    return send_file(
        file_path,
        as_attachment=True,
        download_name=campus_req.attachment_name or "attachment",
    )


@request_bp.post("/<int:req_id>/comments")
@role_required("student", "admin", "staff")
def add_comment(req_id):
    user = get_current_user()
    campus_req = db.session.get(CampusRequest, req_id)
    if not campus_req:
        return jsonify({"error": "Request not found."}), 404

    if not _can_view_request(user, campus_req):
        return jsonify({"error": "You do not have permission to comment on this request."}), 403

    data = request.get_json(silent=True) or {}
    body = (data.get("body") or "").strip()
    if not body:
        return jsonify({"error": "Comment text is required."}), 400

    # Security: Students cannot post internal-only remarks
    is_internal = bool(data.get("is_internal")) if user.role in ("admin", "staff") else False

    comment = Comment(
        request_id=campus_req.id,
        author_id=user.id,
        body=body,
        is_internal=is_internal,
    )
    db.session.add(comment)

    if not is_internal and user.role in ("admin", "staff"):
        notify_user(
            user_id=campus_req.student_id,
            request_id=campus_req.id,
            title=f"New update on {campus_req.tracking_code}",
            message=f"{user.full_name} commented: {body[:100]}",
            notif_type="comment",
        )
    elif user.role == "student" and campus_req.assigned_staff_id:
        notify_user(
            user_id=campus_req.assigned_staff_id,
            request_id=campus_req.id,
            title=f"Student reply on {campus_req.tracking_code}",
            message=f"{user.full_name} replied: {body[:100]}",
            notif_type="comment",
        )

    db.session.commit()
    return jsonify({"comment": comment.to_dict()}), 201


@request_bp.post("/<int:req_id>/appeal")
@role_required("student")
def appeal_rejected_request(req_id):
    user = get_current_user()
    campus_req = db.session.get(CampusRequest, req_id)
    if not campus_req:
        return jsonify({"error": "Request not found."}), 404

    if campus_req.student_id != user.id:
        return jsonify({"error": "Only the submitting student can appeal this request."}), 403

    if campus_req.status != "Rejected":
        return jsonify({"error": "Only rejected requests can be appealed."}), 400

    data = request.get_json(silent=True) or {}
    reason = (data.get("reason") or "").strip()
    if not reason:
        return jsonify({"error": "Appeal reason is required."}), 400

    old_status = campus_req.status
    campus_req.status = "Under Review"
    campus_req.appeal_count += 1
    campus_req.rejection_reason = None

    db.session.add(
        RequestStatusHistory(
            request_id=campus_req.id,
            old_status=old_status,
            new_status="Under Review",
            changed_by=user.id,
            note=f"Student appeal #{campus_req.appeal_count}: {reason}",
        )
    )
    db.session.add(
        Comment(
            request_id=campus_req.id,
            author_id=user.id,
            body=f"[Appeal #{campus_req.appeal_count}] {reason}",
            is_internal=False,
        )
    )
    notify_admins(
        request_id=campus_req.id,
        title=f"Appeal Submitted: {campus_req.tracking_code}",
        message=f"{user.full_name} appealed rejection of '{campus_req.title}'.",
        notif_type="appeal",
    )
    db.session.commit()
    return jsonify({"request": campus_req.to_dict()}), 200

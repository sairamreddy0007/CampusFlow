from app.extensions import db
from app.models.request import RequestCategory
from app.models.user import Department

DEFAULT_DEPARTMENTS = [
    ("Hostel Maintenance", "HOSTEL", "hostel", "Repairs, plumbing, electrical & room upkeep"),
    ("Academic Affairs", "ACAD", "academic", "Department permissions, bonafide & academic approvals"),
    ("Student Clubs & Council", "CLUBS", "club", "Club events, budgets & venue bookings"),
    ("Campus Administration", "ADMIN", "admin", "Leave, outing passes & general student welfare"),
]

DEFAULT_CATEGORIES = [
    ("Hostel Maintenance", "hostel-maintenance", "HOSTEL", 24, False),
    ("Leave Permission", "leave-permission", "ADMIN", 24, True),
    ("Outing Permission", "outing-permission", "ADMIN", 12, False),
    ("Department Requests", "department-requests", "ACAD", 48, False),
    ("Club Activities", "club-activities", "CLUBS", 72, True),
    ("General Complaints", "general-complaints", "ADMIN", 48, False),
]


def ensure_default_catalog():
    """Idempotently populate departments and the 6 request categories if empty."""
    if Department.query.count() == 0:
        for name, code, dept_type, desc in DEFAULT_DEPARTMENTS:
            db.session.add(
                Department(name=name, code=code, dept_type=dept_type, description=desc)
            )
        db.session.flush()

    if RequestCategory.query.count() == 0:
        dept_by_code = {d.code: d.id for d in Department.query.all()}
        for name, slug, dept_code, sla_hours, req_attach in DEFAULT_CATEGORIES:
            db.session.add(
                RequestCategory(
                    name=name,
                    slug=slug,
                    default_department_id=dept_by_code.get(dept_code),
                    default_sla_hours=sla_hours,
                    requires_attachment=req_attach,
                )
            )
        db.session.commit()

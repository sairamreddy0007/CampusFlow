from datetime import timedelta
from app import create_app
from app.extensions import db
from app.models.audit import Comment, Notification, RequestStatusHistory
from app.models.request import CampusRequest, RequestAssignment, RequestCategory
from app.models.user import Department, User, utcnow
from app.services.catalog_bootstrap import ensure_default_catalog
from app.services.escalation_service import run_sla_escalation_check
from app.services.priority_engine import evaluate_priority


def seed_database():
    ensure_default_catalog()

    dept_by_code = {d.code: d for d in Department.query.all()}
    cat_by_name = {c.name: c for c in RequestCategory.query.all()}

    def get_or_create_user(email, full_name, role, password, **kwargs):
        user = User.query.filter_by(email=email).first()
        if not user:
            user = User(email=email, full_name=full_name, role=role, **kwargs)
            user.set_password(password)
            db.session.add(user)
            db.session.flush()
        return user

    admin = get_or_create_user(
        "admin@campus.edu", "Dr. Meera Nair", "admin", "Admin@123"
    )
    staff_hostel = get_or_create_user(
        "ramesh.hostel@campus.edu",
        "Ramesh Kulkarni",
        "staff",
        "Staff@123",
        department_id=dept_by_code["HOSTEL"].id,
    )
    staff_acad = get_or_create_user(
        "priya.acad@campus.edu",
        "Priya Menon",
        "staff",
        "Staff@123",
        department_id=dept_by_code["ACAD"].id,
    )
    staff_clubs = get_or_create_user(
        "vikram.clubs@campus.edu",
        "Vikram Rao",
        "staff",
        "Staff@123",
        department_id=dept_by_code["CLUBS"].id,
    )
    student_aarav = get_or_create_user(
        "aarav@campus.edu",
        "Aarav Sharma",
        "student",
        "Student@123",
        roll_number="CS2026-104",
        hostel_block="Hostel B - Room 312",
    )
    student_diya = get_or_create_user(
        "diya@campus.edu",
        "Diya Kapoor",
        "student",
        "Student@123",
        roll_number="EC2026-042",
        hostel_block="Hostel A - Room 118",
    )

    if CampusRequest.query.count() > 0:
        print("Database already contains requests. Skipping duplicate seed.")
        db.session.commit()
        return

    now = utcnow()

    samples = [
        {
            "code": "CF-2026-0001",
            "student": student_aarav,
            "category": "Hostel Maintenance",
            "dept": dept_by_code["HOSTEL"],
            "staff": staff_hostel,
            "title": "Water pipe leakage on 3rd floor corridor",
            "description": "Continuous water leakage near Hostel B Wing 3 washroom causing slippery floor.",
            "location": "Hostel B - 3rd Floor",
            "status": "Resolved",
            "created_at": now - timedelta(days=35),
            "resolved_at": now - timedelta(days=34, hours=16),
            "sla_offset_hours": 12,
        },
        {
            "code": "CF-2026-0002",
            "student": student_diya,
            "category": "Club Activities",
            "dept": dept_by_code["CLUBS"],
            "staff": staff_clubs,
            "title": "Auditorium booking for Robotics Hackathon",
            "description": "Requesting Main Auditorium and power backup for 24-hour student hackathon.",
            "location": "Main Auditorium",
            "status": "Approved",
            "created_at": now - timedelta(days=20),
            "resolved_at": None,
            "sla_offset_hours": 72,
        },
        {
            "code": "CF-2026-0003",
            "student": student_aarav,
            "category": "Department Requests",
            "dept": dept_by_code["ACAD"],
            "staff": staff_acad,
            "title": "Bonafide certificate for summer internship",
            "description": "Need signed bonafide letter for external research internship verification.",
            "location": "CSE Department Office",
            "status": "Resolved",
            "created_at": now - timedelta(days=12),
            "resolved_at": now - timedelta(days=11, hours=6),
            "sla_offset_hours": 48,
        },
        {
            "code": "CF-2026-0004",
            "student": student_diya,
            "category": "Hostel Maintenance",
            "dept": dept_by_code["HOSTEL"],
            "staff": staff_hostel,
            "title": "Exposed sparking switchboard in Hostel A",
            "description": "Electrical switchboard near Room 118 is sparking whenever hallway lights turn on.",
            "location": "Hostel A - Room 118",
            "status": "In Progress",
            "created_at": now - timedelta(hours=10),
            "resolved_at": None,
            "sla_offset_hours": 4,  # Deliberately past SLA to showcase escalation!
        },
        {
            "code": "CF-2026-0005",
            "student": student_aarav,
            "category": "Outing Permission",
            "dept": dept_by_code["ADMIN"],
            "staff": None,
            "title": "Late evening outing pass for Tech Meetup",
            "description": "Attending developer meetup downtown until 9:30 PM.",
            "location": "Main Gate Security",
            "status": "Rejected",
            "rejection_reason": "Missing parent/guardian consent note for post-9 PM return.",
            "created_at": now - timedelta(days=3),
            "resolved_at": None,
            "sla_offset_hours": 12,
        },
        {
            "code": "CF-2026-0006",
            "student": student_diya,
            "category": "General Complaints",
            "dept": dept_by_code["ADMIN"],
            "staff": None,
            "title": "Suggestion for extended library hours during finals",
            "description": "Requesting Central Library to remain open until midnight next month.",
            "location": "Central Library",
            "status": "Submitted",
            "created_at": now - timedelta(hours=2),
            "resolved_at": None,
            "sla_offset_hours": 72,
        },
    ]

    for s in samples:
        prio = evaluate_priority(s["category"], s["title"], s["description"])
        req = CampusRequest(
            tracking_code=s["code"],
            student_id=s["student"].id,
            category_id=cat_by_name[s["category"]].id,
            department_id=s["dept"].id if s["dept"] else None,
            assigned_staff_id=s["staff"].id if s["staff"] else None,
            title=s["title"],
            description=s["description"],
            location_detail=s["location"],
            status=s["status"],
            priority=prio["priority"],
            priority_reason=prio["priority_reason"],
            sla_deadline=s["created_at"] + timedelta(hours=s["sla_offset_hours"]),
            rejection_reason=s.get("rejection_reason"),
            resolved_at=s["resolved_at"],
            created_at=s["created_at"],
            updated_at=s["created_at"],
        )
        db.session.add(req)
        db.session.flush()

        db.session.add(
            RequestStatusHistory(
                request_id=req.id,
                old_status=None,
                new_status="Submitted",
                changed_by=s["student"].id,
                note="Request submitted via CampusFlow portal.",
                created_at=s["created_at"],
            )
        )

        if s["staff"]:
            db.session.add(
                RequestAssignment(
                    request_id=req.id,
                    department_id=s["dept"].id,
                    staff_id=s["staff"].id,
                    assigned_by=admin.id,
                    is_active=True,
                    assigned_at=s["created_at"] + timedelta(minutes=25),
                )
            )
            db.session.add(
                RequestStatusHistory(
                    request_id=req.id,
                    old_status="Submitted",
                    new_status="Assigned",
                    changed_by=admin.id,
                    note=f"Assigned to {s['dept'].name} ({s['staff'].full_name}).",
                    created_at=s["created_at"] + timedelta(minutes=25),
                )
            )

        if s["status"] in ("In Progress", "Resolved"):
            db.session.add(
                RequestStatusHistory(
                    request_id=req.id,
                    old_status="Assigned",
                    new_status="In Progress",
                    changed_by=s["staff"].id,
                    note="Technician dispatched for inspection.",
                    created_at=s["created_at"] + timedelta(hours=1),
                )
            )

        if s["status"] == "Resolved":
            db.session.add(
                RequestStatusHistory(
                    request_id=req.id,
                    old_status="In Progress",
                    new_status="Resolved",
                    changed_by=s["staff"].id,
                    note="Issue fixed and verified with hostel warden.",
                    created_at=s["resolved_at"],
                )
            )

        if s["status"] == "Rejected":
            db.session.add(
                RequestStatusHistory(
                    request_id=req.id,
                    old_status="Submitted",
                    new_status="Rejected",
                    changed_by=admin.id,
                    note=s["rejection_reason"],
                    created_at=s["created_at"] + timedelta(hours=2),
                )
            )

    # Add realistic public + internal comment on CF-2026-0004
    urgent_req = CampusRequest.query.filter_by(tracking_code="CF-2026-0004").first()
    if urgent_req:
        db.session.add(
            Comment(
                request_id=urgent_req.id,
                author_id=staff_hostel.id,
                body="Power supply to Wing A panel temporarily isolated; replacement MCB ordered.",
                is_internal=False,
            )
        )
        db.session.add(
            Comment(
                request_id=urgent_req.id,
                author_id=staff_hostel.id,
                body="Internal vendor ref #EL-409: waiting on electrician Ramesh shift handover.",
                is_internal=True,
            )
        )
        db.session.add(
            Notification(
                user_id=staff_hostel.id,
                request_id=urgent_req.id,
                title="Critical Task Assigned: CF-2026-0004",
                message="[Critical] Exposed sparking switchboard in Hostel A",
                notif_type="assignment",
            )
        )

    db.session.commit()
    esc = run_sla_escalation_check(triggered_by="SEED_SLA_WATCHER")
    print(f"Seed complete! Escalations triggered: {esc['escalated_count']}")


if __name__ == "__main__":
    app = create_app()
    with app.app_context():
        db.create_all()
        seed_database()

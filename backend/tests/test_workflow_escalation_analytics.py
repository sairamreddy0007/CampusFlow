from datetime import timedelta
import pytest
from app import create_app
from app.config import TestConfig
from app.extensions import db
from app.models.request import CampusRequest
from app.models.user import Department, User, utcnow
from app.services.catalog_bootstrap import ensure_default_catalog


@pytest.fixture
def client():
    app = create_app(TestConfig)
    with app.app_context():
        db.create_all()
        ensure_default_catalog()
        hostel_dept = Department.query.filter_by(code="HOSTEL").first()

        admin = User(full_name="Admin User", email="admin@campus.edu", role="admin")
        admin.set_password("Admin@123")
        staff = User(
            full_name="Ramesh Hostel",
            email="ramesh.hostel@campus.edu",
            role="staff",
            department_id=hostel_dept.id,
        )
        staff.set_password("Staff@123")
        student = User(
            full_name="Aarav Student",
            email="aarav@campus.edu",
            role="student",
            roll_number="CS104",
        )
        student.set_password("Student@123")

        db.session.add_all([admin, staff, student])
        db.session.commit()

        yield app.test_client()

        db.session.remove()
        db.drop_all()


def _login(client, email, password):
    res = client.post("/api/auth/login", json={"email": email, "password": password})
    return res.get_json()["access_token"]


def test_full_10_step_hackathon_demo_workflow(client):
    student_token = _login(client, "aarav@campus.edu", "Student@123")
    admin_token = _login(client, "admin@campus.edu", "Admin@123")
    staff_token = _login(client, "ramesh.hostel@campus.edu", "Staff@123")

    # 1-3. Student submits hostel maintenance request & gets automatic priority
    create_res = client.post(
        "/api/requests",
        headers={"Authorization": f"Bearer {student_token}"},
        json={
            "category": "Hostel Maintenance",
            "title": "No water supply in Hostel B",
            "description": "Washroom taps dry since 6 AM.",
            "location_detail": "Hostel B - Room 312",
        },
    )
    assert create_res.status_code == 201
    req = create_res.get_json()["request"]
    assert req["priority"] == "High"
    assert "water" in req["priority_reason"].lower()
    req_id = req["id"]

    # 4-5. Admin reviews and assigns request to Hostel Maintenance + Ramesh
    depts = client.get(
        "/api/admin/departments",
        headers={"Authorization": f"Bearer {admin_token}"},
    ).get_json()["departments"]
    hostel_dept_id = next(d["id"] for d in depts if d["code"] == "HOSTEL")

    staff_list = client.get(
        f"/api/admin/staff?department_id={hostel_dept_id}",
        headers={"Authorization": f"Bearer {admin_token}"},
    ).get_json()["staff"]
    ramesh_id = staff_list[0]["id"]

    assign_res = client.post(
        f"/api/admin/requests/{req_id}/assign",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"department_id": hostel_dept_id, "staff_id": ramesh_id, "note": "Urgent plumbing dispatch"},
    )
    assert assign_res.status_code == 200
    assert assign_res.get_json()["request"]["status"] == "Assigned"

    # 6-8. Staff sees queue, adds internal remark (hidden from student), updates In Progress -> Resolved
    queue = client.get(
        "/api/staff/requests",
        headers={"Authorization": f"Bearer {staff_token}"},
    ).get_json()["requests"]
    assert len(queue) == 1

    client.post(
        f"/api/requests/{req_id}/comments",
        headers={"Authorization": f"Bearer {staff_token}"},
        json={"body": "Internal plumber cost note: Rs 450", "is_internal": True},
    )
    client.post(
        f"/api/requests/{req_id}/comments",
        headers={"Authorization": f"Bearer {staff_token}"},
        json={"body": "Valve replacement started.", "is_internal": False},
    )

    prog_res = client.patch(
        f"/api/staff/requests/{req_id}/status",
        headers={"Authorization": f"Bearer {staff_token}"},
        json={"status": "In Progress", "note": "Replacing main valve"},
    )
    assert prog_res.status_code == 200

    res_res = client.patch(
        f"/api/staff/requests/{req_id}/status",
        headers={"Authorization": f"Bearer {staff_token}"},
        json={"status": "Resolved", "note": "Water flow restored"},
    )
    assert res_res.status_code == 200
    assert res_res.get_json()["request"]["status"] == "Resolved"

    # 9. Student sees Resolved status, 4 timeline entries, notifications, and NO internal staff comment
    detail = client.get(
        f"/api/requests/{req_id}",
        headers={"Authorization": f"Bearer {student_token}"},
    ).get_json()
    assert detail["request"]["status"] == "Resolved"
    statuses = [h["new_status"] for h in detail["status_history"]]
    assert statuses == ["Submitted", "Assigned", "In Progress", "Resolved"]
    assert len(detail["comments"]) == 1
    assert detail["comments"][0]["is_internal"] is False

    notifs = client.get(
        "/api/notifications",
        headers={"Authorization": f"Bearer {student_token}"},
    ).get_json()
    assert notifs["unread_count"] >= 3

    # 10. Analytics reflects real DB counts
    analytics = client.get(
        "/api/analytics/overview",
        headers={"Authorization": f"Bearer {admin_token}"},
    ).get_json()
    assert analytics["kpis"]["total_requests"] == 1
    assert analytics["kpis"]["resolved_requests"] == 1
    assert analytics["kpis"]["pending_requests"] == 0


def test_escalation_and_student_appeal_flow(client):
    student_token = _login(client, "aarav@campus.edu", "Student@123")
    admin_token = _login(client, "admin@campus.edu", "Admin@123")

    # Create a request and force its SLA deadline into the past to test escalation
    create_res = client.post(
        "/api/requests",
        headers={"Authorization": f"Bearer {student_token}"},
        json={
            "category": "Outing Permission",
            "title": "Late return permission",
            "description": "Need permission for hackathon finals.",
        },
    )
    req_id = create_res.get_json()["request"]["id"]

    with client.application.app_context():
        rec = db.session.get(CampusRequest, req_id)
        rec.sla_deadline = utcnow() - timedelta(hours=6)
        db.session.commit()

    esc_check = client.post(
        "/api/admin/escalations/check",
        headers={"Authorization": f"Bearer {admin_token}"},
    ).get_json()
    assert esc_check["escalated_count"] == 1

    escalations = client.get(
        "/api/admin/escalations",
        headers={"Authorization": f"Bearer {admin_token}"},
    ).get_json()["escalations"]
    assert len(escalations) == 1
    assert escalations[0]["to_level"] == 1

    # Admin rejects -> Student appeals -> back to Under Review
    rej = client.patch(
        f"/api/admin/requests/{req_id}/status",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"status": "Rejected", "rejection_reason": "Missing mentor letter"},
    )
    assert rej.status_code == 200
    assert rej.get_json()["request"]["status"] == "Rejected"

    appeal = client.post(
        f"/api/requests/{req_id}/appeal",
        headers={"Authorization": f"Bearer {student_token}"},
        json={"reason": "Attached mentor confirmation details in follow-up."},
    )
    assert appeal.status_code == 200
    assert appeal.get_json()["request"]["status"] == "Under Review"
    assert appeal.get_json()["request"]["appeal_count"] == 1

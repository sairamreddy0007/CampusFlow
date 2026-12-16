import pytest
from flask import jsonify
from app import create_app
from app.config import TestConfig
from app.extensions import db
from app.models.user import User
from app.utils.decorators import role_required


@pytest.fixture
def client():
    app = create_app(TestConfig)

    @app.get("/api/test-admin-only")
    @role_required("admin")
    def admin_probe():
        return jsonify({"ok": True}), 200

    with app.app_context():
        db.create_all()
        admin = User(
            full_name="Campus Admin",
            email="admin@campus.edu",
            role="admin",
        )
        admin.set_password("admin123")
        db.session.add(admin)
        db.session.commit()

        yield app.test_client()

        db.session.remove()
        db.drop_all()


def test_student_registration_forces_student_role(client):
    res = client.post(
        "/api/auth/register",
        json={
            "full_name": "Riya Patel",
            "email": "Riya.Patel@Campus.edu",
            "roll_number": "CS2026-019",
            "hostel_block": "Hostel A",
            "password": "password123",
            "role": "admin",  # Attempted privilege escalation must be ignored
        },
    )
    assert res.status_code == 201
    data = res.get_json()
    assert data["user"]["role"] == "student"
    assert data["user"]["email"] == "riya.patel@campus.edu"
    assert "access_token" in data

    # Duplicate email returns 409
    dup = client.post(
        "/api/auth/register",
        json={
            "full_name": "Riya Duplicate",
            "email": "riya.patel@campus.edu",
            "roll_number": "CS2026-020",
            "password": "password123",
        },
    )
    assert dup.status_code == 409


def test_login_me_and_rbac_guard(client):
    # Register student
    reg = client.post(
        "/api/auth/register",
        json={
            "full_name": "Aarav Verma",
            "email": "aarav@campus.edu",
            "roll_number": "ME2026-011",
            "password": "secret123",
        },
    )
    student_token = reg.get_json()["access_token"]

    # Wrong password rejected
    bad_login = client.post(
        "/api/auth/login",
        json={"email": "aarav@campus.edu", "password": "wrongpassword"},
    )
    assert bad_login.status_code == 401

    # /me returns student profile
    me_res = client.get(
        "/api/auth/me",
        headers={"Authorization": f"Bearer {student_token}"},
    )
    assert me_res.status_code == 200
    assert me_res.get_json()["user"]["email"] == "aarav@campus.edu"

    # Student blocked from admin-only route (403)
    forbidden = client.get(
        "/api/test-admin-only",
        headers={"Authorization": f"Bearer {student_token}"},
    )
    assert forbidden.status_code == 403

    # Admin login succeeds and passes RBAC guard
    admin_login = client.post(
        "/api/auth/login",
        json={"email": "admin@campus.edu", "password": "admin123"},
    )
    assert admin_login.status_code == 200
    admin_token = admin_login.get_json()["access_token"]

    allowed = client.get(
        "/api/test-admin-only",
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert allowed.status_code == 200
    assert allowed.get_json() == {"ok": True}

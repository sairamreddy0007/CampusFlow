import io
import tempfile
import pytest
from app import create_app
from app.config import TestConfig
from app.extensions import db
from app.models.user import User


@pytest.fixture
def client():
    with tempfile.TemporaryDirectory() as tmpdir:
        class TempUploadConfig(TestConfig):
            UPLOAD_FOLDER = tmpdir

        app = create_app(TempUploadConfig)
        with app.app_context():
            db.create_all()
            admin = User(full_name="Admin", email="admin@campus.edu", role="admin")
            admin.set_password("admin123")
            db.session.add(admin)
            db.session.commit()

            yield app.test_client()

            db.session.remove()
            db.drop_all()


def _register_and_token(client, email, roll):
    res = client.post(
        "/api/auth/register",
        json={
            "full_name": email.split("@")[0].title(),
            "email": email,
            "roll_number": roll,
            "password": "password123",
        },
    )
    return res.get_json()["access_token"]


def test_create_request_with_attachment_and_ownership_guard(client):
    token_a = _register_and_token(client, "studenta@campus.edu", "CS01")
    token_b = _register_and_token(client, "studentb@campus.edu", "CS02")

    # Reject disallowed file extension
    bad_upload = client.post(
        "/api/requests",
        headers={"Authorization": f"Bearer {token_a}"},
        data={
            "category": "Hostel Maintenance",
            "title": "Malicious script",
            "description": "Testing extension block",
            "attachment": (io.BytesIO(b"echo hi"), "script.exe"),
        },
        content_type="multipart/form-data",
    )
    assert bad_upload.status_code == 400

    # Valid upload succeeds
    create_res = client.post(
        "/api/requests",
        headers={"Authorization": f"Bearer {token_a}"},
        data={
            "category": "Hostel Maintenance",
            "title": "Sparking switchboard in Hostel B",
            "description": "Electrical sparking near room 204 entrance.",
            "location_detail": "Hostel B - Room 204",
            "attachment": (io.BytesIO(b"%PDF-1.4 sample"), "photo.pdf"),
        },
        content_type="multipart/form-data",
    )
    assert create_res.status_code == 201
    req_data = create_res.get_json()["request"]
    assert req_data["tracking_code"].startswith("CF-")
    assert req_data["priority"] == "Critical"
    assert req_data["attachment_name"] == "photo.pdf"
    req_id = req_data["id"]

    # Student B cannot see Student A's request in list or detail or attachment
    list_b = client.get("/api/requests", headers={"Authorization": f"Bearer {token_b}"})
    assert list_b.get_json()["requests"] == []

    detail_b = client.get(
        f"/api/requests/{req_id}",
        headers={"Authorization": f"Bearer {token_b}"},
    )
    assert detail_b.status_code == 403

    dl_b = client.get(
        f"/api/requests/{req_id}/attachment",
        headers={"Authorization": f"Bearer {token_b}"},
    )
    assert dl_b.status_code == 403

    # Student A can download their own attachment
    dl_a = client.get(
        f"/api/requests/{req_id}/attachment",
        headers={"Authorization": f"Bearer {token_a}"},
    )
    assert dl_a.status_code == 200
    assert b"%PDF-1.4" in dl_a.data


def test_admin_multi_filtering(client):
    token_a = _register_and_token(client, "student1@campus.edu", "EC01")

    client.post(
        "/api/requests",
        headers={"Authorization": f"Bearer {token_a}"},
        json={
            "category": "Outing Permission",
            "title": "Weekend home visit",
            "description": "Visiting family this Saturday.",
        },
    )
    client.post(
        "/api/requests",
        headers={"Authorization": f"Bearer {token_a}"},
        json={
            "category": "Hostel Maintenance",
            "title": "No water in washroom",
            "description": "Water tank valve seems stuck since morning.",
        },
    )

    admin_login = client.post(
        "/api/auth/login",
        json={"email": "admin@campus.edu", "password": "admin123"},
    )
    admin_token = admin_login.get_json()["access_token"]

    filtered = client.get(
        "/api/admin/requests?category=Hostel%20Maintenance&priority=High",
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert filtered.status_code == 200
    items = filtered.get_json()["requests"]
    assert len(items) == 1
    assert items[0]["title"] == "No water in washroom"

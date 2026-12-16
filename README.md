# CampusFlow — Smart Campus Request & Administration Platform

CampusFlow digitizes campus administrative workflows (Hostel Maintenance, Leave & Outing Permissions, Department Requests, Club Activities, and General Complaints) into one accountable, SaaS-style platform with transparent rule-based priority detection, SLA escalation, status timelines, and live MySQL analytics.

## Tech Stack

- **Frontend:** React 19 (Vite), Tailwind CSS, React Router, Axios, Lucide React, Recharts
- **Backend:** Python Flask (App Factory + Blueprints), SQLAlchemy ORM, Flask-JWT-Extended, Flask-CORS, Werkzeug
- **Database:** MySQL 8.0

## Project Structure

```text
CampusFlow/
├── backend/
│   ├── app/
│   │   ├── config.py
│   │   ├── extensions.py
│   │   ├── models/           # Department, User, RequestCategory, CampusRequest, RequestAssignment, Audit logs
│   │   ├── routes/           # auth, requests, admin, staff, analytics, notifications
│   │   ├── services/         # priority_engine, escalation_service, notification_service, catalog_bootstrap
│   │   └── utils/            # decorators (@role_required), file_handler
│   ├── tests/                # Pytest suite (auth, requests, ownership, workflow, escalation, analytics)
│   ├── schema.sql
│   ├── seed.py
│   ├── run.py
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── api/              # Axios client + domain API modules
    │   ├── components/       # SaaS layout, StatusTimeline, RequestTable, FilterBar, CommentThread
    │   ├── context/          # AuthContext
    │   └── pages/            # Login, Register, Student, Admin, Staff, RequestDetail
    └── .env.example
```

## Quick Start (Local Development)

### 1. Initialize MySQL Database
```powershell
mysql -u root -p < backend\schema.sql
```

### 2. Configure & Run Backend
```powershell
cd backend
Copy-Item .env.example .env
# Edit .env with your MYSQL_PASSWORD and strong SECRET_KEY / JWT_SECRET_KEY
.\.venv\Scripts\python.exe seed.py
.\.venv\Scripts\python.exe run.py
```
Backend runs at `http://127.0.0.1:5000` (health check: `GET /api/health`).

### 3. Configure & Run Frontend
```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`.

## Seeded Demo Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| Student | `aarav@campus.edu` | `Student@123` |
| Admin | `admin@campus.edu` | `Admin@123` |
| Hostel Staff | `ramesh.hostel@campus.edu` | `Staff@123` |

## Running Automated Tests

```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

## Deploying to Vercel (Frontend) + Cloud Backend

1. **Deploy the Flask Backend + MySQL** (e.g., Railway or Render + Aiven/Railway MySQL):
   - Set Root Directory to `backend/`
   - Install with `pip install -r requirements-prod.txt`
   - Start command: `gunicorn wsgi:app`
   - Set environment variables: `SECRET_KEY`, `JWT_SECRET_KEY`, `DATABASE_URL` (your managed MySQL URL), and `CORS_ORIGINS=https://your-app.vercel.app`
   - Run `python seed.py` once in the backend shell to populate demo data.
2. **Deploy the React Website on Vercel**:
   - Push the `CampusFlow` repo to GitHub (or run `npx vercel` inside `frontend/`).
   - Set Vercel **Root Directory** to `frontend`.
   - Framework Preset: **Vite** (`npm run build`, output `dist`).
   - Add Vercel Environment Variable: `VITE_API_BASE_URL=https://your-backend-url/api`.
   - `frontend/vercel.json` is already included so client-side React Router URLs never 404 on page refresh.


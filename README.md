# TransitOps: Smart Transport Operations Platform

TransitOps is a fleet and transport operations platform built during an 8-hour hackathon. It brings vehicles, drivers, trips, maintenance, fuel/expense tracking and analytics into one dashboard, with role-based access for each team.

## Features

- **Authentication**: email/password login with JWT (access + refresh tokens)
- **Role-based access control** for four roles:
  | Role | Access |
  |---|---|
  | Fleet Manager | Vehicle registry, maintenance logs |
  | Dispatcher | Dashboard, trip management (view fleet) |
  | Safety Officer | Drivers and safety profiles (view trips) |
  | Financial Analyst | Fuel & expenses, analytics (view fleet) |
- **Vehicle registry**: capacity, odometer, acquisition cost, status (Available / On Trip / In Shop / Retired), region
- **Driver management** and **trip dispatching**
- **Maintenance logs** that move vehicles in and out of service
- **Fuel & expense tracking** with operational-cost reporting
- **Analytics dashboard** with CSV export

## Tech stack

| Layer | Technology |
|---|---|
| Backend | Django, Django REST Framework, SimpleJWT, django-cors-headers |
| Database | PostgreSQL |
| Frontend | React 19, Vite, Tailwind CSS, React Router, Axios |

## Project structure

```
backend/     Django project (apps: accounts, fleet, drivers, trips, maintenance, finance)
frontend/    React + Vite single-page app
docs/        Requirements, database schema, implementation plan, wireframes
```

## Getting started

### Prerequisites
- Python 3.10+
- Node.js 18+
- PostgreSQL

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt

cp .env.example .env           # then fill in your DB credentials and a new SECRET_KEY
python manage.py migrate
python manage.py seed_auth     # creates roles and one demo user per role
python manage.py seed_demo     # optional: sample vehicles, drivers, trips, logs
python manage.py runserver
```

The API runs at `http://127.0.0.1:8000/api/` (health check: `/api/health/`).

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The app runs at `http://localhost:5173`.

## API overview

| Endpoint | Purpose |
|---|---|
| `POST /api/auth/login/` | Obtain JWT tokens |
| `POST /api/auth/refresh/` | Refresh access token |
| `GET /api/auth/me/` | Current user |
| `GET /api/auth/rbac/` | Role permission matrix |
| `GET /api/dashboard/` | Dashboard KPIs |
| `GET /api/analytics/` | Analytics data |
| `GET /api/analytics/export/csv/` | Analytics CSV export |
| `GET /api/finance/operational-cost/` | Operational cost report |
| `/api/...` | REST resources for vehicles, drivers, trips, maintenance, fuel and expenses |

## Documentation

- [Requirements](docs/REQUIREMENTS.md)
- [Database schema](docs/DATABASE_SCHEMA.md)
- [Implementation plan](docs/IMPLEMENTATION_PLAN.md)

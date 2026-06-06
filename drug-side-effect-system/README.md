# MedAlert

Full-stack web application for drug side-effect analysis, report generation, user profile management and authenticated access.

## Technology Stack

- Backend: Flask, SQLAlchemy, JWT, SQLite
- Frontend: React, Vite, React Router
- Reporting: PDF generation
- Containerization: Docker & Docker Compose
- CI: GitHub Actions

## Quick Start

### Backend

```bash
cd backend
python -m venv venv
pip install -r requirements.txt
python init_db.py
python app.py
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Environment

Copy `.env.example` to `.env` and configure values.

## API

Health endpoint:

```text
GET /api/health
```

Additional API documentation is available in `docs/openapi.yaml`.

## Testing

```bash
pytest
```

## Containers

```bash
docker-compose up --build
```

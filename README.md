# Salon Hub

One folder, two apps:

- `backend/`  Django REST API (SQLite locally, Postgres in production)
- `frontend/` React + Vite site (English and Swahili)

## Run locally (Windows PowerShell)
    .\dev.ps1                      # opens two windows: API on :8000, site on :5173

First time only, in `backend/`:
    .\.venv\Scripts\python manage.py createsuperuser

Admin: http://127.0.0.1:8000/admin/  (approve salons, products and nominees there)
Site:  http://localhost:5173

## Deploy
- Backend: Railway or Render, root directory `backend`, start command
  `gunicorn config.wsgi`, build step `python manage.py migrate && python manage.py collectstatic --noinput`.
  Set SECRET_KEY, DEBUG=0, ALLOWED_HOSTS, DATABASE_URL, CORS_ORIGINS (your Vercel URL).
- Frontend: Vercel, root directory `frontend`, env var VITE_API_URL = your API URL.
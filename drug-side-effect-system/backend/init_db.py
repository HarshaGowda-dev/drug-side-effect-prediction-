"""Initialize the SQLite database (creates tables).

Run once before starting the server:
    python init_db.py
"""
from app import app
from extensions import db


if __name__ == "__main__":
    with app.app_context():
        db.create_all()
        print("Database initialized at backend/app.db")

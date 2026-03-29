"""
Database setup and connection for the Library Borrowing System.
"""
import sqlite3
from contextlib import contextmanager
from flask import g

DATABASE = None


def get_db_path(app):
    return app.config.get("DATABASE", "library.db")


def init_db(app):
    """Create tables if they don't exist."""
    global DATABASE
    DATABASE = get_db_path(app)

    with app.app_context():
        with get_connection() as conn:
            conn.executescript("""
                CREATE TABLE IF NOT EXISTS books (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    title TEXT NOT NULL,
                    author TEXT NOT NULL,
                    isbn TEXT UNIQUE,
                    copies_total INTEGER NOT NULL DEFAULT 1,
                    copies_available INTEGER NOT NULL DEFAULT 1,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );

                CREATE TABLE IF NOT EXISTS members (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL,
                    email TEXT UNIQUE NOT NULL,
                    phone TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );

                CREATE TABLE IF NOT EXISTS borrowings (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    book_id INTEGER NOT NULL,
                    member_id INTEGER NOT NULL,
                    borrowed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    due_at TIMESTAMP NOT NULL,
                    returned_at TIMESTAMP,
                    FOREIGN KEY (book_id) REFERENCES books(id),
                    FOREIGN KEY (member_id) REFERENCES members(id)
                );

                CREATE INDEX IF NOT EXISTS idx_borrowings_book ON borrowings(book_id);
                CREATE INDEX IF NOT EXISTS idx_borrowings_member ON borrowings(member_id);
                CREATE INDEX IF NOT EXISTS idx_borrowings_returned ON borrowings(returned_at);
            """)


@contextmanager
def get_connection():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def query_one(sql, params=()):
    with get_connection() as conn:
        cur = conn.execute(sql, params)
        row = cur.fetchone()
        return dict(row) if row else None


def query_all(sql, params=()):
    with get_connection() as conn:
        cur = conn.execute(sql, params)
        return [dict(r) for r in cur.fetchall()]


def execute(sql, params=()):
    with get_connection() as conn:
        cur = conn.execute(sql, params)
        return cur.lastrowid

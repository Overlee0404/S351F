"""
API routes for the Library Borrowing System.
"""
from datetime import datetime, timedelta
from flask import Blueprint, request, jsonify
from backend import database as db

api = Blueprint("api", __name__, url_prefix="/api")


def register_routes(app):
    app.register_blueprint(api)


# ---------- Books ----------
@api.route("/books", methods=["GET"])
def list_books():
    search = request.args.get("q", "").strip()
    if search:
        rows = db.query_all(
            """SELECT * FROM books
               WHERE title LIKE ? OR author LIKE ? OR isbn LIKE ?
               ORDER BY title""",
            (f"%{search}%", f"%{search}%", f"%{search}%"),
        )
    else:
        rows = db.query_all("SELECT * FROM books ORDER BY title")
    return jsonify(rows)


@api.route("/books", methods=["POST"])
def add_book():
    data = request.get_json()
    if not data or not data.get("title") or not data.get("author"):
        return jsonify({"error": "title and author are required"}), 400
    title = data["title"].strip()
    author = data["author"].strip()
    isbn = (data.get("isbn") or "").strip() or None
    copies = max(1, int(data.get("copies_total", 1)))
    book_id = db.execute(
        "INSERT INTO books (title, author, isbn, copies_total, copies_available) VALUES (?, ?, ?, ?, ?)",
        (title, author, isbn, copies, copies),
    )
    return jsonify({"id": book_id, "message": "Book added"}), 201


@api.route("/books/<int:book_id>", methods=["GET"])
def get_book(book_id):
    book = db.query_one("SELECT * FROM books WHERE id = ?", (book_id,))
    if not book:
        return jsonify({"error": "Book not found"}), 404
    return jsonify(book)


@api.route("/books/<int:book_id>", methods=["PUT"])
def update_book(book_id):
    book = db.query_one("SELECT * FROM books WHERE id = ?", (book_id,))
    if not book:
        return jsonify({"error": "Book not found"}), 404
    data = request.get_json()
    title = (data.get("title") or book["title"]).strip()
    author = (data.get("author") or book["author"]).strip()
    isbn = (data.get("isbn") or book["isbn"] or "").strip() or None
    copies_total = int(data.get("copies_total", book["copies_total"]))
    copies_available = book["copies_available"]
    diff = copies_total - book["copies_total"]
    if diff > 0:
        copies_available += diff
    copies_total = max(copies_available, copies_total)
    db.execute(
        "UPDATE books SET title=?, author=?, isbn=?, copies_total=?, copies_available=? WHERE id=?",
        (title, author, isbn, copies_total, copies_available, book_id),
    )
    return jsonify({"message": "Book updated"})


@api.route("/books/<int:book_id>", methods=["DELETE"])
def delete_book(book_id):
    book = db.query_one("SELECT * FROM books WHERE id = ?", (book_id,))
    if not book:
        return jsonify({"error": "Book not found"}), 404
    if book["copies_available"] < book["copies_total"]:
        return jsonify({"error": "Cannot delete: book has active borrowings"}), 400
    db.execute("DELETE FROM books WHERE id = ?", (book_id,))
    return jsonify({"message": "Book deleted"})


# ---------- Members ----------
@api.route("/members", methods=["GET"])
def list_members():
    search = request.args.get("q", "").strip()
    if search:
        rows = db.query_all(
            "SELECT * FROM members WHERE name LIKE ? OR email LIKE ? ORDER BY name",
            (f"%{search}%", f"%{search}%"),
        )
    else:
        rows = db.query_all("SELECT * FROM members ORDER BY name")
    return jsonify(rows)


@api.route("/members", methods=["POST"])
def add_member():
    data = request.get_json()
    if not data or not data.get("name") or not data.get("email"):
        return jsonify({"error": "name and email are required"}), 400
    name = data["name"].strip()
    email = data["email"].strip()
    phone = (data.get("phone") or "").strip() or None
    try:
        member_id = db.execute(
            "INSERT INTO members (name, email, phone) VALUES (?, ?, ?)",
            (name, email, phone),
        )
        return jsonify({"id": member_id, "message": "Member added"}), 201
    except Exception as e:
        if "UNIQUE" in str(e):
            return jsonify({"error": "Email already registered"}), 400
        raise


@api.route("/members/<int:member_id>", methods=["GET"])
def get_member(member_id):
    member = db.query_one("SELECT * FROM members WHERE id = ?", (member_id,))
    if not member:
        return jsonify({"error": "Member not found"}), 404
    return jsonify(member)


@api.route("/members/<int:member_id>", methods=["PUT"])
def update_member(member_id):
    member = db.query_one("SELECT * FROM members WHERE id = ?", (member_id,))
    if not member:
        return jsonify({"error": "Member not found"}), 404
    data = request.get_json()
    name = (data.get("name") or member["name"]).strip()
    email = (data.get("email") or member["email"]).strip()
    phone = (data.get("phone") or member["phone"] or "").strip() or None
    db.execute(
        "UPDATE members SET name=?, email=?, phone=? WHERE id=?",
        (name, email, phone, member_id),
    )
    return jsonify({"message": "Member updated"})


@api.route("/members/<int:member_id>", methods=["DELETE"])
def delete_member(member_id):
    member = db.query_one("SELECT * FROM members WHERE id = ?", (member_id,))
    if not member:
        return jsonify({"error": "Member not found"}), 404
    active = db.query_one(
        "SELECT 1 FROM borrowings WHERE member_id = ? AND returned_at IS NULL",
        (member_id,),
    )
    if active:
        return jsonify({"error": "Cannot delete: member has active borrowings"}), 400
    db.execute("DELETE FROM members WHERE id = ?", (member_id,))
    return jsonify({"message": "Member deleted"})


# ---------- Borrow / Return ----------
@api.route("/borrow", methods=["POST"])
def borrow_book():
    data = request.get_json()
    book_id = data.get("book_id")
    member_id = data.get("member_id")
    days = int(data.get("days", 14))
    if not book_id or not member_id:
        return jsonify({"error": "book_id and member_id are required"}), 400

    book = db.query_one("SELECT * FROM books WHERE id = ?", (book_id,))
    if not book:
        return jsonify({"error": "Book not found"}), 404
    if book["copies_available"] < 1:
        return jsonify({"error": "No copies available"}), 400

    member = db.query_one("SELECT * FROM members WHERE id = ?", (member_id,))
    if not member:
        return jsonify({"error": "Member not found"}), 404

    due = (datetime.utcnow() + timedelta(days=days)).strftime("%Y-%m-%d %H:%M:%S")
    db.execute(
        "INSERT INTO borrowings (book_id, member_id, due_at) VALUES (?, ?, ?)",
        (book_id, member_id, due),
    )
    db.execute(
        "UPDATE books SET copies_available = copies_available - 1 WHERE id = ?",
        (book_id,),
    )
    return jsonify({"message": "Book borrowed", "due_at": due}), 201


@api.route("/return", methods=["POST"])
def return_book():
    data = request.get_json()
    borrowing_id = data.get("borrowing_id")
    if not borrowing_id:
        return jsonify({"error": "borrowing_id is required"}), 400

    row = db.query_one("SELECT * FROM borrowings WHERE id = ? AND returned_at IS NULL", (borrowing_id,))
    if not row:
        return jsonify({"error": "Borrowing not found or already returned"}), 404

    now = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
    db.execute("UPDATE borrowings SET returned_at = ? WHERE id = ?", (now, borrowing_id))
    db.execute(
        "UPDATE books SET copies_available = copies_available + 1 WHERE id = ?",
        (row["book_id"],),
    )
    return jsonify({"message": "Book returned"})


@api.route("/borrowings", methods=["GET"])
def list_borrowings():
    status = request.args.get("status", "active")  # active | all | overdue
    rows = db.query_all(
        """SELECT b.id, b.book_id, b.member_id, b.borrowed_at, b.due_at, b.returned_at,
                  bk.title AS book_title, bk.author AS book_author,
                  m.name AS member_name, m.email AS member_email
           FROM borrowings b
           JOIN books bk ON b.book_id = bk.id
           JOIN members m ON b.member_id = m.id
           ORDER BY b.borrowed_at DESC"""
    )
    now_str = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
    for r in rows:
        r["is_overdue"] = (
            r["returned_at"] is None
            and r["due_at"]
            and r["due_at"] < now_str
        )
    if status == "active":
        rows = [r for r in rows if r["returned_at"] is None]
    elif status == "overdue":
        rows = [r for r in rows if r.get("is_overdue")]
    return jsonify(rows)


@api.route("/borrowings/member/<int:member_id>", methods=["GET"])
def member_borrowings(member_id):
    rows = db.query_all(
        """SELECT b.id, b.book_id, b.borrowed_at, b.due_at, b.returned_at,
                  bk.title AS book_title, bk.author AS book_author
           FROM borrowings b
           JOIN books bk ON b.book_id = bk.id
           WHERE b.member_id = ?
           ORDER BY b.borrowed_at DESC""",
        (member_id,),
    )
    return jsonify(rows)


# ---------- Dashboard stats ----------
@api.route("/stats", methods=["GET"])
def stats():
    total_books = db.query_one("SELECT COUNT(*) AS c FROM books")["c"]
    total_copies = db.query_one("SELECT COALESCE(SUM(copies_total), 0) AS c FROM books")["c"]
    available = db.query_one("SELECT COALESCE(SUM(copies_available), 0) AS c FROM books")["c"]
    total_members = db.query_one("SELECT COUNT(*) AS c FROM members")["c"]
    active_borrowings = db.query_one(
        "SELECT COUNT(*) AS c FROM borrowings WHERE returned_at IS NULL"
    )["c"]
    overdue = db.query_one(
        "SELECT COUNT(*) AS c FROM borrowings WHERE returned_at IS NULL AND due_at < datetime('now')"
    )["c"]
    return jsonify({
        "total_books": total_books,
        "total_copies": total_copies,
        "copies_available": available,
        "total_members": total_members,
        "active_borrowings": active_borrowings,
        "overdue_count": overdue,
    })

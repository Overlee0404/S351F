# Library Borrowing System

- **Backend:** Python 3, Flask, SQLite
- **Frontend:** HTML, CSS, JavaScript

## Setup and Run

1. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Run the application:**
   ```bash
   python app.py
   ```

4. Open **http://127.0.0.1:5000** in your browser.

The first run creates a SQLite database file `library.db` in the project root.

## Project Structure

```
s351f-project/
├── app.py              # app entry point
├── requirements.txt
├── README.md
├── backend/
│   ├── database.py     # DB init and queries
│   └── routes.py       # REST API
└── frontend/
    ├── index.html
    ├── styles.css
    └── app.js
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/stats` | Dashboard statistics |
| GET | `/api/books?q=` | List/search books |
| POST | `/api/books` | Add book |
| GET/PUT/DELETE | `/api/books/<id>` | Get, update, delete book |
| GET | `/api/members?q=` | List/search members |
| POST | `/api/members` | Add member |
| GET/PUT/DELETE | `/api/members/<id>` | Get, update, delete member |
| POST | `/api/borrow` | Borrow book (body: book_id, member_id, days) |
| POST | `/api/return` | Return book (body: borrowing_id) |
| GET | `/api/borrowings?status=active\|overdue\|all` | List borrowings |

## Usage Tips

1. Add a few books and members from the Books and Members pages.
2. Use Borrow to check out a book.
3. View Borrowings to see active/overdue items and click Return when a book is brought back.

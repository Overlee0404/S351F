"""
Library Borrowing System - Main Flask Application
"""
import os
from flask import Flask, send_from_directory
from backend.database import init_db
from backend.routes import register_routes

app = Flask(__name__, static_folder="frontend", static_url_path="")
app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "dev-secret-key")
app.config["DATABASE"] = os.path.join(os.path.dirname(__file__), "library.db")

init_db(app)
register_routes(app)


@app.route("/")
def index():
    return send_from_directory("frontend", "index.html")


@app.route("/styles.css")
def static_css():
    return send_from_directory("frontend", "styles.css")


@app.route("/app.js")
def static_js():
    return send_from_directory("frontend", "app.js")


if __name__ == "__main__":
    app.run(debug=True, port=5000)

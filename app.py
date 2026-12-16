import json
import os
import re
from datetime import datetime, timezone

from flask import Flask, jsonify, render_template, request

app = Flask(__name__, static_folder="static", static_url_path="/static")
app.config["SEND_FILE_MAX_AGE_DEFAULT"] = 0

EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/contact", methods=["POST"])
def contact():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip()
    subject = (data.get("subject") or "Portfolio Inquiry").strip()
    message = (data.get("message") or "").strip()

    if len(name) < 2:
        return jsonify({"ok": False, "error": "Please enter your name (at least 2 characters)."}), 400
    if not EMAIL_REGEX.match(email):
        return jsonify({"ok": False, "error": "Please enter a valid email address."}), 400
    if len(message) < 10:
        return jsonify({"ok": False, "error": "Please enter a message (at least 10 characters)."}), 400

    entry = {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "name": name[:120],
        "email": email[:160],
        "subject": subject[:160],
        "message": message[:3000],
    }

    try:
        os.makedirs(app.instance_path, exist_ok=True)
        log_path = os.path.join(app.instance_path, "inquiries.jsonl")
        with open(log_path, "a", encoding="utf-8") as f:
            f.write(json.dumps(entry, ensure_ascii=False) + "\n")
    except OSError:
        # Still acknowledge receipt if filesystem is read-only (e.g. serverless deploy)
        pass

    return jsonify({
        "ok": True,
        "message": f"Thank you, {name}! Your message has been received. I'll get back to you soon."
    })


if __name__ == "__main__":
    debug_mode = os.environ.get("FLASK_DEBUG", "1") == "1"
    port = int(os.environ.get("PORT", 5000))
    app.run(debug=debug_mode, host="127.0.0.1", port=port)

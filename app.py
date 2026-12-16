import json
import os
import re
import smtplib
from datetime import datetime, timezone
from email.message import EmailMessage

from flask import Flask, jsonify, render_template, request

app = Flask(__name__, static_folder="static", static_url_path="/static")
app.config["SEND_FILE_MAX_AGE_DEFAULT"] = 0

EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
DEFAULT_RECIPIENT_EMAIL = "abdurehmanm379@gmail.com"


def send_contact_email(entry: dict) -> bool:
    """Send contact form submission via SMTP when credentials are configured."""
    smtp_user = os.environ.get("SMTP_USER", "").strip()
    smtp_pass = os.environ.get("SMTP_PASS", "").strip()
    if not smtp_user or not smtp_pass:
        return False

    smtp_host = os.environ.get("SMTP_HOST", "smtp.gmail.com").strip()
    smtp_port = int(os.environ.get("SMTP_PORT", "587"))
    recipient = os.environ.get("CONTACT_TO_EMAIL", DEFAULT_RECIPIENT_EMAIL).strip()

    msg = EmailMessage()
    msg["Subject"] = f"[Portfolio Contact] {entry['subject']}"
    msg["From"] = smtp_user
    msg["To"] = recipient
    msg["Reply-To"] = entry["email"]
    msg.set_content(
        f"New message from your portfolio contact form:\n\n"
        f"Name: {entry['name']}\n"
        f"Email: {entry['email']}\n"
        f"Subject: {entry['subject']}\n"
        f"Sent At (UTC): {entry['timestamp']}\n\n"
        f"Message:\n{entry['message']}\n"
    )

    with smtplib.SMTP(smtp_host, smtp_port, timeout=10) as server:
        server.starttls()
        server.login(smtp_user, smtp_pass)
        server.send_message(msg)
    return True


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

    email_sent = False
    try:
        email_sent = send_contact_email(entry)
    except Exception:
        email_sent = False

    return jsonify({
        "ok": True,
        "email_sent": email_sent,
        "recipient": DEFAULT_RECIPIENT_EMAIL,
        "message": f"Thank you, {name}! Your message has been received. I'll get back to you soon."
    })


if __name__ == "__main__":
    debug_mode = os.environ.get("FLASK_DEBUG", "1") == "1"
    port = int(os.environ.get("PORT", 5000))
    app.run(debug=debug_mode, host="127.0.0.1", port=port)

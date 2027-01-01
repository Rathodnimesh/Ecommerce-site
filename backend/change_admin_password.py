import argparse
import getpass
import os
import sys

from auth import hash_password
from database import DATABASE_URL, Base, SessionLocal, engine
from models import User


def main() -> int:
    """Update (or create) the Admin account password from the terminal."""
    parser = argparse.ArgumentParser(description="Change ShopKart Admin password.")
    parser.add_argument(
        "--email",
        default=os.environ.get("ADMIN_EMAIL", "admin@shopkart.com"),
        help="Admin email address (default: admin@shopkart.com)",
    )
    parser.add_argument(
        "--password",
        default="",
        help="New Admin password (minimum 6 characters). Prompts securely if omitted.",
    )
    args = parser.parse_args()

    email = args.email.strip().lower()
    new_password = args.password
    if not new_password:
        new_password = getpass.getpass(f"Enter new password for {email}: ")
        confirm = getpass.getpass("Confirm new password: ")
        if new_password != confirm:
            print("Error: Passwords do not match.", file=sys.stderr)
            return 1

    if len(new_password) < 6:
        print("Error: Password must be at least 6 characters long.", file=sys.stderr)
        return 1

    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        admin_user = db.query(User).filter(User.email == email).first()
        if admin_user:
            admin_user.password_hash = hash_password(new_password)
            admin_user.role = "admin"
            action = "updated"
        else:
            admin_user = User(
                full_name="ShopKart Admin",
                email=email,
                password_hash=hash_password(new_password),
                phone_number="9999999999",
                role="admin",
            )
            db.add(admin_user)
            action = "created"

        db.commit()
        db_mode = (
            "PostgreSQL (Live/Permanent)"
            if not DATABASE_URL.startswith("sqlite")
            else "SQLite (Local)"
        )
        print(f"Success! Admin password {action} for {email} in {db_mode}.")
        return 0
    finally:
        db.close()


if __name__ == "__main__":
    raise SystemExit(main())

import os
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import declarative_base, sessionmaker

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DEFAULT_SQLITE_URL = f"sqlite:///{os.path.join(BASE_DIR, 'shopkart.db')}"

DATABASE_URL = os.environ.get("DATABASE_URL", DEFAULT_SQLITE_URL)
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

connect_args = (
    {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
)

engine = create_engine(DATABASE_URL, connect_args=connect_args)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def ensure_schema_columns() -> None:
    """Safely add newly introduced columns if an existing database already exists."""
    inspector = inspect(engine)
    table_names = set(inspector.get_table_names())

    alter_statements = []
    if "users" in table_names:
        user_cols = {col["name"] for col in inspector.get_columns("users")}
        if "role" not in user_cols:
            alter_statements.append(
                "ALTER TABLE users ADD COLUMN role VARCHAR(20) NOT NULL DEFAULT 'buyer'"
            )
        if "login_count" not in user_cols:
            alter_statements.append(
                "ALTER TABLE users ADD COLUMN login_count INTEGER NOT NULL DEFAULT 0"
            )
        if "last_login_at" not in user_cols:
            alter_statements.append(
                "ALTER TABLE users ADD COLUMN last_login_at DATETIME"
            )

    if "products" in table_names:
        prod_cols = {col["name"] for col in inspector.get_columns("products")}
        if "original_price" not in prod_cols:
            alter_statements.append(
                "ALTER TABLE products ADD COLUMN original_price FLOAT"
            )
        if "discount_percent" not in prod_cols:
            alter_statements.append(
                "ALTER TABLE products ADD COLUMN discount_percent INTEGER NOT NULL DEFAULT 10"
            )
        if "gallery_images" not in prod_cols:
            alter_statements.append(
                "ALTER TABLE products ADD COLUMN gallery_images TEXT NOT NULL DEFAULT '[]'"
            )

    if "orders" in table_names:
        order_cols = {col["name"] for col in inspector.get_columns("orders")}
        if "delivery_type" not in order_cols:
            alter_statements.append(
                "ALTER TABLE orders ADD COLUMN delivery_type VARCHAR(40) NOT NULL DEFAULT 'Fast Delivery'"
            )
        if "delivery_charge" not in order_cols:
            alter_statements.append(
                "ALTER TABLE orders ADD COLUMN delivery_charge FLOAT NOT NULL DEFAULT 199.0"
            )
        if "discount_amount" not in order_cols:
            alter_statements.append(
                "ALTER TABLE orders ADD COLUMN discount_amount FLOAT NOT NULL DEFAULT 0.0"
            )

    if alter_statements:
        with engine.begin() as conn:
            for stmt in alter_statements:
                conn.execute(text(stmt))


def get_db():
    """Yield a SQLAlchemy database session and close it after the request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

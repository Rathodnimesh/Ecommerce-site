import importlib.util
import os
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import declarative_base, sessionmaker

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(BASE_DIR)


def _load_local_env_files() -> None:
    """Load .env / .env.local variables without overriding real environment variables."""
    candidates = [
        os.path.join(BASE_DIR, ".env.local"),
        os.path.join(BASE_DIR, ".env"),
        os.path.join(ROOT_DIR, ".env.local"),
        os.path.join(ROOT_DIR, ".env"),
    ]
    for path in candidates:
        if not os.path.isfile(path):
            continue
        with open(path, "r", encoding="utf-8") as env_file:
            for raw_line in env_file:
                line = raw_line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                key, value = line.split("=", 1)
                key = key.strip()
                if key.startswith("export "):
                    key = key[7:].strip()
                value = value.strip().strip('"').strip("'")
                if key:
                    os.environ.setdefault(key, value)


_load_local_env_files()

DEFAULT_SQLITE_URL = f"sqlite:///{os.path.join(BASE_DIR, 'shopkart.db')}"

def _normalize_database_url(raw_url: str) -> str:
    """Normalize PostgreSQL URL schemes and select an installed psycopg driver."""
    url = raw_url.strip()
    if url.startswith("postgres://"):
        url = url.replace("postgres://", "postgresql://", 1)
    if url.startswith("postgresql://"):
        if importlib.util.find_spec("psycopg") is not None:
            return url.replace("postgresql://", "postgresql+psycopg://", 1)
        if importlib.util.find_spec("psycopg2") is not None:
            return url.replace("postgresql://", "postgresql+psycopg2://", 1)
    elif (
        url.startswith("postgresql+psycopg://")
        and importlib.util.find_spec("psycopg") is None
        and importlib.util.find_spec("psycopg2") is not None
    ):
        return url.replace("postgresql+psycopg://", "postgresql+psycopg2://", 1)
    elif (
        url.startswith("postgresql+psycopg2://")
        and importlib.util.find_spec("psycopg2") is None
        and importlib.util.find_spec("psycopg") is not None
    ):
        return url.replace("postgresql+psycopg2://", "postgresql+psycopg://", 1)
    return url


DATABASE_URL = _normalize_database_url(
    (os.environ.get("DATABASE_URL") or "").strip() or DEFAULT_SQLITE_URL
)

connect_args = (
    {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
)

engine = create_engine(
    DATABASE_URL,
    connect_args=connect_args,
    pool_pre_ping=True,
    pool_recycle=300,
)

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
                "ALTER TABLE users ADD COLUMN last_login_at TIMESTAMP"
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
        if "is_custom" not in prod_cols:
            alter_statements.append(
                "ALTER TABLE products ADD COLUMN is_custom INTEGER NOT NULL DEFAULT 0"
            )
        if DATABASE_URL.startswith("postgresql"):
            alter_statements.append(
                "ALTER TABLE products ALTER COLUMN image_url TYPE TEXT"
            )

    if "order_items" in table_names and DATABASE_URL.startswith("postgresql"):
        alter_statements.append(
            "ALTER TABLE order_items ALTER COLUMN product_image_url TYPE TEXT"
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
        if "new_year_discount" not in order_cols:
            alter_statements.append(
                "ALTER TABLE orders ADD COLUMN new_year_discount FLOAT NOT NULL DEFAULT 0.0"
            )
        if "exchange_discount" not in order_cols:
            alter_statements.append(
                "ALTER TABLE orders ADD COLUMN exchange_discount FLOAT NOT NULL DEFAULT 0.0"
            )
        if "exchange_offer_label" not in order_cols:
            alter_statements.append(
                "ALTER TABLE orders ADD COLUMN exchange_offer_label VARCHAR(140) NOT NULL DEFAULT ''"
            )
        if "tracking_note" not in order_cols:
            alter_statements.append(
                "ALTER TABLE orders ADD COLUMN tracking_note VARCHAR(255) NOT NULL DEFAULT 'Order placed and scheduled for packing.'"
            )
        if "updated_at" not in order_cols:
            alter_statements.append(
                "ALTER TABLE orders ADD COLUMN updated_at TIMESTAMP"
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

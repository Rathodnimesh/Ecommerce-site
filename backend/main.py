import json
import os
import re
from contextlib import asynccontextmanager
from datetime import datetime
from typing import Any, Dict, List, Optional

from fastapi import Body, Depends, FastAPI, HTTPException, Query, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import func, or_
from sqlalchemy.orm import Session, joinedload, selectinload

from auth import (
    create_access_token,
    get_admin_user,
    get_current_user,
    hash_password,
    verify_password,
)
from database import (
    DATABASE_URL,
    Base,
    SessionLocal,
    engine,
    ensure_schema_columns,
    get_db,
)
from models import (
    CartItem,
    Category,
    LoginLog,
    Order,
    OrderItem,
    Product,
    ProductReview,
    User,
    WishlistItem,
    utc_now,
)
from schemas import (
    AdminCartItemSummary,
    AdminCategoryCreate,
    AdminOverviewOut,
    AdminPasswordChange,
    AdminProductCreate,
    AdminProductUpdate,
    AdminResetUserPassword,
    AdminUserDetailOut,
    AuthResponse,
    CartItemAdd,
    CartItemOut,
    CartItemUpdate,
    CartResponse,
    CartSyncRequest,
    LoginLogOut,
    OrderCreate,
    OrderOut,
    OrderStatusUpdate,
    ProductOut,
    ProductReviewFeedOut,
    ProductReviewSummaryOut,
    ReviewCreate,
    ReviewOut,
    UserChangePassword,
    UserForgotPasswordReset,
    UserLogin,
    UserOut,
    UserRegister,
    WishlistItemOut,
    WishlistToggleResponse,
)
from seed import (
    CATEGORIES,
    STATIC_DIR,
    default_image_for_category,
    seed_admin,
    seed_categories,
    seed_products,
    seed_reviews,
    sync_static_images,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Sync static product images, create database tables, and seed products/admin on startup."""
    sync_static_images()
    Base.metadata.create_all(bind=engine)
    ensure_schema_columns()
    db = SessionLocal()
    try:
        seed_categories(db)
        seed_products(db)
        seed_admin(db)
        seed_reviews(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="ShopKart Online Shopping API",
    description="Beginner-friendly e-commerce backend with FastAPI & SQLite",
    version="1.0.0",
    lifespan=lifespan,
)

# Ensure static/images directory is populated and mounted at /static
sync_static_images()
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

# Enable CORS for local development, Vercel deployments, and optional FRONTEND_URL
frontend_urls = [
    url.strip().rstrip("/")
    for url in os.environ.get("FRONTEND_URL", "").split(",")
    if url.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=frontend_urls,
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$|^https://[a-zA-Z0-9-]+\.(vercel\.app|onrender\.com)$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def build_cart_response(db: Session, user_id: int) -> CartResponse:
    """Fetch a user's cart items and calculate totals."""
    cart_rows = (
        db.query(CartItem)
        .options(joinedload(CartItem.product))
        .filter(CartItem.user_id == user_id)
        .order_by(CartItem.id.asc())
        .all()
    )

    items_out: List[CartItemOut] = []
    items_subtotal = 0.0
    total_items = 0

    for row in cart_rows:
        if not row.product:
            continue
        subtotal = round(row.product.price * row.quantity, 2)
        items_subtotal += subtotal
        total_items += row.quantity
        items_out.append(
            CartItemOut(
                id=row.id,
                product_id=row.product_id,
                quantity=row.quantity,
                product=ProductOut.model_validate(row.product),
                subtotal=subtotal,
            )
        )

    items_subtotal = round(items_subtotal, 2)
    discount_amount = round(items_subtotal * 0.10, 2)
    total_amount = round(max(0.0, items_subtotal - discount_amount), 2)

    return CartResponse(
        items=items_out,
        total_items=total_items,
        items_subtotal=items_subtotal,
        discount_amount=discount_amount,
        new_year_discount=0.0,
        total_amount=total_amount,
    )


@app.get("/")
def health_check():
    db_type = (
        "PostgreSQL (Permanent)"
        if not DATABASE_URL.startswith("sqlite")
        else "SQLite (Local)"
    )
    return {
        "status": "ok",
        "message": "ShopKart API is running",
        "database": db_type,
    }


# ===========================
# 1. Buyer Authentication APIs
# ===========================
@app.post(
    "/api/auth/register",
    response_model=AuthResponse,
    status_code=status.HTTP_201_CREATED,
)
def register_buyer(payload: UserRegister, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == payload.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email already exists.",
        )

    user = User(
        full_name=payload.full_name,
        email=payload.email,
        password_hash=hash_password(payload.password),
        phone_number=payload.phone_number,
        role="buyer",
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(user.id, user.email, user.role)
    return AuthResponse(access_token=token, user=UserOut.model_validate(user))


@app.post("/api/auth/login", response_model=AuthResponse)
def login_buyer(
    payload: UserLogin, request: Request, db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.email == payload.email).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    now = utc_now()
    user.last_login_at = now
    user.login_count = (user.login_count or 0) + 1

    if user.role != "admin":
        forwarded_for = request.headers.get("x-forwarded-for", "")
        ip_addr = (
            forwarded_for.split(",")[0].strip()
            if forwarded_for
            else (request.client.host if request.client else "unknown")
        )
        db.add(
            LoginLog(
                user_id=user.id,
                full_name=user.full_name,
                email=user.email,
                phone_number=user.phone_number,
                ip_address=ip_addr[:64],
                user_agent=request.headers.get("user-agent", "")[:250],
                logged_in_at=now,
            )
        )

    db.commit()
    db.refresh(user)

    token = create_access_token(user.id, user.email, user.role)
    return AuthResponse(access_token=token, user=UserOut.model_validate(user))


@app.get("/api/auth/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    return UserOut.model_validate(current_user)


@app.post("/api/auth/reset-password")
def buyer_forgot_password_reset(
    payload: UserForgotPasswordReset,
    db: Session = Depends(get_db),
):
    """Allow a Buyer to reset a forgotten password using registered email + phone number."""
    user = (
        db.query(User)
        .filter(User.email == payload.email, User.role != "admin")
        .first()
    )
    if not user or re.sub(r"\D", "", user.phone_number or "") != payload.phone_number:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email and registered phone number did not match any buyer account.",
        )

    user.password_hash = hash_password(payload.new_password)
    db.commit()
    return {
        "status": "ok",
        "message": "Password reset successfully! Please log in with your new password.",
    }


@app.post("/api/auth/change-password")
def buyer_change_password(
    payload: UserChangePassword,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Allow a logged-in Buyer to change their password from My Profile."""
    if not verify_password(payload.current_password, current_user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect.",
        )
    if payload.new_password == payload.current_password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="New password must be different from your current password.",
        )

    current_user.password_hash = hash_password(payload.new_password)
    db.commit()
    return {"status": "ok", "message": "Your password has been updated successfully."}


# ===========================
# Admin-Only APIs
# ===========================
@app.get("/api/admin/users", response_model=List[UserOut])
def admin_list_users(
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    """Return all buyer accounts stored in SQLite (accessible ONLY by Admin)."""
    users = (
        db.query(User)
        .filter(User.role != "admin")
        .order_by(User.id.desc())
        .all()
    )
    return [UserOut.model_validate(u) for u in users]


@app.get("/api/admin/orders", response_model=List[OrderOut])
def admin_list_orders(
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    """Return all orders across buyers (accessible ONLY by Admin)."""
    orders = (
        db.query(Order)
        .options(selectinload(Order.items))
        .order_by(Order.created_at.desc(), Order.id.desc())
        .all()
    )
    return [OrderOut.model_validate(order) for order in orders]


@app.patch("/api/admin/orders/{order_id}/status", response_model=OrderOut)
def admin_update_order_status(
    order_id: int,
    payload: OrderStatusUpdate,
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    """Allow Admin to update order tracking status (Order Placed -> Delivered)."""
    order = (
        db.query(Order)
        .options(selectinload(Order.items))
        .filter(Order.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Order not found."
        )

    default_notes = {
        "Order Placed": "Order placed & confirmed by ShopKart.",
        "Packed": "Items securely packed and ready for pickup.",
        "Shipped": "Order shipped via express courier partner.",
        "Out for Delivery": "Delivery partner is out for delivery today.",
        "Delivered": "Order delivered successfully.",
        "Cancelled": "Order cancelled by Admin.",
    }
    order.status = payload.status
    custom_note = (payload.tracking_note or "").strip()
    order.tracking_note = custom_note or default_notes.get(
        payload.status, f"Order status updated to {payload.status}."
    )
    order.updated_at = utc_now()
    db.commit()
    db.refresh(order)
    return OrderOut.model_validate(order)


@app.post("/api/admin/change-password")
def admin_change_password(
    payload: AdminPasswordChange,
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    """Allow the authenticated Admin to change their password securely."""
    if not verify_password(payload.current_password, admin_user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current admin password is incorrect.",
        )
    if payload.new_password == payload.current_password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="New password must be different from your current password.",
        )

    admin_user.password_hash = hash_password(payload.new_password)
    db.commit()
    return {
        "status": "ok",
        "message": "Admin password updated successfully.",
    }


@app.post("/api/admin/users/{user_id}/reset-password")
def admin_reset_user_password(
    user_id: int,
    payload: AdminResetUserPassword,
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    """Allow Admin to reset a buyer's forgotten password."""
    buyer = (
        db.query(User)
        .filter(User.id == user_id, User.role != "admin")
        .first()
    )
    if not buyer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Buyer account not found."
        )

    buyer.password_hash = hash_password(payload.new_password)
    db.commit()
    return {
        "status": "ok",
        "message": f"Password updated for {buyer.full_name} ({buyer.email}).",
    }


@app.get("/api/admin/products", response_model=List[ProductOut])
def admin_list_products(
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    """List all catalog products for Admin management."""
    return db.query(Product).order_by(Product.id.desc()).all()


@app.post("/api/admin/categories", response_model=List[str], status_code=status.HTTP_201_CREATED)
def admin_add_category(
    payload: AdminCategoryCreate,
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    """Allow Admin to add a new category (Admin only)."""
    clean_name = payload.name.strip()
    if len(clean_name) < 2:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Category name must be at least 2 characters.",
        )

    existing = (
        db.query(Category)
        .filter(Category.name.ilike(clean_name))
        .first()
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Category '{existing.name}' already exists.",
        )

    db.add(Category(name=clean_name))
    db.commit()
    return [c.name for c in db.query(Category).order_by(Category.id.asc()).all()]


@app.post("/api/admin/products", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
def admin_add_product(
    payload: AdminProductCreate,
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    """Allow Admin to add a new product in any existing or new category (Admin only)."""
    clean_name = payload.name.strip()
    clean_category = payload.category.strip()
    clean_desc = payload.description.strip()
    clean_image = (payload.image_url or "").strip()

    if not clean_image:
        clean_image = default_image_for_category(clean_category)

    existing_cat = (
        db.query(Category)
        .filter(Category.name.ilike(clean_category))
        .first()
    )
    if existing_cat:
        clean_category = existing_cat.name
    else:
        db.add(Category(name=clean_category))
        db.flush()

    new_product = Product(
        name=clean_name,
        price=round(float(payload.price), 2),
        original_price=round(float(payload.price), 2),
        discount_percent=10,
        description=clean_desc,
        category=clean_category,
        image_url=clean_image,
        gallery_images=json.dumps([clean_image]),
        is_custom=1,
    )
    db.add(new_product)
    db.commit()
    db.refresh(new_product)
    return ProductOut.model_validate(new_product)


@app.put("/api/admin/products/{product_id}", response_model=ProductOut)
def admin_update_product(
    product_id: int,
    payload: AdminProductUpdate,
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    """Allow Admin to edit any product's name, price, category, image, or description."""
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Product not found."
        )

    clean_name = payload.name.strip()
    clean_category = payload.category.strip()
    clean_desc = payload.description.strip()
    clean_image = (payload.image_url or "").strip()

    if not clean_image:
        clean_image = default_image_for_category(clean_category)

    existing_cat = (
        db.query(Category)
        .filter(Category.name.ilike(clean_category))
        .first()
    )
    if existing_cat:
        clean_category = existing_cat.name
    else:
        db.add(Category(name=clean_category))
        db.flush()

    product.name = clean_name
    product.price = round(float(payload.price), 2)
    product.original_price = round(float(payload.price), 2)
    product.category = clean_category
    product.description = clean_desc
    product.image_url = clean_image
    product.gallery_images = json.dumps([clean_image])
    product.is_custom = 1

    db.commit()
    db.refresh(product)
    return ProductOut.model_validate(product)


@app.delete("/api/admin/products/{product_id}")
def admin_delete_product(
    product_id: int,
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    """Allow Admin to remove a product cleanly."""
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Product not found."
        )

    db.query(CartItem).filter(CartItem.product_id == product_id).delete(
        synchronize_session=False
    )
    db.query(OrderItem).filter(OrderItem.product_id == product_id).update(
        {OrderItem.product_id: None}, synchronize_session=False
    )
    db.delete(product)
    db.commit()
    return {"status": "ok", "message": f"Deleted product '{product.name}'."}


@app.get("/api/admin/overview", response_model=AdminOverviewOut)
def admin_full_overview(
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    """Return complete user data (profile, login history, active cart, orders) ONLY for Admin."""
    buyers = (
        db.query(User)
        .options(
            selectinload(User.cart_items).joinedload(CartItem.product),
            selectinload(User.orders).selectinload(Order.items),
            selectinload(User.login_logs),
        )
        .filter(User.role != "admin")
        .order_by(User.id.desc())
        .all()
    )

    all_logs = (
        db.query(LoginLog)
        .order_by(LoginLog.logged_in_at.desc(), LoginLog.id.desc())
        .limit(200)
        .all()
    )

    all_orders = (
        db.query(Order)
        .options(selectinload(Order.items))
        .order_by(Order.created_at.desc(), Order.id.desc())
        .all()
    )

    users_out: List[AdminUserDetailOut] = []
    for u in buyers:
        cart_summary = [
            AdminCartItemSummary(
                product_id=ci.product_id,
                product_name=ci.product.name,
                product_price=ci.product.price,
                quantity=ci.quantity,
            )
            for ci in u.cart_items
            if ci.product is not None
        ]
        sorted_orders = sorted(u.orders, key=lambda o: o.id, reverse=True)
        sorted_logs = sorted(u.login_logs, key=lambda l: l.id, reverse=True)
        total_spent = round(sum(o.total_amount for o in sorted_orders), 2)

        users_out.append(
            AdminUserDetailOut(
                id=u.id,
                full_name=u.full_name,
                email=u.email,
                phone_number=u.phone_number,
                role=u.role,
                login_count=u.login_count or 0,
                created_at=u.created_at,
                last_login_at=u.last_login_at,
                cart_items=cart_summary,
                orders=[OrderOut.model_validate(o) for o in sorted_orders],
                total_orders=len(sorted_orders),
                total_spent=total_spent,
                login_history=[LoginLogOut.model_validate(l) for l in sorted_logs],
            )
        )

    is_persistent = not DATABASE_URL.startswith("sqlite")
    db_mode = "PostgreSQL (Permanent)" if is_persistent else "SQLite (Local File)"

    return AdminOverviewOut(
        database_mode=db_mode,
        is_persistent_db=is_persistent,
        users=users_out,
        login_logs=[LoginLogOut.model_validate(l) for l in all_logs],
        orders=[OrderOut.model_validate(o) for o in all_orders],
    )


@app.get("/api/admin/export")
def admin_export_backup(
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    """Export all buyers, login logs, and orders as JSON backup (Admin only)."""
    buyers = (
        db.query(User)
        .options(
            selectinload(User.orders).selectinload(Order.items),
            selectinload(User.login_logs),
        )
        .filter(User.role != "admin")
        .order_by(User.id.asc())
        .all()
    )

    exported_users = []
    for u in buyers:
        exported_users.append(
            {
                "full_name": u.full_name,
                "email": u.email,
                "password_hash": u.password_hash,
                "phone_number": u.phone_number,
                "role": u.role,
                "login_count": u.login_count or 0,
                "created_at": u.created_at.isoformat() if u.created_at else None,
                "last_login_at": (
                    u.last_login_at.isoformat() if u.last_login_at else None
                ),
                "login_logs": [
                    {
                        "ip_address": l.ip_address,
                        "user_agent": l.user_agent,
                        "logged_in_at": (
                            l.logged_in_at.isoformat() if l.logged_in_at else None
                        ),
                    }
                    for l in u.login_logs
                ],
                "orders": [
                    {
                        "total_amount": o.total_amount,
                        "discount_amount": o.discount_amount,
                        "new_year_discount": o.new_year_discount,
                        "exchange_discount": o.exchange_discount,
                        "exchange_offer_label": o.exchange_offer_label,
                        "delivery_type": o.delivery_type,
                        "delivery_charge": o.delivery_charge,
                        "payment_method": o.payment_method,
                        "payment_summary": o.payment_summary,
                        "status": o.status,
                        "tracking_note": o.tracking_note,
                        "delivery_full_name": o.delivery_full_name,
                        "delivery_mobile_number": o.delivery_mobile_number,
                        "delivery_street_address": o.delivery_street_address,
                        "delivery_city": o.delivery_city,
                        "delivery_state": o.delivery_state,
                        "delivery_pincode": o.delivery_pincode,
                        "created_at": o.created_at.isoformat() if o.created_at else None,
                        "items": [
                            {
                                "product_name": i.product_name,
                                "product_price": i.product_price,
                                "product_image_url": i.product_image_url,
                                "quantity": i.quantity,
                            }
                            for i in o.items
                        ],
                    }
                    for o in u.orders
                ],
            }
        )

    return {"version": 1, "exported_at": utc_now().isoformat(), "users": exported_users}


@app.post("/api/admin/import")
def admin_import_backup(
    payload: Dict[str, Any] = Body(...),
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    """Import buyers, login logs, and orders from a JSON backup without duplicating existing emails."""
    users_data = payload.get("users")
    if not isinstance(users_data, list):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid backup file format.",
        )

    def parse_dt(val):
        if not val:
            return None
        try:
            return datetime.fromisoformat(str(val).replace("Z", "+00:00"))
        except ValueError:
            return None

    imported_users = 0
    imported_orders = 0

    for item in users_data:
        email = str(item.get("email", "")).strip().lower()
        if not email:
            continue

        user = db.query(User).filter(User.email == email).first()
        if not user:
            user = User(
                full_name=str(item.get("full_name", "Buyer")),
                email=email,
                password_hash=str(
                    item.get("password_hash") or hash_password("ShopKart@123")
                ),
                phone_number=str(item.get("phone_number", "0000000000")),
                role="buyer",
                login_count=int(item.get("login_count") or 0),
                created_at=parse_dt(item.get("created_at")) or utc_now(),
                last_login_at=parse_dt(item.get("last_login_at")),
            )
            db.add(user)
            db.flush()
            imported_users += 1

            for log in item.get("login_logs", []):
                db.add(
                    LoginLog(
                        user_id=user.id,
                        full_name=user.full_name,
                        email=user.email,
                        phone_number=user.phone_number,
                        ip_address=str(log.get("ip_address", "imported"))[:64],
                        user_agent=str(log.get("user_agent", ""))[:250],
                        logged_in_at=parse_dt(log.get("logged_in_at")) or utc_now(),
                    )
                )

        existing_order_sigs = {
            (
                o.total_amount,
                o.created_at.isoformat() if o.created_at else "",
            )
            for o in db.query(Order).filter(Order.user_id == user.id).all()
        }

        for ord_item in item.get("orders", []):
            created_dt = parse_dt(ord_item.get("created_at")) or utc_now()
            total_amt = float(ord_item.get("total_amount", 0))
            if (total_amt, created_dt.isoformat()) in existing_order_sigs:
                continue

            new_order = Order(
                user_id=user.id,
                total_amount=total_amt,
                discount_amount=float(ord_item.get("discount_amount", 0)),
                new_year_discount=float(ord_item.get("new_year_discount", 0)),
                exchange_discount=float(ord_item.get("exchange_discount", 0)),
                exchange_offer_label=str(ord_item.get("exchange_offer_label", "")),
                delivery_type=str(ord_item.get("delivery_type", "Fast Delivery")),
                delivery_charge=float(ord_item.get("delivery_charge", 0)),
                payment_method=str(ord_item.get("payment_method", "COD")),
                payment_summary=str(ord_item.get("payment_summary", "Cash on Delivery")),
                status=str(ord_item.get("status", "Order Placed")),
                tracking_note=str(
                    ord_item.get("tracking_note", "Order imported from backup.")
                ),
                delivery_full_name=str(
                    ord_item.get("delivery_full_name", user.full_name)
                ),
                delivery_mobile_number=str(
                    ord_item.get("delivery_mobile_number", user.phone_number)
                ),
                delivery_street_address=str(
                    ord_item.get("delivery_street_address", "Imported Address")
                ),
                delivery_city=str(ord_item.get("delivery_city", "")),
                delivery_state=str(ord_item.get("delivery_state", "")),
                delivery_pincode=str(ord_item.get("delivery_pincode", "000000")),
                created_at=created_dt,
            )
            db.add(new_order)
            db.flush()

            for line in ord_item.get("items", []):
                db.add(
                    OrderItem(
                        order_id=new_order.id,
                        product_id=None,
                        product_name=str(line.get("product_name", "Item")),
                        product_price=float(line.get("product_price", 0)),
                        product_image_url=str(line.get("product_image_url", "")),
                        quantity=int(line.get("quantity", 1)),
                    )
                )
            imported_orders += 1

    db.commit()
    return {
        "status": "ok",
        "imported_users": imported_users,
        "imported_orders": imported_orders,
    }


# ===========================
# 2. Products & Categories APIs
# ===========================
@app.get("/api/categories", response_model=List[str])
def list_categories(db: Session = Depends(get_db)):
    rows = db.query(Category).order_by(Category.id.asc()).all()
    if rows:
        return [r.name for r in rows]
    return CATEGORIES


def _get_rating_stats_map(
    db: Session, product_ids: Optional[List[int]] = None
) -> Dict[int, tuple]:
    query = db.query(
        ProductReview.product_id,
        func.avg(ProductReview.rating),
        func.count(ProductReview.id),
    )
    if product_ids is not None:
        if not product_ids:
            return {}
        query = query.filter(ProductReview.product_id.in_(product_ids))
    rows = query.group_by(ProductReview.product_id).all()
    return {
        pid: (round(float(avg_val or 0.0), 1), int(cnt or 0))
        for pid, avg_val, cnt in rows
    }


def _serialize_products(
    db: Session, products: List[Product]
) -> List[ProductOut]:
    stats = _get_rating_stats_map(db, [p.id for p in products])
    out: List[ProductOut] = []
    for p in products:
        avg_r, cnt = stats.get(p.id, (0.0, 0))
        item = ProductOut.model_validate(p)
        item.average_rating = avg_r
        item.review_count = cnt
        out.append(item)
    return out


def _build_product_review_summary(
    db: Session, product_id: int
) -> ProductReviewSummaryOut:
    reviews = (
        db.query(ProductReview)
        .filter(ProductReview.product_id == product_id)
        .order_by(ProductReview.created_at.desc(), ProductReview.id.desc())
        .all()
    )
    counts = {1: 0, 2: 0, 3: 0, 4: 0, 5: 0}
    total = 0
    for rev in reviews:
        r = max(1, min(5, int(rev.rating)))
        counts[r] += 1
        total += r
    cnt = len(reviews)
    avg = round(total / cnt, 1) if cnt > 0 else 0.0
    return ProductReviewSummaryOut(
        product_id=product_id,
        average_rating=avg,
        review_count=cnt,
        rating_counts=counts,
        reviews=[ReviewOut.model_validate(r) for r in reviews],
    )


def _build_wishlist_items(db: Session, user_id: int) -> List[WishlistItemOut]:
    rows = (
        db.query(WishlistItem)
        .options(joinedload(WishlistItem.product))
        .filter(WishlistItem.user_id == user_id)
        .order_by(WishlistItem.created_at.desc(), WishlistItem.id.desc())
        .all()
    )
    valid_rows = [row for row in rows if row.product is not None]
    stats = _get_rating_stats_map(db, [row.product_id for row in valid_rows])
    result: List[WishlistItemOut] = []
    for row in valid_rows:
        prod_out = ProductOut.model_validate(row.product)
        avg_r, cnt = stats.get(row.product_id, (0.0, 0))
        prod_out.average_rating = avg_r
        prod_out.review_count = cnt
        result.append(
            WishlistItemOut(
                id=row.id,
                product_id=row.product_id,
                created_at=row.created_at,
                product=prod_out,
            )
        )
    return result


@app.get("/api/products", response_model=List[ProductOut])
def list_products(
    category: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None),
    brand: Optional[str] = Query(default=None),
    color: Optional[str] = Query(default=None),
    min_price: Optional[float] = Query(default=None, ge=0),
    max_price: Optional[float] = Query(default=None, ge=0),
    sort: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(Product)

    if category and category.strip() and category.strip().lower() != "all":
        query = query.filter(Product.category == category.strip())

    if brand and brand.strip() and brand.strip().lower() != "all":
        clean_brand = brand.strip()
        brand_lower = clean_brand.lower()
        brand_aliases = {
            "iquee": "iqoo",
            "moto": "motorola",
            "apple": "iphone",
        }
        normalized_brand = brand_aliases.get(brand_lower, brand_lower)
        query = query.filter(Product.name.ilike(f"%{normalized_brand}%"))

    if color and color.strip() and color.strip().lower() != "all":
        color_term = f"%{color.strip()}%"
        query = query.filter(
            or_(Product.name.ilike(color_term), Product.description.ilike(color_term))
        )

    if min_price is not None:
        query = query.filter(Product.price >= min_price)

    if max_price is not None:
        query = query.filter(Product.price <= max_price)

    if search and search.strip():
        raw_search = search.strip()
        normalized_search = raw_search.lower().replace("iquee", "iqoo")
        term = f"%{raw_search}%"
        norm_term = f"%{normalized_search}%"
        query = query.filter(
            or_(
                Product.name.ilike(term),
                Product.description.ilike(term),
                Product.category.ilike(term),
                Product.name.ilike(norm_term),
                Product.description.ilike(norm_term),
            )
        )

    if sort == "price_asc":
        items = query.order_by(Product.price.asc(), Product.id.asc()).all()
        return _serialize_products(db, items)
    if sort == "price_desc":
        items = query.order_by(Product.price.desc(), Product.id.asc()).all()
        return _serialize_products(db, items)

    items = query.order_by(Product.id.asc()).all()
    return _serialize_products(db, items)


@app.get("/api/products/{product_id}", response_model=ProductOut)
def get_product(product_id: int, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Product not found."
        )
    return _serialize_products(db, [product])[0]


@app.get("/api/products/{product_id}/reviews", response_model=ProductReviewSummaryOut)
def get_product_reviews(product_id: int, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Product not found."
        )
    return _build_product_review_summary(db, product_id)


@app.post("/api/products/{product_id}/reviews", response_model=ProductReviewSummaryOut)
def submit_product_review(
    product_id: int,
    payload: ReviewCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Product not found."
        )

    existing = (
        db.query(ProductReview)
        .filter(
            ProductReview.product_id == product_id,
            ProductReview.user_id == current_user.id,
        )
        .first()
    )
    if existing:
        existing.rating = payload.rating
        existing.comment = payload.comment.strip()
        existing.reviewer_name = current_user.full_name
        existing.created_at = utc_now()
    else:
        db.add(
            ProductReview(
                product_id=product_id,
                user_id=current_user.id,
                reviewer_name=current_user.full_name,
                rating=payload.rating,
                comment=payload.comment.strip(),
            )
        )
    db.commit()
    return _build_product_review_summary(db, product_id)


@app.get("/api/reviews", response_model=List[ProductReviewFeedOut])
def list_all_reviews(db: Session = Depends(get_db)):
    rows = (
        db.query(ProductReview)
        .options(joinedload(ProductReview.product))
        .order_by(ProductReview.created_at.desc(), ProductReview.id.desc())
        .limit(120)
        .all()
    )
    out: List[ProductReviewFeedOut] = []
    for r in rows:
        if not r.product:
            continue
        out.append(
            ProductReviewFeedOut(
                id=r.id,
                product_id=r.product_id,
                user_id=r.user_id,
                reviewer_name=r.reviewer_name,
                rating=r.rating,
                comment=r.comment,
                created_at=r.created_at,
                product_name=r.product.name,
                product_category=r.product.category,
                product_image_url=r.product.image_url,
                product_price=r.product.price,
            )
        )
    return out


# ===========================
# 2B. Wishlist APIs
# ===========================
@app.get("/api/wishlist", response_model=List[WishlistItemOut])
def get_wishlist(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return _build_wishlist_items(db, current_user.id)


@app.post("/api/wishlist/toggle/{product_id}", response_model=WishlistToggleResponse)
def toggle_wishlist_item(
    product_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Product not found."
        )

    existing = (
        db.query(WishlistItem)
        .filter(
            WishlistItem.user_id == current_user.id,
            WishlistItem.product_id == product_id,
        )
        .first()
    )
    if existing:
        db.delete(existing)
        in_wishlist = False
    else:
        db.add(WishlistItem(user_id=current_user.id, product_id=product_id))
        in_wishlist = True

    db.commit()
    return WishlistToggleResponse(
        in_wishlist=in_wishlist,
        items=_build_wishlist_items(db, current_user.id),
    )


@app.delete("/api/wishlist/remove/{product_id}", response_model=List[WishlistItemOut])
def remove_wishlist_item(
    product_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    existing = (
        db.query(WishlistItem)
        .filter(
            WishlistItem.user_id == current_user.id,
            WishlistItem.product_id == product_id,
        )
        .first()
    )
    if existing:
        db.delete(existing)
        db.commit()
    return _build_wishlist_items(db, current_user.id)


# ===========================
# 3. Shopping Cart APIs
# ===========================
@app.get("/api/cart", response_model=CartResponse)
def get_cart(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return build_cart_response(db, current_user.id)


@app.post("/api/cart/add", response_model=CartResponse)
def add_to_cart(
    payload: CartItemAdd,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    product = db.query(Product).filter(Product.id == payload.product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Product not found."
        )

    existing_item = (
        db.query(CartItem)
        .filter(
            CartItem.user_id == current_user.id,
            CartItem.product_id == payload.product_id,
        )
        .first()
    )

    if existing_item:
        existing_item.quantity = min(99, existing_item.quantity + payload.quantity)
    else:
        db.add(
            CartItem(
                user_id=current_user.id,
                product_id=payload.product_id,
                quantity=payload.quantity,
            )
        )

    db.commit()
    return build_cart_response(db, current_user.id)


@app.post("/api/cart/sync", response_model=CartResponse)
def sync_guest_cart(
    payload: CartSyncRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Merge guest cart items from localStorage into the authenticated user's DB cart."""
    for item in payload.items:
        product = db.query(Product).filter(Product.id == item.product_id).first()
        if not product:
            continue
        existing = (
            db.query(CartItem)
            .filter(
                CartItem.user_id == current_user.id,
                CartItem.product_id == item.product_id,
            )
            .first()
        )
        if existing:
            existing.quantity = min(99, existing.quantity + item.quantity)
        else:
            db.add(
                CartItem(
                    user_id=current_user.id,
                    product_id=item.product_id,
                    quantity=item.quantity,
                )
            )
    db.commit()
    return build_cart_response(db, current_user.id)


@app.put("/api/cart/update/{product_id}", response_model=CartResponse)
def update_cart_quantity(
    product_id: int,
    payload: CartItemUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    cart_item = (
        db.query(CartItem)
        .filter(
            CartItem.user_id == current_user.id,
            CartItem.product_id == product_id,
        )
        .first()
    )
    if not cart_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Item not found in cart."
        )

    if payload.quantity <= 0:
        db.delete(cart_item)
    else:
        cart_item.quantity = payload.quantity

    db.commit()
    return build_cart_response(db, current_user.id)


@app.delete("/api/cart/remove/{product_id}", response_model=CartResponse)
def remove_from_cart(
    product_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    cart_item = (
        db.query(CartItem)
        .filter(
            CartItem.user_id == current_user.id,
            CartItem.product_id == product_id,
        )
        .first()
    )
    if cart_item:
        db.delete(cart_item)
        db.commit()

    return build_cart_response(db, current_user.id)


@app.delete("/api/cart/clear", response_model=CartResponse)
def clear_cart(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    db.query(CartItem).filter(CartItem.user_id == current_user.id).delete()
    db.commit()
    return build_cart_response(db, current_user.id)


# ===========================
# 4. Checkout & Orders APIs
# ===========================
@app.post(
    "/api/orders", response_model=OrderOut, status_code=status.HTTP_201_CREATED
)
def place_order(
    payload: OrderCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    cart_items = (
        db.query(CartItem)
        .options(joinedload(CartItem.product))
        .filter(CartItem.user_id == current_user.id)
        .all()
    )

    valid_items = [item for item in cart_items if item.product is not None]
    if not valid_items:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Your cart is empty. Add items before placing an order.",
        )

    items_subtotal = round(
        sum(item.product.price * item.quantity for item in valid_items), 2
    )
    discount_amount = round(items_subtotal * 0.10, 2)
    discounted_subtotal = max(1.0, round(items_subtotal - discount_amount, 2))
    delivery_charge = 199.0 if payload.delivery_type == "Fast Delivery" else 0.0
    total_amount = round(discounted_subtotal + delivery_charge, 2)

    # Cash on Delivery is available on all items; support UPI & Debit Card too
    if payload.payment_method == "COD":
        payment_summary = "Cash on Delivery (Pay upon arrival)"
    elif payload.payment_method == "UPI":
        if not payload.upi_details:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="UPI ID is required for UPI payment.",
            )
        payment_summary = (
            f"UPI ({payload.upi_details.upi_app.strip()} • {payload.upi_details.upi_id})"
        )
    else:
        if not payload.card_details:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Debit card details are required for Debit Card payment.",
            )
        last4 = payload.card_details.card_number[-4:]
        payment_summary = f"Debit Card ending in •••• {last4}"

    addr = payload.delivery_address
    order = Order(
        user_id=current_user.id,
        total_amount=total_amount,
        discount_amount=discount_amount,
        new_year_discount=0.0,
        exchange_discount=0.0,
        exchange_offer_label="",
        delivery_type=payload.delivery_type,
        delivery_charge=delivery_charge,
        payment_method=payload.payment_method,
        payment_summary=payment_summary,
        status="Order Placed",
        tracking_note="Order placed & confirmed for dispatch.",
        updated_at=utc_now(),
        delivery_full_name=addr.full_name.strip(),
        delivery_mobile_number=addr.mobile_number,
        delivery_street_address=addr.street_address.strip(),
        delivery_city=addr.city.strip(),
        delivery_state=addr.state.strip(),
        delivery_pincode=addr.pincode,
    )
    db.add(order)
    db.flush()  # Obtain order.id before adding items

    for item in valid_items:
        db.add(
            OrderItem(
                order_id=order.id,
                product_id=item.product.id,
                product_name=item.product.name,
                product_price=item.product.price,
                product_image_url=item.product.image_url,
                quantity=item.quantity,
            )
        )

    # Clear buyer's cart upon successful order creation
    db.query(CartItem).filter(CartItem.user_id == current_user.id).delete()
    db.commit()

    created_order = (
        db.query(Order)
        .options(selectinload(Order.items))
        .filter(Order.id == order.id)
        .first()
    )
    return OrderOut.model_validate(created_order)


@app.get("/api/orders", response_model=List[OrderOut])
def get_my_orders(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    orders = (
        db.query(Order)
        .options(selectinload(Order.items))
        .filter(Order.user_id == current_user.id)
        .order_by(Order.created_at.desc(), Order.id.desc())
        .all()
    )
    return [OrderOut.model_validate(order) for order in orders]


@app.get("/api/orders/{order_id}", response_model=OrderOut)
def get_order_by_id(
    order_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    order = (
        db.query(Order)
        .options(selectinload(Order.items))
        .filter(Order.id == order_id, Order.user_id == current_user.id)
        .first()
    )
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Order not found."
        )
    return OrderOut.model_validate(order)

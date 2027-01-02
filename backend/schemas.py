import json
import re
from datetime import datetime, timezone
from typing import Dict, List, Literal, Optional
from pydantic import BaseModel, ConfigDict, Field, field_validator


def _ensure_utc(v):
    if isinstance(v, datetime) and v.tzinfo is None:
        return v.replace(tzinfo=timezone.utc)
    return v


EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


# --- Auth Schemas ---
class UserRegister(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: str = Field(..., min_length=5, max_length=150)
    password: str = Field(..., min_length=6, max_length=100)
    phone_number: str = Field(..., min_length=10, max_length=15)

    @field_validator("full_name")
    @classmethod
    def clean_name(cls, v: str) -> str:
        cleaned = v.strip()
        if len(cleaned) < 2:
            raise ValueError("Full name must be at least 2 characters.")
        return cleaned

    @field_validator("email")
    @classmethod
    def validate_email(cls, v: str) -> str:
        cleaned = v.strip().lower()
        if not EMAIL_REGEX.match(cleaned):
            raise ValueError("Please enter a valid email address.")
        return cleaned

    @field_validator("phone_number")
    @classmethod
    def validate_phone(cls, v: str) -> str:
        digits = re.sub(r"\D", "", v)
        if len(digits) < 10 or len(digits) > 13:
            raise ValueError("Please enter a valid 10-digit phone number.")
        return digits


class UserLogin(BaseModel):
    email: str
    password: str = Field(..., min_length=1)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, v: str) -> str:
        return v.strip().lower()


class UserForgotPasswordReset(BaseModel):
    email: str
    phone_number: str = Field(..., min_length=10, max_length=15)
    new_password: str = Field(..., min_length=6, max_length=128)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, v: str) -> str:
        return v.strip().lower()

    @field_validator("phone_number")
    @classmethod
    def validate_phone(cls, v: str) -> str:
        digits = re.sub(r"\D", "", v)
        if len(digits) != 10:
            raise ValueError("Please enter your 10-digit registered phone number.")
        return digits


class UserChangePassword(BaseModel):
    current_password: str = Field(..., min_length=1, max_length=128)
    new_password: str = Field(..., min_length=6, max_length=128)


class AdminResetUserPassword(BaseModel):
    new_password: str = Field(..., min_length=6, max_length=128)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: str
    phone_number: str
    role: str = "buyer"
    login_count: int = 0
    created_at: Optional[datetime] = None
    last_login_at: Optional[datetime] = None

    @field_validator("created_at", "last_login_at", mode="after")
    @classmethod
    def ensure_utc_dates(cls, v):
        return _ensure_utc(v)


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# --- Product Schemas ---
class ProductOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    price: float
    original_price: Optional[float] = None
    discount_percent: int = 10
    description: str
    category: str
    image_url: str
    gallery_images: List[str] = Field(default_factory=list)
    is_custom: int = 0
    average_rating: float = 0.0
    review_count: int = 0

    @field_validator("gallery_images", mode="before")
    @classmethod
    def parse_gallery(cls, v):
        if isinstance(v, list):
            return v
        if isinstance(v, str):
            try:
                parsed = json.loads(v)
                return parsed if isinstance(parsed, list) else []
            except json.JSONDecodeError:
                return []
        return []


# --- Cart Schemas ---
class CartItemAdd(BaseModel):
    product_id: int
    quantity: int = Field(default=1, ge=1, le=99)


class CartItemUpdate(BaseModel):
    quantity: int = Field(..., ge=0, le=99)


class CartSyncRequest(BaseModel):
    items: List[CartItemAdd] = Field(default_factory=list)


class CartItemOut(BaseModel):
    id: int
    product_id: int
    quantity: int
    product: ProductOut
    subtotal: float


class CartResponse(BaseModel):
    items: List[CartItemOut]
    total_items: int
    items_subtotal: float = 0.0
    discount_amount: float = 0.0
    new_year_discount: float = 0.0
    total_amount: float


# --- Wishlist & Review Schemas ---
class WishlistItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    product_id: int
    created_at: datetime
    product: ProductOut

    @field_validator("created_at", mode="after")
    @classmethod
    def ensure_wishlist_utc(cls, v):
        return _ensure_utc(v)


class WishlistToggleResponse(BaseModel):
    in_wishlist: bool
    items: List[WishlistItemOut]


class ReviewCreate(BaseModel):
    rating: int = Field(..., ge=1, le=5)
    comment: str = Field(..., min_length=3, max_length=1000)


class ReviewOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    product_id: int
    user_id: Optional[int] = None
    reviewer_name: str
    rating: int
    comment: str
    created_at: datetime

    @field_validator("created_at", mode="after")
    @classmethod
    def ensure_review_utc(cls, v):
        return _ensure_utc(v)


class ProductReviewFeedOut(ReviewOut):
    product_name: str
    product_category: str
    product_image_url: str
    product_price: float


class ProductReviewSummaryOut(BaseModel):
    product_id: int
    average_rating: float
    review_count: int
    rating_counts: Dict[int, int]
    reviews: List[ReviewOut]


# --- Order & Checkout Schemas ---
class DeliveryAddressIn(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    mobile_number: str = Field(..., min_length=10, max_length=15)
    street_address: str = Field(..., min_length=5, max_length=255)
    city: str = Field(..., min_length=2, max_length=100)
    state: str = Field(..., min_length=2, max_length=100)
    pincode: str = Field(..., min_length=6, max_length=10)

    @field_validator("mobile_number")
    @classmethod
    def validate_mobile(cls, v: str) -> str:
        digits = re.sub(r"\D", "", v)
        if len(digits) != 10:
            raise ValueError("Mobile number must be exactly 10 digits.")
        return digits

    @field_validator("pincode")
    @classmethod
    def validate_pincode(cls, v: str) -> str:
        digits = re.sub(r"\D", "", v)
        if len(digits) != 6:
            raise ValueError("Pincode must be exactly 6 digits.")
        return digits


class DebitCardDetailsIn(BaseModel):
    cardholder_name: str = Field(..., min_length=2, max_length=120)
    card_number: str = Field(..., min_length=16, max_length=24)
    expiry_date: str = Field(..., min_length=5, max_length=5)
    cvv: str = Field(..., min_length=3, max_length=4)

    @field_validator("card_number")
    @classmethod
    def validate_card_number(cls, v: str) -> str:
        digits = re.sub(r"\D", "", v)
        if len(digits) != 16:
            raise ValueError("Card number must be exactly 16 digits.")
        return digits

    @field_validator("expiry_date")
    @classmethod
    def validate_expiry(cls, v: str) -> str:
        cleaned = v.strip()
        if not re.match(r"^(0[1-9]|1[0-2])/\d{2}$", cleaned):
            raise ValueError("Expiry date must be in MM/YY format.")
        return cleaned

    @field_validator("cvv")
    @classmethod
    def validate_cvv(cls, v: str) -> str:
        digits = re.sub(r"\D", "", v)
        if len(digits) not in (3, 4):
            raise ValueError("CVV must be 3 or 4 digits.")
        return digits


class UpiDetailsIn(BaseModel):
    upi_app: str = Field(default="UPI", min_length=2, max_length=40)
    upi_id: str = Field(..., min_length=5, max_length=100)

    @field_validator("upi_id")
    @classmethod
    def validate_upi_id(cls, v: str) -> str:
        cleaned = v.strip().lower()
        if not re.match(r"^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$", cleaned):
            raise ValueError("Please enter a valid UPI ID (e.g. name@okaxis).")
        return cleaned


class OrderCreate(BaseModel):
    delivery_address: DeliveryAddressIn
    delivery_type: Literal["Fast Delivery", "Standard Delivery"] = "Fast Delivery"
    payment_method: Literal["COD", "Debit Card", "UPI"]
    exchange_tier: Literal["none", "standard", "super"] = "none"
    exchange_item_name: Optional[str] = Field(default="", max_length=100)
    card_details: Optional[DebitCardDetailsIn] = None
    upi_details: Optional[UpiDetailsIn] = None


class OrderStatusUpdate(BaseModel):
    status: Literal[
        "Order Placed",
        "Packed",
        "Shipped",
        "Out for Delivery",
        "Delivered",
        "Cancelled",
    ]
    tracking_note: Optional[str] = Field(default="", max_length=255)


class AdminCategoryCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=60)


class AdminProductCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=160)
    price: float = Field(..., gt=0)
    category: str = Field(..., min_length=2, max_length=60)
    description: str = Field(..., min_length=5, max_length=2000)
    image_url: Optional[str] = Field(default="")


class AdminProductUpdate(BaseModel):
    name: str = Field(..., min_length=2, max_length=160)
    price: float = Field(..., gt=0)
    category: str = Field(..., min_length=2, max_length=60)
    description: str = Field(..., min_length=5, max_length=2000)
    image_url: Optional[str] = Field(default="")


class AdminPasswordChange(BaseModel):
    current_password: str = Field(..., min_length=1, max_length=128)
    new_password: str = Field(..., min_length=6, max_length=128)


class OrderItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    product_id: Optional[int]
    product_name: str
    product_price: float
    product_image_url: str
    quantity: int


class OrderOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    total_amount: float
    discount_amount: float = 0.0
    new_year_discount: float = 0.0
    exchange_discount: float = 0.0
    exchange_offer_label: str = ""
    delivery_type: str = "Fast Delivery"
    delivery_charge: float = 0.0
    payment_method: str
    payment_summary: str
    status: str
    tracking_note: str = ""
    delivery_full_name: str
    delivery_mobile_number: str
    delivery_street_address: str
    delivery_city: str
    delivery_state: str
    delivery_pincode: str
    created_at: datetime
    updated_at: Optional[datetime] = None
    items: List[OrderItemOut]

    @field_validator("created_at", "updated_at", mode="after")
    @classmethod
    def ensure_order_utc(cls, v):
        return _ensure_utc(v)


# --- Admin Overview Schemas ---
class LoginLogOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    full_name: str
    email: str
    phone_number: str
    ip_address: str
    user_agent: str
    logged_in_at: datetime

    @field_validator("logged_in_at", mode="after")
    @classmethod
    def ensure_log_utc(cls, v):
        return _ensure_utc(v)


class AdminCartItemSummary(BaseModel):
    product_id: int
    product_name: str
    product_price: float
    quantity: int


class AdminUserDetailOut(BaseModel):
    id: int
    full_name: str
    email: str
    phone_number: str
    role: str
    login_count: int
    created_at: Optional[datetime] = None
    last_login_at: Optional[datetime] = None

    @field_validator("created_at", "last_login_at", mode="after")
    @classmethod
    def ensure_utc_dates(cls, v):
        return _ensure_utc(v)
    cart_items: List[AdminCartItemSummary] = Field(default_factory=list)
    orders: List[OrderOut] = Field(default_factory=list)
    total_orders: int = 0
    total_spent: float = 0.0
    login_history: List[LoginLogOut] = Field(default_factory=list)


class AdminOverviewOut(BaseModel):
    database_mode: str
    is_persistent_db: bool
    users: List[AdminUserDetailOut]
    login_logs: List[LoginLogOut]
    orders: List[OrderOut]

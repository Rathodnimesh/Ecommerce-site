import os
import shutil
from sqlalchemy.orm import Session
from models import CartItem, OrderItem, Product

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
STATIC_DIR = os.path.join(BASE_DIR, "static")
STATIC_IMAGES_DIR = os.path.join(STATIC_DIR, "images")
GENERATED_IMAGES_DIR = (
    r"C:\Users\ratho\.gemini\antigravity\brain\2499bf5b-879d-4794-8ab9-1360a31cd68b"
)
_render_url = os.environ.get("RENDER_EXTERNAL_URL", "").strip().rstrip("/")
_default_image_base = (
    f"{_render_url}/static/images"
    if _render_url
    else "http://localhost:8000/static/images"
)
SERVER_IMAGE_BASE_URL = (
    os.environ.get("SERVER_IMAGE_BASE_URL", _default_image_base).strip().rstrip("/")
)

PRODUCT_IMAGE_FILES = {
    "mobile.jpg": os.path.join(GENERATED_IMAGES_DIR, "mobile_1797060191550.jpg"),
    "mobile-cover.jpg": os.path.join(
        GENERATED_IMAGES_DIR, "matte_black_phone_case_1797060463119.jpg"
    ),
    "headphone.jpg": os.path.join(
        GENERATED_IMAGES_DIR, "wireless_headphones_studio_1797060219658.jpg"
    ),
    "shirt.jpg": os.path.join(
        GENERATED_IMAGES_DIR, "sky_blue_oxford_shirt_1797060220623.jpg"
    ),
    "tshirt.jpg": os.path.join(
        GENERATED_IMAGES_DIR, "navy_crewneck_tshirt_ecommerce_1797060219169.jpg"
    ),
    "bags.jpg": os.path.join(
        GENERATED_IMAGES_DIR, "laptop_travel_backpack_32l_1797060221311.jpg"
    ),
    "watch.jpg": os.path.join(
        GENERATED_IMAGES_DIR, "analog_wristwatch_ecommerce_1797060224182.jpg"
    ),
    "cricket-kit.jpg": os.path.join(
        GENERATED_IMAGES_DIR, "cricket_kit_ecommerce_1797060252530.jpg"
    ),
    "cycle.jpg": os.path.join(
        GENERATED_IMAGES_DIR, "modern_26t_mountain_bicycle_ecommerce_1797060233478.jpg"
    ),
    "tv.jpg": os.path.join(
        GENERATED_IMAGES_DIR, "smart_led_tv_43inch_ecommerce_1797060255892.jpg"
    ),
    "laptop.jpg": os.path.join(
        GENERATED_IMAGES_DIR, "silver_slim_laptop_ecommerce_1797060235541.jpg"
    ),
    "stationery.jpg": os.path.join(
        GENERATED_IMAGES_DIR, "stationery_bundle_ecommerce_1797060261440.jpg"
    ),
    "chair.jpg": os.path.join(
        GENERATED_IMAGES_DIR, "ergonomic_mesh_office_chair_1797060226677.jpg"
    ),
}


def sync_static_images() -> None:
    """Ensure backend/static/images contains every unique product photo."""
    os.makedirs(STATIC_IMAGES_DIR, exist_ok=True)
    for filename, source_path in PRODUCT_IMAGE_FILES.items():
        dest_path = os.path.join(STATIC_IMAGES_DIR, filename)
        if not os.path.exists(dest_path) and os.path.exists(source_path):
            shutil.copy2(source_path, dest_path)


def image_url_for(filename: str) -> str:
    return f"{SERVER_IMAGE_BASE_URL}/{filename}"


CATEGORIES = [
    "Mobile",
    "Headphone",
    "Shirt",
    "T-Shirt",
    "Bags",
    "Watch",
    "Cricket Kit",
    "Cycle",
    "TV",
    "Laptop",
    "Stationery",
    "Chair",
]

# One unique image per product (no duplicate photos across products)
SAMPLE_PRODUCTS = [
    {
        "name": "OnePlus Nord CE 4 5G (8GB/128GB)",
        "price": 24999.0,
        "description": "6.7-inch 120Hz AMOLED display, Snapdragon 7 Gen 3 processor, 5500mAh battery with 100W SUPERVOOC fast charging.",
        "category": "Mobile",
        "image_url": image_url_for("mobile.jpg"),
    },
    {
        "name": "Shockproof Matte Silicone Mobile Back Cover",
        "price": 89.0,
        "description": "Slim matte-black shockproof silicone phone back cover with reinforced bumper corners and raised camera lens protection.",
        "category": "Mobile",
        "image_url": image_url_for("mobile-cover.jpg"),
    },
    {
        "name": "boAt Rockerz 450 Pro Wireless Headphones",
        "price": 1799.0,
        "description": "40mm dynamic drivers, up to 70 hours playback, ASAP fast charge, and dual pairing Bluetooth v5.0.",
        "category": "Headphone",
        "image_url": image_url_for("headphone.jpg"),
    },
    {
        "name": "Classic Oxford Cotton Formal Shirt (Sky Blue)",
        "price": 1199.0,
        "description": "100% breathable combed cotton regular-fit shirt with button-down collar, ideal for office and casual wear.",
        "category": "Shirt",
        "image_url": image_url_for("shirt.jpg"),
    },
    {
        "name": "Essential Cotton Crew Neck T-Shirt (Navy)",
        "price": 249.0,
        "description": "Soft 180 GSM bio-washed cotton everyday crew-neck tee with ribbed collar and pre-shrunk fabric.",
        "category": "T-Shirt",
        "image_url": image_url_for("tshirt.jpg"),
    },
    {
        "name": "Wildcraft 32L Laptop & Travel Backpack",
        "price": 1599.0,
        "description": "Water-resistant polyester backpack with padded 15.6-inch laptop sleeve, 3 compartments, and side bottle pocket.",
        "category": "Bags",
        "image_url": image_url_for("bags.jpg"),
    },
    {
        "name": "Fastrack Analog Leather Strap Watch",
        "price": 2195.0,
        "description": "Minimalist matte black dial with genuine brown leather strap and 5 ATM water resistance.",
        "category": "Watch",
        "image_url": image_url_for("watch.jpg"),
    },
    {
        "name": "SG Economy Complete Kashmir Willow Cricket Kit",
        "price": 5499.0,
        "description": "Full-size Kashmir willow bat, batting pads, gloves, thigh guard, abdominal guard, helmet, and kitbag.",
        "category": "Cricket Kit",
        "image_url": image_url_for("cricket-kit.jpg"),
    },
    {
        "name": "Hero Sprint Pro 26T Single Speed Mountain Cycle",
        "price": 7499.0,
        "description": "Sturdy steel MTB frame, front suspension fork, double-wall alloy rims, and dual V-brakes.",
        "category": "Cycle",
        "image_url": image_url_for("cycle.jpg"),
    },
    {
        "name": "Xiaomi X Series 43-inch 4K Ultra HD Smart Google TV",
        "price": 26999.0,
        "description": "4K Dolby Vision LED panel, 30W Dolby Audio speakers, built-in Chromecast, and PatchWall + Google TV.",
        "category": "TV",
        "image_url": image_url_for("tv.jpg"),
    },
    {
        "name": "HP Pavilion 15 (Intel Core i5 13th Gen / 16GB / 512GB SSD)",
        "price": 56990.0,
        "description": "15.6-inch FHD IPS anti-glare display, backlit keyboard, Iris Xe graphics, and Windows 11 Home.",
        "category": "Laptop",
        "image_url": image_url_for("laptop.jpg"),
    },
    {
        "name": "Reynolds Smooth Gel Pen & Highlighter Combo (12 Pcs)",
        "price": 149.0,
        "description": "8 smudge-free blue/black gel pens paired with 4 pastel chisel-tip highlighters and spiral notebooks.",
        "category": "Stationery",
        "image_url": image_url_for("stationery.jpg"),
    },
    {
        "name": "Green Soul Ergonomic Mesh Office Chair",
        "price": 6999.0,
        "description": "Breathable high-back mesh with adjustable lumbar support, tilt lock, and 360-degree heavy-duty nylon wheels.",
        "category": "Chair",
        "image_url": image_url_for("chair.jpg"),
    },
]


def seed_products(db: Session) -> None:
    """Sync the products table so every product has one unique photo and includes the ₹89 Mobile Cover."""
    existing_by_name = {p.name: p for p in db.query(Product).all()}
    desired_names = {item["name"] for item in SAMPLE_PRODUCTS}

    # Remove old duplicate-photo products while keeping order history intact
    obsolete_ids = [
        p.id for name, p in existing_by_name.items() if name not in desired_names
    ]
    if obsolete_ids:
        db.query(CartItem).filter(CartItem.product_id.in_(obsolete_ids)).delete(
            synchronize_session=False
        )
        db.query(OrderItem).filter(OrderItem.product_id.in_(obsolete_ids)).update(
            {OrderItem.product_id: None}, synchronize_session=False
        )
        db.query(Product).filter(Product.id.in_(obsolete_ids)).delete(
            synchronize_session=False
        )

    # Insert new products or update existing ones
    for item in SAMPLE_PRODUCTS:
        existing = existing_by_name.get(item["name"])
        if existing:
            existing.price = item["price"]
            existing.description = item["description"]
            existing.category = item["category"]
            existing.image_url = item["image_url"]
        else:
            db.add(Product(**item))

    db.commit()

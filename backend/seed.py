import base64
import html
import json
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

DISCOUNT_PERCENT = 10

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


def _make_discounted_price(original_price: float) -> float:
    return float(round(original_price * (100 - DISCOUNT_PERCENT) / 100))


def _write_variant_svgs(filename: str, b64_data: str, category: str, title: str) -> None:
    """Create 4 distinct visual studio views (total 5 photos per item) embedding the real photo."""
    slug = os.path.splitext(filename)[0]
    safe_cat = html.escape(category.upper())
    safe_title = html.escape(title[:34] + ("..." if len(title) > 34 else ""))
    img_href = f"data:image/jpeg;base64,{b64_data}"

    variants = {
        # Photo 2: Zoomed Close-Up Detail on warm studio card
        f"{slug}-2.svg": f"""<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450">
  <defs>
    <linearGradient id="bg2" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fff7ed"/>
      <stop offset="100%" stop-color="#fef3c7"/>
    </linearGradient>
    <clipPath id="clip2"><rect x="30" y="30" width="540" height="390" rx="22"/></clipPath>
  </defs>
  <rect width="600" height="450" fill="url(#bg2)"/>
  <g clip-path="url(#clip2)">
    <image href="{img_href}" x="-110" y="-75" width="820" height="615" preserveAspectRatio="xMidYMid slice"/>
  </g>
  <rect x="30" y="30" width="540" height="390" rx="22" fill="none" stroke="#f59e0b" stroke-width="3" stroke-opacity="0.35"/>
  <rect x="46" y="46" width="156" height="30" rx="15" fill="#1e293b" fill-opacity="0.82"/>
  <text x="124" y="66" font-family="system-ui, sans-serif" font-size="12" font-weight="700" fill="#ffffff" text-anchor="middle">CLOSE-UP DETAIL</text>
</svg>""",
        # Photo 3: Alternate Mirrored Studio Angle on cool indigo pedestal
        f"{slug}-3.svg": f"""<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450">
  <defs>
    <linearGradient id="bg3" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#eef2ff"/>
      <stop offset="100%" stop-color="#e0e7ff"/>
    </linearGradient>
    <clipPath id="clip3"><rect x="65" y="45" width="470" height="350" rx="24"/></clipPath>
  </defs>
  <rect width="600" height="450" fill="url(#bg3)"/>
  <ellipse cx="300" cy="405" rx="190" ry="18" fill="#6366f1" fill-opacity="0.16"/>
  <g clip-path="url(#clip3)">
    <g transform="translate(600, 0) scale(-1, 1)">
      <image href="{img_href}" x="65" y="45" width="470" height="350" preserveAspectRatio="xMidYMid slice"/>
    </g>
  </g>
  <rect x="65" y="45" width="470" height="350" rx="24" fill="none" stroke="#818cf8" stroke-width="2"/>
  <rect x="414" y="60" width="106" height="28" rx="14" fill="#4f46e5"/>
  <text x="467" y="78" font-family="system-ui, sans-serif" font-size="11" font-weight="700" fill="#ffffff" text-anchor="middle">ALT ANGLE</text>
</svg>""",
        # Photo 4: Dark Edition Studio Spotlight
        f"{slug}-4.svg": f"""<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450">
  <defs>
    <radialGradient id="bg4" cx="50%" cy="45%" r="65%">
      <stop offset="0%" stop-color="#312e81"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </radialGradient>
    <clipPath id="clip4"><rect x="95" y="65" width="410" height="305" rx="20"/></clipPath>
  </defs>
  <rect width="600" height="450" fill="url(#bg4)"/>
  <g clip-path="url(#clip4)">
    <image href="{img_href}" x="95" y="65" width="410" height="305" preserveAspectRatio="xMidYMid slice"/>
  </g>
  <rect x="95" y="65" width="410" height="305" rx="20" fill="none" stroke="#c084fc" stroke-width="2.5" stroke-opacity="0.6"/>
  <rect x="110" y="80" width="110" height="28" rx="14" fill="#db2777"/>
  <text x="165" y="98" font-family="system-ui, sans-serif" font-size="12" font-weight="800" fill="#ffffff" text-anchor="middle">10% OFF DEAL</text>
  <text x="300" y="408" font-family="system-ui, sans-serif" font-size="14" font-weight="700" fill="#e2e8f0" text-anchor="middle">STUDIO EDITION • {safe_cat}</text>
</svg>""",
        # Photo 5: Product Highlights & Fast Delivery Showcase Card
        f"{slug}-5.svg": f"""<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450">
  <rect width="600" height="450" fill="#f8fafc"/>
  <rect x="22" y="22" width="556" height="406" rx="24" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
  <clipPath id="clip5"><rect x="44" y="48" width="245" height="290" rx="18"/></clipPath>
  <g clip-path="url(#clip5)">
    <image href="{img_href}" x="44" y="48" width="245" height="290" preserveAspectRatio="xMidYMid slice"/>
  </g>
  <rect x="314" y="54" width="120" height="28" rx="14" fill="#eef2ff"/>
  <text x="374" y="72" font-family="system-ui, sans-serif" font-size="12" font-weight="700" fill="#4338ca" text-anchor="middle">{safe_cat}</text>
  <text x="314" y="114" font-family="system-ui, sans-serif" font-size="16" font-weight="800" fill="#0f172a">{safe_title}</text>
  <rect x="314" y="140" width="240" height="54" rx="12" fill="#ecfdf5" stroke="#a7f3d0"/>
  <text x="332" y="164" font-family="system-ui, sans-serif" font-size="13" font-weight="800" fill="#047857">FLAT 10% DISCOUNT</text>
  <text x="332" y="182" font-family="system-ui, sans-serif" font-size="11" fill="#065f46">Instant savings applied on MRP</text>
  <rect x="314" y="208" width="240" height="54" rx="12" fill="#eff6ff" stroke="#bfdbfe"/>
  <text x="332" y="232" font-family="system-ui, sans-serif" font-size="13" font-weight="800" fill="#1d4ed8">FAST DELIVERY AVAILABLE</text>
  <text x="332" y="250" font-family="system-ui, sans-serif" font-size="11" fill="#1e40af">Express shipping at ₹199</text>
  <rect x="314" y="276" width="240" height="54" rx="12" fill="#faf5ff" stroke="#e9d5ff"/>
  <text x="332" y="300" font-family="system-ui, sans-serif" font-size="13" font-weight="800" fill="#7e22ce">POPCART PULSE ASSURED</text>
  <text x="332" y="318" font-family="system-ui, sans-serif" font-size="11" fill="#6b21a8">Quality checked before dispatch</text>
  <text x="300" y="395" font-family="system-ui, sans-serif" font-size="12" font-weight="600" fill="#64748b" text-anchor="middle">VIEW 5 OF 5 • PRODUCT HIGHLIGHTS</text>
</svg>""",
    }

    for variant_name, svg_content in variants.items():
        variant_path = os.path.join(STATIC_IMAGES_DIR, variant_name)
        with open(variant_path, "w", encoding="utf-8") as f:
            f.write(svg_content)


def image_url_for(filename: str) -> str:
    return f"{SERVER_IMAGE_BASE_URL}/{filename}"


def gallery_urls_for(filename: str) -> list[str]:
    slug = os.path.splitext(filename)[0]
    return [
        image_url_for(filename),
        image_url_for(f"{slug}-2.svg"),
        image_url_for(f"{slug}-3.svg"),
        image_url_for(f"{slug}-4.svg"),
        image_url_for(f"{slug}-5.svg"),
    ]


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

# One unique set of 5 different photos per product + 10% discount on every item
_RAW_PRODUCTS = [
    {
        "name": "OnePlus Nord CE 4 5G (8GB/128GB)",
        "original_price": 24999.0,
        "description": "6.7-inch 120Hz AMOLED display, Snapdragon 7 Gen 3 processor, 5500mAh battery with 100W SUPERVOOC fast charging.",
        "category": "Mobile",
        "image_file": "mobile.jpg",
    },
    {
        "name": "Shockproof Matte Silicone Mobile Back Cover",
        "original_price": 89.0,
        "description": "Slim matte-black shockproof silicone phone back cover with reinforced bumper corners and raised camera lens protection.",
        "category": "Mobile",
        "image_file": "mobile-cover.jpg",
    },
    {
        "name": "boAt Rockerz 450 Pro Wireless Headphones",
        "original_price": 1799.0,
        "description": "40mm dynamic drivers, up to 70 hours playback, ASAP fast charge, and dual pairing Bluetooth v5.0.",
        "category": "Headphone",
        "image_file": "headphone.jpg",
    },
    {
        "name": "Classic Oxford Cotton Formal Shirt (Sky Blue)",
        "original_price": 1199.0,
        "description": "100% breathable combed cotton regular-fit shirt with button-down collar, ideal for office and casual wear.",
        "category": "Shirt",
        "image_file": "shirt.jpg",
    },
    {
        "name": "Essential Cotton Crew Neck T-Shirt (Navy)",
        "original_price": 249.0,
        "description": "Soft 180 GSM bio-washed cotton everyday crew-neck tee with ribbed collar and pre-shrunk fabric.",
        "category": "T-Shirt",
        "image_file": "tshirt.jpg",
    },
    {
        "name": "Wildcraft 32L Laptop & Travel Backpack",
        "original_price": 1599.0,
        "description": "Water-resistant polyester backpack with padded 15.6-inch laptop sleeve, 3 compartments, and side bottle pocket.",
        "category": "Bags",
        "image_file": "bags.jpg",
    },
    {
        "name": "Fastrack Analog Leather Strap Watch",
        "original_price": 2195.0,
        "description": "Minimalist matte black dial with genuine brown leather strap and 5 ATM water resistance.",
        "category": "Watch",
        "image_file": "watch.jpg",
    },
    {
        "name": "SG Economy Complete Kashmir Willow Cricket Kit",
        "original_price": 5499.0,
        "description": "Full-size Kashmir willow bat, batting pads, gloves, thigh guard, abdominal guard, helmet, and kitbag.",
        "category": "Cricket Kit",
        "image_file": "cricket-kit.jpg",
    },
    {
        "name": "Hero Sprint Pro 26T Single Speed Mountain Cycle",
        "original_price": 7499.0,
        "description": "Sturdy steel MTB frame, front suspension fork, double-wall alloy rims, and dual V-brakes.",
        "category": "Cycle",
        "image_file": "cycle.jpg",
    },
    {
        "name": "Xiaomi X Series 43-inch 4K Ultra HD Smart Google TV",
        "original_price": 26999.0,
        "description": "4K Dolby Vision LED panel, 30W Dolby Audio speakers, built-in Chromecast, and PatchWall + Google TV.",
        "category": "TV",
        "image_file": "tv.jpg",
    },
    {
        "name": "HP Pavilion 15 (Intel Core i5 13th Gen / 16GB / 512GB SSD)",
        "original_price": 56990.0,
        "description": "15.6-inch FHD IPS anti-glare display, backlit keyboard, Iris Xe graphics, and Windows 11 Home.",
        "category": "Laptop",
        "image_file": "laptop.jpg",
    },
    {
        "name": "Reynolds Smooth Gel Pen & Highlighter Combo (12 Pcs)",
        "original_price": 149.0,
        "description": "8 smudge-free blue/black gel pens paired with 4 pastel chisel-tip highlighters and spiral notebooks.",
        "category": "Stationery",
        "image_file": "stationery.jpg",
    },
    {
        "name": "Green Soul Ergonomic Mesh Office Chair",
        "original_price": 6999.0,
        "description": "Breathable high-back mesh with adjustable lumbar support, tilt lock, and 360-degree heavy-duty nylon wheels.",
        "category": "Chair",
        "image_file": "chair.jpg",
    },
]

SAMPLE_PRODUCTS = [
    {
        "name": item["name"],
        "original_price": item["original_price"],
        "discount_percent": DISCOUNT_PERCENT,
        "price": item["original_price"],
        "description": item["description"],
        "category": item["category"],
        "image_url": image_url_for(item["image_file"]),
        "gallery_images": json.dumps(gallery_urls_for(item["image_file"])),
    }
    for item in _RAW_PRODUCTS
]


def sync_static_images() -> None:
    """Ensure backend/static/images contains each primary .jpg plus 4 distinct variant photos."""
    os.makedirs(STATIC_IMAGES_DIR, exist_ok=True)
    meta_by_file = {
        item["image_file"]: (item["category"], item["name"]) for item in _RAW_PRODUCTS
    }

    for filename, source_path in PRODUCT_IMAGE_FILES.items():
        dest_path = os.path.join(STATIC_IMAGES_DIR, filename)
        if not os.path.exists(dest_path) and os.path.exists(source_path):
            shutil.copy2(source_path, dest_path)

        if os.path.exists(dest_path):
            with open(dest_path, "rb") as img_f:
                b64_data = base64.b64encode(img_f.read()).decode("ascii")
            category, title = meta_by_file.get(filename, ("Product", filename))
            _write_variant_svgs(filename, b64_data, category, title)


def seed_products(db: Session) -> None:
    """Sync products with 10% discount, 5-photo galleries, and ₹89/₹80 Mobile Cover."""
    existing_by_name = {p.name: p for p in db.query(Product).all()}
    desired_names = {item["name"] for item in SAMPLE_PRODUCTS}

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

    for item in SAMPLE_PRODUCTS:
        existing = existing_by_name.get(item["name"])
        if existing:
            existing.original_price = item["original_price"]
            existing.discount_percent = item["discount_percent"]
            existing.price = item["price"]
            existing.description = item["description"]
            existing.category = item["category"]
            existing.image_url = item["image_url"]
            existing.gallery_images = item["gallery_images"]
        else:
            db.add(Product(**item))

    db.commit()

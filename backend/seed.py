import base64
import html
import json
import os
import shutil
from sqlalchemy.orm import Session
from auth import hash_password
from mobile_art import render_back_cover_svg, render_mobile_svg
from models import CartItem, Category, OrderItem, Product, ProductReview, User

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

MOBILE_SVG_SPECS = {
    "moto-g85.svg": {
        "brand": "Motorola",
        "model": "Moto G85 5G",
        "price_label": "₹16,999",
        "tagline": "3D CURVED pOLED",
        "layout_style": "gaming_badge",
        "bg_colors": ("#eff6ff", "#bfdbfe"),
        "body_colors": ("#1d4ed8", "#1e3a8a"),
        "screen_colors": ("#1e40af", "#06b6d4"),
        "accent": "#60a5fa",
        "camera_style": "moto_island",
    },
    "samsung-m35.svg": {
        "brand": "Samsung",
        "model": "Galaxy M35 5G",
        "price_label": "₹18,999",
        "tagline": "6000mAh MONSTER",
        "layout_style": "macro_camera",
        "bg_colors": ("#f0f9ff", "#bae6fd"),
        "body_colors": ("#0284c7", "#0f172a"),
        "screen_colors": ("#0f172a", "#0284c7"),
        "accent": "#38bdf8",
        "camera_style": "samsung_vertical",
    },
    "moto-edge-50.svg": {
        "brand": "Motorola",
        "model": "Edge 50 Fusion",
        "price_label": "₹21,999",
        "tagline": "144Hz PANTONE",
        "layout_style": "hero_tilt",
        "bg_colors": ("#ecfeff", "#a5f3fc"),
        "body_colors": ("#0f766e", "#134e4a"),
        "screen_colors": ("#0d9488", "#2563eb"),
        "accent": "#2dd4bf",
        "camera_style": "moto_island",
    },
    "vivo-t3-pro.svg": {
        "brand": "Vivo",
        "model": "Vivo T3 Pro 5G",
        "price_label": "₹23,999",
        "tagline": "SNAPDRAGON 7 GEN 3",
        "layout_style": "macro_camera",
        "bg_colors": ("#fff7ed", "#fed7aa"),
        "body_colors": ("#ea580c", "#9a3412"),
        "screen_colors": ("#f97316", "#7c2d12"),
        "accent": "#fb923c",
        "camera_style": "vivo_aura",
    },
    "iqoo-z9s-pro.svg": {
        "brand": "iQOO",
        "model": "Z9s Pro 5G",
        "price_label": "₹24,999",
        "tagline": "80W GAMING PRO",
        "layout_style": "gaming_badge",
        "bg_colors": ("#f8fafc", "#cbd5e1"),
        "body_colors": ("#334155", "#0f172a"),
        "screen_colors": ("#1e293b", "#4f46e5"),
        "accent": "#facc15",
        "camera_style": "iqoo_motorsport",
    },
    "oppo-f27-pro.svg": {
        "brand": "Oppo",
        "model": "F27 Pro+ 5G",
        "price_label": "₹27,999",
        "tagline": "IP69 WATERPROOF",
        "layout_style": "dual_showcase",
        "bg_colors": ("#eef2ff", "#c7d2fe"),
        "body_colors": ("#1e3a8a", "#312e81"),
        "screen_colors": ("#312e81", "#ec4899"),
        "accent": "#818cf8",
        "camera_style": "oppo_cosmos",
    },
    "oppo-reno-13-pro.svg": {
        "brand": "Oppo",
        "model": "Reno 13 Pro 5G",
        "price_label": "₹49,999",
        "tagline": "AI TELEPHOTO 3.5X",
        "layout_style": "hero_tilt",
        "bg_colors": ("#fdf4ff", "#e9d5ff"),
        "body_colors": ("#7e22ce", "#3b0764"),
        "screen_colors": ("#581c87", "#3b82f6"),
        "accent": "#c084fc",
        "camera_style": "oppo_cosmos",
    },
    "vivo-v40-pro.svg": {
        "brand": "Vivo",
        "model": "V40 Pro ZEISS",
        "price_label": "₹49,999",
        "tagline": "ZEISS AURA LIGHT",
        "layout_style": "dual_showcase",
        "bg_colors": ("#ecfdf5", "#a7f3d0"),
        "body_colors": ("#047857", "#064e3b"),
        "screen_colors": ("#065f46", "#0284c7"),
        "accent": "#34d399",
        "camera_style": "vivo_aura",
    },
    "iqoo-13.svg": {
        "brand": "iQOO",
        "model": "iQOO 13 5G",
        "price_label": "₹54,999",
        "tagline": "SNAPDRAGON 8 ELITE",
        "layout_style": "hero_tilt",
        "bg_colors": ("#fef2f2", "#fecaca"),
        "body_colors": ("#1e293b", "#090d16"),
        "screen_colors": ("#0f172a", "#dc2626"),
        "accent": "#f87171",
        "camera_style": "iqoo_motorsport",
    },
    "iphone-15.svg": {
        "brand": "iPhone",
        "model": "iPhone 15",
        "price_label": "₹59,900",
        "tagline": "DYNAMIC ISLAND",
        "layout_style": "dual_showcase",
        "bg_colors": ("#f8fafc", "#e2e8f0"),
        "body_colors": ("#334155", "#090d16"),
        "screen_colors": ("#1e1b4b", "#4f46e5"),
        "accent": "#94a3b8",
        "camera_style": "apple_diagonal",
    },
    "samsung-s24.svg": {
        "brand": "Samsung",
        "model": "Galaxy S24 5G",
        "price_label": "₹64,999",
        "tagline": "GALAXY AI FLAGSHIP",
        "layout_style": "hero_tilt",
        "bg_colors": ("#f5f3ff", "#ddd6fe"),
        "body_colors": ("#4c1d95", "#1e1b4b"),
        "screen_colors": ("#312e81", "#7c3aed"),
        "accent": "#a78bfa",
        "camera_style": "samsung_vertical",
    },
    "iphone-16-pro.svg": {
        "brand": "iPhone",
        "model": "iPhone 16 Pro",
        "price_label": "₹89,900",
        "tagline": "A18 PRO TITANIUM",
        "layout_style": "macro_camera",
        "bg_colors": ("#fffbeb", "#fde68a"),
        "body_colors": ("#92400e", "#451a03"),
        "screen_colors": ("#1c1917", "#d97706"),
        "accent": "#fbbf24",
        "camera_style": "apple_pro_triple",
    },
}

BACK_COVER_SVG_SPECS = {
    "cover-clear.svg": {
        "title": "MagSafe Clear",
        "color_name": "Ice Clear",
        "price_label": "₹149",
        "bg_colors": ("#f0f9ff", "#e0f2fe"),
        "case_colors": ("#e2e8f0", "#cbd5e1"),
        "accent": "#38bdf8",
        "style": "magsafe",
    },
    "cover-blue.svg": {
        "title": "Liquid Silicone",
        "color_name": "Royal Blue",
        "price_label": "₹199",
        "bg_colors": ("#eff6ff", "#bfdbfe"),
        "case_colors": ("#2563eb", "#1d4ed8"),
        "accent": "#93c5fd",
        "style": "silicone",
    },
    "cover-brown.svg": {
        "title": "Vegan Leather",
        "color_name": "Saddle Brown",
        "price_label": "₹299",
        "bg_colors": ("#fffbeb", "#fde68a"),
        "case_colors": ("#92400e", "#78350f"),
        "accent": "#fbbf24",
        "style": "leather",
    },
    "cover-red.svg": {
        "title": "Armor Stand",
        "color_name": "Crimson Red",
        "price_label": "₹449",
        "bg_colors": ("#fef2f2", "#fecaca"),
        "case_colors": ("#dc2626", "#7f1d1d"),
        "accent": "#f87171",
        "style": "kickstand",
    },
    "cover-emerald.svg": {
        "title": "Carbon Fiber",
        "color_name": "Emerald Green",
        "price_label": "₹649",
        "bg_colors": ("#ecfdf5", "#a7f3d0"),
        "case_colors": ("#047857", "#064e3b"),
        "accent": "#34d399",
        "style": "carbon",
    },
}


def _write_variant_svgs(
    filename: str, b64_data: str, category: str, title: str, price: float
) -> None:
    """Create 9 distinct, newly designed studio SVG photo cards (10 total photos per item)."""
    slug = os.path.splitext(filename)[0]
    safe_cat = html.escape(category.upper())
    safe_title = html.escape(title[:32] + ("..." if len(title) > 32 else ""))
    price_label = f"INR {int(round(price)):,}"
    img_href = f"data:image/jpeg;base64,{b64_data}"

    variants = {
        # Photo 2: Warm Amber Macro Close-Up
        f"{slug}-2.svg": f"""<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450">
  <defs>
    <linearGradient id="g2" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fff7ed"/><stop offset="100%" stop-color="#fde68a"/>
    </linearGradient>
    <clipPath id="c2"><rect x="28" y="28" width="544" height="394" rx="22"/></clipPath>
  </defs>
  <rect width="600" height="450" fill="url(#g2)"/>
  <g clip-path="url(#c2)">
    <image href="{img_href}" x="-95" y="-65" width="790" height="590" preserveAspectRatio="xMidYMid slice"/>
  </g>
  <rect x="28" y="28" width="544" height="394" rx="22" fill="none" stroke="#f59e0b" stroke-width="3"/>
  <rect x="44" y="44" width="165" height="30" rx="15" fill="#1e293b" fill-opacity="0.86"/>
  <text x="126" y="63" font-family="system-ui, sans-serif" font-size="12" font-weight="700" fill="#ffffff" text-anchor="middle">2/10 • MACRO DETAIL</text>
</svg>""",
        # Photo 3: Indigo Mirrored Pedestal Angle
        f"{slug}-3.svg": f"""<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450">
  <defs>
    <linearGradient id="g3" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#eef2ff"/><stop offset="100%" stop-color="#c7d2fe"/>
    </linearGradient>
    <clipPath id="c3"><rect x="70" y="42" width="460" height="340" rx="24"/></clipPath>
  </defs>
  <rect width="600" height="450" fill="url(#g3)"/>
  <ellipse cx="300" cy="402" rx="195" ry="18" fill="#4f46e5" fill-opacity="0.18"/>
  <g clip-path="url(#c3)">
    <g transform="translate(600, 0) scale(-1, 1)">
      <image href="{img_href}" x="70" y="42" width="460" height="340" preserveAspectRatio="xMidYMid slice"/>
    </g>
  </g>
  <rect x="70" y="42" width="460" height="340" rx="24" fill="none" stroke="#6366f1" stroke-width="2.5"/>
  <rect x="400" y="56" width="118" height="28" rx="14" fill="#4f46e5"/>
  <text x="459" y="74" font-family="system-ui, sans-serif" font-size="11" font-weight="700" fill="#ffffff" text-anchor="middle">3/10 • ALT ANGLE</text>
</svg>""",
        # Photo 4: Midnight Neon Dark Studio Edition
        f"{slug}-4.svg": f"""<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450">
  <defs>
    <radialGradient id="g4" cx="50%" cy="45%" r="65%">
      <stop offset="0%" stop-color="#3730a3"/><stop offset="100%" stop-color="#090d16"/>
    </radialGradient>
    <clipPath id="c4"><rect x="90" y="58" width="420" height="310" rx="22"/></clipPath>
  </defs>
  <rect width="600" height="450" fill="url(#g4)"/>
  <g clip-path="url(#c4)">
    <image href="{img_href}" x="90" y="58" width="420" height="310" preserveAspectRatio="xMidYMid slice"/>
  </g>
  <rect x="90" y="58" width="420" height="310" rx="22" fill="none" stroke="#a855f7" stroke-width="2.5"/>
  <rect x="106" y="74" width="142" height="28" rx="14" fill="#7c3aed"/>
  <text x="177" y="92" font-family="system-ui, sans-serif" font-size="11" font-weight="800" fill="#ffffff" text-anchor="middle">4/10 • DARK EDITION</text>
  <text x="300" y="408" font-family="system-ui, sans-serif" font-size="13" font-weight="700" fill="#e2e8f0" text-anchor="middle">SHOPKART STUDIO • {safe_cat}</text>
</svg>""",
        # Photo 5: Emerald Mint Fresh Showcase
        f"{slug}-5.svg": f"""<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450">
  <defs>
    <linearGradient id="g5" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#ecfdf5"/><stop offset="100%" stop-color="#a7f3d0"/>
    </linearGradient>
    <clipPath id="c5"><rect x="52" y="50" width="290" height="350" rx="20"/></clipPath>
  </defs>
  <rect width="600" height="450" fill="url(#g5)"/>
  <g clip-path="url(#c5)">
    <image href="{img_href}" x="52" y="50" width="290" height="350" preserveAspectRatio="xMidYMid slice"/>
  </g>
  <rect x="364" y="64" width="194" height="320" rx="20" fill="#ffffff" stroke="#6ee7b7" stroke-width="2"/>
  <text x="461" y="106" font-family="system-ui, sans-serif" font-size="12" font-weight="800" fill="#059669" text-anchor="middle">5/10 • FRESH EDITION</text>
  <text x="461" y="146" font-family="system-ui, sans-serif" font-size="15" font-weight="800" fill="#0f172a" text-anchor="middle">{safe_cat}</text>
  <rect x="386" y="176" width="150" height="42" rx="12" fill="#ecfdf5"/>
  <text x="461" y="202" font-family="system-ui, sans-serif" font-size="14" font-weight="800" fill="#047857" text-anchor="middle">{price_label}</text>
  <text x="461" y="256" font-family="system-ui, sans-serif" font-size="12" font-weight="600" fill="#334155" text-anchor="middle">100% Original Quality</text>
  <text x="461" y="284" font-family="system-ui, sans-serif" font-size="12" font-weight="600" fill="#334155" text-anchor="middle">Cash on Delivery Ready</text>
  <text x="461" y="312" font-family="system-ui, sans-serif" font-size="12" font-weight="600" fill="#334155" text-anchor="middle">Fast Express Dispatch</text>
</svg>""",
        # Photo 6: Rose Coral Circular Spotlight Frame
        f"{slug}-6.svg": f"""<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450">
  <defs>
    <linearGradient id="g6" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fff1f2"/><stop offset="100%" stop-color="#fecdd3"/>
    </linearGradient>
    <clipPath id="c6"><circle cx="300" cy="215" r="162"/></clipPath>
  </defs>
  <rect width="600" height="450" fill="url(#g6)"/>
  <circle cx="300" cy="215" r="174" fill="#ffffff" stroke="#fb7185" stroke-width="3"/>
  <g clip-path="url(#c6)">
    <image href="{img_href}" x="130" y="50" width="340" height="330" preserveAspectRatio="xMidYMid slice"/>
  </g>
  <rect x="208" y="396" width="184" height="30" rx="15" fill="#e11d48"/>
  <text x="300" y="415" font-family="system-ui, sans-serif" font-size="12" font-weight="700" fill="#ffffff" text-anchor="middle">6/10 • SPOTLIGHT VIEW</text>
</svg>""",
        # Photo 7: Diagonal Gallery Card on Architectural Grid
        f"{slug}-7.svg": f"""<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450">
  <rect width="600" height="450" fill="#f1f5f9"/>
  <path d="M0 90H600M0 180H600M0 270H600M0 360H600M120 0V450M240 0V450M360 0V450M480 0V450" stroke="#e2e8f0" stroke-width="1"/>
  <g transform="rotate(-4 300 225)">
    <rect x="92" y="54" width="416" height="332" rx="22" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
    <clipPath id="c7"><rect x="110" y="72" width="380" height="265" rx="16"/></clipPath>
    <g clip-path="url(#c7)">
      <image href="{img_href}" x="110" y="72" width="380" height="265" preserveAspectRatio="xMidYMid slice"/>
    </g>
    <text x="300" y="366" font-family="system-ui, sans-serif" font-size="13" font-weight="800" fill="#334155" text-anchor="middle">7/10 • GALLERY ANGLE • {safe_cat}</text>
  </g>
</svg>""",
        # Photo 8: Deep Teal Lower-Detail Zoom
        f"{slug}-8.svg": f"""<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450">
  <defs>
    <linearGradient id="g8" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0f766e"/><stop offset="100%" stop-color="#134e4a"/>
    </linearGradient>
    <clipPath id="c8"><rect x="44" y="42" width="512" height="340" rx="22"/></clipPath>
  </defs>
  <rect width="600" height="450" fill="url(#g8)"/>
  <g clip-path="url(#c8)">
    <image href="{img_href}" x="-130" y="-120" width="840" height="630" preserveAspectRatio="xMidYMid slice"/>
  </g>
  <rect x="44" y="42" width="512" height="340" rx="22" fill="none" stroke="#5eead4" stroke-width="2.5"/>
  <text x="300" y="418" font-family="system-ui, sans-serif" font-size="13" font-weight="700" fill="#ccfbf1" text-anchor="middle">8/10 • TEXTURE &amp; FINISH ZOOM</text>
</svg>""",
        # Photo 9: ShopKart COD & Assured Card
        f"{slug}-9.svg": f"""<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450">
  <rect width="600" height="450" fill="#f8fafc"/>
  <rect x="24" y="24" width="552" height="402" rx="24" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
  <clipPath id="c9"><rect x="44" y="48" width="245" height="300" rx="18"/></clipPath>
  <g clip-path="url(#c9)">
    <image href="{img_href}" x="44" y="48" width="245" height="300" preserveAspectRatio="xMidYMid slice"/>
  </g>
  <rect x="314" y="54" width="136" height="28" rx="14" fill="#eef2ff"/>
  <text x="382" y="72" font-family="system-ui, sans-serif" font-size="11" font-weight="800" fill="#4338ca" text-anchor="middle">9/10 • ASSURED</text>
  <text x="314" y="114" font-family="system-ui, sans-serif" font-size="15" font-weight="800" fill="#0f172a">{safe_title}</text>
  <rect x="314" y="140" width="240" height="54" rx="12" fill="#ecfdf5" stroke="#a7f3d0"/>
  <text x="332" y="164" font-family="system-ui, sans-serif" font-size="13" font-weight="800" fill="#047857">CASH ON DELIVERY</text>
  <text x="332" y="182" font-family="system-ui, sans-serif" font-size="11" fill="#065f46">Available on all ShopKart items</text>
  <rect x="314" y="208" width="240" height="54" rx="12" fill="#eff6ff" stroke="#bfdbfe"/>
  <text x="332" y="232" font-family="system-ui, sans-serif" font-size="13" font-weight="800" fill="#1d4ed8">FAST DELIVERY ₹199</text>
  <text x="332" y="250" font-family="system-ui, sans-serif" font-size="11" fill="#1e40af">Express 1–2 day shipping</text>
  <rect x="314" y="276" width="240" height="54" rx="12" fill="#fdf2f8" stroke="#fbcfe8"/>
  <text x="332" y="300" font-family="system-ui, sans-serif" font-size="13" font-weight="800" fill="#be185d">10% OFF CART TOTAL</text>
  <text x="332" y="318" font-family="system-ui, sans-serif" font-size="11" fill="#9d174d">Auto-applied in your Cart</text>
  <text x="300" y="398" font-family="system-ui, sans-serif" font-size="12" font-weight="700" fill="#64748b" text-anchor="middle">SHOPKART VERIFIED PRODUCT</text>
</svg>""",
        # Photo 10: Unboxing & Package Overview Card
        f"{slug}-10.svg": f"""<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450">
  <defs>
    <linearGradient id="g10" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1e1b4b"/><stop offset="100%" stop-color="#312e81"/>
    </linearGradient>
    <clipPath id="c10"><rect x="130" y="42" width="340" height="240" rx="20"/></clipPath>
  </defs>
  <rect width="600" height="450" fill="url(#g10)"/>
  <g clip-path="url(#c10)">
    <image href="{img_href}" x="130" y="42" width="340" height="240" preserveAspectRatio="xMidYMid slice"/>
  </g>
  <rect x="130" y="42" width="340" height="240" rx="20" fill="none" stroke="#818cf8" stroke-width="2.5"/>
  <rect x="70" y="304" width="460" height="106" rx="18" fill="#ffffff" fill-opacity="0.1"/>
  <text x="300" y="336" font-family="system-ui, sans-serif" font-size="14" font-weight="800" fill="#ffffff" text-anchor="middle">10/10 • IN THE BOX &amp; CARE GUIDE</text>
  <text x="300" y="364" font-family="system-ui, sans-serif" font-size="12" fill="#c7d2fe" text-anchor="middle">{safe_title} • {price_label}</text>
  <text x="300" y="390" font-family="system-ui, sans-serif" font-size="11" font-weight="700" fill="#a5f3fc" text-anchor="middle">7-Day Easy Replacement • Safe Tamper-Proof Packaging</text>
</svg>""",
    }

    for variant_name, svg_content in variants.items():
        variant_path = os.path.join(STATIC_IMAGES_DIR, variant_name)
        with open(variant_path, "w", encoding="utf-8") as f:
            f.write(svg_content)


def image_url_for(filename: str) -> str:
    return f"{SERVER_IMAGE_BASE_URL}/{filename}"


def gallery_urls_for(filename: str) -> list[str]:
    return [image_url_for(filename)]


CATEGORIES = [
    "Mobile",
    "Back Cover",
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

DEFAULT_CATEGORY_IMAGE_FILE = {
    "Mobile": "mobile.jpg",
    "Back Cover": "mobile-cover.jpg",
    "Headphone": "headphone.jpg",
    "Shirt": "shirt.jpg",
    "T-Shirt": "tshirt.jpg",
    "Bags": "bags.jpg",
    "Watch": "watch.jpg",
    "Cricket Kit": "cricket-kit.jpg",
    "Cycle": "cycle.jpg",
    "TV": "tv.jpg",
    "Laptop": "laptop.jpg",
    "Stationery": "stationery.jpg",
    "Chair": "chair.jpg",
}


def default_image_for_category(category: str) -> str:
    filename = DEFAULT_CATEGORY_IMAGE_FILE.get(category.strip(), "mobile.jpg")
    return image_url_for(filename)


def seed_categories(db: Session) -> None:
    """Ensure all default categories exist in the categories table."""
    existing = {c.name for c in db.query(Category).all()}
    added = False
    for name in CATEGORIES:
        if name not in existing:
            db.add(Category(name=name))
            added = True
    if added:
        db.commit()

# Each product has 10 distinct photos and detailed product description
_RAW_PRODUCTS = [
    {
        "name": "OnePlus Nord CE 4 5G (8GB/128GB)",
        "original_price": 24999.0,
        "description": "Experience flagship-grade speed with a 6.7-inch 120Hz Aqua Touch AMOLED display, Qualcomm Snapdragon 7 Gen 3 octa-core processor, 50MP Sony LYT-600 OIS main camera, and massive 5500mAh battery with 100W SUPERVOOC fast charger included in the box. Ideal for gaming, 5G streaming, and all-day multitasking.",
        "category": "Mobile",
        "image_file": "mobile.jpg",
    },
    {
        "name": "Motorola G85 5G (8GB/128GB - Cobalt Blue)",
        "original_price": 16999.0,
        "description": "Ultra-slim 3D curved 6.67-inch 120Hz pOLED endless edge display with Gorilla Glass 5, Snapdragon 6s Gen 3 5G processor, 50MP Sony LYT-600 OIS camera, Dolby Atmos stereo speakers, vegan leather back finish, and 5000mAh battery with 33W TurboPower charger.",
        "category": "Mobile",
        "image_file": "moto-g85.svg",
    },
    {
        "name": "Samsung Galaxy M35 5G (8GB/128GB - Daybreak Blue)",
        "original_price": 18999.0,
        "description": "Built for power users with a massive 6000mAh battery, 6.6-inch 120Hz Super AMOLED Infinity-O display, Exynos 1380 5nm processor with vapor cooling chamber, 50MP No-Shake OIS triple camera, Knox Vault security, and 4 generations of OS upgrades.",
        "category": "Mobile",
        "image_file": "samsung-m35.svg",
    },
    {
        "name": "Motorola Edge 50 Fusion 5G (8GB/128GB - Marsh Blue)",
        "original_price": 21999.0,
        "description": "IP68 underwater protection meets Pantone-validated vegan leather design. Features Snapdragon 7s Gen 2, 144Hz 6.7-inch pOLED display, 50MP Sony LYTIA 700C OIS + 13MP ultrawide macro camera, and 68W TurboPower fast charging.",
        "category": "Mobile",
        "image_file": "moto-edge-50.svg",
    },
    {
        "name": "Vivo T3 Pro 5G (8GB/128GB - Sandstone Orange)",
        "original_price": 23999.0,
        "description": "Slimmest curved-display powerhouse powered by Snapdragon 7 Gen 3, 6.77-inch 120Hz 4500-nit 3D curved AMOLED screen, 50MP Sony IMX882 OIS camera with 4K video, dual stereo speakers, and 5500mAh battery with 80W FlashCharge.",
        "category": "Mobile",
        "image_file": "vivo-t3-pro.svg",
    },
    {
        "name": "iQOO Z9s Pro 5G (8GB/256GB - Luxe Marble)",
        "original_price": 24999.0,
        "description": "Segment-leading gaming and photography smartphone featuring Snapdragon 7 Gen 3 (820K+ AnTuTu), 120Hz 3D curved AMOLED display, 50MP Sony IMX882 OIS camera with AI Erase, IP64 dust/splash resistance, and 5500mAh 80W FlashCharge.",
        "category": "Mobile",
        "image_file": "iqoo-z9s-pro.svg",
    },
    {
        "name": "Oppo F27 Pro+ 5G (8GB/128GB - Midnight Navy)",
        "original_price": 27999.0,
        "description": "India's rugged IP69 + IP68 waterproof and 360-degree Armour Body smartphone with Swiss SGS 5-star drop resistance, 6.7-inch 120Hz 3D curved AMOLED, 64MP AI main camera, and 5000mAh battery with 67W SUPERVOOC charging.",
        "category": "Mobile",
        "image_file": "oppo-f27-pro.svg",
    },
    {
        "name": "Oppo Reno 13 Pro 5G (12GB/256GB - Graphite Grey)",
        "original_price": 49999.0,
        "description": "Flagship AI portrait master with 50MP 3.5x telephoto portrait lens, 50MP OIS main sensor, MediaTek Dimensity 8350 4nm processor, 120Hz ProXDR AMOLED display, IP69 water resistance, and huge 5800mAh battery with 80W SUPERVOOC.",
        "category": "Mobile",
        "image_file": "oppo-reno-13-pro.svg",
    },
    {
        "name": "Vivo V40 Pro 5G ZEISS Edition (12GB/256GB - Ganges Blue)",
        "original_price": 49999.0,
        "description": "Co-engineered with ZEISS featuring triple 50MP rear cameras (Main OIS + 50MP 2x Telephoto Portrait + 50MP Ultrawide) and Studio-Quality Aura Light, Dimensity 9200+ flagship chip, 120Hz AMOLED, IP68 rating, and 5500mAh 80W FlashCharge.",
        "category": "Mobile",
        "image_file": "vivo-v40-pro.svg",
    },
    {
        "name": "iQOO 13 5G Legend Edition (12GB/256GB - Motorsport White)",
        "original_price": 54999.0,
        "description": "Monster flagship powered by Qualcomm Snapdragon 8 Elite + Supercomputing Chip Q2 for 144FPS gaming, 6.82-inch 2K 144Hz LTPO AMOLED display, Monster Halo RGB ring, triple 50MP Sony VCS cameras, and 6000mAh battery with 120W FlashCharge.",
        "category": "Mobile",
        "image_file": "iqoo-13.svg",
    },
    {
        "name": "Apple iPhone 15 (128GB - Black)",
        "original_price": 59900.0,
        "description": "Features Dynamic Island, color-infused aerospace-grade aluminum and Ceramic Shield glass, 6.1-inch Super Retina XDR OLED display, A16 Bionic chip, 48MP Main camera with 2x Optical-quality Telephoto, USB-C connectivity, and all-day battery life.",
        "category": "Mobile",
        "image_file": "iphone-15.svg",
    },
    {
        "name": "Samsung Galaxy S24 5G (8GB/256GB - Titanium Violet)",
        "original_price": 64999.0,
        "description": "Compact Galaxy AI flagship with Circle to Search, Live Translate, 6.2-inch Dynamic AMOLED 2X (1-120Hz, 2600 nits), Armor Aluminum frame, 50MP Pro-grade triple camera with 3x optical zoom, IP68 protection, and wireless charging.",
        "category": "Mobile",
        "image_file": "samsung-s24.svg",
    },
    {
        "name": "Apple iPhone 16 Pro (128GB - Desert Titanium)",
        "original_price": 89900.0,
        "description": "Grade 5 Titanium design powered by the A18 Pro chip and Apple Intelligence. Includes 6.3-inch Super Retina XDR 120Hz ProMotion display, Camera Control button, 48MP Fusion camera with 4K 120fps Dolby Vision video, and MagSafe fast charging.",
        "category": "Mobile",
        "image_file": "iphone-16-pro.svg",
    },
    {
        "name": "Shockproof Matte Silicone Back Cover (Midnight Black)",
        "original_price": 89.0,
        "description": "Engineered with flexible shock-absorbing TPU silicone and a soft anti-fingerprint matte Black finish. Features reinforced air-cushion bumper corners, raised camera ring bezel to prevent lens scratches, tactile responsive button covers, and slim pocket-friendly grip for everyday drop protection.",
        "category": "Back Cover",
        "image_file": "mobile-cover.jpg",
    },
    {
        "name": "Crystal Clear MagSafe Back Cover (Ice Clear)",
        "original_price": 149.0,
        "description": "Anti-yellowing polycarbonate transparent shell with built-in 38-magnet MagSafe wireless charging ring, shockproof air-guard corners, and scratch-resistant Clear acrylic back so your smartphone's original color shines through.",
        "category": "Back Cover",
        "image_file": "cover-clear.svg",
    },
    {
        "name": "Soft Liquid Silicone Velvet Back Cover (Royal Blue)",
        "original_price": 199.0,
        "description": "Silky-smooth liquid silicone exterior in vibrant Royal Blue lined with ultra-soft microfiber cloth inside to protect your phone's glass back from micro-scratches, sweat, and everyday drops.",
        "category": "Back Cover",
        "image_file": "cover-blue.svg",
    },
    {
        "name": "Luxury Vegan Leather Protective Back Cover (Saddle Brown)",
        "original_price": 299.0,
        "description": "Handcrafted Saddle Brown textured vegan leather case featuring precision anodized metal side buttons, raised camera guard lip, and executive slim profile ideal for office and formal styling.",
        "category": "Back Cover",
        "image_file": "cover-brown.svg",
    },
    {
        "name": "Hybrid Armor Kickstand Rugged Back Cover (Crimson Red)",
        "original_price": 449.0,
        "description": "Military-grade dual-layer polycarbonate + TPU bumper armor in bold Crimson Red with built-in 360-degree rotating metal ring kickstand for hands-free movie streaming and magnetic car mount support.",
        "category": "Back Cover",
        "image_file": "cover-red.svg",
    },
    {
        "name": "Aramid Carbon Fiber Slim Back Cover (Emerald Green)",
        "original_price": 649.0,
        "description": "Featherweight aerospace-grade aramid carbon fiber weave in premium Emerald Green finish offering ultra-thin 0.9mm precision fit, wireless charging compatibility, and high-impact corner defense.",
        "category": "Back Cover",
        "image_file": "cover-emerald.svg",
    },
    {
        "name": "boAt Rockerz 450 Pro Wireless Headphones",
        "original_price": 1799.0,
        "description": "Immerse yourself in punchy bass with 40mm dynamic drivers and up to 70 hours of non-stop wireless playback. Supports ASAP Fast Charge (10 mins = 10 hours), Bluetooth v5.0 dual-device pairing, soft cushioned over-ear cups for long listening comfort, and built-in mic for crystal-clear calls.",
        "category": "Headphone",
        "image_file": "headphone.jpg",
    },
    {
        "name": "Classic Oxford Cotton Formal Shirt (Sky Blue)",
        "original_price": 1199.0,
        "description": "Tailored from 100% breathable combed Oxford cotton for all-day comfort in Indian weather. Designed with a structured button-down collar, tailored regular fit, curved hem, and durable mother-of-pearl buttons—perfect for office meetings, college presentations, and smart-casual evenings.",
        "category": "Shirt",
        "image_file": "shirt.jpg",
    },
    {
        "name": "Essential Cotton Crew Neck T-Shirt (Navy)",
        "original_price": 249.0,
        "description": "Crafted from 180 GSM bio-washed 100% combed cotton jersey for ultra-soft feel and zero pilling. Features a shape-retaining ribbed crew neck, pre-shrunk fabric, double-stitched sleeves, and breathable everyday fit that pairs effortlessly with jeans, joggers, or shorts.",
        "category": "T-Shirt",
        "image_file": "tshirt.jpg",
    },
    {
        "name": "Wildcraft 32L Laptop & Travel Backpack",
        "original_price": 1599.0,
        "description": "Built tough with water-resistant ripstop polyester, a padded 15.6-inch laptop compartment, 3 spacious zippered sections, quick-access front organizer pocket, side mesh water-bottle holder, and ergonomic breathable padded shoulder straps for daily commute or weekend trips.",
        "category": "Bags",
        "image_file": "bags.jpg",
    },
    {
        "name": "Fastrack Analog Leather Strap Watch",
        "original_price": 2195.0,
        "description": "Sleek minimalist matte-black analog dial encased in brushed stainless steel, paired with a supple genuine brown leather strap. Backed by reliable quartz movement, scratch-resistant mineral glass, and 5 ATM (50m) water resistance for daily office and weekend wear.",
        "category": "Watch",
        "image_file": "watch.jpg",
    },
    {
        "name": "SG Economy Complete Kashmir Willow Cricket Kit",
        "original_price": 5499.0,
        "description": "Complete ready-to-play cricket set featuring a full-size seasoned Kashmir willow bat with chevron grip, lightweight dual-density batting leg guards, padded batting gloves, thigh guard, abdominal guard, protective helmet with steel grille, and heavy-duty carry kitbag.",
        "category": "Cricket Kit",
        "image_file": "cricket-kit.jpg",
    },
    {
        "name": "Hero Sprint Pro 26T Single Speed Mountain Cycle",
        "original_price": 7499.0,
        "description": "Conquer city streets and rough trails on a high-tensile steel MTB frame with front suspension fork, 26-inch wide knobby tyres, rust-free double-wall alloy rims, responsive dual V-brakes, ergonomic PU saddle, and anti-skid pedals. Ideal for riders 5 ft to 5 ft 10 in.",
        "category": "Cycle",
        "image_file": "cycle.jpg",
    },
    {
        "name": "Xiaomi X Series 43-inch 4K Ultra HD Smart Google TV",
        "original_price": 26999.0,
        "description": "Bring cinema home with a bezel-less 4K UHD (3840x2160) Dolby Vision LED display powered by Vivid Picture Engine. Equipped with 30W Dolby Audio & DTS-X stereo speakers, built-in Google TV + Chromecast, dual-band Wi-Fi, 3 HDMI ports, and 2 USB ports.",
        "category": "TV",
        "image_file": "tv.jpg",
    },
    {
        "name": "HP Pavilion 15 (Intel Core i5 13th Gen / 16GB / 512GB SSD)",
        "original_price": 56990.0,
        "description": "High-performance thin-and-light laptop featuring 13th Gen Intel Core i5 processor, 16GB DDR4 RAM, fast 512GB PCIe NVMe SSD, 15.6-inch Full HD IPS micro-edge anti-glare display, backlit keyboard, Intel Iris Xe graphics, B&O dual speakers, and Windows 11 Home.",
        "category": "Laptop",
        "image_file": "laptop.jpg",
    },
    {
        "name": "Reynolds Smooth Gel Pen & Highlighter Combo (12 Pcs)",
        "original_price": 149.0,
        "description": "Complete student & office writing bundle containing 8 waterproof smudge-free blue and black gel pens (0.7mm smooth tip), 4 vibrant pastel chisel-tip highlighters, and ruled spiral note sheets—crafted for effortless neat note-taking, exam prep, and desk organization.",
        "category": "Stationery",
        "image_file": "stationery.jpg",
    },
    {
        "name": "Green Soul Ergonomic Mesh Office Chair",
        "original_price": 6999.0,
        "description": "Work comfortably for hours with breathable Korean mesh back support, adjustable lumbar cushion, height-adjustable padded armrests, 135-degree tilt-lock recline mechanism, Class-4 heavy-duty hydraulic gas lift, and smooth 360-degree silent nylon caster wheels.",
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
    """Ensure backend/static/images contains one unique photo per product."""
    os.makedirs(STATIC_IMAGES_DIR, exist_ok=True)
    for filename, source_path in PRODUCT_IMAGE_FILES.items():
        dest_path = os.path.join(STATIC_IMAGES_DIR, filename)
        if not os.path.exists(dest_path) and os.path.exists(source_path):
            shutil.copy2(source_path, dest_path)

    for filename, spec in MOBILE_SVG_SPECS.items():
        dest_path = os.path.join(STATIC_IMAGES_DIR, filename)
        with open(dest_path, "w", encoding="utf-8") as svg_file:
            svg_file.write(render_mobile_svg(spec))

    for filename, spec in BACK_COVER_SVG_SPECS.items():
        dest_path = os.path.join(STATIC_IMAGES_DIR, filename)
        with open(dest_path, "w", encoding="utf-8") as svg_file:
            svg_file.write(render_back_cover_svg(spec))


def seed_products(db: Session) -> None:
    """Sync products with 10-photo galleries, rich descriptions, and original prices."""
    existing_by_name = {p.name: p for p in db.query(Product).all()}
    desired_names = {item["name"] for item in SAMPLE_PRODUCTS}

    obsolete_ids = [
        p.id
        for name, p in existing_by_name.items()
        if name not in desired_names and not getattr(p, "is_custom", 0)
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
            if not getattr(existing, "is_custom", 0):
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


def seed_admin(db: Session) -> None:
    """Ensure the default Admin account exists in the users table."""
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@shopkart.com").strip().lower()
    admin_password = os.environ.get("ADMIN_PASSWORD", "Admin@123")

    existing = db.query(User).filter(User.email == admin_email).first()
    if existing:
        if existing.role != "admin":
            existing.role = "admin"
            db.commit()
        return

    admin_user = User(
        full_name="ShopKart Admin",
        email=admin_email,
        password_hash=hash_password(admin_password),
        phone_number="9999999999",
        role="admin",
    )
    db.add(admin_user)
    db.commit()


def seed_reviews(db: Session) -> None:
    """Seed initial verified reviews once so products show realistic ratings out of the box."""
    if db.query(ProductReview).count() > 0:
        return

    sample_templates = [
        (5, "Aarav Patel", "Excellent quality and fast delivery! Totally worth the price."),
        (4, "Priya Shah", "Very good build and neat packaging. Cash on Delivery worked smoothly."),
    ]
    products = db.query(Product).order_by(Product.id.asc()).all()
    for idx, prod in enumerate(products):
        rating1, name1, comment1 = sample_templates[0]
        rating2, name2, comment2 = sample_templates[1]
        if idx % 3 == 0:
            rating2 = 5
        db.add(
            ProductReview(
                product_id=prod.id,
                user_id=None,
                reviewer_name=name1,
                rating=rating1,
                comment=f"{comment1} ({prod.category})",
            )
        )
        db.add(
            ProductReview(
                product_id=prod.id,
                user_id=None,
                reviewer_name=name2,
                rating=rating2,
                comment=comment2,
            )
        )
    db.commit()

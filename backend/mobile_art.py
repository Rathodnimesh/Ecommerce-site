import html


def render_mobile_svg(spec: dict) -> str:
    """Render a distinct, high-contrast studio smartphone SVG product visual."""
    brand = html.escape(spec["brand"])
    model = html.escape(spec["model"])
    price_label = html.escape(spec["price_label"])
    bg1, bg2 = spec["bg_colors"]
    body1, body2 = spec["body_colors"]
    scr1, scr2 = spec["screen_colors"]
    accent = spec["accent"]
    camera_style = spec["camera_style"]

    # Distinct rear camera modules rendered on the right (back-view) handset
    if camera_style == "apple_pro_triple":
        camera_svg = f"""
        <rect x="314" y="88" width="62" height="62" rx="16" fill="{body2}" stroke="#ffffff" stroke-opacity="0.28" stroke-width="1.5"/>
        <circle cx="332" cy="106" r="10" fill="#0f172a" stroke="#94a3b8" stroke-width="2"/>
        <circle cx="332" cy="106" r="4.5" fill="#38bdf8" fill-opacity="0.55"/>
        <circle cx="332" cy="132" r="10" fill="#0f172a" stroke="#94a3b8" stroke-width="2"/>
        <circle cx="332" cy="132" r="4.5" fill="#38bdf8" fill-opacity="0.55"/>
        <circle cx="358" cy="119" r="10" fill="#0f172a" stroke="#94a3b8" stroke-width="2"/>
        <circle cx="358" cy="119" r="4.5" fill="#38bdf8" fill-opacity="0.55"/>
        <circle cx="358" cy="100" r="3.5" fill="#fef3c7"/>"""
    elif camera_style == "apple_diagonal":
        camera_svg = f"""
        <rect x="314" y="88" width="56" height="56" rx="15" fill="{body2}" stroke="#ffffff" stroke-opacity="0.25" stroke-width="1.5"/>
        <circle cx="330" cy="104" r="9.5" fill="#0f172a" stroke="#94a3b8" stroke-width="2"/>
        <circle cx="330" cy="104" r="4" fill="#60a5fa" fill-opacity="0.6"/>
        <circle cx="354" cy="128" r="9.5" fill="#0f172a" stroke="#94a3b8" stroke-width="2"/>
        <circle cx="354" cy="128" r="4" fill="#60a5fa" fill-opacity="0.6"/>
        <circle cx="354" cy="104" r="3.2" fill="#fef08a"/>"""
    elif camera_style == "samsung_vertical":
        camera_svg = """
        <circle cx="330" cy="104" r="9" fill="#090d16" stroke="#cbd5e1" stroke-width="1.8"/>
        <circle cx="330" cy="104" r="4" fill="#818cf8" fill-opacity="0.65"/>
        <circle cx="330" cy="128" r="9" fill="#090d16" stroke="#cbd5e1" stroke-width="1.8"/>
        <circle cx="330" cy="128" r="4" fill="#818cf8" fill-opacity="0.65"/>
        <circle cx="330" cy="152" r="9" fill="#090d16" stroke="#cbd5e1" stroke-width="1.8"/>
        <circle cx="330" cy="152" r="4" fill="#818cf8" fill-opacity="0.65"/>
        <circle cx="350" cy="116" r="3" fill="#fef08a"/>"""
    elif camera_style == "vivo_aura":
        camera_svg = f"""
        <circle cx="372" cy="134" r="34" fill="#0f172a" stroke="{accent}" stroke-width="2.5"/>
        <circle cx="362" cy="122" r="9" fill="#1e293b" stroke="#94a3b8" stroke-width="1.5"/>
        <circle cx="384" cy="122" r="9" fill="#1e293b" stroke="#94a3b8" stroke-width="1.5"/>
        <circle cx="372" cy="144" r="9" fill="#1e293b" stroke="#94a3b8" stroke-width="1.5"/>
        <circle cx="372" cy="176" r="8" fill="none" stroke="#fef08a" stroke-width="2.4"/>"""
    elif camera_style == "oppo_cosmos":
        camera_svg = f"""
        <rect x="316" y="88" width="44" height="82" rx="22" fill="#0f172a" stroke="{accent}" stroke-width="2"/>
        <circle cx="338" cy="108" r="11" fill="#1e293b" stroke="#e2e8f0" stroke-width="1.6"/>
        <circle cx="338" cy="108" r="4.5" fill="#38bdf8" fill-opacity="0.65"/>
        <circle cx="338" cy="136" r="10" fill="#1e293b" stroke="#cbd5e1" stroke-width="1.5"/>
        <circle cx="338" cy="158" r="4" fill="#fde68a"/>"""
    elif camera_style == "iqoo_motorsport":
        camera_svg = f"""
        <rect x="352" y="74" width="6" height="296" fill="#ef4444" fill-opacity="0.88"/>
        <rect x="360" y="74" width="6" height="296" fill="#0f172a" fill-opacity="0.88"/>
        <rect x="368" y="74" width="6" height="296" fill="#2563eb" fill-opacity="0.88"/>
        <rect x="316" y="90" width="56" height="56" rx="14" fill="#0f172a" stroke="{accent}" stroke-width="2"/>
        <circle cx="333" cy="108" r="8.5" fill="#1e293b" stroke="#cbd5e1" stroke-width="1.5"/>
        <circle cx="355" cy="108" r="8.5" fill="#1e293b" stroke="#cbd5e1" stroke-width="1.5"/>
        <circle cx="344" cy="128" r="8.5" fill="#1e293b" stroke="#cbd5e1" stroke-width="1.5"/>"""
    else:  # moto_island
        camera_svg = f"""
        <rect x="314" y="88" width="52" height="58" rx="14" fill="{body2}" stroke="{accent}" stroke-width="1.8"/>
        <circle cx="330" cy="105" r="8.5" fill="#0f172a" stroke="#e2e8f0" stroke-width="1.5"/>
        <circle cx="350" cy="105" r="8.5" fill="#0f172a" stroke="#e2e8f0" stroke-width="1.5"/>
        <circle cx="330" cy="128" r="8" fill="#0f172a" stroke="#cbd5e1" stroke-width="1.4"/>
        <circle cx="350" cy="128" r="3.5" fill="#fef08a"/>"""

    is_apple = camera_style.startswith("apple")
    notch_svg = (
        '<rect x="223" y="92" width="44" height="10" rx="5" fill="#020617"/>'
        if is_apple
        else '<circle cx="245" cy="96" r="4" fill="#020617"/>'
    )

    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450">
  <defs>
    <linearGradient id="studioBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="{bg1}"/>
      <stop offset="100%" stop-color="{bg2}"/>
    </linearGradient>
    <linearGradient id="phoneBack" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="{body1}"/>
      <stop offset="100%" stop-color="{body2}"/>
    </linearGradient>
    <linearGradient id="phoneScreen" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="{scr1}"/>
      <stop offset="100%" stop-color="{scr2}"/>
    </linearGradient>
  </defs>

  <rect width="600" height="450" fill="url(#studioBg)"/>
  <ellipse cx="300" cy="392" rx="185" ry="20" fill="#0f172a" fill-opacity="0.14"/>

  <!-- Back View Handset -->
  <rect x="298" y="72" width="150" height="300" rx="26" fill="url(#phoneBack)" stroke="#ffffff" stroke-opacity="0.45" stroke-width="2"/>
  {camera_svg}
  <text x="373" y="330" font-family="system-ui, sans-serif" font-size="13" font-weight="800" fill="#ffffff" fill-opacity="0.72" text-anchor="middle" letter-spacing="2">{brand.upper()}</text>

  <!-- Front View Handset -->
  <rect x="162" y="76" width="166" height="306" rx="28" fill="#090d16" stroke="{accent}" stroke-width="2.5"/>
  <rect x="170" y="84" width="150" height="290" rx="22" fill="url(#phoneScreen)"/>
  <circle cx="245" cy="210" r="68" fill="#ffffff" fill-opacity="0.14"/>
  <circle cx="220" cy="260" r="48" fill="#ffffff" fill-opacity="0.1"/>
  {notch_svg}
  <text x="245" y="198" font-family="system-ui, sans-serif" font-size="11" font-weight="800" fill="#ffffff" fill-opacity="0.88" text-anchor="middle" letter-spacing="1.8">{brand.upper()}</text>
  <text x="245" y="220" font-family="system-ui, sans-serif" font-size="13" font-weight="800" fill="#ffffff" text-anchor="middle">{model}</text>
  <rect x="200" y="242" width="90" height="24" rx="12" fill="#0f172a" fill-opacity="0.55"/>
  <text x="245" y="258" font-family="system-ui, sans-serif" font-size="11" font-weight="800" fill="#fde047" text-anchor="middle">{price_label}</text>
  <rect x="220" y="362" width="50" height="4" rx="2" fill="#ffffff" fill-opacity="0.6"/>

  <!-- Top Brand Pill -->
  <rect x="26" y="24" width="142" height="30" rx="15" fill="#0f172a" fill-opacity="0.85"/>
  <text x="97" y="43" font-family="system-ui, sans-serif" font-size="11" font-weight="800" fill="#fde047" text-anchor="middle">5G • {brand.upper()}</text>
</svg>
"""

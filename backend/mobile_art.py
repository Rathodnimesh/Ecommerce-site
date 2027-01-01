import html


def _camera_module(camera_style: str, body2: str, accent: str, ox: int = 0, oy: int = 0) -> str:
    """Render distinct rear camera hardware per smartphone brand."""
    if camera_style == "apple_pro_triple":
        return f"""
        <g transform="translate({ox},{oy})">
          <rect x="0" y="0" width="66" height="66" rx="18" fill="{body2}" stroke="#ffffff" stroke-opacity="0.32" stroke-width="1.6"/>
          <circle cx="19" cy="19" r="10.5" fill="#090d16" stroke="#cbd5e1" stroke-width="2"/>
          <circle cx="19" cy="19" r="4.5" fill="#38bdf8" fill-opacity="0.6"/>
          <circle cx="19" cy="46" r="10.5" fill="#090d16" stroke="#cbd5e1" stroke-width="2"/>
          <circle cx="19" cy="46" r="4.5" fill="#38bdf8" fill-opacity="0.6"/>
          <circle cx="46" cy="32" r="10.5" fill="#090d16" stroke="#cbd5e1" stroke-width="2"/>
          <circle cx="46" cy="32" r="4.5" fill="#38bdf8" fill-opacity="0.6"/>
          <circle cx="46" cy="13" r="3.5" fill="#fef3c7"/>
        </g>"""
    if camera_style == "apple_diagonal":
        return f"""
        <g transform="translate({ox},{oy})">
          <rect x="0" y="0" width="58" height="58" rx="16" fill="{body2}" stroke="#ffffff" stroke-opacity="0.28" stroke-width="1.5"/>
          <circle cx="17" cy="17" r="9.5" fill="#090d16" stroke="#94a3b8" stroke-width="2"/>
          <circle cx="17" cy="17" r="4" fill="#60a5fa" fill-opacity="0.65"/>
          <circle cx="41" cy="41" r="9.5" fill="#090d16" stroke="#94a3b8" stroke-width="2"/>
          <circle cx="41" cy="41" r="4" fill="#60a5fa" fill-opacity="0.65"/>
          <circle cx="41" cy="17" r="3.2" fill="#fef08a"/>
        </g>"""
    if camera_style == "samsung_vertical":
        return f"""
        <g transform="translate({ox},{oy})">
          <circle cx="14" cy="14" r="9.5" fill="#090d16" stroke="#e2e8f0" stroke-width="2"/>
          <circle cx="14" cy="14" r="4" fill="#a78bfa" fill-opacity="0.7"/>
          <circle cx="14" cy="39" r="9.5" fill="#090d16" stroke="#e2e8f0" stroke-width="2"/>
          <circle cx="14" cy="39" r="4" fill="#a78bfa" fill-opacity="0.7"/>
          <circle cx="14" cy="64" r="9.5" fill="#090d16" stroke="#e2e8f0" stroke-width="2"/>
          <circle cx="14" cy="64" r="4" fill="#a78bfa" fill-opacity="0.7"/>
          <circle cx="34" cy="26" r="3" fill="#fef08a"/>
        </g>"""
    if camera_style == "vivo_aura":
        return f"""
        <g transform="translate({ox},{oy})">
          <circle cx="34" cy="34" r="34" fill="#090d16" stroke="{accent}" stroke-width="2.5"/>
          <circle cx="24" cy="23" r="9" fill="#1e293b" stroke="#94a3b8" stroke-width="1.5"/>
          <circle cx="45" cy="23" r="9" fill="#1e293b" stroke="#94a3b8" stroke-width="1.5"/>
          <circle cx="34" cy="45" r="9" fill="#1e293b" stroke="#94a3b8" stroke-width="1.5"/>
          <text x="34" y="37" font-family="system-ui, sans-serif" font-size="6.5" font-weight="800" fill="#bae6fd" text-anchor="middle">ZEISS</text>
          <circle cx="34" cy="79" r="8.5" fill="none" stroke="#fef08a" stroke-width="2.6"/>
        </g>"""
    if camera_style == "oppo_cosmos":
        return f"""
        <g transform="translate({ox},{oy})">
          <rect x="0" y="0" width="48" height="86" rx="24" fill="#090d16" stroke="{accent}" stroke-width="2"/>
          <circle cx="24" cy="21" r="11" fill="#1e293b" stroke="#e2e8f0" stroke-width="1.6"/>
          <circle cx="24" cy="21" r="4.5" fill="#38bdf8" fill-opacity="0.7"/>
          <circle cx="24" cy="50" r="10" fill="#1e293b" stroke="#cbd5e1" stroke-width="1.5"/>
          <circle cx="24" cy="72" r="4" fill="#fde68a"/>
        </g>"""
    if camera_style == "iqoo_motorsport":
        return f"""
        <g transform="translate({ox},{oy})">
          <rect x="34" y="-16" width="6" height="292" fill="#ef4444" fill-opacity="0.88"/>
          <rect x="42" y="-16" width="6" height="292" fill="#0f172a" fill-opacity="0.88"/>
          <rect x="50" y="-16" width="6" height="292" fill="#2563eb" fill-opacity="0.88"/>
          <rect x="0" y="0" width="58" height="58" rx="14" fill="#090d16" stroke="{accent}" stroke-width="2.2"/>
          <circle cx="17" cy="18" r="8.5" fill="#1e293b" stroke="#cbd5e1" stroke-width="1.5"/>
          <circle cx="41" cy="18" r="8.5" fill="#1e293b" stroke="#cbd5e1" stroke-width="1.5"/>
          <circle cx="29" cy="39" r="8.5" fill="#1e293b" stroke="#cbd5e1" stroke-width="1.5"/>
        </g>"""
    return f"""
    <g transform="translate({ox},{oy})">
      <rect x="0" y="0" width="54" height="60" rx="15" fill="{body2}" stroke="{accent}" stroke-width="1.8"/>
      <circle cx="17" cy="17" r="8.5" fill="#090d16" stroke="#e2e8f0" stroke-width="1.5"/>
      <circle cx="37" cy="17" r="8.5" fill="#090d16" stroke="#e2e8f0" stroke-width="1.5"/>
      <circle cx="17" cy="41" r="8" fill="#090d16" stroke="#cbd5e1" stroke-width="1.4"/>
      <circle cx="37" cy="41" r="3.5" fill="#fef08a"/>
    </g>"""


def render_mobile_svg(spec: dict) -> str:
    """Render a distinct studio smartphone SVG using 4 visually varied compositions."""
    brand = html.escape(spec["brand"])
    model = html.escape(spec["model"])
    price_label = html.escape(spec["price_label"])
    tagline = html.escape(spec.get("tagline", "5G SMARTPHONE"))
    bg1, bg2 = spec["bg_colors"]
    body1, body2 = spec["body_colors"]
    scr1, scr2 = spec["screen_colors"]
    accent = spec["accent"]
    camera_style = spec["camera_style"]
    layout_style = spec.get("layout_style", "dual_showcase")

    is_apple = camera_style.startswith("apple")
    notch = (
        '<rect x="53" y="14" width="44" height="10" rx="5" fill="#020617"/>'
        if is_apple
        else '<circle cx="75" cy="18" r="4" fill="#020617"/>'
    )

    if layout_style == "hero_tilt":
        cam = _camera_module(camera_style, body2, accent, 16, 16)
        scene = f"""
        <ellipse cx="300" cy="402" rx="205" ry="20" fill="#0f172a" fill-opacity="0.16"/>
        <circle cx="445" cy="125" r="95" fill="{accent}" fill-opacity="0.18"/>
        <g transform="translate(310, 68) rotate(8 75 155)">
          <rect x="0" y="0" width="152" height="304" rx="28" fill="url(#phoneBack)" stroke="#ffffff" stroke-opacity="0.5" stroke-width="2"/>
          {cam}
          <text x="76" y="264" font-family="system-ui, sans-serif" font-size="13" font-weight="800" fill="#ffffff" fill-opacity="0.78" text-anchor="middle" letter-spacing="2">{brand.upper()}</text>
        </g>
        <g transform="translate(148, 66) rotate(-7 78 158)">
          <rect x="0" y="0" width="164" height="312" rx="30" fill="#090d16" stroke="{accent}" stroke-width="2.6"/>
          <rect x="7" y="7" width="150" height="298" rx="24" fill="url(#phoneScreen)"/>
          <polygon points="7,190 157,115 157,260 7,290" fill="#ffffff" fill-opacity="0.12"/>
          {notch}
          <text x="82" y="138" font-family="system-ui, sans-serif" font-size="11" font-weight="800" fill="#ffffff" fill-opacity="0.88" text-anchor="middle" letter-spacing="2">{brand.upper()}</text>
          <text x="82" y="162" font-family="system-ui, sans-serif" font-size="14" font-weight="900" fill="#ffffff" text-anchor="middle">{model}</text>
          <rect x="34" y="182" width="96" height="26" rx="13" fill="#090d16" fill-opacity="0.65"/>
          <text x="82" y="199" font-family="system-ui, sans-serif" font-size="12" font-weight="800" fill="#fde047" text-anchor="middle">{price_label}</text>
        </g>"""
    elif layout_style == "macro_camera":
        cam = _camera_module(camera_style, body2, accent, 46, 46)
        scene = f"""
        <rect x="38" y="88" width="235" height="295" rx="28" fill="url(#phoneBack)" stroke="{accent}" stroke-width="2.4"/>
        {cam}
        <text x="155" y="346" font-family="system-ui, sans-serif" font-size="14" font-weight="800" fill="#ffffff" fill-opacity="0.82" text-anchor="middle" letter-spacing="2">{brand.upper()}</text>
        <g transform="translate(310, 62)">
          <rect x="0" y="0" width="164" height="318" rx="30" fill="#090d16" stroke="{accent}" stroke-width="2.6"/>
          <rect x="7" y="7" width="150" height="304" rx="24" fill="url(#phoneScreen)"/>
          <circle cx="82" cy="145" r="56" fill="#ffffff" fill-opacity="0.14"/>
          {notch}
          <text x="82" y="126" font-family="system-ui, sans-serif" font-size="11" font-weight="800" fill="#ffffff" fill-opacity="0.86" text-anchor="middle" letter-spacing="1.8">{brand.upper()}</text>
          <text x="82" y="150" font-family="system-ui, sans-serif" font-size="14" font-weight="900" fill="#ffffff" text-anchor="middle">{model}</text>
          <rect x="34" y="170" width="96" height="26" rx="13" fill="#090d16" fill-opacity="0.6"/>
          <text x="82" y="187" font-family="system-ui, sans-serif" font-size="12" font-weight="800" fill="#fde047" text-anchor="middle">{price_label}</text>
          <text x="82" y="255" font-family="system-ui, sans-serif" font-size="10" font-weight="700" fill="#ffffff" fill-opacity="0.85" text-anchor="middle">{tagline}</text>
        </g>"""
    elif layout_style == "gaming_badge":
        cam = _camera_module(camera_style, body2, accent, 18, 18)
        scene = f"""
        <path d="M0 320 L600 180 L600 450 L0 450 Z" fill="#0f172a" fill-opacity="0.08"/>
        <rect x="64" y="88" width="230" height="270" rx="24" fill="#ffffff" fill-opacity="0.86" stroke="{accent}" stroke-width="2"/>
        <text x="84" y="128" font-family="system-ui, sans-serif" font-size="11" font-weight="800" fill="{body2}" letter-spacing="1.5">{brand.upper()}</text>
        <text x="84" y="156" font-family="system-ui, sans-serif" font-size="18" font-weight="900" fill="#0f172a">{model}</text>
        <rect x="84" y="176" width="128" height="32" rx="10" fill="{body2}"/>
        <text x="148" y="197" font-family="system-ui, sans-serif" font-size="14" font-weight="800" fill="#fde047" text-anchor="middle">{price_label}</text>
        <text x="84" y="242" font-family="system-ui, sans-serif" font-size="12" font-weight="700" fill="#334155">{tagline}</text>
        <text x="84" y="268" font-family="system-ui, sans-serif" font-size="11" font-weight="600" fill="#64748b">5G Dual SIM • Fast Charge</text>
        <text x="84" y="292" font-family="system-ui, sans-serif" font-size="11" font-weight="600" fill="#64748b">1 Year Brand Warranty</text>
        <g transform="translate(302, 70)">
          <rect x="0" y="0" width="150" height="302" rx="26" fill="url(#phoneBack)" stroke="#ffffff" stroke-opacity="0.5" stroke-width="2"/>
          {cam}
        </g>
        <g transform="translate(396, 90)">
          <rect x="0" y="0" width="152" height="296" rx="26" fill="#090d16" stroke="{accent}" stroke-width="2.4"/>
          <rect x="6" y="6" width="140" height="284" rx="21" fill="url(#phoneScreen)"/>
          <circle cx="76" cy="145" r="46" fill="#ffffff" fill-opacity="0.16"/>
          {notch}
          <text x="76" y="150" font-family="system-ui, sans-serif" font-size="13" font-weight="900" fill="#ffffff" text-anchor="middle">{model}</text>
        </g>"""
    else:  # dual_showcase
        cam = _camera_module(camera_style, body2, accent, 16, 16)
        scene = f"""
        <ellipse cx="300" cy="396" rx="190" ry="20" fill="#0f172a" fill-opacity="0.14"/>
        <g transform="translate(298, 72)">
          <rect x="0" y="0" width="150" height="300" rx="26" fill="url(#phoneBack)" stroke="#ffffff" stroke-opacity="0.45" stroke-width="2"/>
          {cam}
          <text x="75" y="258" font-family="system-ui, sans-serif" font-size="13" font-weight="800" fill="#ffffff" fill-opacity="0.72" text-anchor="middle" letter-spacing="2">{brand.upper()}</text>
        </g>
        <g transform="translate(162, 76)">
          <rect x="0" y="0" width="166" height="306" rx="28" fill="#090d16" stroke="{accent}" stroke-width="2.5"/>
          <rect x="8" y="8" width="150" height="290" rx="22" fill="url(#phoneScreen)"/>
          <circle cx="83" cy="134" r="68" fill="#ffffff" fill-opacity="0.14"/>
          <circle cx="58" cy="184" r="48" fill="#ffffff" fill-opacity="0.1"/>
          {notch}
          <text x="83" y="122" font-family="system-ui, sans-serif" font-size="11" font-weight="800" fill="#ffffff" fill-opacity="0.88" text-anchor="middle" letter-spacing="1.8">{brand.upper()}</text>
          <text x="83" y="144" font-family="system-ui, sans-serif" font-size="13" font-weight="800" fill="#ffffff" text-anchor="middle">{model}</text>
          <rect x="38" y="166" width="90" height="24" rx="12" fill="#0f172a" fill-opacity="0.55"/>
          <text x="83" y="182" font-family="system-ui, sans-serif" font-size="11" font-weight="800" fill="#fde047" text-anchor="middle">{price_label}</text>
          <rect x="58" y="286" width="50" height="4" rx="2" fill="#ffffff" fill-opacity="0.6"/>
        </g>"""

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
  {scene}
  <rect x="24" y="22" width="166" height="28" rx="14" fill="#0f172a" fill-opacity="0.86"/>
  <text x="107" y="40" font-family="system-ui, sans-serif" font-size="11" font-weight="800" fill="#fde047" text-anchor="middle">{brand.upper()} • {tagline}</text>
</svg>
"""


def render_back_cover_svg(spec: dict) -> str:
    """Render distinct colorful Back Cover studio illustrations across budgets."""
    title = html.escape(spec["title"])
    color_name = html.escape(spec["color_name"])
    price_label = html.escape(spec["price_label"])
    bg1, bg2 = spec["bg_colors"]
    case1, case2 = spec["case_colors"]
    accent = spec["accent"]
    style = spec["style"]

    feature_svg = ""
    if style == "magsafe":
        feature_svg = f"""
        <circle cx="300" cy="242" r="46" fill="none" stroke="#ffffff" stroke-width="7" stroke-opacity="0.88"/>
        <rect x="296" y="294" width="8" height="24" rx="4" fill="#ffffff" fill-opacity="0.88"/>"""
    elif style == "kickstand":
        feature_svg = f"""
        <rect x="248" y="218" width="104" height="72" rx="14" fill="#0f172a" fill-opacity="0.45" stroke="{accent}" stroke-width="2"/>
        <circle cx="300" cy="254" r="24" fill="none" stroke="{accent}" stroke-width="4"/>
        <line x1="256" y1="306" x2="344" y2="306" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>"""
    elif style == "leather":
        feature_svg = f"""
        <rect x="226" y="74" width="148" height="302" rx="26" fill="none" stroke="{accent}" stroke-width="1.5" stroke-dasharray="5 4"/>
        <rect x="262" y="316" width="76" height="22" rx="8" fill="#0f172a" fill-opacity="0.45"/>
        <text x="300" y="331" font-family="system-ui, sans-serif" font-size="10" font-weight="800" fill="#fde68a" text-anchor="middle">LEATHER</text>"""
    elif style == "carbon":
        feature_svg = f"""
        <path d="M235 190 L365 250 M235 230 L365 290 M235 270 L365 330 M235 310 L365 370" stroke="#ffffff" stroke-opacity="0.14" stroke-width="4"/>
        <circle cx="300" cy="245" r="32" fill="none" stroke="{accent}" stroke-width="2.5" stroke-dasharray="6 4"/>"""
    else:  # silicone
        feature_svg = """
        <circle cx="300" cy="246" r="14" fill="#ffffff" fill-opacity="0.22"/>"""

    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450">
  <defs>
    <linearGradient id="covBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="{bg1}"/>
      <stop offset="100%" stop-color="{bg2}"/>
    </linearGradient>
    <linearGradient id="covBody" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="{case1}"/>
      <stop offset="100%" stop-color="{case2}"/>
    </linearGradient>
  </defs>
  <rect width="600" height="450" fill="url(#covBg)"/>
  <ellipse cx="300" cy="404" rx="145" ry="18" fill="#0f172a" fill-opacity="0.16"/>

  <!-- Protective Case Shell -->
  <rect x="214" y="60" width="172" height="330" rx="34" fill="url(#covBody)" stroke="{accent}" stroke-width="4"/>
  <!-- Reinforced Camera Cutout & Raised Lip -->
  <rect x="232" y="78" width="66" height="68" rx="18" fill="#0f172a" fill-opacity="0.82" stroke="{accent}" stroke-width="2.5"/>
  <circle cx="252" cy="98" r="9" fill="#334155"/>
  <circle cx="278" cy="98" r="9" fill="#334155"/>
  <circle cx="252" cy="124" r="9" fill="#334155"/>
  {feature_svg}

  <!-- Badges -->
  <rect x="26" y="24" width="178" height="30" rx="15" fill="#0f172a" fill-opacity="0.86"/>
  <text x="115" y="43" font-family="system-ui, sans-serif" font-size="11" font-weight="800" fill="#fde047" text-anchor="middle">BACK COVER • {color_name.upper()}</text>

  <rect x="414" y="24" width="158" height="30" rx="15" fill="#0f172a" fill-opacity="0.86"/>
  <text x="493" y="43" font-family="system-ui, sans-serif" font-size="11" font-weight="800" fill="#ffffff" text-anchor="middle">{title.upper()} • {price_label}</text>
</svg>
"""

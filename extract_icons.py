"""Extrait les 31 pictogrammes vectoriels officiels du manuel PDF Electrolux EOD6P46X
et genere icons.js avec les traces SVG exactes normalisees dans viewBox="0 0 32 32".

Execution : python3 extract_icons.py
Dependance : PyMuPDF (fitz)
"""
import json
import os
import re
import xml.etree.ElementTree as ET
import fitz

# (page_1_based, (x0, y0, x1, y1)) verifies dans 701130118_UserManual_240719TF4Y.pdf
SPECS = {
    "oven": (1, (35.0, 96.0, 104.0, 170.0)),
    "off-zero": (9, (59.0, 418.5, 71.0, 430.8)),
    "clock": (9, (48.0, 476.5, 61.0, 489.5)),
    "fast-heat": (9, (48.5, 499.0, 60.5, 511.0)),
    "lamp": (9, (48.5, 521.5, 60.5, 533.5)),
    "lock": (9, (233.5, 316.0, 244.5, 328.0)),
    "ok-btn": (9, (231.5, 347.8, 246.2, 356.7)),
    "assisted": (9, (231.2, 483.9, 243.5, 495.3)),
    "cleaning": (9, (231.6, 502.5, 243.3, 514.5)),
    "settings": (9, (231.5, 521.5, 243.4, 533.4)),
    "fast-heat-ind": (10, (43.8, 48.0, 62.2, 60.0)),
    "steam-ind": (10, (46.5, 66.9, 59.5, 78.9)),
    "bell": (10, (47.2, 85.9, 58.8, 97.9)),
    "bell-stop": (10, (47.2, 104.9, 58.8, 121.1)),
    "delay-start": (10, (230.8, 48.0, 243.8, 60.4)),
    "stopwatch": (10, (232.1, 67.0, 242.8, 79.0)),
    "true-fan": (10, (37.2, 487.0, 49.2, 499.0)),
    "conventional": (10, (221.7, 428.6, 233.7, 440.6)),
    "steambake": (10, (221.7, 458.9, 233.7, 470.9)),
    "frozen": (10, (221.7, 505.2, 233.7, 517.2)),
    "pizza": (11, (37.3, 48.0, 49.2, 59.9)),
    "bottom-heat": (11, (37.2, 78.3, 49.2, 90.3)),
    "moist-fan": (11, (37.3, 108.5, 49.1, 120.5)),
    "grill": (11, (37.2, 194.8, 49.2, 206.8)),
    "turbo-grill": (11, (37.2, 225.1, 49.2, 237.1)),
    "menu-bars": (11, (298.6, 448.7, 311.9, 460.7)),
    "warning": (11, (220.5, 395.5, 233.5, 407.3)),
    "weight": (12, (222.1, 129.3, 232.0, 141.3)),
    "water-cavity": (12, (219.8, 150.1, 234.4, 161.9)),
    "preheat": (12, (221.1, 172.2, 233.1, 184.2)),
    "rack-level": (12, (221.1, 194.5, 233.1, 206.5)),
}

UI_CHROME_ICONS = {
    "search": (
        '<circle cx="14" cy="14" r="7.5" fill="none" stroke="currentColor" stroke-width="2.2"/>'
        '<line x1="19.5" y1="19.5" x2="26.5" y2="26.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'
    ),
    "star": (
        '<path d="M16 4.5l3.4 7 7.6 1.1-5.5 5.4 1.3 7.6L16 22l-6.8 3.6 1.3-7.6L5 12.6l7.6-1.1L16 4.5z" '
        'fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'
    ),
    "star-filled": (
        '<path d="M16 4.5l3.4 7 7.6 1.1-5.5 5.4 1.3 7.6L16 22l-6.8 3.6 1.3-7.6L5 12.6l7.6-1.1L16 4.5z" '
        'fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>'
    ),
    "plus": '<path d="M16 6v20M6 16h20" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    "share": (
        '<circle cx="23" cy="7.5" r="3" fill="none" stroke="currentColor" stroke-width="2"/>'
        '<circle cx="9" cy="16" r="3" fill="none" stroke="currentColor" stroke-width="2"/>'
        '<circle cx="23" cy="24.5" r="3" fill="none" stroke="currentColor" stroke-width="2"/>'
        '<path d="M11.6 14.5l8.8-5.5M11.6 17.5l8.8 5.5" stroke="currentColor" stroke-width="2"/>'
    ),
    "sun": (
        '<circle cx="16" cy="16" r="5" fill="none" stroke="currentColor" stroke-width="2"/>'
        '<path d="M16 5v3M16 24v3M5 16h3M24 16h3M8.2 8.2l2.1 2.1M21.7 21.7l2.1 2.1M23.8 8.2l-2.1 2.1M10.3 21.7l-2.1 2.1" '
        'stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
    ),
    "moon": (
        '<path d="M23.5 18.8A8.8 8.8 0 0 1 13.2 8.5a8.8 8.8 0 1 0 10.3 10.3z" '
        'fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'
    ),
    "close": '<path d="M8 8l16 16M24 8L8 24" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    "check": '<path d="M6.5 16.5l6.5 6.5 12.5-13" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>',
}


def extract_all(pdf_path):
    doc = fitz.open(pdf_path)
    svg_cache = {}
    extracted = {}

    for name, (pno, box) in SPECS.items():
        page = doc[pno - 1]
        r = fitz.Rect(*box)
        hits = [d for d in page.get_drawings() if r.contains(d["rect"])]
        if not hits:
            raise RuntimeError(f"Aucun trace vectoriel trouve pour {name} (page {pno})")

        u = fitz.Rect()
        for h in hits:
            u |= h["rect"]

        if pno not in svg_cache:
            svg_cache[pno] = ET.fromstring(page.get_svg_image(text_as_path=True))
        root = svg_cache[pno]

        kept = []

        def walk(node):
            tag = node.tag.split("}")[-1]
            if tag in ("defs", "clipPath"):
                return
            if tag == "path":
                tr = node.attrib.get("transform", "")
                fill = node.attrib.get("fill", "")
                m = re.match(r"matrix\(([^)]+)\)", tr)
                if m and fill not in ("", "none"):
                    vals = [float(x) for x in m.group(1).split(",")]
                    tx, ty = vals[4], vals[5]
                    if (r.x0 - 2) <= tx <= (r.x1 + 2) and (r.y0 - 2) <= ty <= (r.y1 + 2):
                        kept.append(node)
            for ch in node:
                walk(ch)

        walk(root)
        if len(kept) != len(hits):
            raise RuntimeError(f"Ecart de paths pour {name} : drawings={len(hits)}, svg={len(kept)}")

        pad = 2.0
        avail = 32.0 - 2 * pad
        scale = avail / max(u.width, u.height)
        gx = 16.0 - ((u.x0 + u.x1) / 2.0) * scale
        gy = 16.0 - ((u.y0 + u.y1) / 2.0) * scale

        parts = [f'<g transform="matrix({scale:.5f},0,0,{scale:.5f},{gx:.4f},{gy:.4f})">']
        for p in kept:
            fr = f' fill-rule="{p.attrib["fill-rule"]}"' if p.attrib.get("fill-rule") else ""
            parts.append(f'<path transform="{p.attrib["transform"]}" fill="currentColor"{fr} d="{p.attrib["d"]}"/>')
        parts.append("</g>")
        extracted[name] = "".join(parts)

    return extracted


def build_icons_js(extracted, out_path):
    all_icons = {}
    all_icons.update(extracted)
    all_icons.update(UI_CHROME_ICONS)

    lines = [
        "/* Pictogrammes vectoriels officiels extraits du manuel PDF Electrolux EOD6P46X",
        " * (701130118_UserManual_240719TF4Y.pdf) via extract_icons.py + icones UI.",
        " */",
        "(function (global) {",
        '  "use strict";',
        "",
        "  const OvenApp = (global.OvenApp = global.OvenApp || {});",
        "",
        "  const ICONS = {",
    ]
    keys = list(all_icons.keys())
    for idx, key in enumerate(keys):
        comma = "," if idx < len(keys) - 1 else ""
        lines.append(f"    {json.dumps(key)}: {json.dumps(all_icons[key])}{comma}")

    lines.extend([
        "  };",
        "",
        "  function iconSVG(name, opts) {",
        "    const options = opts || {};",
        "    const size = options.size || 24;",
        '    const cls = options.className ? ` class="${options.className}"` : "";',
        '    const body = ICONS[name] || ICONS["menu-bars"];',
        "    if (options.label) {",
        '      return `<svg role="img" aria-label="${escapeAttr(options.label)}" viewBox="0 0 32 32" width="${size}" height="${size}"${cls}>${body}</svg>`;',
        "    }",
        '    return `<svg aria-hidden="true" viewBox="0 0 32 32" width="${size}" height="${size}"${cls}>${body}</svg>`;',
        "  }",
        "",
        "  /**",
        "   * Schéma visuel des 5 niveaux de grille (comptés depuis le bas : 1 en bas, 5 en haut).",
        "   */",
        "  function renderRackSVG(levels, compact) {",
        "    const active = Array.isArray(levels) ? levels : [];",
        "    const label = active.length",
        '      ? `Niveau de grille recommandé : ${active.join(" et ")} (compté depuis le bas sur 5)`',
        '      : "5 niveaux de grille (1 en bas, 5 en haut)";',
        "    const w = compact ? 52 : 76;",
        "    const h = compact ? 56 : 78;",
        "    const yPositions = { 5: 13, 4: 23, 3: 33, 2: 43, 1: 53 };",
        "",
        '    let lines = "";',
        "    for (let lvl = 5; lvl >= 1; lvl--) {",
        "      const y = yPositions[lvl];",
        "      const isActive = active.includes(lvl);",
        '      const strokeClass = isActive ? "rack-line-active" : "rack-line-idle";',
        '      const textClass = isActive ? "rack-num-active" : "rack-num-idle";',
        "      lines += `",
        '        <line x1="18" y1="${y}" x2="54" y2="${y}" class="${strokeClass}" stroke-linecap="round"/>',
        '        <text x="11" y="${y + 3}" text-anchor="middle" class="${textClass}">${lvl}</text>',
        "      `;",
        "    }",
        "",
        "    return `",
        '      <svg role="img" aria-label="${escapeAttr(label)}" viewBox="0 0 64 64" width="${w}" height="${h}" class="rack-svg">',
        "        <title>${escapeAttr(label)}</title>",
        '        <rect x="16" y="6" width="40" height="53" rx="3" fill="none" class="rack-frame"/>',
        "        ${lines}",
        "      </svg>",
        "    `;",
        "  }",
        "",
        "  function escapeAttr(val) {",
        "    return String(val)",
        '      .replace(/&/g, "&amp;")',
        '      .replace(/"/g, "&quot;")',
        '      .replace(/</g, "&lt;")',
        '      .replace(/>/g, "&gt;");',
        "  }",
        "",
        "  OvenApp.ICONS = ICONS;",
        "  OvenApp.iconSVG = iconSVG;",
        "  OvenApp.renderRackSVG = renderRackSVG;",
        "})(window);",
        "",
    ])

    with open(out_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    print(f"wrote {out_path} ({len(extracted)} PDF icons + {len(UI_CHROME_ICONS)} UI icons)")


if __name__ == "__main__":
    here = os.path.dirname(os.path.abspath(__file__))
    pdf_file = os.path.join(here, "701130118_UserManual_240719TF4Y.pdf")
    out_file = os.path.join(here, "icons.js")
    data = extract_all(pdf_file)
    build_icons_js(data, out_file)

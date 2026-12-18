"""Generateur d'icones PNG pour la PWA appli-four.
Utilise l'icone vectorielle officielle du four EOD6P46X (page 1 du manuel PDF)
rendue en ambre (#f58242) sur fond acier sombre (#181c20) dans la zone sure maskable.
Execution : python3 make_icons.py
"""
import os
import struct
import zlib
import fitz
from extract_icons import extract_all

BG1 = (24, 28, 32)     # #181c20
BG2 = (34, 40, 46)     # #22282e
AMBER = (245, 130, 66) # #f58242


def write_rgb_png(size, oven_svg_body, path):
    # Zone sure maskable (~60% au centre) pour que l'icone ne soit jamais rognee
    icon_px = round(size * 0.60)
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" '
        f'width="{icon_px}" height="{icon_px}" color="#ffffff">{oven_svg_body}</svg>'
    )
    sdoc = fitz.open("svg", svg.encode("utf-8"))
    pix = sdoc[0].get_pixmap(alpha=True)
    alpha_samples = pix.samples

    ox = (size - pix.width) // 2
    oy = (size - pix.height) // 2

    raw = bytearray()
    for y in range(size):
        raw.append(0)
        t = y / max(1, size - 1)
        br = BG1[0] + (BG2[0] - BG1[0]) * t
        bg = BG1[1] + (BG2[1] - BG1[1]) * t
        bb = BG1[2] + (BG2[2] - BG1[2]) * t
        iy = y - oy
        in_y = 0 <= iy < pix.height
        for x in range(size):
            a = 0.0
            if in_y:
                ix = x - ox
                if 0 <= ix < pix.width:
                    a = alpha_samples[(iy * pix.width + ix) * 4 + 3] / 255.0
            r = round(br * (1.0 - a) + AMBER[0] * a)
            g = round(bg * (1.0 - a) + AMBER[1] * a)
            b = round(bb * (1.0 - a) + AMBER[2] * a)
            raw.extend((r, g, b))

    def chunk(typ, data):
        c = typ + data
        return struct.pack(">I", len(data)) + c + struct.pack(">I", zlib.crc32(c) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0)
    png_bytes = (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", ihdr)
        + chunk(b"IDAT", zlib.compress(bytes(raw), 9))
        + chunk(b"IEND", b"")
    )
    with open(path, "wb") as f:
        f.write(png_bytes)
    print(f"wrote {path} ({size}x{size})")


if __name__ == "__main__":
    here = os.path.dirname(os.path.abspath(__file__))
    pdf_file = os.path.join(here, "701130118_UserManual_240719TF4Y.pdf")
    oven_body = extract_all(pdf_file)["oven"]
    write_rgb_png(192, oven_body, os.path.join(here, "icon-192.png"))
    write_rgb_png(512, oven_body, os.path.join(here, "icon-512.png"))
    write_rgb_png(180, oven_body, os.path.join(here, "apple-touch-icon.png"))

"""Genere qr-code.svg et qr-code.png (carte imprimable) pour l'URL GitHub Pages
et verifie le decodage QR aller-retour via CoreImage CIDetector.
Execution : python3 make_qr.py
"""
import os
import subprocess
import fitz

TARGET_URL = "https://shirokoweb.github.io/appli-four/"

SWIFT_GRID = r'''
import CoreImage
import Foundation

let urlStr = CommandLine.arguments[1]
let filter = CIFilter(name: "CIQRCodeGenerator")!
filter.setValue(urlStr.data(using: .utf8)!, forKey: "inputMessage")
filter.setValue("M", forKey: "inputCorrectionLevel")
let ciImg = filter.outputImage!
let ctx = CIContext()
let w = Int(ciImg.extent.width)
let h = Int(ciImg.extent.height)
var bitmap = [UInt8](repeating: 0, count: w * h * 4)
ctx.render(
    ciImg,
    toBitmap: &bitmap,
    rowBytes: w * 4,
    bounds: ciImg.extent,
    format: .RGBA8,
    colorSpace: CGColorSpaceCreateDeviceRGB()
)
for y in 0..<h {
    var line = ""
    for x in 0..<w {
        line += bitmap[(y * w + x) * 4] < 128 ? "1" : "0"
    }
    print(line)
}
'''

SWIFT_DECODE = r'''
import CoreImage
import Foundation

let pngPath = CommandLine.arguments[1]
let url = URL(fileURLWithPath: pngPath)
let img = CIImage(contentsOf: url)!
let ctx = CIContext()
let detector = CIDetector(
    ofType: CIDetectorTypeQRCode,
    context: ctx,
    options: [CIDetectorAccuracy: CIDetectorAccuracyHigh]
)!
let features = detector.features(in: img) as? [CIQRCodeFeature] ?? []
print(features.first?.messageString ?? "")
'''


def get_qr_grid(url):
    res = subprocess.run(
        ["/usr/bin/swift", "-e", SWIFT_GRID, url],
        check=True,
        capture_output=True,
        text=True,
    )
    rows = [line.strip() for line in res.stdout.splitlines() if line.strip()]
    assert rows and all(len(r) == len(rows[0]) for r in rows), "Grille QR invalide"
    return rows


def build_card_svg(rows, out_svg):
    grid_n = len(rows)
    cell = 14
    qr_size = grid_n * cell
    card_w = 540
    card_h = 630
    ox = (card_w - qr_size) / 2.0
    oy = 92.0

    rects = []
    for y, row in enumerate(rows):
        for x, bit in enumerate(row):
            if bit == "1":
                rx = ox + x * cell
                ry = oy + y * cell
                rects.append(f'<rect x="{rx:.1f}" y="{ry:.1f}" width="{cell}" height="{cell}"/>')

    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {card_w} {card_h}" '
        f'width="{card_w}" height="{card_h}">'
        '<rect x="1" y="1" width="538" height="628" rx="22" fill="#ffffff" stroke="#d7d3ca" stroke-width="2"/>'
        '<text x="270" y="54" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, Helvetica, Arial, sans-serif" '
        'font-size="24" font-weight="700" fill="#16191d">Four Electrolux EOD6P46X</text>'
        f'<g fill="#000000">{"".join(rects)}</g>'
        '<text x="270" y="574" text-anchor="middle" font-family="ui-monospace, Menlo, monospace" '
        'font-size="16" font-weight="600" fill="#b8440e">shirokoweb.github.io/appli-four</text>'
        '<text x="270" y="602" text-anchor="middle" font-family="-apple-system, BlinkMacSystemFont, Helvetica, Arial, sans-serif" '
        'font-size="14" fill="#525860">Scanner pour ouvrir l\'assistant hors-ligne</text>'
        "</svg>\n"
    )
    with open(out_svg, "w", encoding="utf-8") as f:
        f.write(svg)
    print(f"wrote {out_svg} ({card_w}x{card_h}, grid={grid_n}x{grid_n})")


def render_png(svg_path, png_path):
    doc = fitz.open(svg_path)
    pix = doc[0].get_pixmap(matrix=fitz.Matrix(2, 2), alpha=False)
    pix.save(png_path)
    print(f"wrote {png_path} ({pix.width}x{pix.height})")


def verify_png(png_path, expected_url):
    res = subprocess.run(
        ["/usr/bin/swift", "-e", SWIFT_DECODE, png_path],
        check=True,
        capture_output=True,
        text=True,
    )
    decoded = res.stdout.strip()
    assert decoded == expected_url, f"Decodage QR inattendu: {decoded!r} != {expected_url!r}"
    print(f"QR round-trip decode verified: {decoded}")


if __name__ == "__main__":
    here = os.path.dirname(os.path.abspath(__file__))
    svg_out = os.path.join(here, "qr-code.svg")
    png_out = os.path.join(here, "qr-code.png")
    grid = get_qr_grid(TARGET_URL)
    build_card_svg(grid, svg_out)
    render_png(svg_out, png_out)
    verify_png(png_out, TARGET_URL)

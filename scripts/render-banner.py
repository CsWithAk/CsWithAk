#!/usr/bin/env python3
"""Render a GitHub-safe PNG profile banner using the locally downloaded portrait."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps
import math

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
PHOTO = ASSETS / "profile-photo.jpg"
OUTPUT = ASSETS / "profile-banner.png"
W, H = 1200, 300

im = Image.new("RGB", (W, H), "#0b1020")
draw = ImageDraw.Draw(im)
for y in range(H):
    t = y / max(1, H - 1)
    c1, c2 = (11, 16, 32), (21, 27, 53)
    color = tuple(round(c1[i] * (1-t) + c2[i] * t) for i in range(3))
    draw.line((0, y, W, y), fill=color)

overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
od = ImageDraw.Draw(overlay)
od.ellipse((850, -130, 1230, 250), fill=(99, 102, 241, 25))
od.ellipse((900, 120, 1330, 550), fill=(56, 189, 248, 20))
for offset, alpha in [(0, 88), (24, 42)]:
    pts = []
    for x in range(0, W + 1, 8):
        y = 225 + offset + 28 * math.sin(x / 105) + 0.00006 * (x - 600) ** 2 - 18
        pts.append((x, y))
    od.line(pts, fill=(120, 150, 255, alpha), width=2)
im = Image.alpha_composite(im.convert("RGBA"), overlay)
draw = ImageDraw.Draw(im)

def font(size, bold=False):
    paths = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation2/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/liberation2/LiberationSans-Regular.ttf",
    ]
    for p in paths:
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()

draw.text((78, 66), "CSWITHAK  /  DEVELOPER PROFILE", font=font(18), fill="#a5b4d4")
draw.text((74, 103), "Amit Kumar", font=font(58, True), fill="#f8fafc")
draw.text((78, 184), "Full-Stack Developer · CSE Student · Builder", font=font(21), fill="#d7dfed")
draw.rounded_rectangle((78, 229, 298, 232), radius=2, fill="#7c9cff")
draw.text((78, 247), "Consistency beats intensity.", font=font(16), fill="#aab6d0")

if not PHOTO.exists():
    raise FileNotFoundError(f"Missing {PHOTO}; run generate-readme.js first.")
portrait = ImageOps.fit(
    Image.open(PHOTO).convert("RGB"), (184, 184),
    method=Image.Resampling.LANCZOS, centering=(0.5, 0.42)
)
mask = Image.new("L", (184, 184), 0)
ImageDraw.Draw(mask).ellipse((0, 0, 183, 183), fill=255)
cx, cy = 1020, 143
draw.ellipse((cx-101, cy-101, cx+101, cy+101), fill="#10172c", outline="#9b8cff", width=5)
im.paste(portrait, (cx-92, cy-92), mask)
draw = ImageDraw.Draw(im)
draw.ellipse((cx-92, cy-92, cx+92, cy+92), outline="#e2e8f0", width=2)
draw.ellipse((cx-96, cy-96, cx+96, cy+96), outline="#6475d8", width=2)

corners = Image.new("L", (W, H), 0)
ImageDraw.Draw(corners).rounded_rectangle((0, 0, W-1, H-1), radius=24, fill=255)
im.putalpha(corners)
im.save(OUTPUT, "PNG", optimize=True)
print(f"Created {OUTPUT}")

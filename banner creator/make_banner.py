
import base64
from pathlib import Path

folder = Path(__file__).parent
photo = folder / "Amit img 2026 1.png"
output = folder / "profile-banner.svg"


if not photo.exists():
    raise FileNotFoundError("Profile photo not found!")

encoded = base64.b64encode(photo.read_bytes()).decode("ascii")

svg = f'''<svg xmlns="http://www.w3.org/2000/svg"
xmlns:xlink="http://www.w3.org/1999/xlink"
width="1200" height="360" viewBox="0 0 1200 360">

<defs>
  <linearGradient id="bg" x2="1" y2="1">
    <stop offset="0%" stop-color="#071426"/>
    <stop offset="100%" stop-color="#21134a"/>
  </linearGradient>

  <linearGradient id="ring">
    <stop offset="0%" stop-color="#38bdf8"/>
    <stop offset="100%" stop-color="#8b5cf6"/>
  </linearGradient>

  <clipPath id="photoClip">
    <circle cx="990" cy="180" r="137"/>
  </clipPath>
</defs>

<rect width="1200" height="360" rx="22" fill="url(#bg)"/>

<circle cx="1100" cy="0" r="240" fill="#2563eb" opacity=".10"/>
<circle cx="820" cy="380" r="240" fill="#7c3aed" opacity=".12"/>

<rect x="64" y="64" width="7" height="230"
      rx="4" fill="#38bdf8"/>

<g font-family="Arial, Helvetica, sans-serif">
  <text x="100" y="133" fill="#ffffff"
        font-size="49" font-weight="bold">Amit Kumar</text>

  <text x="102" y="177" fill="#cbd5e1"
        font-size="21">Full-Stack Developer · CSE Student · cswithak</text>

  <rect x="102" y="207" width="330" height="2"
        rx="1" fill="url(#ring)"/>

  <text x="102" y="246" fill="#94a3b8"
        font-size="19">Consistency beats intensity.</text>

  <text x="102" y="286" fill="#64748b"
        font-size="14" letter-spacing="2">
    Building StackAmit
  </text>
</g>

<circle cx="990" cy="180" r="148"
        fill="none" stroke="url(#ring)" stroke-width="7"/>

<circle cx="990" cy="180" r="140"
        fill="#0f172a" stroke="#ffffff" stroke-opacity=".5"
        stroke-width="2"/>

<image x="850" y="40" width="280" height="280"
       preserveAspectRatio="xMidYMid slice"
       clip-path="url(#photoClip)"
       href="data:image/png;base64,{encoded}"
       xlink:href="data:image/png;base64,{encoded}"/>

</svg>'''

output.write_text(svg, encoding="utf-8")
print("Created successfully:", output)

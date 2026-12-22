from pathlib import Path

readme = Path("README.md")
banner = Path("assets/profile-banner.png")
if not banner.is_file() or banner.stat().st_size < 1024:
    raise SystemExit("PNG banner was not generated; keeping SVG fallback.")
text = readme.read_text(encoding="utf-8")
text = text.replace("./assets/profile-banner.svg", "./assets/profile-banner.png")
readme.write_text(text, encoding="utf-8")
print("README now points to the generated PNG banner.")

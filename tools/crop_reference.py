"""Crop ChatGPT chrome from design reference; extract hero landscape if possible."""
from PIL import Image
from pathlib import Path

SRC = Path(r"e:\bundelkhand\public\images\bundelkhand-state-reference.png")
OUT = Path(r"e:\bundelkhand\public\assets")
OUT.mkdir(parents=True, exist_ok=True)

im = Image.open(SRC).convert("RGBA")
w, h = im.size
print("source", w, h)

# Approximate mockup bounds inside ChatGPT + OS chrome (1920x1080 screenshot).
# Left: ChatGPT sidebar/canvas margin; top: browser+chat chrome; bottom: snipping toolbar+taskbar.
crops = {
    "mock-full": (268, 78, 1875, 935),
    "mock-tight": (295, 100, 1855, 905),
    "hero-band": (295, 155, 1855, 780),
}

for name, box in crops.items():
    c = im.crop(box)
    path = OUT / f"_crop_{name}.png"
    c.save(path)
    print(name, c.size, "->", path)

# Best candidate for site reference strip (full mock page without OS chrome)
mock = im.crop(crops["mock-tight"])
mock_rgb = Image.new("RGB", mock.size, (11, 28, 46))
mock_rgb.paste(mock, mask=mock.split()[-1])
mock_rgb.save(OUT / "bundelkhand-state-mock-clean.jpg", quality=90, optimize=True)
print("saved mock-clean", mock_rgb.size)

# Hero landscape: mock still has baked UI text — NOT suitable as wallpaper.
# Use existing clean Orchha aerial as hero photo (same fort/sunset family).
# Also export a navy-tinted cover from orchha for consistency check.
orchha = Path(r"e:\bundelkhand\public\assets\orchha-aerial.jpg")
if orchha.exists():
    hero = Image.open(orchha).convert("RGB")
    # Save as dedicated hero asset (copy, no stretch)
    hero.save(OUT / "hero-bundelkhand-state.jpg", quality=92, optimize=True)
    print("hero from orchha-aerial", hero.size)
else:
    print("orchha missing")

# Quality note for parent: screenshot hero region still contains overlaid UI.
hero_band = im.crop(crops["hero-band"])
# Estimate "UI clutter" via edge density in left text zone vs right landscape zone
print("hero_band pixels", hero_band.size)
print("DONE")

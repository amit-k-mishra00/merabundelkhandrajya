"""Build the Instagram Story campaign poster with the site link and hashtags."""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "public" / "assets" / "movement.webp"
OUT = ROOT / "public" / "assets" / "bundelkhand-story-poster.jpg"

W, H = 1080, 1920
CREAM = (255, 241, 215)
ORANGE = (255, 100, 31)
INK = (23, 19, 16)
MUTED = (228, 211, 192)


def font(path, size, index=0):
    return ImageFont.truetype(path, size, index=index)


def cover(im, tw, th):
    scale = max(tw / im.width, th / im.height)
    nw, nh = int(im.width * scale), int(im.height * scale)
    im = im.resize((nw, nh), Image.Resampling.LANCZOS)
    left = (nw - tw) // 2
    top = max(0, (nh - th) // 5)
    return im.crop((left, top, left + tw, top + th))


def center_text(draw, text, y, fnt, fill):
    bbox = draw.textbbox((0, 0), text, font=fnt)
    tw = bbox[2] - bbox[0]
    draw.text(((W - tw) / 2, y), text, font=fnt, fill=fill)


def main():
    nirmala = r"C:\Windows\Fonts\Nirmala.ttc"
    arial_bd = r"C:\Windows\Fonts\arialbd.ttf"
    photo = Image.open(SRC).convert("RGB")
    canvas = Image.new("RGB", (W, H), INK)
    hero = cover(photo, W, 1180)
    canvas.paste(hero, (0, 0))

    shade = Image.new("L", (W, 420), 0)
    shade_draw = ImageDraw.Draw(shade)
    for i in range(420):
        shade_draw.line([(0, i), (W, i)], fill=int(255 * (i / 419) ** 1.15))
    overlay = Image.new("RGB", (W, 420), INK)
    canvas.paste(overlay, (0, 760), shade)
    draw = ImageDraw.Draw(canvas)
    draw.rectangle((0, 1180, W, H), fill=INK)

    eyebrow = font(nirmala, 34)
    title = font(nirmala, 78)
    line = font(nirmala, 36)
    party = font(nirmala, 48)
    small = font(nirmala, 30)
    url_font = font(arial_bd, 34)
    tag_font = font(nirmala, 28)
    tag_en = font(arial_bd, 28)

    center_text(draw, "बुन्देलखण्ड राज्य निर्माण आंदोलन", 1228, eyebrow, ORANGE)
    center_text(draw, "अपनी माटी, अपना राज्य!", 1298, title, CREAM)
    center_text(draw, "एक संकल्प अपने स्वराज्य के निर्माण का!", 1410, line, CREAM)
    draw.rectangle((220, 1478, 860, 1484), fill=ORANGE)
    center_text(draw, "बुंदेलखण्ड जनता पार्टी", 1510, party, CREAM)
    center_text(draw, "Bundelkhand Janta Party", 1574, font(arial_bd, 28), ORANGE)
    center_text(draw, "http://merabundelkhand.qd.je/", 1654, url_font, CREAM)
    center_text(draw, "#BundelkhandRajya  #BundelkhandSwarajya", 1734, tag_en, ORANGE)
    center_text(draw, "#अपनाराज्य", 1784, tag_font, MUTED)

    canvas = canvas.filter(ImageFilter.UnsharpMask(radius=1.2, percent=80, threshold=2))
    OUT.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(OUT, "JPEG", quality=92, optimize=True)
    print(OUT)


if __name__ == "__main__":
    main()

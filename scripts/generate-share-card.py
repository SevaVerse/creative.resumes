"""Draws the default link-preview picture (SHARE_IMAGE in src/lib/site.ts).

    python3 scripts/generate-share-card.py public/share-card.png    # needs Pillow and Liberation Sans

Every line on it must stay true of the live site, so it carries no counts. The resume is a blank
placeholder. After a change, save it under a new name: chat apps cache previews by image URL.
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
FONT = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"
SCALE = 3  # drawn at 3x, then scaled down
W, H = 1200 * SCALE, 630 * SCALE


def px(*values):
    return [round(v * SCALE) for v in values]


def font(size):
    return ImageFont.truetype(FONT, size * SCALE)


def rgb(h):
    return tuple(int(h[i : i + 2], 16) for i in (1, 3, 5))


def gradient(w, h, stops, direction=(1, 1)):
    """Linear gradient, computed small and scaled up. stops: [(position 0-1, "#hex"), ...]."""
    n, (dx, dy) = 256, direction
    small = Image.new("RGB", (n, n))
    for y in range(n):
        for x in range(n):
            t = (x * dx + y * dy) / ((n - 1) * (dx + dy))
            for (a, ca), (b, cb) in zip(stops, stops[1:]):
                if a <= t <= b:
                    k = (t - a) / (b - a)
                    small.putpixel((x, y), tuple(round(p + (q - p) * k) for p, q in zip(rgb(ca), rgb(cb))))
                    break
    return small.resize((w, h), Image.BICUBIC)


BLUE, PURPLE, INK, SLATE = "#2563eb", "#9333ea", "#0f172a", "#334155"


def box(draw, x, y, w, h, radius, fill):
    draw.rounded_rectangle(px(x, y, x + w, y + h), radius * SCALE, fill=fill)


def resume_sheet():
    """A blank resume: placeholder bars only, no person's details."""
    w, h = 400, 540
    sheet = Image.new("RGBA", tuple(px(w, h)), (0, 0, 0, 0))
    draw = ImageDraw.Draw(sheet)
    box(draw, 0, 0, w, h, 18, "#ffffff")
    draw.text(px(36, 66), "Your Name", font=font(46), fill=INK, anchor="lm")
    box(draw, 36, 104, 190, 14, 7, BLUE)
    y = 150
    for section, bars in (("Education", [300, 236]), ("Skills", None), ("Experience", [320, 290, 210])):
        draw.text(px(36, y + 10), section, font=font(28), fill=BLUE, anchor="lm")
        box(draw, 36, y + 32, 328, 3, 1, "#e2e8f0")
        y += 52
        if bars is None:
            x = 36
            for chip in (96, 120, 84):
                box(draw, x, y, chip, 32, 16, "#dbeafe")
                x += chip + 12
            y += 58
        else:
            for bar in bars:
                box(draw, 36, y, bar, 14, 7, "#cbd5e1")
                y += 28
            y += 16
    sheet = sheet.resize(tuple(px(w * 0.95, h * 0.95)), Image.LANCZOS)
    return sheet.rotate(-5, expand=True, resample=Image.BICUBIC)


def share_card():
    card = gradient(W, H, [(0, "#e3edff"), (0.55, "#ffffff"), (1, "#f3e8ff")])
    draw = ImageDraw.Draw(card)

    # The site's icon and the gradient wordmark from its header.
    icon = Image.open(ROOT / "public/icon-512.png").convert("RGBA").resize(tuple(px(84, 84)), Image.LANCZOS)
    card.paste(icon, tuple(px(68, 54)), icon)
    mask = Image.new("L", (W, H), 0)
    ImageDraw.Draw(mask).text(px(172, 96), "SecureCV", font=font(54), fill=255, anchor="lm")
    left, top, right, bottom = mask.getbbox()
    wordmark = gradient(right - left, bottom - top, [(0, BLUE), (1, PURPLE)], (1, 0))
    card.paste(wordmark, (left, top), mask.crop((left, top, right, bottom)))

    big = font(100)
    draw.text(px(68, 240), "Build your", font=big, fill=INK, anchor="ls")
    draw.text(px(68, 346), "resume ", font=big, fill=INK, anchor="ls")
    draw.text((68 * SCALE + draw.textlength("resume ", font=big), 346 * SCALE), "free", font=big, fill=BLUE, anchor="ls")

    for i, fact in enumerate(["No sign-up", "No paywall", "PDF download"]):
        y = 418 + i * 66
        draw.ellipse(px(70, y - 21, 112, y + 21), fill=PURPLE)
        draw.line(px(81, y + 1, 88.5, y + 9, 102, y - 8), fill="white", width=int(5.5 * SCALE), joint="curve")
        draw.text(px(132, y), fact, font=font(46), fill=SLATE, anchor="lm")

    sheet = resume_sheet()
    at = (938 * SCALE - sheet.width // 2, 318 * SCALE - sheet.height // 2)
    shadow = Image.new("L", (W, H), 0)
    shadow.paste(sheet.split()[3], (at[0], at[1] + 16 * SCALE))
    shadow = shadow.filter(ImageFilter.GaussianBlur(22 * SCALE)).point(lambda v: int(v * 0.28))
    card.paste(Image.new("RGB", (W, H), "#312e81"), (0, 0), shadow)
    card.paste(sheet, at, sheet)
    return card.resize((1200, 630), Image.LANCZOS)


if __name__ == "__main__":
    share_card().save(sys.argv[1], optimize=True)

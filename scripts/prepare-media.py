"""
Cloud Prism — Tiered Watermark & Media Optimizer Example Script

Converts local high-resolution artwork, photography, and sticker assets into
optimized WebP files with tiered dual-contrast watermarks, then generates
`src/data/media.json`.

Usage:
    pip install pillow
    python scripts/prepare-media.py
"""

import json
import shutil
import subprocess
from pathlib import Path

# ── Configure your local source asset directories ────────────────────────────
PROJECT_ROOT = Path(__file__).resolve().parent.parent
RAW_ART_DIR = PROJECT_ROOT / "raw-assets" / "artwork"
RAW_PHOTO_DIR = PROJECT_ROOT / "raw-assets" / "photos"
RAW_STICKER_DIR = PROJECT_ROOT / "raw-assets" / "stickers"

PUBLIC_ROOT = PROJECT_ROOT / "public"
OUT_ROOT = PUBLIC_ROOT / "media"
MANIFEST_PATH = PROJECT_ROOT / "src" / "data" / "media.json"

WATERMARK_NAME = "YourName"

# Map output key -> (source_path, max_dimension_px, webp_quality, keep_alpha)
IMAGES: dict[str, tuple[Path, int, int, bool]] = {
    "hero-poster": (RAW_ART_DIR / "hero.png", 1600, 86, False),
    "hero-echo": (RAW_ART_DIR / "standee.png", 1280, 88, True),
    "ref-sheet": (RAW_ART_DIR / "ref-sheet.png", 1360, 88, False),
    "ref-sheet-thumb": (RAW_ART_DIR / "ref-sheet.png", 1000, 86, False),
    "connect-avatar": (RAW_ART_DIR / "avatar.png", 320, 88, False),
    "og-cover": (RAW_ART_DIR / "hero.png", 1200, 86, False),
    "photo-01": (RAW_PHOTO_DIR / "sample-01.jpg", 1200, 86, False),
    "photo-01-full": (RAW_PHOTO_DIR / "sample-01.jpg", 1600, 88, False),
}

STICKERS: dict[str, tuple[str, Path]] = {
    "sticker-wave": ("Wave", RAW_STICKER_DIR / "wave.gif"),
}


def get_protection_tier(key: str) -> str:
    """
    high  : Diagonal tiled dual-contrast watermark (artwork, ref sheets, merch)
    photo : Lighter diagonal tile + bottom-right signature (photography)
    light : Subtle corner signature only (hero poster, OG cover, avatar)
    """
    if key in ("hero-poster", "og-cover", "connect-avatar"):
        return "light"
    if key.startswith(("fursuit-", "comm-", "photo-")):
        return "photo"
    return "high"


def load_watermark_font(size: int):
    from PIL import ImageFont

    candidates = (
        r"C:\Windows\Fonts\msyh.ttc",
        r"C:\Windows\Fonts\segoeui.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/System/Library/Fonts/Helvetica.ttc",
    )
    for candidate in candidates:
        if Path(candidate).exists():
            try:
                return ImageFont.truetype(candidate, size)
            except Exception:
                continue
    return ImageFont.load_default()


def apply_watermark(im, tier: str, keep_alpha: bool):
    from PIL import Image, ImageChops, ImageDraw

    w, h = im.size
    short_side = min(w, h)
    base_rgba = im.convert("RGBA")
    orig_alpha = base_rgba.getchannel("A") if keep_alpha else None

    overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))

    if tier in ("high", "photo"):
        diag = int((w * w + h * h) ** 0.5) + 160
        tile_layer = Image.new("RGBA", (diag, diag), (0, 0, 0, 0))
        tdraw = ImageDraw.Draw(tile_layer)

        if tier == "high":
            text = f"© {WATERMARK_NAME} · Showcase Only"
            font_size = max(14, int(short_side * 0.03))
            step_x = max(175, int(font_size * 11.2))
            step_y = max(115, int(font_size * 6.8))
            white_alpha, shadow_alpha = 72, 52
        else:
            text = f"© {WATERMARK_NAME}"
            font_size = max(13, int(short_side * 0.025))
            step_x = max(240, int(font_size * 14.5))
            step_y = max(165, int(font_size * 9.5))
            white_alpha, shadow_alpha = 38, 26

        font = load_watermark_font(font_size)
        for row_idx, y in enumerate(range(0, diag, step_y)):
            x_offset = (step_x // 2) if (row_idx % 2 == 1) else 0
            for x in range(-step_x, diag + step_x, step_x):
                px = x + x_offset
                tdraw.text((px + 1, y + 1), text, font=font, fill=(14, 24, 44, shadow_alpha))
                tdraw.text((px, y), text, font=font, fill=(255, 255, 255, white_alpha))

        rotated = tile_layer.rotate(26, resample=Image.Resampling.BICUBIC, expand=False)
        left, top = (diag - w) // 2, (diag - h) // 2
        overlay = Image.alpha_composite(overlay, rotated.crop((left, top, left + w, top + h)))

    if tier in ("photo", "light"):
        cdraw = ImageDraw.Draw(overlay)
        badge_text = f"© {WATERMARK_NAME}" if tier == "light" else f"© {WATERMARK_NAME} Photography"
        c_font = load_watermark_font(max(12, int(short_side * 0.022)))
        bbox = cdraw.textbbox((0, 0), badge_text, font=c_font)
        tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
        bx = w - tw - max(12, int(w * 0.02))
        by = h - th - max(10, int(h * 0.02))
        if bx > 8 and by > 8:
            wa, sa = (96, 68) if tier == "photo" else (76, 52)
            cdraw.text((bx + 1, by + 1), badge_text, font=c_font, fill=(10, 18, 34, sa))
            cdraw.text((bx, by), badge_text, font=c_font, fill=(255, 255, 255, wa))

    # Clip watermark strictly to opaque pixels on transparent PNGs
    if orig_alpha is not None:
        overlay.putalpha(ImageChops.multiply(overlay.getchannel("A"), orig_alpha))

    composed = Image.alpha_composite(base_rgba, overlay)
    return composed if keep_alpha else composed.convert("RGB")


def convert_image_pillow(src: Path, dst: Path, max_dim: int, quality: int, keep_alpha: bool, tier: str):
    from PIL import Image, ImageOps

    with Image.open(src) as im:
        im = ImageOps.exif_transpose(im)
        im = im.convert("RGBA") if (keep_alpha and im.mode in ("RGBA", "LA", "P")) else im.convert("RGB")
        w, h = im.size
        scale = min(1.0, max_dim / max(w, h))
        if scale < 1.0:
            im = im.resize((int(round(w * scale)), int(round(h * scale))), Image.Resampling.LANCZOS)
        im = apply_watermark(im, tier, keep_alpha)
        im.save(dst, "WEBP", quality=quality, method=6)
        return im.size


def main():
    OUT_ROOT.mkdir(parents=True, exist_ok=True)
    (OUT_ROOT / "stickers").mkdir(parents=True, exist_ok=True)
    MANIFEST_PATH.parent.mkdir(parents=True, exist_ok=True)

    manifest = {"images": {}, "stickers": [], "audio": None, "heroIntro": None, "heroVideo": None}

    for key, (src, max_dim, quality, keep_alpha) in IMAGES.items():
        if not src.exists():
            print(f"  [SKIP] Missing example source: {src}")
            continue
        dst = OUT_ROOT / f"{key}.webp"
        tier = get_protection_tier(key)
        w, h = convert_image_pillow(src, dst, max_dim, quality, keep_alpha, tier)
        manifest["images"][key] = {"src": f"/media/{key}.webp", "width": w, "height": h}
        print(f"  [OK:{tier}] {key}.webp ({w}x{h})")

    for key, (label, src) in STICKERS.items():
        if not src.exists():
            print(f"  [SKIP] Missing sticker: {src}")
            continue
        dst = OUT_ROOT / "stickers" / f"{key}.gif"
        shutil.copy2(src, dst)
        manifest["stickers"].append({"id": key, "label": label, "src": f"/media/stickers/{key}.gif"})

    MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Wrote manifest to {MANIFEST_PATH}")


if __name__ == "__main__":
    main()

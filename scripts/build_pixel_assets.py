"""Builds raster brand assets from the supplied logo and procedural textures.

Usage: python scripts/build_pixel_assets.py
Requires: pillow, numpy, scipy
The original logo file is never modified.
"""
from __future__ import annotations

import math
import random
from io import BytesIO
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont
from scipy.ndimage import gaussian_filter

ROOT = Path(__file__).resolve().parent.parent
LOGO = ROOT / "Katana Beneath the Blood Moon.png"
PUBLIC = ROOT / "public"
APP = ROOT / "app"
RNG = np.random.default_rng(436089)
random.seed(436089)


def ensure_dirs() -> None:
    for folder in ("images", "logo", "textures", "avatars", "fonts"):
        (PUBLIC / folder).mkdir(parents=True, exist_ok=True)
    APP.mkdir(parents=True, exist_ok=True)


def smooth_noise(h: int, w: int, cell: int, rng: np.random.Generator) -> np.ndarray:
    gh = max(2, int(math.ceil(h / cell)) + 1)
    gw = max(2, int(math.ceil(w / cell)) + 1)
    grid = rng.random((gh, gw)).astype(np.float32)
    grid[0, :] = grid[-1, :] = (grid[0, :] + grid[-1, :]) * 0.5
    grid[:, 0] = grid[:, -1] = (grid[:, 0] + grid[:, -1]) * 0.5
    img = Image.fromarray((grid * 255).astype(np.uint8), mode="L").resize(
        (gw * cell, gh * cell), Image.Resampling.BICUBIC
    )
    arr = np.asarray(img, dtype=np.float32)[:h, :w] / 255.0
    return arr


def fbm(h: int, w: int, cells: list[int], weights: list[float], rng: np.random.Generator) -> np.ndarray:
    total = np.zeros((h, w), dtype=np.float32)
    weight_sum = 0.0
    for cell, weight in zip(cells, weights):
        total += smooth_noise(h, w, cell, rng) * weight
        weight_sum += weight
    return total / weight_sum


def build_moon_disc() -> None:
    size = 1024
    yy, xx = np.mgrid[0:size, 0:size].astype(np.float32)
    cx = cy = (size - 1) / 2
    radius = size * 0.47
    dx = (xx - cx) / radius
    dy = (yy - cy) / radius
    r = np.sqrt(dx * dx + dy * dy)
    aa = np.clip((1.0 - r) * radius / 1.5, 0.0, 1.0)

    # Spherical base with layered noise.
    z = np.sqrt(np.clip(1.0 - np.minimum(r, 1.0) ** 2, 0.0, 1.0))
    base = fbm(size, size, [160, 80, 40, 20, 10], [1.0, 0.7, 0.5, 0.32, 0.2], RNG)
    fine = fbm(size, size, [28, 14, 7], [1.0, 0.6, 0.35], RNG)
    lum = 0.46 + (base - 0.5) * 0.95 + (fine - 0.5) * 0.34

    # Dark maria.
    for (mx, my, sx, sy, depth) in [
        (-0.34, -0.28, 0.32, 0.25, 0.30),
        (0.28, -0.36, 0.25, 0.22, 0.20),
        (0.20, 0.18, 0.30, 0.26, 0.24),
        (-0.18, 0.36, 0.24, 0.20, 0.18),
        (0.42, 0.34, 0.17, 0.21, 0.16),
        (-0.46, 0.14, 0.15, 0.24, 0.14),
    ]:
        blob = np.exp(-(((dx - mx) / sx) ** 2 + ((dy - my) / sy) ** 2))
        lum -= blob * depth * (0.7 + 0.5 * base)

    # Craters: dark bowl with a lighter rim.
    for _ in range(190):
        angle = RNG.random() * math.tau
        dist = math.sqrt(RNG.random()) * 0.88
        px, py = math.cos(angle) * dist, math.sin(angle) * dist
        cr = (0.012 + RNG.random() ** 2.2 * 0.095)
        strength = 0.22 + RNG.random() * 0.5
        d = np.sqrt((dx - px) ** 2 + (dy - py) ** 2) / cr
        bowl = np.clip(1.0 - d * d, 0.0, 1.0) ** 1.4
        lum -= bowl * strength * 0.35
        rim = np.exp(-((d - 1.02) ** 2) / 0.03)
        # Light catches the upper-left inner rim, shadow on lower-right.
        light_dir = np.clip(-((dx - px) * 0.55 + (dy - py) * 0.75) / (cr * 1.2), -1, 1)
        lum += rim * strength * 0.42 * (0.35 + 0.65 * np.clip(light_dir + 0.5, 0, 1))

    # Crater rays near a bright southern crater.
    rx, ry = 0.28, 0.52
    ray_d = np.sqrt((dx - rx) ** 2 + (dy - ry) ** 2)
    ray_a = np.arctan2(dy - ry, dx - rx)
    rays = (np.sin(ray_a * 19 + RNG.random() * 4) * 0.5 + 0.5) ** 5 * np.exp(-ray_d * 4.5) * 0.24
    lum += rays
    lum += np.exp(-((ray_d / 0.042) ** 2)) * 0.42

    # Bright limb and atmospheric falloff.
    limb = np.exp(-((r - 0.965) / 0.06) ** 2)
    lum = lum * (0.58 + 0.42 * z) + limb * 0.22
    lum = np.clip(lum, 0.03, 1.25)

    # Blood-red palette. Highlights stay crimson, never orange.
    red = np.clip(18 + lum * 238, 0, 255)
    green = np.clip(2 + np.maximum(lum - 0.42, 0) * 28, 0, 48)
    blue = np.clip(2 + np.maximum(lum - 0.5, 0) * 18, 0, 32)
    rgb = np.stack([red, green, blue], axis=-1)

    # Soft bounce light on lower-right for spherical depth.
    bounce = np.clip(dx * 0.5 + dy * 0.6, 0, 1) * (1 - z) * 0.25
    rgb[..., 0] = np.clip(rgb[..., 0] + bounce * 140, 0, 255)
    rgb[..., 1] = np.clip(rgb[..., 1] + bounce * 14, 0, 48)

    rgba = np.concatenate([rgb, (aa * 255)[..., None]], axis=-1).astype(np.uint8)
    moon = Image.fromarray(rgba, mode="RGBA")
    moon.save(PUBLIC / "textures" / "blood-moon-disc.webp", "WEBP", quality=92, method=6)
    moon.resize((512, 512), Image.Resampling.LANCZOS).save(
        PUBLIC / "textures" / "blood-moon-disc-512.webp", "WEBP", quality=90, method=6
    )


def add_atmosphere(
    img: Image.Image,
    *,
    moon_center: tuple[float, float],
    moon_radius: float,
    mist_strength: float = 1.0,
    embers: int = 60,
    seed: int = 1,
    scene_start: float = 0.46,
) -> Image.Image:
    rng = np.random.default_rng(seed)
    w, h = img.size
    arr = np.asarray(img.convert("RGB"), dtype=np.float32).copy()

    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    # Broad atmospheric glow behind the moon, kept away from the copy area.
    d = np.sqrt(((xx - moon_center[0]) / (moon_radius * 1.65)) ** 2 + ((yy - moon_center[1]) / (moon_radius * 1.65)) ** 2)
    glow = np.exp(-(d ** 2) * 1.7)
    xmask = np.clip((xx / w - (scene_start - 0.12)) / 0.25, 0, 1)
    arr[..., 0] += glow * xmask * 36
    arr[..., 1] += glow * xmask * 2.0
    arr[..., 2] += glow * xmask * 1.5

    # Drifting mist bank over the lower valley.
    mist = fbm(h, w, [max(50, h // 7), max(30, h // 11), max(14, h // 22)], [1.0, 0.6, 0.3], rng)
    mist = np.clip((mist - 0.49) * 2.3, 0, 1)
    band_y = np.exp(-(((yy / h) - 0.72) / 0.11) ** 2)
    band_x = np.clip((xx / w - (scene_start - 0.02)) / 0.22, 0, 1)
    fog = gaussian_filter(mist * band_y * band_x, sigma=max(2, h / 420))
    arr[..., 0] += fog * 56 * mist_strength
    arr[..., 1] += fog * 6 * mist_strength
    arr[..., 2] += fog * 7 * mist_strength

    # A low second mist ribbon adds depth in front of the foothills.
    fog2 = gaussian_filter(
        np.clip((fbm(h, w, [h // 12, h // 24], [1.0, 0.5], rng) - 0.52) * 3, 0, 1)
        * np.exp(-(((yy / h) - 0.87) / 0.045) ** 2)
        * np.clip((xx / w - scene_start - 0.05) / 0.22, 0, 1),
        sigma=max(1.5, h / 600),
    )
    arr[..., 0] += fog2 * 44 * mist_strength
    arr[..., 1] += fog2 * 4 * mist_strength
    arr[..., 2] += fog2 * 5 * mist_strength

    # Sparse glowing embers, concentrated around the mountain valley.
    glow_layer = Image.new("RGB", (w, h), (0, 0, 0))
    core_layer = Image.new("RGB", (w, h), (0, 0, 0))
    gd = ImageDraw.Draw(glow_layer)
    cd = ImageDraw.Draw(core_layer)
    for _ in range(embers):
        ex = rng.uniform(scene_start + 0.02, 0.985) * w
        ey = rng.uniform(0.52, 0.94) * h
        # Leave the moon interior mostly clear.
        if math.hypot((ex - moon_center[0]) / moon_radius, (ey - moon_center[1]) / moon_radius) < 1.02 and rng.random() < 0.82:
            continue
        er = rng.uniform(0.8, 2.7) * (h / 2160) + 0.4
        intensity = rng.uniform(0.35, 1.0)
        col = (int(255 * intensity), int(rng.uniform(22, 52) * intensity), int(rng.uniform(14, 30) * intensity))
        gd.ellipse((ex - er * 3.6, ey - er * 3.6, ex + er * 3.6, ey + er * 3.6), fill=col)
        cd.ellipse((ex - er, ey - er, ex + er, ey + er), fill=col)
    glow_layer = glow_layer.filter(ImageFilter.GaussianBlur(radius=max(2.0, h / 360)))
    arr += np.asarray(glow_layer, dtype=np.float32) * 0.55
    arr += np.asarray(core_layer, dtype=np.float32) * 0.9

    # Film grain only over the painted scene.
    grain = rng.normal(0.0, 2.4, (h, w, 1)).astype(np.float32)
    scene_mask = (np.clip((xx / w - (scene_start - 0.04)) / 0.2, 0, 1))[..., None]
    arr += grain * scene_mask

    arr = np.clip(arr, 0, 255).astype(np.uint8)
    return Image.fromarray(arr, mode="RGB")


def build_hero_art() -> None:
    logo = Image.open(LOGO).convert("RGB")
    lw, lh = logo.size

    # Desktop 16:9 master: 3840 x 2160. Left half stays true black.
    W, H = 3840, 2160
    scaled_w = W
    scaled_h = round(lh * (W / lw))
    offset_y = (H - scaled_h) // 2
    resized = logo.resize((scaled_w, scaled_h), Image.Resampling.LANCZOS)
    resized = resized.filter(ImageFilter.UnsharpMask(radius=2.2, percent=78, threshold=2))
    wide = Image.new("RGB", (W, H), (0, 0, 0))
    wide.paste(resized, (0, offset_y))

    scale = W / lw
    moon_cx = 1352 * scale
    moon_cy = 315 * scale + offset_y
    moon_r = 356 * scale
    wide = add_atmosphere(
        wide,
        moon_center=(moon_cx, moon_cy),
        moon_radius=moon_r,
        mist_strength=1.0,
        embers=90,
        seed=11,
        scene_start=0.46,
    )
    # Keep the far-left copy zone pure black after atmosphere blending.
    arr = np.asarray(wide, dtype=np.float32).copy()
    xx = np.arange(W, dtype=np.float32)[None, :]
    fade = np.clip((xx - W * 0.405) / (W * 0.055), 0, 1)
    arr *= fade[..., None]
    wide = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), mode="RGB")
    wide.save(PUBLIC / "images" / "hero-blood-moon.webp", "WEBP", quality=89, method=6)

    # Mobile square-focus crop: moon, katana and peak centered.
    crop_box = (900, 0, 1800, 866)
    crop = logo.crop(crop_box)
    MS = 1800
    scale_m = MS / crop.width
    crop_h = round(crop.height * scale_m)
    crop_r = crop.resize((MS, crop_h), Image.Resampling.LANCZOS).filter(
        ImageFilter.UnsharpMask(radius=1.8, percent=72, threshold=2)
    )
    mobile = Image.new("RGB", (MS, MS), (0, 0, 0))
    mobile.paste(crop_r, (0, (MS - crop_h) // 2))
    moon_cx_m = (1352 - crop_box[0]) * scale_m
    moon_cy_m = 315 * scale_m + (MS - crop_h) // 2
    mobile = add_atmosphere(
        mobile,
        moon_center=(moon_cx_m, moon_cy_m),
        moon_radius=356 * scale_m,
        mist_strength=0.85,
        embers=44,
        seed=23,
        scene_start=0.0,
    )
    # Fade the bottom into the black content area.
    arr = np.asarray(mobile, dtype=np.float32).copy()
    yy = np.arange(MS, dtype=np.float32)[:, None]
    bottom_fade = 1.0 - np.clip((yy - MS * 0.78) / (MS * 0.22), 0, 1) ** 1.6
    arr *= bottom_fade[..., None]
    mobile = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), mode="RGB")
    mobile.save(PUBLIC / "images" / "hero-blood-moon-mobile.webp", "WEBP", quality=89, method=6)


def build_mark_and_icons() -> None:
    logo = Image.open(LOGO).convert("RGB")
    # Tight square emblem for navigation, social cards and icons.
    crop = logo.crop((1040, 88, 1664, 712)).resize((1024, 1024), Image.Resampling.LANCZOS)
    crop = crop.filter(ImageFilter.UnsharpMask(radius=2.0, percent=80, threshold=2))
    crop.save(PUBLIC / "logo" / "bl0odm0on-mark.webp", "WEBP", quality=91, method=6)
    crop.save(PUBLIC / "logo" / "bl0odm0on-mark.png", "PNG", optimize=True)

    icon = crop.resize((256, 256), Image.Resampling.LANCZOS)
    icon = ImageEnhance.Contrast(icon).enhance(1.06)
    icon.save(APP / "icon.png", "PNG", optimize=True)
    icon.resize((180, 180), Image.Resampling.LANCZOS).save(APP / "apple-icon.png", "PNG", optimize=True)
    icon = crop.resize((256, 256), Image.Resampling.LANCZOS)
    icon = ImageEnhance.Contrast(icon).enhance(1.06)
    icon.save(APP / "icon.png", "PNG", optimize=True)
    icon.resize((180, 180), Image.Resampling.LANCZOS).save(APP / "apple-icon.png", "PNG", optimize=True)
    # Turbopack requires RGBA frames inside ICO containers that embed PNG data.
    ico_sizes = [16, 32, 48, 64]
    ico = icon.resize((256, 256), Image.Resampling.LANCZOS).convert("RGBA")
    ico.save(APP / "favicon.ico", format="ICO", sizes=[(s, s) for s in ico_sizes])


def build_about_katana() -> None:
    """4:5 portrait plate for the About section, cropped from the original logo.

    The source logo is never modified. A 500 x 625 window centred on the moon
    and katana is scaled to 1200 x 1500, deepened toward the site's darker
    crimson range and finished with a soft vignette.
    """
    logo = Image.open(LOGO).convert("RGB")
    panel = logo.crop((1082, 90, 1582, 715)).resize((1200, 1500), Image.Resampling.LANCZOS)

    arr = np.asarray(panel, dtype=np.float32).copy()
    arr[..., 0] *= 0.62
    arr[..., 1] *= 0.9
    arr[..., 2] *= 0.9

    yy = np.linspace(0.0, 1.0, 1500, dtype=np.float32)[:, None]
    vignette = (
        1.0
        - 0.3 * np.clip((yy - 0.74) / 0.26, 0, 1) ** 1.5
        - 0.16 * np.clip((0.18 - yy) / 0.18, 0, 1) ** 1.5
    )
    arr *= vignette[..., None]

    out = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), mode="RGB")
    out = out.filter(ImageFilter.UnsharpMask(radius=1.6, percent=55, threshold=3))
    out.save(PUBLIC / "images" / "about-katana.webp", "WEBP", quality=88, method=6)


def _load_web_font(name: str, size: int) -> ImageFont.FreeTypeFont:
    """Loads a self-hosted WOFF2 font for Pillow, decompressing it in memory.

    Uses fontTools + brotli when available. If they are not installed the
    function falls back to common system fonts so the OG card still renders.
    """
    path = PUBLIC / "fonts" / f"{name}.woff2"
    try:
        from fontTools.ttLib import TTFont

        font = TTFont(str(path))
        font.flavor = None
        buffer = BytesIO()
        font.save(buffer)
        buffer.seek(0)
        return ImageFont.truetype(buffer, size)
    except Exception:
        if "bebas" in name:
            fallbacks = ["C:/Windows/Fonts/impact.ttf", "/System/Library/Fonts/Supplemental/Impact.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]
        elif "mono" in name:
            fallbacks = ["C:/Windows/Fonts/consola.ttf", "/System/Library/Fonts/Menlo.ttc", "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]
        else:
            fallbacks = ["C:/Windows/Fonts/arialbd.ttf", "/System/Library/Fonts/Supplemental/Arial Bold.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]
        for fallback in fallbacks:
            if Path(fallback).exists():
                return ImageFont.truetype(fallback, size)
        return ImageFont.load_default(size)


def _smoothstep(edge0: float, edge1: float, value: np.ndarray) -> np.ndarray:
    t = np.clip((value - edge0) / (edge1 - edge0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def _tracked_width(draw: ImageDraw.ImageDraw, text: str, font: ImageFont.FreeTypeFont, tracking: float) -> float:
    return sum(draw.textlength(ch, font=font) for ch in text) + tracking * max(len(text) - 1, 0)


def _draw_tracked(
    draw: ImageDraw.ImageDraw,
    x: float,
    y: float,
    text: str,
    font: ImageFont.FreeTypeFont,
    fill: tuple[int, int, int, int] | tuple[int, int, int],
    tracking: float = 0.0,
) -> float:
    for ch in text:
        draw.text((x, y), ch, font=font, fill=fill)
        x += draw.textlength(ch, font=font) + tracking
    return x


def _fit_font(
    draw: ImageDraw.ImageDraw,
    name: str,
    text: str,
    max_size: int,
    max_width: float,
    tracking: float = 0.0,
    min_size: int = 12,
) -> ImageFont.FreeTypeFont:
    size = max_size
    while size > min_size:
        font = _load_web_font(name, size)
        if _tracked_width(draw, text, font, tracking) <= max_width:
            return font
        size -= 1
    return _load_web_font(name, min_size)


def build_og_image() -> None:
    """Builds the 1200 x 630 Open Graph / social card.

    Left: eyebrow, wordmark, crimson rule, tagline and CTFtime ID.
    Right: the blood moon, katana and mountain ridge from the supplied logo.
    """
    width, height = 1200, 630
    canvas = Image.new("RGB", (width, height), (0, 0, 0))

    logo = Image.open(LOGO).convert("RGB")
    lw, lh = logo.size
    scale = height / lh
    scaled_w = round(lw * scale)
    art = logo.resize((scaled_w, height), Image.Resampling.LANCZOS).filter(
        ImageFilter.UnsharpMask(radius=1.1, percent=55, threshold=2)
    )
    offset_x = 890 - round(1352 * scale)
    canvas.paste(art, (offset_x, 0))

    # Darken the left side behind the typography while leaving the moon intact.
    arr = np.asarray(canvas, dtype=np.float32).copy()
    xx = np.arange(width, dtype=np.float32)[None, :]
    yy = np.arange(height, dtype=np.float32)[:, None]
    left_fade = 1.0 - _smoothstep(0.34, 0.72, xx / width)
    arr *= (1.0 - 0.92 * left_fade)[..., None]
    arr *= (1.0 - 0.26 * _smoothstep(0.64, 1.0, yy / height))[..., None]
    # Subtle grain keeps large dark areas from banding in JPEG.
    grain = np.random.default_rng(436089).normal(0.0, 0.9, (height, width, 1)).astype(np.float32)
    grain_mask = np.clip(1.0 - left_fade + 0.4, 0.0, 1.0)[..., None]
    arr += grain * grain_mask
    canvas = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), mode="RGB")

    draw = ImageDraw.Draw(canvas, "RGBA")
    ink = (245, 245, 245, 255)
    mute = (188, 188, 188, 255)
    crimson = (204, 0, 0, 255)
    accent = (255, 74, 74, 255)
    left = 68

    mono_small = _load_web_font("jetbrains-mono-latin", 15)
    mono_tiny = _load_web_font("jetbrains-mono-latin", 13)

    # Eyebrow
    draw.rectangle((left, 124, left + 26, 126), fill=crimson)
    _draw_tracked(draw, left + 42, 115, "INDIA / CAPTURE THE FLAG TEAM", mono_small, (216, 216, 216, 255), tracking=2.4)

    # Wordmark
    wordmark = "Bl0odM0on"
    wordmark_tracking = 2.0
    wordmark_font = _fit_font(draw, "bebas-neue-latin", wordmark, 196, 606, tracking=wordmark_tracking)
    _draw_tracked(draw, left - 4, 150, wordmark, wordmark_font, ink, tracking=wordmark_tracking)

    # Crimson rule
    draw.rectangle((left, 331, left + 72, 335), fill=crimson)

    # Tagline
    tagline = "Under the blood moon, we hunt flags."
    tagline_font = _fit_font(draw, "inter-latin", tagline, 29, 548)
    draw.text((left, 362), tagline, font=tagline_font, fill=(232, 232, 232, 255))

    # Footer row: CTFtime reference and a quiet kanji accent.
    footer_y = 548
    x = _draw_tracked(draw, left, footer_y, "CTFTIME", mono_small, accent, tracking=2.2)
    _draw_tracked(draw, x, footer_y, " / 436089", mono_small, mute, tracking=2.2)

    kanji = "血月"
    try:
        jp_font = _load_web_font("noto-serif-jp-subset", 25)
        kanji_tracking = 5.0
        kanji_w = _tracked_width(draw, kanji, jp_font, kanji_tracking)
        _draw_tracked(draw, width - 68 - kanji_w, footer_y - 7, kanji, jp_font, (255, 255, 255, 196), tracking=kanji_tracking)
    except Exception:
        pass

    # Fine frame: top-left and bottom-right tick marks in the brand crimson.
    draw.rectangle((left, 44, left + 36, 46), fill=(204, 0, 0, 255))
    draw.rectangle((width - 68 - 36, height - 44, width - 68, height - 42), fill=(120, 0, 0, 255))

    canvas.save(PUBLIC / "images" / "og-image.jpg", "JPEG", quality=91, optimize=True, progressive=True, subsampling=0)


def build_textures() -> None:
    # Fine monochrome film grain with transparency. Tiled over the whole site.
    size = 256
    rng = np.random.default_rng(77)
    grain = rng.random((size, size))
    grain = (grain ** 2.2) * 255
    alpha = np.clip(grain, 0, 255).astype(np.uint8)
    rgb = np.full((size, size, 3), 235, dtype=np.uint8)
    rgba = np.dstack([rgb, alpha])
    Image.fromarray(rgba, mode="RGBA").save(PUBLIC / "textures" / "grain.png", optimize=True)

    # Crimson mist sheet used for slow ambient movement.
    w, h = 1536, 512
    rng = np.random.default_rng(99)
    base = fbm(h, w, [220, 120, 60, 30], [1.0, 0.65, 0.4, 0.2], rng)
    base2 = fbm(h, w, [180, 90, 45], [1.0, 0.5, 0.3], rng)
    vertical = np.exp(-(((np.arange(h)[:, None] / h) - 0.52) / 0.30) ** 2)
    xx = np.linspace(0, 1, w)[None, :]
    edge = np.clip(xx / 0.18, 0, 1) * np.clip((1 - xx) / 0.18, 0, 1)
    alpha = np.clip((base * 0.72 + base2 * 0.28 - 0.46) * 2.7, 0, 1) * vertical * edge
    rgb = np.zeros((h, w, 3), dtype=np.uint8)
    rgb[..., 0] = 165
    rgb[..., 1] = 14
    rgb[..., 2] = 16
    rgba = np.dstack([rgb, (alpha * 255).astype(np.uint8)])
    Image.fromarray(rgba, mode="RGBA").save(PUBLIC / "textures" / "mist-crimson.webp", "WEBP", quality=86, method=6)

    # Faint ink-wash paper texture for portrait plates (used in SVG/HTML backgrounds).
    pw, ph = 512, 512
    rng = np.random.default_rng(123)
    paper = fbm(ph, pw, [96, 48, 24, 12, 6], [1.0, 0.7, 0.5, 0.3, 0.2], rng)
    paper = np.clip((paper - 0.5) * 140 + 128, 0, 255).astype(np.uint8)
    Image.fromarray(np.dstack([paper, paper, paper]), mode="RGB").save(
        PUBLIC / "textures" / "ink-wash.webp", "WEBP", quality=82, method=6
    )


def main() -> None:
    ensure_dirs()
    print("Building blood moon disc...")
    build_moon_disc()
    print("Building hero paintings...")
    build_hero_art()
    print("Building marks, favicon and icons...")
    build_mark_and_icons()
    print("Building About katana plate...")
    build_about_katana()
    print("Building social share card...")
    build_og_image()
    print("Building textures...")
    build_textures()
    print("Done.")


if __name__ == "__main__":
    main()

from pathlib import Path
from PIL import Image, ImageDraw

PUBLIC_DIR = Path(__file__).resolve().parent.parent / "public"
PUBLIC_DIR.mkdir(parents=True, exist_ok=True)

TEAL_BG = (15, 92, 92, 255)        # #0f5c5c
TEAL_DARK = (11, 68, 68, 255)      # #0b4444
TEAL_MINT = (45, 212, 191, 255)    # #2dd4bf
IVORY = (246, 244, 239, 255)       # #f6f4ef
AMBER = (251, 191, 36, 255)        # #fbbf24


def draw_icon(size: int, maskable: bool = False) -> Image.Image:
    # Supersample at 4x for crisp anti-aliased edges
    scale = 4
    s = size * scale
    img = Image.new("RGBA", (s, s), TEAL_BG if maskable else (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    if not maskable:
        pad = int(s * 0.04)
        radius = int(s * 0.22)
        draw.rounded_rectangle([pad, pad, s - pad, s - pad], radius=radius, fill=TEAL_BG)
        inset = int(s * 0.09)
        draw.rounded_rectangle(
            [inset, inset, s - inset, s - inset],
            radius=int(s * 0.16),
            outline=(45, 212, 191, 70),
            width=max(2, int(s * 0.018)),
        )

    # Safe zone scale: maskable icons keep artwork inside central ~68%
    content_scale = 0.68 if maskable else 0.84
    cx = cy = s / 2
    ring_r = s * 0.33 * content_scale
    ring_w = max(4, int(s * 0.065 * content_scale))

    bbox = [cx - ring_r, cy - ring_r, cx + ring_r, cy + ring_r]
    draw.arc(bbox, start=0, end=360, fill=TEAL_DARK, width=ring_w)
    draw.arc(bbox, start=-90, end=155, fill=IVORY, width=ring_w)

    # Rounded end caps on arc
    import math
    for deg in (-90, 155):
        rad = math.radians(deg)
        r_mid = ring_r - ring_w / 2
        px = cx + r_mid * math.cos(rad)
        py = cy + r_mid * math.sin(rad)
        cap_r = ring_w / 2
        draw.ellipse([px - cap_r, py - cap_r, px + cap_r, py + cap_r], fill=IVORY)

    # Clock hands
    hand_w = max(3, int(s * 0.052 * content_scale))
    draw.line([cx, cy, cx, cy - ring_r * 0.56], fill=IVORY, width=hand_w)
    draw.line([cx, cy, cx + ring_r * 0.44, cy + ring_r * 0.25], fill=AMBER, width=hand_w)

    # Round caps + center pivot
    dot_r = hand_w / 2
    draw.ellipse([cx - dot_r, cy - ring_r * 0.56 - dot_r, cx + dot_r, cy - ring_r * 0.56 + dot_r], fill=IVORY)
    ex, ey = cx + ring_r * 0.44, cy + ring_r * 0.25
    draw.ellipse([ex - dot_r, ey - dot_r, ex + dot_r, ey + dot_r], fill=AMBER)

    pivot_r = s * 0.048 * content_scale
    draw.ellipse([cx - pivot_r, cy - pivot_r, cx + pivot_r, cy + pivot_r], fill=AMBER)

    # Three classroom dots (representing groups / students)
    dots_y = cy + ring_r * 0.78
    dot_rad = s * 0.032 * content_scale
    spacing = s * 0.095 * content_scale
    for offset, color in ((-spacing * 1.4, TEAL_MINT), (-spacing * 0.4, AMBER), (spacing * 0.6, IVORY)):
        dx = cx + offset
        draw.ellipse([dx - dot_rad, dots_y - dot_rad, dx + dot_rad, dots_y + dot_rad], fill=color)

    return img.resize((size, size), Image.Resampling.LANCZOS)


def main() -> None:
    targets = [
        ("pwa-192x192.png", 192, False),
        ("pwa-512x512.png", 512, False),
        ("maskable-icon-512x512.png", 512, True),
        ("apple-touch-icon.png", 180, True),
    ]
    for filename, size, maskable in targets:
        out_path = PUBLIC_DIR / filename
        draw_icon(size, maskable=maskable).save(out_path, format="PNG")
        print(f"Generated {out_path} ({size}x{size}, maskable={maskable})")


if __name__ == "__main__":
    main()

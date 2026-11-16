"""
AgriAI Pro — PWA Icon Generator
Generates all required icon sizes using Pillow.
"""
from PIL import Image, ImageDraw, ImageFont
import os, math

OUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'icons')
os.makedirs(OUT_DIR, exist_ok=True)

BG        = (10, 15, 26)        # #0a0f1a
EMERALD   = (16, 185, 129)      # #10b981
TEAL      = (13, 148, 100)      # darker emerald for depth
WHITE     = (255, 255, 255)
GOLD      = (251, 191, 36)      # accent for leaf veins

def draw_icon(size):
    img  = Image.new('RGBA', (size, size), BG)
    draw = ImageDraw.Draw(img)
    s    = size

    # ── Background rounded rectangle ──────────────────────────────────────
    r = int(s * 0.18)   # corner radius
    draw.rounded_rectangle([0, 0, s-1, s-1], radius=r, fill=BG)

    # ── Outer emerald ring (subtle) ───────────────────────────────────────
    ring_w = max(2, int(s * 0.025))
    draw.arc([ring_w, ring_w, s-ring_w-1, s-ring_w-1],
             start=0, end=360, fill=(16,185,129, 80), width=ring_w)

    cx, cy = s // 2, s // 2

    # ── Leaf / plant silhouette ───────────────────────────────────────────
    # Main leaf — a rotated ellipse pointing top-right
    lw = int(s * 0.44)
    lh = int(s * 0.28)
    angle_deg = -35
    # Draw a filled ellipse then rotate via polygon approximation
    leaf_cx = cx + int(s * 0.05)
    leaf_cy = cy - int(s * 0.04)

    # Approximate leaf as a polygon (tapered ellipse)
    pts = []
    n = 32
    for i in range(n):
        t = 2 * math.pi * i / n
        # Tapered: smaller at the tip
        taper = 1.0 - 0.35 * abs(math.cos(t))
        px = lw/2 * math.cos(t) * taper
        py = lh/2 * math.sin(t)
        # Rotate
        rad = math.radians(angle_deg)
        rx = px * math.cos(rad) - py * math.sin(rad) + leaf_cx
        ry = px * math.sin(rad) + py * math.cos(rad) + leaf_cy
        pts.append((rx, ry))
    draw.polygon(pts, fill=EMERALD)

    # Leaf vein (central line from base to tip)
    vein_len = int(lw * 0.75)
    rad = math.radians(angle_deg)
    vx1 = leaf_cx - vein_len//2 * math.cos(rad)
    vy1 = leaf_cy - vein_len//2 * math.sin(rad)
    vx2 = leaf_cx + vein_len//2 * math.cos(rad)
    vy2 = leaf_cy + vein_len//2 * math.sin(rad)
    vein_w = max(1, int(s * 0.015))
    draw.line([(vx1, vy1), (vx2, vy2)], fill=TEAL, width=vein_w)

    # ── Stem ──────────────────────────────────────────────────────────────
    stem_x  = cx - int(s * 0.08)
    stem_y1 = cy + int(s * 0.08)
    stem_y2 = cy + int(s * 0.30)
    stem_w  = max(2, int(s * 0.028))
    draw.line([(stem_x, stem_y1), (stem_x, stem_y2)], fill=TEAL, width=stem_w)

    # ── "AI" text badge ──────────────────────────────────────────────────
    badge_r = int(s * 0.24)
    badge_x = cx + int(s * 0.14)
    badge_y = cy + int(s * 0.14)
    # Dark circle
    draw.ellipse([badge_x - badge_r, badge_y - badge_r,
                  badge_x + badge_r, badge_y + badge_r],
                 fill=(10, 15, 26, 230))
    # Emerald border
    brd_w = max(1, int(s * 0.018))
    draw.arc([badge_x-badge_r, badge_y-badge_r,
              badge_x+badge_r, badge_y+badge_r],
             start=0, end=360, fill=EMERALD, width=brd_w)

    # "AI" letters
    font_size = max(8, int(badge_r * 1.1))
    try:
        font = ImageFont.truetype("arial.ttf", font_size)
    except Exception:
        try:
            font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", font_size)
        except Exception:
            font = ImageFont.load_default()

    text = "AI"
    bbox = draw.textbbox((0, 0), text, font=font)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    draw.text((badge_x - tw//2, badge_y - th//2 - bbox[1]//2),
              text, fill=WHITE, font=font)

    return img

SIZES = [72, 96, 128, 144, 152, 180, 192, 384, 512]

for sz in SIZES:
    img = draw_icon(sz)
    # Save as RGB PNG (no alpha) for broader compatibility
    out = img.convert('RGB')
    fname = f'icon-{sz}.png' if sz != 180 else 'apple-touch-icon.png'
    path = os.path.join(OUT_DIR, fname)
    out.save(path, 'PNG', optimize=True)
    print(f'  Created {fname} ({sz}x{sz})')

# Also save icon-192 and icon-512 explicitly (already done above)
# Create maskable variants (same icon, browsers use them for adaptive icons)
for sz in [192, 512]:
    img = draw_icon(sz)
    out = img.convert('RGB')
    path = os.path.join(OUT_DIR, f'icon-{sz}.png')
    out.save(path, 'PNG', optimize=True)

# Screenshot placeholders (simple dark + text)
for w, h, name in [(390, 844, 'screenshot-mobile.png'), (1280, 800, 'screenshot-desktop.png')]:
    ss = Image.new('RGB', (w, h), BG)
    d  = ImageDraw.Draw(ss)
    try:
        f = ImageFont.truetype("arial.ttf", max(14, w//30))
    except Exception:
        f = ImageFont.load_default()
    label = f'AgriAI Pro — {w}x{h}'
    bb = d.textbbox((0,0), label, font=f)
    d.text(((w - (bb[2]-bb[0]))//2, (h - (bb[3]-bb[1]))//2), label, fill=EMERALD, font=f)
    ss.save(os.path.join(OUT_DIR, name), 'PNG')
    print(f'  Created {name}')

print('Done — all icons generated.')

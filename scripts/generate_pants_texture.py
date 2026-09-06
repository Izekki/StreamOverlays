import os
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

GUIDE_PATH = 'public/guide_pans.png'
OUTPUT_DIR = 'public'

# Color Palette (faithfully matched from reference_all.png)
COLOR_NAVY = (30, 33, 51, 255)            # #1e2133 Base pants fabric
COLOR_NAVY_LIGHT = (42, 47, 72, 255)      # #2a2f48 Low-poly facet highlight
COLOR_NAVY_DARK = (20, 22, 35, 255)       # #141623 Low-poly facet shadow / deep folds
COLOR_SEAM = (14, 16, 24, 255)            # Structural seam lines
COLOR_CHARCOAL_RIB = (24, 26, 38, 255)    # #181a26 Ankle cuffs & waistband ribbing
COLOR_RIB_LINE = (38, 42, 58, 255)        # Rib vertical lines

# Cargo Pocket colors
COLOR_POCKET_BASE = (26, 29, 45, 255)     # Pocket patch body
COLOR_POCKET_FLAP = (34, 38, 58, 255)     # Pocket top flap
COLOR_PURPLE_STRAP = (128, 44, 148, 255)  # #802c94 Purple U-strap
COLOR_PURPLE_SHINE = (165, 68, 188, 255)  # #a544bc Strap highlight edge
COLOR_PURPLE_DARK = (60, 20, 72, 255)     # Strap backing / shadow
COLOR_RIVET_BASE = (205, 210, 225, 255)   # Metallic rivet
COLOR_RIVET_SHINE = (255, 255, 255, 255)  # Rivet specular shine
COLOR_RIVET_SHADOW = (100, 105, 125, 255) # Rivet shadow ring

def generate_faceted_background(width, height):
    """Generates subtle anime-style faceted polygon shading across the fabric"""
    img = Image.new('RGBA', (width, height), COLOR_NAVY)
    draw = ImageDraw.Draw(img)
    
    np.random.seed(42)
    step_y = 64
    step_x = 48
    
    grid = []
    for y in range(-step_y, height + step_y * 2, step_y):
        row = []
        for x in range(-step_x, width + step_x * 2, step_x):
            jx = x + np.random.randint(-16, 16)
            jy = y + np.random.randint(-16, 16)
            row.append((jx, jy))
        grid.append(row)
        
    for r in range(len(grid) - 1):
        for c in range(len(grid[0]) - 1):
            p00 = grid[r][c]
            p01 = grid[r][c+1]
            p10 = grid[r+1][c]
            p11 = grid[r+1][c+1]
            
            # Triangle 1: p00, p01, p10
            val = np.random.randint(-7, 9)
            col1 = (
                max(18, min(48, COLOR_NAVY[0] + val)),
                max(20, min(54, COLOR_NAVY[1] + int(val * 1.1))),
                max(32, min(75, COLOR_NAVY[2] + int(val * 1.4))),
                255
            )
            draw.polygon([p00, p01, p10], fill=col1)
            
            # Triangle 2: p01, p11, p10
            val2 = np.random.randint(-7, 9)
            col2 = (
                max(18, min(48, COLOR_NAVY[0] + val2)),
                max(20, min(54, COLOR_NAVY[1] + int(val2 * 1.1))),
                max(32, min(75, COLOR_NAVY[2] + int(val2 * 1.4))),
                255
            )
            draw.polygon([p01, p11, p10], fill=col2)
            
    return img

def draw_cargo_pocket(draw, cx, cy, is_right_leg=False):
    """
    Draws the exact cargo pocket with flap, 2 silver rivets,
    and the purple U-shaped hanging pull strap.
    cx, cy: center coordinates of the pocket on the texture
    """
    pw = 114  # pocket width
    ph = 150  # pocket total height
    px0 = cx - pw // 2
    px1 = cx + pw // 2
    py0 = cy - ph // 2
    py1 = cy + ph // 2
    
    # 1. Pocket Shadow / outline
    draw.rectangle([px0 - 2, py0 - 2, px1 + 2, py1 + 2], fill=COLOR_NAVY_DARK)
    
    # 2. Main Pocket Body (Patch)
    flap_h = 42
    body_y0 = py0 + flap_h - 4
    draw.rectangle([px0, body_y0, px1, py1], fill=COLOR_POCKET_BASE)
    
    # Pocket side pleats / seams
    draw.rectangle([px0, body_y0, px1, py1], outline=COLOR_SEAM, width=2)
    # Double stitched border
    draw.rectangle([px0 + 4, body_y0 + 4, px1 - 4, py1 - 4], outline=(20, 23, 36, 180), width=1)
    
    # Subtle vertical pleat down center of pocket
    draw.line([(cx - 1, body_y0 + 6), (cx - 1, py1 - 6)], fill=(20, 22, 34, 160), width=1)
    draw.line([(cx + 1, body_y0 + 6), (cx + 1, py1 - 6)], fill=(38, 42, 64, 160), width=1)

    # 3. Hanging Purple U-Strap
    strap_w = 46
    strap_h = 86
    sx0 = cx - strap_w // 2
    sx1 = cx + strap_w // 2
    sy0 = py0 + flap_h - 8
    sy1 = sy0 + strap_h
    
    strap_thick = 11
    # Outer rounded U shape
    draw.rounded_rectangle([sx0, sy0, sx1, sy1], radius=strap_w // 2, fill=COLOR_PURPLE_STRAP)
    draw.rounded_rectangle([sx0, sy0, sx1, sy1], radius=strap_w // 2, outline=COLOR_PURPLE_SHINE, width=1)
    
    # Inner cutout to form the hollow "U" loop
    in_x0 = sx0 + strap_thick
    in_x1 = sx1 - strap_thick
    in_y0 = sy0 - 2
    in_y1 = sy1 - strap_thick
    draw.rounded_rectangle([in_x0, in_y0, in_x1, in_y1], radius=(in_x1 - in_x0) // 2, fill=COLOR_POCKET_BASE)
    draw.rounded_rectangle([in_x0, in_y0, in_x1, in_y1], radius=(in_x1 - in_x0) // 2, outline=COLOR_PURPLE_DARK, width=1)

    # 4. Flap Over the Top
    draw.rectangle([px0 - 3, py0, px1 + 3, py0 + flap_h], fill=COLOR_POCKET_FLAP)
    draw.rectangle([px0 - 3, py0, px1 + 3, py0 + flap_h], outline=COLOR_SEAM, width=2)
    draw.line([(px0 - 1, py0 + flap_h - 4), (px1 + 1, py0 + flap_h - 4)], fill=(48, 54, 82, 255), width=1)
    draw.line([(px0 - 2, py0 + flap_h + 1), (px1 + 2, py0 + flap_h + 1)], fill=(12, 14, 20, 200), width=2)

    # 5. Two Metallic Silver Snaps / Rivets
    rivet_r = 7
    rivet_dist = 28
    for rx in [cx - rivet_dist, cx + rivet_dist]:
        ry = py0 + flap_h // 2 - 1
        draw.ellipse([rx - rivet_r - 1, ry - rivet_r, rx + rivet_r + 1, ry + rivet_r + 2], fill=(12, 14, 22, 220))
        draw.ellipse([rx - rivet_r, ry - rivet_r, rx + rivet_r, ry + rivet_r], fill=COLOR_RIVET_BASE)
        draw.ellipse([rx - rivet_r + 2, ry - rivet_r + 2, rx + rivet_r - 2, ry + rivet_r - 2], outline=COLOR_RIVET_SHADOW, width=1)
        draw.ellipse([rx - 3, ry - 3, rx - 1, ry - 1], fill=COLOR_RIVET_SHINE)

def main():
    print("Generating VRoid Pants texture...")
    guide = Image.open(GUIDE_PATH).convert('RGBA')
    w, h = guide.size
    
    # 1. Generate base faceted fabric canvas
    canvas = generate_faceted_background(w, h)
    draw = ImageDraw.Draw(canvas)
    
    # 2. Main Seams across legs
    draw.line([(262, 0), (262, h)], fill=COLOR_SEAM, width=2)
    draw.line([(762, 0), (762, h)], fill=COLOR_SEAM, width=2)
    draw.line([(384, 180), (384, h)], fill=(22, 24, 38, 140), width=1)
    draw.line([(640, 180), (640, h)], fill=(22, 24, 38, 140), width=1)
    draw.line([(512, 0), (512, 300)], fill=COLOR_SEAM, width=2)
    
    # 3. Waistband (Top: Y = 0 to 52)
    y_waist = 52
    draw.rectangle([0, 0, w, y_waist], fill=COLOR_CHARCOAL_RIB)
    draw.line([(0, y_waist), (w, y_waist)], fill=COLOR_SEAM, width=3)
    for ry in [14, 28, 42]:
        draw.line([(0, ry), (w, ry)], fill=COLOR_RIB_LINE, width=1)
        
    # 4. Ankle Cuffs (Bottom: Y = 915 to 1024)
    y_cuff = 915
    draw.rectangle([0, y_cuff, w, h], fill=COLOR_CHARCOAL_RIB)
    draw.line([(0, y_cuff), (w, y_cuff)], fill=COLOR_SEAM, width=3)
    for rx in range(0, w, 4):
        draw.line([(rx, y_cuff + 2), (rx, h)], fill=COLOR_RIB_LINE, width=1)
        
    # 5. Cargo Pockets on Outseams
    print("Drawing Left Leg cargo pocket...")
    draw_cargo_pocket(draw, cx=262, cy=435, is_right_leg=False)
    
    print("Drawing Right Leg cargo pocket...")
    draw_cargo_pocket(draw, cx=762, cy=435, is_right_leg=True)
    
    # 6. Save versions
    out_1k = os.path.join(OUTPUT_DIR, 'urban_pants_vroid_texture.png')
    canvas.save(out_1k, 'PNG')
    print(f"Saved {out_1k}")
    
    canvas_2k = canvas.resize((2048, 2048), Image.Resampling.LANCZOS)
    out_2k = os.path.join(OUTPUT_DIR, 'urban_pants_vroid_texture_2k.png')
    canvas_2k.save(out_2k, 'PNG')
    print(f"Saved {out_2k}")
    
    vis = canvas.copy()
    vis.paste(guide, (0, 0), guide)
    out_vis = os.path.join(OUTPUT_DIR, 'urban_pants_vroid_texture_with_guide.png')
    vis.save(out_vis, 'PNG')
    print(f"Saved {out_vis}")

if __name__ == '__main__':
    main()

import os
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

GUIDE_PATH = 'public/guide_shoes.png'
OUTPUT_DIR = 'public'

# Color Palette (matched from reference_all.png inset_sneaker.png)
COLOR_NAVY = (30, 34, 53, 255)            # #1e2235 Base shoe upper fabric
COLOR_NAVY_LIGHT = (44, 50, 76, 255)      # #2c324c Facet highlight
COLOR_NAVY_DARK = (18, 20, 32, 255)       # #121420 Facet shadow / deep folds
COLOR_SEAM = (14, 16, 26, 255)            # Seams & panel outlines

# Midsole & Outsole
COLOR_MIDSOLE_WHITE = (242, 244, 250, 255)# Chunky white midsole
COLOR_MIDSOLE_SHADOW = (205, 210, 222, 255)# Sculpted sole contour lines
COLOR_OUTSOLE_PURPLE = (91, 41, 114, 255) # #5b2972 Purple rubber bottom
COLOR_OUTSOLE_TREAD = (66, 29, 84, 255)   # Outsole tread grooves
COLOR_HEEL_WEDGE = (107, 40, 128, 255)    # #6b2880 Midsole purple heel wedge

# Shoe Upper Accents
COLOR_PURPLE_STRIPE = (128, 44, 148, 255) # #802c94 Lateral chevron / flash
COLOR_PURPLE_SHINE = (165, 68, 188, 255)  # #a544bc Stripe highlight edge
COLOR_PURPLE_DARK = (60, 20, 72, 255)     # Stripe shadow
COLOR_MAGENTA_BADGE = (223, 88, 144, 255) # #df5890 Tongue square logo
COLOR_BADGE_BORDER = (58, 18, 70, 255)    # Plum border
COLOR_LACES = (22, 25, 38, 255)           # Dark charcoal laces
COLOR_LACE_HIGHLIGHT = (45, 52, 78, 255)  # Lace strand highlight
COLOR_EYELET = (140, 146, 168, 255)       # Metallic eyelet ring
COLOR_COLLAR_LINING = (20, 22, 34, 255)   # Interior ankle padding

def generate_faceted_background(width, height):
    """Generates subtle anime-style faceted polygon shading across the upper"""
    img = Image.new('RGBA', (width, height), COLOR_NAVY)
    draw = ImageDraw.Draw(img)
    
    np.random.seed(99)
    step_y = 32
    step_x = 28
    
    grid = []
    for y in range(-step_y, height + step_y * 2, step_y):
        row = []
        for x in range(-step_x, width + step_x * 2, step_x):
            jx = x + np.random.randint(-10, 10)
            jy = y + np.random.randint(-10, 10)
            row.append((jx, jy))
        grid.append(row)
        
    for r in range(len(grid) - 1):
        for c in range(len(grid[0]) - 1):
            p00 = grid[r][c]
            p01 = grid[r][c+1]
            p10 = grid[r+1][c]
            p11 = grid[r+1][c+1]
            
            val1 = np.random.randint(-6, 8)
            col1 = (
                max(16, min(50, COLOR_NAVY[0] + val1)),
                max(18, min(56, COLOR_NAVY[1] + int(val1 * 1.1))),
                max(30, min(80, COLOR_NAVY[2] + int(val1 * 1.4))),
                255
            )
            draw.polygon([p00, p01, p10], fill=col1)
            
            val2 = np.random.randint(-6, 8)
            col2 = (
                max(16, min(50, COLOR_NAVY[0] + val2)),
                max(18, min(56, COLOR_NAVY[1] + int(val2 * 1.1))),
                max(30, min(80, COLOR_NAVY[2] + int(val2 * 1.4))),
                255
            )
            draw.polygon([p01, p11, p10], fill=col2)
            
    return img

def draw_sole_outsole(draw, cx, cy, w, h):
    """Draws the purple rubber outsole footprint with grip tread"""
    # Footprint base
    draw.ellipse([cx - w//2, cy - h//2, cx + w//2, cy + h//2], fill=COLOR_OUTSOLE_PURPLE)
    # Outer border
    draw.ellipse([cx - w//2, cy - h//2, cx + w//2, cy + h//2], outline=COLOR_OUTSOLE_TREAD, width=2)
    
    # Traction grooves (horizontal wavy tread bars)
    for ty in range(cy - h//2 + 14, cy + h//2 - 14, 12):
        # find width at this y
        dy = (ty - cy) / (h / 2.0)
        if abs(dy) < 0.95:
            cur_w = int((w / 2.0) * math.sqrt(1 - dy*dy) * 0.82)
            draw.line([(cx - cur_w, ty), (cx + cur_w, ty)], fill=COLOR_OUTSOLE_TREAD, width=3)
            # Center flex notch
            draw.line([(cx - 4, ty - 2), (cx + 4, ty - 2)], fill=COLOR_OUTSOLE_PURPLE, width=3)

def draw_shoe_laces(draw, cx, cy_top, cy_bot, width=32):
    """Draws criss-cross sneaker laces with metallic eyelets"""
    num_crosses = 4
    step = (cy_bot - cy_top) / float(num_crosses)
    
    for i in range(num_crosses):
        y0 = cy_top + i * step
        y1 = y0 + step
        lx0 = cx - width // 2
        rx0 = cx + width // 2
        
        # Eyelets
        for ex in [lx0, rx0]:
            draw.ellipse([ex - 4, y0 - 4, ex + 4, y0 + 4], fill=COLOR_NAVY_DARK)
            draw.ellipse([ex - 3, y0 - 3, ex + 3, y0 + 3], outline=COLOR_EYELET, width=1)
            
        # Cross strands
        draw.line([(lx0, y0), (rx0, y1)], fill=COLOR_LACES, width=4)
        draw.line([(lx0, y0), (rx0, y1)], fill=COLOR_LACE_HIGHLIGHT, width=1)
        
        draw.line([(rx0, y0), (lx0, y1)], fill=COLOR_LACES, width=4)
        draw.line([(rx0, y0), (lx0, y1)], fill=COLOR_LACE_HIGHLIGHT, width=1)
        
    # Final bottom eyelets
    y_last = cy_bot
    for ex in [cx - width // 2, cx + width // 2]:
        draw.ellipse([ex - 4, y_last - 4, ex + 4, y_last + 4], fill=COLOR_NAVY_DARK)
        draw.ellipse([ex - 3, y_last - 3, ex + 3, y_last + 3], outline=COLOR_EYELET, width=1)

def draw_tongue_badge(draw, cx, cy, size=24):
    """Draws the square magenta tongue logo badge from reference_all.png"""
    b0 = cx - size // 2
    b1 = cx + size // 2
    draw.rectangle([b0 - 2, cy - size // 2 - 2, b1 + 2, cy + size // 2 + 2], fill=COLOR_BADGE_BORDER)
    draw.rectangle([b0, cy - size // 2, b1, cy + size // 2], fill=COLOR_MAGENTA_BADGE)
    # Inner emblem detail
    draw.rectangle([cx - 4, cy - 4, cx + 4, cy + 4], fill=COLOR_PURPLE_DARK)
    draw.rectangle([cx - 2, cy - 2, cx + 2, cy + 2], fill=(255, 180, 215, 255))

def draw_lateral_chevron(draw, x0, y0, x1, y1, width=16):
    """Draws the purple diagonal flash / stripe on the shoe quarter"""
    # Angled polygon band
    poly = [
        (x0, y0),
        (x0 + width, y0),
        (x1 + width, y1),
        (x1, y1)
    ]
    draw.polygon(poly, fill=COLOR_PURPLE_STRIPE)
    draw.line([(x0, y0), (x1, y1)], fill=COLOR_PURPLE_SHINE, width=2)
    draw.line([(x0 + width, y0), (x1 + width, y1)], fill=COLOR_PURPLE_DARK, width=2)

def main():
    print("Generating VRoid Shoes texture...")
    guide = Image.open(GUIDE_PATH).convert('RGBA')
    w, h = guide.size
    
    # 1. Base faceted navy canvas
    canvas = generate_faceted_background(w, h)
    draw = ImageDraw.Draw(canvas)
    
    # =========================================================================
    # 2. MIDSOLE / SOLE RIM (Top strip: Y = 0 to 45)
    # =========================================================================
    y_sole_rim = 44
    draw.rectangle([0, 0, w, y_sole_rim], fill=COLOR_MIDSOLE_WHITE)
    # Sculpted sole contours
    draw.line([(0, y_sole_rim), (w, y_sole_rim)], fill=COLOR_SEAM, width=2)
    draw.line([(0, y_sole_rim // 2), (w, y_sole_rim // 2)], fill=COLOR_MIDSOLE_SHADOW, width=1)
    
    # Purple heel wedge accents on both sides of sole rim
    # In reference: Purple wedge insert at heel of midsole
    draw.polygon([(30, y_sole_rim // 2), (80, y_sole_rim // 2), (65, y_sole_rim), (20, y_sole_rim)], fill=COLOR_HEEL_WEDGE)
    draw.polygon([(w - 80, y_sole_rim // 2), (w - 30, y_sole_rim // 2), (w - 20, y_sole_rim), (w - 65, y_sole_rim)], fill=COLOR_HEEL_WEDGE)
    draw.polygon([(220, y_sole_rim // 2), (270, y_sole_rim // 2), (255, y_sole_rim), (210, y_sole_rim)], fill=COLOR_HEEL_WEDGE)

    # =========================================================================
    # 3. OUTSOLES (Footprint treads: Y in 45..178)
    # =========================================================================
    # Left shoe outsole: centered around X = 150, Y = 112
    draw_sole_outsole(draw, cx=150, cy=112, w=96, h=120)
    # Right shoe outsole: centered around X = 360, Y = 112
    draw_sole_outsole(draw, cx=360, cy=112, w=96, h=120)
    
    # =========================================================================
    # 4. SHOE UPPERS (Y in 180..512)
    # =========================================================================
    # Left Shoe (X in 0..256, center ~ 128)
    # Tongue & Laces
    draw_tongue_badge(draw, cx=128, cy=245, size=22)
    draw_shoe_laces(draw, cx=128, cy_top=268, cy_bot=345, width=34)
    # Purple lateral flash stripe (angled on outer quarter)
    draw_lateral_chevron(draw, x0=75, y0=285, x1=40, y1=365, width=14)
    draw_lateral_chevron(draw, x0=180, y0=285, x1=215, y1=365, width=14)
    
    # Right Shoe (X in 256..512, center ~ 384)
    # Tongue & Laces
    draw_tongue_badge(draw, cx=384, cy=245, size=22)
    draw_shoe_laces(draw, cx=384, cy_top=268, cy_bot=345, width=34)
    # Purple lateral flash stripe
    draw_lateral_chevron(draw, x0=330, y0=285, x1=295, y1=365, width=14)
    draw_lateral_chevron(draw, x0=435, y0=285, x1=470, y1=365, width=14)
    
    # Ankle padded collars and heel counter tabs at bottom (Y ~ 470..512)
    draw.rectangle([100, 480, 156, 512], fill=COLOR_PURPLE_STRIPE) # Heel pull tab left
    draw.rectangle([356, 480, 412, 512], fill=COLOR_PURPLE_STRIPE) # Heel pull tab right
    
    # Seam outlines on panels
    draw.line([(128, 345), (128, 410)], fill=COLOR_SEAM, width=2)
    draw.line([(384, 345), (384, 410)], fill=COLOR_SEAM, width=2)
    
    # 5. Save outputs
    out_1k = os.path.join(OUTPUT_DIR, 'urban_shoes_vroid_texture.png')
    canvas.save(out_1k, 'PNG')
    print(f"Saved {out_1k}")
    
    canvas_2k = canvas.resize((1024, 1024), Image.Resampling.LANCZOS)
    out_2k = os.path.join(OUTPUT_DIR, 'urban_shoes_vroid_texture_2k.png')
    canvas_2k.save(out_2k, 'PNG')
    print(f"Saved {out_2k}")
    
    vis = canvas.copy()
    vis.paste(guide, (0, 0), guide)
    out_vis = os.path.join(OUTPUT_DIR, 'urban_shoes_vroid_texture_with_guide.png')
    vis.save(out_vis, 'PNG')
    print(f"Saved {out_vis}")

if __name__ == '__main__':
    main()

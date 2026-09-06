import os
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

GUIDE_FRAME_PATH = 'public/guide_glass.png'
GUIDE_CRISTAL_PATH = 'public/guide_glass_cristal.png'
OUTPUT_DIR = 'public'

# Color Palette for Glasses Frame
COLOR_FRAME_BASE = (26, 27, 34, 255)       # #1a1b22 Dark charcoal / black matte frame
COLOR_FRAME_HIGHLIGHT = (58, 62, 78, 255)  # Metallic bevel specular highlight
COLOR_FRAME_SHADOW = (14, 15, 20, 255)     # Deep inner groove shadow
COLOR_FRAME_METAL = (160, 165, 180, 255)   # Bridge screw / hinge silver accents

def generate_frame_texture():
    """Generates a high quality dark metallic wireframe texture for VRoid Glasses"""
    guide = Image.open(GUIDE_FRAME_PATH).convert('RGBA')
    w, h = guide.size
    
    # Create smooth dark metallic canvas
    img = Image.new('RGBA', (w, h), COLOR_FRAME_BASE)
    draw = ImageDraw.Draw(img)
    
    # Add subtle brushed metal linear gradient / sheen
    for y in range(h):
        # subtle vertical specular gradient
        sheen = int(12 * math.sin(y * 0.05))
        r = max(16, min(48, COLOR_FRAME_BASE[0] + sheen))
        g = max(18, min(52, COLOR_FRAME_BASE[1] + sheen))
        b = max(24, min(66, COLOR_FRAME_BASE[2] + int(sheen * 1.3)))
        draw.line([(0, y), (w, y)], fill=(r, g, b, 255))
        
    # Metallic hinge and bridge rivets
    draw.rectangle([250, 20, 262, 35], fill=COLOR_FRAME_METAL) # center bridge clamp
    draw.rectangle([50, 20, 62, 35], fill=COLOR_FRAME_METAL)   # left hinge
    draw.rectangle([450, 20, 462, 35], fill=COLOR_FRAME_METAL) # right hinge
    
    # Save frame texture
    out_path = os.path.join(OUTPUT_DIR, 'urban_glasses_frame_vroid_texture.png')
    img.save(out_path, 'PNG')
    print(f"Saved {out_path}")
    
    vis = img.copy()
    vis.paste(guide, (0, 0), guide)
    vis.save(os.path.join(OUTPUT_DIR, 'urban_glasses_frame_with_guide.png'), 'PNG')

def generate_cristal_texture():
    """Generates anime glass lens texture with subtle semi-transparent reflection arc"""
    guide = Image.open(GUIDE_CRISTAL_PATH).convert('RGBA')
    w, h = guide.size # 512 x 256
    
    # Left lens center: (130, 100), r ~ 80
    # Right lens center: (382, 100), r ~ 80
    img = Image.new('RGBA', (w, h), (0, 0, 0, 0)) # Start fully transparent
    draw = ImageDraw.Draw(img)
    
    centers = [(130, 100), (382, 100)]
    radius = 76
    
    for cx, cy in centers:
        # 1. Subtle anti-reflective coating tint (very soft cyan-blue at 6% opacity)
        tint_layer = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        tdraw = ImageDraw.Draw(tint_layer)
        tdraw.ellipse([cx - radius, cy - radius, cx + radius, cy + radius], fill=(120, 210, 255, 14))
        img = Image.alpha_composite(img, tint_layer)
        
        # 2. Anime specular glare arc (reflection curve on upper-left of lens)
        glare_layer = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        gdraw = ImageDraw.Draw(glare_layer)
        
        # Upper curved reflection arc
        arc_box = [cx - radius + 10, cy - radius + 8, cx + radius - 10, cy + radius - 8]
        gdraw.arc(arc_box, start=195, end=255, fill=(255, 255, 255, 60), width=6)
        gdraw.arc(arc_box, start=205, end=245, fill=(255, 255, 255, 110), width=3)
        
        # Small secondary specular glint dot
        gdraw.ellipse([cx - radius * 0.55, cy - radius * 0.55, cx - radius * 0.55 + 6, cy - radius * 0.55 + 6], fill=(255, 255, 255, 90))
        
        # Blur the glare slightly for natural anime softness
        glare_blurred = glare_layer.filter(ImageFilter.GaussianBlur(1.2))
        img = Image.alpha_composite(img, glare_blurred)
        
    out_path = os.path.join(OUTPUT_DIR, 'urban_glasses_cristal_vroid_texture.png')
    img.save(out_path, 'PNG')
    print(f"Saved {out_path}")
    
    # Also save a 100% clean transparent cristal version
    clean_cristal = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    out_clean = os.path.join(OUTPUT_DIR, 'urban_glasses_cristal_clean_transparent.png')
    clean_cristal.save(out_clean, 'PNG')
    print(f"Saved {out_clean}")
    
    vis = img.copy()
    vis.paste(guide, (0, 0), guide)
    vis.save(os.path.join(OUTPUT_DIR, 'urban_glasses_cristal_with_guide.png'), 'PNG')

def main():
    print("Generating VRoid Glasses textures...")
    generate_frame_texture()
    generate_cristal_texture()

if __name__ == '__main__':
    main()

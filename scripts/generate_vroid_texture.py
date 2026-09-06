import os
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

GUIDE_PATH = r'C:\Users\PC\.gemini\antigravity-ide\brain\743af704-15e0-4dea-a6c7-fe65f4067b97\.user_uploaded\media_1788605607292.png'
OUTPUT_DIR = 'public'

# Color Palette (faithfully matched from urban_vtuber_tpose_transparent.png)
COLOR_NAVY = (30, 33, 51, 255)         # #1e2133 Base hoodie fabric
COLOR_NAVY_DARK = (20, 22, 35, 255)    # Shadow / Seam backing
COLOR_PURPLE = (74, 37, 89, 255)       # #4a2559 Shoulders & side panels
COLOR_PURPLE_MID = (98, 45, 114, 255)  # #622d72 Sleeve purple diagonal band
COLOR_PINK = (223, 88, 144, 255)       # #df5890 Forearms, drawstrings, crest, side neon
COLOR_PINK_LIGHT = (245, 140, 188, 255) # #f58cbc Highlights & neon core
COLOR_CHARCOAL_RIB = (24, 26, 36, 255) # #181a24 Waistband & wrist cuffs
COLOR_RIB_LINE = (35, 38, 52, 255)     # Subtle rib lines
COLOR_SEAM = (16, 18, 26, 255)         # Seam line stroke
COLOR_ZIP_TAPE = (18, 20, 30, 255)     # Zipper tape
COLOR_ZIP_TEETH = (165, 172, 190, 255) # Zipper teeth
COLOR_ZIP_SHINE = (235, 240, 250, 255) # Metal highlight
COLOR_INNER_HOOD = (38, 22, 46, 255)   # #26162e Inner hood lining

def create_crest(size=76):
    """Creates an ultra crisp vector-like scalloped crest with kanji '旅'"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    cx, cy = size / 2.0, size / 2.0
    r_outer = size * 0.46
    r_inner = size * 0.38
    num_lobes = 12

    # Outer scalloped flower/star points
    points = []
    for i in range(num_lobes * 2):
        angle = i * (math.pi / num_lobes)
        r = r_outer if (i % 2 == 0) else r_inner
        px = cx + r * math.cos(angle)
        py = cy + r * math.sin(angle)
        points.append((px, py))

    # Dark purple outline border
    draw.polygon(points, fill=(54, 20, 64, 255))
    
    # Inner pink fill
    points_inner = []
    for px, py in points:
        ix = cx + (px - cx) * 0.90
        iy = cy + (py - cy) * 0.90
        points_inner.append((ix, iy))
    draw.polygon(points_inner, fill=COLOR_PINK)

    # Inner decorative thin ring
    r_ring = size * 0.35
    draw.ellipse([cx - r_ring, cy - r_ring, cx + r_ring, cy + r_ring], outline=(245, 160, 195, 160), width=max(1, int(size * 0.02)))

    # Kanji character '旅' styled in dark plum calligraphy:
    plum = (38, 14, 46, 255)
    sw = max(2, int(size * 0.055)) # stroke width

    # Top dot (亠 top):
    draw.line([(cx - size*0.03, cy - size*0.30), (cx - size*0.01, cy - size*0.21)], fill=plum, width=sw)
    # Top horizontal bar:
    draw.line([(cx - size*0.28, cy - size*0.20), (cx + size*0.24, cy - size*0.20)], fill=plum, width=sw)
    # Left radical (方):
    draw.line([(cx - size*0.14, cy - size*0.20), (cx - size*0.14, cy + size*0.08)], fill=plum, width=sw)
    draw.line([(cx - size*0.14, cy + size*0.08), (cx - size*0.26, cy + size*0.24)], fill=plum, width=sw)
    draw.line([(cx - size*0.14, cy - size*0.05), (cx - size*0.03, cy + size*0.02)], fill=plum, width=sw)
    draw.line([(cx - size*0.03, cy + size*0.02), (cx - size*0.03, cy + size*0.16)], fill=plum, width=sw)

    # Right radical (氏 / 水 part):
    draw.line([(cx + size*0.06, cy - size*0.18), (cx + size*0.22, cy - size*0.05)], fill=plum, width=sw)
    draw.line([(cx + size*0.04, cy - size*0.04), (cx + size*0.24, cy - size*0.04)], fill=plum, width=sw)
    draw.line([(cx + size*0.24, cy - size*0.04), (cx + size*0.14, cy + size*0.08)], fill=plum, width=sw)
    # Center vertical stem with hook:
    draw.line([(cx + size*0.04, cy + size*0.02), (cx + size*0.04, cy + size*0.28)], fill=plum, width=int(sw*1.15))
    draw.line([(cx + size*0.04, cy + size*0.28), (cx - size*0.02, cy + size*0.24)], fill=plum, width=sw)
    # Right falling sweep:
    draw.line([(cx + size*0.06, cy + size*0.08), (cx + size*0.28, cy + size*0.26)], fill=plum, width=sw)

    return img

def get_island_masks(uv_mask):
    H, W = uv_mask.shape
    seeds = {
        'hood_outer': (150, 512),
        'sleeve_right': (300, 150),
        'sleeve_left': (300, 870),
        'hood_inner': (370, 512),
        'drawstring_r': (530, 359),
        'drawstring_l': (530, 664),
        'torso': (750, 512),
        'tab_r': (580, 333),
        'tab_l': (580, 690)
    }
    island_masks = {}
    for name, (sy, sx) in seeds.items():
        m = np.zeros((H, W), dtype=bool)
        if not uv_mask[sy, sx]:
            continue
        q = [(sy, sx)]
        m[sy, sx] = True
        while q:
            cy, cx = q.pop()
            for dy, dx in [(-1,0), (1,0), (0,-1), (0,1)]:
                ny, nx = cy + dy, cx + dx
                if 0 <= ny < H and 0 <= nx < W:
                    if uv_mask[ny, nx] and not m[ny, nx]:
                        m[ny, nx] = True
                        q.append((ny, nx))
        island_masks[name] = m
    return island_masks

def main():
    print("Loading guide image...")
    guide_img = Image.open(GUIDE_PATH).convert('RGBA')
    arr_guide = np.array(guide_img)
    alpha = arr_guide[:, :, 3]

    # UV Island Mask: inside UV mesh
    uv_mask = alpha < 200
    wireframe = (alpha > 30) & (alpha < 230)

    # Segment individual islands to prevent bounding box bleeding
    print("Segmenting UV islands...")
    island_masks = get_island_masks(uv_mask)

    # Master canvas (1024 x 1024)
    canvas = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0))

    # =========================================================================
    # 1. SLEEVES (ISLAND 2: Right sleeve, ISLAND 3: Left sleeve)
    # =========================================================================
    print("Drawing sleeves...")
    sleeve_configs = [
        ('sleeve_right', 8, 94, 301, 491, 'right'),
        ('sleeve_left', 722, 94, 1015, 491, 'left')
    ]

    for island_key, sx0, sy0, sx1, sy1, side in sleeve_configs:
        w = sx1 - sx0 + 1
        h = sy1 - sy0 + 1
        sleeve_img = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        sdraw = ImageDraw.Draw(sleeve_img)

        # 1. Base Navy on entire sleeve
        sdraw.rectangle([0, 0, w, h], fill=COLOR_NAVY)

        # 2. Diagonal Color Blocking across full width
        y_cuff = int(h * 0.88) # ~350px

        for x in range(w):
            norm_x = x / float(w)
            # Diagonal slant across the arm:
            slant = int((norm_x - 0.5) * 26) if side == 'right' else int((0.5 - norm_x) * 26)
            y_p_top = int(h * 0.38) + slant
            y_p_bot = int(h * 0.58) + slant

            # Fill purple band
            sdraw.line([(x, y_p_top), (x, y_p_bot)], fill=COLOR_PURPLE_MID, width=1)
            # Fill pink forearm below it
            sdraw.line([(x, y_p_bot), (x, y_cuff)], fill=COLOR_PINK, width=1)

        # Seam lines between color blocks
        for x in range(w):
            norm_x = x / float(w)
            slant = int((norm_x - 0.5) * 26) if side == 'right' else int((0.5 - norm_x) * 26)
            y_p_top = int(h * 0.38) + slant
            y_p_bot = int(h * 0.58) + slant
            sdraw.line([(x, y_p_top), (x, y_p_top + 1)], fill=COLOR_SEAM, width=1)
            sdraw.line([(x, y_p_bot), (x, y_p_bot + 1)], fill=COLOR_SEAM, width=1)

        # 3. Wrist Cuff (Bottom charcoal rib)
        sdraw.rectangle([0, y_cuff, w, h], fill=COLOR_CHARCOAL_RIB)
        sdraw.line([(0, y_cuff), (w, y_cuff)], fill=COLOR_SEAM, width=2)
        for rx in range(0, w, 4):
            sdraw.line([(rx, y_cuff + 1), (rx, h)], fill=COLOR_RIB_LINE, width=1)

        # Mask sleeve to its exact island mask
        sub_mask = island_masks[island_key][sy0:sy1+1, sx0:sx1+1]
        arr_sleeve = np.array(sleeve_img)
        # Apply mask
        arr_sleeve[~sub_mask] = [0, 0, 0, 0]
        masked_sleeve = Image.fromarray(arr_sleeve)

        canvas.paste(masked_sleeve, (sx0, sy0), masked_sleeve)

    # =========================================================================
    # 2. MAIN TORSO (ISLAND 7: X=[109 to 914], Y=[478 to 1020])
    # =========================================================================
    print("Drawing torso...")
    tx0, ty0, tx1, ty1 = 109, 478, 914, 1020
    tw, th = tx1 - tx0 + 1, ty1 - ty0 + 1
    torso_img = Image.new('RGBA', (tw, th), (0, 0, 0, 0))
    tdraw = ImageDraw.Draw(torso_img)

    # 1. Base fabric: Navy on entire torso
    tdraw.rectangle([0, 0, tw, th], fill=COLOR_NAVY)

    # Absolute center X=512 -> Relative CX in torso_img
    RCX = 512 - tx0
    ry_neck = 64 # Center front collar notch (Y=542 canvas)
    ry_hem = 450 # Top of waistband (Y=928 canvas)

    # 2. Bottom Waistband (Hem) across the entire width
    tdraw.rectangle([0, ry_hem, tw, th], fill=COLOR_CHARCOAL_RIB)
    tdraw.line([(0, ry_hem), (tw, ry_hem)], fill=COLOR_SEAM, width=3)
    for rx in range(0, tw, 4):
        tdraw.line([(rx, ry_hem + 2), (rx, th)], fill=COLOR_RIB_LINE, width=1)

    # 3. Raglan Shoulder Panels (Deep Purple #4a2559)
    # The purple panels are on the outer shoulder/armhole corners, leaving center chest navy:
    # Front Right Shoulder:
    poly_front_shoulder_r = [
        (RCX - 45, 20),
        (RCX - 134, 0),
        (RCX - 142, 60),
        (RCX - 70, 180)
    ]
    tdraw.polygon(poly_front_shoulder_r, fill=COLOR_PURPLE)

    # Front Left Shoulder:
    poly_front_shoulder_l = [
        (RCX + 45, 20),
        (RCX + 134, 0),
        (RCX + 142, 60),
        (RCX + 70, 180)
    ]
    tdraw.polygon(poly_front_shoulder_l, fill=COLOR_PURPLE)

    # Seam lines for front raglan cut:
    tdraw.line([(RCX - 45, 20), (RCX - 70, 180)], fill=COLOR_SEAM, width=2)
    tdraw.line([(RCX + 45, 20), (RCX + 70, 180)], fill=COLOR_SEAM, width=2)

    # Back Shoulders (Yoke across back shoulders):
    poly_back_shoulder_r = [
        (0, 0),
        (130, 0),
        (190, 150),
        (140, 160),
        (0, 70)
    ]
    tdraw.polygon(poly_back_shoulder_r, fill=COLOR_PURPLE)
    tdraw.line([(130, 0), (190, 150)], fill=COLOR_SEAM, width=2)

    poly_back_shoulder_l = [
        (tw, 0),
        (tw - 130, 0),
        (tw - 190, 150),
        (tw - 140, 160),
        (tw, 70)
    ]
    tdraw.polygon(poly_back_shoulder_l, fill=COLOR_PURPLE)
    tdraw.line([(tw - 130, 0), (tw - 190, 150)], fill=COLOR_SEAM, width=2)

    # 4. Flank Side Panels (Vibrant Magenta #df5890 under the armpits down to hem)
    for fx_center, side_sign in [(RCX - 155, -1), (RCX + 155, 1)]:
        panel_pts = [
            (fx_center - 24, 180),
            (fx_center + 24, 180),
            (fx_center + 30, ry_hem),
            (fx_center - 30, ry_hem)
        ]
        tdraw.polygon(panel_pts, fill=COLOR_PINK)
        tdraw.line([panel_pts[0], panel_pts[3]], fill=COLOR_SEAM, width=2)
        tdraw.line([panel_pts[1], panel_pts[2]], fill=COLOR_SEAM, width=2)

        # Subtle highlight core down center of panel
        tdraw.line([(fx_center, 185), (fx_center, ry_hem - 4)], fill=COLOR_PINK_LIGHT, width=2)

    # 5. Front Angled Pockets (Darts/Welts)
    tdraw.line([(RCX - 45, 390), (RCX - 90, 310)], fill=COLOR_SEAM, width=5)
    tdraw.line([(RCX - 43, 390), (RCX - 88, 310)], fill=(45, 48, 68, 255), width=3)

    tdraw.line([(RCX + 45, 390), (RCX + 90, 310)], fill=COLOR_SEAM, width=5)
    tdraw.line([(RCX + 43, 390), (RCX + 88, 310)], fill=(45, 48, 68, 255), width=3)

    # 6. Center Front Zipper
    tdraw.rectangle([RCX - 6, ry_neck, RCX + 6, ry_hem], fill=COLOR_ZIP_TAPE)
    for zy in range(ry_neck + 2, ry_hem, 4):
        tdraw.line([(RCX - 3, zy), (RCX + 3, zy)], fill=COLOR_ZIP_TEETH, width=2)
    tdraw.line([(RCX, ry_neck), (RCX, ry_hem)], fill=COLOR_ZIP_SHINE, width=1)

    # Zipper pull tab
    slider_rect = [RCX - 5, ry_neck + 4, RCX + 5, ry_neck + 22]
    tdraw.rounded_rectangle(slider_rect, radius=2, fill=(175, 182, 200, 255), outline=COLOR_SEAM, width=1)
    tdraw.ellipse([RCX - 2, ry_neck + 16, RCX + 2, ry_neck + 20], fill=COLOR_SEAM)

    # 7. Eyelets and Hanging Drawstrings on Front
    # In reference_all: cords are dark purple with bright magenta aglets (tips)
    for side_sign in [-1, 1]:
        ex = RCX + side_sign * 28
        ey = ry_neck + 16
        tdraw.ellipse([ex - 4, ey - 4, ex + 4, ey + 4], fill=(145, 150, 165, 255), outline=COLOR_SEAM, width=1)
        tdraw.ellipse([ex - 2, ey - 2, ex + 2, ey + 2], fill=(15, 17, 24, 255))

        cy_bottom = ry_neck + 195
        # Dark purple cord
        tdraw.line([(ex + 1, ey + 4), (ex + 1, cy_bottom)], fill=(15, 17, 24, 110), width=5)
        tdraw.line([(ex, ey + 4), (ex, cy_bottom)], fill=COLOR_PURPLE, width=4)
        tdraw.line([(ex, ey + 4), (ex, cy_bottom)], fill=(98, 48, 120, 255), width=1)

        # Metallic aglet crimp band
        tdraw.rectangle([ex - 3, cy_bottom - 2, ex + 3, cy_bottom + 2], fill=(185, 192, 205, 255))
        # Bright magenta aglet tip
        tdraw.rounded_rectangle([ex - 3, cy_bottom + 2, ex + 3, cy_bottom + 18], radius=2, fill=COLOR_PINK, outline=COLOR_SEAM, width=1)
        tdraw.line([(ex - 1, cy_bottom + 4), (ex - 1, cy_bottom + 14)], fill=COLOR_PINK_LIGHT, width=1)

    # 8. Chest Crest on Character's Left Chest (viewer right)
    crest_img = create_crest(size=70)
    torso_img.paste(crest_img, (RCX + 42, ry_neck + 75), crest_img)

    # Mask torso to its exact island mask
    sub_mask_t = island_masks['torso'][ty0:ty1+1, tx0:tx1+1]
    arr_torso = np.array(torso_img)
    arr_torso[~sub_mask_t] = [0, 0, 0, 0]
    masked_torso = Image.fromarray(arr_torso)

    canvas.paste(masked_torso, (tx0, ty0), masked_torso)

    # =========================================================================
    # 3. HOOD EXTERIOR (ISLAND 1: X=[246 to 777], Y=[11 to 307])
    # =========================================================================
    print("Drawing outer hood...")
    hx0, hy0, hx1, hy1 = 246, 11, 777, 307
    hw, hh = hx1 - hx0 + 1, hy1 - hy0 + 1
    hood_img = Image.new('RGBA', (hw, hh), (0, 0, 0, 0))
    hdraw = ImageDraw.Draw(hood_img)

    hdraw.rectangle([0, 0, hw, hh], fill=COLOR_NAVY)

    hcx = 512 - hx0
    hdraw.line([(hcx, 0), (hcx, hh)], fill=COLOR_SEAM, width=3)
    hdraw.line([(hcx - 1, 0), (hcx - 1, hh)], fill=(40, 44, 66, 255), width=1)
    hdraw.arc([10, 10, hw - 10, hh - 10], start=0, end=360, fill=(22, 24, 38, 180), width=3)

    sub_mask_h = island_masks['hood_outer'][hy0:hy1+1, hx0:hx1+1]
    arr_hood = np.array(hood_img)
    arr_hood[~sub_mask_h] = [0, 0, 0, 0]
    masked_hood = Image.fromarray(arr_hood)

    canvas.paste(masked_hood, (hx0, hy0), masked_hood)

    # =========================================================================
    # 4. INNER HOOD / COLLAR (ISLAND 4: X=[343 to 680], Y=[321 to 421])
    # =========================================================================
    print("Drawing inner hood...")
    ix0, iy0, ix1, iy1 = 343, 321, 680, 421
    iw, ih = ix1 - ix0 + 1, iy1 - iy0 + 1
    inner_img = Image.new('RGBA', (iw, ih), (0, 0, 0, 0))
    idraw = ImageDraw.Draw(inner_img)

    idraw.rectangle([0, 0, iw, ih], fill=COLOR_INNER_HOOD)
    idraw.line([(0, ih // 2), (iw, ih // 2)], fill=(30, 16, 36, 255), width=3)

    sub_mask_i = island_masks['hood_inner'][iy0:iy1+1, ix0:ix1+1]
    arr_inner = np.array(inner_img)
    arr_inner[~sub_mask_i] = [0, 0, 0, 0]
    masked_inner = Image.fromarray(arr_inner)

    canvas.paste(masked_inner, (ix0, iy0), masked_inner)

    # =========================================================================
    # 5. DRAWSTRINGS UV ISLANDS (ISLANDS 5 & 6, 8 & 9)
    # =========================================================================
    print("Drawing 3D drawstrings mesh islands...")
    # Island 5 & 6: 3D cords
    for k, dx0, dy0, dx1, dy1 in [('drawstring_r', 355, 438, 363, 634), ('drawstring_l', 660, 438, 668, 634)]:
        cw = dx1 - dx0 + 1
        ch = dy1 - dy0 + 1
        cord_img = Image.new('RGBA', (cw, ch), COLOR_PINK)
        cdraw = ImageDraw.Draw(cord_img)
        cdraw.line([(cw // 2, 0), (cw // 2, ch - 22)], fill=COLOR_PINK_LIGHT, width=2)
        cdraw.rectangle([0, ch - 22, cw, ch], fill=COLOR_PINK)
        cdraw.rectangle([0, ch - 22, cw, ch - 16], fill=(195, 202, 216, 255))
        cdraw.rectangle([0, 0, cw, ch], outline=COLOR_SEAM, width=1)

        sub_mask_c = island_masks[k][dy0:dy1+1, dx0:dx1+1]
        arr_cord = np.array(cord_img)
        arr_cord[~sub_mask_c] = [0, 0, 0, 0]
        masked_cord = Image.fromarray(arr_cord)
        canvas.paste(masked_cord, (dx0, dy0), masked_cord)

    # Island 8 & 9: Cord stoppers / aglet tabs
    for k, ax0, ay0, ax1, ay1 in [('tab_r', 327, 533, 340, 632), ('tab_l', 684, 533, 696, 632)]:
        aw = ax1 - ax0 + 1
        ah = ay1 - ay0 + 1
        tab_img = Image.new('RGBA', (aw, ah), COLOR_PINK)
        tdraw_tab = ImageDraw.Draw(tab_img)
        tdraw_tab.rectangle([0, ah - 15, aw, ah], fill=(185, 192, 205, 255))

        sub_mask_tab = island_masks[k][ay0:ay1+1, ax0:ax1+1]
        arr_tab = np.array(tab_img)
        arr_tab[~sub_mask_tab] = [0, 0, 0, 0]
        masked_tab = Image.fromarray(arr_tab)
        canvas.paste(masked_tab, (ax0, ay0), masked_tab)

    # =========================================================================
    # EXPORTING FILES
    # =========================================================================
    print("Generating export variations...")

    # 1. EXACT CLIPPED TEXTURE WITH TRANSPARENCY
    tex_transparent = canvas.copy()
    tex_transparent.save(os.path.join(OUTPUT_DIR, 'urban_hoodie_vroid_texture_transparent.png'))
    print("Saved urban_hoodie_vroid_texture_transparent.png")

    # 2. SEAM-PADDED TEXTURE FOR VROID / 3D RENDERING (Dilation / Bleed)
    # Perform 5-pixel dilation only to close edge gaps, avoiding cross-island bleeding
    padded_arr = np.array(canvas)
    # Simple nearest-neighbor edge dilation for edge pixels
    dilated_canvas = canvas.copy()
    for _ in range(4):
        d_arr = np.array(dilated_canvas)
        a_chan = d_arr[:, :, 3]
        border_pixels = np.where((a_chan == 0))
        # Where a neighbor has alpha > 0, borrow color
        new_d = d_arr.copy()
        for dy, dx in [(-1,0), (1,0), (0,-1), (0,1)]:
            shifted_a = np.roll(np.roll(a_chan, dy, axis=0), dx, axis=1)
            shifted_c = np.roll(np.roll(d_arr, dy, axis=0), dx, axis=1)
            fill_mask = (a_chan == 0) & (shifted_a > 0)
            new_d[fill_mask] = shifted_c[fill_mask]
            a_chan[fill_mask] = 255
        dilated_canvas = Image.fromarray(new_d)

    # Apply moderate mask so outside stays transparent
    dilated_mask = Image.fromarray(uv_mask.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(9))
    d_mask_arr = np.array(dilated_mask) > 0
    final_padded_arr = np.array(dilated_canvas)
    final_padded_arr[~d_mask_arr] = [0, 0, 0, 0]
    tex_standard = Image.fromarray(final_padded_arr)
    tex_standard.save(os.path.join(OUTPUT_DIR, 'urban_hoodie_vroid_texture.png'))
    print("Saved urban_hoodie_vroid_texture.png")

    # 3. TEXTURE WITH WIREFRAME GUIDE OVERLAY (For inspection & alignment verification)
    guide_overlay = canvas.copy()
    g_arr = np.array(guide_overlay)
    wire_idx = wireframe & uv_mask
    g_arr[wire_idx, 0] = 255
    g_arr[wire_idx, 1] = 255
    g_arr[wire_idx, 2] = 255
    g_arr[wire_idx, 3] = 255
    g_arr[~uv_mask] = [15, 15, 20, 255]
    tex_guide = Image.fromarray(g_arr)
    tex_guide.save(os.path.join(OUTPUT_DIR, 'urban_hoodie_vroid_texture_with_guide.png'))
    print("Saved urban_hoodie_vroid_texture_with_guide.png")

    # 4. ULTRA HD 2048 x 2048 VERSION (2K Export)
    tex_2k = tex_standard.resize((2048, 2048), Image.Resampling.LANCZOS)
    tex_2k.save(os.path.join(OUTPUT_DIR, 'urban_hoodie_vroid_texture_2k.png'))
    print("Saved urban_hoodie_vroid_texture_2k.png")

    print("\nAll texture exports updated successfully with zero cross-island bleeding!")

if __name__ == '__main__':
    main()

from __future__ import annotations

import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parent
TILE = 16

PALETTE = {
    "transparent": (0, 0, 0, 0),
    "outline": (66, 51, 50, 255),
    "outline_soft": (100, 72, 65, 255),
    "paper_light": (255, 243, 207, 255),
    "paper": (244, 228, 180, 255),
    "paper_shadow": (224, 194, 137, 255),
    "paper_deep": (197, 139, 89, 255),
    "paper_edge_light": (226, 177, 112, 255),
    "grid": (133, 190, 199, 255),
    "grid_soft": (174, 210, 210, 255),
    "fiber": (157, 100, 72, 255),
    "wood_light": (194, 126, 62, 255),
    "wood": (157, 91, 49, 255),
    "wood_dark": (105, 65, 48, 255),
    "red": (198, 86, 78, 255),
    "teal_light": (107, 166, 163, 255),
    "teal": (70, 127, 130, 255),
    "teal_dark": (43, 82, 91, 255),
    "metal_light": (215, 220, 210, 255),
    "metal": (153, 161, 158, 255),
    "metal_dark": (72, 79, 84, 255),
    "charcoal": (48, 53, 58, 255),
    "charcoal_light": (83, 91, 96, 255),
    "sticky": (244, 197, 82, 255),
}


def box(x: int, y: int, w: int, h: int) -> tuple[int, int, int, int]:
    return (x, y, x + w - 1, y + h - 1)


def tile_xy(col: int, row: int) -> tuple[int, int]:
    return col * TILE, row * TILE


def paper_fill(
    draw: ImageDraw.ImageDraw,
    x: int,
    y: int,
    w: int,
    h: int,
    *,
    grid: bool = True,
    variation: int = 0,
) -> None:
    draw.rectangle(box(x, y, w, h), fill=PALETTE["paper"])
    draw.line((x, y, x + w - 1, y), fill=PALETTE["paper_light"])
    if grid:
        for gx in range(x, x + w, TILE):
            draw.line((gx, y + 1, gx, y + h - 1), fill=PALETTE["grid_soft"])
        for gy in range(y, y + h, TILE):
            draw.line((x, gy, x + w - 1, gy), fill=PALETTE["grid_soft"])
    if variation == 1 and w >= 8 and h >= 8:
        draw.point((x + w - 5, y + h - 5), fill=PALETTE["paper_shadow"])
    elif variation == 2 and w >= 10 and h >= 8:
        draw.line((x + 4, y + h - 4, x + 7, y + h - 4), fill=PALETTE["paper_shadow"])
    elif variation == 3 and w >= 12 and h >= 10:
        draw.point((x + 4, y + 6), fill=PALETTE["grid"])
        draw.point((x + 10, y + h - 4), fill=PALETTE["paper_shadow"])


def add_top_edge(draw: ImageDraw.ImageDraw, x: int, y: int, w: int) -> None:
    draw.line((x, y, x + w - 1, y), fill=PALETTE["outline"])
    if w > 2:
        draw.line((x + 1, y + 1, x + w - 2, y + 1), fill=PALETTE["paper_light"])


def add_bottom_edge(draw: ImageDraw.ImageDraw, x: int, y: int, w: int, h: int, layers: int = 3) -> None:
    start = y + h - max(4, layers + 1)
    draw.rectangle((x, start, x + w - 1, y + h - 1), fill=PALETTE["paper_deep"])
    for i in range(layers):
        yy = start + i
        draw.line((x, yy, x + w - 1, yy), fill=PALETTE["paper_edge_light"] if i % 2 == 0 else PALETTE["fiber"])
    draw.line((x, y + h - 1, x + w - 1, y + h - 1), fill=PALETTE["outline"])


def add_left_edge(draw: ImageDraw.ImageDraw, x: int, y: int, h: int) -> None:
    draw.line((x, y, x, y + h - 1), fill=PALETTE["outline"])
    if h > 2:
        draw.line((x + 1, y + 1, x + 1, y + h - 2), fill=PALETTE["paper_light"])


def add_right_edge(draw: ImageDraw.ImageDraw, x: int, y: int, w: int, h: int) -> None:
    draw.line((x + w - 1, y, x + w - 1, y + h - 1), fill=PALETTE["outline"])
    if h > 2:
        draw.line((x + w - 2, y + 1, x + w - 2, y + h - 2), fill=PALETTE["fiber"])


def draw_basic_tile(
    draw: ImageDraw.ImageDraw,
    col: int,
    row: int,
    *,
    top: bool = False,
    bottom: bool = False,
    left: bool = False,
    right: bool = False,
    variation: int = 0,
) -> None:
    x, y = tile_xy(col, row)
    paper_fill(draw, x, y, TILE, TILE, variation=variation)
    if top:
        add_top_edge(draw, x, y, TILE)
    if bottom:
        add_bottom_edge(draw, x, y, TILE, TILE)
    if left:
        add_left_edge(draw, x, y, TILE)
    if right:
        add_right_edge(draw, x, y, TILE, TILE)


def draw_slope(draw: ImageDraw.ImageDraw, col: int, row: int, rising: bool, folded: bool = False) -> None:
    x, y = tile_xy(col, row)
    if rising:
        points = [(x, y + 15), (x + 15, y), (x + 15, y + 15)]
        top_line = [(x, y + 15), (x + 15, y)]
    else:
        points = [(x, y), (x + 15, y + 15), (x, y + 15)]
        top_line = [(x, y), (x + 15, y + 15)]
    draw.polygon(points, fill=PALETTE["paper"])
    draw.line(top_line, fill=PALETTE["outline"], width=1)
    draw.line((x, y + 15, x + 15, y + 15), fill=PALETTE["outline"])
    if folded:
        inner = PALETTE["paper_deep"]
        if rising:
            draw.polygon([(x + 2, y + 14), (x + 14, y + 3), (x + 14, y + 14)], fill=inner)
        else:
            draw.polygon([(x + 1, y + 3), (x + 13, y + 14), (x + 1, y + 14)], fill=inner)
    draw.line((x + 8, y + 8, x + 8, y + 15), fill=PALETTE["grid_soft"])


def draw_half_slope(draw: ImageDraw.ImageDraw, col: int, row: int, segment: int, rising: bool) -> None:
    x, y = tile_xy(col, row)
    if rising:
        top_left = 15 - segment * 8
        top_right = 15 - (segment + 1) * 8
    else:
        top_left = segment * 8
        top_right = (segment + 1) * 8
    top_left = max(0, min(15, top_left))
    top_right = max(0, min(15, top_right))
    draw.polygon([(x, y + top_left), (x + 15, y + top_right), (x + 15, y + 15), (x, y + 15)], fill=PALETTE["paper"])
    draw.line((x, y + top_left, x + 15, y + top_right), fill=PALETTE["outline"])
    draw.line((x, y + 15, x + 15, y + 15), fill=PALETTE["outline"])


TORN_PATTERNS = [
    [3, 2, 4, 2, 3, 1, 3, 2, 4, 2, 3, 1, 2, 3, 2, 2],
    [2, 3, 1, 4, 2, 3, 2, 1, 4, 3, 2, 4, 1, 3, 2, 2],
    [4, 2, 3, 1, 2, 4, 2, 3, 1, 3, 4, 2, 3, 1, 2, 3],
    [1, 3, 2, 4, 3, 2, 1, 3, 2, 4, 2, 1, 4, 3, 2, 3],
]


def draw_torn_top(draw: ImageDraw.ImageDraw, col: int, row: int, variant: int) -> None:
    x, y = tile_xy(col, row)
    pattern = TORN_PATTERNS[variant % len(TORN_PATTERNS)]
    points = [(x + i, y + pattern[i]) for i in range(16)]
    polygon = points + [(x + 15, y + 15), (x, y + 15)]
    draw.polygon(polygon, fill=PALETTE["paper"])
    draw.line(points, fill=PALETTE["outline"])
    for i in range(0, 16, 4):
        draw.point((x + i, y + min(15, pattern[i] + 2)), fill=PALETTE["fiber"])


def draw_torn_bottom(draw: ImageDraw.ImageDraw, col: int, row: int, variant: int) -> None:
    x, y = tile_xy(col, row)
    pattern = TORN_PATTERNS[variant % len(TORN_PATTERNS)]
    points = [(x + i, y + 15 - pattern[i]) for i in range(16)]
    polygon = [(x, y), (x + 15, y)] + list(reversed(points))
    draw.polygon(polygon, fill=PALETTE["paper"])
    draw.line(points, fill=PALETTE["outline"])


def draw_one_way(draw: ImageDraw.ImageDraw, col: int, row: int, kind: str) -> None:
    x, y = tile_xy(col, row)
    yy = y + 6
    if kind == "left":
        draw.polygon([(x + 3, yy), (x + 15, yy), (x + 15, yy + 6), (x + 1, yy + 6)], fill=PALETTE["paper"])
        add_left_edge(draw, x + 1, yy, 7)
    elif kind == "right":
        draw.polygon([(x, yy), (x + 12, yy), (x + 14, yy + 6), (x, yy + 6)], fill=PALETTE["paper"])
        add_right_edge(draw, x, yy, 15, 7)
    else:
        draw.rectangle((x, yy, x + 15, yy + 6), fill=PALETTE["paper"])
    draw.line((x + (2 if kind == "left" else 0), yy, x + 15 - (2 if kind == "right" else 0), yy), fill=PALETTE["outline"])
    draw.line((x, yy + 6, x + 15, yy + 6), fill=PALETTE["paper_deep"])
    draw.line((x, yy + 2, x + 15, yy + 2), fill=PALETTE["grid_soft"])


def draw_cracked(draw: ImageDraw.ImageDraw, col: int, row: int, stage: int) -> None:
    x, y = tile_xy(col, row)
    paper_fill(draw, x, y, TILE, TILE, variation=stage % 4)
    add_top_edge(draw, x, y, TILE)
    if stage >= 1:
        draw.line((x + 8, y + 2, x + 7, y + 6, x + 10, y + 9), fill=PALETTE["outline_soft"])
    if stage >= 2:
        draw.line((x + 7, y + 6, x + 3, y + 8, x + 2, y + 12), fill=PALETTE["outline_soft"])
    if stage >= 3:
        draw.line((x + 10, y + 9, x + 13, y + 12, x + 12, y + 15), fill=PALETTE["outline"])
        draw.rectangle((x + 7, y + 13, x + 9, y + 15), fill=PALETTE["transparent"])


def build_tileset() -> tuple[Image.Image, dict[str, dict[str, object]]]:
    image = Image.new("RGBA", (256, 256), PALETTE["transparent"])
    draw = ImageDraw.Draw(image)
    manifest: dict[str, dict[str, object]] = {}

    def register(name: str, col: int, row: int, collision: str = "solid") -> None:
        manifest[name] = {"tile": [col, row], "pixel": [col * TILE, row * TILE], "collision": collision}

    for col in range(4):
        draw_basic_tile(draw, col, 0, variation=col)
        register(f"paper_fill_{col}", col, 0)
    for col in range(4, 8):
        draw_basic_tile(draw, col, 0, top=True, variation=col - 4)
        register(f"paper_top_{col-4}", col, 0)
    draw_basic_tile(draw, 8, 0, bottom=True)
    draw_basic_tile(draw, 9, 0, left=True)
    draw_basic_tile(draw, 10, 0, right=True)
    draw_basic_tile(draw, 11, 0, top=True, left=True)
    draw_basic_tile(draw, 12, 0, top=True, right=True)
    draw_basic_tile(draw, 13, 0, bottom=True, left=True)
    draw_basic_tile(draw, 14, 0, bottom=True, right=True)
    draw_basic_tile(draw, 15, 0, top=True, bottom=True)
    for name, col in [("paper_bottom",8),("paper_left",9),("paper_right",10),("outer_top_left",11),("outer_top_right",12),("outer_bottom_left",13),("outer_bottom_right",14),("paper_strip_full",15)]:
        register(name, col, 0)

    # Thick paper and stacked-page side tiles.
    for col in range(16):
        x, y = tile_xy(col, 1)
        paper_fill(draw, x, y, TILE, TILE, variation=col % 4)
        if col % 4 == 0:
            add_top_edge(draw, x, y, TILE)
        layers = 2 + (col % 4)
        add_bottom_edge(draw, x, y, TILE, TILE, layers=layers)
        if col in (4, 8, 12):
            add_left_edge(draw, x, y, TILE)
        if col in (7, 11, 15):
            add_right_edge(draw, x, y, TILE, TILE)
        register(f"stacked_paper_{col:02d}", col, 1)

    draw_slope(draw, 0, 2, True)
    draw_slope(draw, 1, 2, False)
    draw_slope(draw, 2, 2, True, folded=True)
    draw_slope(draw, 3, 2, False, folded=True)
    for idx in range(2):
        draw_half_slope(draw, 4 + idx, 2, idx, True)
        draw_half_slope(draw, 6 + idx, 2, idx, False)
    for col, rising, folded in [(8,True,False),(9,False,False),(10,True,True),(11,False,True)]:
        draw_slope(draw, col, 2, rising, folded)
    # Curl ramp silhouettes.
    for col in range(12, 16):
        x, y = tile_xy(col, 2)
        paper_fill(draw, x, y + 6 - (col - 12), TILE, 10 + (col - 12), grid=True)
        draw.arc((x - 8, y - 2, x + 23, y + 28), 205, 315, fill=PALETTE["outline"], width=2)
        add_bottom_edge(draw, x, y, TILE, TILE, layers=2)
    for name, col in [("slope_1x1_up",0),("slope_1x1_down",1),("fold_slope_up",2),("fold_slope_down",3),("slope_2x1_up_a",4),("slope_2x1_up_b",5),("slope_2x1_down_a",6),("slope_2x1_down_b",7),("slope_alt_up",8),("slope_alt_down",9),("fold_alt_up",10),("fold_alt_down",11),("curl_a",12),("curl_b",13),("curl_c",14),("curl_d",15)]:
        register(name, col, 2)

    for col in range(4):
        draw_torn_top(draw, col, 3, col)
        register(f"torn_top_{col}", col, 3)
        draw_torn_bottom(draw, col + 4, 3, col)
        register(f"torn_bottom_{col}", col + 4, 3)
    for col in range(8, 16):
        x, y = tile_xy(col, 3)
        paper_fill(draw, x, y, TILE, TILE, variation=col % 4)
        if col % 2 == 0:
            for yy in range(16):
                cut = TORN_PATTERNS[col % 4][yy]
                draw.rectangle((x, y + yy, x + cut - 1, y + yy), fill=PALETTE["transparent"])
                draw.point((x + cut, y + yy), fill=PALETTE["outline"])
        else:
            for yy in range(16):
                cut = TORN_PATTERNS[col % 4][yy]
                draw.rectangle((x + 16 - cut, y + yy, x + 15, y + yy), fill=PALETTE["transparent"])
                draw.point((x + 15 - cut, y + yy), fill=PALETTE["outline"])
        register(f"torn_vertical_{col-8}", col, 3)

    for col, kind in [(0,"left"),(1,"mid"),(2,"mid"),(3,"right")]:
        draw_one_way(draw, col, 4, kind)
        register(f"one_way_{kind}_{col}", col, 4, "one_way")
    for col in range(4, 8):
        draw_one_way(draw, col, 4, "mid")
        x, y = tile_xy(col, 4)
        draw.line((x + 2, y + 12, x + 13, y + 12), fill=PALETTE["fiber"])
        register(f"thin_paper_{col-4}", col, 4, "one_way")
    for col in range(8, 12):
        x, y = tile_xy(col, 4)
        draw.rectangle((x + 1, y + 4, x + 14, y + 12), fill=PALETTE["sticky"])
        draw.line((x + 1, y + 12, x + 14, y + 12), fill=PALETTE["paper_deep"])
        if col in (8, 11):
            draw.line((x + 1, y + 4, x + 14, y + 4), fill=PALETTE["outline"])
        register(f"sticky_platform_{col-8}", col, 4, "one_way")
    for col in range(12, 16):
        x, y = tile_xy(col, 4)
        paper_fill(draw, x, y + 2, TILE, 13, variation=col % 4)
        draw.line((x, y + 2, x + 15, y + 2), fill=PALETTE["red"])
        add_bottom_edge(draw, x, y, TILE, TILE, layers=2)
        register(f"folded_platform_{col-12}", col, 4)

    for stage in range(4):
        draw_cracked(draw, stage, 5, stage)
        register(f"breakable_paper_{stage}", stage, 5)
    for col in range(4, 8):
        x, y = tile_xy(col, 5)
        paper_fill(draw, x, y, TILE, TILE, variation=col % 4)
        for i in range(3):
            draw.line((x + 3 + i * 4, y + 1, x + 2 + i * 4, y + 14), fill=PALETTE["fiber"])
        register(f"fiber_seam_{col-4}", col, 5, "ability_gate")
    for col in range(8, 12):
        x, y = tile_xy(col, 5)
        paper_fill(draw, x, y, TILE, TILE, variation=col % 4)
        draw.line((x + 2, y + 5, x + 13, y + 8), fill=PALETTE["outline_soft"])
        draw.line((x + 3, y + 10, x + 12, y + 4), fill=PALETTE["outline_soft"])
        register(f"erasable_scribble_{col-8}", col, 5, "ability_gate")
    for col in range(12, 16):
        x, y = tile_xy(col, 5)
        paper_fill(draw, x, y, TILE, TILE, variation=col % 4)
        draw.ellipse((x + 3, y + 3, x + 12, y + 12), outline=PALETTE["red"])
        if col % 2:
            draw.line((x + 4, y + 8, x + 11, y + 8), fill=PALETTE["red"])
        register(f"circle_mark_{col-12}", col, 5, "decorative")

    for col in range(16):
        x, y = tile_xy(col, 6)
        paper_fill(draw, x, y, TILE, TILE, variation=col % 4)
        if col < 4:
            draw.arc((x + 2, y + 3, x + 13, y + 14), 190 + col * 12, 335, fill=PALETTE["outline_soft"])
        elif col < 8:
            draw.line((x + 2, y + 4 + col % 3, x + 13, y + 4 + col % 3), fill=PALETTE["outline_soft"])
            draw.line((x + 4, y + 9, x + 10, y + 12), fill=PALETTE["outline_soft"])
        elif col < 12:
            draw.line((x + 3, y + 3, x + 12, y + 12), fill=PALETTE["red"])
            draw.line((x + 12, y + 3, x + 3, y + 12), fill=PALETTE["red"])
        else:
            draw.rectangle((x + 4, y + 6, x + 11, y + 9), fill=PALETTE["paper_shadow"])
            draw.point((x + 3, y + 10), fill=PALETTE["fiber"])
        register(f"paper_decal_{col:02d}", col, 6, "decorative")

    return image, manifest


def grid_paper_prop(draw: ImageDraw.ImageDraw, x: int, y: int, w: int, h: int, layers: int = 3) -> None:
    paper_fill(draw, x, y, w, h, grid=True)
    add_top_edge(draw, x, y, w)
    add_bottom_edge(draw, x, y, w, h, layers=layers)
    add_left_edge(draw, x, y, h)
    add_right_edge(draw, x, y, w, h)


def draw_pencil(draw: ImageDraw.ImageDraw, x: int, y: int) -> None:
    draw.rectangle((x + 8, y + 5, x + 84, y + 22), fill=PALETTE["wood_light"])
    draw.line((x + 8, y + 5, x + 84, y + 5), fill=PALETTE["outline"])
    draw.line((x + 8, y + 22, x + 84, y + 22), fill=PALETTE["outline"])
    draw.rectangle((x, y + 5, x + 8, y + 22), fill=PALETTE["red"])
    draw.rectangle((x + 9, y + 5, x + 13, y + 22), fill=PALETTE["metal"])
    draw.polygon([(x + 85, y + 5), (x + 103, y + 14), (x + 85, y + 22)], fill=PALETTE["paper_deep"])
    draw.polygon([(x + 98, y + 11), (x + 108, y + 14), (x + 98, y + 17)], fill=PALETTE["outline"])
    draw.line((x + 20, y + 10, x + 80, y + 10), fill=PALETTE["wood"])
    draw.line((x + 20, y + 18, x + 80, y + 18), fill=PALETTE["wood_dark"])


def draw_ruler(draw: ImageDraw.ImageDraw, x: int, y: int) -> None:
    draw.rectangle((x, y + 4, x + 111, y + 27), fill=PALETTE["wood_light"])
    draw.rectangle((x, y + 4, x + 111, y + 27), outline=PALETTE["outline"])
    draw.line((x + 3, y + 7, x + 108, y + 7), fill=PALETTE["paper_edge_light"])
    for i in range(6, 106, 8):
        height = 9 if i % 16 == 6 else 5
        draw.line((x + i, y + 27, x + i, y + 27 - height), fill=PALETTE["wood_dark"])
    draw.ellipse((x + 96, y + 11, x + 104, y + 19), fill=PALETTE["outline"], outline=PALETTE["paper_edge_light"])


def draw_paperclip(draw: ImageDraw.ImageDraw, x: int, y: int) -> None:
    draw.rounded_rectangle((x + 20, y + 4, x + 70, y + 52), radius=18, outline=PALETTE["outline"], width=7)
    draw.rounded_rectangle((x + 28, y + 12, x + 62, y + 44), radius=12, outline=PALETTE["metal_light"], width=4)
    draw.line((x + 60, y + 42, x + 74, y + 24), fill=PALETTE["metal_dark"], width=3)


def draw_binder(draw: ImageDraw.ImageDraw, x: int, y: int) -> None:
    draw.rectangle((x + 14, y + 30, x + 98, y + 58), fill=PALETTE["charcoal"])
    draw.rectangle((x + 14, y + 30, x + 98, y + 58), outline=PALETTE["outline"])
    draw.rectangle((x + 18, y + 32, x + 94, y + 37), fill=PALETTE["charcoal_light"])
    draw.arc((x + 37, y + 2, x + 75, y + 39), 190, 350, fill=PALETTE["metal_light"], width=5)
    draw.line((x + 42, y + 16, x + 32, y + 48), fill=PALETTE["metal_light"], width=4)
    draw.line((x + 70, y + 16, x + 80, y + 48), fill=PALETTE["metal_light"], width=4)


def draw_eraser(draw: ImageDraw.ImageDraw, x: int, y: int) -> None:
    draw.rounded_rectangle((x + 8, y + 10, x + 103, y + 50), radius=5, fill=PALETTE["paper_light"], outline=PALETTE["outline"])
    draw.rectangle((x + 8, y + 10, x + 52, y + 50), fill=PALETTE["teal_dark"])
    draw.rectangle((x + 49, y + 10, x + 56, y + 50), fill=PALETTE["red"])
    draw.line((x + 14, y + 16, x + 46, y + 16), fill=PALETTE["teal"])
    draw.line((x + 58, y + 44, x + 98, y + 44), fill=PALETTE["paper_shadow"])


def build_props() -> tuple[Image.Image, dict[str, dict[str, object]]]:
    image = Image.new("RGBA", (512, 512), PALETTE["transparent"])
    draw = ImageDraw.Draw(image)
    manifest: dict[str, dict[str, object]] = {}

    def record(name: str, x: int, y: int, w: int, h: int, collision: str) -> None:
        manifest[name] = {"rect": [x, y, w, h], "collision": collision, "snap": 8 if "slope" in name or "curl" in name else 16}

    # Row 1: paper platforms.
    grid_paper_prop(draw, 16, 36, 96, 16, layers=2)
    record("paper_strip_96", 16, 36, 96, 16, "one_way")
    grid_paper_prop(draw, 144, 20, 96, 48, layers=5)
    record("thick_graph_slab_96", 144, 20, 96, 48, "solid")
    draw.polygon([(272, 68), (272, 20), (368, 68)], fill=PALETTE["paper"])
    draw.polygon([(276, 64), (276, 45), (360, 64)], fill=PALETTE["paper_deep"])
    draw.line((272, 20, 368, 68), fill=PALETTE["outline"], width=2)
    draw.line((272, 68, 368, 68), fill=PALETTE["outline"], width=2)
    for xx in range(288, 368, 16):
        draw.line((xx, 28 + (xx - 288) // 2, xx, 66), fill=PALETTE["grid_soft"])
    record("folded_triangle_ledge", 272, 20, 96, 48, "solid_slope")
    draw.rectangle((404, 52, 495, 67), fill=PALETTE["paper"])
    draw.arc((420, 4, 492, 76), 170, 345, fill=PALETTE["outline"], width=3)
    draw.arc((428, 12, 484, 68), 170, 345, fill=PALETTE["red"], width=2)
    add_bottom_edge(draw, 404, 52, 92, 16, layers=2)
    record("curled_page_ramp", 404, 4, 92, 64, "solid_curve")

    # Row 2: paper props.
    draw.rectangle((16, 150, 95, 181), fill=PALETTE["sticky"], outline=PALETTE["outline"])
    draw.polygon([(84, 170), (95, 181), (84, 181)], fill=PALETTE["paper_edge_light"])
    draw.line((16, 181, 95, 181), fill=PALETTE["paper_deep"])
    record("sticky_note_platform", 16, 150, 80, 32, "one_way")
    points_top = [(144, 148), (160, 154), (176, 160), (192, 164), (208, 160), (224, 154), (240, 148)]
    points_bottom = [(240, 166), (224, 172), (208, 178), (192, 182), (176, 178), (160, 172), (144, 166)]
    draw.polygon(points_top + list(reversed(points_bottom)), fill=PALETTE["paper"])
    draw.line(points_top, fill=PALETTE["outline"], width=2)
    draw.line(points_bottom, fill=PALETTE["paper_deep"], width=2)
    for xx in range(160, 241, 16):
        draw.line((xx, 154 + abs(192 - xx) // 8, xx, 173 + abs(192 - xx) // 12), fill=PALETTE["grid_soft"])
    record("sagging_paper_bridge", 144, 148, 96, 36, "one_way_curve")
    grid_paper_prop(draw, 272, 140, 96, 48, layers=5)
    draw.rectangle((272, 140, 367, 147), fill=PALETTE["red"])
    draw.line((274, 149, 365, 149), fill=PALETTE["paper_light"])
    record("stacked_exercise_book", 272, 140, 96, 48, "solid")
    grid_paper_prop(draw, 400, 148, 96, 32, layers=3)
    for xx in (420, 452, 484):
        draw.rectangle((xx, 146, xx + 5, 181), fill=PALETTE["metal_dark"])
        draw.line((xx + 1, 146, xx + 4, 146), fill=PALETTE["metal_light"])
    record("ring_bound_platform", 400, 140, 96, 48, "solid")

    # Row 3: stationery platforms.
    draw_pencil(draw, 16, 266)
    record("pencil_bridge", 16, 270, 112, 24, "solid")
    draw_ruler(draw, 144, 266)
    record("ruler_ledge", 144, 266, 112, 32, "solid")
    draw_eraser(draw, 272, 254)
    record("eraser_block", 280, 264, 96, 40, "solid")
    draw_paperclip(draw, 400, 246)
    record("paperclip_foothold", 416, 250, 64, 56, "one_way")

    # Row 4: metal and modular structures.
    draw_binder(draw, 16, 380)
    record("binder_clip_platform", 30, 382, 84, 60, "solid")
    grid_paper_prop(draw, 144, 392, 96, 48, layers=5)
    draw.rectangle((144, 392, 239, 399), fill=PALETTE["teal_dark"])
    record("teal_notebook_stack", 144, 392, 96, 48, "solid")
    draw.arc((282, 364, 358, 452), 180, 360, fill=PALETTE["metal_dark"], width=8)
    draw.arc((286, 368, 354, 448), 180, 360, fill=PALETTE["metal_light"], width=3)
    draw.line((286, 408, 286, 440), fill=PALETTE["metal_dark"], width=7)
    draw.line((354, 408, 354, 440), fill=PALETTE["metal_dark"], width=7)
    draw.line((286, 438, 354, 438), fill=PALETTE["outline"], width=3)
    record("binding_ring_step", 280, 364, 80, 80, "solid_ring")
    draw.polygon([(400, 440), (400, 392), (448, 360), (496, 392), (496, 440)], fill=PALETTE["paper"])
    draw.polygon([(410, 435), (410, 395), (448, 370), (486, 395), (486, 435)], fill=PALETTE["paper_deep"])
    draw.line((400, 392, 448, 360, 496, 392), fill=PALETTE["outline"], width=2)
    draw.line((400, 440, 496, 440), fill=PALETTE["outline"], width=2)
    record("folded_paper_tent", 400, 360, 96, 80, "solid_roof")

    return image, manifest


def checker(size: tuple[int, int], cell: int = 12) -> Image.Image:
    result = Image.new("RGBA", size, (236, 236, 232, 255))
    draw = ImageDraw.Draw(result)
    dark = (205, 205, 201, 255)
    for y in range(0, size[1], cell):
        for x in range(0, size[0], cell):
            if (x // cell + y // cell) % 2:
                draw.rectangle((x, y, x + cell - 1, y + cell - 1), fill=dark)
    return result


def make_repeat_test(tileset: Image.Image) -> Image.Image:
    result = checker((320, 192), 8)
    # Main solid paper wall: cycle fill and top variations.
    for row in range(2, 10):
        for col in range(2, 18):
            source_col = (col - 2) % 4
            source_row = 0
            if row == 2:
                source_col += 4
            tile = tileset.crop((source_col * TILE, source_row * TILE, source_col * TILE + TILE, source_row * TILE + TILE))
            result.alpha_composite(tile, (col * TILE, row * TILE))
    # A torn ledge and one-way bridge beneath it.
    for col in range(3, 11):
        tile = tileset.crop((((col - 3) % 4) * TILE, 3 * TILE, ((col - 3) % 4 + 1) * TILE, 4 * TILE))
        result.alpha_composite(tile, (col * TILE, 11 * TILE))
    for col in range(12, 17):
        source_col = 0 if col == 12 else 3 if col == 16 else 1
        tile = tileset.crop((source_col * TILE, 4 * TILE, source_col * TILE + TILE, 5 * TILE))
        result.alpha_composite(tile, (col * TILE, 11 * TILE))
    return result


def make_preview(tileset: Image.Image, props: Image.Image, repeat: Image.Image) -> Image.Image:
    preview = checker((1024, 832), 16)
    draw = ImageDraw.Draw(preview)
    font = ImageFont.load_default()
    tiles_big = tileset.resize((512, 512), Image.Resampling.NEAREST)
    preview.alpha_composite(tiles_big, (0, 32))
    preview.alpha_composite(props, (512, 32))
    repeat_big = repeat.resize((640, 384), Image.Resampling.NEAREST)
    preview.alpha_composite(repeat_big.crop((0, 0, 640, 256)), (192, 576))
    draw.rectangle((0, 0, 1023, 31), fill=(54, 45, 44, 255))
    draw.text((12, 10), "PAPER TERRAIN TILESET 16PX", fill=(255, 238, 194, 255), font=font)
    draw.text((524, 10), "PLATFORM PROPS", fill=(255, 238, 194, 255), font=font)
    draw.text((12, 554), "REPEAT / SEAM TEST", fill=(66, 51, 50, 255), font=font)
    return preview


def main() -> None:
    tileset, tile_manifest = build_tileset()
    props, prop_manifest = build_props()
    repeat = make_repeat_test(tileset)
    preview = make_preview(tileset, props, repeat)

    tileset.save(ROOT / "paper-terrain-tileset-16-v1.png")
    props.save(ROOT / "paper-platform-props-v1.png")
    repeat.save(ROOT / "paper-terrain-repeat-test-v1.png")
    preview.save(ROOT / "map-assets-v2-preview.png")

    (ROOT / "paper-terrain-tileset-16-v1.json").write_text(
        json.dumps({"tile_size": 16, "image": "paper-terrain-tileset-16-v1.png", "tiles": tile_manifest}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    (ROOT / "paper-platform-props-v1.json").write_text(
        json.dumps({"base_tile": 16, "assist_snap": 8, "image": "paper-platform-props-v1.png", "props": prop_manifest}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    (ROOT / "palette-v1.json").write_text(
        json.dumps({name: "#%02x%02x%02x%02x" % rgba for name, rgba in PALETTE.items()}, indent=2),
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()

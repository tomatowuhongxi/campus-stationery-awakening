#!/usr/bin/env python3
"""Build Chapter 1 room C1-C1: Silver Binding-Ring Well."""

from __future__ import annotations

import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFont, ImageOps


ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "outputs" / "chapter1-map-production-v3-silver-ring-well"
ROOM = OUT / "rooms" / "c1-c1"
MECHANISMS = OUT / "mechanisms"
ROOM.mkdir(parents=True, exist_ok=True)
MECHANISMS.mkdir(parents=True, exist_ok=True)

TILESET_PATH = ROOT / "outputs" / "map-assets-v2" / "paper-terrain-tileset-16-v1.png"
TILESET_JSON = ROOT / "outputs" / "map-assets-v2" / "paper-terrain-tileset-16-v1.json"
PROPS_PATH = ROOT / "outputs" / "map-assets-v2" / "paper-platform-props-v1.png"
PROPS_JSON = ROOT / "outputs" / "map-assets-v2" / "paper-platform-props-v1.json"
PALETTE_PATH = ROOT / "outputs" / "map-assets-v2" / "palette-v1.json"
MODULE_DIR = ROOT / "outputs" / "chapter1-map-production-v1" / "modules"
B2_BACKGROUND = ROOT / "outputs" / "chapter1-map-production-v2-complex" / "rooms" / "c1-b2" / "c1-b2-bg-far-v2.png"
B2_PREVIEW = ROOT / "outputs" / "chapter1-map-production-v2-complex" / "rooms" / "c1-b2" / "c1-b2-preview-neutral-v2.png"
YUBAI_PATH = ROOT / "work" / "assets" / "stationery-assets-categorized-v1" / "01_主角_余白" / "yubai-pixel-v2-64.png"

W, H = 640, 720
PIXEL = Image.Resampling.NEAREST
FONT_PATH = "/System/Library/Fonts/STHeiti Light.ttc"
FONT_SMALL = ImageFont.truetype(FONT_PATH, 14)
FONT_MEDIUM = ImageFont.truetype(FONT_PATH, 18)
FONT_LARGE = ImageFont.truetype(FONT_PATH, 25)


def rgba(value: str) -> tuple[int, int, int, int]:
    value = value.lstrip("#")
    if len(value) == 6:
        value += "ff"
    return tuple(int(value[index : index + 2], 16) for index in range(0, 8, 2))


PAL = {key: rgba(value) for key, value in json.loads(PALETTE_PATH.read_text()).items()}
tileset = Image.open(TILESET_PATH).convert("RGBA")
tile_data = json.loads(TILESET_JSON.read_text())["tiles"]
props = Image.open(PROPS_PATH).convert("RGBA")
prop_data = json.loads(PROPS_JSON.read_text())["props"]
yubai = Image.open(YUBAI_PATH).convert("RGBA")


def tile(name: str) -> Image.Image:
    x, y = tile_data[name]["pixel"]
    return tileset.crop((x, y, x + 16, y + 16))


def prop(name: str) -> Image.Image:
    x, y, width, height = prop_data[name]["rect"]
    return props.crop((x, y, x + width, y + height))


def load_module(prefix: str) -> Image.Image:
    matches = sorted(MODULE_DIR.glob(f"*-{prefix}-v1.png"))
    if not matches:
        raise FileNotFoundError(prefix)
    return Image.open(matches[0]).convert("RGBA")


def module(prefix: str, width: int | None = None, height: int | None = None, opacity: float = 1.0, mirror: bool = False) -> Image.Image:
    image = load_module(prefix)
    if mirror:
        image = ImageOps.mirror(image)
    if width is not None or height is not None:
        if width is None:
            width = round(image.width * height / image.height)
        if height is None:
            height = round(image.height * width / image.width)
        image = image.resize((width, height), PIXEL)
    if opacity != 1.0:
        image.putalpha(image.getchannel("A").point(lambda alpha: round(alpha * opacity)))
    return image


def build_background() -> Image.Image:
    source = Image.open(B2_BACKGROUND).convert("RGBA")
    background = source.crop((320, 0, 960, 720))
    background = ImageEnhance.Color(background).enhance(0.78)
    background = ImageEnhance.Contrast(background).enhance(0.76)
    veil = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(veil)
    d.rectangle((0, 0, W, 176), fill=(116, 72, 47, 20))
    d.rectangle((0, 176, W, 432), fill=(42, 42, 47, 40))
    d.rectangle((0, 432, W, H), fill=(35, 42, 50, 66))
    # Narrow shaft shading emphasizes depth while leaving the zigzag center open.
    d.rectangle((0, 0, 82, H), fill=(30, 28, 34, 70))
    d.rectangle((558, 0, W, H), fill=(30, 28, 34, 70))
    background = Image.alpha_composite(background, veil)
    background.save(ROOM / "c1-c1-bg-far-v3.png")
    return background


def paper_block(canvas: Image.Image, x: int, y: int, width: int, height: int, seed: int = 0, torn_top: bool = False) -> None:
    assert x % 16 == y % 16 == width % 16 == height % 16 == 0
    for row in range(height // 16):
        for col in range(width // 16):
            if row == 0:
                name = f"torn_top_{(col + seed) % 4}" if torn_top else f"paper_top_{(col + seed) % 4}"
            else:
                name = f"paper_fill_{(col + row + seed) % 4}"
            canvas.alpha_composite(tile(name), (x + col * 16, y + row * 16))
    for row in range(height // 16):
        canvas.alpha_composite(tile("paper_left"), (x, y + row * 16))
        canvas.alpha_composite(tile("paper_right"), (x + width - 16, y + row * 16))

    # Give every collision block a consistent paper-body silhouette without
    # moving its playable top edge. The bottom band reads as compressed page
    # layers; the right strip establishes the sunset light direction.
    d = ImageDraw.Draw(canvas)
    side_height = min(16, max(10, height // 4))
    side_y = y + height - side_height
    d.rectangle((x + 2, side_y, x + width - 3, y + height - 2), fill=PAL["paper_shadow"])
    d.line((x + 2, side_y, x + width - 3, side_y), fill=PAL["paper_edge_light"], width=2)
    d.line((x + 2, y + height - 3, x + width - 3, y + height - 3), fill=PAL["paper_deep"], width=2)
    for layer_y in range(side_y + 4, y + height - 4, 4):
        d.line((x + 4, layer_y, x + width - 6, layer_y), fill=PAL["paper_deep"])
    for fiber_x in range(x + 11 + seed * 3, x + width - 8, 23):
        d.line((fiber_x, side_y + 3, fiber_x - 3, y + height - 5), fill=PAL["fiber"])
    d.rectangle((x + width - 7, y + 4, x + width - 2, y + height - 3), fill=PAL["paper_deep"])
    d.line((x + 2, y + 1, x + width - 8, y + 1), fill=PAL["paper_light"], width=2)


def one_way(canvas: Image.Image, x: int, y: int, width: int, height: int = 16, kind: str = "paper") -> None:
    if kind == "sticky":
        canvas.alpha_composite(prop("sticky_note_platform").resize((width, height), PIXEL), (x, y))
    elif kind == "ruler":
        canvas.alpha_composite(prop("ruler_ledge").resize((width, height), PIXEL), (x, y))
    elif kind == "ring":
        foothold = prop("paperclip_foothold").resize((width, max(40, height + 24)), PIXEL)
        canvas.alpha_composite(foothold, (x, y - foothold.height + height))
    else:
        count = width // 16
        for col in range(count):
            name = "one_way_left_0" if col == 0 else "one_way_right_3" if col == count - 1 else "one_way_mid_1" if col % 2 else "one_way_mid_2"
            canvas.alpha_composite(tile(name), (x + col * 16, y))

    d = ImageDraw.Draw(canvas)
    if kind == "paper":
        d.rectangle((x + 2, y + 6, x + width - 3, y + 12), fill=PAL["paper_shadow"])
        d.line((x + 3, y + 9, x + width - 5, y + 9), fill=PAL["paper_deep"])
        d.line((x + 2, y + 13, x + width - 3, y + 13), fill=PAL["outline_soft"], width=2)
        d.line((x + 2, y + 1, x + width - 4, y + 1), fill=PAL["paper_light"], width=2)
    elif kind == "ruler":
        d.rectangle((x + 2, y + height - 7, x + width - 3, y + height - 2), fill=PAL["wood_dark"])
        d.line((x + 2, y + height - 7, x + width - 3, y + height - 7), fill=PAL["wood_light"])
    elif kind == "sticky":
        d.polygon(
            [(x + 2, y + height - 7), (x + width - 14, y + height - 7), (x + width - 2, y + height - 1), (x + 2, y + height - 1)],
            fill=PAL["paper_shadow"],
        )
        d.polygon(
            [(x + width - 15, y + height - 7), (x + width - 2, y + height - 1), (x + width - 2, y + height - 14)],
            fill=PAL["paper_edge_light"],
        )
    elif kind == "ring":
        d.line((x + 12, y + 2, x + width - 10, y + 2), fill=PAL["metal_dark"], width=3)


def add_shadow(canvas: Image.Image, rect: list[int], strength: int = 112) -> None:
    x, y, width, height = rect
    d = ImageDraw.Draw(canvas)
    offset_x, offset_y = 8, 10
    bottom = min(H - 1, y + height + 14)
    right = min(W - 1, x + width + 10)
    # A stepped, hard-edged pixel shadow instead of a blurred rectangle.
    d.polygon(
        [
            (x + offset_x, y + offset_y),
            (right - 5, y + offset_y),
            (right, y + offset_y + 5),
            (right, bottom),
            (x + offset_x + 5, bottom),
            (x + offset_x, bottom - 5),
        ],
        fill=(24, 28, 35, strength),
    )
    d.rectangle((x + 4, min(H - 1, y + height + 2), min(W - 1, x + width + 3), min(H - 1, y + height + 6)), fill=(25, 28, 32, 146))


def add_one_way_shadow(canvas: Image.Image, x: int, y: int, width: int, height: int, kind: str) -> None:
    d = ImageDraw.Draw(canvas)
    if kind == "ring":
        d.ellipse((x + 7, y - 14, x + width + 9, y + 8), fill=(22, 25, 30, 96))
        return
    depth = 8 if kind == "paper" else 10
    d.polygon(
        [(x + 5, y + 5), (x + width + 5, y + 5), (x + width + 9, y + depth), (x + 9, y + depth)],
        fill=(22, 25, 30, 112),
    )


def draw_needles(canvas: Image.Image, x: int, baseline: int, count: int) -> None:
    d = ImageDraw.Draw(canvas)
    for index in range(count):
        px = x + index * 22
        d.polygon([(px, baseline), (px + 11, baseline - 26), (px + 22, baseline)], fill=PAL["metal_light"], outline=PAL["metal_dark"])
        d.rectangle((px, baseline - 3, px + 21, baseline + 1), fill=PAL["paper_edge_light"])


def draw_fiber_gate(canvas: Image.Image, x: int, y: int, width: int, height: int) -> None:
    d = ImageDraw.Draw(canvas)
    d.rounded_rectangle((x, y, x + width, y + height), radius=4, fill=(56, 66, 73, 128), outline=PAL["grid_soft"], width=2)
    for offset in range(5, width, 9):
        d.line((x + offset, y + 4, x + offset - 4, y + height - 4), fill=PAL["paper_shadow"], width=1)


def draw_vertical_wall(canvas: Image.Image, rect: list[int], side: str, seed: int = 0, sealed: bool = False) -> None:
    x, y, width, height = rect
    local = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    d = ImageDraw.Draw(local)
    deep = y >= 432
    base = (194, 177, 143, 255) if deep else PAL["paper_shadow"]
    d.rectangle((0, 0, width - 1, height - 1), fill=base)
    for grid_y in range(8, height, 16):
        d.line((0, grid_y, width - 1, grid_y), fill=PAL["paper_deep"] if deep else PAL["paper_edge_light"])
    for layer_y in range(4, height, 8):
        d.line((0, layer_y, width - 1, layer_y), fill=(108, 83, 70, 132))
    for grid_x in range(8, width, 16):
        d.line((grid_x, 0, grid_x, height - 1), fill=PAL["grid"] if not deep else PAL["teal_dark"])

    steps: list[tuple[int, int]] = []
    for py in range(0, height + 1, 16):
        wobble = (seed + py // 16) % 3
        if side == "left":
            px = width - 1 - (wobble * 3)
        else:
            px = wobble * 3
        steps.append((px, min(py, height - 1)))
    if side == "left":
        polygon = [(0, 0), *steps, (0, height - 1)]
    else:
        polygon = [(width - 1, 0), (width - 1, height - 1), *reversed(steps)]
    mask = Image.new("L", (width, height), 0)
    ImageDraw.Draw(mask).polygon(polygon, fill=255)
    local.putalpha(mask)
    edge = ImageDraw.Draw(local)
    edge.line(steps, fill=PAL["outline"], width=3)
    highlight_points = [((px - 2) if side == "left" else (px + 2), py) for px, py in steps]
    edge.line(highlight_points, fill=PAL["paper_edge_light"], width=1)
    edge.line((0, 0, width - 1, 0), fill=PAL["paper_light"], width=2)
    edge.line((0, height - 2, width - 1, height - 2), fill=PAL["paper_deep"], width=2)
    if sealed:
        seam_x = width - 10 if side == "left" else 9
        for offset in range(0, height, 12):
            edge.line((seam_x - 4, offset + 2, seam_x + 4, min(height - 1, offset + 10)), fill=PAL["fiber"], width=2)

    outer = ImageDraw.Draw(canvas)
    if side == "left":
        outer.rectangle((x + width - 2, y + 5, x + width + 8, y + height - 5), fill=(23, 27, 32, 122))
    else:
        outer.rectangle((x - 8, y + 5, x + 2, y + height - 5), fill=(23, 27, 32, 122))
    canvas.alpha_composite(local, (x, y))


def draw_ceiling_wall(canvas: Image.Image, rect: list[int]) -> None:
    x, y, width, height = rect
    d = ImageDraw.Draw(canvas)
    points = [(x, y), (x + width, y), (x + width, y + height - 5)]
    for px in range(x + width, x - 1, -16):
        points.append((px, y + height - 2 - ((px // 16) % 3) * 2))
    points.append((x, y))
    d.polygon(points, fill=PAL["paper_shadow"], outline=PAL["outline"])
    d.rectangle((x, y, x + width, y + 7), fill=PAL["paper_deep"])
    d.line((x, y + 8, x + width, y + 8), fill=PAL["paper_edge_light"], width=2)
    for layer_y in range(y + 12, y + height - 2, 4):
        d.line((x + 2, layer_y, x + width - 2, layer_y), fill=PAL["paper_deep"])
    d.rectangle((x + 4, y + height - 1, x + width - 4, y + height + 5), fill=(22, 25, 30, 118))


SOLIDS = [
    [0, 176, 144, 64],
    [256, 256, 128, 64],
    [512, 240, 128, 64],
    [288, 384, 144, 64],
    [0, 464, 144, 64],
    [288, 576, 144, 64],
    [496, 624, 144, 96],
    [0, 672, 496, 48],
]

ONE_WAY = [
    {"rect": [112, 96, 80, 32], "kind": "sticky"},
    {"rect": [240, 80, 112, 32], "kind": "ruler"},
    {"rect": [400, 112, 96, 16], "kind": "paper"},
    {"rect": [160, 224, 64, 16], "kind": "ring"},
    {"rect": [416, 208, 80, 16], "kind": "ring"},
    {"rect": [448, 336, 80, 16], "kind": "ring"},
    {"rect": [160, 416, 80, 16], "kind": "paper"},
    {"rect": [176, 544, 80, 16], "kind": "paper"},
    {"rect": [432, 544, 80, 16], "kind": "paper"},
    {"rect": [448, 480, 80, 16], "kind": "ring"},
    {"rect": [304, 448, 80, 16], "kind": "paper"},
    {"rect": [176, 400, 80, 16], "kind": "ring"},
    {"rect": [48, 336, 80, 16], "kind": "paper"},
    {"rect": [176, 288, 80, 16], "kind": "paper"},
]

MOVING_LIFTS = [
    {"id": "ring_lift_left", "x": 80, "path_y": [304, 416], "period_seconds": 3.2, "phase": 0.0},
    {"id": "ring_lift_right", "x": 480, "path_y": [304, 448], "period_seconds": 4.0, "phase": 0.5},
]

BOUNDARY_WALLS = [
    {"id": "ceiling", "rect": [0, 0, 640, 24], "side": "ceiling", "collision": "solid"},
    {"id": "left_upper", "rect": [0, 24, 32, 104], "side": "left", "collision": "solid"},
    {"id": "left_middle", "rect": [0, 208, 32, 384], "side": "left", "collision": "solid"},
    {"id": "left_a4_seal", "rect": [0, 592, 32, 80], "side": "left", "collision": "ability_gate", "ability": "A4 聚散穿隙"},
    {"id": "right_main", "rect": [608, 24, 32, 488], "side": "right", "collision": "solid"},
]

BOUNDARY_OPENINGS = [
    {"id": "b2_entry", "side": "left", "range_y": [128, 208], "destination": "c1-b2"},
    {"id": "a4_fiber_secret", "side": "left", "range_y": [592, 672], "destination": "chapter3-bottom-page-after-a4", "requires_ability": "A4 聚散穿隙"},
    {"id": "page_spine_exit", "side": "right", "range_y": [512, 672], "destination": "c1-c2-page-spine-back"},
]


def make_lift_sprite() -> Image.Image:
    image = Image.new("RGBA", (80, 40), (0, 0, 0, 0))
    d = ImageDraw.Draw(image)
    d.rectangle((5, 20, 79, 37), fill=(22, 25, 30, 116))
    d.polygon([(0, 15), (74, 15), (79, 20), (79, 31), (5, 31), (0, 26)], fill=PAL["paper"], outline=PAL["outline"])
    d.polygon([(3, 25), (75, 25), (78, 29), (78, 33), (7, 33), (3, 29)], fill=PAL["paper_shadow"])
    d.line((6, 28, 75, 28), fill=PAL["paper_deep"], width=2)
    d.line((4, 16, 72, 16), fill=PAL["paper_light"], width=2)
    for x in (14, 64):
        d.line((x, 0, x, 17), fill=PAL["metal_light"], width=3)
        d.line((x + 3, 0, x + 3, 17), fill=PAL["metal_dark"], width=2)
    image.save(MECHANISMS / "ring-rail-lift-platform-v3.png")
    image.save(MECHANISMS / "ring-rail-lift-platform-depth-v1.png")
    return image


lift_sprite = make_lift_sprite()


def make_depth_asset(width: int, height: int, kind: str) -> Image.Image:
    image = Image.new("RGBA", (width + 24, max(48, height + 28)), (0, 0, 0, 0))
    shadow = Image.new("RGBA", image.size, (0, 0, 0, 0))
    if kind == "block":
        add_shadow(shadow, [16, 0, width, height], strength=116)
        image = Image.alpha_composite(image, shadow)
        paper_block(image, 16, 0, width, height, seed=2)
    else:
        add_one_way_shadow(shadow, 8, 8, width, height, kind)
        image = Image.alpha_composite(image, shadow)
        one_way(image, 8, 8, width, height, kind)
    return image


DEPTH_ASSETS = {
    "paper_block": make_depth_asset(128, 48, "block"),
    "paper_ledge": make_depth_asset(96, 16, "paper"),
    "sticky_note": make_depth_asset(80, 32, "sticky"),
    "ruler_ledge": make_depth_asset(112, 32, "ruler"),
}
for depth_name, depth_image in DEPTH_ASSETS.items():
    depth_image.save(MECHANISMS / f"{depth_name}-depth-v1.png")


def compose() -> tuple[Image.Image, dict[str, Image.Image]]:
    far = build_background()
    mid = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    walls = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    shadows = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    terrain = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    mechanism = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    decor = Image.new("RGBA", (W, H), (0, 0, 0, 0))

    # Three rings at separate depths create the well's unmistakable silhouette.
    mid.alpha_composite(module("spiral_ring_large", width=230, opacity=0.52), (205, 36))
    mid.alpha_composite(module("binding_ring_distant", width=150, opacity=0.36), (24, 250))
    mid.alpha_composite(module("spiral_ring_large", width=190, opacity=0.40, mirror=True), (386, 336))
    mid.alpha_composite(module("torn_page_wall", height=290, opacity=0.58), (-44, 244))
    mid.alpha_composite(module("torn_page_wall", height=300, opacity=0.58, mirror=True), (504, 274))
    mid.alpha_composite(module("page_stack_thick", width=176, opacity=0.58), (214, 526))

    draw_ceiling_wall(walls, BOUNDARY_WALLS[0]["rect"])
    for index, wall in enumerate(BOUNDARY_WALLS[1:]):
        draw_vertical_wall(walls, wall["rect"], wall["side"], seed=index, sealed=wall["id"] == "left_a4_seal")
    for rect in SOLIDS:
        add_shadow(shadows, rect)
    for platform in ONE_WAY:
        add_one_way_shadow(shadows, *platform["rect"], platform["kind"])

    for index, rect in enumerate(SOLIDS):
        paper_block(terrain, *rect, seed=index, torn_top=index == 7)
    for platform in ONE_WAY:
        one_way(terrain, *platform["rect"], kind=platform["kind"])

    # Current lift positions are deliberately offset, so the room does not read as static symmetry.
    mechanism.alpha_composite(lift_sprite, (80, 344))
    mechanism.alpha_composite(lift_sprite, (480, 392))

    draw_needles(terrain, 368, 576, 2)
    draw_fiber_gate(decor, 48, 608, 48, 64)

    # A3 shortcut anchor is visible on first visit but not usable yet.
    anchor = prop("binding_ring_step").resize((88, 88), PIXEL)
    anchor.putalpha(anchor.getchannel("A").point(lambda alpha: round(alpha * 0.92)))
    decor.alpha_composite(anchor, (276, 16))

    equations = module("pencil_equations", width=142, opacity=0.24)
    decor.alpha_composite(equations, (76, 264))
    circles = module("compass_circle_traces", width=170, opacity=0.22)
    decor.alpha_composite(circles, (360, 350))
    tab = module("teal_page_tab", height=66, opacity=0.82)
    decor.alpha_composite(tab, (502, 184))

    # Optional upper reward and the lower-right page-back exit.
    d = ImageDraw.Draw(decor)
    d.polygon([(448, 94), (462, 78), (478, 94), (462, 112)], fill=PAL["paper_light"], outline=PAL["paper_deep"])
    exit_recess = module("folded_corner_door", width=122, opacity=0.92, mirror=True)
    decor.alpha_composite(exit_recess, (518, 516))
    scraps = module("curled_scrap_pile", width=142, opacity=0.66)
    decor.alpha_composite(scraps, (104, 628))

    preview = Image.alpha_composite(far, mid)
    preview = Image.alpha_composite(preview, walls)
    preview = Image.alpha_composite(preview, shadows)
    preview = Image.alpha_composite(preview, terrain)
    preview = Image.alpha_composite(preview, mechanism)
    preview = Image.alpha_composite(preview, decor)
    preview.alpha_composite(yubai, (40, 130))
    return preview, {"far": far, "mid": mid, "walls": walls, "shadows": shadows, "terrain": terrain, "mechanism": mechanism, "decor": decor}


preview, layers = compose()
preview.save(ROOM / "c1-c1-preview-v3.png")
layers["mid"].save(ROOM / "c1-c1-bg-mid-v3.png")
layers["walls"].save(ROOM / "c1-c1-boundary-walls-v3.png")
layers["shadows"].save(ROOM / "c1-c1-platform-shadows-v3.png")
layers["terrain"].save(ROOM / "c1-c1-terrain-v3.png")
layers["mechanism"].save(ROOM / "c1-c1-moving-platforms-v3.png")
layers["decor"].save(ROOM / "c1-c1-decor-fg-v3.png")


MAIN_ROUTE = [[48, 160], [112, 160], [192, 208], [320, 240], [456, 192], [560, 224], [488, 320], [360, 368], [208, 400], [80, 448], [208, 528], [336, 560], [536, 608]]
UPPER_ROUTE = [[112, 160], [152, 80], [296, 64], [448, 96]]
RETURN_ROUTE = [[536, 608], [472, 528], [488, 464], [344, 432], [216, 384], [88, 320], [216, 272], [320, 240]]
SAFE_FALL = [[560, 272], [520, 592], [536, 608]]
A3_SHORTCUT = [[320, 608], [320, 58]]
A4_SECRET = [[72, 640], [24, 640]]


def build_route_overlay() -> Image.Image:
    canvas = preview.copy()
    route_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(route_layer)

    def draw_route(points: list[list[int]], color: tuple[int, int, int, int], width: int, dashed: bool = False) -> None:
        if dashed:
            for start, end in zip(points, points[1:]):
                x1, y1 = start
                x2, y2 = end
                for step in range(0, 100, 18):
                    a = step / 100
                    b = min(1, (step + 10) / 100)
                    d.line((x1 + (x2 - x1) * a, y1 + (y2 - y1) * a, x1 + (x2 - x1) * b, y1 + (y2 - y1) * b), fill=color, width=width)
        else:
            d.line([tuple(point) for point in points], fill=color, width=width, joint="curve")
        for x, y in points:
            d.ellipse((x - 4, y - 4, x + 4, y + 4), fill=color, outline=PAL["outline"])

    draw_route(MAIN_ROUTE, (244, 197, 82, 236), 5)
    draw_route(UPPER_ROUTE, (86, 172, 170, 236), 4)
    draw_route(RETURN_ROUTE, (194, 204, 207, 226), 4)
    draw_route(SAFE_FALL, (136, 157, 181, 210), 3, dashed=True)
    draw_route(A3_SHORTCUT, (172, 121, 196, 230), 3, dashed=True)
    draw_route(A4_SECRET, (172, 121, 196, 230), 3, dashed=True)

    # Lift rails and travel bounds.
    for lift in MOVING_LIFTS:
        x = lift["x"] + 40
        y1, y2 = lift["path_y"]
        d.line((x, y1, x, y2), fill=PAL["metal_light"], width=2)
        d.ellipse((x - 4, y1 - 4, x + 4, y1 + 4), outline=PAL["metal_light"], width=2)
        d.ellipse((x - 4, y2 - 4, x + 4, y2 + 4), outline=PAL["metal_light"], width=2)

    d.rounded_rectangle((14, 12, 626, 54), radius=7, fill=(38, 35, 38, 226), outline=PAL["paper_edge_light"], width=2)
    d.text((28, 21), "C1-C1 银环井｜金：下降主路  青：上层奖励  银：回程  紫：后期能力", fill=PAL["paper_light"], font=FONT_SMALL)
    return Image.alpha_composite(canvas, route_layer)


overlay = build_route_overlay()
overlay.save(ROOM / "c1-c1-route-overlay-v3.png")


layout = {
    "room_id": "c1-c1",
    "room_name": "银环井",
    "native_size": [W, H],
    "camera_view": [640, 360],
    "tile_size": 16,
    "assist_snap": 8,
    "expected_first_clear_minutes": [3, 6],
    "spawn": [56, 144],
    "exits": {"top_left": "c1-b2", "lower_right": "c1-c2-page-spine-back", "fiber_secret": "chapter3-bottom-page-after-a4"},
    "solids": SOLIDS,
    "one_way_platforms": ONE_WAY,
    "moving_platforms": MOVING_LIFTS,
    "hazards": [{"type": "short_binding_needles", "rect": [368, 550, 44, 26]}],
    "ability_gates": [
        {"ability": "A3 回形牵引", "anchor": [320, 60], "function": "bottom_to_top_shortcut"},
        {"ability": "A4 聚散穿隙", "rect": [48, 608, 48, 64], "destination": "chapter3_bottom_page_secret"},
    ],
    "collectibles": [{"type": "孔边记忆碎片", "position": [462, 94], "route": "upper_optional"}],
    "safe_fall_floor": [0, 672, 640, 48],
    "boundary_walls": BOUNDARY_WALLS,
    "boundary_openings": BOUNDARY_OPENINGS,
    "routes": {
        "first_descent": MAIN_ROUTE,
        "upper_optional": UPPER_ROUTE,
        "return_climb": RETURN_ROUTE,
        "safe_fall": SAFE_FALL,
        "a3_shortcut": A3_SHORTCUT,
        "a4_secret": A4_SECRET,
    },
    "layers": [
        "c1-c1-bg-far-v3.png",
        "c1-c1-bg-mid-v3.png",
        "c1-c1-boundary-walls-v3.png",
        "c1-c1-platform-shadows-v3.png",
        "c1-c1-terrain-v3.png",
        "c1-c1-moving-platforms-v3.png",
        "c1-c1-decor-fg-v3.png",
    ],
    "material_pass": {
        "light_direction": "upper_right",
        "solid_side_depth_px": [10, 16],
        "one_way_side_depth_px": [6, 8],
        "contact_occlusion_px": [2, 4],
        "cast_shadow_offset_px": [8, 10],
        "collision_invariant": "all playable top edges unchanged",
    },
    "background_note": "Derived locally from the saved B2 far background after two built-in Imagegen network failures.",
}
(ROOM / "c1-c1-layout-v3.json").write_text(json.dumps(layout, ensure_ascii=False, indent=2))


def build_camera_board() -> None:
    board = Image.new("RGBA", (720, 850), (37, 33, 35, 255))
    d = ImageDraw.Draw(board)
    d.text((40, 22), "银环井 · 实际镜头检查", fill=PAL["paper_light"], font=FONT_LARGE)
    d.text((40, 52), "上半镜头：入口、上层奖励与第一次下降", fill=PAL["paper_shadow"], font=FONT_SMALL)
    board.alpha_composite(preview.crop((0, 0, 640, 360)), (40, 78))
    d.rectangle((40, 78, 679, 437), outline=PAL["paper_edge_light"], width=2)
    d.text((40, 460), "下半镜头：环轨回程、能力门与页背出口", fill=PAL["paper_shadow"], font=FONT_SMALL)
    board.alpha_composite(preview.crop((0, 360, 640, 720)), (40, 486))
    d.rectangle((40, 486, 679, 845), outline=PAL["paper_edge_light"], width=2)
    board.save(OUT / "c1-c1-camera-window-board-v3.png")


def build_lift_board() -> None:
    board = Image.new("RGBA", (900, 330), (40, 36, 38, 255))
    d = ImageDraw.Draw(board)
    d.text((28, 22), "环轨移动平台", fill=PAL["paper_light"], font=FONT_LARGE)
    for index, lift in enumerate(MOVING_LIFTS):
        x = 40 + index * 430
        d.rounded_rectangle((x, 72, x + 390, 300), radius=8, fill=(55, 49, 49, 255), outline=PAL["paper_edge_light"], width=2)
        rail_x = x + 195
        d.line((rail_x, 110, rail_x, 240), fill=PAL["metal_light"], width=4)
        board.alpha_composite(lift_sprite, (rail_x - 40, 138 + index * 46))
        d.ellipse((rail_x - 6, 104, rail_x + 6, 116), outline=PAL["metal_light"], width=2)
        d.ellipse((rail_x - 6, 234, rail_x + 6, 246), outline=PAL["metal_light"], width=2)
        d.text((x + 20, 266), f"{lift['id']}｜周期 {lift['period_seconds']} 秒｜非主线必需", fill=PAL["paper_light"], font=FONT_SMALL)
    board.save(OUT / "c1-c1-ring-lifts-board-v3.png")


def build_minimap() -> None:
    canvas = Image.new("RGBA", (1200, 430), (42, 38, 39, 255))
    d = ImageDraw.Draw(canvas)
    d.rounded_rectangle((18, 18, 1182, 412), radius=11, fill=(49, 44, 43, 255), outline=PAL["paper_edge_light"], width=2)
    d.text((42, 34), "夕照练习册 · 银环井接入", fill=PAL["paper_light"], font=FONT_LARGE)
    d.text((42, 67), "横向 B2 后转入纵向 C1，再从页脊背面离开", fill=PAL["paper_shadow"], font=FONT_SMALL)
    boxes = {
        "A1": (54, 142, 126, 194),
        "A2": (178, 132, 312, 204),
        "B1": (360, 116, 528, 216),
        "B2": (592, 90, 814, 250),
        "C1": (918, 92, 1042, 334),
        "C2": (760, 316, 892, 378),
    }
    labels = {"A1": "第一页", "A2": "页角门槛", "B1": "低格线", "B2": "折页跷板", "C1": "银环井", "C2": "页脊背面"}
    connectors = [((126, 168), (178, 168)), ((312, 168), (360, 168)), ((528, 168), (592, 168)), ((814, 168), (918, 168)), ((918, 316), (892, 347))]
    for start, end in connectors:
        d.line((start, end), fill=PAL["paper_edge_light"], width=5)
    for key, box in boxes.items():
        active = key == "C1"
        fill = PAL["teal"] if active else PAL["wood_light"] if key != "C2" else PAL["charcoal_light"]
        d.rounded_rectangle(box, radius=7, fill=fill, outline=PAL["paper_light"] if active else PAL["paper_edge_light"], width=4 if active else 2)
        if active:
            d.rounded_rectangle((box[0] - 7, box[1] - 7, box[2] + 7, box[3] + 7), radius=10, outline=PAL["grid_soft"], width=2)
        d.text((box[0] + 10, box[1] + 8), key, fill=PAL["paper_light"], font=FONT_SMALL)
        d.text((box[0] + 10, box[1] + 31), labels[key], fill=PAL["paper_light"], font=FONT_SMALL if key == "C1" else FONT_SMALL)
    # Interior C1 bands show the vertical shaft and moving-platform crossings.
    d.line((934, 158, 1026, 158), fill=PAL["teal_light"], width=2)
    d.line((934, 220, 1026, 220), fill=PAL["metal_light"], width=2)
    d.line((934, 282, 1026, 282), fill=PAL["paper_edge_light"], width=2)
    d.line((980, 108, 980, 318), fill=PAL["grid_soft"], width=2)
    d.text((926, 360), "双框：当前房间", fill=PAL["grid_soft"], font=FONT_SMALL)
    canvas.save(OUT / "chapter1-minimap-silver-ring-well-v3.png")


def build_transition_board() -> None:
    b2 = Image.open(B2_PREVIEW).convert("RGBA").resize((800, 450), PIXEL)
    c1 = preview.resize((400, 450), PIXEL)
    board = Image.new("RGBA", (1320, 560), (37, 33, 35, 255))
    d = ImageDraw.Draw(board)
    d.text((40, 24), "B2 → C1：横向机关转入纵向井", fill=PAL["paper_light"], font=FONT_LARGE)
    d.text((40, 58), "B2 训练路线选择；C1 训练高度阅读、可控下落与回程规划", fill=PAL["paper_shadow"], font=FONT_SMALL)
    board.alpha_composite(b2, (40, 92))
    board.alpha_composite(c1, (880, 92))
    d.line((846, 290, 872, 290), fill=PAL["paper_edge_light"], width=5)
    d.polygon([(872, 280), (890, 290), (872, 300)], fill=PAL["paper_edge_light"])
    board.save(OUT / "chapter1-b2-to-c1-transition-board-v3.png")


def build_depth_kit_board() -> None:
    board = Image.new("RGBA", (960, 500), (39, 37, 40, 255))
    d = ImageDraw.Draw(board)
    d.text((34, 24), "纸张平台 · 阴影与厚度规范", fill=PAL["paper_light"], font=FONT_LARGE)
    d.text((34, 58), "顶面碰撞不动；厚度与投影只向下、向右生长", fill=PAL["paper_shadow"], font=FONT_SMALL)
    cards = [
        ("实体纸块", DEPTH_ASSETS["paper_block"]),
        ("单向纸沿", DEPTH_ASSETS["paper_ledge"]),
        ("便签平台", DEPTH_ASSETS["sticky_note"]),
        ("木尺平台", DEPTH_ASSETS["ruler_ledge"]),
        ("环轨升降台", lift_sprite),
    ]
    positions = [(36, 106), (352, 106), (650, 106), (116, 294), (526, 294)]
    for (label, asset), (x, y) in zip(cards, positions):
        card_w = 270 if y < 200 else 320
        d.rounded_rectangle((x, y, x + card_w, y + 150), radius=8, fill=(52, 51, 56, 255), outline=PAL["charcoal_light"], width=2)
        d.text((x + 14, y + 12), label, fill=PAL["paper_light"], font=FONT_MEDIUM)
        scale = 2 if asset.width <= 160 else 1
        shown = asset.resize((asset.width * scale, asset.height * scale), PIXEL)
        board.alpha_composite(shown, (x + (card_w - shown.width) // 2, y + 46))
    d.text((34, 466), "暖区投影偏褐灰；深井投影偏灰蓝。禁止模糊边和漂浮软阴影。", fill=PAL["grid_soft"], font=FONT_SMALL)
    board.save(OUT / "paper-platform-depth-kit-board-v1.png")


def build_boundary_wall_kit_board() -> None:
    board = Image.new("RGBA", (960, 460), (39, 37, 40, 255))
    d = ImageDraw.Draw(board)
    d.text((34, 22), "关卡边界 · 厚纸页墙规范", fill=PAL["paper_light"], font=FONT_LARGE)
    d.text((34, 56), "不可通行处必须有实体轮廓；只有入口、出口与能力密道允许断开", fill=PAL["paper_shadow"], font=FONT_SMALL)
    d.rounded_rectangle((34, 96, 926, 398), radius=10, fill=(52, 51, 56, 255), outline=PAL["charcoal_light"], width=2)
    sample = Image.new("RGBA", (760, 240), (42, 45, 50, 255))
    draw_ceiling_wall(sample, [0, 0, 760, 24])
    draw_vertical_wall(sample, [0, 24, 32, 216], "left", seed=1)
    draw_vertical_wall(sample, [728, 24, 32, 216], "right", seed=2)
    d_sample = ImageDraw.Draw(sample)
    d_sample.rectangle((32, 188, 728, 239), fill=PAL["paper"])
    d_sample.line((32, 188, 728, 188), fill=PAL["paper_light"], width=2)
    board.alpha_composite(sample, (100, 124))
    d.text((118, 346), "左页墙", fill=PAL["grid_soft"], font=FONT_SMALL)
    d.text((430, 346), "有墙＝明确不可通行", fill=PAL["paper_light"], font=FONT_SMALL)
    d.text((775, 346), "右页墙", fill=PAL["grid_soft"], font=FONT_SMALL)
    d.text((34, 420), "墙体使用不规则撕边、纸层横纹和接触暗缝；不采用纯黑空气墙。", fill=PAL["grid_soft"], font=FONT_SMALL)
    board.save(OUT / "paper-boundary-wall-kit-board-v1.png")


build_camera_board()
build_lift_board()
build_minimap()
build_transition_board()
build_depth_kit_board()
build_boundary_wall_kit_board()

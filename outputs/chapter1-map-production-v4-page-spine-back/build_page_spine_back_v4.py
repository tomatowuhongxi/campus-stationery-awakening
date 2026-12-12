#!/usr/bin/env python3
"""Build Chapter 1 room C1-C2: Page-Spine Backside."""

from __future__ import annotations

import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFont, ImageOps


ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "outputs" / "chapter1-map-production-v4-page-spine-back"
ROOM = OUT / "rooms" / "c1-c2"
MECHANISMS = OUT / "mechanisms"
SOURCE = OUT / "source"
for directory in (ROOM, MECHANISMS, SOURCE):
    directory.mkdir(parents=True, exist_ok=True)

TILESET_PATH = ROOT / "outputs" / "map-assets-v2" / "paper-terrain-tileset-16-v1.png"
TILESET_JSON = ROOT / "outputs" / "map-assets-v2" / "paper-terrain-tileset-16-v1.json"
PROPS_PATH = ROOT / "outputs" / "map-assets-v2" / "paper-platform-props-v1.png"
PROPS_JSON = ROOT / "outputs" / "map-assets-v2" / "paper-platform-props-v1.json"
PALETTE_PATH = ROOT / "outputs" / "map-assets-v2" / "palette-v1.json"
C1_FAR = ROOT / "outputs" / "chapter1-map-production-v3-silver-ring-well" / "rooms" / "c1-c1" / "c1-c1-bg-far-v3.png"
C1_PREVIEW = ROOT / "outputs" / "chapter1-map-production-v3-silver-ring-well" / "rooms" / "c1-c1" / "c1-c1-preview-v3.png"
YUBAI_PATH = ROOT / "work" / "assets" / "stationery-assets-categorized-v1" / "01_主角_余白" / "yubai-pixel-v2-64.png"

W, H = 640, 360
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


SOLIDS = [
    [0, 288, 160, 72],
    [192, 256, 112, 64],
    [448, 176, 192, 144],
    [0, 320, 640, 40],
    [32, 144, 144, 64],
]

ONE_WAY = [
    {"rect": [144, 272, 64, 16], "kind": "paper"},
    {"rect": [336, 288, 80, 16], "kind": "paper"},
    {"rect": [400, 256, 64, 16], "kind": "paper"},
    {"rect": [400, 144, 64, 16], "kind": "ring"},
    {"rect": [304, 128, 64, 16], "kind": "paper"},
    {"rect": [224, 112, 64, 16], "kind": "paper"},
]

BOUNDARY_WALLS = [
    {"id": "ceiling", "rect": [0, 0, 640, 24], "side": "ceiling", "collision": "solid"},
    {"id": "left_upper", "rect": [0, 24, 32, 200], "side": "left", "collision": "solid"},
    {"id": "left_lower", "rect": [0, 304, 32, 56], "side": "left", "collision": "solid"},
    {"id": "right_upper", "rect": [608, 24, 32, 104], "side": "right", "collision": "solid"},
    {"id": "right_lower", "rect": [608, 208, 32, 152], "side": "right", "collision": "solid"},
]

BOUNDARY_OPENINGS = [
    {"id": "silver_well_entry", "side": "left", "range_y": [224, 304], "destination": "c1-c1-silver-ring-well"},
    {"id": "equation_slope_exit", "side": "right", "range_y": [128, 208], "destination": "c1-d1-broken-equals"},
]

A1_GATE = {"ability": "A1 留白波", "rect": [176, 88, 32, 72], "destination": "reversed-calculation-memory"}
COLLECTIBLE = {"type": "背印演算记忆", "position": [112, 120], "requires_ability": "A1 留白波"}

FLAP = {
    "id": "page_back_hinged_flap",
    "pivot": [352, 240],
    "trigger_rect": [248, 232, 40, 24],
    "reset_seconds": 2.8,
    "initial_polygon": [[288, 242], [416, 266], [416, 278], [288, 254]],
    "active_polygon": [[288, 264], [416, 208], [420, 219], [292, 275]],
    "failure_floor_y": 320,
}


def add_cast_shadow(canvas: Image.Image, rect: list[int], strength: int = 112) -> None:
    x, y, width, height = rect
    d = ImageDraw.Draw(canvas)
    right = min(W - 1, x + width + 10)
    bottom = min(H - 1, y + height + 12)
    d.polygon(
        [(x + 7, y + 9), (right - 5, y + 9), (right, y + 14), (right, bottom), (x + 12, bottom), (x + 7, bottom - 5)],
        fill=(22, 26, 32, strength),
    )
    d.rectangle((x + 3, min(H - 1, y + height + 1), min(W - 1, x + width + 3), min(H - 1, y + height + 5)), fill=(22, 25, 30, 142))


def paper_block(canvas: Image.Image, x: int, y: int, width: int, height: int, seed: int = 0, torn_top: bool = False) -> None:
    assert x % 16 == y % 16 == width % 16 == 0
    rows = (height + 15) // 16
    cols = width // 16
    for row in range(rows):
        for col in range(cols):
            py = y + row * 16
            if py >= y + height:
                continue
            if row == 0:
                name = f"torn_top_{(col + seed) % 4}" if torn_top else f"paper_top_{(col + seed) % 4}"
            else:
                name = f"paper_fill_{(col + row + seed) % 4}"
            canvas.alpha_composite(tile(name), (x + col * 16, py))
    d = ImageDraw.Draw(canvas)
    side_height = min(16, max(10, height // 4))
    side_y = y + height - side_height
    d.rectangle((x + 2, side_y, x + width - 3, y + height - 2), fill=PAL["paper_shadow"])
    d.line((x + 2, side_y, x + width - 3, side_y), fill=PAL["paper_edge_light"], width=2)
    for layer_y in range(side_y + 4, y + height - 3, 4):
        d.line((x + 4, layer_y, x + width - 6, layer_y), fill=PAL["paper_deep"])
    for fiber_x in range(x + 11 + seed * 3, x + width - 8, 23):
        d.line((fiber_x, side_y + 3, fiber_x - 3, y + height - 5), fill=PAL["fiber"])
    d.rectangle((x + width - 7, y + 4, x + width - 2, y + height - 3), fill=PAL["paper_deep"])
    d.line((x + 2, y + 1, x + width - 8, y + 1), fill=PAL["paper_light"], width=2)
    d.line((x + 2, y + height - 3, x + width - 3, y + height - 3), fill=PAL["outline_soft"], width=2)


def one_way(canvas: Image.Image, x: int, y: int, width: int, height: int, kind: str) -> None:
    d = ImageDraw.Draw(canvas)
    d.polygon([(x + 5, y + 5), (x + width + 5, y + 5), (x + width + 9, y + 13), (x + 9, y + 13)], fill=(22, 25, 30, 112))
    if kind == "ring":
        foothold = prop("paperclip_foothold").resize((width, 40), PIXEL)
        canvas.alpha_composite(foothold, (x, y - 24))
        d.line((x + 12, y + 2, x + width - 10, y + 2), fill=PAL["metal_dark"], width=3)
        return
    for col in range(width // 16):
        name = "one_way_left_0" if col == 0 else "one_way_right_3" if col == width // 16 - 1 else "one_way_mid_1" if col % 2 else "one_way_mid_2"
        canvas.alpha_composite(tile(name), (x + col * 16, y))
    d.rectangle((x + 2, y + 6, x + width - 3, y + 12), fill=PAL["paper_shadow"])
    d.line((x + 3, y + 9, x + width - 5, y + 9), fill=PAL["paper_deep"])
    d.line((x + 2, y + 13, x + width - 3, y + 13), fill=PAL["outline_soft"], width=2)
    d.line((x + 2, y + 1, x + width - 4, y + 1), fill=PAL["paper_light"], width=2)


def draw_vertical_wall(canvas: Image.Image, rect: list[int], side: str, seed: int) -> None:
    x, y, width, height = rect
    local = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    d = ImageDraw.Draw(local)
    d.rectangle((0, 0, width - 1, height - 1), fill=(190, 174, 142, 255))
    for layer_y in range(4, height, 8):
        d.line((0, layer_y, width - 1, layer_y), fill=(112, 88, 73, 160))
    for grid_y in range(8, height, 16):
        d.line((0, grid_y, width - 1, grid_y), fill=PAL["paper_deep"])
    for grid_x in range(8, width, 16):
        d.line((grid_x, 0, grid_x, height - 1), fill=PAL["teal_dark"])
    steps = []
    for py in range(0, height + 1, 16):
        wobble = (seed + py // 16) % 3
        px = width - 1 - wobble * 3 if side == "left" else wobble * 3
        steps.append((px, min(py, height - 1)))
    polygon = [(0, 0), *steps, (0, height - 1)] if side == "left" else [(width - 1, 0), (width - 1, height - 1), *reversed(steps)]
    mask = Image.new("L", (width, height), 0)
    ImageDraw.Draw(mask).polygon(polygon, fill=255)
    local.putalpha(mask)
    edge = ImageDraw.Draw(local)
    edge.line(steps, fill=PAL["outline"], width=3)
    edge.line((0, 0, width - 1, 0), fill=PAL["paper_light"], width=2)
    edge.line((0, height - 2, width - 1, height - 2), fill=PAL["paper_deep"], width=2)
    outer = ImageDraw.Draw(canvas)
    if side == "left":
        outer.rectangle((x + width - 2, y + 5, x + width + 8, y + height - 5), fill=(20, 24, 30, 124))
    else:
        outer.rectangle((x - 8, y + 5, x + 2, y + height - 5), fill=(20, 24, 30, 124))
    canvas.alpha_composite(local, (x, y))


def draw_ceiling(canvas: Image.Image) -> None:
    d = ImageDraw.Draw(canvas)
    points = [(0, 0), (W, 0), (W, 18)]
    for px in range(W, -1, -16):
        points.append((px, 20 - (px // 16 % 3) * 2))
    points.append((0, 0))
    d.polygon(points, fill=PAL["paper_shadow"], outline=PAL["outline"])
    d.rectangle((0, 0, W, 7), fill=PAL["paper_deep"])
    for y in (10, 14, 18):
        d.line((2, y, W - 2, y), fill=PAL["paper_edge_light"] if y == 10 else PAL["paper_deep"])
    d.rectangle((4, 20, W - 4, 25), fill=(19, 23, 29, 116))


def build_far() -> Image.Image:
    source = Image.open(C1_FAR).convert("RGBA").crop((0, 360, 640, 720))
    source = ImageEnhance.Color(source).enhance(0.55)
    source = ImageEnhance.Contrast(source).enhance(0.72)
    far = Image.new("RGBA", (W, H), (47, 45, 49, 255))
    source.putalpha(106)
    far.alpha_composite(source)
    d = ImageDraw.Draw(far)
    # Broad horizontal page backs establish that this is inside the book, not an empty cave.
    for band, top in enumerate((34, 92, 156, 220, 278)):
        color = (79 - band * 4, 72 - band * 3, 69 - band * 2, 224)
        d.polygon([(36, top), (604, top - 6), (612, top + 38), (28, top + 44)], fill=color)
        d.line((40, top + 4, 600, top - 2), fill=(132, 111, 89, 112), width=2)
        d.line((32, top + 40, 608, top + 34), fill=(27, 31, 38, 148), width=4)
    # Mirrored graphite and red-margin ghosting seen through the reverse side.
    for x in (118, 344, 516):
        d.arc((x - 42, 70, x + 42, 154), 195, 510, fill=(111, 105, 101, 92), width=2)
    d.line((92, 44, 92, 300), fill=(147, 70, 65, 42), width=3)
    d.line((548, 42, 548, 286), fill=(147, 70, 65, 34), width=2)
    for y in (68, 132, 196, 260):
        d.line((48, y, 592, y - 4), fill=(92, 130, 135, 30), width=1)
    # Light leaks show where the page stack opens toward adjacent rooms.
    d.polygon([(0, 220), (46, 232), (46, 302), (0, 312)], fill=(234, 163, 83, 42))
    d.polygon([(594, 114), (640, 102), (640, 214), (594, 200)], fill=(234, 163, 83, 38))
    return far


def draw_flap(canvas: Image.Image, active: bool, opacity: int = 255) -> None:
    points = FLAP["active_polygon"] if active else FLAP["initial_polygon"]
    d = ImageDraw.Draw(canvas)
    d.polygon(points, fill=(*PAL["paper_shadow"][:3], opacity), outline=(*PAL["outline"][:3], opacity))
    top_a, top_b = points[0], points[1]
    d.line((top_a, top_b), fill=(*PAL["paper_light"][:3], opacity), width=3)
    d.line((points[3], points[2]), fill=(*PAL["paper_deep"][:3], opacity), width=3)
    for step in (0.25, 0.5, 0.75):
        x = round(top_a[0] + (top_b[0] - top_a[0]) * step)
        y = round(top_a[1] + (top_b[1] - top_a[1]) * step)
        d.line((x, y + 2, x - 3, y + 10), fill=(*PAL["fiber"][:3], opacity), width=1)
    px, py = FLAP["pivot"]
    d.ellipse((px - 7, py - 7, px + 7, py + 7), fill=(*PAL["metal"][:3], opacity), outline=(*PAL["metal_dark"][:3], opacity), width=2)


def compose(active_flap: bool = False, include_player: bool = True) -> tuple[Image.Image, dict[str, Image.Image]]:
    far = build_far()
    mid = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    walls = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    shadows = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    terrain = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    mechanisms = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    decor = Image.new("RGBA", (W, H), (0, 0, 0, 0))

    dm = ImageDraw.Draw(mid)
    # Binding holes and far compressed fibers.
    for x, y, size in ((78, 58, 34), (278, 72, 24), (520, 52, 30)):
        dm.ellipse((x, y, x + size, y + size), fill=(28, 31, 37, 150), outline=(109, 94, 82, 180), width=4)
        dm.ellipse((x + 8, y + 8, x + size - 8, y + size - 8), outline=PAL["metal_dark"], width=2)
    for y in (46, 104, 168, 232, 292):
        dm.line((42, y, 596, y - 5), fill=(206, 178, 132, 40), width=2)
    # Reversed, incomplete equation marks; visual story only.
    for x, y in ((244, 76), (382, 92), (470, 114)):
        dm.line((x, y, x + 22, y), fill=(63, 63, 66, 116), width=2)
        dm.line((x + 8, y - 8, x + 8, y + 8), fill=(63, 63, 66, 116), width=2)

    draw_ceiling(walls)
    for index, wall in enumerate(BOUNDARY_WALLS[1:]):
        draw_vertical_wall(walls, wall["rect"], wall["side"], index)

    for rect in SOLIDS:
        add_cast_shadow(shadows, rect)
    for index, rect in enumerate(SOLIDS):
        paper_block(terrain, *rect, seed=index, torn_top=index == 3)
    for platform in ONE_WAY:
        one_way(terrain, *platform["rect"], platform["kind"])

    # The timed hinge and its readable pressure tab.
    draw_flap(mechanisms, active_flap)
    pressure = prop("sticky_note_platform").resize((40, 24), PIXEL)
    mechanisms.alpha_composite(pressure, (248, 232))
    md = ImageDraw.Draw(mechanisms)
    md.line((254, 235, 282, 235), fill=PAL["teal_dark"], width=2)
    md.polygon([(266, 229), (272, 235), (266, 241)], fill=PAL["teal_dark"])

    # A1 return seal and the memory behind it.
    for row in range(4):
        decor.alpha_composite(tile(f"erasable_scribble_{row}"), (176, 88 + row * 16))
    dd = ImageDraw.Draw(decor)
    dd.polygon([(100, 116), (112, 104), (125, 116), (112, 132)], fill=PAL["paper_light"], outline=PAL["paper_deep"])
    dd.line((214, 66, 250, 70), fill=(75, 73, 75, 124), width=2)
    dd.line((218, 75, 246, 78), fill=(75, 73, 75, 90), width=2)
    # Folded mouth silhouettes make both exits unmistakable.
    dd.polygon([(0, 224), (34, 230), (34, 302), (0, 304)], fill=(107, 69, 51, 174), outline=PAL["outline"])
    dd.polygon([(606, 128), (640, 120), (640, 208), (606, 202)], fill=(107, 69, 51, 174), outline=PAL["outline"])
    for y in range(238, 296, 8):
        dd.line((4, y, 28, y + 2), fill=PAL["paper_edge_light"])
    for y in range(140, 200, 8):
        dd.line((612, y, 636, y - 2), fill=PAL["paper_edge_light"])

    preview = Image.alpha_composite(far, mid)
    preview = Image.alpha_composite(preview, walls)
    preview = Image.alpha_composite(preview, shadows)
    preview = Image.alpha_composite(preview, terrain)
    preview = Image.alpha_composite(preview, mechanisms)
    preview = Image.alpha_composite(preview, decor)
    if include_player:
        preview.alpha_composite(yubai, (42, 250))
    return preview, {"far": far, "mid": mid, "walls": walls, "shadows": shadows, "terrain": terrain, "mechanisms": mechanisms, "decor": decor}


preview, layers = compose(active_flap=False)
preview.save(ROOM / "c1-c2-preview-v4.png")
for name, image in layers.items():
    image.save(ROOM / f"c1-c2-{name}-v4.png")

active_preview, _ = compose(active_flap=True)
active_preview.save(ROOM / "c1-c2-preview-flap-active-v4.png")

# Standalone, transparent mechanism pieces for direct Godot scene assembly.
flap_neutral_sheet = Image.new("RGBA", (W, H), (0, 0, 0, 0))
draw_flap(flap_neutral_sheet, active=False)
flap_neutral_sheet.crop((280, 200, 424, 284)).save(MECHANISMS / "page-back-flap-neutral-v1.png")
flap_active_sheet = Image.new("RGBA", (W, H), (0, 0, 0, 0))
draw_flap(flap_active_sheet, active=True)
flap_active_sheet.crop((280, 200, 424, 284)).save(MECHANISMS / "page-back-flap-active-v1.png")
pressure_asset = Image.new("RGBA", (48, 32), (0, 0, 0, 0))
pressure_asset.alpha_composite(prop("sticky_note_platform").resize((40, 24), PIXEL), (4, 4))
pd = ImageDraw.Draw(pressure_asset)
pd.line((10, 7, 38, 7), fill=PAL["teal_dark"], width=2)
pd.polygon([(22, 1), (28, 7), (22, 13)], fill=PAL["teal_dark"])
pressure_asset.save(MECHANISMS / "page-pressure-tab-v1.png")


MAIN_ROUTE = [[48, 272], [128, 272], [184, 248], [248, 240], [304, 252], [352, 232], [416, 202], [488, 160], [608, 160]]
RECOVERY_ROUTE = [[352, 304], [400, 272], [440, 240], [488, 160]]
A1_RETURN_ROUTE = [[520, 160], [432, 128], [336, 112], [256, 96], [160, 120], [112, 120]]


def route_overlay() -> Image.Image:
    image = preview.copy()
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    d.line(MAIN_ROUTE, fill=(244, 197, 82, 240), width=5, joint="curve")
    d.line(RECOVERY_ROUTE, fill=(195, 204, 207, 226), width=4, joint="curve")
    d.line(A1_RETURN_ROUTE, fill=(91, 176, 171, 230), width=4, joint="curve")
    for points, color in ((MAIN_ROUTE, (244, 197, 82, 255)), (RECOVERY_ROUTE, (195, 204, 207, 255)), (A1_RETURN_ROUTE, (91, 176, 171, 255))):
        for x, y in points:
            d.ellipse((x - 4, y - 4, x + 4, y + 4), fill=color, outline=PAL["outline"])
    draw_flap(overlay, active=True, opacity=128)
    return Image.alpha_composite(image, overlay)


overlay = route_overlay()
overlay.save(ROOM / "c1-c2-route-overlay-v4.png")

layout = {
    "room_id": "c1-c2",
    "room_name": "页脊背面",
    "native_size": [640, 360],
    "camera_view": [640, 360],
    "tile_size": 16,
    "assist_snap": 8,
    "expected_first_clear_minutes": [1, 3],
    "spawn": [56, 264],
    "exits": {"left": "c1-c1-silver-ring-well", "right": "c1-d1-broken-equals"},
    "solids": SOLIDS,
    "one_way_platforms": ONE_WAY,
    "boundary_walls": BOUNDARY_WALLS,
    "boundary_openings": BOUNDARY_OPENINGS,
    "mechanisms": [FLAP],
    "ability_gates": [A1_GATE],
    "collectibles": [COLLECTIBLE],
    "hazards": [],
    "routes": {"first_pass": MAIN_ROUTE, "failure_recovery": RECOVERY_ROUTE, "a1_return": A1_RETURN_ROUTE},
    "layers": [
        "c1-c2-far-v4.png",
        "c1-c2-mid-v4.png",
        "c1-c2-walls-v4.png",
        "c1-c2-shadows-v4.png",
        "c1-c2-terrain-v4.png",
        "c1-c2-mechanisms-v4.png",
        "c1-c2-decor-v4.png",
    ],
    "design_invariants": [
        "all non-traversable room edges have visible paper walls",
        "hinge failure lands on a safe floor and never resets the room",
        "first-pass route requires only base movement",
        "A1 gate is optional revisit content",
    ],
}
(ROOM / "c1-c2-layout-v4.json").write_text(json.dumps(layout, ensure_ascii=False, indent=2))


def build_flap_board() -> None:
    board = Image.new("RGBA", (1400, 500), (38, 35, 38, 255))
    d = ImageDraw.Draw(board)
    d.text((38, 22), "页背翻折板 · 两状态", fill=PAL["paper_light"], font=FONT_LARGE)
    d.text((38, 56), "踩住青色压页片后抬起右端；2.8 秒后缓慢复位。失败只会落到底部安全纸层。", fill=PAL["paper_shadow"], font=FONT_SMALL)
    board.alpha_composite(preview, (38, 98))
    board.alpha_composite(active_preview, (722, 98))
    d.rectangle((38, 98, 677, 457), outline=PAL["charcoal_light"], width=2)
    d.rectangle((722, 98, 1361, 457), outline=PAL["teal_light"], width=3)
    d.text((50, 466), "常态：右端下垂，主出口高度不足", fill=PAL["grid_soft"], font=FONT_SMALL)
    d.text((734, 466), "触发：形成上升斜面，进入右侧出口", fill=PAL["teal_light"], font=FONT_SMALL)
    board.save(OUT / "c1-c2-page-flap-states-board-v4.png")


def build_production_board() -> None:
    board = Image.new("RGBA", (1400, 860), (38, 35, 38, 255))
    d = ImageDraw.Draw(board)
    d.text((38, 22), "C1-C2 页脊背面 · 完整房间", fill=PAL["paper_light"], font=FONT_LARGE)
    d.text((38, 57), "单屏转换房｜主路 1–3 分钟｜基础移动通关｜A1 回访内容", fill=PAL["paper_shadow"], font=FONT_SMALL)
    board.alpha_composite(preview, (38, 92))
    board.alpha_composite(overlay, (722, 92))
    d.rectangle((38, 92, 677, 451), outline=PAL["charcoal_light"], width=2)
    d.rectangle((722, 92, 1361, 451), outline=PAL["charcoal_light"], width=2)
    d.text((38, 466), "无标记游戏画面", fill=PAL["paper_light"], font=FONT_MEDIUM)
    d.text((722, 466), "路线：金色主路｜银色失误回收｜青色 A1 回访", fill=PAL["paper_light"], font=FONT_MEDIUM)
    items = [
        ("空间规则", "顶部、底部和无出口侧边全部有厚纸墙；只有左右两个折口可跨房。"),
        ("短机关", "翻折板是局部计时，不消耗生命；落下后可从右侧短阶返回。"),
        ("环境叙事", "纸背显示反向石墨、透出的红页边线和被压扁的装订孔。"),
        ("回访钩子", "左上演算记忆被石墨封线挡住，章末获得留白波后即可取回。"),
    ]
    y = 520
    for title, body in items:
        d.rounded_rectangle((38, y, 1362, y + 66), radius=8, fill=(51, 48, 51, 255), outline=PAL["charcoal_light"], width=2)
        d.text((56, y + 12), title, fill=PAL["teal_light"], font=FONT_MEDIUM)
        d.text((170, y + 14), body, fill=PAL["paper_light"], font=FONT_SMALL)
        y += 76
    board.save(OUT / "c1-c2-production-board-v4.png")


def build_minimap() -> None:
    canvas = Image.new("RGBA", (1280, 460), (42, 38, 39, 255))
    d = ImageDraw.Draw(canvas)
    d.rounded_rectangle((18, 18, 1262, 442), radius=11, fill=(49, 44, 43, 255), outline=PAL["paper_edge_light"], width=2)
    d.text((42, 34), "夕照练习册 · 页脊背面接入", fill=PAL["paper_light"], font=FONT_LARGE)
    d.text((42, 67), "C1 纵向井底向右折入 C2，再进入 D 区主解谜", fill=PAL["paper_shadow"], font=FONT_SMALL)
    boxes = {
        "A1": (48, 150, 118, 202),
        "A2": (160, 140, 288, 212),
        "B1": (330, 124, 486, 224),
        "B2": (536, 98, 742, 254),
        "C1": (836, 92, 948, 330),
        "C2": (1004, 268, 1132, 330),
        "D1": (996, 116, 1198, 224),
    }
    labels = {"A1": "第一页", "A2": "页角门槛", "B1": "低格线", "B2": "折页跷板", "C1": "银环井", "C2": "页脊背面", "D1": "断开的等号"}
    connectors = [((118, 176), (160, 176)), ((288, 176), (330, 176)), ((486, 176), (536, 176)), ((742, 176), (836, 176)), ((892, 330), (1004, 299)), ((1132, 268), (1100, 224))]
    for start, end in connectors:
        d.line((start, end), fill=PAL["paper_edge_light"], width=5)
    for key, box in boxes.items():
        active = key == "C2"
        fill = PAL["teal"] if active else PAL["wood_light"] if key not in ("C1", "D1") else PAL["charcoal_light"]
        d.rounded_rectangle(box, radius=7, fill=fill, outline=PAL["paper_light"] if active else PAL["paper_edge_light"], width=4 if active else 2)
        if active:
            d.rounded_rectangle((box[0] - 7, box[1] - 7, box[2] + 7, box[3] + 7), radius=10, outline=PAL["grid_soft"], width=2)
        d.text((box[0] + 9, box[1] + 7), key, fill=PAL["paper_light"], font=FONT_SMALL)
        d.text((box[0] + 9, box[1] + 31), labels[key], fill=PAL["paper_light"], font=FONT_SMALL)
    d.text((42, 396), "双框：当前房间　细连接：跨房开口　D1 只显示入口轮廓，进入后才补全内部地图", fill=PAL["grid_soft"], font=FONT_SMALL)
    canvas.save(OUT / "chapter1-minimap-page-spine-back-v4.png")


build_flap_board()
build_production_board()
build_minimap()

manifest = {
    "package_id": "chapter1-map-production-v4-page-spine-back",
    "room": "c1-c2-page-spine-back",
    "engine_target": "Godot 4.7.1 Stable",
    "native_resolution": [640, 360],
    "folders": {
        "rooms/c1-c2": "complete room previews, layers, route overlay and layout data",
        "mechanisms": "transparent reusable hinged-flap and pressure-tab sprites",
        "source": "image-generation prompt and attempt record",
    },
    "primary_files": [
        "README.md",
        "rooms/c1-c2/c1-c2-preview-v4.png",
        "rooms/c1-c2/c1-c2-preview-flap-active-v4.png",
        "rooms/c1-c2/c1-c2-route-overlay-v4.png",
        "rooms/c1-c2/c1-c2-layout-v4.json",
        "c1-c2-page-flap-states-board-v4.png",
        "c1-c2-production-board-v4.png",
        "chapter1-minimap-page-spine-back-v4.png",
        "mechanisms/page-back-flap-neutral-v1.png",
        "mechanisms/page-back-flap-active-v1.png",
        "mechanisms/page-pressure-tab-v1.png",
        "source/imagegen-background-attempt-v4.md",
        "build_page_spine_back_v4.py",
    ],
}
(OUT / "package-manifest-v4.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2))

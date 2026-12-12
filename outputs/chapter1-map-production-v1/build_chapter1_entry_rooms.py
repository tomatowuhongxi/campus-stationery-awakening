#!/usr/bin/env python3
"""Build the first three production rooms for Chapter 1: Sunset Exercise Book."""

from __future__ import annotations

import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFont, ImageOps


ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "outputs" / "chapter1-map-production-v1"
SOURCE = OUT / "source"
BACKGROUNDS = OUT / "backgrounds"
MODULES = OUT / "modules"
ROOMS = OUT / "rooms"

TILESET_PATH = ROOT / "outputs" / "map-assets-v2" / "paper-terrain-tileset-16-v1.png"
TILESET_JSON = ROOT / "outputs" / "map-assets-v2" / "paper-terrain-tileset-16-v1.json"
PROPS_PATH = ROOT / "outputs" / "map-assets-v2" / "paper-platform-props-v1.png"
PROPS_JSON = ROOT / "outputs" / "map-assets-v2" / "paper-platform-props-v1.json"
PALETTE_PATH = ROOT / "outputs" / "map-assets-v2" / "palette-v1.json"
YUBAI_PATH = ROOT / "work" / "assets" / "stationery-assets-categorized-v1" / "01_主角_余白" / "yubai-pixel-v2-64.png"

BG_SOURCE = SOURCE / "chapter1-sunset-classroom-imagegen-source-v1.png"
MODULE_SOURCE = SOURCE / "chapter1-environment-modules-transparent-v1.png"

TILE = 16
RESAMPLE_PIXEL = Image.Resampling.NEAREST
FONT_PATH = "/System/Library/Fonts/STHeiti Light.ttc"
FONT_SMALL = ImageFont.truetype(FONT_PATH, 14)
FONT_MEDIUM = ImageFont.truetype(FONT_PATH, 18)
FONT_LARGE = ImageFont.truetype(FONT_PATH, 24)


for path in (BACKGROUNDS, MODULES, ROOMS):
    path.mkdir(parents=True, exist_ok=True)


def rgba(hex_value: str) -> tuple[int, int, int, int]:
    value = hex_value.lstrip("#")
    if len(value) == 6:
        value += "ff"
    return tuple(int(value[i : i + 2], 16) for i in range(0, 8, 2))


palette_raw = json.loads(PALETTE_PATH.read_text())
PAL = {key: rgba(value) for key, value in palette_raw.items()}

tileset = Image.open(TILESET_PATH).convert("RGBA")
tile_manifest = json.loads(TILESET_JSON.read_text())["tiles"]
props_atlas = Image.open(PROPS_PATH).convert("RGBA")
prop_manifest = json.loads(PROPS_JSON.read_text())["props"]
yubai = Image.open(YUBAI_PATH).convert("RGBA")


def tile(name: str) -> Image.Image:
    x, y = tile_manifest[name]["pixel"]
    return tileset.crop((x, y, x + TILE, y + TILE))


def prop(name: str) -> Image.Image:
    x, y, w, h = prop_manifest[name]["rect"]
    return props_atlas.crop((x, y, x + w, y + h))


MODULE_NAMES = [
    "window_mullion",
    "window_sill",
    "spiral_ring_large",
    "binding_ring_distant",
    "page_stack_thick",
    "torn_page_wall",
    "folded_corner_door",
    "red_margin_strip",
    "paper_lamp",
    "torn_page_alcove",
    "pencil_equations",
    "compass_circle_traces",
    "eraser_crumbs",
    "teal_page_tab",
    "desk_edge_shadow",
    "curled_scrap_pile",
]

# The generated sheet follows a 4×4 visual arrangement, but the individual
# silhouettes are intentionally wider than equal mathematical cells. Explicit
# source rectangles prevent a ruler edge or margin strip from bleeding into a
# neighboring exported module.
MODULE_RECTS = [
    (50, 20, 220, 350),
    (245, 190, 625, 350),
    (620, 35, 980, 350),
    (980, 90, 1235, 350),
    (20, 370, 355, 650),
    (365, 335, 645, 665),
    (645, 360, 925, 665),
    (920, 490, 1238, 605),
    (20, 660, 350, 940),
    (360, 660, 635, 940),
    (625, 650, 925, 940),
    (920, 640, 1238, 955),
    (20, 935, 360, 1238),
    (360, 935, 580, 1238),
    (575, 935, 880, 1238),
    (880, 935, 1238, 1238),
]


def split_modules() -> dict[str, Image.Image]:
    sheet = Image.open(MODULE_SOURCE).convert("RGBA")
    result: dict[str, Image.Image] = {}
    crop_manifest: dict[str, dict] = {}
    for index, name in enumerate(MODULE_NAMES):
        x0, y0, x1, y1 = MODULE_RECTS[index]
        cell = sheet.crop((x0, y0, x1, y1))
        bbox = cell.getchannel("A").getbbox()
        if bbox:
            left = max(0, bbox[0] - 3)
            top = max(0, bbox[1] - 3)
            right = min(cell.width, bbox[2] + 3)
            bottom = min(cell.height, bbox[3] + 3)
            trimmed = cell.crop((left, top, right, bottom))
        else:
            trimmed = Image.new("RGBA", (1, 1), (0, 0, 0, 0))
        output_path = MODULES / f"{index + 1:02d}-{name}-v1.png"
        trimmed.save(output_path)
        result[name] = trimmed
        crop_manifest[name] = {
            "source_cell": [x0, y0, x1 - x0, y1 - y0],
            "trimmed_size": list(trimmed.size),
            "file": output_path.name,
        }
    (MODULES / "chapter1-environment-modules-v1.json").write_text(
        json.dumps(crop_manifest, ensure_ascii=False, indent=2)
    )
    return result


modules = split_modules()


def build_module_preview() -> None:
    size = 1024
    cell = 256
    board = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    bd = ImageDraw.Draw(board)
    checker_a = (221, 218, 209, 255)
    checker_b = (238, 235, 226, 255)
    for y in range(0, size, 32):
        for x in range(0, size, 32):
            bd.rectangle((x, y, x + 31, y + 31), fill=checker_a if (x // 32 + y // 32) % 2 else checker_b)
    for index, name in enumerate(MODULE_NAMES):
        col = index % 4
        row = index // 4
        item = ImageOps.contain(modules[name], (210, 186), RESAMPLE_PIXEL)
        px = col * cell + (cell - item.width) // 2
        py = row * cell + 18 + (186 - item.height) // 2
        board.alpha_composite(item, (px, py))
        label = f"{index + 1:02d}  {name}"
        bd.rounded_rectangle((col * cell + 10, row * cell + 220, col * cell + 246, row * cell + 248), radius=5, fill=(48, 42, 42, 214))
        bd.text((col * cell + 18, row * cell + 225), label, fill=PAL["paper_light"], font=FONT_SMALL)
    board.save(OUT / "chapter1-environment-modules-preview-v1.png")


build_module_preview()


def fit_pixel(image: Image.Image, width: int, height: int) -> Image.Image:
    return ImageOps.contain(image, (width, height), RESAMPLE_PIXEL)


def paste_center_bottom(canvas: Image.Image, image: Image.Image, x: int, baseline: int) -> None:
    canvas.alpha_composite(image, (x - image.width // 2, baseline - image.height))


def build_far_panorama() -> Image.Image:
    source = Image.open(BG_SOURCE).convert("RGB")
    reduced = source.resize((836, 470), RESAMPLE_PIXEL)
    base = reduced.crop((0, 55, 836, 415)).convert("RGBA")
    base = ImageEnhance.Color(base).enhance(0.88)
    base = ImageEnhance.Contrast(base).enhance(0.90)
    panorama = Image.new("RGBA", (2880, 360), PAL["wood_dark"])
    cursor = 0
    flip = False
    while cursor < panorama.width:
        segment = ImageOps.mirror(base) if flip else base
        take = min(segment.width, panorama.width - cursor)
        panorama.alpha_composite(segment.crop((0, 0, take, 360)), (cursor, 0))
        cursor += take
        flip = not flip
    # Darken the physical desk band without reducing sunset clarity.
    shade = Image.new("RGBA", panorama.size, (0, 0, 0, 0))
    sd = ImageDraw.Draw(shade)
    sd.rectangle((0, 264, panorama.width, 359), fill=(48, 36, 37, 44))
    panorama = Image.alpha_composite(panorama, shade)
    panorama.save(BACKGROUNDS / "chapter1-sunset-classroom-far-2880x360-v1.png")
    return panorama


far_panorama = build_far_panorama()


def paper_block(canvas: Image.Image, x: int, y: int, width: int, height: int, seed: int = 0) -> None:
    """Tile a solid paper block aligned to the 16px gameplay grid."""
    assert x % TILE == y % TILE == width % TILE == 0
    assert height % 8 == 0
    cols = width // TILE
    # A 360px-tall viewport ends on the 8px assist grid. The final tile is
    # intentionally clipped by the canvas when a floor reaches the bottom.
    rows = (height + TILE - 1) // TILE
    for row in range(rows):
        for col in range(cols):
            if row == 0:
                name = f"paper_top_{(col + seed) % 4}"
            else:
                name = f"paper_fill_{(col + row + seed) % 4}"
            canvas.alpha_composite(tile(name), (x + col * TILE, y + row * TILE))
    # Strong vertical edges make landable silhouettes readable.
    for row in range(rows):
        canvas.alpha_composite(tile("paper_left"), (x, y + row * TILE))
        canvas.alpha_composite(tile("paper_right"), (x + width - TILE, y + row * TILE))


def one_way(canvas: Image.Image, x: int, y: int, width: int, height: int = 16, kind: str = "paper") -> None:
    assert x % 8 == y % 8 == width % 16 == 0
    if kind == "sticky":
        source = prop("sticky_note_platform")
        scaled = source.resize((width, height), RESAMPLE_PIXEL)
        canvas.alpha_composite(scaled, (x, y))
        return
    segments = width // 16
    for col in range(segments):
        if col == 0:
            name = "one_way_left_0"
        elif col == segments - 1:
            name = "one_way_right_3"
        else:
            name = "one_way_mid_1" if col % 2 else "one_way_mid_2"
        canvas.alpha_composite(tile(name), (x + col * 16, y))


def module_scaled(name: str, width: int | None = None, height: int | None = None) -> Image.Image:
    source = modules[name]
    if width is None and height is None:
        return source.copy()
    if width is None:
        width = max(1, round(source.width * height / source.height))
    if height is None:
        height = max(1, round(source.height * width / source.width))
    return source.resize((width, height), RESAMPLE_PIXEL)


def ring_midground(canvas: Image.Image, x: int, baseline: int, width: int, distant: bool = False) -> None:
    key = "binding_ring_distant" if distant else "spiral_ring_large"
    ring = module_scaled(key, width=width)
    if distant:
        ring.putalpha(ring.getchannel("A").point(lambda a: int(a * 0.55)))
    paste_center_bottom(canvas, ring, x, baseline)


def draw_hazard_cluster(canvas: Image.Image, x: int, y: int, count: int = 3) -> None:
    d = ImageDraw.Draw(canvas)
    for i in range(count):
        px = x + i * 24
        d.polygon(
            [(px, y + 24), (px + 12, y), (px + 24, y + 24)],
            fill=PAL["paper_light"],
            outline=PAL["outline"],
        )
        d.polygon(
            [(px + 6, y + 24), (px + 12, y + 10), (px + 18, y + 24)],
            fill=PAL["wood"],
        )
        d.rectangle((px + 1, y + 22, px + 22, y + 25), fill=PAL["paper_edge_light"])


def paper_shadow(canvas: Image.Image, rect: tuple[int, int, int, int]) -> None:
    x, y, w, h = rect
    d = ImageDraw.Draw(canvas)
    d.rectangle((x + 8, y + 10, x + w + 8, y + h + 12), fill=(47, 40, 43, 92))


ROOM_SPECS = {
    "c1-a1": {
        "name": "翻开的第一页",
        "size": [640, 360],
        "panorama_x": 0,
        "spawn": [80, 252],
        "solids": [[0, 288, 640, 72], [144, 240, 176, 48]],
        "one_way": [[352, 224, 96, 16]],
        "hazards": [],
        "exits": {"left": "第三排", "right": "c1-a2"},
        "main_route": [[64, 272], [192, 224], [400, 208], [528, 248], [624, 272]],
        "optional_route": [],
        "recovery_route": [],
    },
    "c1-a2": {
        "name": "页角门槛",
        "size": [960, 360],
        "panorama_x": 640,
        "spawn": [48, 252],
        "solids": [[0, 288, 176, 72], [160, 336, 192, 24], [336, 272, 160, 88], [496, 336, 128, 24], [624, 256, 336, 104]],
        "one_way": [[208, 256, 96, 16], [512, 224, 80, 32]],
        "hazards": [],
        "exits": {"left": "c1-a1", "right": "c1-b1"},
        "main_route": [[32, 272], [128, 272], [256, 240], [416, 256], [552, 208], [688, 240], [928, 240]],
        "optional_route": [[416, 256], [552, 208], [704, 176]],
        "recovery_route": [[176, 328], [256, 328], [336, 304]],
    },
    "c1-b1": {
        "name": "低格线",
        "size": [1280, 360],
        "panorama_x": 1600,
        "spawn": [48, 220],
        "solids": [
            [0, 256, 240, 104],
            [272, 240, 176, 120],
            [480, 272, 192, 88],
            [720, 224, 208, 136],
            [976, 256, 304, 104],
            [0, 336, 1280, 24],
        ],
        "one_way": [[320, 160, 80, 32], [432, 144, 80, 32], [544, 128, 112, 32]],
        "hazards": [[568, 312, 72, 24]],
        "exits": {"left": "c1-a2", "right": "c1-b2"},
        "main_route": [[32, 240], [208, 240], [352, 224], [576, 256], [816, 208], [1088, 240], [1248, 240]],
        "optional_route": [[208, 240], [360, 144], [472, 128], [600, 112], [760, 128], [864, 176]],
        "recovery_route": [[240, 328], [480, 328], [536, 328], [672, 328], [720, 304]],
    },
}


def build_room(room_id: str, spec: dict) -> tuple[Image.Image, Image.Image]:
    width, height = spec["size"]
    room_dir = ROOMS / room_id
    room_dir.mkdir(parents=True, exist_ok=True)

    far = far_panorama.crop((spec["panorama_x"], 0, spec["panorama_x"] + width, height))
    far.save(room_dir / f"{room_id}-bg-far-v1.png")

    mid = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    terrain = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    decor = Image.new("RGBA", (width, height), (0, 0, 0, 0))

    if room_id == "c1-a1":
        ring_midground(mid, 198, 248, 146)
        ring_midground(mid, 472, 248, 96, distant=True)
        page_stack = module_scaled("page_stack_thick", width=176)
        mid.alpha_composite(page_stack, (432, 206))
        door = module_scaled("folded_corner_door", width=106)
        mid.alpha_composite(door, (-18, 182))
        lamp = module_scaled("paper_lamp", width=64)
        mid.alpha_composite(lamp, (276, 184))
        for rect in spec["solids"]:
            paper_shadow(mid, tuple(rect))
        for index, rect in enumerate(spec["solids"]):
            paper_block(terrain, *rect, seed=index)
        one_way(terrain, *spec["one_way"][0])
        ramp = prop("curled_page_ramp").resize((96, 64), RESAMPLE_PIXEL)
        terrain.alpha_composite(ramp, (480, 224))
        circle = module_scaled("compass_circle_traces", width=128)
        circle.putalpha(circle.getchannel("A").point(lambda a: int(a * 0.34)))
        decor.alpha_composite(circle, (334, 110))
        crumbs = module_scaled("eraser_crumbs", width=96)
        decor.alpha_composite(crumbs, (40, 302))

    elif room_id == "c1-a2":
        ring_midground(mid, 118, 248, 104, distant=True)
        ring_midground(mid, 720, 238, 156)
        torn_wall = module_scaled("torn_page_wall", height=176)
        mid.alpha_composite(torn_wall, (780, 90))
        door = module_scaled("folded_corner_door", width=124)
        mid.alpha_composite(door, (844, 166))
        for rect in spec["solids"]:
            paper_shadow(mid, tuple(rect))
        for index, rect in enumerate(spec["solids"]):
            paper_block(terrain, *rect, seed=index + 1)
        one_way(terrain, *spec["one_way"][0])
        one_way(terrain, *spec["one_way"][1], kind="sticky")
        red = module_scaled("red_margin_strip", width=192)
        red = red.rotate(90, expand=True, resample=RESAMPLE_PIXEL)
        decor.alpha_composite(red, (728, 88))
        equations = module_scaled("pencil_equations", width=154)
        equations.putalpha(equations.getchannel("A").point(lambda a: int(a * 0.36)))
        decor.alpha_composite(equations, (362, 88))
        tab = module_scaled("teal_page_tab", height=62)
        decor.alpha_composite(tab, (655, 184))

    else:
        ring_midground(mid, 184, 244, 132, distant=True)
        ring_midground(mid, 660, 214, 190)
        ring_midground(mid, 1054, 238, 126, distant=True)
        stack = module_scaled("page_stack_thick", width=176)
        mid.alpha_composite(stack, (1032, 168))
        alcove = module_scaled("torn_page_alcove", width=132)
        mid.alpha_composite(alcove, (804, 84))
        for rect in spec["solids"]:
            paper_shadow(mid, tuple(rect))
        for index, rect in enumerate(spec["solids"]):
            paper_block(terrain, *rect, seed=index + 2)
        one_way(terrain, *spec["one_way"][0], kind="sticky")
        one_way(terrain, *spec["one_way"][1], kind="sticky")
        ruler = prop("ruler_ledge").resize((112, 32), RESAMPLE_PIXEL)
        terrain.alpha_composite(ruler, (544, 128))
        draw_hazard_cluster(terrain, 568, 312, 3)
        circle = module_scaled("compass_circle_traces", width=184)
        circle.putalpha(circle.getchannel("A").point(lambda a: int(a * 0.28)))
        decor.alpha_composite(circle, (690, 30))
        equations = module_scaled("pencil_equations", width=138)
        equations.putalpha(equations.getchannel("A").point(lambda a: int(a * 0.30)))
        decor.alpha_composite(equations, (1028, 84))
        tab = module_scaled("teal_page_tab", height=62)
        decor.alpha_composite(tab, (758, 166))
        scraps = module_scaled("curled_scrap_pile", width=150)
        scraps.putalpha(scraps.getchannel("A").point(lambda a: int(a * 0.72)))
        decor.alpha_composite(scraps, (1116, 284))

    mid.save(room_dir / f"{room_id}-bg-mid-v1.png")
    terrain.save(room_dir / f"{room_id}-terrain-v1.png")
    decor.save(room_dir / f"{room_id}-decor-fg-v1.png")

    preview = Image.alpha_composite(far.convert("RGBA"), mid)
    preview = Image.alpha_composite(preview, terrain)
    preview = Image.alpha_composite(preview, decor)

    # A single scale reference appears only in previews, never in engine layers.
    actor = yubai.copy()
    actor_x, actor_y = spec["spawn"]
    preview.alpha_composite(actor, (actor_x - 16, actor_y - 38))
    preview.save(room_dir / f"{room_id}-preview-v1.png")

    overlay = preview.copy()
    route_layer = Image.new("RGBA", overlay.size, (0, 0, 0, 0))
    rd = ImageDraw.Draw(route_layer)

    def route(points: list[list[int]], color: tuple[int, int, int, int], width_px: int) -> None:
        if len(points) < 2:
            return
        rd.line([tuple(point) for point in points], fill=color, width=width_px, joint="curve")
        for px, py in points:
            rd.ellipse((px - 4, py - 4, px + 4, py + 4), fill=color, outline=PAL["outline"])

    route(spec["main_route"], (244, 197, 82, 226), 4)
    route(spec["optional_route"], (107, 166, 163, 226), 3)
    route(spec["recovery_route"], (187, 193, 190, 210), 3)
    rd.rounded_rectangle((12, 12, 176, 46), radius=5, fill=(48, 42, 42, 214), outline=PAL["paper_edge_light"])
    rd.text((22, 18), f"{room_id.upper()}  {spec['name']}", fill=PAL["paper_light"], font=FONT_SMALL)
    overlay = Image.alpha_composite(overlay, route_layer)
    overlay.save(room_dir / f"{room_id}-route-overlay-v1.png")

    metadata = {
        "room_id": room_id,
        "room_name": spec["name"],
        "native_size": spec["size"],
        "tile_size": 16,
        "assist_snap": 8,
        "spawn": spec["spawn"],
        "solids": spec["solids"],
        "one_way_platforms": spec["one_way"],
        "hazards": spec["hazards"],
        "exits": spec["exits"],
        "route_legend": {
            "main": "honey-gold",
            "optional_challenge": "muted-teal",
            "failure_recovery": "silver-gray",
        },
        "layers": [
            f"{room_id}-bg-far-v1.png",
            f"{room_id}-bg-mid-v1.png",
            f"{room_id}-terrain-v1.png",
            f"{room_id}-decor-fg-v1.png",
        ],
        "preview_only_actor": True,
    }
    (room_dir / f"{room_id}-layout-v1.json").write_text(
        json.dumps(metadata, ensure_ascii=False, indent=2)
    )
    return preview, overlay


previews: list[Image.Image] = []
overlays: list[Image.Image] = []
for current_room, current_spec in ROOM_SPECS.items():
    preview_img, overlay_img = build_room(current_room, current_spec)
    previews.append(preview_img)
    overlays.append(overlay_img)


def join_horizontal(images: list[Image.Image]) -> Image.Image:
    result = Image.new("RGBA", (sum(image.width for image in images), max(image.height for image in images)), PAL["outline"])
    x = 0
    for image in images:
        result.alpha_composite(image, (x, 0))
        x += image.width
    return result


continuous = join_horizontal(previews)
continuous.save(OUT / "chapter1-entry-continuous-map-v1.png")
continuous_overlay = join_horizontal(overlays)
continuous_overlay.save(OUT / "chapter1-entry-continuous-routes-v1.png")


# A 1600px-wide review board retains complete-room proportions while remaining easy to inspect.
thumbs = []
for room_id, image in zip(ROOM_SPECS, previews):
    target_width = 1480
    target_height = round(image.height * target_width / image.width)
    thumb = image.resize((target_width, target_height), RESAMPLE_PIXEL)
    panel = Image.new("RGBA", (1600, target_height + 90), (47, 40, 40, 255))
    panel.alpha_composite(thumb, (60, 60))
    d = ImageDraw.Draw(panel)
    spec = ROOM_SPECS[room_id]
    d.text((60, 20), f"{room_id.upper()}  {spec['name']}  |  {spec['size'][0]}×{spec['size'][1]}", fill=PAL["paper_light"], font=FONT_MEDIUM)
    thumbs.append(panel)

board = Image.new("RGBA", (1600, sum(panel.height for panel in thumbs) + 64), (38, 33, 34, 255))
cursor_y = 32
for panel in thumbs:
    board.alpha_composite(panel, (0, cursor_y))
    cursor_y += panel.height
board.save(OUT / "chapter1-entry-production-board-v1.png")


def build_entry_minimap() -> None:
    canvas = Image.new("RGBA", (960, 260), (43, 39, 39, 255))
    d = ImageDraw.Draw(canvas)
    d.rounded_rectangle((18, 18, 942, 242), radius=10, fill=(49, 44, 43, 255), outline=PAL["paper_edge_light"], width=2)
    d.text((42, 34), "夕照练习册 · 入口段", fill=PAL["paper_light"], font=FONT_LARGE)
    d.text((42, 66), "第三排 → 翻开的第一页 → 页角门槛 → 低格线", fill=PAL["paper_shadow"], font=FONT_SMALL)

    room_boxes = {
        "c1-a1": (76, 126, 176, 188),
        "c1-a2": (286, 114, 482, 194),
        "c1-b1": (596, 96, 866, 204),
    }
    connectors = [((176, 157), (286, 154)), ((482, 154), (596, 150))]
    for start, end in connectors:
        d.line((start, end), fill=PAL["paper_edge_light"], width=5)

    for room_id, box in room_boxes.items():
        current = room_id == "c1-b1"
        fill = PAL["wood_light"] if not current else PAL["teal"]
        outline = PAL["paper_light"] if current else PAL["paper_edge_light"]
        d.rounded_rectangle(box, radius=7, fill=fill, outline=outline, width=4 if current else 2)
        if current:
            d.rounded_rectangle((box[0] - 7, box[1] - 7, box[2] + 7, box[3] + 7), radius=10, outline=PAL["grid_soft"], width=2)
        spec = ROOM_SPECS[room_id]
        d.text((box[0] + 12, box[1] + 10), room_id.upper(), fill=PAL["paper_light"], font=FONT_SMALL)
        d.text((box[0] + 12, box[1] + 36), spec["name"], fill=PAL["paper_light"], font=FONT_MEDIUM)

    # Upper-route notch in B1 and a spawn/continuation marker.
    d.rectangle((668, 80, 754, 98), fill=PAL["teal_light"], outline=PAL["paper_light"], width=2)
    d.ellipse((92, 145, 108, 161), fill=PAL["sticky"], outline=PAL["outline"], width=2)
    d.polygon([(874, 150), (892, 140), (892, 160)], fill=PAL["paper_edge_light"], outline=PAL["outline"])
    d.text((742, 222), "双框：当前房间", fill=PAL["grid_soft"], font=FONT_SMALL)
    canvas.save(OUT / "chapter1-entry-minimap-v1.png")


build_entry_minimap()


summary = {
    "chapter": "第一章·夕照练习册",
    "production_slice": "入口段 C1-A1 → C1-A2 → C1-B1",
    "total_native_span": [continuous.width, continuous.height],
    "rooms": [
        {
            "id": room_id,
            "name": spec["name"],
            "size": spec["size"],
            "directory": f"rooms/{room_id}",
        }
        for room_id, spec in ROOM_SPECS.items()
    ],
    "route_colors": {
        "main": "#f4c552",
        "optional": "#6ba6a3",
        "recovery": "#bbc1be",
    },
    "background_source": "built-in Imagegen; Chapter 1 sunset classroom far layer",
    "environment_modules": len(MODULE_NAMES),
}
(OUT / "chapter1-entry-production-v1.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2))

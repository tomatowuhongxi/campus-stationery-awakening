#!/usr/bin/env python3
"""Build the complete Chapter 1 map production package."""

from __future__ import annotations

import json
import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFont, ImageOps


ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "outputs" / "chapter1-complete-production-v5"
ROOMS = OUT / "rooms"
OVERVIEW = OUT / "overview"
MECHANISMS = OUT / "mechanisms"
SOURCE = OUT / "source"
for directory in (ROOMS, OVERVIEW, MECHANISMS, SOURCE):
    directory.mkdir(parents=True, exist_ok=True)

TILESET_PATH = ROOT / "outputs" / "map-assets-v2" / "paper-terrain-tileset-16-v1.png"
TILESET_JSON = ROOT / "outputs" / "map-assets-v2" / "paper-terrain-tileset-16-v1.json"
PROPS_PATH = ROOT / "outputs" / "map-assets-v2" / "paper-platform-props-v1.png"
PROPS_JSON = ROOT / "outputs" / "map-assets-v2" / "paper-platform-props-v1.json"
PALETTE_PATH = ROOT / "outputs" / "map-assets-v2" / "palette-v1.json"
FAR_PATH = ROOT / "outputs" / "chapter1-map-production-v1" / "backgrounds" / "chapter1-sunset-classroom-far-2880x360-v1.png"
YUBAI_PATH = ROOT / "work" / "assets" / "stationery-assets-categorized-v1" / "01_主角_余白" / "yubai-pixel-v2-64.png"
ARC_PATH = ROOT / "work" / "assets" / "stationery-assets-categorized-v1" / "02_Boss_弧" / "boss-arc-steel-v3-transparent.png"

PIXEL = Image.Resampling.NEAREST
FONT_PATH = "/System/Library/Fonts/STHeiti Light.ttc"
FONT_SMALL = ImageFont.truetype(FONT_PATH, 14)
FONT_MEDIUM = ImageFont.truetype(FONT_PATH, 18)
FONT_LARGE = ImageFont.truetype(FONT_PATH, 26)
FONT_TITLE = ImageFont.truetype(FONT_PATH, 34)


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
arc_sprite = Image.open(ARC_PATH).convert("RGBA")
far_source = Image.open(FAR_PATH).convert("RGBA")


def tile(name: str) -> Image.Image:
    x, y = tile_data[name]["pixel"]
    return tileset.crop((x, y, x + 16, y + 16))


def prop(name: str) -> Image.Image:
    x, y, width, height = prop_data[name]["rect"]
    return props.crop((x, y, x + width, y + height))


def room_dir(room_id: str) -> Path:
    directory = ROOMS / room_id
    (directory / "layers").mkdir(parents=True, exist_ok=True)
    return directory


def add_cast_shadow(canvas: Image.Image, rect: list[int], room_size: tuple[int, int], strength: int = 112) -> None:
    room_w, room_h = room_size
    x, y, width, height = rect
    d = ImageDraw.Draw(canvas)
    right = min(room_w - 1, x + width + 10)
    bottom = min(room_h - 1, y + height + 12)
    d.polygon(
        [(x + 7, y + 9), (right - 5, y + 9), (right, y + 14), (right, bottom), (x + 12, bottom), (x + 7, bottom - 5)],
        fill=(22, 26, 32, strength),
    )
    d.rectangle((x + 3, min(room_h - 1, y + height + 1), min(room_w - 1, x + width + 3), min(room_h - 1, y + height + 5)), fill=(22, 25, 30, 142))


def paper_block(canvas: Image.Image, rect: list[int], seed: int = 0, torn_top: bool = False) -> None:
    x, y, width, height = rect
    rows = (height + 15) // 16
    cols = (width + 15) // 16
    for row in range(rows):
        for col in range(cols):
            px, py = x + col * 16, y + row * 16
            if px >= x + width or py >= y + height:
                continue
            if row == 0:
                name = f"torn_top_{(col + seed) % 4}" if torn_top else f"paper_top_{(col + seed) % 4}"
            else:
                name = f"paper_fill_{(col + row + seed) % 4}"
            canvas.alpha_composite(tile(name), (px, py))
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


def one_way(canvas: Image.Image, item: dict) -> None:
    x, y, width, height = item["rect"]
    kind = item.get("kind", "paper")
    d = ImageDraw.Draw(canvas)
    d.polygon([(x + 5, y + 5), (x + width + 5, y + 5), (x + width + 9, y + 13), (x + 9, y + 13)], fill=(22, 25, 30, 112))
    if kind == "ring":
        foothold = prop("paperclip_foothold").resize((width, max(40, height + 24)), PIXEL)
        canvas.alpha_composite(foothold, (x, y - foothold.height + height))
        d.line((x + 12, y + 2, x + width - 10, y + 2), fill=PAL["metal_dark"], width=3)
        return
    if kind == "sticky":
        canvas.alpha_composite(prop("sticky_note_platform").resize((width, height), PIXEL), (x, y))
        d.polygon([(x + 2, y + height - 7), (x + width - 14, y + height - 7), (x + width - 2, y + height - 1), (x + 2, y + height - 1)], fill=PAL["paper_shadow"])
        return
    if kind == "ruler":
        canvas.alpha_composite(prop("ruler_ledge").resize((width, height), PIXEL), (x, y))
        d.rectangle((x + 2, y + height - 7, x + width - 3, y + height - 2), fill=PAL["wood_dark"])
        d.line((x + 2, y + height - 7, x + width - 3, y + height - 7), fill=PAL["wood_light"])
        return
    for col in range((width + 15) // 16):
        px = x + col * 16
        if px >= x + width:
            continue
        name = "one_way_left_0" if col == 0 else "one_way_right_3" if col == (width + 15) // 16 - 1 else "one_way_mid_1" if col % 2 else "one_way_mid_2"
        canvas.alpha_composite(tile(name), (px, y))
    d.rectangle((x + 2, y + 6, x + width - 3, y + min(12, height - 2)), fill=PAL["paper_shadow"])
    d.line((x + 3, y + 9, x + width - 5, y + 9), fill=PAL["paper_deep"])
    d.line((x + 2, y + min(13, height - 1), x + width - 3, y + min(13, height - 1)), fill=PAL["outline_soft"], width=2)
    d.line((x + 2, y + 1, x + width - 4, y + 1), fill=PAL["paper_light"], width=2)


def draw_ceiling(canvas: Image.Image, room_w: int) -> None:
    d = ImageDraw.Draw(canvas)
    points = [(0, 0), (room_w, 0), (room_w, 18)]
    for px in range(room_w, -1, -16):
        points.append((px, 20 - (px // 16 % 3) * 2))
    points.append((0, 0))
    d.polygon(points, fill=PAL["paper_shadow"], outline=PAL["outline"])
    d.rectangle((0, 0, room_w, 7), fill=PAL["paper_deep"])
    for y in (10, 14, 18):
        d.line((2, y, room_w - 2, y), fill=PAL["paper_edge_light"] if y == 10 else PAL["paper_deep"])
    d.rectangle((4, 20, room_w - 4, 25), fill=(19, 23, 29, 116))


def draw_vertical_wall(canvas: Image.Image, rect: list[int], side: str, seed: int) -> None:
    x, y, width, height = rect
    if height <= 0:
        return
    local = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    d = ImageDraw.Draw(local)
    d.rectangle((0, 0, width - 1, height - 1), fill=(190, 174, 142, 255))
    for layer_y in range(4, height, 8):
        d.line((0, layer_y, width - 1, layer_y), fill=(112, 88, 73, 160))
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


def boundary_layer(room_size: tuple[int, int], openings: dict[str, list[int]]) -> tuple[Image.Image, list[dict]]:
    room_w, room_h = room_size
    layer = Image.new("RGBA", room_size, (0, 0, 0, 0))
    draw_ceiling(layer, room_w)
    walls = [{"id": "ceiling", "rect": [0, 0, room_w, 24], "side": "ceiling", "collision": "solid"}]
    index = 0
    for side in ("left", "right"):
        opening = openings.get(side)
        x = 0 if side == "left" else room_w - 32
        if opening:
            before = [x, 24, 32, max(0, opening[0] - 24)]
            after = [x, opening[1], 32, max(0, room_h - opening[1])]
            for label, rect in (("upper", before), ("lower", after)):
                if rect[3] > 0:
                    draw_vertical_wall(layer, rect, side, index)
                    walls.append({"id": f"{side}_{label}", "rect": rect, "side": side, "collision": "solid"})
                    index += 1
        else:
            rect = [x, 24, 32, room_h - 24]
            draw_vertical_wall(layer, rect, side, index)
            walls.append({"id": f"{side}_full", "rect": rect, "side": side, "collision": "solid"})
            index += 1
    return layer, walls


def make_background(room_size: tuple[int, int], theme: str, seed: int) -> tuple[Image.Image, Image.Image]:
    room_w, room_h = room_size
    far = Image.new("RGBA", room_size, (66, 54, 53, 255))
    for y in range(0, room_h, 360):
        start = (seed * 173 + y * 3) % max(1, far_source.width - min(room_w, far_source.width))
        crop_w = min(room_w, far_source.width)
        band = far_source.crop((start, 0, start + crop_w, 360))
        if crop_w != room_w:
            band = band.resize((room_w, 360), PIXEL)
        far.alpha_composite(band, (0, y))
    far = ImageEnhance.Color(far).enhance(0.72 if theme == "sunset" else 0.48)
    far = ImageEnhance.Contrast(far).enhance(0.78)
    tint = Image.new("RGBA", room_size, (0, 0, 0, 0))
    dt = ImageDraw.Draw(tint)
    theme_tints = {
        "sunset": (103, 62, 42, 28),
        "equation": (41, 49, 55, 78),
        "circle": (48, 52, 57, 70),
        "quiet": (55, 49, 49, 86),
        "boss": (42, 38, 42, 92),
        "rest": (92, 62, 44, 48),
    }
    dt.rectangle((0, 0, room_w, room_h), fill=theme_tints[theme])
    if room_h > 360:
        dt.rectangle((0, 360, room_w, room_h), fill=(28, 35, 43, 54))
    far = Image.alpha_composite(far, tint)

    mid = Image.new("RGBA", room_size, (0, 0, 0, 0))
    d = ImageDraw.Draw(mid)
    for y in range(72, room_h, 64):
        d.line((40, y, room_w - 40, y - 5), fill=(169, 145, 112, 38), width=2)
    for x in range(96, room_w, 240):
        d.arc((x - 52, 54, x + 52, 158), 190, 515, fill=(82, 83, 85, 62), width=2)
    if theme in ("equation", "circle"):
        for x in range(150, room_w, 310):
            d.line((x, 92, x + 34, 92), fill=(65, 65, 68, 104), width=2)
            d.line((x + 12, 82, x + 12, 102), fill=(65, 65, 68, 104), width=2)
    if theme == "circle":
        for x, y, radius in ((220, 170, 100), (560, 230, 142), (920, 164, 116), (1160, 300, 180)):
            if x - radius < room_w:
                d.ellipse((x - radius, y - radius, x + radius, y + radius), outline=(127, 112, 94, 72), width=3)
    if theme in ("quiet", "boss"):
        veil = Image.new("RGBA", room_size, (42, 38, 42, 64))
        mid = Image.alpha_composite(mid, veil)
    return far, mid


def draw_routes(preview: Image.Image, routes: dict[str, list[list[int]]]) -> Image.Image:
    overlay = Image.new("RGBA", preview.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    colors = {
        "main": (244, 197, 82, 238),
        "recovery": (195, 204, 207, 224),
        "optional": (91, 176, 171, 228),
        "shortcut": (172, 121, 196, 228),
    }
    for name, points in routes.items():
        color = colors.get(name, colors["optional"])
        d.line(points, fill=color, width=5 if name == "main" else 4, joint="curve")
        for x, y in points:
            d.ellipse((x - 4, y - 4, x + 4, y + 4), fill=color, outline=PAL["outline"])
    return Image.alpha_composite(preview, overlay)


EXISTING_ROOMS = {
    "c1-a1": {
        "name": "翻开的第一页",
        "preview": ROOT / "outputs/chapter1-map-production-v1/rooms/c1-a1/c1-a1-preview-v1.png",
        "route": ROOT / "outputs/chapter1-map-production-v1/rooms/c1-a1/c1-a1-route-overlay-v1.png",
        "layout": ROOT / "outputs/chapter1-map-production-v1/rooms/c1-a1/c1-a1-layout-v1.json",
        "layers": ROOT / "outputs/chapter1-map-production-v1/rooms/c1-a1",
        "openings": {"left": [224, 320], "right": [224, 320]},
        "minutes": [2, 3],
        "upgrade": True,
    },
    "c1-a2": {
        "name": "页角门槛",
        "preview": ROOT / "outputs/chapter1-map-production-v1/rooms/c1-a2/c1-a2-preview-v1.png",
        "route": ROOT / "outputs/chapter1-map-production-v1/rooms/c1-a2/c1-a2-route-overlay-v1.png",
        "layout": ROOT / "outputs/chapter1-map-production-v1/rooms/c1-a2/c1-a2-layout-v1.json",
        "layers": ROOT / "outputs/chapter1-map-production-v1/rooms/c1-a2",
        "openings": {"left": [224, 320], "right": [224, 320]},
        "minutes": [3, 5],
        "upgrade": True,
    },
    "c1-b1": {
        "name": "低格线",
        "preview": ROOT / "outputs/chapter1-map-production-v1/rooms/c1-b1/c1-b1-preview-v1.png",
        "route": ROOT / "outputs/chapter1-map-production-v1/rooms/c1-b1/c1-b1-route-overlay-v1.png",
        "layout": ROOT / "outputs/chapter1-map-production-v1/rooms/c1-b1/c1-b1-layout-v1.json",
        "layers": ROOT / "outputs/chapter1-map-production-v1/rooms/c1-b1",
        "openings": {"left": [208, 320], "right": [208, 320]},
        "minutes": [4, 6],
        "upgrade": True,
    },
    "c1-b2": {
        "name": "折页跷板",
        "preview": ROOT / "outputs/chapter1-map-production-v2-complex/rooms/c1-b2/c1-b2-preview-neutral-v2.png",
        "route": ROOT / "outputs/chapter1-map-production-v2-complex/rooms/c1-b2/c1-b2-route-overlay-v2.png",
        "layout": ROOT / "outputs/chapter1-map-production-v2-complex/rooms/c1-b2/c1-b2-layout-v2.json",
        "layers": ROOT / "outputs/chapter1-map-production-v2-complex/rooms/c1-b2",
        "openings": {"left": [256, 384], "right": [256, 384]},
        "minutes": [7, 10],
        "upgrade": True,
    },
    "c1-c1": {
        "name": "银环井",
        "preview": ROOT / "outputs/chapter1-map-production-v3-silver-ring-well/rooms/c1-c1/c1-c1-preview-v3.png",
        "route": ROOT / "outputs/chapter1-map-production-v3-silver-ring-well/rooms/c1-c1/c1-c1-route-overlay-v3.png",
        "layout": ROOT / "outputs/chapter1-map-production-v3-silver-ring-well/rooms/c1-c1/c1-c1-layout-v3.json",
        "layers": ROOT / "outputs/chapter1-map-production-v3-silver-ring-well/rooms/c1-c1",
        "openings": {},
        "minutes": [3, 6],
        "upgrade": False,
    },
    "c1-c2": {
        "name": "页脊背面",
        "preview": ROOT / "outputs/chapter1-map-production-v4-page-spine-back/rooms/c1-c2/c1-c2-preview-v4.png",
        "route": ROOT / "outputs/chapter1-map-production-v4-page-spine-back/rooms/c1-c2/c1-c2-route-overlay-v4.png",
        "layout": ROOT / "outputs/chapter1-map-production-v4-page-spine-back/rooms/c1-c2/c1-c2-layout-v4.json",
        "layers": ROOT / "outputs/chapter1-map-production-v4-page-spine-back/rooms/c1-c2",
        "openings": {},
        "minutes": [1, 3],
        "upgrade": False,
    },
}


def normalized_one_way(layout: dict) -> list[dict]:
    result = []
    for item in layout.get("one_way_platforms", []):
        result.append(item if isinstance(item, dict) else {"rect": item, "kind": "paper"})
    return result


def material_upgrade(room_size: tuple[int, int], layout: dict, openings: dict[str, list[int]]) -> tuple[Image.Image, list[dict]]:
    upgrade = Image.new("RGBA", room_size, (0, 0, 0, 0))
    room_w, room_h = room_size
    d = ImageDraw.Draw(upgrade)
    for index, rect in enumerate(layout.get("solids", [])):
        x, y, width, height = rect
        add_cast_shadow(upgrade, rect, room_size, strength=72)
        side_h = min(14, max(8, height // 5))
        side_y = y + height - side_h
        d.rectangle((x + 2, side_y, x + width - 3, min(room_h - 2, y + height - 2)), fill=PAL["paper_shadow"])
        d.line((x + 2, side_y, x + width - 3, side_y), fill=PAL["paper_edge_light"], width=2)
        for layer_y in range(side_y + 4, min(room_h - 3, y + height - 3), 4):
            d.line((x + 4, layer_y, x + width - 6, layer_y), fill=PAL["paper_deep"])
        d.line((x + 2, y + 1, x + width - 5, y + 1), fill=PAL["paper_light"], width=2)
    for item in normalized_one_way(layout):
        x, y, width, height = item["rect"]
        if item.get("kind", "paper") == "paper":
            d.rectangle((x + 2, y + 6, x + width - 3, min(room_h - 1, y + 12)), fill=PAL["paper_shadow"])
            d.line((x + 3, y + 9, x + width - 5, y + 9), fill=PAL["paper_deep"])
    boundaries, wall_data = boundary_layer(room_size, openings)
    upgrade = Image.alpha_composite(upgrade, boundaries)
    return upgrade, wall_data


def package_existing(room_id: str, spec: dict) -> dict:
    directory = room_dir(room_id)
    preview = Image.open(spec["preview"]).convert("RGBA")
    route = Image.open(spec["route"]).convert("RGBA")
    layout = json.loads(spec["layout"].read_text())
    room_size = preview.size
    if spec["upgrade"]:
        upgrade, walls = material_upgrade(room_size, layout, spec["openings"])
        preview = Image.alpha_composite(preview, upgrade)
        route = Image.alpha_composite(route, upgrade)
        upgrade.save(directory / "layers" / f"{room_id}-material-boundary-upgrade-v5.png")
        layout["boundary_walls"] = walls
        layout["boundary_openings"] = [
            {"side": side, "range_y": span, "destination": layout.get("exits", {}).get(side)} for side, span in spec["openings"].items()
        ]
    source_layers = []
    for source_path in sorted(spec["layers"].glob("*.png")):
        if "preview" in source_path.name or "route-overlay" in source_path.name or "audit" in source_path.name:
            continue
        destination = directory / "layers" / f"source-{source_path.name}"
        Image.open(source_path).convert("RGBA").save(destination)
        source_layers.append(str(destination.relative_to(directory)))
    if spec["upgrade"]:
        source_layers.append(f"layers/{room_id}-material-boundary-upgrade-v5.png")
    preview.save(directory / f"{room_id}-preview-v5.png")
    route.save(directory / f"{room_id}-route-overlay-v5.png")
    layout.update(
        {
            "room_id": room_id,
            "room_name": spec["name"],
            "native_size": list(room_size),
            "expected_first_clear_minutes": spec["minutes"],
            "package_version": "v5-complete-chapter",
            "self_contained_source_layers": source_layers,
            "layers": source_layers,
            "visual_invariants": ["visible boundary walls", "dark outline", "paper thickness", "contact shadow"],
        }
    )
    (directory / f"{room_id}-layout-v5.json").write_text(json.dumps(layout, ensure_ascii=False, indent=2))
    return {
        "id": room_id,
        "name": spec["name"],
        "size": list(room_size),
        "minutes": spec["minutes"],
        "preview": str((directory / f"{room_id}-preview-v5.png").relative_to(OUT)),
        "route": str((directory / f"{room_id}-route-overlay-v5.png").relative_to(OUT)),
        "layout": str((directory / f"{room_id}-layout-v5.json").relative_to(OUT)),
        "source": "upgraded-existing" if spec["upgrade"] else "current-production-copy",
    }


GENERATED_ROOMS = [
    {
        "id": "c1-d1", "name": "断开的等号", "size": [1280, 720], "theme": "equation", "minutes": [8, 12], "feature": "equation_puzzle",
        "spawn": [56, 176], "exits": {"left": "c1-c2", "right": "c1-d2"}, "openings": {"left": [128, 240], "right": [512, 640]},
        "solids": [[0, 208, 208, 80], [256, 288, 176, 64], [496, 384, 176, 64], [736, 480, 176, 64], [960, 560, 320, 128], [64, 512, 192, 64], [336, 592, 176, 96], [608, 560, 160, 128], [1008, 240, 272, 80], [0, 688, 1280, 32]],
        "one_way": [
            {"rect": [192, 240, 64, 16], "kind": "paper"}, {"rect": [432, 336, 64, 16], "kind": "paper"},
            {"rect": [672, 432, 64, 16], "kind": "paper"}, {"rect": [896, 512, 64, 16], "kind": "paper"},
            {"rect": [240, 464, 72, 16], "kind": "ring"}, {"rect": [512, 528, 72, 16], "kind": "paper"},
            {"rect": [832, 368, 80, 16], "kind": "ring"}, {"rect": [896, 304, 80, 16], "kind": "paper"},
            {"rect": [816, 240, 80, 16], "kind": "paper"}, {"rect": [736, 176, 80, 16], "kind": "paper"},
        ],
        "hazards": [],
        "routes": {
            "main": [[48, 192], [176, 192], [304, 272], [544, 368], [784, 464], [1000, 544], [1240, 544]],
            "recovery": [[304, 672], [416, 576], [560, 528], [704, 544], [848, 528], [1000, 544]],
            "optional": [[784, 464], [864, 352], [936, 288], [856, 224], [776, 160]],
        },
        "mechanisms": [
            {"id": "arc_a", "type": "rotating_incomplete_arc", "pivot": [352, 392], "radius": 78, "states_degrees": [-24, 12, 42]},
            {"id": "arc_b", "type": "rotating_incomplete_arc", "pivot": [624, 472], "radius": 92, "states_degrees": [-36, 0, 34]},
            {"id": "arc_c", "type": "rotating_incomplete_arc", "pivot": [848, 400], "radius": 86, "states_degrees": [-18, 20, 54]},
        ],
    },
    {
        "id": "c1-d2", "name": "余数平台", "size": [1280, 360], "theme": "equation", "minutes": [5, 7], "feature": "remainder",
        "spawn": [56, 264], "exits": {"left": "c1-d1", "right": "c1-e1"}, "openings": {"left": [224, 320], "right": [192, 304]},
        "solids": [[0, 288, 208, 72], [272, 256, 144, 104], [480, 288, 160, 72], [704, 224, 160, 136], [928, 272, 160, 88], [1152, 240, 128, 120], [0, 336, 1280, 24]],
        "one_way": [
            {"rect": [208, 240, 64, 16], "kind": "paper"}, {"rect": [416, 224, 64, 16], "kind": "paper"},
            {"rect": [624, 256, 80, 16], "kind": "sticky"}, {"rect": [864, 192, 64, 16], "kind": "paper"},
            {"rect": [1088, 224, 64, 16], "kind": "ruler"}, {"rect": [560, 176, 80, 16], "kind": "paper"},
            {"rect": [752, 144, 80, 16], "kind": "ring"},
        ],
        "hazards": [{"type": "short_graphite_needles", "rect": [520, 262, 52, 26]}, {"type": "short_graphite_needles", "rect": [980, 246, 44, 26]}],
        "routes": {
            "main": [[48, 272], [176, 272], [240, 224], [336, 240], [448, 208], [560, 272], [664, 240], [752, 208], [840, 176], [976, 256], [1120, 208], [1240, 224]],
            "recovery": [[560, 320], [664, 320], [752, 208]],
            "optional": [[448, 208], [600, 160], [792, 128], [912, 176]],
        },
        "mechanisms": [],
    },
    {
        "id": "c1-e1", "name": "重叠圆庭", "size": [1280, 720], "theme": "circle", "minutes": [7, 10], "feature": "circle_courtyard",
        "spawn": [56, 544], "exits": {"left": "c1-d2", "right": "c1-e2", "shortcut": "c1-e3-rest"}, "openings": {"left": [512, 624], "right": [176, 304]},
        "solids": [[0, 576, 192, 112], [240, 496, 176, 80], [480, 384, 160, 96], [704, 464, 176, 96], [960, 352, 160, 96], [1088, 224, 192, 96], [64, 272, 176, 64], [336, 192, 176, 64], [608, 256, 160, 64], [864, 144, 160, 64], [0, 688, 1280, 32]],
        "one_way": [
            {"rect": [176, 544, 64, 16], "kind": "paper"}, {"rect": [416, 448, 64, 16], "kind": "ring"},
            {"rect": [640, 416, 64, 16], "kind": "paper"}, {"rect": [880, 400, 80, 16], "kind": "paper"},
            {"rect": [1040, 304, 64, 16], "kind": "ring"}, {"rect": [240, 336, 80, 16], "kind": "paper"},
            {"rect": [512, 304, 80, 16], "kind": "paper"}, {"rect": [768, 240, 80, 16], "kind": "ring"},
            {"rect": [1024, 176, 64, 16], "kind": "paper"}, {"rect": [272, 144, 80, 16], "kind": "paper"},
            {"rect": [560, 128, 80, 16], "kind": "paper"},
        ],
        "hazards": [
            {"type": "circle_arc_warning", "center": [552, 448], "radius": 88, "angles": [210, 328]},
            {"type": "circle_arc_warning", "center": [840, 360], "radius": 104, "angles": [24, 138]},
            {"type": "circle_arc_warning", "center": [1040, 248], "radius": 72, "angles": [168, 292]},
        ],
        "routes": {
            "main": [[48, 560], [176, 560], [288, 480], [432, 432], [560, 368], [736, 448], [880, 384], [1000, 336], [1120, 208], [1240, 208]],
            "recovery": [[288, 672], [416, 608], [560, 528], [736, 448]],
            "optional": [[560, 368], [704, 240], [912, 128], [1120, 208]],
            "shortcut": [[1000, 336], [936, 464], [1080, 544]],
        },
        "mechanisms": [],
    },
    {
        "id": "c1-e2", "name": "断针小径", "size": [1280, 360], "theme": "circle", "minutes": [4, 6], "feature": "broken_needles",
        "spawn": [56, 256], "exits": {"left": "c1-e1", "right": "c1-e3"}, "openings": {"left": [208, 320], "right": [208, 320]},
        "solids": [[0, 288, 176, 72], [240, 256, 144, 104], [448, 304, 128, 56], [640, 240, 160, 120], [864, 288, 144, 72], [1072, 256, 208, 104], [0, 336, 1280, 24]],
        "one_way": [
            {"rect": [176, 240, 64, 16], "kind": "paper"}, {"rect": [384, 208, 64, 16], "kind": "paper"},
            {"rect": [576, 256, 64, 16], "kind": "ring"}, {"rect": [800, 208, 64, 16], "kind": "paper"},
            {"rect": [1008, 240, 64, 16], "kind": "paper"}, {"rect": [304, 144, 80, 16], "kind": "paper"},
            {"rect": [720, 128, 80, 16], "kind": "ruler"},
        ],
        "hazards": [
            {"type": "broken_compass_needles", "rect": [276, 230, 66, 26]}, {"type": "broken_compass_needles", "rect": [478, 278, 70, 26]},
            {"type": "broken_compass_needles", "rect": [682, 214, 72, 26]}, {"type": "broken_compass_needles", "rect": [900, 262, 68, 26]},
        ],
        "routes": {
            "main": [[48, 272], [144, 272], [208, 224], [320, 240], [416, 192], [520, 288], [608, 240], [720, 224], [832, 192], [936, 272], [1040, 224], [1200, 240]],
            "recovery": [[520, 320], [640, 320], [720, 224]],
            "optional": [[320, 240], [344, 128], [520, 144], [760, 112], [832, 192]],
        },
        "mechanisms": [],
    },
    {
        "id": "c1-e3", "name": "缺口夹桥", "size": [640, 360], "theme": "rest", "minutes": [1, 2], "feature": "rest_clip",
        "spawn": [56, 264], "exits": {"left": "c1-e2", "right": "c1-f1"}, "openings": {"left": [224, 320], "right": [224, 320]},
        "solids": [[0, 288, 216, 72], [424, 288, 216, 72], [0, 336, 640, 24]],
        "one_way": [{"rect": [208, 272, 72, 16], "kind": "paper"}, {"rect": [360, 272, 72, 16], "kind": "paper"}],
        "hazards": [],
        "routes": {"main": [[48, 272], [176, 272], [248, 256], [320, 272], [392, 256], [480, 272], [608, 272]]},
        "mechanisms": [], "rest_point": {"type": "boss_antechamber", "name": "缺口夹桥", "position": [320, 272]},
    },
    {
        "id": "c1-f1", "name": "静止的圆心", "size": [640, 360], "theme": "quiet", "minutes": [1, 2], "feature": "quiet_center",
        "spawn": [56, 264], "exits": {"left": "c1-e3", "right": "c1-f2"}, "openings": {"left": [224, 320], "right": [224, 320]},
        "solids": [[0, 288, 640, 72]], "one_way": [], "hazards": [],
        "routes": {"main": [[48, 272], [160, 272], [320, 272], [480, 272], [608, 272]]}, "mechanisms": [],
    },
    {
        "id": "c1-f2", "name": "几乎闭合的页", "size": [640, 360], "theme": "quiet", "minutes": [1, 2], "feature": "almost_closed",
        "spawn": [56, 264], "exits": {"left": "c1-f1", "right": "c1-boss-arc-center"}, "openings": {"left": [224, 320], "right": [224, 320]},
        "solids": [[0, 288, 640, 72]], "one_way": [{"rect": [240, 240, 80, 16], "kind": "paper"}, {"rect": [352, 240, 80, 16], "kind": "paper"}], "hazards": [],
        "routes": {"main": [[48, 272], [176, 272], [280, 224], [392, 224], [512, 272], [608, 272]]}, "mechanisms": [],
    },
    {
        "id": "c1-boss", "name": "弧的圆心", "size": [1120, 360], "theme": "boss", "minutes": [4, 8], "feature": "boss_arc",
        "spawn": [64, 264], "exits": {"left": "c1-f2", "post_battle_right": "third-row-shortcut"}, "openings": {"left": [224, 320], "right": [224, 320]},
        "solids": [[0, 304, 1120, 56], [0, 288, 80, 16], [1040, 288, 80, 16]], "one_way": [], "hazards": [],
        "routes": {"main": [[64, 288], [240, 288], [560, 288], [880, 288], [1056, 288]], "shortcut": [[960, 288], [1088, 272]]},
        "mechanisms": [], "arena": {"bounds": [64, 64, 992, 240], "gate_lock": True, "boss_spawn": [560, 200], "phase_count": 2},
    },
]


def draw_needles(canvas: Image.Image, rect: list[int], metal: bool = False) -> None:
    x, y, width, height = rect
    d = ImageDraw.Draw(canvas)
    count = max(1, width // 22)
    color = PAL["metal_light"] if metal else PAL["outline_soft"]
    edge = PAL["metal_dark"] if metal else PAL["outline"]
    step = width / count
    for index in range(count):
        left = round(x + index * step)
        right = round(x + (index + 1) * step)
        mid = (left + right) // 2
        d.polygon([(left, y + height), (mid, y), (right, y + height)], fill=color, outline=edge)
    d.line((x, y + height - 2, x + width, y + height - 2), fill=PAL["paper_edge_light"], width=2)


def draw_arc_platform(canvas: Image.Image, pivot: list[int], radius: int, rotation: float, opacity: int = 255) -> None:
    px, py = pivot
    d = ImageDraw.Draw(canvas)
    bbox = (px - radius, py - radius, px + radius, py + radius)
    start = 205 + rotation
    end = 335 + rotation
    d.arc(bbox, start, end, fill=(*PAL["outline"][:3], opacity), width=15)
    d.arc(bbox, start, end, fill=(*PAL["paper_shadow"][:3], opacity), width=10)
    d.arc(bbox, start, end, fill=(*PAL["paper_light"][:3], opacity), width=3)
    d.ellipse((px - 9, py - 9, px + 9, py + 9), fill=(*PAL["metal"][:3], opacity), outline=(*PAL["metal_dark"][:3], opacity), width=3)
    angle_a = math.radians(start)
    angle_b = math.radians(end)
    for angle in (angle_a, angle_b):
        ex = round(px + math.cos(angle) * radius)
        ey = round(py + math.sin(angle) * radius)
        d.polygon([(ex - 7, ey + 5), (ex, ey - 8), (ex + 7, ey + 5)], fill=(*PAL["paper_edge_light"][:3], opacity), outline=(*PAL["outline"][:3], opacity))


def draw_paper_lamp(canvas: Image.Image, position: tuple[int, int], large: bool = False) -> None:
    x, y = position
    d = ImageDraw.Draw(canvas)
    radius = 42 if large else 30
    glow = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    for step in range(radius, 4, -6):
        alpha = max(10, round(80 * (1 - step / (radius + 8))))
        gd.ellipse((x - step, y - step, x + step, y + step), fill=(244, 176, 74, alpha))
    canvas.alpha_composite(glow)
    d.polygon([(x - 20, y + 8), (x, y - 24), (x + 20, y + 8)], fill=PAL["paper_light"], outline=PAL["outline"])
    d.line((x, y + 8, x, y + 30), fill=PAL["metal_dark"], width=3)
    d.rectangle((x - 12, y + 28, x + 12, y + 33), fill=PAL["wood_dark"], outline=PAL["outline"])


def draw_feature(spec: dict, mid: Image.Image, mechanisms: Image.Image, decor: Image.Image) -> None:
    room_w, room_h = spec["size"]
    feature = spec["feature"]
    dm = ImageDraw.Draw(mid)
    mech = ImageDraw.Draw(mechanisms)
    dd = ImageDraw.Draw(decor)
    if feature == "equation_puzzle":
        for item in spec["mechanisms"]:
            draw_arc_platform(mechanisms, item["pivot"], item["radius"], item["states_degrees"][1])
            px, py = item["pivot"]
            mech.rectangle((px - 26, py + 18, px + 26, py + 25), fill=PAL["teal_dark"], outline=PAL["outline"])
        for x, y in ((168, 112), (464, 196), (726, 286), (1040, 420)):
            dm.line((x, y, x + 54, y), fill=(75, 73, 75, 128), width=2)
            dm.line((x + 16, y - 11, x + 16, y + 11), fill=(75, 73, 75, 128), width=2)
        dd.arc((920, 84, 1176, 340), 198, 516, fill=(197, 167, 112, 84), width=4)
    elif feature == "remainder":
        for x, y, angle in ((220, 116, -10), (452, 132, 8), (680, 90, -6), (920, 126, 12), (1100, 96, -8)):
            scrap = Image.new("RGBA", (70, 32), (0, 0, 0, 0))
            sd = ImageDraw.Draw(scrap)
            sd.polygon([(2, 8), (58, 2), (68, 25), (8, 30)], fill=PAL["paper_shadow"], outline=PAL["outline"])
            sd.line((12, 15, 52, 11), fill=PAL["grid"], width=2)
            scrap = scrap.rotate(angle, resample=PIXEL, expand=True)
            decor.alpha_composite(scrap, (x, y))
    elif feature == "circle_courtyard":
        for x, y, radius in ((240, 360, 116), (540, 432, 146), (830, 332, 128), (1060, 244, 104)):
            dm.ellipse((x - radius, y - radius, x + radius, y + radius), outline=(199, 171, 119, 74), width=4)
            dm.arc((x - radius + 12, y - radius + 12, x + radius - 12, y + radius - 12), 12, 335, fill=(121, 107, 92, 86), width=2)
        for hazard in spec["hazards"]:
            cx, cy = hazard["center"]
            radius = hazard["radius"]
            start, end = hazard["angles"]
            mech.arc((cx - radius, cy - radius, cx + radius, cy + radius), start, end, fill=(230, 186, 95, 158), width=5)
            for angle in range(start, end + 1, 24):
                rad = math.radians(angle)
                x = round(cx + math.cos(rad) * radius)
                y = round(cy + math.sin(rad) * radius)
                mech.polygon([(x - 5, y + 4), (x, y - 10), (x + 5, y + 4)], fill=PAL["metal_light"], outline=PAL["metal_dark"])
    elif feature == "broken_needles":
        for hazard in spec["hazards"]:
            draw_needles(decor, hazard["rect"], metal=True)
        for x, y in ((202, 110), (548, 92), (980, 116)):
            dd.line((x, y, x + 58, y + 20), fill=PAL["metal_dark"], width=5)
            dd.line((x + 3, y - 2, x + 60, y + 18), fill=PAL["metal_light"], width=2)
    elif feature == "rest_clip":
        draw_paper_lamp(decor, (320, 232), large=True)
        # An intentionally incomplete paperclip bridge, open at the center.
        dd.arc((190, 156, 314, 298), 184, 344, fill=PAL["metal_dark"], width=12)
        dd.arc((326, 156, 450, 298), 196, 356, fill=PAL["metal_dark"], width=12)
        dd.arc((190, 156, 314, 298), 184, 344, fill=PAL["metal_light"], width=5)
        dd.arc((326, 156, 450, 298), 196, 356, fill=PAL["metal_light"], width=5)
        dd.rounded_rectangle((280, 266, 360, 286), radius=8, fill=PAL["teal_dark"], outline=PAL["outline"], width=2)
    elif feature == "quiet_center":
        dm.ellipse((204, 76, 436, 308), outline=(205, 175, 116, 62), width=4)
        dm.ellipse((306, 178, 334, 206), fill=(25, 29, 35, 196), outline=PAL["paper_edge_light"], width=3)
        dd.polygon([(300, 288), (320, 250), (340, 288)], fill=(244, 201, 102, 86))
    elif feature == "almost_closed":
        dm.arc((174, 44, 466, 336), 10, 346, fill=(215, 181, 115, 106), width=8)
        dm.arc((190, 60, 450, 320), 12, 342, fill=(95, 88, 81, 98), width=3)
        dd.polygon([(456, 162), (500, 184), (458, 208)], fill=PAL["paper_shadow"], outline=PAL["outline"])
        dd.line((458, 162, 458, 208), fill=PAL["paper_light"], width=2)
    elif feature == "boss_arc":
        dm.ellipse((356, 42, 764, 450), outline=(207, 176, 112, 82), width=8)
        dm.arc((390, 76, 730, 416), 10, 348, fill=(104, 94, 84, 88), width=3)
        boss = arc_sprite.resize((96, 144), PIXEL)
        decor.alpha_composite(boss, (512, 152))
        dd.ellipse((548, 272, 572, 296), outline=PAL["paper_edge_light"], width=3)
    for hazard in spec.get("hazards", []):
        if "rect" in hazard and hazard["type"] == "short_graphite_needles":
            draw_needles(decor, hazard["rect"], metal=False)


def draw_exit_mouths(canvas: Image.Image, openings: dict[str, list[int]]) -> None:
    room_w, _ = canvas.size
    d = ImageDraw.Draw(canvas)
    for side, span in openings.items():
        y1, y2 = span
        if side == "left":
            d.polygon([(0, y1), (34, y1 + 8), (34, y2 - 8), (0, y2)], fill=(107, 69, 51, 182), outline=PAL["outline"])
            for y in range(y1 + 14, y2 - 8, 8):
                d.line((4, y, 28, y + 2), fill=PAL["paper_edge_light"])
        else:
            d.polygon([(room_w - 34, y1 + 8), (room_w, y1), (room_w, y2), (room_w - 34, y2 - 8)], fill=(107, 69, 51, 182), outline=PAL["outline"])
            for y in range(y1 + 14, y2 - 8, 8):
                d.line((room_w - 28, y + 2, room_w - 4, y), fill=PAL["paper_edge_light"])


def camera_zones(room_size: tuple[int, int]) -> list[list[int]]:
    room_w, room_h = room_size
    zones = []
    for y in range(0, room_h, 360):
        for x in range(0, room_w, 640):
            zones.append([x, y, min(640, room_w - x), min(360, room_h - y)])
    return zones


def build_generated(spec: dict) -> dict:
    room_id = spec["id"]
    directory = room_dir(room_id)
    room_size = tuple(spec["size"])
    far, mid = make_background(room_size, spec["theme"], seed=sum(ord(c) for c in room_id))
    walls, wall_data = boundary_layer(room_size, spec["openings"])
    shadows = Image.new("RGBA", room_size, (0, 0, 0, 0))
    terrain = Image.new("RGBA", room_size, (0, 0, 0, 0))
    mechanisms = Image.new("RGBA", room_size, (0, 0, 0, 0))
    decor = Image.new("RGBA", room_size, (0, 0, 0, 0))
    for index, rect in enumerate(spec["solids"]):
        add_cast_shadow(shadows, rect, room_size)
        paper_block(terrain, rect, seed=index, torn_top=index == len(spec["solids"]) - 1)
    for item in spec["one_way"]:
        one_way(terrain, item)
    draw_feature(spec, mid, mechanisms, decor)
    draw_exit_mouths(decor, spec["openings"])
    preview = Image.alpha_composite(far, mid)
    for layer in (walls, shadows, terrain, mechanisms, decor):
        preview = Image.alpha_composite(preview, layer)
    preview.alpha_composite(yubai, (spec["spawn"][0] - 16, spec["spawn"][1] - 34))
    route = draw_routes(preview, spec["routes"])
    layer_map = {"far": far, "mid": mid, "walls": walls, "shadows": shadows, "terrain": terrain, "mechanisms": mechanisms, "decor": decor}
    for name, layer in layer_map.items():
        layer.save(directory / "layers" / f"{room_id}-{name}-v5.png")
    preview_path = directory / f"{room_id}-preview-v5.png"
    route_path = directory / f"{room_id}-route-overlay-v5.png"
    preview.save(preview_path)
    route.save(route_path)
    layout = {
        "room_id": room_id,
        "room_name": spec["name"],
        "native_size": spec["size"],
        "camera_view": [640, 360],
        "camera_zones": camera_zones(room_size),
        "tile_size": 16,
        "assist_snap": 8,
        "expected_first_clear_minutes": spec["minutes"],
        "spawn": spec["spawn"],
        "exits": spec["exits"],
        "solids": spec["solids"],
        "one_way_platforms": spec["one_way"],
        "boundary_walls": wall_data,
        "boundary_openings": [{"side": side, "range_y": span, "destination": spec["exits"].get(side)} for side, span in spec["openings"].items()],
        "hazards": spec["hazards"],
        "mechanisms": spec["mechanisms"],
        "routes": spec["routes"],
        "rest_point": spec.get("rest_point"),
        "arena": spec.get("arena"),
        "layers": [f"layers/{room_id}-{name}-v5.png" for name in layer_map],
        "visual_invariants": ["visible boundary walls", "dark outline", "paper thickness", "contact shadow", "warning-before-hazard"],
    }
    layout_path = directory / f"{room_id}-layout-v5.json"
    layout_path.write_text(json.dumps(layout, ensure_ascii=False, indent=2))
    if room_id == "c1-boss":
        post = preview.copy()
        # Cover the boss with a quiet paper patch and open the post-battle shortcut.
        pd = ImageDraw.Draw(post)
        pd.rectangle((486, 156, 632, 304), fill=(75, 65, 62, 190))
        pd.arc((356, 42, 764, 450), 18, 340, fill=(231, 195, 122, 138), width=8)
        pd.polygon([(1010, 256), (1120, 224), (1120, 320), (1010, 304)], fill=PAL["paper_shadow"], outline=PAL["outline"])
        post.save(directory / "c1-boss-post-battle-shortcut-v5.png")
    return {
        "id": room_id,
        "name": spec["name"],
        "size": spec["size"],
        "minutes": spec["minutes"],
        "preview": str(preview_path.relative_to(OUT)),
        "route": str(route_path.relative_to(OUT)),
        "layout": str(layout_path.relative_to(OUT)),
        "source": "generated-v5",
    }


CONNECTIONS = [
    ["third-row", "c1-a1"], ["c1-a1", "c1-a2"], ["c1-a2", "c1-b1"], ["c1-b1", "c1-b2"],
    ["c1-b2", "c1-c1"], ["c1-c1", "c1-c2"], ["c1-c2", "c1-d1"], ["c1-d1", "c1-d2"],
    ["c1-d2", "c1-e1"], ["c1-e1", "c1-e2"], ["c1-e2", "c1-e3"], ["c1-e3", "c1-f1"],
    ["c1-f1", "c1-f2"], ["c1-f2", "c1-boss"], ["c1-boss", "third-row"],
]

REST_POINTS = [
    {"id": "folded-corner-lamp", "name": "折角灯", "room": "c1-b2", "type": "small_rest", "position": [1200, 288]},
    {"id": "gap-clip-bridge", "name": "缺口夹桥", "room": "c1-e3", "type": "boss_antechamber", "position": [320, 272]},
]


def copy_reusable_mechanisms() -> list[str]:
    sources = [
        ROOT / "outputs/chapter1-map-production-v2-complex/mechanisms/folded-page-seesaw-neutral-v2.png",
        ROOT / "outputs/chapter1-map-production-v2-complex/mechanisms/folded-page-seesaw-left_weighted-v2.png",
        ROOT / "outputs/chapter1-map-production-v2-complex/mechanisms/folded-page-seesaw-right_weighted-v2.png",
        ROOT / "outputs/chapter1-map-production-v2-complex/mechanisms/folded-page-seesaw-fixed_shortcut-v2.png",
        ROOT / "outputs/chapter1-map-production-v3-silver-ring-well/mechanisms/ring-rail-lift-platform-depth-v1.png",
        ROOT / "outputs/chapter1-map-production-v4-page-spine-back/mechanisms/page-back-flap-neutral-v1.png",
        ROOT / "outputs/chapter1-map-production-v4-page-spine-back/mechanisms/page-back-flap-active-v1.png",
        ROOT / "outputs/chapter1-map-production-v4-page-spine-back/mechanisms/page-pressure-tab-v1.png",
    ]
    copied = []
    for source in sources:
        destination = MECHANISMS / source.name
        Image.open(source).convert("RGBA").save(destination)
        copied.append(str(destination.relative_to(OUT)))
    return copied


def build_new_mechanism_assets() -> list[str]:
    created = []
    for label, rotation in (("left", -30), ("neutral", 0), ("right", 36)):
        image = Image.new("RGBA", (192, 192), (0, 0, 0, 0))
        draw_arc_platform(image, [96, 100], 72, rotation)
        path = MECHANISMS / f"incomplete-arc-platform-{label}-v1.png"
        image.save(path)
        created.append(str(path.relative_to(OUT)))
    warning = Image.new("RGBA", (224, 160), (0, 0, 0, 0))
    wd = ImageDraw.Draw(warning)
    wd.arc((32, 12, 192, 172), 205, 332, fill=(230, 186, 95, 180), width=6)
    for angle in range(205, 333, 24):
        rad = math.radians(angle)
        x = round(112 + math.cos(rad) * 80)
        y = round(92 + math.sin(rad) * 80)
        wd.polygon([(x - 5, y + 4), (x, y - 10), (x + 5, y + 4)], fill=PAL["metal_light"], outline=PAL["metal_dark"])
    warning_path = MECHANISMS / "circle-arc-warning-segment-v1.png"
    warning.save(warning_path)
    created.append(str(warning_path.relative_to(OUT)))
    needles = Image.new("RGBA", (128, 48), (0, 0, 0, 0))
    draw_needles(needles, [8, 10, 112, 30], metal=True)
    needle_path = MECHANISMS / "broken-compass-needle-strip-v1.png"
    needles.save(needle_path)
    created.append(str(needle_path.relative_to(OUT)))
    lamp = Image.new("RGBA", (112, 112), (0, 0, 0, 0))
    draw_paper_lamp(lamp, (56, 50), large=False)
    lamp_path = MECHANISMS / "warm-paper-rest-lamp-v1.png"
    lamp.save(lamp_path)
    created.append(str(lamp_path.relative_to(OUT)))
    return created


def fit_image(image: Image.Image, bounds: tuple[int, int]) -> Image.Image:
    max_w, max_h = bounds
    scale = min(max_w / image.width, max_h / image.height)
    return image.resize((max(1, round(image.width * scale)), max(1, round(image.height * scale))), PIXEL)


def build_room_atlas(entries: list[dict]) -> None:
    columns = 3
    card_w, card_h = 780, 500
    rows = math.ceil(len(entries) / columns)
    board = Image.new("RGBA", (columns * card_w + 80, rows * card_h + 120), (37, 34, 37, 255))
    d = ImageDraw.Draw(board)
    d.text((40, 24), "第一章 · 夕照练习册｜完整房间图集", fill=PAL["paper_light"], font=FONT_TITLE)
    d.text((42, 70), "14 个加载场景｜墙体、描边、纸张厚度与投影统一｜黄色为首次主线", fill=PAL["paper_shadow"], font=FONT_MEDIUM)
    for index, entry in enumerate(entries):
        col, row = index % columns, index // columns
        x, y = 40 + col * card_w, 110 + row * card_h
        d.rounded_rectangle((x, y, x + card_w - 28, y + card_h - 26), radius=10, fill=(49, 46, 49, 255), outline=PAL["charcoal_light"], width=2)
        preview = Image.open(OUT / entry["preview"]).convert("RGBA")
        shown = fit_image(preview, (700, 350))
        board.alpha_composite(shown, (x + (card_w - 28 - shown.width) // 2, y + 52 + (350 - shown.height) // 2))
        d.text((x + 18, y + 14), f"{entry['id'].upper()}　{entry['name']}", fill=PAL["paper_light"], font=FONT_MEDIUM)
        d.text((x + 18, y + 420), f"{entry['size'][0]}×{entry['size'][1]}　首次 {entry['minutes'][0]}–{entry['minutes'][1]} 分钟", fill=PAL["grid_soft"], font=FONT_SMALL)
    board.save(OVERVIEW / "chapter1-complete-room-atlas-v5.png")


def build_minimap(entries: list[dict]) -> None:
    board = Image.new("RGBA", (2200, 920), (42, 38, 39, 255))
    d = ImageDraw.Draw(board)
    d.rounded_rectangle((18, 18, 2182, 902), radius=12, fill=(49, 44, 43, 255), outline=PAL["paper_edge_light"], width=2)
    d.text((42, 30), "第一章 · 夕照练习册｜完整游戏内小地图", fill=PAL["paper_light"], font=FONT_TITLE)
    d.text((44, 78), "主线形成横向长环＋装订井纵轴；Boss 战后从右端直接折回第三排", fill=PAL["paper_shadow"], font=FONT_MEDIUM)
    nodes = {
        "third-row": (54, 184, 184, 254), "c1-a1": (246, 190, 354, 246), "c1-a2": (416, 176, 586, 258),
        "c1-b1": (648, 164, 846, 270), "c1-b2": (916, 128, 1170, 310), "c1-c1": (1260, 120, 1392, 430),
        "c1-c2": (1262, 512, 1418, 578), "c1-d1": (1492, 474, 1716, 646), "c1-d2": (1784, 514, 1986, 604),
        "c1-e1": (1738, 246, 1994, 426), "c1-e2": (1460, 176, 1666, 266), "c1-e3": (1454, 676, 1614, 746),
        "c1-f1": (1688, 686, 1848, 756), "c1-f2": (1914, 682, 2074, 752), "c1-boss": (1874, 786, 2110, 870),
    }
    centers = {key: ((box[0] + box[2]) // 2, (box[1] + box[3]) // 2) for key, box in nodes.items()}
    for start, end in CONNECTIONS:
        if start not in centers or end not in centers:
            continue
        color = (172, 121, 196, 220) if start == "c1-boss" and end == "third-row" else PAL["paper_edge_light"]
        width = 3 if start == "c1-boss" and end == "third-row" else 6
        d.line((centers[start], centers[end]), fill=color, width=width)
    entry_map = {entry["id"]: entry for entry in entries}
    for key, box in nodes.items():
        if key == "third-row":
            label, fill = "第三排", PAL["teal_dark"]
        else:
            entry = entry_map[key]
            label, fill = f"{key.upper()}\n{entry['name']}", PAL["wood_light"] if key[3] in "abc" else PAL["charcoal_light"]
        if key in ("c1-e3", "c1-boss"):
            fill = PAL["teal"] if key == "c1-e3" else PAL["wood_dark"]
        d.rounded_rectangle(box, radius=8, fill=fill, outline=PAL["paper_light"] if key == "c1-boss" else PAL["paper_edge_light"], width=3)
        lines = label.split("\n")
        for line_index, line in enumerate(lines):
            d.text((box[0] + 10, box[1] + 10 + line_index * 24), line, fill=PAL["paper_light"], font=FONT_SMALL)
    # Optional and future-ability branches.
    d.line((1326, 430, 1160, 690), fill=PAL["teal_light"], width=3)
    d.text((1012, 700), "A4 页脊纤维秘密", fill=PAL["teal_light"], font=FONT_SMALL)
    d.line((1885, 604, 1780, 676), fill=PAL["teal_light"], width=3)
    d.text((1810, 628), "E1 单向捷径", fill=PAL["teal_light"], font=FONT_SMALL)
    d.text((42, 842), "橙色：探索房　青色：休息/聚落连接　深褐：Boss　紫色：战后捷径", fill=PAL["grid_soft"], font=FONT_MEDIUM)
    board.save(OVERVIEW / "chapter1-complete-minimap-v5.png")


def build_progression_board(entries: list[dict]) -> None:
    board = Image.new("RGBA", (1800, 1180), (38, 35, 38, 255))
    d = ImageDraw.Draw(board)
    d.text((40, 28), "第一章流程、时长与教学密度", fill=PAL["paper_light"], font=FONT_TITLE)
    d.text((42, 76), "目标：首次主线约 55–70 分钟；探索回访与秘密额外 15–25 分钟", fill=PAL["paper_shadow"], font=FONT_MEDIUM)
    headers = ["房间", "尺寸", "首次分钟", "核心任务", "失败处理"]
    xs = [46, 280, 460, 650, 1250]
    for x, header in zip(xs, headers):
        d.text((x, 126), header, fill=PAL["teal_light"], font=FONT_MEDIUM)
    feature_text = {
        "c1-a1": ("基础移动与房间切换", "无惩罚"), "c1-a2": ("页角、单向平台", "短落差回收"),
        "c1-b1": ("舒适横跳、上下层预告", "底部纸面"), "c1-b2": ("双折页跷板＋折角灯", "局部机关复位"),
        "c1-c1": ("纵向下落、环轨返程", "底部安全纸层"), "c1-c2": ("计时翻折板", "下层短阶返回"),
        "c1-d1": ("三段缺口弧主谜题", "弧页复位、下层回收"), "c1-d2": ("余数平台与短危险", "安全底层"),
        "c1-e1": ("重叠圆庭、圆周预警", "慢速危险、回收环"), "c1-e2": ("断针跑跳与低强度战斗", "下层短返程"),
        "c1-e3": ("Boss 前休息与夹桥", "无危险"), "c1-f1": ("叙事降噪", "无危险"),
        "c1-f2": ("Boss 门前最后确认", "无危险"), "c1-boss": ("弧 Boss 两阶段", "门前休息点重生"),
    }
    y = 168
    for index, entry in enumerate(entries):
        fill = (51, 48, 51, 255) if index % 2 == 0 else (45, 43, 47, 255)
        d.rectangle((32, y - 6, 1768, y + 58), fill=fill)
        core, failure = feature_text[entry["id"]]
        d.text((46, y + 8), f"{entry['id'].upper()} {entry['name']}", fill=PAL["paper_light"], font=FONT_SMALL)
        d.text((280, y + 8), f"{entry['size'][0]}×{entry['size'][1]}", fill=PAL["grid_soft"], font=FONT_SMALL)
        d.text((460, y + 8), f"{entry['minutes'][0]}–{entry['minutes'][1]}", fill=PAL["paper_light"], font=FONT_SMALL)
        d.text((650, y + 8), core, fill=PAL["paper_light"], font=FONT_SMALL)
        d.text((1250, y + 8), failure, fill=PAL["grid_soft"], font=FONT_SMALL)
        y += 66
    d.text((42, 1128), "休息点：B2 折角灯（约 20–25 分钟）｜E3 缺口夹桥（Boss 前 20–30 秒）", fill=PAL["paper_edge_light"], font=FONT_MEDIUM)
    board.save(OVERVIEW / "chapter1-progression-board-v5.png")


def build_key_rooms_board(entries: list[dict]) -> None:
    ids = ["c1-b2", "c1-c1", "c1-d1", "c1-e1", "c1-e3", "c1-boss"]
    entry_map = {entry["id"]: entry for entry in entries}
    board = Image.new("RGBA", (2040, 1620), (38, 35, 38, 255))
    d = ImageDraw.Draw(board)
    d.text((40, 24), "第一章关键房间与复杂度节点", fill=PAL["paper_light"], font=FONT_TITLE)
    d.text((42, 72), "两处大谜题、一个纵向井、两处休息节奏和最终竞技场", fill=PAL["paper_shadow"], font=FONT_MEDIUM)
    for index, room_id in enumerate(ids):
        entry = entry_map[room_id]
        col, row = index % 2, index // 2
        x, y = 40 + col * 1000, 116 + row * 492
        d.rounded_rectangle((x, y, x + 960, y + 448), radius=10, fill=(49, 46, 49, 255), outline=PAL["charcoal_light"], width=2)
        preview = Image.open(OUT / entry["route"]).convert("RGBA")
        shown = fit_image(preview, (900, 370))
        board.alpha_composite(shown, (x + 30 + (900 - shown.width) // 2, y + 46 + (370 - shown.height) // 2))
        d.text((x + 18, y + 14), f"{room_id.upper()}　{entry['name']}", fill=PAL["paper_light"], font=FONT_MEDIUM)
    board.save(OVERVIEW / "chapter1-key-rooms-board-v5.png")


def build_package() -> None:
    entries = [package_existing(room_id, spec) for room_id, spec in EXISTING_ROOMS.items()]
    entries.extend(build_generated(spec) for spec in GENERATED_ROOMS)
    mechanisms = copy_reusable_mechanisms() + build_new_mechanism_assets()
    build_room_atlas(entries)
    build_minimap(entries)
    build_progression_board(entries)
    build_key_rooms_board(entries)
    min_time = sum(entry["minutes"][0] for entry in entries)
    max_time = sum(entry["minutes"][1] for entry in entries)
    manifest = {
        "package_id": "chapter1-complete-production-v5",
        "chapter": "第一章·夕照练习册",
        "engine_target": "Godot 4.7.1 Stable",
        "native_camera": [640, 360],
        "tile_size": 16,
        "room_count": len(entries),
        "first_clear_room_sum_minutes": [min_time, max_time],
        "production_target_minutes": [55, 70],
        "return_content_minutes": [15, 25],
        "rooms": entries,
        "connections": CONNECTIONS,
        "rest_points": REST_POINTS,
        "reusable_mechanisms": mechanisms,
        "overview_files": [
            "overview/chapter1-complete-room-atlas-v5.png",
            "overview/chapter1-complete-minimap-v5.png",
            "overview/chapter1-progression-board-v5.png",
            "overview/chapter1-key-rooms-board-v5.png",
        ],
        "source_references": [
            "source/late-chapter-environment-direction-imagegen-v5.png",
            "source/imagegen-prompt-late-chapter-v5.md",
        ],
        "visual_invariants": [
            "visible walls at every non-traversable boundary",
            "dark outlines on walls, platforms and hazards",
            "paper thickness and contact shadows",
            "warning-explosion-decay hazard rhythm",
            "safe recovery beneath major traversal puzzles",
        ],
        "documents": ["README.md", "VALIDATION.md"],
    }
    (OUT / "chapter1-complete-manifest-v5.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    build_package()

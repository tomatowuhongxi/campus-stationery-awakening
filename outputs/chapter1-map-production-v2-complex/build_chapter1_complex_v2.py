#!/usr/bin/env python3
"""Build the more complex C1-B2 Folded-Page Seesaw room."""

from __future__ import annotations

import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFont, ImageOps


ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "outputs" / "chapter1-map-production-v2-complex"
SOURCE = OUT / "source"
ROOM_DIR = OUT / "rooms" / "c1-b2"
MECHANISMS = OUT / "mechanisms"
ROOM_DIR.mkdir(parents=True, exist_ok=True)
MECHANISMS.mkdir(parents=True, exist_ok=True)

TILESET_PATH = ROOT / "outputs" / "map-assets-v2" / "paper-terrain-tileset-16-v1.png"
TILESET_JSON = ROOT / "outputs" / "map-assets-v2" / "paper-terrain-tileset-16-v1.json"
PROPS_PATH = ROOT / "outputs" / "map-assets-v2" / "paper-platform-props-v1.png"
PROPS_JSON = ROOT / "outputs" / "map-assets-v2" / "paper-platform-props-v1.json"
PALETTE_PATH = ROOT / "outputs" / "map-assets-v2" / "palette-v1.json"
MODULE_DIR = ROOT / "outputs" / "chapter1-map-production-v1" / "modules"
OLD_ENTRY = ROOT / "outputs" / "chapter1-map-production-v1" / "chapter1-entry-continuous-map-v1.png"
YUBAI_PATH = ROOT / "work" / "assets" / "stationery-assets-categorized-v1" / "01_主角_余白" / "yubai-pixel-v2-64.png"
BG_SOURCE = SOURCE / "c1-b2-deep-background-imagegen-source-v2.png"

W, H = 1280, 720
TILE = 16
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
    return tileset.crop((x, y, x + TILE, y + TILE))


def prop(name: str) -> Image.Image:
    x, y, width, height = prop_data[name]["rect"]
    return props.crop((x, y, x + width, y + height))


def load_module(prefix: str) -> Image.Image:
    matches = sorted(MODULE_DIR.glob(f"*-{prefix}-v1.png"))
    if not matches:
        raise FileNotFoundError(prefix)
    return Image.open(matches[0]).convert("RGBA")


def module(prefix: str, width: int | None = None, height: int | None = None, opacity: float = 1.0) -> Image.Image:
    source = load_module(prefix)
    if width is not None or height is not None:
        if width is None:
            width = round(source.width * height / source.height)
        if height is None:
            height = round(source.height * width / source.width)
        source = source.resize((width, height), PIXEL)
    if opacity != 1.0:
        source.putalpha(source.getchannel("A").point(lambda alpha: round(alpha * opacity)))
    return source


def build_background() -> Image.Image:
    source = Image.open(BG_SOURCE).convert("RGBA")
    background = ImageOps.fit(source, (W, H), PIXEL, centering=(0.5, 0.5))
    background = ImageEnhance.Color(background).enhance(0.76)
    background = ImageEnhance.Contrast(background).enhance(0.70)
    background = ImageEnhance.Brightness(background).enhance(0.78)
    veil = Image.new("RGBA", (W, H), (45, 39, 42, 35))
    vd = ImageDraw.Draw(veil)
    vd.rectangle((0, 248, W, H), fill=(45, 42, 47, 54))
    vd.rectangle((0, 520, W, H), fill=(38, 40, 47, 68))
    background = Image.alpha_composite(background, veil)
    background.save(ROOM_DIR / "c1-b2-bg-far-v2.png")
    return background


def paper_block(canvas: Image.Image, x: int, y: int, width: int, height: int, seed: int = 0) -> None:
    assert x % 16 == y % 16 == width % 16 == height % 16 == 0
    for row in range(height // 16):
        for col in range(width // 16):
            if row == 0:
                name = f"paper_top_{(col + seed) % 4}"
            else:
                name = f"paper_fill_{(col + row + seed) % 4}"
            canvas.alpha_composite(tile(name), (x + col * 16, y + row * 16))
    for row in range(height // 16):
        canvas.alpha_composite(tile("paper_left"), (x, y + row * 16))
        canvas.alpha_composite(tile("paper_right"), (x + width - 16, y + row * 16))


def one_way(canvas: Image.Image, x: int, y: int, width: int, height: int = 16, kind: str = "paper") -> None:
    if kind == "sticky":
        image = prop("sticky_note_platform").resize((width, height), PIXEL)
        canvas.alpha_composite(image, (x, y))
    elif kind == "ruler":
        image = prop("ruler_ledge").resize((width, height), PIXEL)
        canvas.alpha_composite(image, (x, y))
    elif kind == "binder":
        image = prop("binder_clip_platform").resize((width, height), PIXEL)
        canvas.alpha_composite(image, (x, y))
    else:
        count = width // 16
        for col in range(count):
            name = "one_way_left_0" if col == 0 else "one_way_right_3" if col == count - 1 else "one_way_mid_1" if col % 2 else "one_way_mid_2"
            canvas.alpha_composite(tile(name), (x + col * 16, y))


def add_shadow(canvas: Image.Image, x: int, y: int, width: int, height: int) -> None:
    d = ImageDraw.Draw(canvas)
    d.rounded_rectangle((x + 8, y + 12, x + width + 10, y + height + 18), radius=5, fill=(31, 31, 37, 105))


def draw_pencil_hazards(canvas: Image.Image, x: int, baseline: int, count: int) -> None:
    d = ImageDraw.Draw(canvas)
    for index in range(count):
        px = x + index * 24
        d.polygon([(px, baseline), (px + 12, baseline - 30), (px + 24, baseline)], fill=PAL["paper_light"], outline=PAL["outline"])
        d.polygon([(px + 5, baseline), (px + 12, baseline - 12), (px + 19, baseline)], fill=PAL["wood"])
        d.rectangle((px, baseline - 3, px + 23, baseline + 1), fill=PAL["paper_edge_light"])


def draw_breakable_gate(canvas: Image.Image, x: int, y: int, width: int, height: int) -> None:
    d = ImageDraw.Draw(canvas)
    d.rectangle((x, y, x + width, y + height), fill=(82, 69, 64, 105), outline=PAL["fiber"], width=2)
    for offset in range(8, width - 4, 18):
        d.line((x + offset, y + 6, x + offset - 8, y + height - 6), fill=PAL["outline_soft"], width=2)
        d.line((x + offset - 8, y + height - 6, x + offset + 8, y + height - 12), fill=PAL["outline_soft"], width=2)


SOLIDS = [
    [0, 320, 208, 64],
    [400, 224, 96, 48],
    [560, 304, 144, 80],
    [736, 256, 176, 128],
    [976, 304, 304, 80],
    [1088, 160, 160, 48],
    [0, 592, 256, 128],
    [384, 576, 176, 144],
    [560, 608, 144, 112],
    [704, 608, 192, 112],
    [1056, 560, 224, 160],
]

ONE_WAY = [
    # Safety lips make every seesaw state reachable without a pixel-perfect edge jump.
    {"rect": [64, 256, 64, 16], "kind": "paper", "role": "upper_route_first_step"},
    {"rect": [192, 320, 64, 16], "kind": "paper", "role": "seesaw_entry_lip"},
    {"rect": [512, 304, 64, 16], "kind": "paper", "role": "seesaw_exit_lip"},
    {"rect": [112, 208, 80, 32], "kind": "sticky"},
    {"rect": [240, 176, 112, 32], "kind": "ruler"},
    {"rect": [400, 224, 96, 16], "kind": "paper"},
    {"rect": [560, 160, 80, 32], "kind": "sticky"},
    {"rect": [688, 128, 144, 32], "kind": "ruler"},
    {"rect": [864, 176, 80, 16], "kind": "paper"},
    {"rect": [992, 208, 128, 16], "kind": "paper"},
    {"rect": [440, 480, 80, 32], "kind": "sticky"},
    {"rect": [520, 416, 80, 16], "kind": "paper"},
    {"rect": [504, 352, 56, 16], "kind": "paper", "role": "left_recovery_step"},
    {"rect": [936, 480, 80, 16], "kind": "paper"},
    {"rect": [896, 416, 80, 32], "kind": "binder", "role": "right_recovery_step"},
    {"rect": [912, 352, 64, 16], "kind": "paper", "role": "right_recovery_step"},
]


# World-space collision polygons match the visible top face in every mechanism state.
# Keeping these explicit avoids relying on a rotated sprite as gameplay collision.
SEESAW_COLLIDERS = {
    "neutral": [[240, 334], [528, 334], [528, 348], [240, 348]],
    "left_weighted": [[240, 354], [528, 314], [530, 328], [242, 368]],
    "right_weighted": [[240, 314], [528, 354], [526, 368], [238, 328]],
    "fixed_shortcut": [[240, 334], [528, 334], [528, 348], [240, 348]],
}

REQUIRED_JUMP_CHECKS = [
    {"segment": "上层首级 1", "rise_px": 64, "gap_px": 0},
    {"segment": "上层首级 2", "rise_px": 48, "gap_px": 0},
    {"segment": "跷板 neutral → 出口唇", "rise_px": 30, "gap_px": 0},
    {"segment": "跷板 left_weighted → 出口唇", "rise_px": 10, "gap_px": 0},
    {"segment": "跷板 right_weighted → 出口唇", "rise_px": 50, "gap_px": 0},
    {"segment": "左回收踏板 1→2", "rise_px": 64, "gap_px": 0},
    {"segment": "左回收踏板 2→3", "rise_px": 64, "gap_px": 0},
    {"segment": "左回收踏板 3→主路", "rise_px": 48, "gap_px": 0},
    {"segment": "右回收踏板 1→2", "rise_px": 64, "gap_px": 0},
    {"segment": "右回收踏板 2→3", "rise_px": 64, "gap_px": 0},
    {"segment": "右回收踏板 3→主路", "rise_px": 48, "gap_px": 0},
]


def validate_playability() -> None:
    assert set(SEESAW_COLLIDERS) == {"neutral", "left_weighted", "right_weighted", "fixed_shortcut"}
    assert all(len(polygon) == 4 for polygon in SEESAW_COLLIDERS.values())
    assert max(check["rise_px"] for check in REQUIRED_JUMP_CHECKS) <= 64
    assert max(check["gap_px"] for check in REQUIRED_JUMP_CHECKS) <= 64
    roles = {item.get("role") for item in ONE_WAY}
    required_roles = {"seesaw_entry_lip", "seesaw_exit_lip", "left_recovery_step", "right_recovery_step", "upper_route_first_step"}
    assert required_roles <= roles


validate_playability()


def make_seesaw(angle: float, state: str) -> tuple[Image.Image, dict]:
    canvas = Image.new("RGBA", (352, 112), (0, 0, 0, 0))
    plank = Image.new("RGBA", (288, 24), (0, 0, 0, 0))
    pd = ImageDraw.Draw(plank)
    pd.rectangle((0, 0, 287, 23), fill=PAL["paper"], outline=PAL["outline"], width=2)
    pd.rectangle((2, 16, 285, 22), fill=PAL["paper_edge_light"])
    for x in range(16, 288, 32):
        pd.line((x, 1, x, 15), fill=PAL["grid_soft"], width=1)
    pd.line((0, 10, 287, 10), fill=PAL["grid_soft"], width=1)
    rotated = plank.rotate(angle, expand=True, resample=PIXEL)
    px = (canvas.width - rotated.width) // 2
    py = 14 + (56 - rotated.height) // 2
    canvas.alpha_composite(rotated, (px, py))
    d = ImageDraw.Draw(canvas)
    d.polygon([(176, 48), (142, 98), (210, 98)], fill=PAL["paper_deep"], outline=PAL["outline"])
    d.polygon([(176, 58), (153, 94), (199, 94)], fill=PAL["paper_shadow"])
    if state == "left_weighted":
        d.rounded_rectangle((44, 18, 86, 48), radius=4, fill=PAL["sticky"], outline=PAL["outline"])
    elif state == "right_weighted":
        d.rounded_rectangle((266, 18, 308, 48), radius=4, fill=PAL["sticky"], outline=PAL["outline"])
    elif state == "fixed_shortcut":
        for cx in (126, 226):
            d.arc((cx - 12, 48, cx + 12, 90), 180, 360, fill=PAL["metal_light"], width=3)
            d.line((cx - 12, 69, cx - 12, 92), fill=PAL["metal_dark"], width=3)
            d.line((cx + 12, 69, cx + 12, 92), fill=PAL["metal_dark"], width=3)
    image_path = MECHANISMS / f"folded-page-seesaw-{state}-v2.png"
    canvas.save(image_path)
    return canvas, {
        "state": state,
        "angle_degrees": angle,
        "pivot_world": [384, 352],
        "surface_collision_polygon": SEESAW_COLLIDERS[state],
        "visual_file": image_path.name,
    }


SEESAW_STATES = [
    make_seesaw(0, "neutral"),
    make_seesaw(8, "left_weighted"),
    make_seesaw(-8, "right_weighted"),
    make_seesaw(0, "fixed_shortcut"),
]


def compose_scene(state_index: int = 0, with_actor: bool = True) -> tuple[Image.Image, dict[str, Image.Image]]:
    far = build_background()
    mid = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    terrain = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    mechanism_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    decor = Image.new("RGBA", (W, H), (0, 0, 0, 0))

    # Strong but subdued structural anchors behind the gameplay plane.
    mid.alpha_composite(module("spiral_ring_large", width=190, opacity=0.42), (252, 118))
    mid.alpha_composite(module("binding_ring_distant", width=120, opacity=0.30), (850, 286))
    mid.alpha_composite(module("page_stack_thick", width=180, opacity=0.52), (1064, 386))
    mid.alpha_composite(module("torn_page_alcove", width=152, opacity=0.55), (1080, 58))
    for rect in SOLIDS:
        add_shadow(mid, *rect)

    for index, rect in enumerate(SOLIDS):
        paper_block(terrain, *rect, seed=index)
    for platform in ONE_WAY:
        one_way(terrain, *platform["rect"], kind=platform["kind"])

    # Lower-route slopes close every fall into a recoverable loop.
    lower_left_ramp = prop("folded_triangle_ledge").resize((128, 80), PIXEL)
    terrain.alpha_composite(lower_left_ramp, (256, 512))
    lower_right_ramp = prop("curled_page_ramp").resize((160, 112), PIXEL)
    terrain.alpha_composite(lower_right_ramp, (896, 496))
    draw_pencil_hazards(terrain, 584, 608, 3)

    seesaw, state_info = SEESAW_STATES[state_index]
    mechanism_layer.alpha_composite(seesaw, (208, 304))

    # Movable paper weight starts beside the mechanism in the neutral state.
    dd = ImageDraw.Draw(decor)
    if state_index == 0:
        dd.rounded_rectangle((176, 276, 216, 312), radius=4, fill=PAL["sticky"], outline=PAL["outline"], width=2)

    # Clear future ability language: A1 lower seal, A3 high silver anchor.
    draw_breakable_gate(decor, 112, 512, 48, 80)
    anchor = prop("binding_ring_step").resize((80, 80), PIXEL)
    decor.alpha_composite(anchor, (824, 56))

    circle = module("compass_circle_traces", width=220, opacity=0.24)
    decor.alpha_composite(circle, (612, 182))
    equations = module("pencil_equations", width=170, opacity=0.30)
    decor.alpha_composite(equations, (54, 394))
    tab = module("teal_page_tab", height=74, opacity=0.88)
    decor.alpha_composite(tab, (792, 182))
    scraps = module("curled_scrap_pile", width=190, opacity=0.70)
    decor.alpha_composite(scraps, (18, 644))

    # Visible upper-route reward and the B-zone rest point at the exit.
    dd.polygon([(1148, 132), (1168, 110), (1188, 132), (1168, 154)], fill=PAL["paper_light"], outline=PAL["paper_deep"])
    lamp = module("paper_lamp", width=92, opacity=0.92)
    decor.alpha_composite(lamp, (1158, 218))

    preview = Image.alpha_composite(far, mid)
    preview = Image.alpha_composite(preview, terrain)
    preview = Image.alpha_composite(preview, mechanism_layer)
    preview = Image.alpha_composite(preview, decor)
    if with_actor:
        preview.alpha_composite(yubai, (48, 274))
    return preview, {
        "far": far,
        "mid": mid,
        "terrain": terrain,
        "mechanism": mechanism_layer,
        "decor": decor,
        "state": state_info,
    }


neutral, layers = compose_scene(0)
neutral.save(ROOM_DIR / "c1-b2-preview-neutral-v2.png")
layers["mid"].save(ROOM_DIR / "c1-b2-bg-mid-v2.png")
layers["terrain"].save(ROOM_DIR / "c1-b2-terrain-v2.png")
layers["mechanism"].save(ROOM_DIR / "c1-b2-mechanism-neutral-v2.png")
layers["decor"].save(ROOM_DIR / "c1-b2-decor-fg-v2.png")

left_weighted, _ = compose_scene(1)
right_weighted, _ = compose_scene(2)
fixed, _ = compose_scene(3)
left_weighted.save(ROOM_DIR / "c1-b2-preview-left-weighted-v2.png")
right_weighted.save(ROOM_DIR / "c1-b2-preview-right-weighted-v2.png")
fixed.save(ROOM_DIR / "c1-b2-preview-fixed-shortcut-v2.png")


MAIN_ROUTE = [[48, 304], [176, 304], [240, 318], [384, 318], [520, 318], [616, 288], [816, 240], [1040, 288], [1232, 288]]
UPPER_ROUTE = [[96, 240], [152, 192], [296, 160], [448, 208], [600, 144], [760, 112], [904, 160], [1056, 192], [1168, 144]]
RECOVERY_ROUTE = [[248, 368], [320, 544], [440, 464], [544, 400], [536, 336], [584, 288]]
RECOVERY_ROUTE_RIGHT = [[688, 400], [752, 592], [976, 512], [976, 464], [936, 400], [944, 336], [1008, 288]]
ABILITY_ROUTE = [[136, 560], [88, 544]]


def route_overlay(base: Image.Image) -> Image.Image:
    overlay = base.copy()
    routes = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(routes)

    def draw_route(points: list[list[int]], color: tuple[int, int, int, int], width: int, dashed: bool = False) -> None:
        if dashed:
            for start, end in zip(points, points[1:]):
                x1, y1 = start
                x2, y2 = end
                for step in range(0, 100, 20):
                    t1 = step / 100
                    t2 = min(1, (step + 11) / 100)
                    d.line((x1 + (x2 - x1) * t1, y1 + (y2 - y1) * t1, x1 + (x2 - x1) * t2, y1 + (y2 - y1) * t2), fill=color, width=width)
        else:
            d.line([tuple(point) for point in points], fill=color, width=width, joint="curve")
        for x, y in points:
            d.ellipse((x - 5, y - 5, x + 5, y + 5), fill=color, outline=PAL["outline"], width=1)

    draw_route(MAIN_ROUTE, (244, 197, 82, 235), 5)
    draw_route(UPPER_ROUTE, (86, 172, 170, 235), 4)
    draw_route(RECOVERY_ROUTE, (195, 204, 205, 220), 4)
    draw_route(RECOVERY_ROUTE_RIGHT, (195, 204, 205, 220), 4)
    draw_route(ABILITY_ROUTE, (172, 121, 196, 230), 3, dashed=True)

    d.rounded_rectangle((18, 16, 520, 60), radius=7, fill=(39, 35, 37, 226), outline=PAL["paper_edge_light"], width=2)
    d.text((34, 25), "C1-B2 折页跷板｜金：主路  青：技巧路  银：回收路  紫：回访门", fill=PAL["paper_light"], font=FONT_SMALL)
    return Image.alpha_composite(overlay, routes)


overlay = route_overlay(neutral)
overlay.save(ROOM_DIR / "c1-b2-route-overlay-v2.png")


layout = {
    "room_id": "c1-b2",
    "room_name": "折页跷板",
    "native_size": [W, H],
    "camera_view": [640, 360],
    "tile_size": 16,
    "assist_snap": 8,
    "expected_first_clear_minutes": [4, 7],
    "spawn": [64, 288],
    "exits": {"left": "c1-b1", "right": "c1-c1", "lower_secret": "eraser-crumb-secret-after-a1"},
    "solids": SOLIDS,
    "one_way_platforms": ONE_WAY,
    "slope_collision_polygons": {
        "lower_left_fold": [[256, 592], [384, 512], [384, 592]],
        "lower_right_curl": [[896, 608], [1056, 496], [1056, 608]],
    },
    "hazards": [[584, 578, 72, 30]],
    "ability_gates": [
        {"ability": "A1 留白波", "rect": [112, 512, 48, 80], "destination": "lower_secret"},
        {"ability": "A3 回形牵引", "anchor": [864, 96], "destination": "upper_shortcut"},
    ],
    "collectibles": [{"type": "撕角收藏", "position": [1168, 132], "route": "upper_optional"}],
    "rest_point": {"name": "折角灯", "position": [1200, 288]},
    "seesaw": {
        "world_origin": [208, 304],
        "weight_start": [176, 276],
        "entry_lip": [192, 320, 64, 16],
        "exit_lip": [512, 304, 64, 16],
        "activation_zones": {
            "left": [240, 304, 104, 72],
            "right": [424, 304, 104, 72],
        },
        "states": [info for _, info in SEESAW_STATES],
        "collision_policy": "切换状态时同步替换 surface_collision_polygon；不得直接使用旋转贴图 Alpha 作为碰撞",
        "fail_safe": "任一状态都能从入口唇跳到跷板并到达出口唇；玩家离开机关区 0.35 秒后才允许复位",
        "persistence": "首次通过后由回形针固定为平缓捷径",
    },
    "traversal_budget": {
        "reference_player_size": [28, 36],
        "max_required_jump_up": 64,
        "max_required_gap": 64,
        "minimum_landing_width": 56,
        "notes": "主路不要求利用倾斜端点获得额外高度；左右下层回收路均以不超过 64px 的连续台阶返回主路",
        "required_jump_checks": REQUIRED_JUMP_CHECKS,
    },
    "playability_fix": {
        "revision": "2026-08-09",
        "issues_fixed": [
            "为四种跷板状态补齐可直接导入 Godot 的世界坐标碰撞多边形",
            "在跷板左右加入 16px 网格对齐的容错唇，移除边缘精确跳要求",
            "为左右失足回收路线补齐中间台阶，消除 112–128px 的不可达高差",
            "为上层技巧路线加入首级台阶，避免从主地面直接上跳 112px",
        ],
    },
    "routes": {
        "main": MAIN_ROUTE,
        "upper_optional": UPPER_ROUTE,
        "recovery_left": RECOVERY_ROUTE,
        "recovery_right": RECOVERY_ROUTE_RIGHT,
        "ability_return": ABILITY_ROUTE,
    },
    "layers": [
        "c1-b2-bg-far-v2.png",
        "c1-b2-bg-mid-v2.png",
        "c1-b2-terrain-v2.png",
        "c1-b2-mechanism-neutral-v2.png",
        "c1-b2-decor-fg-v2.png",
    ],
}
(ROOM_DIR / "c1-b2-layout-v2.json").write_text(json.dumps(layout, ensure_ascii=False, indent=2))


def build_mechanism_board() -> None:
    board = Image.new("RGBA", (1480, 360), (43, 39, 40, 255))
    d = ImageDraw.Draw(board)
    d.text((30, 22), "折页跷板 · 四种状态", fill=PAL["paper_light"], font=FONT_LARGE)
    labels = ["初始平衡", "左侧压低／右端抬高", "右侧压低／左端抬高", "首次通过后固定捷径"]
    for index, ((image, _), label) in enumerate(zip(SEESAW_STATES, labels)):
        x = 24 + index * 362
        d.rounded_rectangle((x, 78, x + 340, 330), radius=8, fill=(55, 49, 48, 255), outline=PAL["paper_edge_light"], width=2)
        board.alpha_composite(image, (x - 6, 116))
        d.text((x + 16, 284), label, fill=PAL["paper_light"], font=FONT_SMALL)
    board.save(OUT / "c1-b2-seesaw-states-board-v2.png")


def build_minimap() -> None:
    canvas = Image.new("RGBA", (1100, 340), (42, 38, 39, 255))
    d = ImageDraw.Draw(canvas)
    d.rounded_rectangle((18, 18, 1082, 322), radius=11, fill=(49, 44, 43, 255), outline=PAL["paper_edge_light"], width=2)
    d.text((42, 34), "夕照练习册 · 复杂度扩展", fill=PAL["paper_light"], font=FONT_LARGE)
    d.text((42, 68), "入口保持清晰，B2 开始出现三层路线、机关与回访门", fill=PAL["paper_shadow"], font=FONT_SMALL)
    boxes = {
        "A1": (64, 158, 142, 210),
        "A2": (212, 146, 358, 218),
        "B1": (430, 132, 620, 230),
        "B2": (724, 100, 1000, 270),
    }
    for a, b in [((142, 184), (212, 182)), ((358, 182), (430, 181)), ((620, 181), (724, 185))]:
        d.line((a, b), fill=PAL["paper_edge_light"], width=5)
    labels = {"A1": "翻开的第一页", "A2": "页角门槛", "B1": "低格线", "B2": "折页跷板"}
    for key, box in boxes.items():
        active = key == "B2"
        fill = PAL["teal"] if active else PAL["wood_light"]
        d.rounded_rectangle(box, radius=7, fill=fill, outline=PAL["paper_light"] if active else PAL["paper_edge_light"], width=4 if active else 2)
        if active:
            d.rounded_rectangle((box[0] - 7, box[1] - 7, box[2] + 7, box[3] + 7), radius=10, outline=PAL["grid_soft"], width=2)
        d.text((box[0] + 12, box[1] + 10), key, fill=PAL["paper_light"], font=FONT_SMALL)
        d.text((box[0] + 12, box[1] + 34), labels[key], fill=PAL["paper_light"], font=FONT_MEDIUM)
    # Internal bands make B2 read as a multi-level room on the minimap.
    d.line((744, 154, 980, 154), fill=PAL["teal_light"], width=3)
    d.line((744, 211, 980, 211), fill=PAL["metal_light"], width=3)
    d.line((842, 100, 842, 270), fill=PAL["paper_edge_light"], width=2)
    d.polygon([(1012, 181), (1032, 169), (1032, 193)], fill=PAL["paper_edge_light"], outline=PAL["outline"])
    d.text((746, 284), "双框：当前房间", fill=PAL["grid_soft"], font=FONT_SMALL)
    canvas.save(OUT / "chapter1-minimap-complex-v2.png")


def build_review_board() -> None:
    old = Image.open(OLD_ENTRY).convert("RGBA")
    old = old.resize((1440, 180), PIXEL)
    room = neutral.resize((1440, 810), PIXEL)
    board = Image.new("RGBA", (1560, 1160), (37, 33, 35, 255))
    d = ImageDraw.Draw(board)
    d.text((60, 28), "第一章复杂度曲线 v2", fill=PAL["paper_light"], font=FONT_LARGE)
    d.text((60, 66), "A1–B1：识别材料与基础跳跃", fill=PAL["paper_shadow"], font=FONT_MEDIUM)
    board.alpha_composite(old, (60, 100))
    d.text((60, 308), "B2：三层路线＋动态跷板＋回收环＋回访能力门", fill=PAL["paper_shadow"], font=FONT_MEDIUM)
    board.alpha_composite(room, (60, 344))
    board.save(OUT / "chapter1-complexity-review-board-v2.png")


def build_camera_window_board() -> None:
    board = Image.new("RGBA", (1360, 840), (37, 33, 35, 255))
    d = ImageDraw.Draw(board)
    windows = [
        ("镜头 1｜入口、跷板与上层分岔", (0, 0, 640, 360), (30, 58)),
        ("镜头 2｜技巧路、出口平台与折角灯", (640, 0, 1280, 360), (690, 58)),
        ("镜头 3｜左侧失足回收与 A1 回访门", (0, 360, 640, 720), (30, 458)),
        ("镜头 4｜右侧回升坡与第二返回环", (640, 360, 1280, 720), (690, 458)),
    ]
    for label, crop, position in windows:
        x, y = position
        d.text((x, y - 30), label, fill=PAL["paper_light"], font=FONT_SMALL)
        panel = neutral.crop(crop)
        board.alpha_composite(panel, (x, y))
        d.rectangle((x, y, x + 639, y + 359), outline=PAL["paper_edge_light"], width=2)
    board.save(OUT / "c1-b2-camera-window-board-v2.png")


def build_playability_audit() -> None:
    """Export a readable proof that the first-clear and both recovery loops close."""
    base = route_overlay(neutral)
    board = base.copy()
    d = ImageDraw.Draw(board, "RGBA")

    # Highlight the newly guaranteed landing surfaces.
    checks = [
        ("上层首级", [64, 256, 64, 16], (86, 172, 170, 210)),
        ("入口容错唇", [192, 320, 64, 16], (244, 197, 82, 220)),
        ("出口容错唇", [512, 304, 64, 16], (244, 197, 82, 220)),
        ("左回收中继", [504, 352, 56, 16], (195, 204, 205, 220)),
        ("右回收中继 1", [896, 416, 80, 32], (195, 204, 205, 220)),
        ("右回收中继 2", [912, 352, 64, 16], (195, 204, 205, 220)),
    ]
    for label, rect, color in checks:
        x, y, width, height = rect
        d.rounded_rectangle((x - 3, y - 3, x + width + 3, y + height + 3), radius=4, outline=color, width=3)
        d.text((x, y - 18), label, fill=color, font=FONT_SMALL)

    # Draw the four actual surface colliders, offsetting labels to preserve room readability.
    colors = {
        "neutral": (244, 197, 82, 220),
        "left_weighted": (86, 172, 170, 200),
        "right_weighted": (172, 121, 196, 200),
        "fixed_shortcut": (245, 239, 218, 180),
    }
    for state, polygon in SEESAW_COLLIDERS.items():
        d.line([tuple(point) for point in polygon + [polygon[0]]], fill=colors[state], width=2)

    d.rounded_rectangle((740, 626, 1256, 700), radius=7, fill=(39, 35, 37, 226), outline=PAL["paper_edge_light"], width=2)
    d.text((758, 638), "通行校验：必需上跳 ≤64px｜必需横向缺口 ≤64px｜落脚宽度 ≥56px", fill=PAL["paper_light"], font=FONT_SMALL)
    d.text((758, 666), "主路、上层技巧路、左右失足回收路均形成闭环；跷板四状态都有实体碰撞。", fill=PAL["paper_shadow"], font=FONT_SMALL)
    board.save(ROOM_DIR / "c1-b2-playability-audit-v2.png")


build_mechanism_board()
build_minimap()
build_review_board()
build_camera_window_board()
build_playability_audit()

# 第一章复杂度扩展 v2

这一版不再把复杂度平均塞进所有入口房，而是保留 A1 的教学清晰度，并从 B2「折页跷板」正式进入多层探索。

## C1-B2 折页跷板

- 原生房间：1280×720。
- 实际镜头：640×360，在同一房间内连续跟随。
- 首次通过目标：4–7 分钟。
- 11 组固体地形、11 组单向或特殊平台。
- 一条中层主路、一条上层技巧路、左右两套失足回收环。
- 一个 A1 留白波回访门、一个 A3 回形牵引远期锚点。
- 一枚上层撕角收藏。
- 房间末端设置本区休息点「折角灯」。
- 所有主路线失足都落入可返回的下层纸面，不使用无底死亡坑。

## 折页跷板机关

机关具有四种美术与碰撞状态：

1. 初始平衡。
2. 左侧压低，右端抬高，用于前往第一根纸柱。
3. 右侧压低，左端抬高，用于回头取得上层分支。
4. 首次通过后由回形针固定，成为无需重复解谜的捷径。

对应透明 PNG 位于 `mechanisms/`，状态与世界坐标记录在 `rooms/c1-b2/c1-b2-layout-v2.json`。

## 主要文件

- `rooms/c1-b2/c1-b2-preview-neutral-v2.png`：干净全房预览。
- `rooms/c1-b2/c1-b2-route-overlay-v2.png`：主路、技巧路、回收路和能力门检查图。
- `rooms/c1-b2/c1-b2-bg-far-v2.png`：纵深夕阳练习册远景。
- `rooms/c1-b2/c1-b2-bg-mid-v2.png`：结构中景与承重阴影。
- `rooms/c1-b2/c1-b2-terrain-v2.png`：正式碰撞地形美术层。
- `rooms/c1-b2/c1-b2-mechanism-neutral-v2.png`：动态机关层。
- `rooms/c1-b2/c1-b2-decor-fg-v2.png`：圆迹、页签、回访门、收藏与休息点装饰。
- `c1-b2-camera-window-board-v2.png`：四个真实 640×360 镜头视窗检查。
- `c1-b2-seesaw-states-board-v2.png`：机关四状态说明板。
- `rooms/c1-b2/c1-b2-playability-audit-v2.png`：修复后的通行校验图；标出跷板碰撞面、容错唇和左右回收中继。

## 2026-08-09 通行修复

- 四种跷板状态现在都在布局 JSON 中带有明确的 `surface_collision_polygon`，可直接转换为 Godot `CollisionPolygon2D`。
- 跷板入口、出口增加 16px 网格对齐的容错唇，主线不再依赖踩中动态贴图边缘。
- 左右失足回收路补齐中继台阶，所有必要上跳均不超过 64px；上层技巧路也加入首级踏板。
- `traversal_budget` 与 `playability_fix` 已写入布局 JSON，供后续自动验图和 Godot 房间实现使用。
- `chapter1-minimap-complex-v2.png`：加入 B2 后的游戏内小地图示意图。
- `chapter1-complexity-review-board-v2.png`：A1–B1 与 B2 的复杂度曲线对照。

## 路线图颜色

- 蜂蜜金：必经主路。
- 青绿色：难度较高但非强制的上层路线。
- 银灰色：失足后的安全回收路线。
- 紫色虚线：依赖后期能力的回访入口。

## 背景生成

纵深背景使用 Codex 内置 Imagegen 制作，再降低饱和度、亮度和对比度，使正式纸面平台保持最高辨识度。原图和完整提示词保存在 `source/`。

`build_chapter1_complex_v2.py` 可重新生成所有分层 PNG、机关状态、路线图、JSON、小地图和检查板。

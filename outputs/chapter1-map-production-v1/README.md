# 第一章「夕照练习册」地图生产 v1

本批开始把前期房间规划落实为真正可拆层的地图图像。当前完成入口段三间连续房：

1. `C1-A1 翻开的第一页`：640×360，安全开场、房间切换教学和第一处单向纸条。
2. `C1-A2 页角门槛`：960×360，两段基础跳跃、便签高路和两处安全回收纸面。
3. `C1-B1 低格线`：1280×360，主路线、上层可选挑战和下层失足回收路线并存。

三间房首尾相接后的原生跨度为 2880×360。

## 快速查看

- `chapter1-entry-continuous-map-v1.png`：三间房的无标注连续地图。
- `chapter1-entry-continuous-routes-v1.png`：路线检查版。蜂蜜金为主线，青绿为可选挑战，银灰为失足回收。
- `chapter1-entry-production-board-v1.png`：三间完整房间的纵向审阅板。
- `chapter1-entry-minimap-v1.png`：这段地图对应的游戏内小地图示意图。
- `chapter1-environment-modules-preview-v1.png`：本批新增的十六类环境模块总览。

## 房间文件结构

每个 `rooms/<房间 ID>/` 文件夹包含：

- `bg-far`：夕阳教室与窗外学校远景。
- `bg-mid`：装订环、纸页堆、页角门洞和结构阴影。
- `terrain`：真正影响行走与跳跃的纸面、平台和危险物。
- `decor-fg`：圆迹、草稿痕、页签和碎纸等前景装饰。
- `preview`：上述图层合成后的干净场景；余白只作为比例参考出现。
- `route-overlay`：策划路线检查图，不应导入正式游戏。
- `layout.json`：房间尺寸、出生点、固体矩形、单向平台、危险区、出口和图层文件名。

所有可行走结构使用 16×16 主网格；页底和便签使用 8×8 辅助吸附。预览中的余白不在任何正式图层 PNG 内。

## 新增背景和模块

- `backgrounds/chapter1-sunset-classroom-far-2880x360-v1.png`：覆盖整个入口段的夕阳教室远景。
- `modules/`：十六个透明环境模块和对应 JSON 清单，包括窗框、窗台、大小装订环、叠页、撕裂纸墙、页角门洞、红色页边线、纸灯、撕角壁龛、算式痕、圆迹、橡皮屑、青色页签、桌边阴影和卷纸堆。
- `source/`：Imagegen 原图、透明化模块表和完整提示词。

本批使用内置 Imagegen 生成远景与模块概念，随后以本地透明化、裁切和严格网格绘制整理成项目文件。完整提示词见 `source/imagegen-prompts-v1.md`。

## Pixel Studio

- `pixel-studio/chapter1-entry-continuous-map-v1.pixelstudio.tmp`：2880×360、单图层的可恢复 Pixel Studio 工程载荷。
- `pixel-studio/pixel-studio-project-before-entry-map-v1.backup.tmp`：尝试载入前保存的当前应用工程备份。

系统没有允许自动覆盖 Pixel Studio 应用目录中的 `Project.tmp`，因此本批没有强制替换用户当前工程。PNG 与 `.pixelstudio.tmp` 均已完成尺寸和结构验证；如需在应用里加载，需要用户明确授权替换已经备份的应用工程文件。

## 下一批衔接

下一步应绘制 `C1-B2 折页跷板`（1280×720）与 `C1-C1 银环井`（640×720）：

- B2 承担本章第一间真正三层跳跳乐房，加入折页跷板、上层尺面收藏和下层回收坡。
- C1 承担纵向下落与装订环地标，需要新增练习册背页、打孔纸壁、纵向环柱和柔软叠页底部模块。
- B2 末端放置本章第一个休息点「折角灯」，之后再进入银环井。

`build_chapter1_entry_rooms.py` 可重新生成本批全部房间图层、模块切片、路线图、小地图和 JSON 数据。

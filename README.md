# 校园文具的觉醒

一款以放学后校园文具世界为舞台的横版动作探索游戏。玩家操纵由橡皮屑聚合而成的「余白」，在连续的类银河恶魔城地图中探索、解谜并唤醒因考试压力而失控的文具伙伴。

## 当前内容

- 第一章「夕照练习册」完整地图生产包：14 个房间。
- 640×360 世界内部画面，16×16 基础 Tile，8×8 辅助吸附。
- Godot 4.7.1 Stable + GDScript 目标规格。
- 房间预览、路线图、小地图、分层 PNG、机关素材与布局 JSON。
- 余白、Boss「弧」及相关动画与美术实验素材。

## 主要目录

- `outputs/chapter1-complete-production-v5/`：第一章完整生产包与说明。
- `outputs/chapter1-map-production-v1/`：第一章入口区域。
- `outputs/chapter1-map-production-v2-complex/`：折页跷板房间及通行修复。
- `outputs/chapter1-map-production-v3-silver-ring-well/`：银环井。
- `outputs/chapter1-map-production-v4-page-spine-back/`：页脊背面。
- `outputs/map-assets-v2/`：当前地图构成素材。
- `work/assets/`：角色、Boss、动画和 Pixel Studio 原始素材。

## 第一章入口

完整房间清单、文件结构、Godot 落地说明及校验结果见：

- [`outputs/chapter1-complete-production-v5/README.md`](outputs/chapter1-complete-production-v5/README.md)
- [`outputs/chapter1-complete-production-v5/VALIDATION.md`](outputs/chapter1-complete-production-v5/VALIDATION.md)

## 生成地图

主要地图包均保留构建脚本。例如重新生成完整第一章：

```bash
python3 outputs/chapter1-complete-production-v5/build_chapter1_complete_v5.py
```

生成脚本需要 Python 3 与 Pillow。

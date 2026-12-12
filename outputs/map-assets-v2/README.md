# 夕照练习册 · 地图构成素材第二批

本文件夹集中保存第二批可复用地图素材、数据清单、Pixel Studio 工程和验证图。

## 正式游戏素材

- `paper-terrain-tileset-16-v1.png`：256×256 RGBA 地形图集，严格使用 16×16 单元格。
- `paper-terrain-tileset-16-v1.json`：112 个地形格的名称、图集坐标和碰撞建议。
- `paper-platform-props-v1.png`：512×512 RGBA 平台与文具物件图集，按 16 像素主网格、8 像素辅助网格摆放。
- `paper-platform-props-v1.json`：16 个物件的裁切矩形、碰撞类型和吸附规格。
- `palette-v1.json`：本批素材使用的纸张、网格、木色、轮廓和强调色。

地形内容包括：纸面填充、上下左右边缘、内外角、纸张厚度、台阶、斜面、折角、撕边、单向薄平台、便签平台、裂痕、纸纤维缝、可擦草稿、圆规圆痕和错误红叉。

物件内容包括：纸条平台、厚练习册台、折页斜坡、卷页弹跳坡、便签台、下垂纸桥、练习册堆、装订平台、铅笔桥、木尺台、橡皮块、回形针踏点、长尾夹台、青色本册堆、装订环和纸页帐篷。

## 检查与预览

- `paper-terrain-repeat-test-v1.png`：纸面连续平铺、撕边和薄平台拼接测试。
- `map-assets-v2-preview.png`：TileSet、物件图集和拼接测试总览。
- `pixel-studio-terrain-proof-v1.png`：地形工程在 Pixel Studio 中成功打开的验证图。
- `pixel-studio-platform-props-proof-v1.png`：物件工程在 Pixel Studio 中成功打开的验证图。

检查结果：两张正式 PNG 都有透明通道；地形单元严格为 16×16；纸面填充连续平铺无断缝；两个 Pixel Studio 工程均已成功载入。

## Pixel Studio 工程

- `paper-terrain-tileset-16-v1.pixelstudio.tmp`
- `paper-platform-props-v1.pixelstudio.tmp`
- `pixel-studio-project-before-map-assets-v2.backup.tmp`：载入本批素材前的用户工程备份，不要覆盖。

`.pixelstudio.tmp` 是可恢复、可继续编辑的 Pixel Studio 工程载荷。需要手动载入时，先退出 Pixel Studio，备份应用的 `Project.tmp`，再以目标工程替换它。

## Imagegen 概念源

- `platform-props-imagegen-source-v1.png`：内置 Imagegen 生成的第二批风格概念板。
- `platform-props-imagegen-transparent-v1.png`：去除洋红色键色后的透明版本。

生成模式：内置 Imagegen，风格概念工作流。

最终提示词摘要：以第一批地图素材为风格、色板和材质参考，绘制正交 2D 像素风平台物件表；严格包含十二类物件——纸条、厚网格纸台、折纸三角台、卷页坡、便签台、下垂纸桥、铅笔桥、木尺、回形针、长尾夹、青白橡皮和练习册堆；4×3 排列、硬边像素、暖色校园文具质感、纯洋红键色背景、无文字、无角色、无 UI、无透视。

## 重新生成

`build_map_assets_v2.py` 可从固定色板重新生成两张正式图集、JSON 清单、拼接测试和总览图。正式项目导入 Godot 时建议：纹理过滤设为 Nearest、关闭 mipmaps、TileSet 单元格设为 16×16；曲线坡与装订环使用 8×8 辅助吸附并配置独立碰撞多边形。

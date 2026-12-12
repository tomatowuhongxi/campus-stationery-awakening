# 夕照练习册地图素材 v1

## 当前阶段

第一批“纸张基础地形＋静态平台”造型母版已经完成并导入 Pixel Studio。

- 母版画布：1280×1280 RGBA
- 正式基础网格：16×16
- 辅助吸附网格：8×8
- 视觉风格：奶油纸面、浅蓝格线、蜂蜜色纸边、暖棕轮廓、低饱和青色点缀
- 当前用途：造型确认、调色、像素清理与正式 TileSet 切分
- 当前状态：不可直接作为 Godot TileSet 使用；仍需逐项对齐 16×16 网格

## 文件

- `sunset-paper-platforms-source-v1.png`：imagegen 原始洋红抠图母版
- `sunset-paper-platforms-transparent-v1.png`：去除抠图背景的透明原图
- `sunset-paper-platforms-board-1280-v1.png`：Pixel Studio 使用的 1280×1280 透明画布
- `sunset-paper-platforms-v1.pixelstudio.tmp`：可恢复的 Pixel Studio 工程
- `pixel-studio-project-before-map-assets-v1.backup.tmp`：导入前的 Pixel Studio 项目备份
- `pixel-studio-paper-platforms-proof-v1.png`：Pixel Studio 实机显示验证图

## 母版内容

共约 32 个独立造型模块：

1. 方格纸普通地面
2. 厚纸地面
3. 左右垂直边
4. 外转角和内转角
5. 凹槽地形
6. 厚纸柱
7. 1:1 与 2:1 纸坡
8. 折页三角坡
9. 卷起纸角坡
10. 四种长度的撕纸边
11. 单向薄纸条
12. 三种长度的纸平台
13. 叠放练习册平台
14. 折页悬台
15. 便签平台
16. 下垂纸桥
17. 铅笔桥
18. 尺子平台
19. 回形针踏点
20. 长尾夹平台
21. 橡皮块平台

## 下一步切分

下一轮应在 Pixel Studio 中拆为两套正式图集：

### `paper-terrain-tileset-16-v1.png`

- 建议画布：256×256
- 所有接缝严格落在 16 像素边界
- 地面、墙面、内外角、厚度和斜坡使用统一纸边高度
- 至少准备三种无缝表面变化

### `paper-platform-props-v1.png`

- 建议画布：512×512
- 平台宽高使用 16 像素倍数
- 斜坡与卷页允许使用 8 像素辅助吸附
- 铅笔、尺子、回形针和长尾夹保持独立透明模块

完成切分后，再制作动态平台、基础危险物和机关。

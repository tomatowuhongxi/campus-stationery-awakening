# 第一章入口地图 · Imagegen 提示词 v1

生成方式：Codex 内置 Imagegen。

## 1. 夕阳教室远景

```text
Use case: stylized-concept
Asset type: tileable far-background module for a native 640x360 side-scrolling pixel-art game
Primary request: Paint a background-only view of the after-school classroom seen from inside an opened mathematics exercise book on the third-row desk. This will be the reusable far parallax layer for Chapter 1, Sunset Exercise Book.
Input images: Image 1 is the primary style, palette, pixel density, sunset lighting, classroom-window and school-building reference. Image 2 is the Chapter 1 environment reference for workbook scale and framing. Match their handcrafted pixel clusters and warm restrained palette, but do not copy their gameplay layout.
Scene/backdrop: large classroom window grid across the upper two thirds; orange sunset sky; simplified school building and treetops outside; dark warm-brown window mullions; a thin distant edge of the desk and softly stacked exercise-book silhouettes at the bottom. Add subtle airborne paper dust and one broad diagonal sunbeam. No playable foreground platforms.
Style/medium: authentic low-resolution pixel art for a native 640x360 game viewport, crisp stepped silhouettes, deliberate pixel clusters, hard-edged flat shading, no smooth vector gradients, no painterly blur, no fake scanlines.
Composition/framing: orthographic wide 16:9 side view; background-only; the lower 42 percent must stay comparatively low contrast and uncluttered so gameplay layers remain readable. Make the left and right edges visually compatible for reuse behind adjacent rooms; avoid unique edge objects.
Lighting/mood: honey-orange late-afternoon sunlight, cream highlights, muted terracotta school walls, gray-blue shadow accents, warm but slightly pressurized quiet.
Constraints: no characters, no enemies, no platforms, no UI, no text, no symbols, no close-up stationery props, no red ink, no boss, no watermark. Keep all visual detail behind the gameplay plane.
```

## 2. 缺失环境模块表

```text
Use case: stylized-concept
Asset type: transparent-ready modular pixel-art environment prop sheet for Chapter 1 of a side-scrolling game
Primary request: Create a clean production reference sheet of additional reusable scenery modules needed to build the Sunset Exercise Book entrance rooms. Match the handcrafted pixel-art style, warm palette, graph-paper material and readable silhouettes of the references.
Input images: Image 1 is the room style and material reference. Image 2 shows the existing asset set; do not simply repeat its small platform props. Add missing larger background, midground and foreground modules.
Required modules, exactly sixteen, arranged in a spacious 4 by 4 grid with no overlap: (1) tall dark-brown classroom window mullion segment, (2) wide bottom window sill, (3) large silver spiral binding ring with punched-paper base, (4) half-visible distant binding ring, (5) thick stacked workbook page edge, (6) vertical torn page wall, (7) large folded page-corner doorway, (8) red exercise-book margin strip, (9) clipped warm paper lamp resting on one folded corner, (10) small torn-page alcove, (11) cluster of pale pencil equations without readable words, (12) cluster of incomplete compass-circle traces, (13) scattered eraser crumbs and paper dust, (14) dangling teal page tab, (15) broad desk-edge shadow module, (16) low foreground pile of curled scrap paper.
Style/medium: authentic low-resolution pixel art, crisp stepped silhouettes, deliberate pixel clusters, hard-edged flat shading, restrained texture, warm cream paper, honey-brown page edges, muted teal accents, silver-gray metal, dark warm-brown outlines. No smooth vector gradients and no painterly blur.
Composition/framing: orthographic side-view asset sheet. Each module isolated, complete, generously padded, fully visible, no perspective floor plane.
Background removal requirement: place all modules on one perfectly flat solid #FF00FF chroma-key background. The background must be one uniform color with no shadows, gradients, texture, reflections or lighting variation. Do not use #FF00FF inside any module.
Constraints: no characters, no enemies, no UI, no labels, no numbers, no written words, no arrows, no watermark, no cast shadows outside the modules. Preserve clear silhouettes and do not crop any module.
```

# 第一章跳跳乐探索房 v1｜Imagegen 最终提示词

**生成方式：** Codex 内置 imagegen  
**用途分类：** stylized-concept  
**资产类型：** 横版像素游戏探索场景概念图

## 参考图角色

1. `exec-bee65097-703d-42be-a259-82e8f0c7214e.png`：整体像素密度、角色比例、暖色光照与场景完成度的主风格锚点。
2. `sunset-exercise-corridor-pixel.png`：装订环、叠纸、折页坡、直尺和练习册空间语言参考。
3. `sunset-exercise-book-map-v3-optimized-1024x576.png`：方格纸、纸张厚度、未完成圆迹和教室远景参考。

## 最终提示词

```text
Use case: stylized-concept
Asset type: side-scrolling pixel-art game exploration and platforming environment concept
Primary request: Create a new playable-looking 16:9 platforming room for Chapter 1, "Sunset Exercise Book", matching the established visual style of the Third Row rest-point concept. The room should demonstrate satisfying jumping exploration, alternate routes, safe failure recovery, and environmental storytelling.

Input images:
Image 1: primary style anchor. Match its handcrafted pixel clusters, warm sunset palette, paper-and-stationery materials, character scale, depth layering, and polished but readable side-view game composition. Do not reuse its rest-point layout.
Image 2: location and object reference for the exercise-book corridor: giant binding rings, layered workbook pages, folded graph paper, ruler bridge, page edges, and sunset classroom windows. Rebuild these motifs with the richer style of Image 1.
Image 3: reference for the exercise-book grid, page thickness, incomplete circular pencil traces, and warm classroom backdrop.

Scene/backdrop: inside an opened mathematics exercise book on the third-row desk after school. Far layer shows large classroom windows and a simplified sunset school building. Mid layer shows huge silver binding rings, stacked workbook pages, soft pencil equations, and incomplete compass circles. Gameplay layer is made from thick folded graph-paper platforms, page tabs, a short ruler bridge, and one tilted folded-page seesaw. Blue grid lines appear only on paper print surfaces.

Subject/action: show Yubai only once, in a clear mid-jump pose between two central paper platforms. Preserve the worn warm-white eraser body, chipped top, tiny dark eyes, muted-teal paper sleeve/cape, and a few square crumbs trailing behind the jump. Yubai remains small relative to the level.

Playable layout:
- Three readable elevation bands: lower recovery route, central main route, upper optional challenge route.
- The central route begins on a broad stable page ledge, crosses a tilted folded-page seesaw, then two medium gaps, then reaches a thick page exit on the right.
- The upper route uses two narrow sticky-note tabs and the flat top of a ruler, rewarding a torn page-corner collectible placed in a visible alcove.
- Missing an upper jump drops the player onto a clearly safe lower draft-paper route, not into an instant-death pit. The lower route curves back upward through a folded page ramp.
- Include one short pencil-tip hazard cluster with honey-orange warning edges, placed away from the main landing silhouettes.
- Platform edges, landable tops, gaps, and the lower recovery floor must be visually unmistakable; keep character feet and landing zones unobstructed.
- Leave enough open air around jump arcs. Do not clutter the center with foreground props.
- The room should feel like roughly a 1280×720 gameplay room viewed through one composed camera frame, feasible to graybox on a 16×16 TileMap.

Style/medium: authentic handcrafted low-resolution pixel art designed for a native 640×360 game view; crisp stepped silhouettes, deliberate pixel clusters, hard-edged flat shading, restrained material texture, no smooth vector gradients, no painterly brushwork, no fake scanlines. Same overall rendering language as Image 1.

Composition/framing: wide orthographic side view. The lower half prioritizes platform readability, while the upper half carries binding rings, sunset windows, and distant classroom atmosphere. Use six depth layers with lower contrast behind the gameplay layer. Strong left-to-right flow, but include clear vertical movement and a visible return loop.

Lighting/mood: honey-orange sunset from the upper right, warm cream paper, muted teal accents, silver-gray rings, gray-blue shadows. Cozy and adventurous with mild tension, never grim or horrific.

Constraints: no HUD, no dialogue, no title, no written words, no arrows, no measurements, no logo, no watermark. No boss, no combat attack effects, no red-ink hazard, no photorealism, no 3D rendering. Only one Yubai. No floating platforms without believable stationery support. Do not make the upper route mandatory or the lower route look lethal.
```

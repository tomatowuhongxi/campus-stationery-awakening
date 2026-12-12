# C1-C1「银环井」背景生成记录

- 模式：`stylized-concept`
- 用途：640×720 纵向房间的纯背景远景，不包含可碰撞平台或 UI
- 参考图：
  - `chapter1-map-production-v2-complex/rooms/c1-b2/c1-b2-preview-neutral-v2.png`
  - `chapter1-platforming-room-style-v1.png`
- 执行结果：内置 Imagegen 连续两次网络失败，没有产生可保存的新图像。
- 后续处理：没有切换到 API/CLI 生成；本版背景改为使用已保存的 B2 远景素材进行本地重组、纵向延伸和像素化绘制。

## 最终尝试提示词

> Use case: stylized-concept
>
> Asset type: background-only parallax art for a 640x720 vertical side-scrolling pixel-art room
>
> Primary request: Create the background for Chapter 1 room C1-C1, Silver Binding-Ring Well, inside the same Sunset Exercise Book world. The room is a vertical shaft connecting the graph-paper front side to the darker page-spine back side. Gameplay terrain will be drawn separately.
>
> Input images: Image 1 establishes the current Chapter 1 palette, darker lower-depth treatment, binding-ring scale and material language. Image 2 establishes polished handcrafted pixel density, warm classroom light and layered paper quality. Preserve those qualities without copying platform layouts.
>
> Scene/backdrop: portrait 8:9 composition. A narrow strip of orange classroom windows remains visible at the top. The middle is a deep well formed by stacked exercise-book pages, punched paper holes and three enormous silver binding rings at different depths. The bottom transitions behind the page into fibrous torn paper, layered page backs, soft gray-blue shadow and a deep but non-horrific desk seam. Include a folded-page exit recess near the lower right and a subtle sealed fiber slit near the lower left.
>
> Style/medium: authentic low-resolution handcrafted pixel art for a native 640x360 camera moving through a 640x720 room; crisp stepped silhouettes, deliberate pixel clusters, hard-edged shading, restrained texture, no smooth vector gradients, no painterly blur.
>
> Composition/framing: orthographic portrait view. Six depth layers. Keep a clear zigzag corridor through the center for future platforms and falling movement. Concentrate detail along the shaft walls and behind the rings. The top and bottom must feel physically connected.
>
> Lighting/mood: honey-orange rim light above, warm cream paper in the middle, muted teal, silver-gray rings, cooler gray-blue and brown shadows downward. Adventurous and gently pressurized, never frightening.
>
> Constraints: no characters, no enemies, no playable foreground platforms, no spikes, no UI, no text, no arrows, no labels, no boss, no red ink, no watermark. Background-only.


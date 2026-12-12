# 平台阴影与厚度：图像编辑尝试记录

- 模式：内置 Imagegen，`precise-object-edit`
- 编辑目标：`rooms/c1-c1/c1-c1-preview-v3.png`
- 结果：网络错误，没有生成可用图片。
- 生产处理：没有切换到需要 `OPENAI_API_KEY` 的 CLI 路径；最终修订由本地像素生产脚本确定性生成。

## 最终提示词

> Use case: precise-object-edit
>
> Asset type: visual-material pass reference for a 640x720 pixel-art Metroidvania room
>
> Input image: Image 1 is the edit target and exact level-layout reference.
>
> Primary request: Add convincing paper thickness, contact shadows, and environmental cast shadows to every playable platform so none of them looks pasted onto the background.
>
> Style/medium: authentic handcrafted low-resolution pixel art with crisp stepped edges and deliberate pixel clusters.
>
> Required material system: preserve every playable top surface at exactly the same position, width, angle, and height. Beneath large graph-paper platforms add 8–16 pixel visible stacked-paper side faces with cream, tan and muted gray layers, darker at the bottom edge. Beneath thin one-way paper ledges add 4–8 pixel folded or torn paper thickness. Add narrow 2–4 pixel contact occlusion where platforms meet walls or structures, plus restrained downward-right cast shadows separated from collision geometry. Metal ring footholds should gain a darker rear rim and a small soft-edged pixel shadow. Moving wooden lifts should show a readable side plank and undershadow.
>
> Lighting/mood: same warm sunset light from upper right; shadows become cooler gray-blue lower in the shaft.
>
> Constraints: change only platform thickness and shadow treatment; keep room layout, camera, all characters, rings, doors, hazards, collectibles, colors, platform top faces and jump distances unchanged. Do not add or remove platforms. No text, no arrows, no UI, no painterly blur, no smooth vector gradients, no watermark.


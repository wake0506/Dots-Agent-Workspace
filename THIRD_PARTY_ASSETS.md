# 第三方素材与许可说明 / Third-party assets and licensing

本文件用于区分原创软件代码与非代码素材的许可边界；不授予任何第三方权利。项目维护者提供现有场景文件供发行，但未核实原场景中全部第三方人物、标识、贴图、模型及图像的原作者、出处和再分发许可。完整性验证仅验证字节一致，不是授权证明。

| 资源 | 已知来源与许可状态 |
| --- | --- |
| 本项目原创软件代码 | [MIT License](LICENSE)。不扩展至第三方材料、媒体或原有商标。 |
| Three.js 库 | `Three.js LICENSE.txt`，MIT，Three.js Authors；保留版权与许可文本。场景查看器如包含此库，其库部分遵循该许可。 |
| Inter 字体 | `frontend/Inter OFL.txt`，The Inter Project Authors，SIL Open Font License 1.1；仅适用于该字体。 |
| `assets/interior.*.glb`、`assets/surround.*.glb`、`assets/window.*.glb` | 现有项目场景源文件，由维护者提供；含建筑、家具、角色造型、材质及可能来自第三方的元素。各元素作者、原始网址、授权类别及再分发权未逐项核实，不应推定为 MIT、CC0 或开放素材。 |
| `assets/hq-viewer.*.js` | 现有场景查看器，由维护者提供。原创查看器代码与其中 Three.js 库部分权利分别适用；其他第三方成分如有，仍受各自原许可约束。 |
| `assets/day-sky.*.webp` | 现有场景天气图像，由维护者提供；原始图像作者、来源和授权未核实。 |
| `assets/lite*.webp`（8 张） | 现有项目的轻量场景渲染图，由维护者提供；视觉画面可包含与上述场景相同的未核实权利素材。渲染转换不自动产生第三方素材的再分发许可。 |
| `frontend/scene-manifest.json` | 对现有场景资源的结构、名称、内容哈希及其加载描述。仅作技术复现与完整性核验，不证明其引用素材授权。 |

文件精确名单及 SHA-256 见 [场景清单](frontend/scene-manifest.json)。

项目中出现的虚构角色、品牌或商标可能属于各自权利方。“STARK OFFICE”是项目名称，并不代表与任何品牌、OpenAI 或其他第三方有官方合作、授权或背书。本项目不对第三方角色、标识或作品主张所有权，也不授予第三方素材的商业使用、复制、修改或再分发权限。需要自行取得相应授权；若授权不足，可不加载附带场景，或使用自行制作/合法取得的替代资源。

The MIT license applies to original software code, not automatically to third-party models, character designs, marks, textures, or images. The bundled scene assets and rendered images were provided by the project maintainer from the existing workspace. Their complete source and redistribution rights have not been independently established; download does not grant a license to these materials. The Three.js and Inter notices are retained for their respective components. No affiliation or endorsement is asserted.

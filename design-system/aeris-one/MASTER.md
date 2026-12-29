# AERIS ONE — Design System Master Specification

> 品牌：**AERIS** · 产品：**AERIS ONE** · 定位：旗舰级无线主动降噪头戴式耳机  
> 理念：**让声音回归纯粹。**  
> 视觉方向：**明暗交替声学剧场（Chiaroscuro Acoustic Theater）** — 融合 Bang & Olufsen 的雕塑感材质光影、Dieter Rams 的克制功能秩序与当代建筑杂志的排版留白。

---

## 1. 色彩体系（Color Tokens）

| 语义角色 | CSS 变量 | 色值 | 用途 |
| --- | --- | --- | --- |
| 消声室黑（主暗画布） | `--surface-dark` | `#0B0B0C` | Hero、声学实验、降噪剧场、性能与页脚 |
| 深曜石层 | `--surface-dark-elevated` | `#141416` | 暗色画布次级面板与交互区 |
| 精密炭黑卡片 | `--surface-dark-card` | `#1A1A1E` | 暗色悬浮卡片、弹窗背景 |
| 暗画布主文字 | `--ink-on-dark` | `#F4F2EE` | 高对比度暖白标题与核心数字 |
| 暗画布次级文字 | `--ink-on-dark-muted` | `#A6A29A` | 暗画布辅助说明（对比度 ≥ 6.8:1） |
| 建筑石膏白（主浅画布） | `--surface-light` | `#F4F2EE` | 工业美学剧场、技术规格表 |
| 浅砂石次级表面 | `--surface-light-elevated` | `#EAE6DF` | 浅色画布图像底衬与分割块 |
| 浅画布主文字 | `--ink-on-light` | `#141416` | 浅画布标题与正文 |
| 浅画布次级文字 | `--ink-on-light-muted` | `#52504B` | 浅画布参数说明（对比度 ≥ 7.2:1） |
| 香槟钛金（暗底强调） | `--accent-gold` | `#C8AA82` | 精密线条、活跃指示器、核心声学高亮 |
| 亮香槟金（暗底文字） | `--accent-gold-bright` | `#E8D4B7` | 暗底小号金色标签 |
| 沉金铜（浅底强调） | `--accent-gold-deep` | `#85653D` | 浅底文字与链接高亮（对比度 ≥ 4.8:1） |

### 三配色环境色温令牌

- **曜石黑（Obsidian Black）**：背景 `#0B0B0C` · 晕染 `#202024` · 文字 `#F4F2EE`
- **月光银（Lunar Silver）**：背景 `#E8EBEF` · 晕染 `#CFD5DE` · 文字 `#141416`
- **沙丘金（Dune Gold）**：背景 `#191511` · 晕染 `#33291E` · 文字 `#F4EDE2`

---

## 2. 字体与排版（Typography）

- **英文展示字**：`Outfit`（300–700）— 现代几何比例，字距 `-0.03em`
- **中文主字**：`Noto Sans SC`（300–700）— 清晰克制，长句行高 `1.7`
- **宣言衬线**：`Noto Serif SC`（400–500）— 仅用于品牌理念引句
- **工程数据**：`JetBrains Mono`（400–500）— 统一启用 `font-variant-numeric: tabular-nums`

---

## 3. 空间节奏与栅格

- 最大内容宽：`1440px`，宽屏留白呼吸感优先
- 章节垂直留白：`clamp(5rem, 10vw, 10rem)`
- 精密分割线：`1px solid rgba(255,255,255,0.10)`（暗底）/ `1px solid rgba(20,20,22,0.12)`（浅底）
- 严禁廉价紫黑渐变、大面积毛玻璃堆叠与多余阴影

---

## 4. 图标与交互规范

- **图标库**：仅使用 `@phosphor-icons/react`，统一 `weight="light"` / `weight="regular"`，严禁使用 Emoji
- **模态与抽屉**：采用原生 `<dialog>` + `closedby="any"` + pointer 外部点击降级关闭 + `overscroll-behavior: contain`
- **动画与性能**：
  - 仅动画化 `transform`、`opacity`、`clip-path`
  - 首屏 Hero 图片设置 `fetchpriority="high"`，非首屏图片设置 `loading="lazy"`
  - 严格响应 `prefers-reduced-motion: reduce`
  - 持续运行的 `<canvas>` 动态频谱提供明确“暂停 / 继续”控制按钮（WCAG 2.2.2）

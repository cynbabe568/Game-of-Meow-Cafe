# 《喵呜咖啡馆》角色动画素材包

日系绘本手绘水彩、奶油粉配色，与咖啡馆背景同风格。全部为透明底 PNG，脚底对齐（画布底部为地面线）。脚下保留了原图淡淡的地面阴影，贴到场景里有落地质感；如不需要可在代码里裁掉底部约 6%。

## 猫咪（画布高 512px）

| 角色 | 文件 |
|---|---|
| 奶黄（橘猫，粉格子蝴蝶结） | `cat-naihuang-idle.png` / `cat-naihuang-happy.png` / `cat-naihuang-sleep.png` / `cat-naihuang-walk-1..4.png` |
| 芝麻（灰条纹，蓝领结） | `cat-zhima-idle.png` / `cat-zhima-happy.png` / `cat-zhima-sleep.png` / `cat-zhima-walk-1..4.png` |
| 雪球（白长毛，蓝眼睛，粉蝴蝶结） | `cat-xueqiu-idle.png` / `cat-xueqiu-happy.png` / `cat-xueqiu-sleep.png` / `cat-xueqiu-walk-1..4.png` |
| 麻薯（三花圆脸，头顶小绿芽） | `cat-mashu-idle.png` / `cat-mashu-happy.png` / `cat-mashu-sleep.png` / `cat-mashu-walk-1..4.png` |
| 年糕（金棕，红围巾，备用） | `cat-niangao-idle.png` |

## 客人（画布高 800px）

| 角色 | 文件 |
|---|---|
| 客人1 黑发男生（奶油毛衣） | `visitor-1-idle.png` / `visitor-1-sit.png`（端咖啡）/ `visitor-1-walk-1..4.png` |
| 客人2 粉裙短发女生 | `visitor-2-idle.png` / `visitor-2-sit.png`（吃草莓蛋糕）/ `visitor-2-walk-1..4.png` |
| 客人3 银发奶奶（绿开衫） | `visitor-3-idle.png` / `visitor-3-sit.png`（端茶杯）/ `visitor-3-walk-1..4.png` |
| 客人4 蓝裙麻花辫女生 | `visitor-4-idle.png` / `visitor-4-sit.png`（看书喝咖啡）/ `visitor-4-walk-1..4.png` |
| 客人5 棕发女生（备用，仅站姿） | `visitor-5-idle.png` |

## 动画用法建议（给 Codex）

- **走路**：`walk-1 → 2 → 3 → 4` 循环，6–8 fps；帧序是迈步→收腿→迈步→收腿。移动速度与帧率匹配，避免脚滑；向左走时水平翻转（flipX）。猫走路时身体有起伏帧，不要再额外加上下平移动画。`previews/` 里有 8 个走路 GIF 可预览节奏。
- **待机呼吸**：idle 图用代码做缓慢缩放（scaleY 1.00↔1.02，约 2 秒周期，锚点在脚底），不要整图上下平移。
- **眨眼/开心**：每 3–5 秒短暂切到 `happy` 帧 200–300ms 当眨眼；被摸头/喂食时切 `happy` 帧 0.8–1.2 秒并冒爱心，再切回 idle。
- **睡觉**：`sleep` 帧 + 呼吸缩放 + 代码飘 Z，不要用 idle 代替。
- **客人**：进店/离店用 walk 循环（奶奶帧率可降到 5 fps，步子小）；到座位切 `sit`；等餐用 idle + 轻微呼吸缩放。客人显示高度建议为猫的约 1.6–1.8 倍。
- **禁止**：静止图片整图平移冒充走路；所有移动必须播 walk 帧。

## 其他

- `overview.png`：全部 54 张素材总览（棋盘格底检查透明边缘）。
- 已知小瑕疵：麻薯 idle 本身是眯眼笑（与设定一致）；雪球/麻薯 walk-4 有轻微腾空感，循环时像小蹦，符合性格；客人手臂摆幅偏小；奶黄 idle 与 visitor-5 idle 边缘有极淡奶油色描边（原图奶油底），贴在暖色场景里不明显。
- 文件体积：单张约 200–480KB，入仓前建议转 WebP 或压缩（质量 85 左右肉眼无损），54 张 PNG 共约 17MB。

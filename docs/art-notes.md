# 《三国：裂土》美术说明（Art Notes）

> 范围：`src/art/**`、`art-preview.html`、`scripts/art-preview.mjs`、`screenshots/art-*.png`、`docs/art-notes.md`。
> 未改动 `src/App.tsx`、`src/main.tsx`、全局样式、配置与 `package.json`。

## 1. 美术概念

**「汉代漆器 × 错金兵符 × 木刻版画人物志」**

- 平面化、强剪影、分层色块的收藏级海报肖像；不是通用头像或 emoji。
- 每张卡 = 势力色场（上深下墨的渐变）+ 1–2 个叙事母题 + 巨幅半透明水印字（金渐变，约 0.16 不透明度）+ 人物（头/盔/须/甲/袍放在画面中上部，80px 宽仍可辨识）+ 道具/兵器 + 金线勾边与细颗粒印刷质感。
- 统一的细墨线（`#140f0d`）与错金描边；底部压暗暗角帮助 UI 叠加费用/战力角标与名牌。
- 不绘制卡框、边框、费用、战力等 UI 元素。

### 色板（`src/art/theme.ts`）

| 角色 | 色值 |
| --- | --- |
| 墨 / 漆 | `#0c1412` / `#1b0f0d` |
| 古金 / 亮金 / 暗金 | `#c9a25a` / `#efd18f` / `#806237` |
| 朱砂 | `#c8452f` |
| 青玉 | `#3e9a86` |
| 象牙 | `#e9dfc8` |
| 魏 · 钢青 | `#5b82b8` |
| 蜀 · 朱砂 | `#c9533c` |
| 吴 · 青玉 | `#3e9a86` |
| 群 · 赭铜 | `#b08a52` |

背景场与人物主色由势力色派生（`mix/lighten/darken`），个人识别靠：脸型（6 种）、眉（5 种）、眼（8 种）、口（10 种）、鬓须（7 种）与髭（6 种）、17 种冠盔/巾帻（兜鍪、缨盔、凤翅盔、高冠缨盔、狮面盔、束发冠、雉翎冠、冕冠、王冠、纶巾、头巾、发髻、抹额、女子双环髻、高马尾、兜帽、光头黄巾）、24 种兵器/道具（另有空手）、15 种背景母题。

## 2. 交付组件与导出

```ts
// src/art/CardArt.tsx
export function CardArt({ defId, className }: { defId: string; className?: string }): React.ReactElement;

// src/art/LocationArt.tsx
export function LocationArt({ locationId, className }: { locationId: string; className?: string }): React.ReactElement;

// src/art/HeroArt.tsx
export function HeroArt({ className }: { className?: string }): React.ReactElement;
```

- 三个组件均返回 `<svg width="100%" height="100%" ...>`，由父容器决定尺寸；根节点带 `data-art` / `data-def-id` / `data-location-id` 便于测试定位。
- `CardArt`：`viewBox="0 0 300 400"`，`preserveAspectRatio="xMidYMid slice"`；覆盖 `src/game/cards.ts` 全部 50 个 id（魏 11 + 蜀 12 + 吴 10 + 群 12 + 衍生 5），未知 id 落入 `FALLBACK_PORTRAIT`（通用「将」字武将），仍完整构图。
- `LocationArt`：`viewBox="0 0 400 160"`，`xMidYMid slice`；覆盖 `src/game/locations.ts` 全部 12 个地点；未知 id 使用通用山城兜底场景。
- `HeroArt`：`viewBox="0 0 1600 900"`，`xMidYMid slice`。左侧约 45% 压暗留白（叠有额外暗角与纵向渐隐），右侧/中右为赤日、层叠墨山、关城城楼、长幡、雾带、松影、守卒与余烬；无文字。

### SVG id 隔离

- 每个组件调用一次 `useId()`，经 `sanitizeId()`（去掉 `:`、`«»` 等非字母数字字符）后加前缀：`ca`（CardArt）、`lo`（LocationArt）、`he`（HeroArt）。
- 每张卡各自生成一套渐变/裁切/纹理 id（如 `ca…-bg`、`ca…-costume`、`ca…-face`），50 张卡同页渲染无冲突。
- 渲染期不使用 `Math.random()`、`Date`、网络请求或外部图片；余烬位置由固定 LCG 在模块加载时生成的常量数组提供。

## 3. 文件结构

| 文件 | 说明 |
| --- | --- |
| `src/art/theme.ts` | 色板、势力主题、颜色混合工具、`sanitizeId`、中文字体栈 |
| `src/art/portraits.ts` | 50 位武将的 `PortraitSpec` 参数表 + 通用兜底 |
| `src/art/cardTheme.ts` | 由配置派生卡面主题与脸型路径 |
| `src/art/cardBackdrop.tsx` | 背景场、15 种母题（日/月/光芒/山/火/水/云/旗/风/竹/羽/烟/符/城/白马）、水印 |
| `src/art/cardWeapons.tsx` | 长兵器（偃月刀、矛、蛇矛、画戟、短戟、双戟、斧、大刀、三尖刀、剑、双股剑、弓、法杖、葫芦杖、铁鞭、锤、木鸢、羽扇、卷轴、团扇、酒盏、符纸、盾、盾矛）与握持手 |
| `src/art/cardBody.tsx` | 甲胄/王袍、长袍/儒衫/白袍、布衣、赤膊力士、女将软甲、襦裙、披风、云肩、腰带、玉佩 |
| `src/art/cardFace.tsx` | 脸型明暗、眉、眼、鼻、口、髭、须、皱纹/刀疤/花钿 |
| `src/art/cardHelmets.tsx` | 兜鍪、缨盔、双翼盔、高冠缨盔、狮面盔 |
| `src/art/cardCrowns.tsx` | 束发冠、雉鸡翎冠、冕冠、王冠、纶巾、头巾 + 共用发冠 |
| `src/art/cardHair.tsx` | 束发、抹额、女子双环髻/单髻、高马尾、兜帽、光头黄巾 |
| `src/art/cardHead.tsx` | 脑后发、耳（含大耳/耳环）、脸、盔冠调度 |
| `src/art/CardArt.tsx` | 卡面合成、每卡独立 `defs`、余烬、颗粒与暗角 |
| `src/art/locationCommon.tsx` | 地点色板、旗帜/火焰/战船/松树/飞檐/城垛等图元 |
| `src/art/locationScenesA.tsx` | 官渡·乌巢、赤壁·连环、虎牢关·单骑、长坂坡·孤军、五丈原·禳星、荆州·必争 |
| `src/art/locationScenesB.tsx` | 许昌·奉诏、建业·固守、夷陵·联军、街亭·断汲、汉中·屯田、合肥·守军 + 兜底 |
| `src/art/LocationArt.tsx` | 地点合成与 defs |
| `src/art/HeroArt.tsx` | 主视觉背景 |
| `src/art/PreviewApp.tsx`、`preview-main.tsx`、`preview.css` | 预览页（仅此目录内样式） |
| `art-preview.html` | 根目录预览入口，Vite 直接访问 |
| `scripts/art-preview.mjs` | Playwright 截图 + 校验脚本（系统 Chrome） |

## 4. 十二地点地标速览

| id | 名称 | 核心地标 |
| --- | --- | --- |
| `guandu` | 官渡·乌巢 | 月夜粮仓、起火囤顶、望楼、破车、河滩芦苇 |
| `chibi` | 赤壁·连环 | 赤壁悬崖、铁索连环、三艘起火战船、赤日浓烟 |
| `hulao` | 虎牢关·单骑 | 两山夹峙的关楼、重檐城楼、角楼、关门与单骑剪影 |
| `changban` | 长坂坡·孤军 | 大日、当阳桥、持枪披风孤军剪影、断旗与尘沙 |
| `wuzhang` | 五丈原·禳星 | 北斗七星、流星、三层七星坛与七盏星灯、四角灯柱 |
| `jingzhou` | 荆州·必争 | 临江城墙与重檐城门楼、石拱桥、帆船、落日 |
| `xuchang` | 许昌·奉诏 | 重檐大殿、双阙楼、廊庑、华表、御道与仪仗 |
| `jianye` | 建业·固守 | 水门瓮城、双楼、江月、楼船、栏江铁索 |
| `yiling` | 夷陵·联军 | 三色联军旗（魏/蜀/吴）、连营帐篷、营火、密林 |
| `jieting` | 街亭·断汲 | 龟裂旱地、裂缝枯井与断绳、倾倒陶罐、残旗、枯崖 |
| `hanzhong` | 汉中·屯田 | 金色梯田、农舍谷仓、水渠、暖阳、飞鸟 |
| `hefei` | 合肥·守军 | 城门楼、城头盾阵与长矛、插箭、拒马、守军盾牌 |

## 5. 主视觉构图

- `viewBox 0 0 1600 900`。赤日位于 `(1140, 278)`，外加暖色光晕、细金虚线圈与横过日轮的墨云。
- 右侧层次：极远淡岭 → 远山（压在日轮下半）→ 峰丛 → 中景山脊 → 雾带 → 长幡（左 `x≈918`、右 `x≈1502`，远处小幡 `x≈812`）→ 关城山台 → 关城（城墙一直延伸至右缘、重檐城楼、角楼、亮灯门洞、火盆、城前石阶、守卒剪影、山台松林、前景崖壁）→ 余烬。
- 左侧：暗色天幕、低对比远山剪影与极淡错金水纹，再由 `leftDark` 渐变压暗；预览页样张文字使用象牙白与古金，带深色投影。
- 噪点：一处轻量 `feTurbulence` + `overlay`，不透明度 0.12；其余颗粒仅为小圆点 pattern，保证 50 张卡同页性能。

## 6. 预览与自检

预览页：`art-preview.html`（Vite 根路径访问），支持 `?view=cards` / `?view=locations` / `?view=hero`（默认全部堆叠）。
在 `src/art/` 外未添加任何全局样式。

```bash
# 一键截图 + 校验（脚本会在 5199 端口自启 Vite 并在结束后关闭；也可先手动启动 vite）
node scripts/art-preview.mjs
# 可选：ART_URL / ART_PORT / ART_OUT_DIR / ART_ZOOM_DIR / CHROME_PATH
```

脚本行为：
- 使用系统 Chrome（`/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`，可用 `CHROME_PATH` 覆盖）。
- 校验：大图卡面 50 张、缩略图含兜底共 51 张；页面内全部 `[id]` 无重复；50 张卡各自拥有独立渐变 id；地点 12 张且无重复 id；主视觉容器恰为 1440×900；无控制台错误（favicon 已内联 data URI）。
- 输出：`screenshots/art-cards.png`（1440×3764，大图 180×240 + 缩略 84×112）、`screenshots/art-locations.png`（1440×1144，12 地点 3 列）、`screenshots/art-hero.png`（1440×900，含样张文字）。
- 已做两轮以上截图审阅迭代：重做了斧（更宽的阔刃斧头）、剑（加宽剑身与护手）、弓（箭矢改为压在人物前层，抬到胸口以下避免被长须遮挡）、双戟戟头；区分了赵云/黄忠/公孙瓒的盔缨配色、颜良持刀侧、周瑜与陆逊的配色与巾帻、郭嘉与荀彧的袍巾互换、董卓眼神；修正了标题换行与预览 favicon；强化了主视觉山岩与城墙延伸、汉中梯田配色与白马剪影。

最终 `npx tsc --noEmit` 在 `src/art/**` 无错误。

## 7. 已知限制

- 纯矢量风格化肖像：脸部与手部为版画式几何造型，非写实；所有披甲角色共用同构胸甲/披膊模板，通过配色、盔冠、须发、兵器与母题区分身份。
- 水印字与符纸小字依赖系统中文字体（`Songti SC` / `Kaiti SC`，等缺失时），未安装时回退到 serif，字形会略有差异；不影响版式。
- `CardArt` 的弓（`bow`）与其他道具层不同，绘制在头部之上，以保证箭矢在小尺寸与长须/长发下仍可辨认；若后续 UI 在卡面上叠加较大角标，箭矢可能被角标局部遮挡。
- 地点与主视觉为手工固定构图，仅提供 `xMidYMid slice` 裁切，未针对超宽/竖屏另做构图重排；主视觉在 4:3 以下比例会被明显裁切左右两端。
- `HeroArt` 使用单个轻量 `feTurbulence` 噪点滤镜；`CardArt`/`LocationArt` 仅用小圆点 pattern，避免 50 张卡同页渲染时滤镜开销过大。
- 截图由 Playwright + 系统 Chrome 在 macOS 上以 1x DPR 生成；高 DPI 屏幕由浏览器矢量缩放，无位图失真。

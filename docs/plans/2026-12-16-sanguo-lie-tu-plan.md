# 《三国：裂土》实施计划

> 执行方式：用户要求全权自主、不中断询问，因此由本会话内联执行并在每阶段运行验证，不设置人工检查点；可并行部分使用子代理。

**目标**：交付一款可玩、外观完整的三国题材 Snap 规则单机卡牌游戏，支持本地启发式 AI 与可配置的 OpenAI 兼容大模型对手。

**架构**：纯 TypeScript 不可变引擎（`src/game/`）与 React 界面（`src/ui/`）彻底分离；AI 只读取公开视图并通过引擎模拟评估；美术全部由程序化 SVG + CSS 生成，离线可运行。

**技术栈**：Vite、React 19、TypeScript、Vitest、Playwright（本机 Chrome）。

---

### Task 1：工程脚手架

**文件**：`package.json`、`tsconfig.json`、`vite.config.ts`、`index.html`、`src/main.tsx`、`src/App.tsx`、`vitest.config.ts`

- [ ] 初始化 npm 项目并安装 `react`、`react-dom`、`vite`、`@vitejs/plugin-react`、`typescript`、`vitest`、`@types/react`、`@types/react-dom`、`playwright`。
- [ ] 配置脚本：`dev`、`build`、`preview`、`test`、`e2e`、`typecheck`。
- [ ] 验证：`npm run typecheck` 与 `npm test` 可执行。

### Task 2：数据层

**文件**：`src/game/types.ts`、`src/game/rng.ts`、`src/game/cards.ts`、`src/game/locations.ts`、`src/game/decks.ts`、`tests/data.test.ts`

- [ ] 定义 `Owner`、`Faction`、`CardDef`、`Ability`（`onReveal` 的 ops 与 `ongoing` 描述）、`LocationDef`、`CardInstance`、`GameState`、`PlayerState`、`RevealStep`、`ActionResult`。
- [ ] 实现 mulberry32 种子 RNG（`nextRng`、`rand`、`shuffle`、`pick`）。
- [ ] 编写 45 张武将 + 5 张衍生牌 + 12 个地点 + 5 套预组牌组。
- [ ] 测试：`cardDefs` 的 id 唯一、预组恰好 12 张且均存在、费用 0–6、每个能力 op 均可被引擎识别（以类型约束）；地点预组采样 3 个不重复。

### Task 3：引擎核心

**文件**：`src/game/engine.ts`、`tests/engine-core.test.ts`

- [ ] `createGame({ playerDeck, enemyDeck, seed })`：洗牌、采样 3 个地点、发 3 张、揭示地点 0、开始第 1 回合（抽牌、军令=1、确定优先权）。
- [ ] `startTurn`/`advanceTurn`：回合 2–6 递增、揭示地点 1/2、触发地点揭示效果、抽牌、军令=回合数、清空本回合出牌记录并重算优先权。
- [ ] `getPlayableLocations`、`getCardCost`（地点费用修正：赤壁 +1、许昌 -1，最低 0）、`canPlayCard`、`playCard`（扣军令、移出手牌、校验合法性、上限 4/虎牢关 1）。
- [ ] `snap`（每人一次，彩头 1→2→4）、`retreat`（立即结算）、`applyAIPlan`。
- [ ] `resolveTurn(state)` → `{ steps, state }`：以地点→优先权→出牌顺序翻牌，执行揭示效果，产出每步快照；推进下一回合或结算。
- [ ] `scoreGame`：区域归属（含荆州 +2）、2 胜制、1-1 平局总战力加赛、全平、平局、双方加注×2→8；生成 `GameResult`。
- [ ] 测试：初始手牌与能量、费用与满位校验、6 回合流程、占区/平局/加赛、加注 8 倍、撤军、优先权、衍生牌位置。

### Task 4：能力与地点效果

**文件**：`src/game/effects.ts`（或留在 engine 内按职责拆分）、`tests/abilities.test.ts`、`tests/locations.test.ts`

- [ ] `getCardPower` 合并基础+永久增减益+持续自身+阵营光环+地点效果；`isAfflictImmune`；`effectiveCost`。
- [ ] 揭示 ops：`addTokenToHand`、`addTokenToHere`、`empowerHighestCostInHand`、`buffHighestCostInHand`、`buffRandomInHand`、`buffAllHand`、`buffSelfIfEnemyHere`、`buffSelfIfBehind`、`buffSelfIfAloneHere`、`buffOtherFriendsHere`、`afflictRandomEnemyHere`、`afflictHighestEnemyHere`、`afflictAllEnemiesHere`（条件阈值）、`afflictEnemiesHereIfBehind`、`draw`、`drawDiscounted`、`destroyEnemyHereMaxPower`、`destroyHighestEnemyHere`、`copyHighestEnemyPowerHere`、`scaleSelfPerFactionAllyInPlay`。
- [ ] 持续：`selfPerOtherFriendHere`、`selfPerOtherCardHere`、`selfIfAllyHere`、`selfPerOtherFactionCardInPlay`、`selfPerOtherFactionHere`、`selfPerEnemyCardHere`、`enemyAuraHere`、`factionAura`、`immuneToAfflict`。
- [ ] 地点：官渡 +1、赤壁 +2 战力/+1 费、虎牢关容量 1、长坂坡孤军 +3、五丈原揭示抽 1、荆州领先 +2、许昌 -1 费、建业不可摧毁、夷陵按己方不同势力数加战力、街亭 -1、汉中第 4 回合起 +1、合肥揭示双方得 0/1 守军。
- [ ] 测试：逐张覆盖全部 45 张牌的代表性断言（每张至少一个触发场景）、全部 12 个地点、不屈与建业保护、池外抽牌不报错。

### Task 5：AI 与公开视图

**文件**：`src/game/ai/view.ts`、`src/game/ai/heuristic.ts`、`src/game/ai/llm.ts`、`src/game/ai/prompt.ts`、`src/game/ai/types.ts`、`tests/ai.test.ts`

- [ ] `buildPlanningView(state, 'enemy')`：只展示电脑手牌、当前地点与公开卡牌、军令、彩头、优先权、剩余回合；不含玩家手牌。
- [ ] 启发式：枚举合法出牌序列（最多 4 张/回合，按军令），用引擎克隆模拟结算得到每处战力，评分 = 占区概率 + 战力差 + 关键地争夺 + 未来潜力；新兵加噪声与失误、宿将 1-ply、军神完整搜索；根据局势加注/撤军；输出中文「军师曰」评语。
- [ ] LLM：`OpenAICompatiblePlanner` 构造系统提示与用户 JSON，调用 `${baseUrl}/chat/completions`，解析 JSON（含代码块剥离），用 `validatePlan` 约束合法行动，失败回退启发式；支持超时/错误中文说明。
- [ ] 测试：所有难度输出计划均通过引擎合法性校验；LLM 用 mock fetch 验证成功、非法 JSON、超时/网络错误回退；公开视图不泄漏玩家手牌。

### Task 6：视觉资产生成器

**文件**：`src/art/CardArt.tsx`、`src/art/characterArt.ts`、`src/art/LocationArt.tsx`、`src/ui/CardView.tsx`

- [ ] 角色立绘参数：势力、性别、头冠（冕/盔/巾/冠/髻）、胡须（无/短须/长髯/虬髯）、兵器（刀/枪/弓/扇/剑/戟/令旗）、色调、背景意象。为 45 名角色各设参数。
- [ ] SVG 人物半身像：渐变阵营底、远山/火焰/水纹/云纹、肩甲、面部、眉眼、须发、头饰、金线描边与墨迹点染；用 `useId` 避免渐变 id 冲突。
- [ ] `LocationArt`：12 个地点的极简意象（关隘、江火、营帐、竹林等）用于地点卡头图。
- [ ] `CardView`：手牌、战场、预览三种密度；费用印、战力徽、姓名、势力条、能力文本、台词；战力颜色反映增益/减益。
- [ ] 验证：临时画廊页截图检查 45 张立绘可辨识、无 id 冲突。

### Task 7：设计系统与大厅/备战/编组

**文件**：`src/styles/`、`src/ui/HomeScreen.tsx`、`src/ui/BattlePrep.tsx`、`src/ui/DeckBuilder.tsx`、`src/ui/Modals.tsx`、`src/storage.ts`

- [ ] CSS 令牌（色、字、间距、圆角、阴影、动效）、背景纹理与可复用按钮/漆木面板。
- [ ] 首页：竖排标题、朱印、山水/军旗背景、主菜单、战绩条、首次进入引导。
- [ ] 备战：5 套预组选择 + 当前 12 张牌曲线预览 + 难度（新兵/宿将/军神）+ AI 模式（本地/大模型，未配置时提示）+ 出征。
- [ ] 编组：45 张牌筛选（势力/费用/搜索）、12 槽位、费用曲线、保存牌组、删除自定义、锁定预组只读复制。
- [ ] 规则弹窗、设置弹窗（音频开关、API 配置的正确字段：baseUrl/apiKey/model/timeout、测试连接）。
- [ ] 持久化：设置、当前牌组、自定义牌组、战绩。

### Task 8：战斗界面与交互

**文件**：`src/uiarti/BattleScreen.tsx`、`src/ui/LocationPanel.tsx`、`src/ui/HandArea.tsx`、`src/ui/ResultModal.tsx`、`src/ui/components.tsx`、`src/audio.ts`

- [ ] 布局：顶部回合/彩头栏，敌方手牌与牌库，三列地点（地点头图、效果、占区标记、敌我 4 格槽位、双方战力），玩家手牌与操作栏。
- [ ] 交互：点击选中手牌→合法地点高亮→点击地点或拖拽出牌；悬停/聚焦放大卡面；费用不足或区域未揭示给出原因提示；加注/撤军确认；结束回合。
- [ ] 翻牌播放：按 `RevealStep[]` 快照逐帧更新并高亮当前牌、弹出战报文本；自动滚到关键事件；动画期间禁用操作（提供加速/跳过？自动约 700ms/步，可点击加速）。
- [ ] AI 回合：回合开始后异步调用规划器，显示「军师推演中」；返回后应用暗牌/加注/撤军；LLM 失败回退并轻提示；AI 评语显示。
- [ ] 结算弹窗：胜/败/和朱印、地点明细、军功变化、AI 评语、再战/返回；更新本地战绩。
- [ ] 音效：WebAudio 合成（选中、落子、翻牌、增益、减益、摧毁、加注、胜、败、按钮），静音开关。
- [ ] 键盘与可访问性：按钮原生可聚焦；卡牌可 Enter 选中；Esc 取消；`prefers-reduced-motion`；小屏适配。

### Task 9：测试与验收

**文件**：`tests/e2e.spec.ts` 或 `scripts/e2e.mjs`、`screenshots/`、`README.md`

- [ ] Vitest 全量通过（引擎、能力、地点、AI、LLM）。
- [ ] Playwright 使用系统 Chrome：大厅→准备→编组（保存）→出征→完整打一局（本地 AI 快速难度，必要时通过页面上的合法操作驱动）→结算→再战；过程中无 console error。
- [ ] 截图：`home.png`、`prep.png`、`deckbuilder.png`、`battleturn1.png`、`battlereveal.png`、`result.png`（1440×900 与 1280×720）。逐一查看并修正视觉问题至少一轮。
- [ ] `npm run build` 通过；`npm test` 通过；README 含玩法、运行、LLM 配置、架构说明。

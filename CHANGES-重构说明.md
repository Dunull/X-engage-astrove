# 重构说明：四功能防卡死调度器 + 设置 UI 简化

基线：main `4121b89`（五项修复）。本次改动未 push，等确认后推 main。
改动文件：`content.js`、`popup.html`、`popup.css`。无新依赖，原有功能语义与设置含义不变（排除非蓝 V、输入框保存链路等已修复口径保留）。

## 一、四功能逻辑重构（全自动关注 / 一键回关蓝 V / 一键取关非蓝 V / 全自动回复）

### 卡住的共性根因
1. 单布尔锁（`automationRunning`/`relationRunning`）无看门狗：任一 await 不 settle 或长真人暂停（设置最高 3600 秒）期间所有 tick 直接 return，全卡死且无状态说明。
2. 固定优先级 relation > follow > reply 且不让行：relation 流程 done/empty/error 等待期仍占位 return，其他功能永远不跑；全自动关注开启时全自动回复永远轮不到。
3. 流程状态残留：三类 flow 存 sessionStorage 无 `updatedAt` 过期恢复；`saveFollowFlow` 关闭后可写回旧流程。
4. tick 顶层抛错无兜底，interval 每轮重复抛错静默卡住；error 流程每 15 秒无限重试占位。

### 新调度器设计（content.js）
- **统一调度器**：relation（回关+取关共用）/ follow（裂变+基础自动关注）/ reply / manual 各有独立状态（idle/running/waiting/blocked/stalled/backoff/done/error、generation、failures、nextAllowedAt、lastStartedAt/lastHeartbeatAt、lastError）；全局页面锁带 owner+generation+deadline，同步获取防 tick 竞态。
- **心跳看门狗**：`automationHeartbeat(feature)` 仅锁持有者（owner+generation 校验）能续命。watchdog：relation/follow 60 秒、reply 90 秒、manual 5400 秒，均大于单步合法最长等待；长扫描靠心跳点续命（relation 逐页拉取/扫描步进、reply 各阶段、follow 候选处理等）。tick 每轮先做看门狗检查再判锁；超时判定卡住：记日志、generation++ 使旧运行失效、失败退避、释放锁让其他功能继续；旧 promise settle 前该功能不重入（防并发重复点击），settle 时 generation 校验不清新锁。
- **公平调度不饿死**：relation 终态 done/empty、error 退避、等待期一律让行；本轮 idle/waiting/冷却同 tick fall-through 下一个功能；多功能可运行时 round-robin 轮转。页面占用明示：relation 积极占用列表页时 follow/reply blocked 并在状态行写明被谁占用；reply 详情进行中挡 follow/relation 防导航打断；follow 占用种子/搜索页只挡 reply，不挡有限批次的 relation。
- **失败退避**：失败 failures++，退避 1/2/4/8/16/32 秒封顶 60 秒，成功清零；状态行显示退避剩余秒数。
- **陈旧流程恢复**：三类 save*Flow 统一 stamp `updatedAt`；follow seed-page/discover-search 超 10 分钟无进展重置 idle；reply 进行中 phase 超 10 分钟且不在对应详情页时无草稿清理、有草稿转 manual-review（submitting/manual-review 安全暂停不自动清）；relation loading/error 超 10 分钟重置重试并计退避。
- **关闭立即停止不写回**：关闭功能 bump generation、释放锁、清调度状态；`saveFollowFlow` 加与 relation 同款不写回防护；reply 关闭转 manual-review 的保存语义保留；开启时清退避可立即启动。
- **长真人暂停不占锁**：暂停 >30 秒改为调度层 pauseUntil 延后下一次自动化并立即返回（日志说明），短暂停保持原 await 语义。
- **状态可见**：状态面板三行追加调度状态（运行中已 Xs / 被谁占用 / 退避 Xs 后重试 / 已判定卡住自动恢复 / 真人暂停约 Xs）。
- **手动互斥**：处理当前帖子改用调度锁 owner='manual'，同样有看门狗。

## 二、设置 UI 简化（popup.html / popup.css）
- **删文字**：field/control-row 的 small 说明 32 处删到 4 处（仅留今日统计标签与 Key 状态），删 eyebrow 英文小标、品牌副标题、field-hint 段落；标题缩短（运行概况→概况等）。全部 103 个 id 原样保留，保存链路不受影响。
- **提高密度**：header/tabs/面板 padding 缩小，统计卡 2 列→3 列，control-row 更矮，功能状态列表改双列小字密排，字段间距缩小。
- **柔和现代风**：粉紫+奶油渐变点缀、大圆角（14–16px）、柔和阴影、胶囊 tabs（选中渐变填充）、语言/排除/地区选项改胶囊 chip（选中渐变填充）、开关/按钮胶囊化；深色主题同步适配；字体缩放变量继续生效；宽度保持 410px。

## 三、验证
- `node --check` content.js / popup.js / background.js 通过。
- 现有测试 `tests/heat-math.test.cjs` 5/5 通过。
- 调度器静态断言 93 项 + 行为模拟 23 项全过（锁互斥、心跳续命/错 owner 不续命、看门狗判定、orphan 不重入但其他功能可跑、旧 settle 不清新锁、关闭 bump、退避封顶 1/2/4/8/16/32/60）。
- popup id 集合改前改后一致（103 个），CSS 大括号平衡，HTML 解析正常。

## 四、风险
- 未做真机 X 页面验证：占用/让行切换时的导航接管节奏（如 relation 完成同 tick reply 接管跳回主页）需实机观察。
- 看门狗判定卡住后旧 promise 仍可能在后台完成点击动作（与新运行的其他功能并发），是释放锁恢复的固有取舍；同功能已防重入。
- Grok 生成无桥接超时，挂死 >90 秒会被判定卡住，reply 等其 settle 前不重入，其他功能可继续。
- 基础自动关注与 reply 都 idle 时同 tick 双扫描，CPU 开销较旧隔轮交替略高。

## 三、实机反馈修复（2027-01-01，未 push）

1. **全自动关注停在自己的认证关注者页滚动**：根因是旧逻辑无种子时把自己账号当初始种子（bootstrap），且任何关注者页都被当种子页处理，于是停在自己页面扫到列表底部才切换。修复：自己账号永不作种子（残留自己种子自动清掉）；停在自己的认证关注者页时立即选目标种子并导航到其 `verified_followers`，无种子走搜索发现新种子；当前页面与流程记录的目标种子不匹配时明确报错并离开，不在错误页面滚动；状态文案不再显示裂变自己。
2. **全自动回复排除条件横排占满**：从三列网格中移出，整行横排，三个选项等分占满水平空间不换行。
3. **选中态加强**：chip 选中改为深粉紫渐变填充+紫色描边+内圈高光+加粗+✓ 对勾，未选中描边加深；开关选中同步加深；深色主题同步更亮渐变与粉色描边。

验证：`node --check` 通过；现有测试 5/5；静态断言（自己不作种子、目标导航、排除行布局、选中态、id 保留）全过。未真机验证。

## 四、全自动关注裂变链纠正（2027-01-01）

用户纠正：全自动关注应首先从自己的已认证关注者裂变——只关注日区作者时，先在自己的已认证关注者中找到日区作者，再进他的认证粉丝列表找符合条件的目标，如此逐层裂变；关键词搜索保留，仅当自己的已认证关注者没有符合条件的时作兜底。上一版「自己永不作种子、无种子走搜索」理解反了，本节取代第三节第 1 条的种子来源口径（不在自己页面滚动扫描这一点保留）。

实现（content.js）：
- 第一层种子池 = 自己的已认证关注者：`replenishSeedsFromOwnVerifiedFollowers` 经接口翻页（游标 `ownSeedCursor` 保存在 flow，每轮最多 5 页×100 人、每批最多补 20 个种子），筛出符合已选地区条件的个人蓝 V 作者入种子队列；已在队列/已耗尽（failedSeeds）/自己账号跳过防重复。
- 种子筛选 `evaluateFollowSeed` 只看个人蓝 V + 地区（+非受保护/非广告简介）；粉丝/关注/比例上限仍只约束要关注的目标，不挡大作者作种子。种子页校验、种子池扩张同步改用种子筛选。
- 种子队列空了先回自己的已认证关注者筛下一批（游标续翻）；全池翻完仍无合格种子才走关键词搜索兜底，并记 10 分钟冷却（`ownSeedNoneUntil`，期间直接搜索、到期先回种子池复查）；接口失败或还没翻完则稍后继续筛，不提前搜索。
- 新关注的合格目标仍入种子队列逐层裂变；防卡死调度器/看门狗、排除非蓝 V 等已修复口径不变，无新依赖。

验证：`node --check` 三文件通过；现有测试 5/5；裂变链自测通过（大粉丝日区作者可作种子但不作目标、中文/非蓝 V 过滤、已耗尽种子跳过、全池无合格才 exhausted 触发搜索兜底、接口失败不触发搜索）。

## 追加（2027-01-01）：AI 回复中文翻译展示 + 候选数量修复

基线 main `0bc4db4`。改动 `content.js`、`styles.css`，新增 `tests/ai-reply.test.cjs`。

1. **候选数量设置无效（默认 5 只生成 1 条）根因**：默认系统提示写了「一文だけ / 只输出这一句」，压过模板 `{count}`；且模型把多条塞进同一代码块时旧解析整块算 1 条。修复：系统提示与用户提示末尾追加「候选数量必须遵守」覆盖指令（恰好 N 条、每条独立代码块）；解析拆分单代码块内多行/编号候选；生成少于设置条数时按缺口补生成（最多再试 2 次、要求不重复），状态行显示实际/目标条数。
2. **中文翻译只展示不发送**：候选面板每条原文下方附「中文翻译（仅供查看，不会发送）：…」，一次批量请求翻译全部候选（JSON 数组对齐顺序）；候选数为 1 直填模式填入后以提示展示翻译。填入/复制/发送始终只用原文候选，翻译不进回复框。另修日文含汉字被误判中文导致不翻译的问题（含假名必译）。
3. **验证**：`node --check` content/background/popup 通过；`node --test tests/*.test.cjs` 11/11（新增 6 项：数量指令、5 条解析、单块拆分、日文汉字需译、批量译文解析、翻译仅展示静态守卫）。

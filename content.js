// X-Engaga-Astrove — timeline, heat badges, AI reply generation and opt-in automation.
// Runs in MAIN world because X's React timeline and the logged-in Grok session live there.
(() => {
  'use strict';
  if (window.__xeeContentLoaded) return;
  window.__xeeContentLoaded = true;

  const SETTINGS_DEFAULTS = {
    trendingThreshold: 1000,
    viralThreshold: 10000,
    stalledThreshold: 100,
    highReplyRate: 1,
    highRetweetRate: 0.5,
    highLikeRate: 3,
    badgeStyle: 'pill-solid',
  badgeIconEnabled: true,
  badgeIconStyle: 'emoji',
    aiProvider: 'gemini',
    aiModel: 'gemini-3.5-flash-lite',
    aiBaseUrl: 'https://api.openai.com/v1',
    aiOllamaUrl: 'http://127.0.0.1:11434/api/generate',
    aiOllamaModel: 'qwen2.5:3b',
    aiSysPrompt: 'あなたはSNSを利用する普通のユーザーです。自然で親しみやすい日本語の返信を一文だけ作成してください。返信本文のみを出力し、{max}文字の範囲内、引用符・絵文字・ハッシュタグ・文末の句点は使わないでください。',
    aiPromptTemplates: [
      { id: 'default', name: '默认评论', prompt: '[推文内容]\n\n为我生成针对该推文的{count}条评论，每条评论用代码块包裹' },
      { id: 'short', name: '随口短评', prompt: '[推文内容]\n\n只抓帖子里最有感觉的一个点，像刷到随手回一句：口语、带语气词、可以省略和倒装，不要复述帖子内容，不要升华总结。日文可自然带〜、笑、草之类但别堆砌，中文就像跟朋友随口吐槽。每条单独放在一个代码块中，不要编号、不要解释；{count}条角度互不重复，每条字数在{max}字之间，句末不加句号，不加话题标签，表情最多1个且不要每条都加。像真人随手打的，不要翻译腔、不要AI总结腔。' },
      { id: 'friendly', name: '共鸣互动', prompt: '[推文内容]\n\n先接住对方的情绪或处境，再补一句自己的感受，结尾可以自然抛一个小问题引对方回复。不要客服式安慰，不要说教，不要空喊加油。每条单独放在一个代码块中，不要编号、不要解释；{count}条角度互不重复，每条字数在{max}字之间，句末不加句号，不加话题标签，表情最多1个且不要每条都加。像真人随手打的，不要翻译腔、不要AI总结腔。' },
      { id: 'question', name: '观点站队', prompt: '[推文内容]\n\n明确选边表态：一句观点加一句具体理由或反问，落到帖子里的具体画面或机制上，不要空喊，不要两边讨好。语气可以有点狠，但不骂人、不攻击群体、不编造帖子里没有的事实。每条单独放在一个代码块中，不要编号、不要解释；{count}条角度互不重复，每条字数在{max}字之间，句末不加句号，不加话题标签，表情最多1个且不要每条都加。像真人随手打的，不要翻译腔、不要AI总结腔。' },
      { id: 'tsukkomi', name: '吐槽玩梗', prompt: '[推文内容]\n\n抓帖子里最离谱或最好笑的一个细节吐槽，用类比、夸张或反差制造笑点，梗要一读就懂，不要解释笑点，不要硬凑谐音梗，不要复述事件经过。每条单独放在一个代码块中，不要编号、不要解释；{count}条角度互不重复，每条字数在{max}字之间，句末不加句号，不加话题标签，表情最多1个且不要每条都加。像真人随手打的，不要翻译腔、不要AI总结腔。' },
      { id: 'daily', name: '日常生活感', prompt: '[推文内容]\n\n像普通女生日常刷到随手回的：带一点生活气息，只用和帖子相关的日常细节（吃喝、天气、通勤、花钱、恋爱日常等），句子连着写、少空行，结尾用语气词或小表情自然收住。每条单独放在一个代码块中，不要编号、不要解释；{count}条角度互不重复，每条字数在{max}字之间，句末不加句号，不加话题标签，表情最多1个且不要每条都加。像真人随手打的，不要翻译腔、不要AI总结腔。' },
      { id: 'news', name: '新闻吃瓜点评', prompt: '[推文内容]\n\n适合事故、社会、娱乐新闻帖：先点出帖子里最关键的具体事实，再给一句自己的观点，观点落到责任、机制或人性上。不要复述新闻稿，不要把未证实的说法写成事实，不要只罗列事实没有观点。每条单独放在一个代码块中，不要编号、不要解释；{count}条角度互不重复，每条字数在{max}字之间，句末不加句号，不加话题标签，表情最多1个且不要每条都加。像真人随手打的，不要翻译腔、不要AI总结腔。' },
    ],
    aiSelectedPromptId: 'default',
    aiTemporaryChat: true,
    replyLanguageMode: 'ja',
    replyPostLanguage: ['zh', 'ja'],
    aiReplyCount: 5,
  maxCharsMin: 30,
  maxCharsMax: 80,
    uiFontScale: 1.2,
    autoLike: true,
    autoReplyDraft: false,
    dailyLikeLimit: 100,
    dailyReplyLimit: 100,
      fullReplyIntervalMinSec: 30,
  fullReplyIntervalMaxSec: 120,
    cleanReplyDaysAgo: 3,
    cleanReplyIncludeNested: false,
    cleanReplyDailyMax: 80,
  cleanReplyMaxChars: 50,
  cleanReplyIntervalMinSec: 3,
  cleanReplyIntervalMaxSec: 20,
  scheduleEnabled: false,
  scheduleStart: '09:00',
  scheduleEnd: '23:00',
  minHeatPerHour: 0,
  blockedKeywords: '',
  followAuthorAfterReplyPercent: 0,
    fullReplyExclude: ['non-blue', 'text-only', 'image-only', 'mutual'],
    afterReplyLikeWaitMinMs: 2000,
    afterReplyLikeWaitMaxMs: 5000,
    fullReplyAfterDoneWaitMinMs: 2000,
    fullReplyAfterDoneWaitMaxMs: 5000,
    enterPostWaitMinMs: 8000,
    enterPostWaitMaxMs: 13000,
    humanizeAutomation: true,
  humanTypoPercent: 2,
    humanActionEveryMin: 3,
    humanActionEveryMax: 6,
    humanPauseMinMs: 8000,
    humanPauseMaxMs: 18000,
    humanIdleMinMs: 300000,
    humanIdleMaxMs: 600000,
    followIntervalMs: 250,
    followCooldownMinMs: 120000,
    followCooldownMaxMs: 120000,
    followRegion: ['ja'],
  followMaxFollowers: 3500,
    followMaxFollowing: 3500,
    followMinRatioPercent: 85,
    unfollowMaxPerRun: 50,
    ownHandles: 'astrovelab',
    blockedUserIds: 'whyyoutouzhele, SydneyDad1, wangzhian8848, fangshimin, HuXijin_GT, chenping_2018, YMN2018, shenyi_2018, ma_dugong, wangdan1989, wuerkaixi, tengbiao, realcaixia, iguangcheng, shenmacro, zhangjie_2020',
    autoFollow: false,
    leaderboardEnabled: true,
    leaderboardCount: 10,
    themeMode: 'system',
  };

  const PAGE_AUTOMATION_DEFAULTS = {
    autoReplyFull: false,
    autoFollowFull: false,
    unfollowNonBlueV: false,
    followBlueFollowers: false,
    cleanRepliesFull: false,
  };
  const CONTENT_FONT_SIZES = [9, 10, 10.5, 11, 12, 13, 14, 16, 17, 24];
  let settings = { ...SETTINGS_DEFAULTS };
  let pageAutomation = { ...PAGE_AUTOMATION_DEFAULTS };
  const tweetDataStore = new Map();
  const VIEW_HISTORY_STORAGE_KEY = 'xee-view-history-v1';
  const VIEW_SAMPLE_INTERVAL_MS = 30 * 1000;
  const VIEW_HISTORY_WINDOW_MS = 2 * 60 * 60 * 1000;
  const VIEW_HISTORY_MAX_TWEETS = 2000;
  const VIEW_HISTORY_MAX_SAMPLES = 160;
  const tweetViewHistory = new Map();
  let viewHistoryLoaded = false;
  let viewHistorySynced = false;
  let viewHistorySaveTimer = 0;
  let viewHistoryDirty = false;
  const viewHistoryDirtyKeys = new Set();
  // 浏览量回落重置基线的时间；合并其他标签页数据时忽略重置前的旧样本。
  const viewHistoryResetAt = new Map();
  const articleTweetIds = new WeakMap();
  const articlesByTweetId = new Map();
  const pendingArticles = new Set();
  const pendingTweetIds = new Set();
  const pendingRequests = new Map();
  const doneCache = new Map();
  function cacheDone(key, value) {
    doneCache.delete(key);
    doneCache.set(key, value);
    while (doneCache.size > 1500) doneCache.delete(doneCache.keys().next().value);
  }
  let requestSeq = 0;
  let dailyStatus = { replyCount: 0, draftCount: 0, likeCount: 0, followCount: 0, unfollowCount: 0, followCooldownUntil: 0 };
  let followCooldownUntil = 0;
  let followCooldownStatusCheckedAt = 0;
  let activeFollowRateContext = null;
  const followApiRequestTimes = new Map();
  let aiPanel = null;
  let renderQueued = false;
  let fullRenderRequested = false;
  // --- 自动化统一调度器 -----------------------------------------------------
  // 四个自动化功能（全自动关注 / 一键回关蓝 V / 一键取关非蓝 V / 全自动回复）
  // 共用一个页面，但各自有独立状态；全局页面锁带 owner + generation + deadline。
  // 旧实现是单个布尔锁 + 固定优先级：任一 await 不结束就全卡死，终态/等待中的
  // 高优先级功能还会饿死其他功能。这里改为：心跳看门狗判定卡住并释放锁、
  // 终态/等待/退避一律让行、失败指数退避（上限 60 秒）。全自动关注与全自动
  // 回复可同时开启：关注优先，平台关注冷却期间才启动回复；冷却结束时若一条
  // 回复已在进行则先让它完整收尾，再恢复关注，避免中途丢弃草稿/发送状态。
  // relation 同时代表一键回关与一键取关（共用 relationTick/RELATION_SPECS），
  // follow 同时代表全自动关注裂变与基础 settings.autoFollow，manual 是手动处理。
  const AUTOMATION_FEATURE_ORDER = ['clean', 'relation', 'follow', 'reply'];
  const AUTOMATION_FEATURE_LABELS = {
    relation: '一键回关/取关',
    follow: '全自动关注',
    reply: '全自动回复',
    clean: '全自动清理回复',
    manual: '手动处理',
  };
  // 看门狗期限 = 最后心跳 + watchdogMs，必须大于单步合法最长等待：
  // relation 桥接拉页 30 秒、资料 20 秒、确认弹窗约 8.5 秒，扫描靠心跳续命；
  // follow 资料/关注者桥接 20 秒、短真人暂停最多 await 30 秒（wait 抖动后约 36 秒）；
  // reply AI 生成/翻译桥接各 60 秒、等发送确认最长约 50 秒，阶段保存与等待循环有心跳；
  // manual 打开回复框等待可被用户设到 3600 秒（抖动后约 4320 秒），期限须覆盖它。
  const AUTOMATION_WATCHDOG_MS = { relation: 60000, follow: 60000, reply: 90000, clean: 90000, manual: 5400000 };
  const AUTOMATION_STALE_FLOW_MS = 10 * 60 * 1000;
  // 超过 30 秒的真人暂停不再 await 占锁，改为延后下一次自动化运行。
  const AUTOMATION_LONG_PAUSE_MS = 30000;
  // 等待剩余超过该值时视为「没有在积极占用页面」，其他功能可以接管页面；
  // 短等待（如关系操作间隔、列表渲染）仍算占用，避免来回跳转打断流程。
  const AUTOMATION_OCCUPY_WAIT_MS = 5000;

  function createAutomationFeatureState() {
    return {
      // idle / running / waiting / blocked / stalled / backoff / done / error
      state: 'idle',
      generation: 0,
      failures: 0,
      nextAllowedAt: 0,
      lastStartedAt: 0,
      lastHeartbeatAt: 0,
      lastError: '',
      blockedBy: '',
      waitingReason: '',
      // 当前持有页面锁运行的代际；被看门狗/关闭判定失效但 promise 尚未
      // settle 的代际记在 orphanedGeneration，该功能在此之前不重入，
      // 防止旧运行与新运行并发点击同一批按钮。
      runningGeneration: 0,
      orphanedGeneration: 0,
      stalledAt: 0,
    };
  }

  const automationScheduler = {
    // 全局页面锁：{ owner, generation, acquiredAt, deadline } 或 null。
    lock: null,
    // 长真人暂停延后到此时刻再跑下一次自动化（不占锁，状态行可见）。
    pauseUntil: 0,
    // tick 顶层异常的退避，避免 interval 每轮重复抛错刷屏。
    tickFailures: 0,
    tickNextAllowedAt: 0,
    tickLoopActive: false,
    lastStatusErrorAt: 0,
    features: {
      relation: createAutomationFeatureState(),
      follow: createAutomationFeatureState(),
      reply: createAutomationFeatureState(),
      clean: createAutomationFeatureState(),
      manual: createAutomationFeatureState(),
    },
  };

  function automationFeatureState(feature) {
    return automationScheduler.features[feature] || null;
  }

  // 进展点心跳：只有当前锁持有者（owner + generation 都对得上）才能续命，
  // 被判定卡住/关闭的旧运行之后再调用也不会把新锁的期限推后。
  function automationHeartbeat(feature) {
    const state = automationFeatureState(feature);
    const lock = automationScheduler.lock;
    if (!state || !lock || lock.owner !== feature
      || lock.generation !== state.runningGeneration) return;
    const now = Date.now();
    state.lastHeartbeatAt = now;
    lock.deadline = now + (AUTOMATION_WATCHDOG_MS[feature] || 60000);
  }

  function automationHeartbeatCurrent() {
    const lock = automationScheduler.lock;
    if (lock) automationHeartbeat(lock.owner);
  }

  function automationBackoffMs(failures) {
    const count = Math.max(1, Number(failures) || 1);
    return Math.min(60000, 1000 * (2 ** Math.min(6, count - 1)));
  }

  // 异常提醒与限流降速：连续失败计数、限流倍率（回复间隔乘倍率，成功后清零）。
  let consecutiveAutomationFailures = 0;
  let rateLimitMultiplier = 1;
  let automationAlertText = '';
  const RATE_LIMIT_TEXT_RE = /rate[\s_-]?limit|too many requests|try again later|temporarily (?:blocked|limited)|限流|请求过多|請求過多|操作频繁|操作頻繁|稍后.*再试|稍後.*再試/i;
  function publishRuntimeStatus() {
    let nextReplyAt = 0;
    try { nextReplyAt = Number(sessionStorage.getItem('xee-full-reply-next-at-v1')) || 0; } catch (_) {}
    bridgeSend('XEE_RUNTIME_STATUS', { nextReplyAt, alert: automationAlertText });
  }
  function noteAutomationSuccess() {
    if (consecutiveAutomationFailures || rateLimitMultiplier !== 1 || automationAlertText) {
      consecutiveAutomationFailures = 0;
      rateLimitMultiplier = 1;
      automationAlertText = '';
      publishRuntimeStatus();
    }
  }
  function noteAutomationFailure(feature, error, stateName = 'backoff') {
    const state = automationFeatureState(feature);
    if (!state) return;
    consecutiveAutomationFailures += 1;
    const errorText = String(error?.message || error || '');
    if (RATE_LIMIT_TEXT_RE.test(errorText)) {
      rateLimitMultiplier = Math.min(8, rateLimitMultiplier * 2);
      automationAlertText = `检测到限流，回复间隔已自动拉长 ${rateLimitMultiplier} 倍`;
      bridgeSend('XEE_LOG', { line: `异常提醒：${automationAlertText}（${errorText.slice(0, 120)}）` });
      publishRuntimeStatus();
    } else if (consecutiveAutomationFailures >= 3) {
      automationAlertText = `自动化连续失败 ${consecutiveAutomationFailures} 次：${errorText.slice(0, 120)}`;
      bridgeSend('XEE_LOG', { line: `异常提醒：${automationAlertText}` });
      publishRuntimeStatus();
    }
    state.failures += 1;
    state.lastError = String(error?.message || error || '未知错误').slice(0, 300);
    state.nextAllowedAt = Date.now() + automationBackoffMs(state.failures);
    state.state = stateName;
    state.blockedBy = '';
  }

  // 同步获取页面锁（检查与占用之间不能有 await，否则两个 tick 会竞态）。
  // 该功能有尚未 settle 的失效旧运行时拒绝重入。
  function tryAcquireAutomationLock(feature) {
    const state = automationFeatureState(feature);
    if (!state || automationScheduler.lock || state.orphanedGeneration) return 0;
    const now = Date.now();
    const generation = ++state.generation;
    state.runningGeneration = generation;
    state.state = 'running';
    state.blockedBy = '';
    state.waitingReason = '';
    state.lastStartedAt = now;
    state.lastHeartbeatAt = now;
    automationScheduler.lock = {
      owner: feature,
      generation,
      acquiredAt: now,
      deadline: now + (AUTOMATION_WATCHDOG_MS[feature] || 60000),
    };
    return generation;
  }

  // 释放页面锁：只有 owner + generation 都对得上才清锁，旧 promise 晚到
  // settle 时不会清掉新运行的锁；同时清掉自己的 orphaned 标记允许重入。
  function releaseAutomationLock(feature, generation) {
    const state = automationFeatureState(feature);
    if (!state || !generation) return;
    const lock = automationScheduler.lock;
    if (lock && lock.owner === feature && lock.generation === generation) {
      automationScheduler.lock = null;
    }
    if (state.runningGeneration === generation) state.runningGeneration = 0;
    if (state.orphanedGeneration === generation) state.orphanedGeneration = 0;
    if (state.state === 'running' || state.state === 'stalled') state.state = 'idle';
  }

  // 看门狗：锁持有者超过 deadline 没有心跳就判定卡住——记日志、generation++
  // 使旧运行失效、计一次失败并退避、释放页面锁让其他功能继续；旧 promise
  // settle 前该功能不重入（orphanedGeneration）。每个 tick 都先做此检查，
  // 不能因为锁被占就直接 return 跳过。
  function checkAutomationWatchdog(now = Date.now()) {
    const lock = automationScheduler.lock;
    if (!lock || now <= lock.deadline) return false;
    const feature = lock.owner;
    const state = automationFeatureState(feature);
    automationScheduler.lock = null;
    if (state) {
      state.generation += 1;
      state.orphanedGeneration = lock.generation;
      state.stalledAt = now;
      noteAutomationFailure(feature,
        `超过 ${Math.round((AUTOMATION_WATCHDOG_MS[feature] || 60000) / 1000)} 秒无进展心跳，判定卡住并自动恢复`,
        'stalled');
    }
    bridgeSend('XEE_LOG', {
      line: `${AUTOMATION_FEATURE_LABELS[feature] || feature}长时间无进展，判定卡住：已释放页面锁并退避，其他功能可继续；该功能等上一轮真正结束后再恢复`,
    });
    return true;
  }

  // 功能关闭：立即 bump generation 使运行中的旧流程失效、释放它持有的锁、
  // 清调度状态。旧 promise settle 前不重入（防关掉马上重开时并发点击）。
  function stopAutomationFeature(feature, { clearState = true } = {}) {
    const state = automationFeatureState(feature);
    if (!state) return;
    state.generation += 1;
    const lock = automationScheduler.lock;
    if (lock && lock.owner === feature) {
      state.orphanedGeneration = lock.generation;
      automationScheduler.lock = null;
    }
    state.state = 'idle';
    state.blockedBy = '';
    state.waitingReason = '';
    if (clearState) {
      state.failures = 0;
      state.nextAllowedAt = 0;
      state.lastError = '';
    }
  }

  // 功能刚开启：清掉之前的失败退避让它立刻能跑（orphaned 旧运行仍须等其结束）。
  function resetAutomationFeatureForEnable(feature) {
    const state = automationFeatureState(feature);
    if (!state) return;
    state.failures = 0;
    state.nextAllowedAt = 0;
    state.lastError = '';
    if (!state.orphanedGeneration && state.state !== 'running') state.state = 'idle';
  }

  // 长真人暂停延后：设置 pauseUntil 后立即返回，不再 await 占锁。
  function deferAutomationPause(pauseMs, logLine) {
    const until = Date.now() + Math.max(0, Number(pauseMs) || 0);
    automationScheduler.pauseUntil = Math.max(automationScheduler.pauseUntil, until);
    bridgeSend('XEE_LOG', {
      line: `${logLine}（已改为延后下一次自动化运行约 ${Math.round(pauseMs / 1000)} 秒，不占用调度锁）`,
    });
  }

  // 谁在积极占用当前页面（决定其他功能 blocked 还是可以接管）。
  // 这些判断只读流程状态，终态/错误/长等待一律不算占用、主动让行。
  // 功能已判定卡住（旧运行未 settle）或在长退避中时不再算占用页面，
  // 否则看门狗释放了锁，其他功能仍会被占用判断挡住、恢复形同虚设。
  function automationFeatureYielding(feature, now = Date.now()) {
    const state = automationFeatureState(feature);
    if (!state) return true;
    if (state.orphanedGeneration) return true;
    return Number(state.nextAllowedAt || 0) - now > AUTOMATION_OCCUPY_WAIT_MS;
  }

  function relationOccupiesPage(now = Date.now()) {
    if (automationFeatureYielding('relation', now)) return false;
    const feature = activeRelationFeature();
    if (!feature) return false;
    const flow = readRelationFlow();
    if (!flow || flow.feature !== feature) return false;
    if (['done', 'empty', 'error'].includes(String(flow.phase || ''))) return false;
    if (Number(flow.nextAllowedAt || 0) - now > AUTOMATION_OCCUPY_WAIT_MS) return false;
    return onRelationListPage(flow);
  }

  function followOccupiesPage(now = Date.now()) {
    if (automationFeatureYielding('follow', now)) return false;
    if (!pageAutomation.autoFollowFull) return false;
    const flow = readFollowFlow();
    if (!flow) return false;
    if (followCooldownRemainingMs() > AUTOMATION_OCCUPY_WAIT_MS) return false;
    if (Number(flow.nextAllowedAt || 0) - now > AUTOMATION_OCCUPY_WAIT_MS) return false;
    const seedPage = seedFollowersPageHandle();
    return (Boolean(seedPage) && !isOwnSeedPageHandle(seedPage) && flow.phase === 'seed-page')
      || (isFollowUserSearchPage() && flow.phase === 'discover-search');
  }

  function replyOccupiesPage(now = Date.now()) {
    if (automationFeatureYielding('reply', now)) return false;
    const flow = readFullReplyFlow();
    if (!flow) return false;
    const phase = String(flow.phase || '');
    if (phase === 'returning') return !isHomeTimelineRoute();
    // opening 已决定要打开帖子、submitting 正在发送，任何页面都算占用；
    // 其余进行中阶段只在对应详情页算占用，离开详情页后由陈旧恢复处理。
    if (phase === 'opening' || phase === 'submitting') return true;
    if (!['collecting', 'preparing-reply', 'drafting', 'drafted'].includes(phase)) return false;
    const statusId = location.pathname.match(/\/status\/(\d+)(?:[/?#]|$)/)?.[1] || '';
    return Boolean(statusId) && statusId === String(flow.tweetId || '');
  }

  function automationPageOccupiedBy(feature, now = Date.now()) {
    if (feature !== 'relation' && relationOccupiesPage(now)) return 'relation';
    // 已开始的回复（尤其 returning 返回时间线阶段）优先收尾，
    // 不能被关注占用反挡，否则两边互等死锁。
    if (feature === 'reply' && followOccupiesPage(now) && !replyOccupiesPage(now)) return 'follow';
    if (feature !== 'reply' && replyOccupiesPage(now)) return 'reply';
    return '';
  }

  // 状态行追加的调度状态（运行中已 Xs / 被谁占用 / 退避 Xs 后重试 /
  // 已判定卡住自动恢复），不替换原有步骤文案。
  function automationSchedulerStatusSuffix(feature) {
    try {
      const state = automationFeatureState(feature);
      if (!state) return '';
      const now = Date.now();
      const lock = automationScheduler.lock;
      if (lock && lock.owner === feature) {
        return ` · 调度：运行中已 ${Math.max(0, Math.round((now - lock.acquiredAt) / 1000))} 秒`;
      }
      if (state.orphanedGeneration) return ' · 调度：已判定卡住自动恢复，等待上一轮结束';
      if (lock && lock.owner === 'manual') return ' · 调度：被手动处理占用';
      const retryAt = Math.max(Number(state.nextAllowedAt) || 0,
        feature === 'relation' ? Number(readRelationFlow()?.nextAllowedAt || 0) : 0);
      if ((state.state === 'backoff' || state.state === 'error') && retryAt > now) {
        return ` · 调度：退避 ${Math.ceil((retryAt - now) / 1000)} 秒后重试`;
      }
      if (state.state === 'done') return '';
      const blockedBy = state.blockedBy || automationPageOccupiedBy(feature, now);
      if (blockedBy) {
        return ` · 调度：被${AUTOMATION_FEATURE_LABELS[blockedBy] || blockedBy}占用`;
      }
      if (automationScheduler.pauseUntil > now) {
        return ` · 调度：真人暂停约 ${Math.ceil((automationScheduler.pauseUntil - now) / 1000)} 秒`;
      }
      if (state.stalledAt && now - state.stalledAt < 60000) return ' · 调度：已判定卡住自动恢复';
      return '';
    } catch (_) { return ''; }
  }
  let fullReplyScanDiagnosticAt = 0;
  let automationTimer = null;
  let leaderboardEl = null;
  let leaderboardRaf = 0;
  let leaderboardCollapsed = false;
  let leaderboardExpandedHeight = 0;
  let leaderboardPreviousScrollY = null;
  let leaderboardSelectedTweetId = '';
  let leaderboardHighlightedArticle = null;
  let leaderboardHighlightTimer = null;
  let actionsSinceHumanPause = 0;
  let nextHumanPauseAfter = 0;
  let nextHumanIdleAt = 0;
  let nextVisibleFollowAt = 0;
  const visibleFollowRetryAt = new Map();
  const visibleFollowProcessed = new Set();
  const fullReplySkipped = new Set();
  // 语言/排除条件跳过只记日志去重，不进永久跳过集合；设置变更时一并清空，
  // 这样中途改语言选项后，之前看过的帖子会被重新考虑。
  const fullReplySkipLogged = new Set();
  const blockedAutomationSkipLogged = new Set();
  let activeFullAutoReplyId = '';
  let automationStatusEl = null;
  let followAutomationStatusNotice = '';
  let followAutomationStatusNoticeUntil = 0;
  // 记录提示属于哪个流程（follow / relation），避免两个状态行互相串显示。
  let automationStatusNoticeScope = '';
  const followSkipLogged = new Set();
  const recentCreatedTweetIds = new Map();

  function bridgeSend(type, payload = {}) {
    try { window.postMessage({ ...payload, __xee: true, type }, window.location.origin); } catch (_) {}
  }

  function normalizedFontScale(value = settings.uiFontScale) {
    const scale = Number(value);
    return [1, 1.1, 1.2, 1.3, 1.4].includes(scale) ? scale : 1.2;
  }

  function applyContentFontScale(value = settings.uiFontScale) {
    const root = document.documentElement;
    if (!root) return;
    const scale = normalizedFontScale(value);
    root.style.setProperty('--xee-font-scale', String(scale));
    for (const size of CONTENT_FONT_SIZES) {
      const variable = `--xee-font-size-${String(size).replace('.', '-')}px`;
      root.style.setProperty(variable, `${Math.round(size * scale * 10) / 10}px`);
    }
  }

  // 功能刚开启时先重新拉取设置再启动：popup 保存后 storage 变更同步到
  // content 是异步的，若立刻启动，队列上限/筛选/语言等会读到旧值，
  // 表现为「输入框设置了、启用后还是原来的值」。
  const pendingAutomationEnable = new Set();
  let pendingAutomationEnableTimer = 0;
  function flushPendingAutomationEnable() {
    if (pendingAutomationEnableTimer) {
      clearTimeout(pendingAutomationEnableTimer);
      pendingAutomationEnableTimer = 0;
    }
    if (!pendingAutomationEnable.size) return;
    const features = Array.from(pendingAutomationEnable);
    pendingAutomationEnable.clear();
    for (const feature of features) {
      if (pageAutomation[feature] && RELATION_SPECS[feature]) startRelationFlow(feature);
    }
    if (pageAutomation.autoReplyFull || pageAutomation.autoFollowFull
      || pageAutomation.unfollowNonBlueV || pageAutomation.followBlueFollowers || pageAutomation.cleanRepliesFull) void automationTick();
  }
  function deferAutomationEnable(features) {
    for (const feature of features) pendingAutomationEnable.add(feature);
    requestSettings();
    if (pendingAutomationEnableTimer) clearTimeout(pendingAutomationEnableTimer);
    // 设置同步异常时也不能永久不启动：2 秒后用当前设置兜底启动。
    pendingAutomationEnableTimer = setTimeout(flushPendingAutomationEnable, 2000);
  }

  function handlePageAutomationSync(status = {}) {
    const previous = pageAutomation;
    pageAutomation = {
      autoReplyFull: status?.autoReplyFull === true,
      autoFollowFull: status?.autoFollowFull === true,
      unfollowNonBlueV: status?.unfollowNonBlueV === true,
      followBlueFollowers: status?.followBlueFollowers === true,
      cleanRepliesFull: status?.cleanRepliesFull === true,
    };
    if (!previous.autoReplyFull && pageAutomation.autoReplyFull) {
      interruptAutomaticReplyDrafts();
      ensureFullReplyRunStarted();
    }
    if (previous.autoFollowFull !== pageAutomation.autoFollowFull
      || previous.unfollowNonBlueV !== pageAutomation.unfollowNonBlueV
      || previous.followBlueFollowers !== pageAutomation.followBlueFollowers
      || previous.cleanRepliesFull !== pageAutomation.cleanRepliesFull) startAutomationLoop();
    // 两个批量关系操作共用同一套流程状态；任一被关闭时立刻丢弃未完成的队列，
    // 新开启时（重新）创建队列。仅在实际切换时处理，避免页面刷新后重复触发。
    if (previous.unfollowNonBlueV && !pageAutomation.unfollowNonBlueV) clearRelationFlow();
    if (previous.followBlueFollowers && !pageAutomation.followBlueFollowers) clearRelationFlow();
    // 关闭立即停止：bump 该功能 generation 使运行中旧流程失效、释放页面锁、
    // 清调度状态；旧流程之后 save 也不会写回（saveFollowFlow/saveRelationFlow
    // 都有防护，reply 的 manual-review 保存语义保留，见下方）。
    if ((previous.unfollowNonBlueV && !pageAutomation.unfollowNonBlueV)
      || (previous.followBlueFollowers && !pageAutomation.followBlueFollowers)) {
      stopAutomationFeature('relation', {
        clearState: !pageAutomation.unfollowNonBlueV && !pageAutomation.followBlueFollowers,
      });
    }
    if (previous.autoFollowFull && !pageAutomation.autoFollowFull) {
      stopAutomationFeature('follow');
      clearFollowFlow();
    }
    if (previous.autoReplyFull && !pageAutomation.autoReplyFull) stopAutomationFeature('reply');
    if (previous.cleanRepliesFull && !pageAutomation.cleanRepliesFull) stopAutomationFeature('clean');
    const turningOn = ['autoReplyFull', 'autoFollowFull', 'unfollowNonBlueV', 'followBlueFollowers', 'cleanRepliesFull']
      .filter((feature) => !previous[feature] && pageAutomation[feature]);
    for (const feature of turningOn) {
      resetAutomationFeatureForEnable(
        feature === 'autoReplyFull' ? 'reply'
          : feature === 'autoFollowFull' ? 'follow'
            : feature === 'cleanRepliesFull' ? 'clean' : 'relation',
      );
    }
    for (const feature of ['autoReplyFull', 'autoFollowFull', 'unfollowNonBlueV', 'followBlueFollowers', 'cleanRepliesFull']) {
      if (previous[feature] && !pageAutomation[feature]) pendingAutomationEnable.delete(feature);
    }
    if (turningOn.length) deferAutomationEnable(turningOn);
    if (previous.autoReplyFull && !pageAutomation.autoReplyFull) {
      endFullReplyRunCounter();
      const flow = readFullReplyFlow();
      if (flow && ['opening', 'collecting', 'preparing-reply', 'drafting', 'drafted'].includes(flow.phase)) {
        flow.phase = 'manual-review';
        flow.lastError = '已在当前页面停止全自动回复';
        saveFullReplyFlow(flow);
      }
    }
    updateAutomationStatus();
    if (!turningOn.length && (pageAutomation.autoReplyFull || pageAutomation.autoFollowFull
      || pageAutomation.unfollowNonBlueV || pageAutomation.followBlueFollowers)) void automationTick();
  }

  function requestBridge(type, payload = {}, timeoutMs = 30000) {
    const requestId = `xee-${Date.now()}-${++requestSeq}`;
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        pendingRequests.delete(requestId);
        resolve({ ok: false, error: '等待扩展响应超时，请重试' });
      }, timeoutMs);
      pendingRequests.set(requestId, (result) => {
        clearTimeout(timer);
        pendingRequests.delete(requestId);
        resolve(result);
      });
      bridgeSend(type, { ...payload, requestId });
    });
  }

  window.addEventListener('message', (event) => {
    if (event.source !== window || event.origin !== window.location.origin
      || window.location.protocol !== 'https:'
      || !['x.com', 'pro.x.com'].includes(window.location.hostname)) return;
    const message = event.data;
    if (!message || message.__xee !== true || typeof message.type !== 'string') return;
    if (message.type === 'XEE_VIEW_HISTORY_SYNC') {
      viewHistorySynced = true;
      loadTweetViewHistory();
      mergeTweetViewHistory(parseStoredViewHistory(
        message.history || {}, Date.now() - VIEW_HISTORY_WINDOW_MS,
      ));
      scheduleRender();
      scheduleLeaderboardRender();
    } else if (message.type === 'XEE_SETTINGS') {
      // bridge 可能先于本脚本发来采样同步而被错过，设置到达时补请求一次。
      if (!viewHistorySynced) bridgeSend('XEE_REQUEST_VIEW_HISTORY');
      const previousBlockedUserIds = String(settings.blockedUserIds || '');
      const previousReplyFilter = JSON.stringify([
        settings.replyPostLanguage, settings.replyLanguageMode, settings.fullReplyExclude,
      ]);
      // 旧版本用 trending / viral / lowVelocityThreshold / wiltedThreshold 保存阈值，
      // 读取时迁移到新键，避免旧已保存值被默认值覆盖。
      const incoming = { ...(message.settings || {}) };
      const alias = (nextKey, legacyKeys) => {
        if (incoming[nextKey] !== undefined) return;
        for (const legacyKey of legacyKeys) {
          const value = Number(incoming[legacyKey]);
          if (incoming[legacyKey] !== undefined && Number.isFinite(value) && value >= 0) {
            incoming[nextKey] = value;
            return;
          }
        }
      };
      alias('stalledThreshold', ['lowVelocityThreshold', 'wiltedThreshold']);
      alias('trendingThreshold', ['trending']);
      alias('viralThreshold', ['viral']);
      settings = { ...SETTINGS_DEFAULTS, ...incoming };
      if (previousBlockedUserIds !== String(settings.blockedUserIds || '')) blockedAutomationSkipLogged.clear();
      const nextReplyFilter = JSON.stringify([
        settings.replyPostLanguage, settings.replyLanguageMode, settings.fullReplyExclude,
      ]);
      if (previousReplyFilter !== nextReplyFilter) {
        fullReplySkipped.clear();
        fullReplySkipLogged.clear();
      }
      applyContentTheme(settings.themeMode || 'system');
      applyContentFontScale(settings.uiFontScale);
      scheduleRender();
      scheduleLeaderboardRender();
      scheduleComposerAiInjection();
      refreshComposerAiButtonModes();
      startAutomationLoop();
      lastScheduleCheckAt = 0;
      checkScheduleAutomation();
      publishRuntimeStatus();
      // 新设置已到达，启动刚开启时延迟的自动化流程（确保读到新值）。
      flushPendingAutomationEnable();
    } else if (message.type === 'XEE_PAGE_AUTOMATION_SYNC') {
      handlePageAutomationSync(message.status || {});
    } else if (message.type === 'XEE_AI_RESULT'
      || message.type === 'XEE_STATUS_RESULT'
      || message.type === 'XEE_DAILY_RESULT'
      || message.type === 'XEE_DONE_RESULT'
      || message.type === 'XEE_SAVE_RESULT'
      || message.type === 'XEE_FOLLOW_COOLDOWN_RESULT'
      || message.type === 'XEE_FX_PROFILE_RESULT'
      || message.type === 'XEE_FX_FOLLOWERS_RESULT'
      || message.type === 'XEE_FX_FOLLOWING_RESULT') {
      const resolve = pendingRequests.get(message.requestId);
      if (message.type === 'XEE_STATUS_RESULT' && message.status) {
        dailyStatus = message.status;
        followCooldownUntil = Math.max(followCooldownUntil, Number(message.status.followCooldownUntil) || 0);
      }
      if (message.type === 'XEE_DAILY_RESULT' && message.daily) dailyStatus = message.daily;
      if (message.type === 'XEE_FOLLOW_COOLDOWN_RESULT') {
        followCooldownUntil = Math.max(followCooldownUntil, Number(message.followCooldownUntil) || 0);
      }
      if (resolve) resolve(message);
    }
  });

  function requestSettings() { bridgeSend('XEE_REQUEST_SETTINGS'); }
  function requestPageAutomation() { bridgeSend('XEE_PAGE_AUTOMATION_REQUEST'); }

  function applyContentTheme(mode = settings.themeMode || 'system') {
    const root = document.documentElement;
    if (!root) {
      document.addEventListener('DOMContentLoaded', () => applyContentTheme(mode), { once: true });
      return;
    }
    const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches || false;
    const resolved = mode === 'dark' || (mode === 'system' && prefersDark) ? 'dark' : 'light';
    root.setAttribute('data-xee-theme', resolved);
  }

  const systemThemeQuery = window.matchMedia?.('(prefers-color-scheme: dark)');
  systemThemeQuery?.addEventListener?.('change', () => {
    if ((settings.themeMode || 'system') === 'system') applyContentTheme('system');
  });
  applyContentTheme();

  function refreshStatus() {
    requestBridge('XEE_GET_STATUS', {}, 10000).then((r) => {
      if (r?.status) {
        dailyStatus = r.status;
        followCooldownUntil = Math.max(followCooldownUntil, Number(r.status.followCooldownUntil) || 0);
        followCooldownStatusCheckedAt = Date.now();
      }
    });
  }

  function followCooldownRemainingMs() {
    const until = Math.max(followCooldownUntil, Number(dailyStatus.followCooldownUntil) || 0);
    return Math.max(0, until - Date.now());
  }

  async function syncFollowCooldownStatus() {
    if (Date.now() - followCooldownStatusCheckedAt < 2500) return followCooldownRemainingMs();
    followCooldownStatusCheckedAt = Date.now();
    const response = await requestBridge('XEE_GET_STATUS', {}, 7000);
    if (response?.status) {
      dailyStatus = response.status;
      followCooldownUntil = Math.max(followCooldownUntil, Number(response.status.followCooldownUntil) || 0);
    }
    return followCooldownRemainingMs();
  }

  function configuredFollowCooldownMs() {
    const rawMin = Number(settings.followCooldownMinMs);
    const rawMax = Number(settings.followCooldownMaxMs);
    const minMs = Number.isFinite(rawMin) && rawMin > 0 ? Math.min(3600000, Math.max(1000, Math.round(rawMin))) : 120000;
    const maxMs = Number.isFinite(rawMax) && rawMax > 0 ? Math.min(3600000, Math.max(1000, Math.round(rawMax))) : 120000;
    const low = Math.min(minMs, maxMs);
    const high = Math.max(minMs, maxMs);
    if (low === high) return low;
    return Math.round(low + Math.random() * (high - low));
  }

  function activateFollowCooldown(reason = 'X API rate limit') {
    const waitMs = configuredFollowCooldownMs();
    followCooldownUntil = Math.max(followCooldownUntil, Date.now() + waitMs);
    dailyStatus.followCooldownUntil = followCooldownUntil;
    bridgeSend('XEE_FOLLOW_RATE_LIMIT', { reason: String(reason || '').slice(0, 120), waitMs });
    showToast(`检测到关注限流，自动关注暂停 ${Math.max(1, Math.round(waitMs / 1000))} 秒`, 'error');
    return followCooldownUntil;
  }

  function noteFollowRateLimit(reason = 'X API rate limit', context = activeFollowRateContext) {
    if (context?.rateLimited) return followCooldownUntil;
    if (context) context.rateLimited = true;
    return activateFollowCooldown(reason);
  }

  // --- Heat metrics -------------------------------------------------------
  function parseMetric(value) {
    if (value === null || value === undefined || value === '') return null;
    if (typeof value === 'number') return Number.isFinite(value) && value >= 0 ? value : null;
    const raw = String(value).trim().replace(/\u00a0|\u202f/g, ' ');
    if (!raw) return null;
    // 单位字母后不能再紧跟字母（避免把 "1 Bookmarks" 里的 B 当成 10 亿）。
    const match = raw.match(/([\d.,\s]+)\s*([kmb万億亿千])?(?![a-z])/i);
    if (!match) return null;
    let numberText = match[1].trim().replace(/\s/g, '');
    const unit = String(match[2] || '').toLowerCase();
    if (!unit) {
      numberText = numberText.replace(/[,.]/g, '');
      const n = Number(numberText);
      return Number.isFinite(n) && n >= 0 ? n : null;
    }
    // Compact values use a decimal separator; comma is accepted as decimal here.
    numberText = numberText.replace(/,(?=\d{1,2}$)/, '.').replace(/,/g, '');
    const n = Number.parseFloat(numberText);
    if (!Number.isFinite(n)) return null;
    const multiplier = ['k', '千'].includes(unit) ? 1e3
      : unit === '万' ? 1e4
      : unit === 'm' ? 1e6
      : ['亿', '億'].includes(unit) ? 1e8
      : unit === 'b' ? 1e9 : 1;
    return Math.round(n * multiplier);
  }

  // DOM 缩写数（1.2万 / 3.4K）分辨率太粗，不能当精确浏览量采样。
  function metricTextIsApprox(text) {
    return /[\d.,\s]\s*[kmb万億亿千](?![a-z])/i.test(String(text || ''));
  }

  function snowflakeToIso(id) {
    if (!/^\d{15,20}$/.test(String(id || ''))) return '';
    try {
      const ms = Number((BigInt(id) >> 22n) + 1288834974657n);
      return Number.isFinite(ms) && ms > 1288834974657 && ms <= Date.now() + 86400000
        ? new Date(ms).toISOString() : '';
    } catch (_) { return ''; }
  }

  function normalizeCreatedAt(raw, id) {
    if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
      const ms = raw < 1e12 ? raw * 1000 : raw;
      try { return new Date(ms).toISOString(); } catch (_) {}
    }
    if (typeof raw === 'string') {
      if (/^\d{10,16}$/.test(raw)) {
        const n = Number(raw);
        try { return new Date(n < 1e12 ? n * 1000 : n).toISOString(); } catch (_) {}
      }
      const date = new Date(raw);
      if (Number.isFinite(date.getTime())) return date.toISOString();
    }
    return snowflakeToIso(id);
  }

  function parseStoredViewHistory(raw, cutoff) {
    const parsed = new Map();
    let saved = raw;
    if (typeof raw === 'string') {
      try { saved = JSON.parse(raw || '{}'); } catch (_) { return parsed; }
    }
    for (const [storedKey, rawSamples] of Object.entries(saved || {})) {
      const [id, source = 'timeline'] = storedKey.split('|', 2);
      const key = `${id}|${source}`;
      if (!/^\d{1,30}$/.test(id) || !/^[a-z-]{1,40}$/.test(source) || !Array.isArray(rawSamples)) continue;
      const samples = rawSamples
        .map((sample) => ({ at: Number(sample?.[0]), views: Number(sample?.[1]) }))
        .filter((sample) => Number.isFinite(sample.at) && sample.at >= cutoff
          && sample.at <= Date.now() + 1000
          && Number.isFinite(sample.views) && sample.views >= 0);
      if (samples.length) parsed.set(key, samples);
    }
    return parsed;
  }

  // 采样压缩：最近 75 分钟保留全部（30 秒间隔约 150 个），更早的
  // 每 10 分钟留一个锚点。旧版每次浏览量变化都记一个样本、只留
  // 最后 130 个，热门帖几分钟就把一小时前的基线挤掉。
  function compactViewSamples(samples, now = Date.now()) {
    const cutoff = now - VIEW_HISTORY_WINDOW_MS;
    const denseCutoff = now - 75 * 60 * 1000;
    const byAt = new Map();
    for (const sample of samples || []) {
      if (!Number.isFinite(sample?.at) || !Number.isFinite(sample?.views)) continue;
      if (sample.at < cutoff || sample.at > now + 1000 || sample.views < 0) continue;
      byAt.set(sample.at, Math.max(Number(byAt.get(sample.at)) || 0, sample.views));
    }
    const sorted = Array.from(byAt.entries())
      .map(([at, views]) => ({ at, views }))
      .sort((a, b) => a.at - b.at);
    const out = [];
    let maxViews = -1;
    let lastSparseBucket = -1;
    for (const sample of sorted) {
      if (sample.views < maxViews) continue; // 累计值单调不减，低值是脏样本
      maxViews = sample.views;
      if (sample.at < denseCutoff) {
        const bucket = Math.floor(sample.at / (10 * 60 * 1000));
        if (bucket === lastSparseBucket && out.length) out[out.length - 1] = sample;
        else { out.push(sample); lastSparseBucket = bucket; }
      } else {
        out.push(sample);
      }
    }
    return out.slice(-VIEW_HISTORY_MAX_SAMPLES);
  }

  // 把一份采样表合并进内存：同时间戳取较大浏览量，按时间排序并压缩。
  // 多标签页各持有内存副本，落盘/收到同步时都先合并，
  // 避免某个标签页整表覆盖掉其他标签页刚采的样本。
  function mergeTweetViewHistory(incoming) {
    const now = Date.now();
    for (const [key, samples] of incoming) {
      const resetAt = Number(viewHistoryResetAt.get(key) || 0);
      const merged = compactViewSamples([
        ...(tweetViewHistory.get(key) || []),
        ...samples.filter((sample) => sample.at >= resetAt),
      ], now);
      if (merged.length) {
        tweetViewHistory.delete(key);
        tweetViewHistory.set(key, merged);
      }
    }
    // 按最新样本时间保留最近的帖子，淘汰最久没更新的。
    if (tweetViewHistory.size > VIEW_HISTORY_MAX_TWEETS) {
      const entries = Array.from(tweetViewHistory.entries())
        .sort((a, b) => (b[1][b[1].length - 1]?.at || 0) - (a[1][a[1].length - 1]?.at || 0))
        .slice(0, VIEW_HISTORY_MAX_TWEETS);
      tweetViewHistory.clear();
      for (const [key, samples] of entries) tweetViewHistory.set(key, samples);
    }
  }

  function loadTweetViewHistory() {
    if (viewHistoryLoaded) return;
    viewHistoryLoaded = true;
    const cutoff = Date.now() - VIEW_HISTORY_WINDOW_MS;
    // 旧版页面 localStorage/sessionStorage 采样先导入，再向扩展
    // storage 请求权威副本（跨标签页/域名/关闭重开都在）。
    for (const storage of [localStorage, sessionStorage]) {
      try {
        const legacy = parseStoredViewHistory(storage.getItem(VIEW_HISTORY_STORAGE_KEY), cutoff);
        mergeTweetViewHistory(legacy);
        // 旧版页面存储里的样本迁移到扩展 storage，避免只留在本域名。
        for (const key of legacy.keys()) saveTweetViewHistorySoon(key);
      } catch (_) {}
    }
    bridgeSend('XEE_REQUEST_VIEW_HISTORY');
  }

  function flushTweetViewHistory() {
    if (viewHistorySaveTimer) {
      clearTimeout(viewHistorySaveTimer);
      viewHistorySaveTimer = 0;
    }
    // 没有新样本就不写：关闭一个旧标签页时不能用它的旧副本覆盖新数据。
    if (!viewHistoryDirty) return;
    loadTweetViewHistory();
    const now = Date.now();
    const cutoff = now - VIEW_HISTORY_WINDOW_MS;
    // 增量提交给扩展 storage，后台串行合并，多标签页互不覆盖。
    const delta = {};
    for (const key of viewHistoryDirtyKeys) {
      const samples = compactViewSamples(tweetViewHistory.get(key) || [], now);
      if (samples.length) delta[key] = samples.map((sample) => [sample.at, sample.views]);
    }
    if (Object.keys(delta).length) bridgeSend('XEE_MERGE_VIEW_HISTORY', { history: delta });
    viewHistoryDirtyKeys.clear();
    // 页面 localStorage 同步备份：刷新/关闭瞬间 bridge 消息可能来不及
    // 送达，同域名重开时先用这份恢复，再与扩展 storage 合并。
    try {
      mergeTweetViewHistory(parseStoredViewHistory(localStorage.getItem(VIEW_HISTORY_STORAGE_KEY), cutoff));
    } catch (_) {}
    const entries = Array.from(tweetViewHistory.entries())
      .map(([key, samples]) => [key, samples.filter((sample) => sample.at >= cutoff)])
      .filter(([, samples]) => samples.length)
      .sort((a, b) => (b[1][b[1].length - 1]?.at || 0) - (a[1][a[1].length - 1]?.at || 0));
    const levels = [
      [VIEW_HISTORY_MAX_SAMPLES, VIEW_HISTORY_MAX_TWEETS],
      [61, 1000],
      [31, 700],
      [16, 400],
      [8, 200],
    ];
    for (const [maxSamples, maxTweets] of levels) {
      const saved = {};
      for (const [key, samples] of entries.slice(0, maxTweets)) {
        saved[key] = samples.slice(-maxSamples).map((sample) => [sample.at, sample.views]);
      }
      try {
        localStorage.setItem(VIEW_HISTORY_STORAGE_KEY, JSON.stringify(saved));
        viewHistoryDirty = false;
        return;
      } catch (_) { /* 继续下一级裁剪 */ }
    }
    viewHistoryDirty = false;
  }

  function saveTweetViewHistorySoon(key) {
    viewHistoryDirty = true;
    if (key) viewHistoryDirtyKeys.add(key);
    if (viewHistorySaveTimer) return;
    // 节流落盘：采样频繁时最多每 5 秒写一次，关闭/隐藏时立即 flush。
    viewHistorySaveTimer = setTimeout(flushTweetViewHistory, 5000);
  }

  window.addEventListener('pagehide', flushTweetViewHistory);
  window.addEventListener('beforeunload', flushTweetViewHistory);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushTweetViewHistory();
  });
  // 其他标签页落盘后把新样本合并进来，避免本页下次整表覆盖。
  window.addEventListener('storage', (event) => {
    if (event.key !== VIEW_HISTORY_STORAGE_KEY || !event.newValue) return;
    if (!viewHistoryLoaded) return;
    mergeTweetViewHistory(parseStoredViewHistory(
      event.newValue, Date.now() - VIEW_HISTORY_WINDOW_MS,
    ));
  });

  // 同一帖子在不同入口的浏览量来源可能切换（时间线累计值 / 官方
  // 分析指标）。新来源没有历史时，用旧来源样本按当前值比例缩放
  // 做基线，避免一切换来源采样就从零开始。
  const viewHistorySeedTriedAt = new Map();
  function seedViewHistoryFromOtherSource(id, key, views, now) {
    if (now - Number(viewHistorySeedTriedAt.get(key) || 0) < 5 * 60 * 1000) return null;
    viewHistorySeedTriedAt.set(key, now);
    let best = null;
    for (const [otherKey, samples] of tweetViewHistory) {
      if (otherKey === key || !otherKey.startsWith(`${id}|`) || samples.length < 2) continue;
      if (!best || samples[0].at < best[0].at) best = samples;
    }
    const latest = best?.[best.length - 1];
    if (!latest || !(latest.views > 0)) return null;
    const ratio = views / latest.views;
    if (!(ratio >= 0.5 && ratio <= 2)) return null;
    const seeded = compactViewSamples([
      ...best.map((sample) => ({ at: sample.at, views: Math.round(sample.views * ratio) })),
      { at: now, views },
    ], now);
    if (seeded.length < 2) return null;
    tweetViewHistory.set(key, seeded);
    saveTweetViewHistorySoon(key);
    return seeded;
  }

  function recordTweetViewSample(data, now = Date.now()) {
    const id = String(data?.id || '');
    const views = Number(data?.views);
    if (!/^\d{1,30}$/.test(id) || !Number.isFinite(views) || views < 0) return [];
    loadTweetViewHistory();
    const source = String(data?.viewsSource || 'timeline');
    if (source === 'dom-approx') {
      // DOM 缩写数（1.2万）分辨率太粗，记成样本会让基线偏差上万、
      // 增速虚高；只返回已有精确样本供展示采样进度。
      return tweetViewHistory.get(`${id}|timeline`)
        || tweetViewHistory.get(`${id}|official-analytics-metrics`)
        || [];
    }
    const key = `${id}|${source}`;
    let samples = tweetViewHistory.get(key) || [];
    if (!samples.length || (samples.length < 3 && now - samples[0].at < 60000)) {
      const seeded = seedViewHistoryFromOtherSource(id, key, views, now);
      if (seeded) return seeded;
    }
    const latest = samples[samples.length - 1];
    if (latest && views < latest.views) {
      // 浏览量回落多半是缓存旧值/口径抖动。旧版直接清空整段历史
      // 重置基线，刷新后采样就没了；现在保留历史、忽略低值，
      // 等数值恢复后再继续采样。
      return samples;
    }
    if (latest && now - latest.at < VIEW_SAMPLE_INTERVAL_MS) {
      // 30 秒内不重复采样：旧版每次变化都记，130 个上限几分钟就
      // 把一小时基线挤掉。当前增速用当前浏览量对基线计算，
      // 不依赖最新样本是否刚更新。
      return samples;
    }
    samples = compactViewSamples([...samples, { at: now, views }], now);
    tweetViewHistory.delete(key);
    tweetViewHistory.set(key, samples);
    if (tweetViewHistory.size > VIEW_HISTORY_MAX_TWEETS) {
      const entries = Array.from(tweetViewHistory.entries())
        .sort((a, b) => (b[1][b[1].length - 1]?.at || 0) - (a[1][a[1].length - 1]?.at || 0))
        .slice(0, VIEW_HISTORY_MAX_TWEETS);
      tweetViewHistory.clear();
      for (const [entryKey, entrySamples] of entries) tweetViewHistory.set(entryKey, entrySamples);
    }
    saveTweetViewHistorySoon(key);
    return samples;
  }

  function storeTweetData(data) {
    if (!data?.id) return false;
    const id = String(data.id);
    const old = tweetDataStore.get(id) || {};
    const keepExactViews = data.viewsSource === 'dom-approx'
      && old.views !== null && old.views !== undefined && old.viewsSource !== 'dom-approx';
    const next = {
      ...old,
      ...data,
      views: keepExactViews ? old.views
        : data.views === null || data.views === undefined ? old.views ?? null : data.views,
      viewsSource: keepExactViews ? old.viewsSource : data.viewsSource || old.viewsSource || 'timeline',
      createdAt: data.createdAt || old.createdAt || '',
      text: data.text || old.text || '',
      userId: String(data.userId || old.userId || ''),
      replyToTweetId: String(data.replyToTweetId || old.replyToTweetId || ''),
      replyToScreenName: String(data.replyToScreenName || old.replyToScreenName || ''),
      conversationId: String(data.conversationId || old.conversationId || ''),
      lang: String(data.lang || old.lang || ''),
      likes: data.likes ?? old.likes ?? 0,
      retweets: data.retweets ?? old.retweets ?? 0,
      replies: data.replies ?? old.replies ?? 0,
      bookmarks: data.bookmarks ?? old.bookmarks ?? 0,
    };
    const changed = !tweetDataStore.has(id)
      || ['views', 'viewsSource', 'createdAt', 'likes', 'retweets', 'replies', 'bookmarks', 'text', 'screenName', 'userId', 'replyToTweetId', 'replyToScreenName', 'conversationId', 'lang']
        .some((key) => next[key] !== old[key]);
    if (!changed) return false;
    tweetDataStore.set(id, next);
    if (next.views !== null && next.views !== undefined) recordTweetViewSample(next);
    return true;
  }

  function extractTweetData(result) {
    if (!result || typeof result !== 'object') return null;
    const tweet = result.tweet || result;
    const legacy = tweet.legacy || {};
    const details = tweet.details || null;
    const counts = tweet.counts || null;
    const id = String(legacy.id_str || tweet.rest_id || tweet.id_str || tweet.id || '');
    const hasTweetShape = legacy.full_text !== undefined
      || legacy.favorite_count !== undefined
      || legacy.in_reply_to_status_id_str !== undefined
      || tweet.views !== undefined
      || tweet.view_count !== undefined
      || tweet.note_tweet !== undefined
      || tweet.article !== undefined
      || counts?.favorite_count !== undefined
      || tweet.public_metrics !== undefined
      || tweet.organic_metrics !== undefined
      || tweet.non_public_metrics !== undefined
      || details?.full_text !== undefined
      || String(tweet.__typename || '').includes('Tweet');
    if (!id || !hasTweetShape) return null;

    const officialImpressions = tweet.organic_metrics?.impression_count
      ?? tweet.non_public_metrics?.impression_count
      ?? tweet.public_metrics?.impression_count;
    const rawViews = officialImpressions
      ?? tweet.views?.count
      ?? tweet.view_count?.count
      ?? tweet.view_counts?.count
      ?? tweet.ext_views?.count
      ?? tweet.views_info?.count
      ?? tweet.view_count_info?.count
      ?? counts?.views?.count
      ?? counts?.views
      ?? counts?.view_count?.count
      ?? counts?.view_count
      ?? details?.views?.count
      ?? details?.views
      ?? tweet.view_count
      ?? legacy.ext_views?.count
      ?? legacy.view_count
      ?? legacy.views_count;
    const views = parseMetric(rawViews);
    if (tweet.views?.state && tweet.views.state !== 'EnabledWithCount' && rawViews === tweet.views.count) return null;
    if (legacy.promotedMetadata || tweet.promotedMetadata || tweet.promoted_metadata) return null;

    const createdAt = normalizeCreatedAt(legacy.created_at ?? details?.created_at_ms ?? tweet.created_at, id);
    const hasReplyContext = Boolean(legacy.in_reply_to_status_id_str || legacy.in_reply_to_status_id
      || tweet.in_reply_to_status_id_str || legacy.in_reply_to_screen_name || tweet.in_reply_to_screen_name
      || legacy.conversation_id_str || legacy.conversation_id || tweet.conversation_id_str || tweet.conversation_id);
    if (!createdAt && views === null && !hasReplyContext) return null;
    const core = tweet.core?.user_results?.result;
    return {
      id,
      screenName: core?.legacy?.screen_name || core?.core?.screen_name || '',
      userId: String(core?.rest_id || core?.legacy?.id_str || core?.id_str || legacy.user_id_str || legacy.user_id || tweet.user_id_str || tweet.user_id || ''),
      replyToTweetId: String(legacy.in_reply_to_status_id_str || legacy.in_reply_to_status_id || tweet.in_reply_to_status_id_str || ''),
      replyToScreenName: String(legacy.in_reply_to_screen_name || tweet.in_reply_to_screen_name || ''),
      conversationId: String(legacy.conversation_id_str || legacy.conversation_id || tweet.conversation_id_str || tweet.conversation_id || ''),
      lang: String(legacy.lang || tweet.lang || ''),
      views,
      viewsSource: officialImpressions === null || officialImpressions === undefined ? 'timeline' : 'official-analytics-metrics',
      likes: parseMetric(counts?.favorite_count ?? legacy.favorite_count ?? tweet.public_metrics?.like_count) ?? 0,
      retweets: parseMetric(counts?.retweet_count ?? legacy.retweet_count ?? tweet.public_metrics?.retweet_count) ?? 0,
      replies: parseMetric(counts?.reply_count ?? legacy.reply_count ?? tweet.public_metrics?.reply_count) ?? 0,
      bookmarks: parseMetric(counts?.bookmark_count ?? legacy.bookmark_count ?? tweet.public_metrics?.bookmark_count) ?? 0,
      createdAt,
      text: tweet.note_tweet?.note_tweet_results?.result?.text
        || details?.full_text || legacy.full_text || tweet.full_text || '',
    };
  }

  function noteCreatedTweet(data) {
    if (!data?.id) return;
    recentCreatedTweetIds.set(String(data.id), { ...data, notedAt: Date.now() });
    while (recentCreatedTweetIds.size > 80) {
      const oldest = recentCreatedTweetIds.keys().next().value;
      recentCreatedTweetIds.delete(oldest);
    }
    const cutoff = Date.now() - 10 * 60000;
    for (const [id, item] of recentCreatedTweetIds) {
      if (Number(item?.notedAt) < cutoff) recentCreatedTweetIds.delete(id);
    }
  }

  function walkGraphql(value, collected = null) {
    const stack = [value];
    const seen = new WeakSet();
    const changedIds = new Set();
    const maxVisited = 18000;
    let visited = 0;

    while (stack.length && visited < maxVisited) {
      const node = stack.pop();
      if (!node || typeof node !== 'object' || seen.has(node)) continue;
      seen.add(node);
      visited += 1;

      const data = extractTweetData(node);
      if (data) {
        if (storeTweetData(data)) changedIds.add(data.id);
        if (collected) collected.push(data);
        // A tweet's author, media and entity graph is large and cannot contain
        // more timeline tweets. Only descend into quote/retweet result fields.
        for (const key of ['quoted_status_result', 'quoted_tweet_results', 'retweeted_status_result', 'retweeted_tweet_results']) {
          const child = node[key] ?? node.tweet?.[key];
          if (child && typeof child === 'object') stack.push(child);
        }
        continue;
      }

      if (Array.isArray(node)) {
        for (let i = node.length - 1; i >= 0; i -= 1) {
          if (node[i] && typeof node[i] === 'object') stack.push(node[i]);
        }
        continue;
      }

      for (const key of Object.keys(node)) {
        // User profile graphs, media payloads and entities are not needed to
        // find TweetResult objects and can account for most of the response.
        if (key === 'user_results' || key === 'media' || key === 'extended_entities' || key === 'entities') continue;
        const child = node[key];
        if (child && typeof child === 'object') stack.push(child);
      }
    }

    if (changedIds.size) scheduleRenderForTweetIds(changedIds);
  }

  // X's newer web client can hydrate its first-screen timeline from streamed
  // inline Relay payloads rather than fetch(). Harvest those JSON.parse inputs
  // too, so the first heat badge does not wait for a later timeline request.
  const SSR_RESULT_OK_RE = /kind:"Result\.Ok",value:"((?:\\.|[^"\\])*)"/g;
  const SSR_MAX_SCRIPT_BYTES = 8 * 1024 * 1024;
  const SSR_MAX_JSON_PARSE_BYTES = 6 * 1024 * 1024;
  const SSR_MAX_PAYLOADS_PER_SCRIPT = 20;
  const SSR_MAX_CANDIDATES_PER_SCRIPT = 120;
  const SSR_MAX_SCRIPTS = 120;
  const ssrScriptStates = new WeakMap();
  const ssrPayloadSignatures = new Set();
  let ssrScriptsScanned = 0;
  let ssrInternalParse = false;

  function isRelevantTweetJsonText(text) {
    return typeof text === 'string' && (
      text.includes('"created_at_ms"')
      || text.includes('"ViewCountInfo"')
      || text.includes('"ext_views"')
      || text.includes('"view_count"')
      || (text.includes('"views"') && text.includes('"rest_id"'))
      || (text.includes('"tweet_results"') && text.includes('"views"'))
    );
  }

  function rememberSsrPayload(text) {
    // Hash the full payload: boundary-only signatures can collide for
    // same-sized tweet results whose IDs or counts differ in the middle.
    let hashA = 2166136261;
    let hashB = 0x9e3779b9;
    for (let i = 0; i < text.length; i += 1) {
      const code = text.charCodeAt(i);
      hashA = Math.imul(hashA ^ code, 16777619);
      hashB = Math.imul(hashB ^ code, 0x5bd1e995);
    }
    const signature = `${text.length}:${hashA >>> 0}:${hashB >>> 0}`;
    if (ssrPayloadSignatures.has(signature)) return false;
    ssrPayloadSignatures.add(signature);
    if (ssrPayloadSignatures.size > 160) {
      let removeCount = ssrPayloadSignatures.size - 100;
      for (const item of ssrPayloadSignatures) {
        if (removeCount-- <= 0) break;
        ssrPayloadSignatures.delete(item);
      }
    }
    return true;
  }

  function parseInlineTweetPayload(encoded) {
    const nativeParse = parseInlineTweetPayload.nativeParse;
    if (!nativeParse || (!encoded.includes('views') && !encoded.includes('ViewCountInfo')
      && !encoded.includes('created_at_ms') && !encoded.includes('view_count') && !encoded.includes('ext_views'))) return false;
    let decoded;
    let payload;
    ssrInternalParse = true;
    try {
      decoded = nativeParse(`"${encoded}"`);
      if (typeof decoded !== 'string' || decoded.length > SSR_MAX_JSON_PARSE_BYTES || !isRelevantTweetJsonText(decoded)) return false;
      payload = nativeParse(decoded);
    } catch (_) {
      return false;
    } finally {
      ssrInternalParse = false;
    }
    if (!payload || typeof payload !== 'object') return false;
    if (rememberSsrPayload(decoded)) walkGraphql(payload);
    return true;
  }

  function scanInlineSsrScript(script) {
    if (!script || String(script.nodeName || '').toUpperCase() !== 'SCRIPT' || script.hasAttribute('src')) return;
    let state = ssrScriptStates.get(script);
    if (!state) {
      if (ssrScriptsScanned >= SSR_MAX_SCRIPTS) return;
      ssrScriptsScanned += 1;
      state = { length: 0, lastIndex: 0, payloads: 0, candidates: 0 };
      ssrScriptStates.set(script, state);
    }
    const text = script.textContent || '';
    if (text.length <= state.length || text.length > SSR_MAX_SCRIPT_BYTES || !text.includes('Result.Ok')) return;
    state.length = text.length;
    const matcher = new RegExp(SSR_RESULT_OK_RE.source, 'g');
    matcher.lastIndex = state.lastIndex;
    let match;
    while (state.payloads < SSR_MAX_PAYLOADS_PER_SCRIPT
      && state.candidates < SSR_MAX_CANDIDATES_PER_SCRIPT && (match = matcher.exec(text))) {
      state.lastIndex = matcher.lastIndex;
      state.candidates += 1;
      if (parseInlineTweetPayload(match[1])) state.payloads += 1;
    }
  }

  function initSsrTweetHarvester() {
    const nativeParse = JSON.parse;
    parseInlineTweetPayload.nativeParse = nativeParse;
    try {
      JSON.parse = function xeeObservedJsonParse(text, reviver) {
        const parsed = nativeParse.call(this, text, reviver);
        if (!ssrInternalParse && reviver === undefined && typeof text === 'string'
          && text.length >= 256 && text.length <= SSR_MAX_JSON_PARSE_BYTES
          && parsed && typeof parsed === 'object' && isRelevantTweetJsonText(text)
          && rememberSsrPayload(text)) {
          setTimeout(() => {
            try { walkGraphql(parsed); } catch (_) {}
          }, 0);
        }
        return parsed;
      };
    } catch (_) {}

    if (typeof document === 'undefined') return;
    const scanExistingScripts = () => {
      try { document.querySelectorAll('script:not([src])').forEach(scanInlineSsrScript); } catch (_) {}
    };
    let observer = null;
    let followupTimer = null;
    try {
      if (typeof MutationObserver === 'function') {
        observer = new MutationObserver((records) => {
          for (const record of records) {
            if (record.target?.nodeName === 'SCRIPT') scanInlineSsrScript(record.target);
            for (const node of record.addedNodes || []) {
              if (node?.nodeName === 'SCRIPT') scanInlineSsrScript(node);
              else node?.querySelectorAll?.('script:not([src])')?.forEach(scanInlineSsrScript);
            }
          }
        });
        observer.observe(document.documentElement || document, { childList: true, subtree: true });
      }
    } catch (_) {}
    scanExistingScripts();

    const finish = () => {
      scanExistingScripts();
      if (followupTimer) clearTimeout(followupTimer);
      followupTimer = setTimeout(() => {
        scanExistingScripts();
        observer?.disconnect();
      }, 1500);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', finish, { once: true });
    else finish();
  }

  initSsrTweetHarvester();

  if (window.__xeeNet?.onResponse) {
    // Keep GraphQL observation broad because X frequently renames operations;
    // retain legacy status routes for heat metrics and friendship endpoints for follow limits.
    const TWEET_GRAPHQL_RESPONSE_RE = /\/(?:i\/api\/)?graphql(?:\/|\?|$)|\/(?:i\/api\/)?1\.1\/statuses\/(?:show|lookup)\.json(?:\?|$)/i;
    const LEGACY_STATUS_RESPONSE_RE = /\/(?:i\/api\/)?1\.1\/statuses\/(?:show|lookup)\.json(?:\?|$)/i;
    const FOLLOW_RATE_URL_RE = /\/(?:i\/api\/)?graphql(?:\/|\?|$)|\/(?:i\/api\/)?1\.1\/friendships\/[^?]+\.json(?:\?|$)/i;
    const FOLLOW_OPERATION_URL_RE = /(?:\/friendships?\/(?:create|destroy|follow|unfollow)\.json(?:\?|$)|\/(?:CreateFriendship|DestroyFriendship|FollowUser|UnfollowUser|UserFollow|UserUnfollow|Follow|Unfollow)(?:\/|\?|$))/i;

    function isFollowOperationUrl(url) {
      return FOLLOW_OPERATION_URL_RE.test(String(url || ''));
    }

    function recordFollowApiRequest({ url, init }) {
      const context = activeFollowRateContext;
      // XHR request notifications currently arrive with the load event, so the
      // follow button may already have changed to Following by this point.
      if (!context || Date.now() > context.expiresAt) return;
      const method = String(init?.method || '').toUpperCase() || 'GET';
      const queue = followApiRequestTimes.get(String(url)) || [];
      queue.push({ method, context });
      while (queue.length > 8) queue.shift();
      followApiRequestTimes.set(String(url), queue);
    }

    function consumeFollowApiRequest(url) {
      const key = String(url || '');
      const queue = followApiRequestTimes.get(key) || [];
      const request = queue.shift() || null;
      if (queue.length) followApiRequestTimes.set(key, queue);
      else followApiRequestTimes.delete(key);
      return request;
    }

    function rateLimitSignalFromPayload(payload) {
      const stack = [{ node: payload, isError: false }];
      const seen = new WeakSet();
      let visited = 0;
      const messagePattern = /rate[\s_-]?limit(?:ed|ing|\s+exceeded)?|too many requests|slow down|try again later|temporarily blocked|unable to follow|cannot follow|can't follow|follow limit|too many follows|reached the limit.{0,24}follow|no puedes seguir|imposible de suivre|限流|请求过多|請求過多|操作频繁|操作頻繁|稍后.*再试|稍後.*再試|暂时无法关注|暫時無法關注|关注.{0,12}(?:限制|频繁|頻繁|无法|無法|不能)|關注.{0,12}(?:限制|頻繁|无法|無法|不能)|追蹤.{0,12}(?:限制|頻繁|無法)|フォロー.{0,20}(?:制限|頻度|できません)|팔로우.{0,20}(?:제한|너무 많|할 수 없)/i;
      while (stack.length && visited < 1800) {
        const entry = stack.pop();
        const node = entry?.node;
        if (!node || typeof node !== 'object' || seen.has(node)) continue;
        seen.add(node);
        visited += 1;
        if (Array.isArray(node)) {
          for (const child of node) if (child && typeof child === 'object') stack.push({ node: child, isError: entry.isError });
          continue;
        }
        const code = node.code ?? node.extensions?.code ?? node.error?.code;
        const codeText = String(code || '').toUpperCase();
        if ([88, 161, 420, 429].includes(Number(code))
          || /RATE[_ -]?(?:LIMIT|LIMITED|EXCEEDED)|TOO[_ -]MANY[_ -]REQUESTS/.test(codeText)) {
          return `API error code ${code}`;
        }
        if (entry.isError && typeof node.message === 'string' && messagePattern.test(node.message)) {
          return node.message.slice(0, 120);
        }
        for (const key of Object.keys(node)) {
          const child = node[key];
          if ((key === 'errors' || key === 'error' || key === 'error_description') && child != null) {
            if (typeof child === 'string' && messagePattern.test(child)) return child.slice(0, 120);
            if (typeof child === 'object') stack.push({ node: child, isError: true });
            else if (messagePattern.test(String(child))) return String(child).slice(0, 120);
          } else if (child && typeof child === 'object') {
            stack.push({ node: child, isError: entry.isError });
          }
        }
      }
      return '';
    }

    function responseHeader(response, name) {
      try { return response?.headers?.get?.(name) || response?.getHeader?.(name) || ''; }
      catch (_) { return ''; }
    }

    window.__xeeNet.onRequest(FOLLOW_RATE_URL_RE, recordFollowApiRequest);
    window.__xeeNet.onResponse(FOLLOW_RATE_URL_RE, ({ url, response }) => {
      const request = consumeFollowApiRequest(url);
      const context = request?.context || activeFollowRateContext;
      const relatedToFollow = isFollowOperationUrl(url)
        || Boolean(request?.context && request.method === 'POST');
      const isTweetResponse = TWEET_GRAPHQL_RESPONSE_RE.test(String(url || ''));
      if (!relatedToFollow && !isTweetResponse) return;
      if (relatedToFollow) {
        const status = Number(response?.status) || 0;
        const remaining = String(responseHeader(response, 'x-rate-limit-remaining') || '').trim();
        const statusSignal = status === 429 ? 'HTTP 429' : remaining === '0' ? 'x-rate-limit-remaining: 0' : '';
        if (statusSignal) noteFollowRateLimit(statusSignal, context);
      }
      try {
        const copy = response?.clone?.();
        const jsonPromise = copy ? copy.json() : response?.json ? Promise.resolve(response.json()) : Promise.resolve(null);
        jsonPromise.then((payload) => {
          if (isTweetResponse) {
            const isCreateTweet = /\/(?:CreateTweet|CreateNoteTweet)(?:[/?#]|$)/i.test(String(url || ''));
            const collected = isCreateTweet ? [] : null;
            walkGraphql(payload, collected);
            if (collected) {
              for (const item of collected) noteCreatedTweet(item);
              scheduleRenderForTweetIds(collected.map((item) => item.id));
            }
          }
          if (!relatedToFollow) return;
          const signal = rateLimitSignalFromPayload(payload);
          if (signal) noteFollowRateLimit(signal, context);
        }).catch(() => {});
      } catch (_) {}
    });

    // Legacy status endpoints are not covered by the broader GraphQL/follow listener.
    window.__xeeNet.onResponse(LEGACY_STATUS_RESPONSE_RE, ({ response }) => {
      try {
        const copy = response?.clone?.();
        if (copy) copy.json().then(walkGraphql).catch(() => {});
        else if (response?.json) Promise.resolve(response.json()).then(walkGraphql).catch(() => {});
      } catch (_) {}
    });
  }

  function ownNodes(root, selector) {
    return Array.from(root.querySelectorAll(selector)).filter((node) => node.closest('article[data-testid="tweet"], article') === root);
  }

  function getTweetId(article) {
    const ownLinks = (selector) => ownNodes(article, selector);
    const extract = (node) => node?.getAttribute('href')?.match(/\/status\/(\d+)(?:[/?#]|$)/)?.[1] || '';
    const analytics = ownLinks('a[href*="/status/"][href*="/analytics"]')
      .find((link) => !link.hasAttribute('data-xee-views-link'));
    const analyticsId = extract(analytics);
    if (analyticsId) return analyticsId;
    const headerLink = ownLinks('[data-testid="User-Name"] a[href*="/status/"], time')
      .map((node) => node.matches('time') ? node.closest('a[href*="/status/"]') : node)[0];
    const headerId = extract(headerLink);
    if (headerId) return headerId;
    const links = ownLinks('a[href*="/status/"]')
      .filter((link) => !link.hasAttribute('data-xee-views-link'));
    for (const link of links) {
      const id = extract(link);
      if (id && tweetDataStore.has(id)) return id;
    }
    return extract(links[0]);
  }

  function unindexArticle(article) {
    const oldId = articleTweetIds.get(article);
    if (!oldId) return;
    const set = articlesByTweetId.get(oldId);
    set?.delete(article);
    if (set && !set.size) articlesByTweetId.delete(oldId);
    articleTweetIds.delete(article);
  }

  function indexArticle(article, id) {
    const nextId = String(id || '');
    const oldId = articleTweetIds.get(article);
    if (oldId === nextId) return;
    unindexArticle(article);
    if (!nextId) return;
    let set = articlesByTweetId.get(nextId);
    if (!set) articlesByTweetId.set(nextId, set = new Set());
    set.add(article);
    articleTweetIds.set(article, nextId);
  }

  function parseGroupCount(label, words) {
    const wordPattern = words.join('|');
    const m = String(label || '').match(new RegExp(`([\\d.,\\s\\u00a0\\u202f]+\\s*[kmb万億亿千]?)\\s*(?:${wordPattern})`, 'i'));
    return m ? parseMetric(m[1]) || 0 : 0;
  }

  function getTweetDataForArticle(article, id) {
    const cached = tweetDataStore.get(String(id));
    const own = (selector) => ownNodes(article, selector)[0] || null;
    const time = own('time[datetime]');
    const analytics = own(`a[href*="/status/${id}/analytics"]`);
    const viewsAction = own('[data-engagement-action="views"], [data-engagement-action="analytics"], [data-testid="analytics"], [data-testid="viewCount"]');
    const group = own('[role="group"]');
    const groupLabel = group?.getAttribute('aria-label') || '';
    const createdAt = time?.getAttribute('datetime') || snowflakeToIso(id);
    const textEl = own('[data-testid="tweetText"]') || own('div[dir="auto"][lang]');
    const readButtonCount = (selector) => {
      const b = own(selector);
      if (!b) return 0;
      const aria = b.getAttribute('aria-label');
      if (aria) return parseMetric(aria) || 0;
      // 互动百分比徽标以「(1.2%)」内联显示在按钮内，读取数字时需要排除，
      // 避免把百分比的数字当成互动数。
      const clone = b.cloneNode(true);
      clone.querySelectorAll?.('[data-xee-engagement-percent]').forEach((node) => node.remove());
      return parseMetric(clone.textContent) || 0;
    };
    const groupViews = parseGroupCount(groupLabel, ['views?', '次觀看', '次查看', '次观看', '件の表示', '조회']);
    const hasGroupViewLabel = /views?|次觀看|次查看|次观看|件の表示|조회/i.test(groupLabel);
    const viewTextCandidates = [
      analytics?.getAttribute('aria-label'), analytics?.textContent,
      viewsAction?.getAttribute('aria-label'), viewsAction?.textContent,
    ];
    let viewCount = null;
    let viewsApprox = false;
    for (const candidate of viewTextCandidates) {
      const parsed = parseMetric(candidate);
      if (parsed !== null) { viewCount = parsed; viewsApprox = metricTextIsApprox(candidate); break; }
    }
    if (viewCount === null && hasGroupViewLabel) {
      viewCount = groupViews;
      viewsApprox = metricTextIsApprox(groupLabel);
    }
    const statusHref = ownNodes(article, `a[href*="/status/${id}"]`)
      .find((link) => !link.hasAttribute('data-xee-views-link'))?.getAttribute('href') || '';
    const userId = String(article.getAttribute('data-user-id') || own('[data-user-id]')?.getAttribute('data-user-id') || '');
    const dom = {
      id: String(id),
      screenName: statusHref.match(/\/([^/]+)\/status\//)?.[1] || '',
      userId,
      views: viewCount,
      viewsSource: viewsApprox ? 'dom-approx' : 'timeline',
      likes: readButtonCount('button[data-testid="like"], button[data-testid="unlike"], [data-engagement-action="like"] button'),
      retweets: readButtonCount('button[data-testid="retweet"], button[data-testid="unretweet"], [data-engagement-action="retweet"] button'),
      replies: readButtonCount('button[data-testid="reply"], [data-engagement-action="reply"] button'),
      bookmarks: readButtonCount('button[data-testid="bookmark"], button[data-testid="removeBookmark"], [data-engagement-action="bookmark"] button')
        || parseGroupCount(groupLabel, ['bookmarks?', '书签', '書籤', '收藏', 'ブックマーク', '북마크']),
      createdAt,
      text: textEl?.textContent?.trim() || '',
    };
    if ((dom.views !== null && (cached?.views === null || cached?.views === undefined))
      || !cached || (dom.userId && dom.userId !== cached.userId)) storeTweetData(dom);
    return tweetDataStore.get(String(id)) || dom;
  }

  function formatCount(value) {
    if (!Number.isFinite(Number(value))) return '—';
    const n = Number(value);
    if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B`;
    if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
    if (n >= 1e3) return `${(n / 1e3).toFixed(1)}k`;
    return Math.round(n).toLocaleString();
  }

  // X 的累计浏览量没有公开的通用小时级历史曲线；扩展保存带时间戳的 X 浏览量快照，
  // 至少采样一分钟后按观测区间的新增量外推；样本覆盖一小时后使用最近一小时的差值。
  function heatWindowLabel() {
    return '最近一小时';
  }

  function recentHourlyViews(data, now = Date.now()) {
    const id = String(data?.id || '');
    const views = Number(data?.views);
    if (!id || !Number.isFinite(views) || views < 0) return null;
    if (data?.viewsSource === 'dom-approx') return null;
    const samples = recordTweetViewSample(data, now);
    return window.__xeeHeatMath?.calculateHourlyViews({ views, samples, now }) || null;
  }

  function viewSamplingProgress(data) {
    const samples = recordTweetViewSample(data);
    const first = samples[0];
    return first ? Math.max(0, Math.min(60, Math.floor((Date.now() - first.at) / 60000))) : 0;
  }

  function averageHourlyViews(data, now = Date.now()) {
    return window.__xeeHeatMath?.calculateAverageHourlyViews({
      views: data?.views,
      createdAt: data?.createdAt,
      now,
    }) ?? null;
  }

  function computeHeat(data) {
    if (!data || data.views === null || data.views === undefined || !data.createdAt) return null;
    const views = Number(data.views);
    const averageVelocity = averageHourlyViews(data);
    if (!Number.isFinite(views) || views < 0 || averageVelocity === null) return null;
    const hourly = recentHourlyViews(data);
    if (!hourly) return { velocity: null, averageVelocity, views };
    const velocity = hourly.velocity;
    const engagementRate = views > 0
      ? (Number(data.likes || 0) + Number(data.retweets || 0) + Number(data.replies || 0)) / views
      : 0;
    const replyRate = views > 0 ? Number(data.replies || 0) / views : 0;
    const retweetRate = views > 0 ? Number(data.retweets || 0) / views : 0;
    const likeRate = views > 0 ? Number(data.likes || 0) / views : 0;
    const rtRatio = data.likes > 0 ? data.retweets / data.likes : 0;
    const bmRatio = data.likes > 0 ? data.bookmarks / data.likes : 0;
    const score = Math.min(100, Math.round(
      Math.min(velocity / 50000, 1) * 40
      + Math.min(engagementRate / 0.1, 1) * 25
      + Math.min(rtRatio / 0.5, 1) * 20
      + Math.min(bmRatio / 0.3, 1) * 15,
    ));
    return { velocity, averageVelocity, estimated: hourly.estimated, sampledDuration: hourly.sampledDuration, score, views, replies: Number(data.replies || 0), retweets: Number(data.retweets || 0), likes: Number(data.likes || 0), replyRate, retweetRate, likeRate };
  }

  // 互动率标签：回复/转推/点赞分别除以浏览量，阈值以百分比在设置中配置。
  function engagementRateTags(heat) {
    if (!heat) return [];
    const tags = [];
    const threshold = (value, fallback) => {
      const configured = Number(value);
      return Number.isFinite(configured) && configured >= 0 ? configured : fallback;
    };
    const percent = (rate) => Math.round(rate * 1000) / 10;
    if (!Number.isFinite(heat.views) || heat.views < 500) return tags;
    const replyThreshold = threshold(settings.highReplyRate, 1);
    const retweetThreshold = threshold(settings.highRetweetRate, 0.5);
    const likeThreshold = threshold(settings.highLikeRate, 3);
    if (heat.replies >= 5 && heat.replyRate * 100 >= replyThreshold) {
      tags.push({ key: 'reply', label: '高讨论', rate: percent(heat.replyRate) });
    }
    if (heat.retweets >= 5 && heat.retweetRate * 100 >= retweetThreshold) {
      tags.push({ key: 'retweet', label: '高传播', rate: percent(heat.retweetRate) });
    }
    if (heat.likes >= 5 && heat.likeRate * 100 >= likeThreshold) {
      tags.push({ key: 'like', label: '高喜爱', rate: percent(heat.likeRate) });
    }
    return tags;
  }

  // 阈值键名改为与热度等级一致；仍兼容旧版本保存的 trending / viral / lowVelocityThreshold。
  function thresholdNumber(value, fallback) {
    if (value === null || value === undefined || value === '') return fallback;
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
  }

  function tierThresholds() {
    return {
      stalled: thresholdNumber(settings.stalledThreshold, 50),
      trending: thresholdNumber(settings.trendingThreshold, 1000),
      viral: thresholdNumber(settings.viralThreshold, 10000),
    };
  }

  function tierColorFor(velocity) {
    const tier = tierFor(velocity).tier;
    return tier === 'viral' ? 'red' : tier === 'trending' ? 'orange' : tier === 'wilted' ? 'wilted' : 'green';
  }

  const BADGE_ICON_SETS = {
    emoji: { wilted: '🥀', viral: '🔥', trending: '🚀', normal: '🌱' },
    text: { wilted: '停', viral: '爆', trending: '涨', normal: '稳' },
    arrow: { wilted: '↘', viral: '⇈', trending: '↗', normal: '→' },
    weather: { wilted: '🌧', viral: '☀', trending: '⛅', normal: '☁' },
    plant: { wilted: '🍂', viral: '🌳', trending: '🌿', normal: '🌱' },
    animal: { wilted: '🐌', viral: '🐆', trending: '🐇', normal: '🐢' },
    heart: { wilted: '🤍', viral: '❤️', trending: '🧡', normal: '💛' },
    star: { wilted: '☆', viral: '🌟', trending: '⭐', normal: '★' },
    signal: { wilted: '▁', viral: '█', trending: '▅', normal: '▃' },
    moon: { wilted: '🌑', viral: '🌕', trending: '🌓', normal: '🌒' },
  };
  function badgeIconFor(tier) {
    if (settings.badgeIconEnabled === false) return '';
    const set = BADGE_ICON_SETS[settings.badgeIconStyle] || BADGE_ICON_SETS.emoji;
    return set[tier] || set.normal;
  }

  function tierFor(velocity) {
    const thresholds = tierThresholds();
    const parsedVelocity = Number(velocity);
    const hasVelocity = velocity !== null && velocity !== undefined && Number.isFinite(parsedVelocity);
    if (hasVelocity && parsedVelocity <= thresholds.stalled) {
      return { icon: '🥀', label: '已停止增长', tier: 'wilted' };
    }
    if (hasVelocity && parsedVelocity >= thresholds.viral) return { icon: '🔥', label: '正在爆发', tier: 'viral' };
    if (hasVelocity && parsedVelocity >= thresholds.trending) return { icon: '🚀', label: '持续增长', tier: 'trending' };
    return { icon: '🌱', label: '热度一般', tier: 'normal' };
  }

  const HEADER_MORE_CONTROL_SELECTOR = '[data-testid="caret"], button[data-slot="xds-menu-trigger"], button[data-testid*="caret"], [role="button"][data-testid*="caret"], button[aria-label*="More" i], [role="button"][aria-label*="More" i], button[aria-label*="更多"], [role="button"][aria-label*="更多"]';

  function findHeaderMoreControl(article) {
    const candidates = ownNodes(article, HEADER_MORE_CONTROL_SELECTOR);
    return candidates.find((node) => node.getClientRects().length > 0) || candidates[0] || null;
  }

  function findHeaderRow(article) {
    const userName = ownNodes(article, '[data-testid="User-Name"], .x-middot-group, [data-anchor-to-hovered-child]')[0];
    if (!userName) return null;
    const moreControl = findHeaderMoreControl(article);
    let node = userName.parentElement;
    let rowWithMoreControl = null;
    let firstFlexRow = null;
    while (node && node !== article) {
      const style = getComputedStyle(node);
      const isFlexRow = ['flex', 'inline-flex'].includes(style.display)
        && (style.flexDirection === 'row' || style.flexDirection === 'row-reverse');
      if (isFlexRow && node.contains(userName)) {
        firstFlexRow ||= node;
        if (moreControl && node.contains(moreControl)) return node;
      }
      if (moreControl && node.contains(moreControl)) rowWithMoreControl ||= node;
      node = node.parentElement;
    }
    // X may wrap the More control one level below the header flex row. Prefer
    // the shared row; only use the smaller author row if no shared container is
    // available, so the badge can be inserted directly before the More slot.
    return rowWithMoreControl || firstFlexRow || userName.parentElement;
  }

  function findHeaderMoreHost(header, moreControl) {
    if (!moreControl || !header.contains(moreControl)) return header;
    let node = moreControl.parentElement;
    while (node && header.contains(node)) {
      const style = getComputedStyle(node);
      if (['flex', 'inline-flex'].includes(style.display)
        && (style.flexDirection === 'row' || style.flexDirection === 'row-reverse')) return node;
      if (node === header) break;
      node = node.parentElement;
    }
    return header;
  }

  function placeHeatBadgeInHeader(article, badge) {
    const header = findHeaderRow(article);
    if (!header) return false;
    const moreControl = findHeaderMoreControl(article);
    const host = findHeaderMoreHost(header, moreControl);
    const moreSlot = moreControl ? childInHost(host, moreControl) : null;
    if (moreSlot) {
      if (badge.parentElement !== host || badge.nextElementSibling !== moreSlot) {
        host.insertBefore(badge, moreSlot);
      }
    } else if (header.lastElementChild !== badge) {
      // If this X layout has no recognizable More control, place the badge
      // at the end of the author row; margin-left:auto keeps it top-right.
      header.appendChild(badge);
    }
    return true;
  }

  function buildBadge(data, article) {
    let badge = ownNodes(article, '.xee-heat-badge')[0];
    if (!badge) {
      badge = document.createElement('span');
      badge.setAttribute('role', 'status');
    }
    badge.className = 'xee-heat-badge';
    badge.dataset.iconStyle = settings.badgeIconEnabled === false ? 'off' : (settings.badgeIconStyle || 'emoji');
    badge.dataset.style = ['pill-solid','solid','gradient','glass','terminal','ticket','stamp','underline','plain'].includes(settings.badgeStyle) ? settings.badgeStyle : 'pill-solid';
    badge.replaceChildren();

    const addMetric = (kind, text, tierClass = '') => {
      const metric = document.createElement('span');
      metric.className = `xee-heat-metric xee-heat-${kind}${tierClass ? ` ${tierClass}` : ''}`;
      metric.dataset.style = badge.dataset.style;
      if (badge.dataset.style === 'plain') {
        // 纯文字：内联强制无背景，避免旧样式表残留圆角底色。
        metric.style.setProperty('background', 'transparent', 'important');
        metric.style.setProperty('background-color', 'transparent', 'important');
        metric.style.setProperty('background-image', 'none', 'important');
        metric.style.setProperty('border', '0', 'important');
        metric.style.setProperty('box-shadow', 'none', 'important');
        metric.style.borderRadius = '0';
      }
      metric.textContent = text;
      badge.appendChild(metric);
      return metric;
    };

    const heat = computeHeat(data);
    if (!heat || !Number.isFinite(heat.velocity)) {
      const hasViews = data?.views !== null && data?.views !== undefined;
      const sampledMinutes = hasViews ? viewSamplingProgress(data) : 0;
      const averageVelocity = heat?.averageVelocity ?? averageHourlyViews(data);
      if (hasViews) {
        addMetric('recent xee-heat-metric--pending', '近-/h');
        addMetric('average', `均 ${averageVelocity === null ? '—' : formatCount(averageVelocity)}/h`, averageVelocity === null ? '' : `xee-badge--${tierColorFor(averageVelocity)}`);
      } else {
        addMetric('recent xee-heat-metric--pending', '近—/h');
        addMetric('average', '均—/h');
      }
      badge.title = hasViews
        ? `最近一小时预估值会随浏览量变化即时更新，采样时间越长估算越稳定；目前已采集 ${sampledMinutes} 分钟。发布以来平均 ${averageVelocity === null ? '暂无' : formatCount(averageVelocity)} 次/小时。`
        : `X 尚未在此页面提供浏览量，获取到浏览量后会显示${heatWindowLabel()}新增浏览速度`;
      return badge;
    }

    const tier = tierFor(heat.velocity);
    const color = tier.tier === 'viral' ? 'red'
      : tier.tier === 'trending' ? 'orange'
        : tier.tier === 'wilted' ? 'wilted' : 'green';
    const recent = addMetric('recent', `近${formatCount(heat.velocity)}/h`, `xee-badge--${color}`);
    recent.dataset.prefix = badgeIconFor(tier.tier);
    recent.dataset.tier = tier.tier;
    addMetric('average', `均${formatCount(heat.averageVelocity)}/h`, `xee-badge--${tierColorFor(heat.averageVelocity)}`);

    const rateTags = engagementRateTags(heat);
    if (rateTags.length) {
      // 互动率标签追加在浏览速度之后（flex order 放在伪元素之后）。
      const tags = document.createElement('span');
      tags.className = 'xee-rate-tags';
      for (const tag of rateTags) {
        const chip = document.createElement('span');
        chip.className = 'xee-rate-tag';
        chip.dataset.xeeRateTag = tag.key;
        chip.textContent = tag.label;
        chip.title = `${tag.label}：${tag.key === 'reply' ? '回复' : tag.key === 'retweet' ? '转推' : '点赞'}占浏览量 ${tag.rate}%`;
        tags.appendChild(chip);
      }
      badge.appendChild(tags);
    }
    const rateNote = rateTags.length
      ? ` · ${rateTags.map((tag) => `${tag.label}（${tag.rate}%）`).join(' ')}`
      : '';
    const velocitySource = heat.estimated
      ? `基于最近 ${Math.max(1, Math.round(heat.sampledDuration / 60000))} 分钟采样外推`
      : '最近一小时实际新增';
    const viewsSource = data.viewsSource === 'official-analytics-metrics' ? 'X 官方分析指标' : 'X 时间线累计指标';
    badge.title = `${tier.label} · 最近一小时预估浏览量 ${formatCount(heat.velocity)} 次（${velocitySource}）· 发布以来平均 ${formatCount(heat.averageVelocity)} 次/小时 · ${formatCount(data.views)} 次累计浏览（${viewsSource}）· 热度指数 ${heat.score}/100 · ${formatCount(data.bookmarks || 0)} 书签${rateNote}`;
    return badge;
  }

  function actionButton(article, action, legacySelector = '') {
    const actionRoot = ownNodes(article, `[data-engagement-action="${action}"]`)
      .find((node) => !node.closest('[data-xee-ai-action], [data-xee-views-action]'));
    if (actionRoot) {
      if (actionRoot.matches('button, a')) return actionRoot;
      const nested = actionRoot.querySelector('button, a');
      if (nested) return nested;
    }
    return legacySelector ? ownNodes(article, legacySelector)[0] || null : null;
  }

  function actionInsertionPoint(article, button, action) {
    const actionRoot = ownNodes(article, `[data-engagement-action="${action}"]`)
      .find((node) => !node.closest('[data-xee-ai-action], [data-xee-views-action]'));
    if (actionRoot?.parentElement) return { parent: actionRoot.parentElement, slot: actionRoot, wrapped: true };

    const group = button?.closest('[role="group"]');
    if (group) {
      let slot = button;
      while (slot.parentElement && slot.parentElement !== group) slot = slot.parentElement;
      return { parent: group, slot, wrapped: slot !== button };
    }
    if (button?.parentElement) return { parent: button.parentElement, slot: button, wrapped: false };
    return null;
  }

  function makeEngagementControl(sourceButton, marker, label, iconPath, asLink = false) {
    const control = asLink ? document.createElement('a') : (sourceButton?.cloneNode(false) || document.createElement('button'));
    if (asLink && sourceButton) control.className = sourceButton.className;
    if (!asLink && control.tagName !== 'BUTTON') return makeEngagementControl(null, marker, label, iconPath, asLink);

    for (const attribute of ['id', 'data-testid', 'data-base-ui-tooltip-trigger', 'data-input-modality', 'aria-pressed', 'aria-describedby', 'aria-labelledby']) {
      control.removeAttribute(attribute);
    }
    const aiDirectFill = marker === 'ai' && Math.max(1, Math.min(10, Number(settings.aiReplyCount) || 5)) === 1;
    control.setAttribute('aria-label', marker !== 'ai'
      ? `${label} 次浏览`
      : (aiDirectFill ? 'AI 生成并直接填入回复' : 'AI 生成回复候选'));
    control.title = marker !== 'ai'
      ? `${label} 次浏览`
      : (aiDirectFill ? '生成并直接填入 AI 回复' : 'AI 生成回复候选');
    if (asLink) {
      control.dataset.xeeViewsLink = '1';
      control.rel = 'nofollow';
    } else {
      control.type = 'button';
      control.dataset.xeeAiButton = '1';
      control.setAttribute('aria-expanded', 'false');
      control.setAttribute('aria-haspopup', aiDirectFill ? 'false' : 'dialog');
    }
    control.classList.add(marker === 'ai' ? 'xee-ai-button' : 'xee-views-link');

    const sourcePill = sourceButton?.querySelector('.x-engagement-pill') || sourceButton?.firstElementChild || null;
    const pill = sourcePill?.cloneNode(false) || document.createElement('span');
    pill.classList.add('x-engagement-pill');
    if (!pill.className.includes('h-9')) pill.classList.add('h-9');
    if (!pill.className.includes('px-2.5')) pill.classList.add('px-2.5');

    const sourceIcon = sourceButton?.querySelector('[data-engagement-icon]') || sourceButton?.querySelector('svg')?.parentElement || null;
    const iconWrapper = sourceIcon?.cloneNode(false) || document.createElement('span');
    iconWrapper.replaceChildren();
    iconWrapper.setAttribute('data-engagement-icon', 'true');
    if (!iconWrapper.className) iconWrapper.className = 'relative inline-flex shrink-0 items-center justify-center';
    const sourceSvg = sourceButton?.querySelector('svg');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    svg.setAttribute('fill', 'currentColor');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('width', sourceSvg?.getAttribute('width') || '1em');
    svg.setAttribute('height', sourceSvg?.getAttribute('height') || '1em');
    svg.setAttribute('class', sourceSvg?.getAttribute('class') || 'size-full');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('fill-rule', 'evenodd');
    path.setAttribute('d', iconPath);
    path.setAttribute('clip-rule', 'evenodd');
    svg.appendChild(path);
    iconWrapper.appendChild(svg);

    const sourceLeaf = sourceButton
      ? Array.from(sourceButton.querySelectorAll('span'))
        .reverse()
        .find((node) => !node.closest('[data-engagement-icon]') && node.children.length === 0 && node.textContent.trim())
      : null;
    let labelNode;
    if (sourceLeaf) {
      labelNode = sourceLeaf.cloneNode(false);
      labelNode.textContent = label;
    } else {
      labelNode = document.createElement('span');
      labelNode.className = 'min-w-0 overflow-x-clip text-ellipsis whitespace-nowrap';
      labelNode.textContent = label;
    }
    labelNode.dataset.xeeActionLabel = '1';

    let labelShell;
    if (sourceLeaf && sourcePill) {
      labelShell = sourceLeaf;
      while (labelShell.parentElement && labelShell.parentElement !== sourcePill) labelShell = labelShell.parentElement;
      labelShell = labelShell.cloneNode(false);
      labelShell.replaceChildren(labelNode);
    } else {
      labelShell = document.createElement('span');
      labelShell.className = 'inline-flex overflow-hidden';
      labelShell.appendChild(labelNode);
    }
    pill.replaceChildren(iconWrapper, labelShell);
    control.replaceChildren(pill);
    return control;
  }

  function actionWrapper(point, marker, control) {
    if (!point?.wrapped) return control;
    const wrapper = document.createElement('div');
    wrapper.className = point.slot.className || 'min-w-0 flex-1';
    wrapper.removeAttribute('id');
    wrapper.removeAttribute('data-testid');
    wrapper.removeAttribute('data-engagement-action');
    wrapper.removeAttribute('aria-label');
    if (marker === 'ai') wrapper.dataset.xeeAiAction = '1';
    else wrapper.dataset.xeeViewsAction = '1';
    wrapper.appendChild(control);
    return wrapper;
  }

  const VIEWS_CHART_PATH = 'M6 21H4V11h2zm4.66 0h-2V3h2zm4.67 0h-2v-7h2zM20 21h-2V8h2z';
  const VIEWS_CHART_PATH_LEGACY = 'M8.75 21V3h2v18h-2zM18 21V8.5h2V21h-2zM4 21l.004-10h2L6 21H4zm9.248 0v-7h2v7h-2z';

  function makeXWebViewsControl(label) {
    const link = document.createElement('a');
    link.className = 'group x-engagement-button transition-colors hover:text-brand text-secondary xee-views-link';
    link.dataset.xeeViewsLink = '1';
    link.dataset.xeeXwebViews = '1';
    link.rel = 'nofollow';
    link.setAttribute('aria-label', `${label} 次浏览`);

    const pill = document.createElement('span');
    pill.className = 'x-engagement-pill h-9 px-2.5 [&>:first-child]:size-[18.75px] before:bg-brand/10';
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'currentColor');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('width', '1em');
    svg.setAttribute('height', '1em');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', VIEWS_CHART_PATH);
    svg.appendChild(path);

    const textWrap = document.createElement('span');
    textWrap.className = 'inline-flex overflow-hidden';
    const textInner = document.createElement('span');
    textInner.className = 'inline-flex tabular-nums text-subtext2 ps-1';
    const textLeaf = document.createElement('span');
    textLeaf.className = 'x-animated-count-visual';
    textLeaf.dataset.xeeActionLabel = '1';
    textLeaf.setAttribute('dir', 'ltr');
    textLeaf.textContent = label;
    textInner.appendChild(textLeaf);
    textWrap.appendChild(textInner);
    pill.append(svg, textWrap);
    link.appendChild(pill);
    return link;
  }

  const REPLY_EDITOR_SELECTOR = '[data-testid="tweetTextarea_0"][contenteditable="true"], div[role="textbox"][contenteditable="true"], textarea[placeholder], textarea[aria-label]';
  const REPLY_SUBMIT_SELECTOR = 'button[data-testid*="tweetButton"], [role="button"][data-testid*="tweetButton"], button[type="submit"], [role="button"][type="submit"], [data-composer] button[data-slot="xds-button"].bg-btn-primary, form button[data-slot="xds-button"].bg-btn-primary';
  let lastReplyTargetArticle = null;
  let lastReplyTargetId = '';
  let lastReplyClickAt = 0;
  let composerAiScheduled = false;
  const composerDraftStates = new WeakMap();
  const autoDraftReplyTracks = new WeakMap();
  const activeDraftGenerations = new Map();
  const composerLikeStates = new WeakMap();

  function noteReplyTarget(event) {
    const replyButton = event.target.closest?.('button[data-testid="reply"], [data-engagement-action="reply"] button');
    const article = replyButton?.closest?.('article[data-testid="tweet"], article');
    if (!article) return;
    const id = getTweetId(article);
    if (!id) return;
    lastReplyTargetArticle = article;
    lastReplyTargetId = id;
    lastReplyClickAt = Date.now();
  }

  document.addEventListener('click', noteReplyTarget, true);

  function editorVisible(editor) {
    return Boolean(editor?.getClientRects?.().length);
  }

  function replyComposerBelongsTo(article, editor) {
    if (!article || !editor) return false;
    const articleId = getTweetId(article);
    const editorArticle = editor.closest('article[data-testid="tweet"], article');
    if (editorArticle && (editorArticle === article || getTweetId(editorArticle) === articleId)) return true;

    const dialog = editor.closest('[role="dialog"]');
    const recentReplyTarget = lastReplyTargetId === articleId && lastReplyTargetArticle?.isConnected
      && Date.now() - lastReplyClickAt < 30000;
    if (dialog) {
      const dialogArticles = Array.from(dialog.querySelectorAll('article[data-testid="tweet"], article'));
      if (dialogArticles.some((candidate) => candidate === article || getTweetId(candidate) === articleId)) return true;
      const dialogStatusIds = Array.from(dialog.querySelectorAll('a[href*="/status/"]'))
        .map((link) => link.getAttribute('href')?.match(/\/status\/(\d+)(?:[/?#]|$)/)?.[1] || '');
      if (dialogStatusIds.includes(articleId) || article.closest('[role="dialog"]') === dialog) return true;
      const dialogLabel = `${dialog.getAttribute('aria-label') || ''} ${dialog.getAttribute('data-testid') || ''}`;
      const containsReplyForm = Array.from(dialog.querySelectorAll('form')).some((form) => form.contains(editor));
      if (recentReplyTarget && (containsReplyForm || /reply|回复|回应|回答/i.test(dialogLabel))) return true;
      // Comment-reply modal: X renders the comment being replied to as the
      // only/first article inside the dialog. Bind a single-article dialog to
      // that article even if the trusted click predates the 30s window.
      if (containsReplyForm && dialogArticles.length) {
        const onlyArticle = dialogArticles[0];
        if (onlyArticle === article || getTweetId(onlyArticle) === articleId) return true;
      }
      return false;
    }

    const statusId = location.pathname.match(/\/status\/(\d+)/)?.[1] || '';
    if (statusId && statusId === articleId) return true;
    if (!recentReplyTarget) return false;
    const targetCell = lastReplyTargetArticle.closest('[data-testid="cellInnerDiv"]');
    const editorCell = editor.closest('[data-testid="cellInnerDiv"]');
    return Boolean((targetCell && editorCell === targetCell)
      || lastReplyTargetArticle.parentElement?.contains(editor));
  }

  function findReplyComposerForArticle(article) {
    return Array.from(document.querySelectorAll(REPLY_EDITOR_SELECTOR))
      .find((editor) => editorVisible(editor) && replyComposerBelongsTo(article, editor)) || null;
  }

  function findOpenReplyComposer() {
    const articles = topLevelArticles();
    for (const editor of document.querySelectorAll(REPLY_EDITOR_SELECTOR)) {
      if (!editorVisible(editor)) continue;
      const article = articles.find((candidate) => {
        const id = getTweetId(candidate);
        return Boolean(id && replyComposerBelongsTo(candidate, editor));
      });
      if (article) return { editor, article, tweetId: getTweetId(article) };
    }
    return null;
  }

  function findReplyComposerRoot(editor) {
    const preferred = editor.closest('[role="dialog"]')
      || editor.closest('[data-composer]')
      || editor.closest('form')
      || editor.closest('article[data-testid="tweet"], article')
      || editor.closest('[data-testid="cellInnerDiv"]');
    if (preferred?.querySelector(REPLY_SUBMIT_SELECTOR)) return preferred;
    let node = editor.parentElement;
    for (let depth = 0; node && node !== document.body && depth < 9; depth += 1, node = node.parentElement) {
      if (node.querySelector?.(REPLY_SUBMIT_SELECTOR)) return node;
    }
    return preferred || editor.parentElement;
  }

  function makeAiComposerButton(article) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'xee-ai-composer-button';
    button.dataset.xeeAiButton = '1';
    button.setAttribute('aria-label', 'AI 生成回复候选');
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-haspopup', 'dialog');
    button.title = '打开 AI 回复候选面板';
    const label = document.createElement('span');
    label.className = 'xee-ai-button-label';
    label.textContent = 'AI 回复';
    button.appendChild(label);
    button.__xeeArticle = article;
    button.dataset.xeeTweetId = getTweetId(article);
    setComposerAiButtonLoading(button, false);
    return button;
  }

  function findModalReplySubmitButton(editor) {
    const form = editor.closest('form');
    if (!form) return null;
    // Prefer stable button semantics; scope every fallback to the editor's
    // form, never to X's generated modal/scroller IDs.
    const visibleButtons = (root) => Array.from(root.querySelectorAll('button, [role="button"]'))
      .filter((button) => button.getClientRects().length > 0 && !button.matches('[data-xee-ai-button]'));
    const buttons = visibleButtons(form);
    const isReplyAction = (button) => {
      const labels = [button.getAttribute('aria-label'), button.getAttribute('data-testid'), button.textContent]
        .map((value) => String(value || '').replace(/\s+/g, ' ').trim());
      return labels.some((label) => /^(?:(?:reply|post|tweet)(?:\s+(?:reply|to\b.*))?|send(?:\s+reply)?|回复|回覆|发布|發佈|发帖|發帖|回应|回應)$/i.test(label));
    };
    const semantic = buttons.find(isReplyAction);
    if (semantic) return semantic;
    const nativeSubmit = buttons.find((button) => button.matches('button[type="submit"], [role="button"][type="submit"]'));
    if (nativeSubmit) return nativeSubmit;
    const primary = buttons.filter((button) => button.getAttribute('data-slot') === 'xds-button'
      && (button.classList.contains('bg-btn-primary') || /(?:^|\s)(?:btn-)?primary(?:\s|$)/i.test(String(button.className || ''))));
    if (primary.length) return primary[primary.length - 1];

    // Some X modal variants expose an unlabeled Reply button only through the
    // composer footer layout. Treat the utility classes as a hint, not the only
    // way to locate the control.
    const actionRows = Array.from(form.querySelectorAll('div')).filter((row) => (
      !row.contains(editor)
      && row.classList.contains('flex')
      && row.classList.contains('items-center')
      && row.classList.contains('justify-between')
      && visibleButtons(row).length > 0
    ));
    for (let index = actionRows.length - 1; index >= 0; index -= 1) {
      const row = actionRows[index];
      const actionGroups = Array.from(row.querySelectorAll('div')).filter((group) => (
        !group.contains(editor)
        && ['relative', 'flex', 'shrink-0', 'items-center', 'gap-3'].every((name) => group.classList.contains(name))
        && visibleButtons(group).length > 0
      ));
      for (let groupIndex = actionGroups.length - 1; groupIndex >= 0; groupIndex -= 1) {
        const groupedButtons = visibleButtons(actionGroups[groupIndex]);
        if (groupedButtons.length) return groupedButtons[groupedButtons.length - 1];
      }
      const rowButtons = visibleButtons(row);
      if (rowButtons.length) return rowButtons[rowButtons.length - 1];
    }

    // Last-resort geometry handles X class-name changes while avoiding the
    // compact toolbar buttons above the editor.
    const formRect = form.getBoundingClientRect?.();
    const editorRect = editor.getBoundingClientRect?.();
    if (formRect && editorRect) {
      const footerCandidates = buttons.map((button) => ({ button, rect: button.getBoundingClientRect?.() }))
        .filter(({ rect }) => rect && rect.width >= 44 && rect.height >= 28
          && rect.top >= editorRect.top - 12
          && rect.bottom >= formRect.bottom - 180);
      footerCandidates.sort((a, b) => b.rect.bottom - a.rect.bottom || b.rect.right - a.rect.right);
      if (footerCandidates.length) return footerCandidates[0].button;
    }
    return null;
  }

  function findComposerSubmitButton(composerRoot, editor) {
    // Avoid generated IDs: bind the send control to the editor's stable
    // composer/form boundary and only fall back within the same dialog.
    const editorComposer = editor.closest('[data-composer]');
    const editorForm = editor.closest('form');
    const scopedRoot = editorComposer || editorForm;
    const scope = scopedRoot && composerRoot.contains(scopedRoot) ? scopedRoot : composerRoot;
    const candidates = Array.from(scope.querySelectorAll('button, [role="button"]'))
      .filter((button) => button.getClientRects().length > 0);
    const isSemanticSubmit = (button) => {
      const labels = [button.getAttribute('aria-label'), button.getAttribute('data-testid'), button.textContent]
        .map((value) => String(value || '').replace(/\s+/g, ' ').trim());
      return labels.some((label) => /^(?:(?:reply|post|tweet)(?:\s+(?:reply|to\b.*))?|send(?:\s+reply)?|回复|回覆|发布|發佈|发帖|發帖|回应|回應)$/i.test(label));
    };
    const exact = candidates.find((button) => button.matches(REPLY_SUBMIT_SELECTOR));
    if (exact) return exact;
    const semantic = candidates.find(isSemanticSubmit);
    if (semantic) return semantic;

    const sharesComposerBoundary = (button) => {
      const buttonComposer = button.closest('[data-composer]');
      const buttonForm = button.closest('form');
      if (editorComposer && buttonComposer && buttonComposer !== editorComposer) return false;
      if (!editorComposer && buttonComposer && !buttonComposer.contains(editor)) return false;
      if (editorForm && buttonForm && buttonForm !== editorForm) return false;
      if (!editorForm && buttonForm && !buttonForm.contains(editor)
        && !(editorComposer && buttonForm.contains(editorComposer))) return false;
      return true;
    };

    // Some X modal versions put the reply control beside [data-composer],
    // inside the same form. Do not reject it just because its nearest stable
    // ancestor is a form while the editor's nearest boundary is data-composer.
    const fallback = Array.from(composerRoot.querySelectorAll('button, [role="button"]'))
      .filter((button) => button.getClientRects().length > 0 && sharesComposerBoundary(button));
    return fallback.find((button) => button.matches(REPLY_SUBMIT_SELECTOR))
      || fallback.find(isSemanticSubmit)
      || findModalReplySubmitButton(editor)
      || null;
  }

  function composerSubmitDisabled(button) {
    return Boolean(!button || button.disabled || button.getAttribute('aria-disabled') === 'true');
  }

  async function waitForComposerSubmitButton(composerRoot, editor, timeoutMs = 2500) {
    const end = Date.now() + timeoutMs;
    let button = findComposerSubmitButton(composerRoot, editor);
    while ((!button || composerSubmitDisabled(button)) && Date.now() < end) {
      await new Promise((resolve) => setTimeout(resolve, 140));
      button = findComposerSubmitButton(composerRoot, editor);
    }
    return button;
  }

  function findAiActionsHost(editor, composerRoot, submitButton) {
    const ancestors = [];
    let node = submitButton.parentElement;
    for (let depth = 0; node && node !== composerRoot && depth < 8; depth += 1, node = node.parentElement) {
      if (node instanceof HTMLElement && !node.contains(editor)) ancestors.push(node);
    }
    const validHost = (host) => host instanceof HTMLElement
      && host.contains(submitButton) && !host.contains(editor) && Boolean(childInHost(host, submitButton));
    const isActionRow = (host) => {
      let display = '';
      try { display = window.getComputedStyle?.(host)?.display || ''; } catch (_) {}
      return host.getAttribute('role') === 'group'
        || host.classList.contains('flex')
        || host.classList.contains('inline-flex')
        || display === 'flex'
        || display === 'inline-flex';
    };
    const rowHost = ancestors.find((host) => validHost(host) && isActionRow(host));
    if (rowHost) return rowHost;

    const toolbar = composerRoot.querySelector?.('[data-testid="toolBar"], [role="group"]');
    return [submitButton.parentElement, toolbar?.parentElement, toolbar, ...ancestors]
      .find(validHost) || null;
  }

  function childInHost(host, node) {
    let child = node;
    while (child?.parentElement && child.parentElement !== host) child = child.parentElement;
    return child?.parentElement === host ? child : null;
  }

  function injectAiButton(article, editorOverride = null) {
    const editor = editorOverride?.isConnected && editorVisible(editorOverride)
      ? editorOverride
      : findReplyComposerForArticle(article);
    if (!editor) return;
    rememberOwnHandleFromEditor(editor);
    const composerRoot = findReplyComposerRoot(editor);
    if (!composerRoot) return;
    if (isOwnPost(article)) {
      composerRoot.querySelectorAll('[data-xee-ai-button]').forEach((button) => button.remove());
      return;
    }
    const submitButton = findComposerSubmitButton(composerRoot, editor);
    let button = composerRoot.querySelector('[data-xee-ai-button]');
    if (!button) button = makeAiComposerButton(article);
    button.__xeeArticle = article;
    button.__xeeEditor = editor;
    button.dataset.xeeTweetId = getTweetId(article);
    button.classList.remove('xee-ai-composer-button--mobile-top');
    if (!button.classList.contains('xee-ai-composer-button--loading')) setComposerAiButtonLoading(button, false);

    if (!submitButton) {
      // Keep the AI entry available in X composer variants whose submit button
      // no longer exposes a stable test id or native button selector.
      const composerScope = editor.closest('form, [data-composer]') || composerRoot;
      const toolbars = [
        composerScope.querySelector('[data-testid="toolBar"], [data-testid="toolbar"], [role="group"]'),
        composerRoot.querySelector('[data-testid="toolBar"], [data-testid="toolbar"]'),
      ].filter(Boolean);
      const hostCandidates = toolbars.flatMap((toolbar) => [
        toolbar.closest('[role="group"]'), toolbar, toolbar.parentElement,
      ]);
      const host = hostCandidates.find((candidate) => candidate instanceof HTMLElement && !candidate.contains(editor));
      if (host) {
        host.classList.add('xee-ai-actions-host');
        if (button.parentElement !== host) host.appendChild(button);
        if (composerDraftStates.get(editor)?.status === 'generating') setComposerAiButtonLoading(button, true);
      }
      return;
    }

    let host = findAiActionsHost(editor, composerRoot, submitButton);
    let sendSlot = host && childInHost(host, submitButton);
    // Some X composer variants put the submit button in an isolated wrapper;
    // use that wrapper as the action row rather than silently omitting AI.
    if (!host || !sendSlot) {
      const directParent = submitButton.parentElement;
      if (directParent instanceof HTMLElement && !directParent.contains(editor)) {
        host = directParent;
        sendSlot = submitButton;
      }
    }
    if (!host || !sendSlot) return;

    host.classList.add('xee-ai-actions-host');
    if (button.parentElement !== host || button.nextElementSibling !== sendSlot) {
      host.insertBefore(button, sendSlot);
    }
    if (composerDraftStates.get(editor)?.status === 'generating') setComposerAiButtonLoading(button, true);
  }

  function scheduleComposerAiInjection() {
    if (composerAiScheduled) return;
    composerAiScheduled = true;
    setTimeout(() => {
      composerAiScheduled = false;
      for (const editor of document.querySelectorAll(REPLY_EDITOR_SELECTOR)) {
        if (!editorVisible(editor)) continue;
        rememberOwnHandleFromEditor(editor);
        const article = findReplyArticleForEditor(editor);
        if (article) injectAiButton(article, editor);
        if (article) handleReplyComposerOpened(article, editor);
      }
    }, 120);
  }

  function analyticsHref(article, id) {
    const existing = ownNodes(article, `a[href*="/status/${id}/analytics"]`)
      .find((link) => !link.hasAttribute('data-xee-views-link'));
    if (existing?.getAttribute('href')) return existing.getAttribute('href');
    const status = ownNodes(article, `a[href*="/status/${id}"]`)[0];
    const raw = status?.getAttribute('href') || '';
    try {
      const url = new URL(raw, location.origin);
      const match = url.pathname.match(/^(.*\/status\/\d+)(?:\/[^/]*)?$/);
      if (match) return `${url.origin}${match[1]}/analytics`;
    } catch (_) {}
    return `/i/web/status/${id}/analytics`;
  }

  function injectViewsAction(article, id, data) {
    const nativeAnalytics = ownNodes(article, `a[href*="/status/${id}/analytics"]`)
      .find((link) => !link.hasAttribute('data-xee-views-link'));
    if (nativeAnalytics) {
      ownNodes(article, '[data-xee-views-action]').forEach((node) => node.remove());
      return;
    }
    const like = actionButton(article, 'like', 'button[data-testid="like"], button[data-testid="unlike"]');
    const point = actionInsertionPoint(article, like, 'like');
    if (!like || !point?.parent || !point.slot) return;

    const isXWeb = Boolean(ownNodes(article, '[data-engagement-action="like"]')[0]);
    const value = data?.views === null || data?.views === undefined ? '—' : formatCount(data.views);
    let wrapper = ownNodes(article, '[data-xee-views-action]')[0];
    let link = wrapper?.querySelector('[data-xee-views-link]') || ownNodes(article, '[data-xee-views-link]')[0];
    if (isXWeb && link && !link.dataset.xeeXwebViews) {
      const replacement = makeXWebViewsControl(value);
      link.replaceWith(replacement);
      link = replacement;
    }
    if (!link) {
      const reply = actionButton(article, 'reply', 'button[data-testid="reply"]');
      link = isXWeb
        ? makeXWebViewsControl(value)
        : makeEngagementControl(reply || like, 'views', value, VIEWS_CHART_PATH_LEGACY, true);
      if (wrapper) wrapper.appendChild(link);
      else wrapper = actionWrapper(point, 'views', link);
    }
    if (!wrapper) wrapper = link;
    if (isXWeb && wrapper !== link) wrapper.className = 'min-w-0 flex-1';

    const label = link.querySelector('[data-xee-action-label]');
    if (label && label.textContent !== value) label.textContent = value;
    const ariaLabel = data?.views == null ? '浏览量暂无数据' : `${formatCount(data.views)} 次浏览`;
    if (link.getAttribute('aria-label') !== ariaLabel) link.setAttribute('aria-label', ariaLabel);
    const title = data?.views == null
      ? 'X 当前响应没有提供浏览量'
      : `${formatCount(data.views)} 次浏览；点击打开 X 帖子分析`;
    if (link.title !== title) link.title = title;
    const href = analyticsHref(article, id);
    if (link.getAttribute('href') !== href) link.setAttribute('href', href);
    if (wrapper.parentElement !== point.parent || wrapper.previousElementSibling !== point.slot) {
      point.parent.insertBefore(wrapper, point.slot.nextElementSibling);
    }
  }

  const ENGAGEMENT_PERCENT_SPECS = [
    { action: 'reply', label: '回复', countKey: 'replies', legacy: 'button[data-testid="reply"]' },
    { action: 'retweet', label: '转推', countKey: 'retweets', legacy: 'button[data-testid="retweet"], button[data-testid="unretweet"]' },
    { action: 'like', label: '点赞', countKey: 'likes', legacy: 'button[data-testid="like"], button[data-testid="unlike"]' },
    { action: 'bookmark', label: '收藏', countKey: 'bookmarks', legacy: 'button[data-testid="bookmark"], button[data-testid="removeBookmark"]' },
  ];

  function formatEngagementPercent(count, views) {
    const totalViews = Number(views);
    if (views === null || views === undefined || !Number.isFinite(totalViews) || totalViews <= 0) return '—';
    const actionCount = Math.max(0, Number(count) || 0);
    if (actionCount === 0) return '0%';
    const pct = (actionCount / totalViews) * 100;
    if (pct < 0.1) return '<0.1%';
    return `${pct >= 100 ? pct.toFixed(0) : pct.toFixed(1)}%`;
  }

  // 找到互动按钮里「互动数字」所在的节点：优先用扩展生成的
  // [data-xee-action-label]，否则在 X 原生按钮的药丸容器里找显示数字的叶子节点，
  // 让百分比紧跟在数字后面并保持在同一行（不换行、不落到下一层布局）。
  function engagementPercentAnchor(button) {
    // Some controls (notably bookmark) are wrapped by the action marker while the
    // native button is nested one level below it. Search and place within that
    // complete control rather than assuming every counter is inside the button.
    const actionWrapper = button.closest('[data-engagement-action]');
    const scope = actionWrapper || button;
    const pill = button.querySelector('.x-engagement-pill') || scope.querySelector('.x-engagement-pill') || null;
    let root = pill || scope;
    const countWrapperSelector = '.css-g5y9jx.r-xoduu5.r-1udh08x';
    const isCountLeaf = (node) => {
      if (node.closest('[data-engagement-icon], [data-xee-engagement-percent], .xee-engagement-percent, svg')) return false;
      if (node.querySelector('svg')) return false;
      const text = (node.textContent || '').trim();
      return /\d/.test(text) && !text.includes('%');
    };
    let target = scope.querySelector('[data-xee-action-label]');
    if (target && !root.contains(target)) root = scope;
    if (!target) {
      const leaves = Array.from(root.querySelectorAll('span, div, [dir]'))
        .filter((node) => node.children.length === 0 && isCountLeaf(node));
      target = leaves[leaves.length - 1] || null;
    }
    if (!target || !root.contains(target)) return { container: root, after: null };

    // X places its counter in this class combination. The labelled count can be
    // nested several spans below it, so search the button subtree instead of only
    // checking target.closest() (which misses some reply/repost/bookmark variants).
    const countWrappers = Array.from(scope.querySelectorAll(countWrapperSelector));
    const countWrapper = countWrappers.find((node) => node.contains(target))
      || countWrappers.find((node) => /\d/.test(node.textContent || ''));
    if (countWrapper && scope.contains(countWrapper)) {
      const wrapperTarget = countWrapper.contains(target) ? target
        : Array.from(countWrapper.querySelectorAll('span, div, [dir]'))
          .filter((node) => node.children.length === 0 && isCountLeaf(node)).pop() || countWrapper;
      let after = wrapperTarget;
      while (after.parentElement && after.parentElement !== countWrapper) after = after.parentElement;
      return { container: countWrapper, after: after.parentElement === countWrapper ? after : null };
    }
    let after = target;
    while (after.parentElement && after.parentElement !== root) after = after.parentElement;
    return { container: root, after: after.parentElement === root ? after : null };
  }

  // 在每个互动按钮（回复 / 转推 / 点赞 / 收藏）的互动数字后面内联显示
  // 「(该动作数 ÷ 浏览量)」的百分比，用括号包裹并以不同颜色区分动作；
  // 浏览量缺失或为 0 时显示「(—)」。
  function injectEngagementPercents(article, id, data) {
    const views = data?.views;
    for (const spec of ENGAGEMENT_PERCENT_SPECS) {
      const existing = ownNodes(article, `[data-xee-engagement-percent="${spec.action}"]`)[0] || null;
      const button = actionButton(article, spec.action, spec.legacy);
      if (!button) {
        existing?.remove();
        continue;
      }
      const count = Math.max(0, Number(data?.[spec.countKey]) || 0);
      const parsedViews = Number(views);
      // Do not clutter low-signal counters: hide this action's percentage when
      // it is 0% or the post has fewer than 200 views (including stale badges).
      if (!Number.isFinite(parsedViews) || parsedViews < 200 || count <= 0) {
        existing?.remove();
        continue;
      }
      const text = `(${formatEngagementPercent(count, views)})`;
      const exact = formatEngagementPercent(count, views);
      const title = views === null || views === undefined || Number(views) <= 0
        ? `${spec.label}互动占比：X 当前未提供浏览量`
        : `${spec.label} ${formatCount(count)} / 浏览 ${formatCount(views)}（${exact}）`;
      let badge = existing;
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'xee-engagement-percent';
        badge.dataset.xeeEngagementPercent = spec.action;
        badge.setAttribute('aria-hidden', 'false');
      }
      // 紧跟按钮内的互动数字末尾，与按钮数字保持同一行。
      const { container, after } = engagementPercentAnchor(button);
      const correctlyPlaced = badge.parentElement === container
        && (after ? badge.previousElementSibling === after : badge.nextElementSibling === null);
      if (!correctlyPlaced) {
        if (after) after.insertAdjacentElement('afterend', badge);
        else container.appendChild(badge);
      }
      if (badge.textContent !== text) badge.textContent = text;
      const ariaLabel = `${spec.label}互动占比 ${exact}`;
      if (badge.getAttribute('aria-label') !== ariaLabel) badge.setAttribute('aria-label', ariaLabel);
      if (badge.title !== title) badge.title = title;
      if (badge.dataset.xeePercentAction !== spec.action) badge.dataset.xeePercentAction = spec.action;
    }
  }

  function renderArticle(article) {
    if (!(article instanceof HTMLElement) || !article.isConnected) return;
    const id = getTweetId(article);
    if (!id) {
      unindexArticle(article);
      return;
    }
    indexArticle(article, id);
    const data = getTweetDataForArticle(article, id);
    const badge = buildBadge(data, article);
    if (!placeHeatBadgeInHeader(article, badge)) {
      // Minimal fallback for X layout experiments where the author header changed.
      const text = ownNodes(article, '[data-testid="tweetText"]')[0];
      if (text?.parentElement && badge.parentElement !== text.parentElement) text.parentElement.insertBefore(badge, text);
    }
    injectAiButton(article);
    injectViewsAction(article, id, data);
    injectEngagementPercents(article, id, data);
    scheduleLeaderboardRender();
  }

  function topLevelArticles() {
    return Array.from(document.querySelectorAll('article[data-testid="tweet"], article'))
      .filter((article) => (article.getAttribute('data-testid') === 'tweet' || article.querySelector('a[href*="/status/"]'))
        && !article.parentElement?.closest('article[data-testid="tweet"], article'));
  }

  function scrollTimelineBy(distance, behavior = 'smooth') {
    const amount = Math.max(200, Number(distance) || 0);
    const before = Number(window.scrollY) || 0;
    window.scrollBy({ top: amount, behavior });
    const root = document.scrollingElement;
    if (root && root.scrollHeight > root.clientHeight + 2 && before === (Number(window.scrollY) || 0)) {
      root.scrollTop += amount;
    }
    // X sometimes moves the feed into a nested scroll container during SPA
    // transitions; scroll the primary timeline only when the document cannot.
    if (root && root.scrollHeight <= root.clientHeight + 2) {
      const main = document.querySelector('[data-testid="primaryColumn"], main[role="main"], [role="main"]');
      let node = main;
      while (node && node !== document.body) {
        const style = getComputedStyle(node);
        if (/(auto|scroll)/.test(style.overflowY) && node.scrollHeight > node.clientHeight + 2) {
          node.scrollTop += amount;
          break;
        }
        node = node.parentElement;
      }
    }
  }

  function renderAll() {
    for (const article of topLevelArticles()) renderArticle(article);
  }

  function flushRenderQueue() {
    renderQueued = false;
    if (fullRenderRequested) {
      fullRenderRequested = false;
      pendingArticles.clear();
      pendingTweetIds.clear();
      renderAll();
      return;
    }

    const articleBatch = Array.from(pendingArticles);
    const idBatch = Array.from(pendingTweetIds);
    pendingArticles.clear();
    pendingTweetIds.clear();

    for (const article of articleBatch) {
      if (article.isConnected) renderArticle(article);
      else unindexArticle(article);
    }
    for (const id of idBatch) {
      const indexed = articlesByTweetId.get(id);
      if (!indexed) continue;
      for (const article of Array.from(indexed)) {
        if (article.isConnected) renderArticle(article);
        else unindexArticle(article);
      }
    }
  }

  function queueRenderFrame() {
    if (renderQueued) return;
    renderQueued = true;
    requestAnimationFrame(flushRenderQueue);
  }

  function scheduleRender() {
    fullRenderRequested = true;
    queueRenderFrame();
  }

  function scheduleRenderForArticles(articles) {
    for (const article of articles || []) {
      if (article instanceof HTMLElement) pendingArticles.add(article);
    }
    queueRenderFrame();
  }

  function scheduleRenderForTweetIds(ids) {
    for (const id of ids || []) pendingTweetIds.add(String(id));
    queueRenderFrame();
  }

  // --- Current-page velocity leaderboard ---------------------------------
  function ensureLeaderboard() {
    if (leaderboardEl?.isConnected) return leaderboardEl;
    leaderboardEl = document.createElement('aside');
    leaderboardEl.className = 'xee-leaderboard';
    leaderboardEl.setAttribute('aria-label', '本页热榜');
    leaderboardEl.innerHTML = `
      <header class="xee-leaderboard-head">
        <div class="xee-leaderboard-heading">
          <strong>本页热榜</strong>
          <span class="xee-leaderboard-subtitle">按最近浏览速度排序</span>
        </div>
        <span class="xee-leaderboard-count" aria-live="polite"></span>
        <button class="xee-leaderboard-back" type="button" aria-label="返回之前的滚动位置" title="返回之前的滚动位置" hidden>↶</button>
        <button class="xee-leaderboard-collapse" type="button" aria-label="收起热榜" aria-expanded="true" title="收起热榜">−</button>
      </header>
      <ul class="xee-leaderboard-list"></ul>
      <div class="xee-leaderboard-empty" role="status" hidden></div>
      <div class="xee-leaderboard-resize" role="separator" aria-orientation="horizontal" aria-label="拖动调整热榜高度" title="上下拖动调整热榜高度"></div>
    `;
    document.body.appendChild(leaderboardEl);
    const subtitle = leaderboardEl.querySelector('.xee-leaderboard-subtitle');
    if (subtitle) subtitle.textContent = `按${heatWindowLabel()}浏览速度排序`;

    const collapse = leaderboardEl.querySelector('.xee-leaderboard-collapse');
    collapse.addEventListener('click', () => {
      leaderboardCollapsed = !leaderboardCollapsed;
      if (leaderboardCollapsed) {
        const currentHeight = leaderboardEl.getBoundingClientRect().height;
        if (currentHeight > 120) leaderboardExpandedHeight = currentHeight;
        leaderboardEl.style.height = '';
      } else if (leaderboardExpandedHeight > 0) {
        leaderboardEl.style.height = `${leaderboardExpandedHeight}px`;
        leaderboardEl.dataset.resized = 'true';
      }
      leaderboardEl.classList.toggle('xee-leaderboard--collapsed', leaderboardCollapsed);
      collapse.textContent = leaderboardCollapsed ? '+' : '−';
      collapse.setAttribute('aria-expanded', String(!leaderboardCollapsed));
      collapse.setAttribute('aria-label', leaderboardCollapsed ? '展开热榜' : '收起热榜');
      collapse.title = leaderboardCollapsed ? '展开热榜' : '收起热榜';
    });
    leaderboardEl.querySelector('.xee-leaderboard-back').addEventListener('click', () => {
      if (leaderboardPreviousScrollY === null) return;
      const previousY = leaderboardPreviousScrollY;
      leaderboardPreviousScrollY = null;
      leaderboardSelectedTweetId = '';
      leaderboardEl.querySelector('.xee-leaderboard-back').hidden = true;
      clearLeaderboardHighlight();
      window.scrollTo({ top: previousY, behavior: 'smooth' });
      scheduleLeaderboardRender();
    });
    installLeaderboardDrag(leaderboardEl);
    installLeaderboardResize(leaderboardEl);
    if (leaderboardCollapsed) {
      leaderboardEl.classList.add('xee-leaderboard--collapsed');
      collapse.textContent = '+';
      collapse.setAttribute('aria-expanded', 'false');
      collapse.setAttribute('aria-label', '展开热榜');
      collapse.title = '展开热榜';
    }
    return leaderboardEl;
  }

  function installLeaderboardDrag(panel) {
    const handle = panel.querySelector('.xee-leaderboard-head');
    let drag = null;
    const onMove = (event) => {
      if (!drag) return;
      const width = panel.getBoundingClientRect().width;
      const height = panel.getBoundingClientRect().height;
      const left = Math.max(4, Math.min(window.innerWidth - width - 4, event.clientX - drag.offsetX));
      const top = Math.max(4, Math.min(window.innerHeight - Math.min(height, 64) - 4, event.clientY - drag.offsetY));
      panel.style.left = `${left}px`;
      panel.style.top = `${top}px`;
      panel.style.right = 'auto';
    };
    const endDrag = () => {
      drag = null;
      panel.classList.remove('xee-leaderboard--dragging');
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', endDrag);
      document.removeEventListener('pointercancel', endDrag);
    };
    handle.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || event.target?.closest?.('button')) return;
      const rect = panel.getBoundingClientRect();
      drag = { offsetX: event.clientX - rect.left, offsetY: event.clientY - rect.top };
      panel.classList.add('xee-leaderboard--dragging');
      document.addEventListener('pointermove', onMove);
      document.addEventListener('pointerup', endDrag);
      document.addEventListener('pointercancel', endDrag);
      event.preventDefault();
    });
  }

  function installLeaderboardResize(panel) {
    const grip = panel.querySelector('.xee-leaderboard-resize');
    let resize = null;
    const onMove = (event) => {
      if (!resize) return;
      const cssLimit = window.innerWidth <= 640 ? window.innerHeight * 0.7 : Math.min(window.innerHeight * 0.72, 640);
      const maxHeight = Math.max(220, Math.min(window.innerHeight - 24, cssLimit));
      const height = Math.max(220, Math.min(maxHeight, resize.height + event.clientY - resize.clientY));
      panel.style.height = `${height}px`;
      panel.dataset.resized = 'true';
      leaderboardExpandedHeight = height;
    };
    const endResize = () => {
      resize = null;
      panel.classList.remove('xee-leaderboard--resizing');
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', endResize);
      document.removeEventListener('pointercancel', endResize);
    };
    grip.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || leaderboardCollapsed) return;
      resize = { clientY: event.clientY, height: panel.getBoundingClientRect().height };
      panel.classList.add('xee-leaderboard--resizing');
      document.addEventListener('pointermove', onMove);
      document.addEventListener('pointerup', endResize);
      document.addEventListener('pointercancel', endResize);
      event.preventDefault();
    });
  }

  function collectLeaderboardEntries() {
    const entries = [];
    const seen = new Set();
    let articleCount = 0;
    const eligibleCandidates = [];
    for (const article of topLevelArticles()) {
      if (!article.isConnected || article.getClientRects().length === 0) continue;
      const id = getTweetId(article);
      if (!id || seen.has(id)) continue;
      seen.add(id);
      articleCount += 1;
      const data = getTweetDataForArticle(article, id);
      if (data?.views === null || data?.views === undefined) continue;
      const heat = computeHeat(data);
      if (!heat || !Number.isFinite(heat.velocity)) continue;
      entries.push({
        id,
        article,
        velocity: heat.velocity,
        averageVelocity: heat.averageVelocity,
        views: Number(data.views),
        rateTags: engagementRateTags(heat),
        handle: String(data.screenName || authorHandle(article) || '').replace(/^@/, ''),
        text: String(data.text || getPostText(article) || '').replace(/\s+/g, ' ').trim(),
        createdAt: data.createdAt || '',
      });
    }
    entries.sort((a, b) => b.velocity - a.velocity || b.views - a.views);
    return { entries, articleCount };
  }

  function renderLeaderboard() {
    if (!settings.leaderboardEnabled || !document.body) {
      if (leaderboardEl) leaderboardEl.style.display = 'none';
      if (leaderboardRaf) cancelAnimationFrame(leaderboardRaf);
      leaderboardRaf = 0;
      return;
    }
    const panel = ensureLeaderboard();
    panel.style.display = 'flex';
    const { entries, articleCount } = collectLeaderboardEntries();
    const limit = Math.max(1, Math.min(20, Number(settings.leaderboardCount) || 10));
    const list = panel.querySelector('.xee-leaderboard-list');
    const empty = panel.querySelector('.xee-leaderboard-empty');
    const count = panel.querySelector('.xee-leaderboard-count');
    const back = panel.querySelector('.xee-leaderboard-back');
    const top = entries.slice(0, limit);
    count.textContent = entries.length ? `${Math.min(limit, entries.length)} / ${entries.length}` : `${articleCount} 篇`;
    list.replaceChildren();

    if (!entries.length) {
      empty.hidden = false;
      empty.textContent = articleCount
        ? 'X 暂未提供这些帖子的浏览量，获得数据后会自动排名'
        : '滚动时间线加载帖子，热榜会自动更新';
      return;
    }
    empty.hidden = true;

    top.forEach((entry) => {
      const item = document.createElement('li');
      const row = document.createElement('button');
      const tier = tierFor(entry.velocity);
      row.type = 'button';
      row.className = `xee-leaderboard-row xee-leaderboard-row--${tier.tier}`;
      row.dataset.tweetId = entry.id;
      if (entry.id === leaderboardSelectedTweetId) row.classList.add('xee-leaderboard-row--selected');
      row.setAttribute('aria-label', `${entry.handle ? `@${entry.handle}` : '未知作者'}，${tier.label}，最近一小时预估浏览量 ${formatCount(entry.velocity)} 次，发布以来平均 ${formatCount(entry.averageVelocity)} 次/小时，点击定位帖子`);

      const tierIcon = document.createElement('span');
      tierIcon.className = 'xee-leaderboard-tier-icon';
      tierIcon.setAttribute('aria-hidden', 'true');
      tierIcon.textContent = badgeIconFor(tier.tier);
      const content = document.createElement('span');
      content.className = 'xee-leaderboard-copy';
      const author = document.createElement('span');
      author.className = 'xee-leaderboard-author';
      author.textContent = entry.handle ? `@${entry.handle}` : `帖子 ${entry.id.slice(-6)}`;
      const preview = document.createElement('span');
      preview.className = 'xee-leaderboard-preview';
      preview.textContent = entry.text || '（无文字内容）';
      preview.title = entry.text;
      content.append(author, preview);
      const metrics = document.createElement('span');
      metrics.className = 'xee-leaderboard-metrics';
      const velocity = document.createElement('strong');
      velocity.className = 'xee-leaderboard-velocity';
      velocity.textContent = `近${formatCount(entry.velocity)}/h`;
      const average = document.createElement('span');
      average.className = `xee-leaderboard-average xee-badge--${tierColorFor(entry.averageVelocity)}`;
      average.textContent = `均${formatCount(entry.averageVelocity)}/h`;
      const rates = document.createElement('span');
      rates.className = 'xee-leaderboard-rates';
      rates.append(velocity, average);
      const views = document.createElement('span');
      views.className = 'xee-leaderboard-views';
      views.textContent = `${formatCount(entry.views)} 浏览`;
      metrics.append(rates, views);
      if (Array.isArray(entry.rateTags) && entry.rateTags.length) {
        const tagRow = document.createElement('span');
        tagRow.className = 'xee-leaderboard-tags';
        for (const tag of entry.rateTags) {
          const chip = document.createElement('span');
          chip.className = 'xee-rate-tag xee-rate-tag--small';
          chip.dataset.xeeRateTag = tag.key;
          chip.textContent = tag.label;
          chip.title = `${tag.label}：占浏览量 ${tag.rate}%`;
          tagRow.appendChild(chip);
        }
        metrics.appendChild(tagRow);
      }
      row.append(tierIcon, content, metrics);
      row.addEventListener('click', () => jumpToLeaderboardEntry(entry));
      item.appendChild(row);
      list.appendChild(item);
    });
    back.hidden = leaderboardPreviousScrollY === null;
  }

  function scheduleLeaderboardRender() {
    if (!settings.leaderboardEnabled) {
      if (leaderboardRaf) cancelAnimationFrame(leaderboardRaf);
      leaderboardRaf = 0;
      if (leaderboardEl) leaderboardEl.style.display = 'none';
      return;
    }
    if (!document.body || leaderboardRaf) return;
    leaderboardRaf = requestAnimationFrame(() => {
      leaderboardRaf = 0;
      renderLeaderboard();
    });
  }

  function jumpToLeaderboardEntry(entry) {
    const article = entry.article?.isConnected
      ? entry.article
      : articlesByTweetId.get(String(entry.id))?.values().next().value;
    if (!article?.isConnected) {
      showToast('无法定位该帖子；X 可能已从当前页面回收它', 'info');
      return;
    }
    if (leaderboardPreviousScrollY === null) leaderboardPreviousScrollY = window.scrollY;
    leaderboardSelectedTweetId = String(entry.id);
    leaderboardEl.querySelector('.xee-leaderboard-back').hidden = false;
    clearLeaderboardHighlight();
    article.scrollIntoView({ behavior: 'smooth', block: 'center' });
    leaderboardHighlightedArticle = article;
    article.classList.add('xee-leaderboard-highlight');
    leaderboardHighlightTimer = setTimeout(clearLeaderboardHighlight, 6500);
    scheduleLeaderboardRender();
  }

  function clearLeaderboardHighlight() {
    if (leaderboardHighlightTimer) clearTimeout(leaderboardHighlightTimer);
    leaderboardHighlightTimer = null;
    leaderboardHighlightedArticle?.classList.remove('xee-leaderboard-highlight');
    leaderboardHighlightedArticle = null;
  }

  window.addEventListener('scroll', scheduleLeaderboardRender, { passive: true });
  window.addEventListener('resize', scheduleLeaderboardRender);

  // --- AI generation UI ---------------------------------------------------
  function selectedTemplate() {
    const templates = Array.isArray(settings.aiPromptTemplates) ? settings.aiPromptTemplates : [];
    return templates.find((t) => t.id === settings.aiSelectedPromptId) || templates[0] || SETTINGS_DEFAULTS.aiPromptTemplates[0];
  }

  function getPostText(article) {
    const node = ownNodes(article, '[data-testid="tweetText"]')[0] || ownNodes(article, 'div[dir="auto"][lang]')[0];
    return String(node?.innerText || node?.textContent || '').trim();
  }

  const POST_LANGUAGE_CATALOG = [
    { code: 'zh', name: '中文', aliases: ['zh', 'zh-cn', 'zh-tw', 'zh-hans', 'zh-hant', 'chinese', '中文', '简体中文', '簡體中文', '繁体中文', '繁體中文', '汉语', '漢語', '普通话', '國語', '国语', '中国語', '中國語', '중국어'] },
    { code: 'en', name: '英语', nativeName: 'English', aliases: ['en', 'en-us', 'en-gb', 'english', '英语', '英文', '英語', '영어'] },
    { code: 'ja', name: '日语', nativeName: '日本語', aliases: ['ja', 'ja-jp', 'japanese', '日语', '日文', '日語', '日本語', '일본어'] },
    { code: 'ko', name: '韩语', nativeName: '한국어', aliases: ['ko', 'ko-kr', 'korean', '韩语', '韩文', '韓語', '韓文', '한국어', '朝鮮語'] },
    { code: 'fr', name: '法语', nativeName: 'Français', aliases: ['fr', 'fr-fr', 'french', '法语', '法文', '法語', 'français', 'francais', 'フランス語', '프랑스어'] },
    { code: 'de', name: '德语', nativeName: 'Deutsch', aliases: ['de', 'de-de', 'german', '德语', '德文', '德語', 'deutsch', 'deutschen', 'ドイツ語', '독일어'] },
    { code: 'es', name: '西班牙语', nativeName: 'Español', aliases: ['es', 'es-es', 'spanish', '西班牙语', '西班牙語', '西班牙文', 'español', 'espanol', 'スペイン語', '스페인어'] },
    { code: 'pt', name: '葡萄牙语', nativeName: 'Português', aliases: ['pt', 'pt-br', 'portuguese', '葡萄牙语', '葡萄牙語', 'português', 'portugues', 'ポルトガル語', '포르투갈어'] },
    { code: 'it', name: '意大利语', nativeName: 'Italiano', aliases: ['it', 'italian', '意大利语', '意大利語', 'italiano', 'イタリア語', '이탈리아어'] },
    { code: 'ru', name: '俄语', nativeName: 'Русский', aliases: ['ru', 'russian', '俄语', '俄文', '俄語', 'русский', 'русского', 'ロシア語', '러시아어'] },
    { code: 'ar', name: '阿拉伯语', nativeName: 'العربية', aliases: ['ar', 'arabic', '阿拉伯语', '阿拉伯語', 'العربية', 'アラビア語', '아랍어'] },
    { code: 'th', name: '泰语', nativeName: 'ไทย', aliases: ['th', 'thai', '泰语', '泰語', 'ไทย', 'タイ語', '태국어'] },
    { code: 'vi', name: '越南语', nativeName: 'Tiếng Việt', aliases: ['vi', 'vietnamese', '越南语', '越南語', 'tiếng việt', 'tieng viet', 'ベトナム語', '베트남어'] },
    { code: 'id', name: '印尼语', nativeName: 'Bahasa Indonesia', aliases: ['id', 'indonesian', '印尼语', '印尼語', '印度尼西亚语', 'bahasa indonesia', 'インドネシア語', '인도네시아어'] },
    { code: 'ms', name: '马来语', nativeName: 'Bahasa Melayu', aliases: ['ms', 'malay', '马来语', '馬來語', 'bahasa melayu', 'マレー語', '말레이어'] },
    { code: 'tr', name: '土耳其语', nativeName: 'Türkçe', aliases: ['tr', 'turkish', '土耳其语', '土耳其語', 'türkçe', 'turkce', 'トルコ語', '터키어'] },
    { code: 'nl', name: '荷兰语', nativeName: 'Nederlands', aliases: ['nl', 'dutch', '荷兰语', '荷蘭語', 'nederlands', 'オランダ語', '네덜란드어'] },
    { code: 'pl', name: '波兰语', nativeName: 'Polski', aliases: ['pl', 'polish', '波兰语', '波蘭語', 'polski', 'ポーランド語', '폴란드어'] },
    { code: 'hi', name: '印地语', nativeName: 'हिन्दी', aliases: ['hi', 'hindi', '印地语', '印地語', 'हिन्दी', 'ヒンディー語', '힌디어'] },
    { code: 'sv', name: '瑞典语', nativeName: 'Svenska', aliases: ['sv', 'swedish', '瑞典语', '瑞典語', 'svenska', 'スウェーデン語', '스웨덴어'] },
    { code: 'uk', name: '乌克兰语', nativeName: 'Українська', aliases: ['uk', 'ukrainian', '乌克兰语', '烏克蘭語', 'українська', 'ウクライナ語', '우크라이나어'] },
    { code: 'he', name: '希伯来语', nativeName: 'עברית', aliases: ['he', 'iw', 'hebrew', '希伯来语', '希伯來語', 'עברית', 'ヘブライ語', '히브리어'] },
    { code: 'el', name: '希腊语', nativeName: 'Ελληνικά', aliases: ['el', 'greek', '希腊语', '希臘語', 'ελληνικά', 'ギリシャ語', '그리스어'] },
    { code: 'cs', name: '捷克语', nativeName: 'Čeština', aliases: ['cs', 'czech', '捷克语', '捷克語', 'čeština', 'cestina', 'チェコ語', '체코어'] },
    { code: 'fil', name: '菲律宾语', nativeName: 'Filipino', aliases: ['fil', 'tl', 'filipino', 'tagalog', '菲律宾语', '菲律賓語', 'フィリピン語', '필리핀어'] },
  ];

  function normalizeLanguageName(raw) {
    return String(raw || '').normalize('NFKC').trim().toLocaleLowerCase()
      .replace(/^(?:the|le|la|les|l['’]|el|los|las|der|die|das|dem|den|des)\s+/u, '')
      .replace(/[.。!！?？,，;；:：]+$/u, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function languageInfoFromName(raw) {
    const value = normalizeLanguageName(raw);
    if (!value) return null;
    const exact = POST_LANGUAGE_CATALOG.find((entry) => entry.aliases
      .some((alias) => alias.toLocaleLowerCase() === value));
    if (exact) return exact;
    // Inflected forms (e.g. Russian "русского" vs "русский", German
    // "Deutschen" vs "Deutsch") still identify the language when an alias is a
    // long prefix of the captured label.
    const candidates = [];
    for (const entry of POST_LANGUAGE_CATALOG) {
      for (const alias of entry.aliases) {
        const lower = alias.toLocaleLowerCase();
        if (lower.length < 4) continue;
        if (value.startsWith(lower) || lower.startsWith(value)) candidates.push({ entry, score: lower.length });
      }
    }
    candidates.sort((a, b) => b.score - a.score);
    if (candidates.length && candidates[0].score >= 4) return candidates[0].entry;
    return null;
  }

  function lookUpLanguageByCode(raw) {
    const value = String(raw || '').normalize('NFKC').trim().toLocaleLowerCase();
    if (!value) return null;
    const primary = value.split(/[-_]/)[0];
    return POST_LANGUAGE_CATALOG.find((entry) => entry.code === primary) || null;
  }

  function detectTranslationIndicator(article) {
    if (!article?.querySelectorAll) return null;
    const patterns = [
      /^翻译自\s*(.+)$/u,
      /^翻譯自\s*(.+)$/u,
      /^translated from\s+(.+)$/iu,
      /^(.+)\s*から翻訳$/u,
      /^(.+?)에서\s*번역$/u,
      /^tradu(?:cido|dução)\s+do\s+(.+)$/iu,
      /^traduit de l['’]?\s*(.+)$/iu,
      /^übersetzt aus\s+(.+)$/iu,
      /^traducido del\s+(.+)$/iu,
      /^переведено с\s+(.+)$/iu,
      /^ترجم من\s*(.+)$/u,
    ];
    const seenTexts = new Set();
    const candidates = article.querySelectorAll('span, div, button, a');
    for (const node of candidates) {
      // Ignore translation labels rendered for nested quoted/comment articles
      // and the post body itself (a translated post can mention "翻译自").
      const owner = node.closest('article[data-testid="tweet"], article');
      if (owner && owner !== article) continue;
      if (node.closest('[data-testid="tweetText"]')) continue;
      const text = String(node.textContent || '').replace(/\s+/g, ' ').trim();
      if (!text || text.length > 60 || seenTexts.has(text)) continue;
      seenTexts.add(text);
      for (const pattern of patterns) {
        const match = text.match(pattern);
        if (!match) continue;
        const info = languageInfoFromName(match[1]);
        if (info) return { ...info, indicator: text };
      }
    }
    return null;
  }

  function detectPostLanguage(article) {
    if (!article) return null;
    // 优先级：正文 lang 属性 > 接口数据 lang > 翻译指示标签 > 文本启发式。
    // 翻译标签是界面文案、可能对应引用帖或已翻译视图，不能压过帖子自身的
    // 语言标记；启发式会把纯汉字日文帖误判成中文，只能兜底。
    const textNode = ownNodes(article, '[data-testid="tweetText"]')[0] || ownNodes(article, 'div[dir="auto"][lang]')[0];
    const langAttr = String(textNode?.getAttribute?.('lang') || '').trim();
    const byAttr = lookUpLanguageByCode(langAttr);
    if (byAttr) return { ...byAttr, source: 'lang-attribute' };
    const data = tweetDataStore.get(String(getTweetId(article) || ''));
    const rawLang = String(data?.lang || '').trim();
    if (rawLang) {
      const info = lookUpLanguageByCode(rawLang);
      if (info) return { ...info, source: 'tweet-data' };
    }
    const translated = detectTranslationIndicator(article);
    if (translated) return { ...translated, source: 'translation' };
    const text = getPostText(article);
    if (/[\u3040-\u30ff]/.test(text)) return { code: 'ja', name: '日语', nativeName: '日本語', source: 'heuristic' };
    if (/[\uac00-\ud7af]/.test(text)) return { code: 'ko', name: '韩语', nativeName: '한국어', source: 'heuristic' };
    if (/[\u4e00-\u9fff]/.test(text)) return { code: 'zh', name: '中文', source: 'heuristic' };
    if (/[A-Za-z]{2,}/.test(text)) {
      // Latin script without kana/hangul/CJK; treat as English unless common
      // diacritics indicate another listed language.
      if (/[\u00c0-\u024f]/.test(text)) {
        for (const code of ['fr', 'de', 'es', 'pt', 'it', 'vi', 'tr', 'pl', 'cs']) {
          const info = lookUpLanguageByCode(code);
          if (!info) continue;
          const sample = text.toLocaleLowerCase();
          if (new RegExp(`[${({
            fr: 'éèêàçùœâîôûë',
            de: 'äöüß',
            es: 'ñ¿¡',
            pt: 'ãõç',
            it: 'àèéìòù',
            vi: 'ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ',
            tr: 'ğışİ',
            pl: 'ąćęłńóśźż',
            cs: 'čďěňřšťůž',
          })[code]}]`).test(sample)) return { ...info, source: 'heuristic' };
        }
      }
      const en = lookUpLanguageByCode('en');
      if (en) return { ...en, source: 'heuristic' };
    }
    return null;
  }

  const REPLY_LANGUAGE_OPTIONS = ['en', 'zh', 'ja', 'other'];

  function replyLanguageCategory(language) {
    const code = String(language?.code || '').toLowerCase();
    if (code === 'zh' || code.startsWith('zh-')) return 'zh';
    if (code === 'en' || code.startsWith('en-')) return 'en';
    if (code === 'ja' || code.startsWith('ja-')) return 'ja';
    return code ? 'other' : '';
  }

  function selectedReplyLanguages() {
    const raw = settings.replyPostLanguage;
    const configured = Array.isArray(raw) ? raw : [raw || 'auto'];
    if (configured.includes('auto') || configured.includes('all')) return REPLY_LANGUAGE_OPTIONS.slice();
    return configured.filter((code) => REPLY_LANGUAGE_OPTIONS.includes(code));
  }

  function automaticReplyLanguageCheck(article) {
    const detected = detectPostLanguage(article);
    // Unknown languages belong to the “other” bucket unless all languages are allowed.
    const category = replyLanguageCategory(detected) || 'other';
    const selected = selectedReplyLanguages();
    return { allowed: selected.includes(category), detected, category, selected };
  }

  function isAutomaticReplyLanguageAllowed(article) {
    return automaticReplyLanguageCheck(article).allowed;
  }

  const MUTUAL_FOLLOW_HASHTAG_RE = /#(?:互关|互粉|互fo|互follow|フォロバ|相互フォロー|相互|フォロー返し|맞팔|맞팔로우|선팔|팔로우반사|followback|follow4follow|f4f|followforfollow)(?![\\p{L}\\p{N}_])/giu;

  function fullReplyExclusionReason(article) {
    const exclusions = new Set(Array.isArray(settings.fullReplyExclude) ? settings.fullReplyExclude : []);
    const data = tweetDataStore.get(String(getTweetId(article) || '')) || getTweetDataForArticle(article, getTweetId(article));
    const postTextForFilter = String(data?.text || getPostText(article) || '');
    // 黑名单关键词：正文含任一词不回复。
    const blockedKeywords = String(settings.blockedKeywords || '')
      .split(/[,，、\n]/).map((word) => word.trim().toLowerCase()).filter(Boolean);
    const hitKeyword = blockedKeywords.find((word) => postTextForFilter.toLowerCase().includes(word));
    if (hitKeyword) return `正文含黑名单关键词「${hitKeyword}」`;
    // 只回复高热帖：热度 velocity 低于阈值跳过；无热度数据明确跳过并写日志原因。
    const minHeat = Math.max(0, Number(settings.minHeatPerHour) || 0);
    if (minHeat > 0) {
      const heat = computeHeat(data);
      const velocity = heat && Number.isFinite(heat.velocity) ? heat.velocity : null;
      if (velocity === null) return `热度数据不足，无法确认达到只回复高热帖阈值 ${minHeat}/小时`;
      if (velocity < minHeat) return `热度 ${Math.round(velocity)}/小时低于只回复高热帖阈值 ${minHeat}/小时`;
    }
    if (!exclusions.size) return '';
    // 「排除非蓝 V 作者」：勾选后只处理蓝 V 作者，跳过非蓝 V。
    // 旧值 'blue'（排除蓝 V）由 background 迁移时移除，不在这里兼容，
    // 避免同一值在新旧文案下含义相反。
    if (exclusions.has('non-blue')
      && !article.querySelector('[data-testid="verified-badge"], [data-testid*="icon-verified"], svg[aria-label*="Verified" i], [aria-label*="Verified account" i]')) {
      return '作者非蓝 V';
    }
    const text = String(data?.text || getPostText(article) || '');
    if (exclusions.has('mutual') && MUTUAL_FOLLOW_HASHTAG_RE.test(text)) {
      MUTUAL_FOLLOW_HASHTAG_RE.lastIndex = 0;
      return '正文含求互关话题标签';
    }
    MUTUAL_FOLLOW_HASHTAG_RE.lastIndex = 0;
    if (exclusions.has('text-only') && !article.querySelector('[data-testid="tweetPhoto"], [data-testid="videoPlayer"], [data-testid="card.wrapper"], [data-testid="card.layoutLarge.media"], [data-testid="card.layoutSmall.media"]')) {
      return '纯文字帖子';
    }
    if (exclusions.has('image-only')
      && article.querySelector('[data-testid="tweetPhoto"]')
      && !article.querySelector('[data-testid="videoPlayer"]')) {
      // 纯图片：有图片、无视频，且正文去掉链接/话题/提及/表情符号后没有实质文字；
      // 图文帖（有正文）不算纯图片，照常回复。
      const meaningful = text
        .replace(/https?:\/\/\S+/gu, '')
        .replace(/[#@][\p{L}\p{N}_]+/gu, '')
        .replace(/[\s\p{P}\p{S}\p{Extended_Pictographic}]/gu, '');
      if (!meaningful) return '纯图片帖子';
    }
    return '';
  }

  function replyLanguageMode() {
    return ['auto', 'en', 'zh', 'ja'].includes(settings.replyLanguageMode)
      ? settings.replyLanguageMode : 'auto';
  }

  function replyLanguageInstruction(language) {
    const mode = replyLanguageMode();
    if (mode === 'zh') return '请使用简体中文回复，不要使用其他语言。';
    if (mode === 'en') return 'Reply in English only. Do not use another language.';
    if (mode === 'ja') return '日本語だけで返信してください。他の言語は使わないでください。';
    if (!language?.code) return '请使用与帖子正文相同的语言回复。';
    const label = language.nativeName ? `${language.name} / ${language.nativeName}` : language.name;
    return `请使用与帖子相同的语言（${label}）回复，不要使用其他语言。`;
  }

  function replyCharsRange() {
    const lo = Math.max(1, Math.min(280, Math.round(Number(settings.maxCharsMin)) || 30));
    const hi = Math.max(1, Math.min(280, Math.round(Number(settings.maxCharsMax)) || 80));
    return { min: Math.min(lo, hi), max: Math.max(lo, hi) };
  }
  function replyCharsInstruction() {
    const { min, max } = replyCharsRange();
    return `【字数范围必须遵守】每条回复的字数必须在 ${min} 到 ${max} 字之间（包含标点），不要少于 ${min} 字，也不要超过 ${max} 字。`;
  }

  function getTemplateText(template, requestedCount = settings.aiReplyCount) {
    const prompt = String(template?.prompt || '为该推文生成{count}条自然评论，每条放在代码块中。');
    const count = Math.max(1, Math.min(10, Number(requestedCount) || 5));
    return prompt
      .replaceAll('{count}', String(count))
      .replaceAll('{max}', `${replyCharsRange().min}-${replyCharsRange().max}`);
  }

  function candidateCountInstruction(requestedCount) {
    const count = Math.max(1, Math.min(10, Number(requestedCount) || 5));
    // 默认系统提示里有「一文だけ / 只输出这一句」之类单条措辞，会压过模板里的
    // {count}，导致候选数量设置（默认 5）失效、只生成一条。这里在系统提示末尾
    // 明确覆盖：条数以设置值为准，且每条单独一个代码块方便解析。
    return count === 1
      ? '【候选数量必须遵守】只生成恰好 1 条候选回复，放在一个代码块中，不要生成多条。'
      : `【候选数量必须遵守】必须生成恰好 ${count} 条互不相同的候选回复，每条单独放在一个代码块中。即使其他提示写了「一文だけ」「只输出一句」，也以本条数量要求为准，不要只生成 1 条，不要把多条合并进同一个代码块，不要输出编号、解释或候选之外的文字。`;
  }

  function getAiSystemPrompt(language = null, requestedCount = settings.aiReplyCount) {
    let base = String(settings.aiSysPrompt || SETTINGS_DEFAULTS.aiSysPrompt)
      .replaceAll('{max}', `${replyCharsRange().min}-${replyCharsRange().max}`);
    const instruction = replyLanguageInstruction(language);
    const mode = replyLanguageMode();
    if (mode === 'en' || mode === 'ja') {
      const target = mode === 'en' ? '英文' : '日语';
      base = base
        .replace(/用简体中文|用中文/gu, `用${target}`)
        .replace(/简体中文|繁體中文|繁体中文/gu, target);
    } else if (mode === 'auto' && language?.code && language.code !== 'zh') {
      base = base
        .replace(/用简体中文|用中文/gu, '用与帖子相同的语言')
        .replace(/简体中文|繁體中文|繁体中文/gu, '与帖子相同的语言');
    }
    return `${base}\n\n【回复语言必须遵守】${instruction}\n\n${replyCharsInstruction()}\n\n${candidateCountInstruction(requestedCount)}`;
  }

  function getTemplatePrompt(template, postText, requestedCount = settings.aiReplyCount) {
    const prompt = getTemplateText(template, requestedCount);
    const marker = '[推文内容]';
    return prompt.includes(marker) ? prompt.split(marker).join(postText) : `${prompt}\n\n帖子内容：${postText}`;
  }

  const WRAPPING_QUOTE_PAIRS = [
    ['"', '"'], ["'", "'"], ['`', '`'],
    ['“', '”'], ['‘', '’'], ['「', '」'], ['『', '』'],
    ['《', '》'], ['«', '»'], ['＂', '＂'], ['＇', '＇'],
  ];

  function stripWrappingQuotes(value) {
    let text = String(value ?? '').trim();
    // Models frequently return candidates such as "'好主意'" or "“不错”"
    // even when the prompt asks for plain text; strip only a matching outer
    // pair so internal apostrophes (I'm / don't) stay intact.
    for (let depth = 0; depth < 3; depth += 1) {
      const pair = WRAPPING_QUOTE_PAIRS.find(([open, close]) => (
        text.length >= 2 && text.startsWith(open) && text.endsWith(close)
        && !(open === close && text.length === 2)
      ));
      if (!pair) break;
      const inner = text.slice(pair[0].length, text.length - pair[1].length).trim();
      if (!inner) break;
      text = inner;
    }
    return text.trim();
  }

  function normalizeGeneratedCandidates(list) {
    return Array.from(new Set((list || [])
      .map((item) => stripWrappingQuotes(item))
      .filter(Boolean))).slice(0, 10);
  }

  // 模型常把多条候选塞进同一个代码块（一行一条或带编号）。旧解析把整块当一条，
  // 候选数看起来永远只有 1。这里把块内多行拆开；单行块保持原样。
  function splitCandidateBlock(block) {
    const body = String(block || '').trim();
    if (!body) return [];
    const lines = body.split(/\n+/).map((line) => line.trim()).filter(Boolean);
    if (lines.length < 2) return [stripWrappingQuotes(body)].filter(Boolean);
    const numbered = lines.filter((line) => /^\s*(?:\d+[.)、]|[-*•])\s*/.test(line));
    // 全部行都带编号/项目符号，或每行都较短（短评场景），按一行一条拆；
    // 否则视为一条多行回复，不拆。
    if (numbered.length === lines.length || lines.every((line) => line.length <= 120)) {
      return lines
        .map((line) => stripWrappingQuotes(line.replace(/^\s*(?:\d+[.)、]|[-*•])\s*/, '')))
        .filter((line) => line.length >= 1 && line.length <= 1000);
    }
    return [stripWrappingQuotes(body)].filter(Boolean);
  }

  function parseCandidates(rawText) {
    const text = String(rawText || '').trim();
    if (!text) return [];
    if (window.__xeeGrok?.extractComments) {
      const parsed = window.__xeeGrok.extractComments(text);
      if (parsed?.length) return normalizeGeneratedCandidates(parsed.flatMap(splitCandidateBlock));
    }
    const blocks = [];
    const re = /```(?:[\w-]+)?\s*([\s\S]*?)```/g;
    let match;
    while ((match = re.exec(text))) {
      blocks.push(...splitCandidateBlock(match[1]));
    }
    let values = blocks;
    if (!values.length) {
      const lines = text.split(/\n+/).map((line) => line.trim())
        .map((line) => stripWrappingQuotes(line.replace(/^\s*(?:\d+[.)、]|[-*•])\s*/, '')))
        .filter((line) => line.length >= 2 && line.length <= 1000);
      values = lines.length > 1 ? lines : (text.length <= 1000 ? [stripWrappingQuotes(text)] : []);
    }
    return normalizeGeneratedCandidates(values);
  }

  // 回复质量过滤：太短、与最近已发重复、含链接/广告词/求互关话术的候选过滤掉。
  const recentSentReplies = [];
  function rememberSentReply(text) {
    const value = String(text || '').trim();
    if (!value) return;
    recentSentReplies.push(value);
    while (recentSentReplies.length > 20) recentSentReplies.shift();
  }
  const REPLY_AD_RE = /https?:\/\/|www\.|\.com\b|\.jp\b|免费领|免費領|点击领取|點擊領取|加微信|加賴|加line|telegram|whatsapp|onlyfans|刷粉|买粉|買粉|代刷|互关|互關|互粉|回关|回關|フォロバ|相互フォロー|follow\s*back|followback|f4f/i;
  function replyQualityRejectReason(text) {
    const value = String(text || '').trim();
    const { min } = replyCharsRange();
    if (value.length < 5 || value.length < Math.floor(min / 2)) return `太短（${value.length}字）`;
    if (REPLY_AD_RE.test(value)) return '含链接/广告词/求互关话术';
    const normalized = value.replace(/[\s\p{P}\p{S}]/gu, '').toLowerCase();
    if (recentSentReplies.some((sent) => sent.replace(/[\s\p{P}\p{S}]/gu, '').toLowerCase() === normalized)) {
      return '与最近已发回复重复';
    }
    return '';
  }
  function filterReplyCandidates(candidates) {
    const kept = [];
    const rejected = [];
    for (const candidate of candidates || []) {
      const reason = replyQualityRejectReason(candidate);
      if (reason) rejected.push(reason);
      else kept.push(candidate);
    }
    return { kept, rejected };
  }
  // 候选打分：字数在范围内、无链接广告、与帖子词重叠多者优先。
  function scoreReplyCandidate(text, postText) {
    const value = String(text || '');
    const { min, max } = replyCharsRange();
    let score = 0;
    if (value.length >= min && value.length <= max) score += 40;
    else score -= Math.min(40, Math.abs(value.length - (value.length < min ? min : max)));
    if (!REPLY_AD_RE.test(value)) score += 20;
    const postWords = new Set(String(postText || '').toLowerCase().match(/[\p{L}\p{N}]{2,}/gu) || []);
    const words = value.toLowerCase().match(/[\p{L}\p{N}]{2,}/gu) || [];
    score += Math.min(30, words.filter((word) => postWords.has(word)).length * 6);
    // 中日文无空格：用二字片段重叠补充。
    const postBigrams = new Set();
    const compactPost = String(postText || '').replace(/\s/g, '');
    for (let i = 0; i + 1 < compactPost.length; i += 1) postBigrams.add(compactPost.slice(i, i + 2));
    const compact = value.replace(/\s/g, '');
    let overlap = 0;
    for (let i = 0; i + 1 < compact.length; i += 1) if (postBigrams.has(compact.slice(i, i + 2))) overlap += 1;
    score += Math.min(20, overlap);
    return score;
  }
  function rankReplyCandidates(candidates, postText) {
    return [...(candidates || [])]
      .map((text, index) => ({ text, index, score: scoreReplyCandidate(text, postText) }))
      .sort((a, b) => b.score - a.score || a.index - b.index)
      .map((item) => item.text);
  }
  // 生成失败自动重试 1 次（间隔 2 秒）再抛错。
  async function generateCandidatesOnceWithRetry(article, template, count, postText, language, supplementNote = '') {
    try {
      return await generateCandidatesOnce(article, template, count, postText, language, supplementNote);
    } catch (error) {
      automationHeartbeatCurrent();
      bridgeSend('XEE_LOG', { line: `AI 生成失败，2 秒后自动重试 1 次：${error.message || String(error)}` });
      await new Promise((resolve) => setTimeout(resolve, 2000));
      automationHeartbeatCurrent();
      return generateCandidatesOnce(article, template, count, postText, language, supplementNote);
    }
  }

  async function generateCandidatesOnce(article, template, count, postText, language, supplementNote = '') {
    const outputLanguageRule = replyLanguageInstruction(language);
    if (settings.aiProvider === 'x-grok') {
      if (!window.__xeeGrok?.generate) throw new Error('Grok 模块未加载，请刷新 X 页面后重试');
      const templatePrompt = getTemplateText(template || selectedTemplate(), count);
      const grokPrompt = `${getAiSystemPrompt(language, count)}\n\n${templatePrompt}\n\n【回复语言必须遵守】${outputLanguageRule}\n\n${replyCharsInstruction()}\n\n${candidateCountInstruction(count)}${supplementNote}`;
      const grokCandidates = await window.__xeeGrok.generate({
        tweetText: postText,
        promptTemplate: grokPrompt,
        temporaryChat: settings.aiTemporaryChat !== false,
      });
      const limited = normalizeGeneratedCandidates(
        (grokCandidates || []).flatMap(splitCandidateBlock),
      ).slice(0, count);
      bridgeSend('XEE_AI_TRACE', { stage: 'response', name: 'X 内置 Grok', text: limited.join('\n\n') });
      return limited;
    }
    const userPrompt = `${getTemplatePrompt(template, postText, count)}\n\n【回复语言必须遵守】${outputLanguageRule}\n\n${replyCharsInstruction()}\n\n${candidateCountInstruction(count)}${supplementNote}`;
    const systemPrompt = getAiSystemPrompt(language, count);
    const response = await requestBridge('XEE_AI_GENERATE', {
      payload: { sys: systemPrompt, usr: userPrompt },
    }, 60000);
    if (!response?.ok) throw new Error(response?.error || 'AI 生成失败');
    return parseCandidates(response.text).slice(0, count);
  }


  const TYPO_NEIGHBORS = { q:'wa', w:'qeas', e:'wrds', r:'etdf', t:'ryfg', y:'tugh', u:'yijh', i:'uojk', o:'ipkl', p:'ol', a:'qwsz', s:'awedxz', d:'serfcx', f:'drtgcv', g:'ftyhvb', h:'gyujnb', j:'huikmn', k:'jiolm', l:'kop', z:'asx', x:'zsdc', c:'xdfv', v:'cfgb', b:'vghn', n:'bhjm', m:'njk',
    'は':'わ', 'わ':'は', 'を':'お', 'お':'を', 'づ':'ず', 'ず':'づ', 'ぢ':'じ', 'じ':'ぢ', 'っ':'つ', 'ゃ':'や', 'ゅ':'ゆ', 'ょ':'よ', 'ー':'-' };
  function maybeHumanTypo(text) {
    const percent = Number(settings.humanTypoPercent);
    const chance = Number.isFinite(percent) ? Math.max(0, Math.min(100, percent)) : 2;
    if (!chance || settings.humanizeAutomation === false) return text;
    if (Math.random() * 100 >= chance) return text;
    const chars = [...String(text || '')];
    if (chars.length < 4) return text;
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const types = ['neighbor', 'space', 'swap', 'duplicate', 'drop', 'neighbor', 'space'];
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const type = pick(types);
      const i = 1 + Math.floor(Math.random() * (chars.length - 2));
      const out = chars.slice();
      if (type === 'neighbor') {
        const nb = TYPO_NEIGHBORS[out[i].toLowerCase()];
        if (!nb) continue;
        out[i] = pick([...nb]);
      } else if (type === 'space') out.splice(i, 0, ' ');
      else if (type === 'swap') { if (out[i] === out[i + 1]) continue; [out[i], out[i + 1]] = [out[i + 1], out[i]]; }
      else if (type === 'duplicate') out.splice(i, 0, out[i]);
      else if (type === 'drop') { if (/[\s、。！？!?]/.test(out[i])) continue; out.splice(i, 1); }
      const result = out.join('');
      if (result !== text) return result;
    }
    return text;
  }

  async function generateCandidates(article, template, requestedCount = settings.aiReplyCount, { postTextOverride = '' } = {}) {
    automationHeartbeatCurrent();
    if (isOwnPost(article)) throw new Error('已跳过自己的帖子，不生成回复');
    const postText = String(postTextOverride || getPostText(article)).trim();
    if (!postText) throw new Error('没有读取到帖子正文');
    const count = Math.max(1, Math.min(10, Number(requestedCount) || 5));
    const language = detectPostLanguage(article);
    let candidates = await generateCandidatesOnceWithRetry(article, template, count, postText, language);
    // 模型仍可能少给（例如只回 1 条）。按缺口补生成，最多再试 2 次，
    // 并明确要求与已有候选不重复，直到凑齐设置条数或尝试用尽。
    for (let attempt = 0; candidates.length < count && attempt < 2; attempt += 1) {
      automationHeartbeatCurrent();
      const missing = count - candidates.length;
      const supplementNote = `\n\n【补生成】上一轮只生成了 ${candidates.length} 条，还差 ${missing} 条。请再生成恰好 ${missing} 条新的候选回复，每条单独放在一个代码块中，不要与以下已有候选重复或意思雷同：\n${candidates.map((item) => `- ${item}`).join('\n')}`;
      let extra = [];
      try {
        extra = await generateCandidatesOnceWithRetry(article, template, missing, postText, language, supplementNote);
      } catch (_) {
        break; // 补生成失败不丢已有候选
      }
      const merged = normalizeGeneratedCandidates([...candidates, ...extra]);
      if (merged.length === candidates.length) break;
      candidates = merged.slice(0, count);
    }
    if (!candidates.length) throw new Error('AI 返回内容中没有解析到候选回复');
    // 质量过滤 + 打分排序；全被过滤时带说明重生成一次，仍不行跳过报错。
    let quality = filterReplyCandidates(candidates);
    if (!quality.kept.length) {
      const reasons = [...new Set(quality.rejected)].join('、') || '质量不合格';
      bridgeSend('XEE_LOG', { line: `回复质量过滤掉全部候选（${reasons}），带说明重生成一次` });
      const note = `\n\n【质量要求】上一轮候选全部不合格（${reasons}）。请重新生成：字数必须在 ${replyCharsRange().min} 到 ${replyCharsRange().max} 字之间，不要链接、广告词、求互关话术，不要与最近发过的回复重复。`;
      candidates = await generateCandidatesOnceWithRetry(article, template, count, postText, language, note);
      quality = filterReplyCandidates(candidates);
      if (!quality.kept.length) {
        throw new Error(`回复质量过滤后无可用候选（${[...new Set(quality.rejected)].join('、') || '质量不合格'}），跳过本帖`);
      }
    }
    return rankReplyCandidates(quality.kept, postText).slice(0, count);
  }

  function containsChineseText(value) {
    return /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/u.test(String(value || ''));
  }

  // 是否需要附中文翻译。注意日文回复常含汉字，不能用「含汉字=中文」判断，
  // 否则日文候选永远不翻译。含假名必译；以拉丁字母为主必译；纯汉字视为中文不译。
  function replyNeedsChineseTranslation(value) {
    const text = String(value || '').trim();
    if (!text) return false;
    if (replyLanguageMode() === 'zh') return false;
    if (/[\u3040-\u30ff\u31f0-\u31ff]/u.test(text)) return true;
    const latin = (text.match(/[A-Za-z]/g) || []).length;
    const han = (text.match(/[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/gu) || []).length;
    if (latin >= 3 && latin >= han) return true;
    if (replyLanguageMode() === 'ja' || replyLanguageMode() === 'en') return latin > 0 || han === 0;
    return false;
  }

  function parseTranslationList(rawText, expectedCount) {
    const text = String(rawText || '').trim();
    if (!text) return [];
    const jsonText = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
    try {
      const parsed = JSON.parse(jsonText);
      if (Array.isArray(parsed)) {
        return parsed.map((item) => stripWrappingQuotes(String(item ?? ''))).slice(0, expectedCount);
      }
    } catch (_) {}
    const arrayMatch = jsonText.match(/\[[\s\S]*\]/);
    if (arrayMatch) {
      try {
        const parsed = JSON.parse(arrayMatch[0]);
        if (Array.isArray(parsed)) {
          return parsed.map((item) => stripWrappingQuotes(String(item ?? ''))).slice(0, expectedCount);
        }
      } catch (_) {}
    }
    const lines = text.split(/\n+/).map((line) => line.trim()).filter(Boolean)
      .map((line) => stripWrappingQuotes(line.replace(/^\s*(?:\d+[.)、]|[-*•])\s*/, '')));
    return lines.slice(0, expectedCount);
  }

  // 批量翻译候选回复：一次请求翻译全部候选，避免逐条请求撞频率限制。
  // 返回与输入等长的数组，不需要翻译的位置为 ''。翻译只用于展示，
  // 填入/发送始终只用原文候选，绝不拼接翻译。
  async function translateRepliesToChinese(replyTexts) {
    const list = Array.isArray(replyTexts) ? replyTexts : [];
    const result = list.map(() => '');
    const pending = [];
    list.forEach((item, index) => {
      const source = String(item || '').trim();
      if (source && replyNeedsChineseTranslation(source)) pending.push({ index, source });
    });
    if (!pending.length) return result;
    const systemPrompt = '你是专业翻译。将用户提供的每条回复准确、自然地翻译成简体中文，不要改变语气。只输出一个 JSON 字符串数组，数组长度必须与输入条数相同、顺序一一对应，不要解释、不要编号、不要代码块之外的文字。';
    const userPrompt = `请将以下 ${pending.length} 条回复逐条翻译成简体中文，只返回 JSON 字符串数组（共 ${pending.length} 个元素）：\n${pending.map((item, i) => `${i + 1}. ${item.source}`).join('\n')}`;
    let raw = '';
    if (settings.aiProvider === 'x-grok') {
      if (!window.__xeeGrok?.generate) throw new Error('Grok 模块未加载');
      const grokResult = await window.__xeeGrok.generate({
        tweetText: pending.map((item) => item.source).join('\n'),
        promptTemplate: `${systemPrompt}\n\n${userPrompt}`,
        temporaryChat: settings.aiTemporaryChat !== false,
      });
      // Grok 解析器按代码块拆分；把拆出的片段重新拼回再按 JSON/行解析。
      raw = Array.isArray(grokResult) ? grokResult.join('\n') : String(grokResult || '');
      const parsed = parseTranslationList(raw, pending.length);
      // 若 Grok 直接把每条译文拆成独立候选且数量吻合，直接采用。
      const direct = normalizeGeneratedCandidates(grokResult || []);
      const chosen = parsed.length === pending.length ? parsed
        : (direct.length === pending.length ? direct : parsed);
      pending.forEach((item, i) => { result[item.index] = stripWrappingQuotes(chosen[i] || ''); });
      return result;
    }
    const response = await requestBridge('XEE_AI_GENERATE', {
      payload: { sys: systemPrompt, usr: userPrompt },
    }, 60000);
    if (!response?.ok) throw new Error(response?.error || '翻译请求失败');
    const parsed = parseTranslationList(response.text, pending.length);
    pending.forEach((item, i) => { result[item.index] = stripWrappingQuotes(parsed[i] || ''); });
    return result;
  }

  async function translateReplyToChinese(replyText) {
    const [translated] = await translateRepliesToChinese([replyText]);
    return translated || '';
  }

  function showAutomaticReplyTranslation(translatedText) {
    const translated = String(translatedText || '').trim();
    if (!translated) return;
    const notice = `自动回复中文翻译：${translated}`;
    setAutomationStatusNotice('reply', notice, 60000);
    showToast(notice, 'info');
  }

  function closeAiPanel() {
    if (aiPanel) {
      if (aiPanel.__xeeAnchor?.isConnected) aiPanel.__xeeAnchor.setAttribute('aria-expanded', 'false');
      aiPanel.remove();
      aiPanel = null;
    }
  }

  function positionPanel(panel, anchor) {
    const rect = anchor.getBoundingClientRect();
    const width = 360;
    const maxLeft = Math.max(12, window.innerWidth - width - 12);
    const left = Math.min(maxLeft, Math.max(12, rect.right - width));
    panel.style.left = `${left}px`;
    const panelHeight = Math.min(panel.offsetHeight || 420, window.innerHeight - 24);
    let top = rect.bottom + 10;
    if (top + panelHeight > window.innerHeight - 12) top = rect.top - panelHeight - 10;
    panel.style.top = `${Math.max(12, Math.min(window.innerHeight - panelHeight - 12, top))}px`;
  }

  function showToast(message, type = 'info', durationMs = 2600) {
    let toast = document.querySelector('.xee-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'xee-toast';
      document.body.appendChild(toast);
    }
    toast.dataset.kind = type;
    toast.textContent = message;
    toast.classList.add('xee-toast-visible');
    clearTimeout(toast.__xeeTimer);
    toast.__xeeTimer = setTimeout(() => toast.classList.remove('xee-toast-visible'), Math.max(800, Number(durationMs) || 2600));
  }

  function createAutomationStatusRow(feature, label) {
    const row = document.createElement('div');
    row.className = 'xee-automation-status__row';
    row.dataset.xeeFeature = feature;
    const dot = document.createElement('span');
    dot.className = 'xee-automation-status__dot';
    dot.setAttribute('aria-hidden', 'true');
    const copy = document.createElement('span');
    copy.className = 'xee-automation-status__copy';
    const title = document.createElement('strong');
    title.textContent = label;
    const step = document.createElement('span');
    step.className = 'xee-automation-status__step';
    const detail = document.createElement('span');
    detail.className = 'xee-automation-status__detail';
    copy.append(title, step, detail);
    row.append(dot, copy);
    return row;
  }

  function ensureAutomationStatusPanel() {
    if (automationStatusEl?.isConnected) return automationStatusEl;
    if (!document.body) return null;
    automationStatusEl = document.createElement('aside');
    automationStatusEl.className = 'xee-automation-status';
    automationStatusEl.setAttribute('role', 'status');
    automationStatusEl.setAttribute('aria-live', 'polite');
    automationStatusEl.setAttribute('aria-label', '当前标签页自动化运行状态');
    const heading = document.createElement('strong');
    heading.className = 'xee-automation-status__heading';
    heading.textContent = '自动化状态';
    const alert = document.createElement('div');
    alert.className = 'xee-automation-status__alert';
    alert.style.cssText = 'color:#dc2626;font-weight:700';
    alert.hidden = true;
    const counts = document.createElement('div');
    counts.className = 'xee-automation-status__counts';
    counts.setAttribute('aria-label', '本次关注和回复数量');
    const rows = document.createElement('div');
    rows.className = 'xee-automation-status__scroll';
    rows.append(
      createAutomationStatusRow('follow', '全自动关注'),
      createAutomationStatusRow('reply', '全自动回复'),
      createAutomationStatusRow('relation', '一键取关'),
      createAutomationStatusRow('clean', '全自动清理回复'),
    );
    automationStatusEl.append(heading, alert, counts, rows);
    document.body.appendChild(automationStatusEl);
    return automationStatusEl;
  }

  // 每个自动化流程的步骤表：悬浮窗除了当前阶段文字，还会显示「步骤 n/m · 名称」，
  // 避免用户等待时以为流程卡死。
  const AUTOMATION_STEPS = {
    follow: ['准备与进入种子页', '扫描当前用户卡片', '核对蓝 V 与粉丝数据', '定位目标卡片', '点击关注', '等待平台确认', '下一个种子账号'],
    reply: ['扫描时间线', '打开待处理帖子', '读取帖子与评论', '生成 AI 回复', '填入回复框', '校验回复内容', '发送回复', '返回时间线'],
    relation: ['准备账号列表', '定位目标卡片', '点击按钮', '等待确认弹窗', '确认操作', '处理下一个账号'],
    clean: ['进入回复页', '扫描旧回复', '删除回复', '继续下一条'],
  };
  const automationStepIndex = { follow: 0, reply: 0, relation: 0, clean: 0 };

  function setAutomationStep(scope, step) {
    const total = (AUTOMATION_STEPS[scope] || []).length;
    if (!total) return '';
    const index = Math.max(1, Math.min(total, Number(step) || 1));
    automationStepIndex[scope] = index;
    return `步骤 ${index}/${total} · ${AUTOMATION_STEPS[scope][index - 1]}`;
  }

  function automationStepLabel(scope) {
    const steps = AUTOMATION_STEPS[scope] || [];
    const index = Math.max(1, Math.min(steps.length, Number(automationStepIndex[scope]) || 1));
    return steps.length ? `步骤 ${index}/${steps.length} · ${steps[index - 1]}` : '';
  }

  function followAutomationStatusText() {
    if (automationStatusNoticeScope === 'follow'
      && followAutomationStatusNotice && Date.now() < followAutomationStatusNoticeUntil) {
      return followAutomationStatusNotice;
    }
    if (relationOccupiesPage()) {
      setAutomationStep('follow', 1);
      const relationLabel = RELATION_SPECS[activeRelationFeature()]?.label || '一键回关/取关';
      return `全自动关注被${relationLabel}流程占用当前标签页，暂时等待`;
    }
    if (replyOccupiesPage()) {
      setAutomationStep('follow', 1);
      return '全自动回复正在处理当前帖子，全自动关注暂时等待';
    }
    const cooldown = followCooldownRemainingMs();
    if (cooldown > 0) {
      setAutomationStep('follow', 6);
      return pageAutomation.autoReplyFull
        ? `平台冷却中，约 ${Math.ceil(cooldown / 1000)} 秒后继续关注 · 冷却期间全自动回复中`
        : `平台冷却中，约 ${Math.ceil(cooldown / 1000)} 秒后继续`;
    }
    const flow = readFollowFlow();
    if (pageAutomation.autoFollowFull) {
      if (isFollowUserSearchPage() && flow?.phase === 'discover-search') {
        setAutomationStep('follow', 2);
        return `正在搜索「${String(flow.searchTerm || '目标语言关键词')}」用户并筛选合格博主 · 已关注 ${Array.isArray(flow.followed) ? flow.followed.length : 0}`;
      }
      const seedPage = seedFollowersPageHandle();
      const seed = (seedPage && !isOwnSeedPageHandle(seedPage) ? seedPage : '')
        || profilePageHandle();
      const followedCount = Array.isArray(flow?.followed) ? flow.followed.length : 0;
      const processedCount = Array.isArray(flow?.processed) ? flow.processed.length : 0;
      const seedNote = `种子 ${Array.isArray(flow?.seeds) ? flow.seeds.length : 0} 个`;
      if (seed && flow?.phase === 'seed-page') {
        setAutomationStep('follow', 2);
        return `正在裂变查看 @${seed} 的关注者（${followFilterSummary()}）· 已关注 ${followedCount} · 已检查 ${processedCount} · ${seedNote}`;
      }
      const waitMs = Math.max(0, Number(flow?.nextAllowedAt || 0) - Date.now());
      if (waitMs > 0) {
        setAutomationStep('follow', 7);
        return `等待约 ${Math.ceil(waitMs / 1000)} 秒后继续从已认证关注者裂变 · 已关注 ${followedCount} · ${seedNote}`;
      }
      setAutomationStep('follow', 1);
      return `正在从已认证关注者裂变蓝 V 账号（${followFilterSummary()}）· 已关注 ${followedCount} · ${seedNote}`;
    }
    const waitMs = Math.max(0, nextVisibleFollowAt - Date.now());
    if (waitMs > 0) {
      setAutomationStep('follow', 6);
      return `关注间隔中，约 ${Math.ceil(waitMs / 1000)} 秒后继续`;
    }
    setAutomationStep('follow', 2);
    return `正在扫描当前用户列表；仅关注${followFilterSummary()}的账号`;
  }

  function fullReplyAutomationStatus(flow) {
    if (automationStatusNoticeScope === 'reply'
      && followAutomationStatusNotice && Date.now() < followAutomationStatusNoticeUntil) {
      return followAutomationStatusNotice;
    }
    const phase = String(flow?.phase || '');
    const tweetId = flow?.tweetId ? `（帖子 ${flow.tweetId}）` : '';
    const phaseText = {
      opening: [`正在打开待处理帖子${tweetId}`, 2],
      collecting: [`正在读取帖子和评论${tweetId}`, 3],
      'preparing-reply': [`正在生成 AI 回复${tweetId}`, 4],
      drafting: [`正在填入回复框${tweetId}`, 5],
      drafted: [`正在校验回复并准备发送${tweetId}`, 6],
      submitting: [`正在发送回复${tweetId}`, 7],
      returning: ['回复流程已结束，正在返回时间线', 8],
      'manual-review': [`已暂停，需要手动检查：${String(flow?.lastError || '请检查当前帖子和回复框')}`, 6],
    };
    if (phaseText[phase]) {
      setAutomationStep('reply', phaseText[phase][1]);
      return phaseText[phase][0];
    }
    const runProgress = `本次已回复 ${fullReplyRunCount()} 条`;
    if (relationOccupiesPage()) {
      setAutomationStep('reply', 1);
      const relationLabel = RELATION_SPECS[activeRelationFeature()]?.label || '一键回关/取关';
      return `回复扫描被${relationLabel}流程占用当前标签页，暂时等待（不是没有符合语言的帖子）`;
    }
    if (followOccupiesPage()) {
      setAutomationStep('reply', 1);
      return '全自动关注正在使用当前标签页，回复扫描暂时等待';
    }
    const rateWaitMs = fullReplyRateLimitWaitMs();
    if (rateWaitMs > 0) {
      setAutomationStep('reply', 1);
      return `回复间隔中，约 ${Math.ceil(rateWaitMs / 1000)} 秒后继续 · ${runProgress}`;
    }
    setAutomationStep('reply', 1);
    if (pageAutomation.autoFollowFull && pageAutomation.autoReplyFull
      && followCooldownRemainingMs() <= 0) {
      return `全自动关注优先中，平台冷却时自动开始回复 · ${runProgress}`;
    }
    return isHomeTimelineRoute()
      ? `正在扫描时间线，寻找符合条件的帖子${pageAutomation.autoFollowFull ? '（关注冷却期间）' : ''} · ${runProgress}`
      : `等待返回时间线或恢复当前回复流程 · ${runProgress}`;
  }

  function updateAutomationStatus() {
    try {
      updateAutomationStatusInternal();
    } catch (error) {
      const now = Date.now();
      if (now - automationScheduler.lastStatusErrorAt > 60000) {
        automationScheduler.lastStatusErrorAt = now;
        bridgeSend('XEE_LOG', { line: `自动化状态显示异常（调度继续）：${error.message || String(error)}` });
      }
    }
  }

  function updateAutomationStatusInternal() {
    if (!document.body) return;
    const replyFlow = readFullReplyFlow();
    const relationFlowState = readRelationFlow();
    const showFollow = pageAutomation.autoFollowFull;
    const showReply = pageAutomation.autoReplyFull
      || ['returning', 'submitting', 'manual-review'].includes(String(replyFlow?.phase || ''));
    const showClean = Boolean(pageAutomation.cleanRepliesFull);
    const showRelation = Boolean(activeRelationFeature())
      || Boolean(relationFlowState && ['loading', 'queued'].includes(String(relationFlowState.phase || '')));
    if (!showFollow && !showReply && !showRelation && !showClean && !automationAlertText) {
      automationStatusEl?.remove();
      automationStatusEl = null;
      return;
    }

    const panel = ensureAutomationStatusPanel();
    if (!panel) return;
    const followRow = panel.querySelector('[data-xee-feature="follow"]');
    const replyRow = panel.querySelector('[data-xee-feature="reply"]');
    const followFlow = readFollowFlow();
    const followedCount = Array.isArray(followFlow?.followed) ? followFlow.followed.length : 0;
    const repliedCount = fullReplyRunCount();
    panel.querySelector('.xee-automation-status__counts').textContent = `已关注 ${followedCount} 人 · 已回复 ${repliedCount} 条`;
    const alertEl = panel.querySelector('.xee-automation-status__alert');
    if (alertEl) {
      alertEl.hidden = !automationAlertText;
      alertEl.textContent = automationAlertText ? `⚠ ${automationAlertText}` : '';
    }
    const relationRow = panel.querySelector('[data-xee-feature="relation"]');
    const cleanRow = panel.querySelector('[data-xee-feature="clean"]');
    followRow.hidden = !showFollow;
    replyRow.hidden = !showReply;
    relationRow.hidden = !showRelation;
    if (cleanRow) cleanRow.hidden = !showClean;
    if (showFollow) {
      const cooldown = followCooldownRemainingMs() > 0;
      followRow.dataset.state = cooldown ? 'paused' : 'active';
      const detail = followAutomationStatusText();
      followRow.querySelector('.xee-automation-status__step').textContent = automationStepLabel('follow');
      followRow.querySelector('.xee-automation-status__detail').textContent = detail + automationSchedulerStatusSuffix('follow');
    }
    if (showReply) {
      const paused = replyFlow?.phase === 'manual-review';
      replyRow.dataset.state = paused ? 'paused' : 'active';
      const detail = fullReplyAutomationStatus(replyFlow);
      replyRow.querySelector('.xee-automation-status__step').textContent = automationStepLabel('reply');
      replyRow.querySelector('.xee-automation-status__detail').textContent = detail + automationSchedulerStatusSuffix('reply');
    }
    if (showClean && cleanRow) {
      cleanRow.dataset.state = 'active';
      const { daysAgo, dailyMax } = cleanReplySettings();
      const daily = cleanReplyDailyRecord();
      cleanRow.querySelector('.xee-automation-status__step').textContent = automationStepLabel('clean');
      cleanRow.querySelector('.xee-automation-status__detail').textContent =
        `清理 ${daysAgo} 天前的回复 · 今日已清理 ${daily.count}/${dailyMax} 条`
        + automationSchedulerStatusSuffix('clean');
    }
    if (showRelation) {
      const phase = String(relationFlowState?.phase || '');
      const paused = (relationFlowUsesFollowCooldown(relationFlowState) && followCooldownRemainingMs() > 0)
        || phase === 'error';
      relationRow.dataset.state = paused ? 'paused' : 'active';
      const spec = RELATION_SPECS[relationFlowState?.feature];
      relationRow.querySelector('strong').textContent = spec?.label || '一键取关';
      const detail = relationAutomationStatusText(relationFlowState);
      relationRow.querySelector('.xee-automation-status__step').textContent = automationStepLabel('relation');
      relationRow.querySelector('.xee-automation-status__detail').textContent = detail + automationSchedulerStatusSuffix('relation');
    }
  }

  function setAutomationStatusNotice(scope, message, durationMs = 5000) {
    followAutomationStatusNotice = String(message || '');
    followAutomationStatusNoticeUntil = Date.now() + Math.max(0, Number(durationMs) || 0);
    automationStatusNoticeScope = scope;
    updateAutomationStatus();
  }

  function setFollowAutomationStatusNotice(message, durationMs = 5000) {
    setAutomationStatusNotice('follow', message, durationMs);
  }

  function setRelationAutomationStatusNotice(message, durationMs = 5000) {
    setAutomationStatusNotice('relation', message, durationMs);
  }

  function logFollowSkip(handle, reason = '不符合筛选条件') {
    const key = `${reason}\u001f${handle}`;
    if (followSkipLogged.has(key)) return;
    followSkipLogged.add(key);
    bridgeSend('XEE_LOG', { line: `自动关注跳过 @${handle}：${reason}` });
  }

  function jitterDelay(ms) {
    const delay = Math.max(0, Number(ms) || 0);
    return delay ? Math.max(10, Math.round(delay * (0.8 + Math.random() * 0.4))) : 0;
  }

  function wait(ms) { return new Promise((resolve) => setTimeout(resolve, jitterDelay(ms))); }

  async function waitForReplyComposer(article, timeoutMs = 9000) {
    const end = Date.now() + timeoutMs;
    while (Date.now() < end) {
      const composer = findReplyComposerForArticle(article);
      if (composer) return composer;
      await wait(180);
    }
    return null;
  }

  function replyEditorText(editable) {
    return String(editable?.value ?? editable?.innerText ?? editable?.textContent ?? '').replace(/\u00a0/g, ' ').trim();
  }

  function normalizeReplyContent(value) {
    return String(value ?? '')
      .normalize('NFC')
      // X 的 contenteditable 常带有零宽空格/不可见控制符；发布后的正文不会
      // 保留它们，比较回复内容时必须先剔除，否则已成功发送的回复会被判为不匹配。
      .replace(/[\u200b-\u200f\u202a-\u202e\u2060\ufeff]/g, '')
      .replace(/[\u00a0\u202f]/g, ' ')
      .replace(/\r\n?/g, '\n')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function removeDuplicatedReplyTextNodes(editable, expectedText) {
    const expected = normalizeReplyContent(expectedText);
    if (!editable?.querySelectorAll || !expected) return false;
    const dataTextNodes = Array.from(editable.querySelectorAll('[data-text="true"]'))
      .filter((node) => !node.querySelector('[data-text="true"]'));
    if (!dataTextNodes.length) return false;
    const renderedText = normalizeReplyContent(dataTextNodes.map((node) => node.textContent || '').join(' '));
    if (renderedText !== expected) return false;

    let removed = false;
    // Draft.js content blocks (data-offset-key) can retain the raw string inserted
    // by execCommand as a direct text node alongside their canonical data-text span.
    // Remove only an exact duplicate in that block; never touch the canonical span.
    for (const block of editable.querySelectorAll('[data-offset-key]')) {
      const canonical = Array.from(block.querySelectorAll('[data-text="true"]'))
        .filter((node) => !node.querySelector('[data-text="true"]'));
      if (!canonical.length) continue;
      const canonicalText = normalizeReplyContent(canonical.map((node) => node.textContent || '').join(' '));
      const directText = Array.from(block.childNodes)
        .filter((node) => node.nodeType === 3 && String(node.textContent || '').trim());
      const duplicate = normalizeReplyContent(directText.map((node) => node.textContent || '').join(' '));
      if (canonicalText === expected && duplicate === expected) {
        directText.forEach((node) => node.parentNode?.removeChild(node));
        removed = true;
      }
    }

    // Also handle duplicate text nodes outside Draft.js blocks when X has split its
    // editor markup differently; only remove them when the entire outside text is an exact match.
    const outsideTextNodes = [];
    const walker = document.createTreeWalker(editable, 4);
    let node = walker.nextNode();
    while (node) {
      if (!node.parentElement?.closest?.('[data-text="true"], [data-offset-key]') && String(node.textContent || '').trim()) {
        outsideTextNodes.push(node);
      }
      node = walker.nextNode();
    }
    const duplicateText = normalizeReplyContent(outsideTextNodes.map((textNode) => textNode.textContent || '').join(' '));
    if (duplicateText === expected) {
      for (const textNode of outsideTextNodes) textNode.parentNode?.removeChild(textNode);
      removed = removed || outsideTextNodes.length > 0;
    }
    return removed;
  }

  function replyEditorMatches(editable, expectedText) {
    const expected = normalizeReplyContent(expectedText);
    if (!expected) return false;
    // X may keep the raw text inserted by a fallback beside its Draft-style
    // [data-text] span. Remove that exact duplicate once X has rendered the
    // canonical span, preventing both a doubled reply and a false mismatch.
    removeDuplicatedReplyTextNodes(editable, expected);
    return normalizeReplyContent(replyEditorText(editable)) === expected;
  }

  function isXPrefilledMentionOnly(article, editor) {
    const handle = String(authorHandle(article) || '').replace(/^@/, '').toLocaleLowerCase();
    const text = replyEditorText(editor).replace(/\s+/g, ' ').trim().toLocaleLowerCase();
    return Boolean(handle && text === `@${handle}`);
  }

  function clearXPrefilledMention(article, editor) {
    if (!isXPrefilledMentionOnly(article, editor)) return !replyEditorText(editor);
    return clearReplyEditor(editor);
  }

  function currentReplyEditor(article, preferredEditor = null) {
    if (preferredEditor?.isConnected && editorVisible(preferredEditor)
      && replyComposerBelongsTo(article, preferredEditor)) return preferredEditor;
    return findReplyComposerForArticle(article);
  }

  function moveReplyCaretToEnd(editable) {
    if (!editable) return false;
    try {
      editable.focus();
      if (editable instanceof HTMLTextAreaElement || editable instanceof HTMLInputElement) {
        const end = String(editable.value || '').length;
        editable.setSelectionRange(end, end);
        return true;
      }
      const selection = window.getSelection();
      if (!selection) return false;
      const range = document.createRange();
      range.selectNodeContents(editable);
      range.collapse(false);
      selection.removeAllRanges();
      selection.addRange(range);
      return true;
    } catch (_) { return false; }
  }

  async function insertReplyTextReliably(article, text, preferredEditor = null, { preserveNonEmpty = false } = {}) {
    const value = String(text || '').trim();
    if (!value) return null;
    let editor = currentReplyEditor(article, preferredEditor);
    for (let attempt = 0; attempt < 3; attempt += 1) {
      editor = currentReplyEditor(article, editor);
      if (!editor) {
        await wait(160 + attempt * 120);
        continue;
      }
      if (replyEditorMatches(editor, value)) {
        moveReplyCaretToEnd(editor);
        return editor;
      }
      if (preserveNonEmpty && replyEditorText(editor)) {
        if (!isXPrefilledMentionOnly(article, editor) || !clearXPrefilledMention(article, editor)) return null;
      }
      const beforeInsertText = replyEditorText(editor);
      if (await insertTextIntoReply(editor, value)) {
        await wait(160 + attempt * 120);
        const current = currentReplyEditor(article, editor);
        if (current && replyEditorMatches(current, value)) {
          moveReplyCaretToEnd(current);
          return current;
        }
        // An insertion that changed the editor but has not yet settled must not be
        // replayed by the next retry; that can briefly show duplicate/partial text.
        if (current && replyEditorText(current) && replyEditorText(current) !== beforeInsertText) return null;
      } else {
        await wait(160 + attempt * 120);
        const current = currentReplyEditor(article, editor);
        if (current && replyEditorMatches(current, value)) {
          moveReplyCaretToEnd(current);
          return current;
        }
        if (current && replyEditorText(current) && replyEditorText(current) !== beforeInsertText) return null;
      }
    }
    return null;
  }

  function selectReplyEditorContents(editable) {
    try {
      const range = document.createRange();
      range.selectNodeContents(editable);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    } catch (_) {}
  }

  // 逐字输入的间隔：正常快速打字约每字 40-90ms，标点后稍停、
  // 空格稍快，并带随机抖动，避免整段一次性粘贴进回复框。
  function typingDelayMs(segment, totalSegments = 0) {
    // 放慢到接近真人打字；长回复只轻微加速且有下限，避免快到像刷屏。
    const scale = totalSegments > 80 ? Math.max(0.55, 80 / totalSegments) : 1;
    if (/[。！？!?…、，,.；;：:]/.test(segment)) return (170 + Math.random() * 150) * scale;
    if (/\s/.test(segment)) return (45 + Math.random() * 55) * scale;
    return (75 + Math.random() * 85) * scale;
  }

  function typingSegments(value) {
    try {
      if (typeof Intl !== 'undefined' && Intl.Segmenter) {
        return Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(value),
          (part) => part.segment);
      }
    } catch (_) {}
    return Array.from(value);
  }

  // 逐字打进回复框。返回 true 表示打完且内容匹配；中途失败且已
  // 改变编辑器时返回 false，调用方不会重放整段造成重复文本。
  async function typeTextIntoReply(editable, value) {
    const segments = typingSegments(value);
    const isFormField = editable instanceof HTMLTextAreaElement || editable instanceof HTMLInputElement;
    editable.focus();
    if (isFormField) {
      const proto = editable instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
      const setValue = (next) => { if (setter) setter.call(editable, next); else editable.value = next; };
      setValue('');
      let typed = '';
      for (const segment of segments) {
        if (!editable.isConnected) return false;
        typed += segment;
        setValue(typed);
        editable.dispatchEvent(new InputEvent('input', {
          bubbles: true, inputType: 'insertText', data: segment,
        }));
        await new Promise((resolve) => setTimeout(resolve, typingDelayMs(segment, segments.length)));
      }
      editable.dispatchEvent(new Event('change', { bubbles: true }));
      return replyEditorMatches(editable, value);
    }
    // X 的 DraftJS 编辑器逐字 insertText 会把已输入前缀重复插入
    // （如「牛肉牛看牛肉牛起…」），改为每步全选后写入累计文本，
    // 视觉上仍是逐字出现，但每一步都自校正、不会膨胀重复。
    // 首次打开的回复框常带 @提及实体，直接覆盖会触发前缀重复；
    // 先清空并等编辑器稳定，再开始逐字写入。
    clearReplyEditor(editable);
    await new Promise((resolve) => setTimeout(resolve, 140));
    const writeCumulative = (text) => {
      editable.focus();
      selectReplyEditorContents(editable);
      return document.execCommand('insertText', false, text);
    };
    let typedAny = false;
    let typed = '';
    for (const segment of segments) {
      if (!editable.isConnected) return false;
      // 用户点走/切走焦点就立刻停，不再抢回焦点继续键入。
      if (typedAny && document.activeElement !== editable) return false;
      typed += segment;
      let ok = writeCumulative(typed);
      if (!ok && !typedAny) return null; // 编辑器拒绝输入，走粘贴兜底
      if (!ok) return false;
      typedAny = true;
      // 每步校验：出现前缀重复就立刻全选重写本步累计文本修复。
      if (normalizeReplyContent(replyEditorText(editable)) !== normalizeReplyContent(typed)) {
        await new Promise((resolve) => setTimeout(resolve, 60));
        ok = writeCumulative(typed);
        if (!ok) return false;
      }
      if (replyEditorText(editable).length > value.length + 8) return false;
      await new Promise((resolve) => setTimeout(resolve, typingDelayMs(segment, segments.length)));
    }
    if (!replyEditorMatches(editable, value)) {
      // 收尾再修复一次全量文本，避免首次填入残留重复前缀。
      writeCumulative(value);
      await new Promise((resolve) => setTimeout(resolve, 80));
    }
    return replyEditorMatches(editable, value);
  }

  async function insertTextIntoReply(editable, text) {
    if (!editable || !String(text || '').trim()) return false;
    const value = String(text).trim();
    const initialText = replyEditorText(editable);
    editable.focus();
    const dispatchInput = () => editable.dispatchEvent(new InputEvent('input', {
      bubbles: true,
      inputType: 'insertText',
      data: value,
    }));
    const runAndObserveInput = (operation) => {
      let inputObserved = false;
      const onInput = () => { inputObserved = true; };
      editable.addEventListener('input', onInput, true);
      try { operation(); } catch (_) {}
      finally { editable.removeEventListener('input', onInput, true); }
      return inputObserved;
    };

    // 优先逐字打入，像正常快速打字；只有编辑器完全拒绝逐字输入
    // （一个字都没进去）时才退回整段粘贴兜底。
    const typed = await typeTextIntoReply(editable, value);
    if (typed) return true;
    if (typed === false || replyEditorText(editable) !== initialText) return false;

    selectReplyEditorContents(editable);
    const pasteEmittedInput = runAndObserveInput(() => {
      const transfer = new DataTransfer();
      transfer.setData('text/plain', value);
      transfer.setData('text/html', value);
      editable.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: transfer }));
    });
    if (replyEditorMatches(editable, value)) {
      if (!pasteEmittedInput) dispatchInput();
      return true;
    }
    if (replyEditorText(editable) !== initialText) return false;

    // Last-resort DOM update for X composer variants that reject execCommand.
    try {
      editable.textContent = value;
      dispatchInput();
      editable.dispatchEvent(new Event('change', { bubbles: true }));
    } catch (_) { return false; }
    return replyEditorMatches(editable, value);
  }

  function clearReplyEditor(editable) {
    if (!editable) return false;
    editable.focus();
    try {
      if (editable instanceof HTMLTextAreaElement || editable instanceof HTMLInputElement) {
        const proto = editable instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
        if (setter) setter.call(editable, ''); else editable.value = '';
      } else {
        selectReplyEditorContents(editable);
        document.execCommand('delete', false);
        if (replyEditorText(editable)) editable.textContent = '';
      }
      editable.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'deleteContentBackward', data: null }));
      editable.dispatchEvent(new Event('change', { bubbles: true }));
    } catch (_) { return false; }
    return !replyEditorText(editable);
  }

  let replyFillInProgress = false;
  async function fillReply(article, text, preferredEditor = null) {
    // 同一时间只允许一次填入，防止连点/多入口并发逐字输入叠加成一直输入。
    if (replyFillInProgress) throw new Error('正在填入上一条回复，请等输入完成');
    replyFillInProgress = true;
    try {
      return await fillReplyOnce(article, text, preferredEditor);
    } finally {
      replyFillInProgress = false;
    }
  }

  async function fillReplyOnce(article, text, preferredEditor = null) {
    const targetId = getTweetId(article);
    let editor = preferredEditor?.isConnected && editorVisible(preferredEditor)
      && replyComposerBelongsTo(article, preferredEditor)
      ? preferredEditor
      : findReplyComposerForArticle(article);
    if (!editor) {
      const existing = findOpenReplyComposer();
      if (existing && existing.tweetId !== String(targetId)) {
        throw new Error('检测到其他帖子已打开回复框，为避免回复错帖，请先关闭该回复框再填入');
      }
      if (existing) {
        editor = existing.editor;
      } else {
        const replyButton = replyAction(article);
        if (!replyButton || !isVisible(replyButton)) throw new Error('未找到可见的该帖回复按钮');
        replyButton.click();
        editor = await waitForReplyComposer(article, 10000);
      }
    }
    if (!editor) throw new Error('X 回复框打开超时');
    const cleaned = stripWrappingQuotes(text);
    const insertedEditor = await insertReplyTextReliably(article, cleaned, editor);
    if (!insertedEditor || !replyEditorMatches(insertedEditor, cleaned)) {
      throw new Error('X 回复框未接收候选内容，请手动粘贴后发送');
    }
    insertedEditor.focus();
    return insertedEditor;
  }

  // 候选数量为 1 时，点击「AI 回复」直接生成并填入回复框，不打开选择面板。
  async function runDirectAiReply(article, button) {
    if (!article || !button) return;
    if (button.dataset.xeeGenerating === 'true') return;
    setComposerAiButtonLoading(button, true);
    try {
      const candidates = await generateCandidates(article, selectedTemplate(), 1);
      const candidate = String(candidates?.[0] || '').trim();
      if (!candidate) throw new Error('没有生成可用的候选回复');
      const editor = button.__xeeEditor?.isConnected ? button.__xeeEditor : null;
      // 只填入原文；中文翻译仅作提示展示，绝不进入回复框/发送内容。
      await fillReply(article, candidate, editor);
      showToast('已生成并填入 AI 回复，请检查后发送', 'success');
      if (replyNeedsChineseTranslation(candidate)) {
        try {
          const translated = await translateReplyToChinese(candidate);
          if (translated) showToast(`中文翻译：${translated}`, 'info', 9000);
        } catch (_) { /* 翻译失败不影响已填入的原文 */ }
      }
    } catch (error) {
      showToast(error?.message || '生成失败，请检查 AI 设置或登录状态', 'error');
    } finally {
      if (button?.isConnected) setComposerAiButtonLoading(button, false);
    }
  }

  function renderCandidates(panel, article, candidates, preferredEditor = null) {
    const list = panel.querySelector('.xee-ai-results');
    list.replaceChildren();
    const translationNodes = [];
    candidates.forEach((candidate, index) => {
      const item = document.createElement('article');
      item.className = 'xee-ai-candidate';
      const text = document.createElement('p');
      text.className = 'xee-ai-candidate-text';
      text.textContent = candidate;
      // 中文翻译只展示在候选下方供看懂；填入/发送只用 candidate 原文。
      let translation = null;
      if (replyNeedsChineseTranslation(candidate)) {
        translation = document.createElement('p');
        translation.className = 'xee-ai-candidate-translation';
        translation.textContent = '翻译中…';
        translationNodes[index] = translation;
      }
      const actions = document.createElement('div');
      actions.className = 'xee-ai-candidate-actions';
      const insert = document.createElement('button');
      insert.type = 'button';
      insert.textContent = '填入';
      insert.className = 'xee-button xee-button-primary xee-ai-insert';
      insert.setAttribute('aria-label', `填入候选 ${index + 1}`);
      const fillCandidate = async () => {
        if (insert.disabled) return;
        insert.disabled = true;
        try {
          await fillReply(article, candidate, preferredEditor);
          showToast(`候选 ${index + 1} 已填入回复框，请检查后发送`, 'success');
          closeAiPanel();
        } catch (e) {
          showToast(e.message || '填入失败', 'error');
          insert.disabled = false;
        }
      };
      insert.addEventListener('click', fillCandidate);
      item.title = '点击填入回复框';
      item.addEventListener('click', (event) => {
        if (!event.target.closest('button')) void fillCandidate();
      });
      actions.append(insert);
      if (translation) item.append(text, translation, actions);
      else item.append(text, actions);
      list.appendChild(item);
    });
    if (translationNodes.some(Boolean)) {
      void (async () => {
        try {
          const translations = await translateRepliesToChinese(candidates);
          translations.forEach((translated, index) => {
            const node = translationNodes[index];
            if (!node?.isConnected) return;
            node.textContent = translated || '翻译暂不可用';
          });
        } catch (_) {
          translationNodes.forEach((node) => {
            if (node?.isConnected) node.textContent = '翻译暂不可用';
          });
        } finally {
          if (panel.isConnected) {
            const anchor = panel.__xeeAnchor;
            if (anchor?.isConnected) positionPanel(panel, anchor);
          }
        }
      })();
    }
  }

  function openAiPanel(article, anchor) {
    closeAiPanel();
    anchor.setAttribute('aria-expanded', 'true');
    const panel = document.createElement('section');
    panel.className = 'xee-ai-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'AI 回复候选');
    panel.innerHTML = `
      <header class="xee-ai-panel-header">
        <span class="xee-ai-brand-mark">✦</span><strong>AI 回复</strong>
        <select class="xee-prompt-select" aria-label="提示模板"></select>
        <button type="button" class="xee-ai-icon-button xee-regenerate" aria-label="重新生成" title="重新生成">↻</button>
        <button type="button" class="xee-panel-close" aria-label="关闭">×</button>
      </header>
      <div class="xee-ai-status" aria-live="polite">准备中…</div>
      <div class="xee-ai-results"></div>
    `;
    document.body.appendChild(panel);
    panel.__xeeAnchor = anchor;
    aiPanel = panel;
    const select = panel.querySelector('.xee-prompt-select');
    const templates = Array.isArray(settings.aiPromptTemplates) && settings.aiPromptTemplates.length
      ? settings.aiPromptTemplates : SETTINGS_DEFAULTS.aiPromptTemplates;
    for (const template of templates) {
      const option = document.createElement('option');
      option.value = template.id || template.name || 'custom';
      option.textContent = template.name || `模板 ${select.length + 1}`;
      option.selected = option.value === settings.aiSelectedPromptId;
      select.appendChild(option);
    }
    panel.querySelector('.xee-panel-close').addEventListener('click', closeAiPanel);
    panel.querySelector('.xee-regenerate').addEventListener('click', () => runPanelGeneration(panel, article, anchor));
    select.addEventListener('change', () => {
      const selected = templates.find((t) => (t.id || t.name || 'custom') === select.value);
      if (selected?.id) settings.aiSelectedPromptId = selected.id;
      runPanelGeneration(panel, article, anchor);
    });
    positionPanel(panel, anchor);
    runPanelGeneration(panel, article, anchor);
  }

  async function runPanelGeneration(panel, article, anchor) {
    if (!panel.isConnected) return;
    const status = panel.querySelector('.xee-ai-status');
    const list = panel.querySelector('.xee-ai-results');
    const button = panel.querySelector('.xee-regenerate');
    const templates = Array.isArray(settings.aiPromptTemplates) && settings.aiPromptTemplates.length
      ? settings.aiPromptTemplates : SETTINGS_DEFAULTS.aiPromptTemplates;
    const templateId = panel.querySelector('.xee-prompt-select')?.value || settings.aiSelectedPromptId;
    const template = templates.find((t) => (t.id || t.name || 'custom') === templateId) || templates[0];
    const composerButton = anchor?.matches?.('[data-xee-ai-button]') ? anchor : null;
    if (composerButton) setComposerAiButtonLoading(composerButton, true);
    button.disabled = true;
    button.textContent = '…';
    status.textContent = '生成中…';
    status.dataset.kind = 'loading';
    list.replaceChildren();
    try {
      const candidates = await generateCandidates(article, template);
      if (!panel.isConnected) return;
      if (!candidates?.length) throw new Error('没有生成可用的候选回复');
      renderCandidates(panel, article, candidates, anchor.__xeeEditor || null);
      const detected = detectPostLanguage(article);
      const mode = replyLanguageMode();
      const replyLanguage = mode === 'auto' ? (detected?.name || '自动')
        : ({ en: '英文', zh: '中文', ja: '日语' }[mode] || '自动');
      const targetCount = Math.max(1, Math.min(10, Number(settings.aiReplyCount) || 5));
      status.textContent = candidates.length < targetCount
        ? `${candidates.length} / ${targetCount} 条 · ${replyLanguage}`
        : `${candidates.length} 条 · ${replyLanguage} · 点击填入`;
      status.dataset.kind = 'success';
    } catch (e) {
      if (!panel.isConnected) return;
      status.textContent = e?.message || '生成失败，请检查 AI 设置或登录状态';
      status.dataset.kind = 'error';
    } finally {
      if (composerButton?.isConnected) setComposerAiButtonLoading(composerButton, false);
      if (panel.isConnected) {
        button.disabled = false;
        button.textContent = '↻';
        positionPanel(panel, anchor);
      }
    }
  }

  const AUTO_DRAFT_LOADING_LABEL = '正在AI生成..';
  const MAX_AUTOMATIC_DRAFT_ATTEMPTS = 2;

  function automaticReplyDraftEnabled() {
    return Boolean(settings.autoReplyDraft && !pageAutomation.autoReplyFull);
  }

  function interruptAutomaticReplyDrafts() {
    for (const [tweetId, state] of activeDraftGenerations) {
      if (!state?.automatic || state.status !== 'generating') continue;
      state.status = 'interrupted';
      for (const [editor, previousLabel] of state.loadingLabels || []) {
        restoreDraftLoadingLabel(editor, previousLabel);
      }
      for (const editor of state.activeEditors || []) {
        setComposerAiButtonLoading(composerAiButtonForEditor(editor), false);
      }
      if (activeDraftGenerations.get(tweetId) === state) activeDraftGenerations.delete(tweetId);
    }
  }

  function setComposerAiButtonLoading(button, loading) {
    if (!button) return;
    const active = Boolean(loading);
    button.disabled = active;
    button.classList.toggle('xee-ai-composer-button--loading', active);
    const label = button.querySelector('.xee-ai-button-label');
    if (label) label.textContent = active ? '生成中…' : 'AI 回复';
    const directFill = Math.max(1, Math.min(10, Number(settings.aiReplyCount) || 5)) === 1;
    const title = active
      ? '正在生成 AI 回复，请稍候'
      : directFill ? '生成并直接填入 AI 回复' : '打开 AI 回复候选面板';
    button.title = title;
    button.setAttribute('aria-label', active ? '正在生成 AI 回复' : (directFill ? 'AI 生成并直接填入回复' : 'AI 生成回复候选'));
    if (directFill && !active) {
      button.setAttribute('aria-haspopup', 'false');
      button.setAttribute('aria-expanded', 'false');
    } else {
      button.setAttribute('aria-haspopup', 'dialog');
    }
    if (active) button.dataset.xeeGenerating = 'true';
    else delete button.dataset.xeeGenerating;
  }

  function refreshComposerAiButtonModes() {
    const directFill = Math.max(1, Math.min(10, Number(settings.aiReplyCount) || 5)) === 1;
    const label = directFill ? '生成并直接填入 AI 回复' : 'AI 生成回复候选';
    for (const button of document.querySelectorAll('[data-xee-ai-button]')) {
      if (button.dataset.xeeGenerating === 'true') continue;
      if (button.classList.contains('xee-ai-composer-button')) {
        setComposerAiButtonLoading(button, false);
        continue;
      }
      button.title = label;
      button.setAttribute('aria-label', directFill ? 'AI 生成并直接填入回复' : 'AI 生成回复候选');
      button.setAttribute('aria-haspopup', directFill ? 'false' : 'dialog');
      const actionLabel = button.querySelector('[data-xee-action-label]');
      if (actionLabel) actionLabel.textContent = directFill ? 'AI 填入' : 'AI 回复';
    }
  }

  function composerAiButtonForEditor(editor) {
    return findReplyComposerRoot(editor)?.querySelector('[data-xee-ai-button]') || null;
  }

  function setDraftLoadingLabel(editor) {
    if (!editor?.isConnected) return null;
    const previous = editor.getAttribute('aria-label');
    editor.setAttribute('aria-label', AUTO_DRAFT_LOADING_LABEL);
    return previous;
  }

  function restoreDraftLoadingLabel(editor, previous) {
    if (!editor || editor.getAttribute('aria-label') !== AUTO_DRAFT_LOADING_LABEL) return;
    if (previous === null) editor.removeAttribute('aria-label');
    else editor.setAttribute('aria-label', previous);
  }

  async function generateComposerDraft(article, editor, {
    automatic = false,
    countForAutomation = false,
    retryAttempt = 0,
  } = {}) {
    const tweetId = getTweetId(article);
    if (!tweetId || !editor?.isConnected || !editorVisible(editor) || isOwnPost(article)) return false;
    if (automatic && !automaticReplyDraftEnabled()) return false;
    if (automatic && !isAutomaticReplyLanguageAllowed(article)) {
      composerDraftStates.set(editor, { tweetId, status: 'skipped' });
      bridgeSend('XEE_LOG', { line: `自动回复草稿跳过帖子 ${tweetId}：帖子语言不在已勾选的回复语言范围内` });
      return false;
    }
    if (automatic && shouldSkipBlockedAutomation(article, '自动回复草稿')) {
      composerDraftStates.set(editor, { tweetId, status: 'skipped' });
      return false;
    }
    if (automatic && doneCache.get(`${tweetId}:draft`)) return true;

    const inFlight = activeDraftGenerations.get(tweetId);
    if (inFlight?.status === 'generating') {
      inFlight.activeEditors?.add(editor);
      if (inFlight.loadingLabels && !inFlight.loadingLabels.has(editor)) {
        inFlight.loadingLabels.set(editor, setDraftLoadingLabel(editor));
      }
      composerDraftStates.set(editor, inFlight);
      setComposerAiButtonLoading(composerAiButtonForEditor(editor), true);
      return false;
    }
    const previousState = composerDraftStates.get(editor);
    if (previousState?.tweetId === tweetId && previousState.status === 'generating') {
      setComposerAiButtonLoading(composerAiButtonForEditor(editor), true);
      return false;
    }
    if (previousState?.tweetId === tweetId && ['done', 'skipped'].includes(previousState.status)) {
      return previousState.status === 'done';
    }
    if (previousState?.tweetId === tweetId && previousState.status === 'failed'
      && previousState.attempt >= MAX_AUTOMATIC_DRAFT_ATTEMPTS && automatic) return false;

    const currentEditor = currentReplyEditor(article, editor);
    if (!currentEditor) return false;
    if (replyEditorText(currentEditor)
      && (!isXPrefilledMentionOnly(article, currentEditor) || !clearXPrefilledMention(article, currentEditor))) {
      composerDraftStates.set(currentEditor, { tweetId, status: 'skipped' });
      return false;
    }

    const state = {
      tweetId,
      status: 'generating',
      automatic: Boolean(automatic),
      countForAutomation: Boolean(countForAutomation),
      attempt: Math.max(Number(retryAttempt) || 0, previousState?.tweetId === tweetId ? Number(previousState.attempt) || 0 : 0) + 1,
      activeEditors: new Set(),
      loadingLabels: new Map(),
    };
    const activeEditors = state.activeEditors;
    const loadingLabels = state.loadingLabels;
    let latestEditor = currentEditor;
    const markGenerating = (target) => {
      if (!target?.isConnected) return false;
      const otherState = composerDraftStates.get(target);
      if (otherState?.status === 'generating' && otherState !== state) return false;
      composerDraftStates.set(target, state);
      activeEditors.add(target);
      if (!loadingLabels.has(target)) loadingLabels.set(target, setDraftLoadingLabel(target));
      setComposerAiButtonLoading(composerAiButtonForEditor(target), true);
      return true;
    };
    if (!markGenerating(currentEditor)) return false;
    activeDraftGenerations.set(tweetId, state);

    try {
      // Comment-reply dialogs often contain only the target comment (no
      // replies below it), so collectRelevantComments returns nothing. Fall
      // back to generating directly from the target comment/post text.
      const comments = await waitForRelevantComments(article, tweetId, 8000);
      if (activeDraftGenerations.get(tweetId) !== state
        || (automatic && !automaticReplyDraftEnabled())) {
        state.status = 'interrupted';
        return false;
      }
      if (automatic && shouldSkipBlockedAutomation(article, '自动回复草稿')) {
        state.status = 'interrupted';
        return false;
      }
      if (activeDraftGenerations.get(tweetId) !== state
        || (automatic && !automaticReplyDraftEnabled())) {
        state.status = 'interrupted';
        return false;
      }
      const liveEditorBeforeAi = currentReplyEditor(article, latestEditor);
      if (!liveEditorBeforeAi || (replyEditorText(liveEditorBeforeAi)
        && !isXPrefilledMentionOnly(article, liveEditorBeforeAi))) {
        state.status = 'interrupted';
        return false;
      }
      if (!clearXPrefilledMention(article, liveEditorBeforeAi)) {
        state.status = 'interrupted';
        return false;
      }
      if (liveEditorBeforeAi !== latestEditor) {
        if (!markGenerating(liveEditorBeforeAi)) {
          state.status = 'interrupted';
          return false;
        }
        latestEditor = liveEditorBeforeAi;
      }
      const context = fullReplyPromptContext(article, comments, { requireComments: false });
      const candidates = await generateCandidates(article, selectedTemplate(), Math.max(1, Math.min(3, Number(settings.aiReplyCount) || 1)), { postTextOverride: context });
      const candidate = String(candidates?.[0] || '').trim();
      if (!candidate) throw new Error('AI 没有返回可用的回复草稿');
      if (automatic && replyNeedsChineseTranslation(candidate)) {
        try {
          const translated = await translateReplyToChinese(candidate);
          if (translated) showAutomaticReplyTranslation(translated);
        } catch (translationError) {
          setAutomationStatusNotice('reply', `自动回复中文翻译暂不可用：${translationError.message || String(translationError)}`, 12000);
        }
      }
      if (automatic && shouldSkipBlockedAutomation(article, '自动回复草稿')) {
        state.status = 'interrupted';
        return false;
      }
      if (activeDraftGenerations.get(tweetId) !== state
        || (automatic && !automaticReplyDraftEnabled())) {
        state.status = 'interrupted';
        return false;
      }

      const liveEditor = currentReplyEditor(article, latestEditor);
      if (!liveEditor || (replyEditorText(liveEditor) && !isXPrefilledMentionOnly(article, liveEditor))
        || !clearXPrefilledMention(article, liveEditor)) {
        state.status = 'interrupted';
        return false;
      }
      if (liveEditor !== latestEditor) {
        if (!markGenerating(liveEditor)) {
          state.status = 'interrupted';
          return false;
        }
        latestEditor = liveEditor;
      }
      if (automatic && shouldSkipBlockedAutomation(article, '自动回复草稿')) {
        state.status = 'interrupted';
        return false;
      }
      const insertedEditor = await insertReplyTextReliably(article, candidate, liveEditor, { preserveNonEmpty: true });
      if (!insertedEditor || !replyEditorMatches(insertedEditor, candidate)) {
        throw new Error('回复框没有接收 AI 草稿，请手动使用 AI 按钮重试');
      }
      if (automatic && !automaticReplyDraftEnabled()) {
        if (replyEditorMatches(insertedEditor, candidate)) clearReplyEditor(insertedEditor);
        state.status = 'interrupted';
        return false;
      }
      if (insertedEditor !== latestEditor) {
        if (!markGenerating(insertedEditor)) {
          state.status = 'interrupted';
          return false;
        }
        latestEditor = insertedEditor;
      }
      if (automatic && countForAutomation) {
        const composerRoot = findReplyComposerRoot(insertedEditor);
        const track = {
          tweetId: String(tweetId),
          editor: insertedEditor,
          pending: false,
          counted: false,
        };
        autoDraftReplyTracks.set(insertedEditor, track);
        if (composerRoot) autoDraftReplyTracks.set(composerRoot, track);
      }
      for (const [target, previous] of loadingLabels) restoreDraftLoadingLabel(target, previous);
      state.status = 'done';
      if (automatic || countForAutomation) cacheDone(`${tweetId}:draft`, true);
      if (automatic || countForAutomation) {
        await bumpDaily('draft', tweetId).catch((error) => {
          bridgeSend('XEE_LOG', { line: `回复草稿已填入，但每日统计更新失败：${error.message || String(error)}` });
        });
      }
      if (countForAutomation) await recordAutomatedAction();
      bridgeSend('XEE_LOG', { line: `已为帖子 ${tweetId} 写入一条 AI 回复草稿（未自动发送）` });
      return true;
    } catch (error) {
      if (automatic && (activeDraftGenerations.get(tweetId) !== state || !automaticReplyDraftEnabled())) {
        state.status = 'interrupted';
        return false;
      }
      state.status = 'failed';
      if (automatic && state.attempt < MAX_AUTOMATIC_DRAFT_ATTEMPTS) {
        const retryDelay = 1200 * state.attempt;
        const retryEditor = currentReplyEditor(article, latestEditor) || latestEditor;
        setTimeout(() => {
          if (state.status !== 'failed' || !retryEditor?.isConnected
            || !automaticReplyDraftEnabled()) return;
          const retryTarget = currentReplyEditor(article, retryEditor);
          if (!retryTarget) return;
          const retryState = composerDraftStates.get(retryTarget);
          if (retryState?.status === 'generating' || retryState?.status === 'done') return;
          composerDraftStates.set(retryTarget, state);
          generateComposerDraft(article, retryTarget, { automatic, countForAutomation, retryAttempt: state.attempt })
            .catch((retryError) => bridgeSend('XEE_LOG', { line: retryError.message || '自动重试 AI 回复草稿失败' }));
        }, retryDelay);
      }
      if (automatic) {
        const suffix = state.attempt < MAX_AUTOMATIC_DRAFT_ATTEMPTS ? '，正在重试' : '，请重新打开回复框后重试';
        showToast(`${error.message || 'AI 回复草稿生成失败'}${suffix}`, 'error');
      }
      throw error;
    } finally {
      for (const [target, previous] of loadingLabels) restoreDraftLoadingLabel(target, previous);
      for (const target of activeEditors) {
        if (composerDraftStates.get(target) === state) {
          setComposerAiButtonLoading(composerAiButtonForEditor(target), false);
        }
      }
      if (activeDraftGenerations.get(tweetId) === state) activeDraftGenerations.delete(tweetId);
    }
  }

  function handleReplyComposerOpened(article, editor) {
    if (!editor?.isConnected) return;
    rememberOwnHandleFromEditor(editor);
    if (!article?.isConnected || isOwnPost(article)) return;
    if (activeFullAutoReplyId && getTweetId(article) === activeFullAutoReplyId) return;
    if (automaticReplyDraftEnabled()) {
      const targetId = getTweetId(article) || 'unknown';
      generateComposerDraft(article, editor, { automatic: true, countForAutomation: true })
        .catch((error) => bridgeSend('XEE_LOG', { line: `帖子 ${targetId} 自动生成回复草稿失败：${error.message || String(error)}` }));
    }
  }

  function findReplyArticleForEditor(editor) {
    const dialog = editor.closest('[role="dialog"]');
    const recentTarget = lastReplyTargetArticle?.isConnected
      && lastReplyTargetId
      && Date.now() - lastReplyClickAt < 30000;
    if (dialog && recentTarget) {
      const dialogArticles = Array.from(dialog.querySelectorAll('article[data-testid="tweet"], article'));
      const dialogTarget = dialogArticles
        .find((candidate) => String(getTweetId(candidate)) === String(lastReplyTargetId));
      if (dialogTarget) return dialogTarget;
      // Reply dialogs can omit the clicked reply from their DOM and retain only
      // the composer. The trusted reply-button click still identifies the exact
      // post or comment being answered.
      const hasComposerForm = Array.from(dialog.querySelectorAll('form')).some((form) => form.contains(editor));
      if (hasComposerForm) return lastReplyTargetArticle;
      // If the modal renders a single article (the comment/post being replied
      // to) even without matching the last click id, use it as the target.
      if (dialogArticles.length === 1 && getTweetId(dialogArticles[0])) return dialogArticles[0];
    }

    const directArticle = editor.closest('article[data-testid="tweet"], article');
    if (directArticle && getTweetId(directArticle)) return directArticle;
    const byBelonging = topLevelArticles().find((candidate) => replyComposerBelongsTo(candidate, editor));
    if (byBelonging) return byBelonging;
    // A comment-reply dialog can contain only the target comment which may be
    // nested/not "top level"; fall back to any article inside the dialog.
    if (dialog) {
      const dialogArticles = Array.from(dialog.querySelectorAll('article[data-testid="tweet"], article'))
        .filter((candidate) => getTweetId(candidate));
      if (dialogArticles.length) return dialogArticles[dialogArticles.length - 1];
      if (recentTarget) return lastReplyTargetArticle;
    }
    return null;
  }

  function noteManualAutoDraftReplySubmit(editor, article) {
    if (!editor?.isConnected) return;
    const composerRoot = findReplyComposerRoot(editor);
    const track = autoDraftReplyTracks.get(editor)
      || (composerRoot ? autoDraftReplyTracks.get(composerRoot) : null);
    const tweetId = String(track?.tweetId || '');
    if (!tweetId || !track || track.pending || track.counted || activeFullAutoReplyId === tweetId) return;
    if (article?.isConnected && String(getTweetId(article)) !== tweetId) return;
    if (!article?.isConnected && track.editor !== editor) return;
    const replyText = replyEditorText(editor);
    if (!replyText) return;

    const submittedAt = Date.now();
    const previousReplyIds = findPublishedOwnReplyIds(tweetId, replyText);
    track.pending = true;
    void waitForAutoReplySent(tweetId, replyText, previousReplyIds, submittedAt).then(async (sent) => {
      if (!sent) {
        track.pending = false;
        return;
      }
      const result = await bumpDaily('reply', tweetId);
      if (!result?.ok) throw new Error(result?.error || '每日回复统计更新失败');
      rememberSentReply(replyText);
      track.pending = false;
      track.counted = true;
      bridgeSend('XEE_LOG', { line: `已确认手动发送自动生成的回复草稿；今日回复计数 +1（帖子 ${tweetId}）` });
    }).catch((error) => {
      track.pending = false;
      bridgeSend('XEE_LOG', { line: `手动回复已提交，但未能更新今日回复计数：${error.message || String(error)}` });
    });
  }

  function captureManualAutoDraftReplyClick(event) {
    if (event.isTrusted === false) return;
    const clickedButton = event.target.closest?.('button, [role="button"]');
    if (!clickedButton) return;
    for (const editor of document.querySelectorAll(REPLY_EDITOR_SELECTOR)) {
      if (!editorVisible(editor)) continue;
      const composerRoot = findReplyComposerRoot(editor);
      const submitButton = composerRoot && findComposerSubmitButton(composerRoot, editor);
      if (!submitButton || (submitButton !== clickedButton && !submitButton.contains(clickedButton))) continue;
      noteManualAutoDraftReplySubmit(editor, findReplyArticleForEditor(editor));
      return;
    }
  }

  function captureManualAutoDraftReplyFormSubmit(event) {
    if (event.isTrusted === false) return;
    const form = event.target;
    if (!form?.matches?.('form')) return;
    for (const editor of form.querySelectorAll(REPLY_EDITOR_SELECTOR)) {
      if (!editorVisible(editor)) continue;
      const composerRoot = findReplyComposerRoot(editor);
      const submitButton = composerRoot && findComposerSubmitButton(composerRoot, editor);
      if (!submitButton || !form.contains(submitButton)) continue;
      noteManualAutoDraftReplySubmit(editor, findReplyArticleForEditor(editor));
      return;
    }
  }

  function captureManualAutoDraftReplyShortcut(event) {
    if (event.isTrusted === false || event.key !== 'Enter' || !(event.ctrlKey || event.metaKey)) return;
    const editor = event.target.closest?.(REPLY_EDITOR_SELECTOR);
    if (!editor || !editorVisible(editor)) return;
    noteManualAutoDraftReplySubmit(editor, findReplyArticleForEditor(editor));
  }

  document.addEventListener('click', captureManualAutoDraftReplyClick, true);
  document.addEventListener('submit', captureManualAutoDraftReplyFormSubmit, true);
  document.addEventListener('keydown', captureManualAutoDraftReplyShortcut, true);

  document.addEventListener('click', (event) => {
    const button = event.target.closest?.('[data-xee-ai-button]');
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation?.();
    const article = button.__xeeArticle?.isConnected
      ? button.__xeeArticle
      : button.closest('article[data-testid="tweet"], article')
        || topLevelArticles().find((candidate) => getTweetId(candidate) === button.dataset.xeeTweetId);
    if (article && isOwnPost(article)) {
      button.remove();
      showToast('已跳过自己的帖子，不生成回复', 'info');
      return;
    }
    if (!article) return;
    if (Math.max(1, Math.min(10, Number(settings.aiReplyCount) || 5)) === 1) {
      void runDirectAiReply(article, button);
      return;
    }
    openAiPanel(article, button);
  }, true);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeAiPanel();
  });
  window.addEventListener('resize', () => {
    if (aiPanel?.__xeeAnchor?.isConnected) positionPanel(aiPanel, aiPanel.__xeeAnchor);
  });

  // --- AHK-inspired opt-in automation ------------------------------------
  function randomBetween(min, max) {
    let a = Math.max(0, Number(min) || 0);
    let b = Math.max(0, Number(max) || 0);
    if (a > b) [a, b] = [b, a];
    return Math.floor(a + Math.random() * (b - a + 1));
  }

  function configuredTimeMs(value, fallback) {
    const parsed = Number(value);
    return Math.max(10, Number.isFinite(parsed) ? parsed : fallback);
  }

  function randomDelayBetween(min, max) {
    return jitterDelay(randomBetween(min, max));
  }

  async function recordAutomatedAction({ deferPause = false, flow = null, skipPause = false } = {}) {
    if (settings.humanizeAutomation === false) {
      actionsSinceHumanPause = 0;
      nextHumanPauseAfter = 0;
      nextHumanIdleAt = 0;
      return;
    }
    let minActions = Math.max(1, Number(settings.humanActionEveryMin) || 3);
    let maxActions = Math.max(1, Number(settings.humanActionEveryMax) || 6);
    if (minActions > maxActions) [minActions, maxActions] = [maxActions, minActions];
    if (!nextHumanPauseAfter) nextHumanPauseAfter = randomBetween(minActions, maxActions);
    actionsSinceHumanPause += 1;
    if (actionsSinceHumanPause < nextHumanPauseAfter) return;

    const completedActions = actionsSinceHumanPause;
    actionsSinceHumanPause = 0;
    nextHumanPauseAfter = randomBetween(minActions, maxActions);
    const configuredMinPause = Number(settings.humanPauseMinMs);
    const configuredMaxPause = Number(settings.humanPauseMaxMs);
    const minPause = Number.isFinite(configuredMinPause) ? Math.max(10, configuredMinPause) : 8000;
    const maxPause = Number.isFinite(configuredMaxPause) ? Math.max(10, configuredMaxPause) : 18000;
    const pauseMs = randomBetween(minPause, maxPause);
    const minIdle = configuredTimeMs(settings.humanIdleMinMs, 300000);
    const maxIdle = configuredTimeMs(settings.humanIdleMaxMs, 600000);
    nextHumanIdleAt = Date.now() + randomDelayBetween(minIdle, maxIdle);
    if (skipPause) {
      bridgeSend('XEE_LOG', { line: `关注间隔短于真人暂停设置，已跳过本次额外 ${Math.round(pauseMs / 1000)} 秒暂停` });
      return;
    }
    if (pauseMs > 0 && deferPause && flow) {
      flow.postReturnPauseMs = Math.max(Number(flow.postReturnPauseMs) || 0, pauseMs);
      saveFullReplyFlow(flow);
      bridgeSend('XEE_LOG', { line: `随机真人节奏：完成 ${completedActions} 次操作后，将在返回主页后暂停 ${Math.round(pauseMs / 1000)} 秒` });
      return;
    }
    if (pauseMs > AUTOMATION_LONG_PAUSE_MS) {
      deferAutomationPause(pauseMs,
        `随机真人节奏：完成 ${completedActions} 次操作后暂停 ${Math.round(pauseMs / 1000)} 秒`);
      return;
    }
    if (pauseMs > 0) {
      automationHeartbeatCurrent();
      await wait(pauseMs);
    }
    bridgeSend('XEE_LOG', { line: `随机真人节奏：完成 ${completedActions} 次操作后暂停 ${Math.round(pauseMs / 1000)} 秒` });
  }

  async function maybeHumanIdleBreak() {
    if (settings.humanizeAutomation === false) {
      nextHumanIdleAt = 0;
      return false;
    }
    const minIdle = configuredTimeMs(settings.humanIdleMinMs, 300000);
    const maxIdle = configuredTimeMs(settings.humanIdleMaxMs, 600000);
    if (!nextHumanIdleAt) nextHumanIdleAt = Date.now() + randomDelayBetween(minIdle, maxIdle);
    if (Date.now() < nextHumanIdleAt) return false;

    nextHumanIdleAt = Date.now() + randomDelayBetween(minIdle, maxIdle);
    const configuredMinPause = Number(settings.humanPauseMinMs);
    const configuredMaxPause = Number(settings.humanPauseMaxMs);
    const minPause = Number.isFinite(configuredMinPause) ? Math.max(10, configuredMinPause) : 8000;
    const maxPause = Number.isFinite(configuredMaxPause) ? Math.max(10, configuredMaxPause) : 18000;
    const pauseMs = randomBetween(minPause, maxPause);
    const distance = randomBetween(250, 700);
    if (!location.pathname.match(/\/status\/\d+/)) {
      window.scrollBy({ top: distance, behavior: 'smooth' });
    }
    if (pauseMs > AUTOMATION_LONG_PAUSE_MS) {
      deferAutomationPause(pauseMs,
        `随机真人浏览：空闲间隔到达，滚动 ${distance}px 并暂停 ${Math.round(pauseMs / 1000)} 秒`);
      return true;
    }
    if (pauseMs > 0) {
      automationHeartbeatCurrent();
      await wait(pauseMs);
    }
    bridgeSend('XEE_LOG', { line: `随机真人浏览：空闲间隔到达，滚动 ${distance}px 并暂停 ${Math.round(pauseMs / 1000)} 秒` });
    return true;
  }

  function isVisible(element) {
    if (!element?.isConnected || !element.getClientRects?.().length) return false;
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0
      && rect.bottom > 0 && rect.top < window.innerHeight
      && rect.right > 0 && rect.left < window.innerWidth;
  }

  // 元素已渲染到 DOM 且有尺寸（可能在视口外，可随后滚动到可视区域）。
  function isRendered(element) {
    if (!element?.isConnected || !element.getClientRects?.().length) return false;
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function authorHandle(article) {
    const links = ownNodes(article, '[data-testid="User-Name"] a[href], a[href*="/status/"]');
    for (const link of links) {
      const href = link.getAttribute('href') || '';
      const statusHandle = href.match(/^\/?([^/?#]+)\/status\//)?.[1];
      if (statusHandle) return statusHandle.toLowerCase();
      if (link.closest('[data-testid="User-Name"]')) {
        const profileHandle = href.match(/^\/?([^/?#]+)\/?$/)?.[1];
        if (profileHandle && !['home', 'explore', 'search', 'i', 'settings'].includes(profileHandle.toLowerCase())) return profileHandle.toLowerCase();
      }
    }
    return '';
  }

  let detectedCurrentUserHandle = '';
  let detectedCurrentUserHandleAt = 0;

  const X_PROFILE_HOSTS = new Set(['x.com', 'www.x.com', 'pro.x.com', 'twitter.com', 'www.twitter.com']);
  const RESERVED_PROFILE_HANDLES = new Set([
    'home', 'explore', 'search', 'i', 'settings', 'notifications', 'messages', 'compose',
    'bookmarks', 'lists', 'communities', 'premium', 'verified', 'download', 'about', 'login',
    'logout', 'signup', 'tos', 'privacy', 'intent', 'share', 'hashtag', 'grok', 'jobs', 'account',
  ]);

  function handleFromProfileHref(href) {
    const raw = String(href || '').trim();
    if (!raw || raw.startsWith('#') || raw.toLowerCase().startsWith('javascript:')) return '';
    try {
      const url = new URL(raw, location.origin);
      if (url.protocol !== 'https:' && url.protocol !== 'http:') return '';
      // Bio links (t.co, external sites) are not profile handles; only an
      // X-hosted profile path (optional /status/<id> suffix) qualifies.
      if (!X_PROFILE_HOSTS.has(url.hostname.toLowerCase())) return '';
      const match = url.pathname.match(/^\/([A-Za-z0-9_]{1,15})(?:\/status\/\d+)?\/?$/);
      if (!match) return '';
      const handle = match[1].toLowerCase();
      return RESERVED_PROFILE_HANDLES.has(handle) ? '' : handle;
    } catch (_) { return ''; }
  }

  function currentUserHandle() {
    const cacheMs = detectedCurrentUserHandle ? 60000 : 2000;
    if (Date.now() - detectedCurrentUserHandleAt < cacheMs) return detectedCurrentUserHandle;
    detectedCurrentUserHandleAt = Date.now();
    let found = '';
    for (const selector of [
      'a[data-testid="AppTabBar_Profile_Link"][href]',
      'a[data-testid="SideNav_AccountSwitcher_Button"][href]',
      'nav a[aria-label="个人资料"][href]',
      'nav a[aria-label="Profile"][href]',
      'a[data-testid="AppTabBar_Profile_Link"]',
    ]) {
      found = handleFromProfileHref(document.querySelector(selector)?.getAttribute('href') || '');
      if (found) break;
    }
    if (!found) {
      const switcher = document.querySelector('[data-testid="SideNav_AccountSwitcher_Button"], [aria-label*="账号菜单"], [aria-label*="Account menu"]');
      const accountText = `${switcher?.getAttribute('aria-label') || ''} ${switcher?.textContent || ''}`;
      found = accountText.match(/@([A-Za-z0-9_]{1,15})/)?.[1]?.toLowerCase() || '';
    }
    if (found) detectedCurrentUserHandle = found;
    return detectedCurrentUserHandle;
  }

  function rememberOwnHandleFromEditor(editor) {
    if (!editor?.closest) return;
    const root = findReplyComposerRoot(editor);
    const scope = root?.closest?.('[role="dialog"]') || root;
    if (!scope?.querySelectorAll) return;
    // Avatars inside tweet articles belong to the post/comments being replied
    // to, not to the logged-in account. Prefer an avatar that sits directly in
    // the composer, then fall back to any non-article avatar in the dialog.
    const form = editor.closest('form') || root;
    const composer = editor.closest('[data-composer]') || form;
    const candidates = Array.from(scope.querySelectorAll('[data-testid^="UserAvatar-Container-"]'))
      .filter((avatar) => !avatar.closest('article, [data-testid="Tweet-User-Avatar"]'));
    const score = (avatar) => {
      let value = 0;
      if (composer?.contains(avatar)) value += 4;
      if (form?.contains(avatar)) value += 2;
      if (avatar.closest('[data-testid*="composer" i], [data-testid="tweetTextarea_0"]')) value += 2;
      return value;
    };
    const ordered = candidates.slice().sort((a, b) => score(b) - score(a));
    for (const avatar of ordered) {
      const match = String(avatar.getAttribute('data-testid') || '').match(/^UserAvatar-Container-([A-Za-z0-9_]{1,15})$/i);
      if (!match) continue;
      const handle = match[1].toLowerCase();
      if (handle === 'unknown') continue;
      // Only overwrite an existing detection when this candidate comes from
      // the composer itself; a weak dialog avatar must not clobber the
      // sidebar-derived account handle.
      if (detectedCurrentUserHandle && detectedCurrentUserHandle !== handle && score(avatar) <= 0) continue;
      detectedCurrentUserHandle = handle;
      detectedCurrentUserHandleAt = Date.now();
      return;
    }
  }

  function ownHandleSet() {
    const own = new Set(String(settings.ownHandles || '').normalize('NFKC').split(/[\s,;]+/u)
      .map((value) => value.replace(/^@/, '').toLowerCase()).filter(Boolean));
    const current = currentUserHandle();
    if (current) own.add(current);
    return own;
  }

  function isOwnPost(article) {
    const handle = authorHandle(article);
    return Boolean(handle && ownHandleSet().has(handle));
  }

  function configuredBlockedUsers() {
    const values = String(settings.blockedUserIds || '').normalize('NFKC').split(/[,;\n]+/u)
      .map((value) => value.trim().replace(/^@/, '').toLowerCase());
    return {
      ids: new Set(values.filter((value) => /^\d{1,30}$/.test(value))),
      handles: new Set(values.filter((value) => /^[a-z0-9_]{1,15}$/.test(value))),
    };
  }

  function blockedUserStatus(article) {
    const rawBlockedUsers = String(settings.blockedUserIds || '').normalize('NFKC').trim();
    if (!rawBlockedUsers) return 'clear';
    const blockedUsers = configuredBlockedUsers();
    if (!blockedUsers.ids.size && !blockedUsers.handles.size) return 'invalid-list';
    const handle = String(authorHandle(article) || '').replace(/^@/, '').toLowerCase();
    if (handle && blockedUsers.handles.has(handle)) return 'blocked';
    if (handle && !blockedUsers.ids.size) return 'clear';
    const tweetId = getTweetId(article);
    const data = tweetId ? getTweetDataForArticle(article, tweetId) : null;
    const userId = String(data?.userId || '').normalize('NFKC').trim();
    if (!/^\d{1,30}$/.test(userId)) return 'unknown';
    return blockedUsers.ids.has(userId) ? 'blocked' : 'clear';
  }

  function shouldSkipBlockedAutomation(article, action) {
    const status = blockedUserStatus(article);
    if (status === 'clear') return false;
    const tweetId = getTweetId(article) || 'unknown';
    const key = `${tweetId}:${status}:${action}`;
    if (!blockedAutomationSkipLogged.has(key)) {
      if (blockedAutomationSkipLogged.size >= 500) blockedAutomationSkipLogged.clear();
      blockedAutomationSkipLogged.add(key);
      const reason = status === 'blocked'
        ? '作者用户 ID 命中屏蔽名单'
        : status === 'invalid-list'
          ? '屏蔽名单中没有有效的数字用户 ID；为安全起见已跳过'
          : '尚未获取作者用户 ID，无法验证屏蔽名单';
      bridgeSend('XEE_LOG', { line: `${action}已跳过帖子 ${tweetId}：${reason}` });
    }
    return true;
  }



  async function isDone(tweetId, kind) {
    const key = `${tweetId}:${kind}`;
    if (doneCache.has(key)) return doneCache.get(key);
    const result = await requestBridge('XEE_IS_DONE', { tweetId, kind }, 7000);
    const done = Boolean(result?.done);
    cacheDone(key, done);
    return done;
  }


  async function bumpDaily(kind, itemId) {
    const payload = kind === 'follow' ? { kind, targetId: itemId } : { kind, tweetId: itemId };
    const result = await requestBridge('XEE_BUMP_DAILY', payload, 10000);
    if (result?.daily) dailyStatus = result.daily;
    if (kind !== 'follow') cacheDone(`${itemId}:${kind}`, true);
    return result;
  }

  async function recordConfirmedFollow(handle) {
    const result = await bumpDaily('follow', handle);
    if (!result?.ok) throw new Error(result?.error || '每日关注统计更新失败');
  }

  function likeButtonForArticle(article) {
    return actionButton(article, 'like', 'button[data-testid="like"], button[data-testid="unlike"], [data-engagement-action="like"] button');
  }

  function isArticleLiked(article) {
    const button = likeButtonForArticle(article);
    if (!button) return false;
    const label = `${button.getAttribute('aria-label') || ''} ${button.getAttribute('title') || ''}`.toLowerCase();
    return button.getAttribute('data-testid') === 'unlike'
      || button.getAttribute('aria-pressed') === 'true'
      || /\b(unlike|remove like)\b|取消喜欢|取消喜歡|取消赞|取消讚|已喜欢|已喜歡|已点赞|已點讚/.test(label);
  }

  async function clickLikeIfAvailable(article) {
    const likeButton = likeButtonForArticle(article);
    if (!likeButton || !isVisible(likeButton) || isArticleLiked(article)) return false;
    likeButton.click();
    return true;
  }

  function replyAction(article) {
    return ownNodes(article, 'button[data-testid="reply"], [data-engagement-action="reply"] button')[0] || null;
  }

  async function autoLikeReplyTarget(article, editor) {
    const tweetId = getTweetId(article);
    if (!settings.autoLike || !tweetId || !article?.isConnected || !editor?.isConnected) return false;
    if (shouldSkipBlockedAutomation(article, '自动点赞')) return false;
    const previous = composerLikeStates.get(editor);
    if (previous?.tweetId === tweetId
      && ['pending', 'done', 'already-liked', 'capped', 'unavailable', 'failed'].includes(previous.status)) {
      return previous.status === 'done';
    }
    const state = { tweetId, status: 'pending' };
    composerLikeStates.set(editor, state);
    try {
      if (await isDone(tweetId, 'like') || isArticleLiked(article)) {
        state.status = 'already-liked';
        return false;
      }
      const likeLimit = Math.max(1, Number(settings.dailyLikeLimit) || 100);
      if (Number(dailyStatus.likeCount || 0) >= likeLimit) {
        state.status = 'capped';
        bridgeSend('XEE_LOG', { line: `已到每日自动点赞上限 ${likeLimit}，跳过回复目标 ${tweetId}` });
        return false;
      }
      await wait(randomBetween(
        configuredTimeMs(settings.afterReplyLikeWaitMinMs, 2000),
        configuredTimeMs(settings.afterReplyLikeWaitMaxMs, 5000),
      ));
      if (!settings.autoLike || !article.isConnected || !editor.isConnected) {
        state.status = 'cancelled';
        return false;
      }
      if (shouldSkipBlockedAutomation(article, '自动点赞')) {
        state.status = 'blocked';
        return false;
      }
      if (isArticleLiked(article) || await isDone(tweetId, 'like')) {
        state.status = 'already-liked';
        return false;
      }
      if (Number(dailyStatus.likeCount || 0) >= likeLimit) {
        state.status = 'capped';
        bridgeSend('XEE_LOG', { line: `已到每日自动点赞上限 ${likeLimit}，跳过回复目标 ${tweetId}` });
        return false;
      }
      if (!await clickLikeIfAvailable(article)) {
        state.status = 'unavailable';
        return false;
      }
      await bumpDaily('like', tweetId);
      state.status = 'done';
      await recordAutomatedAction();
      bridgeSend('XEE_LOG', { line: `回复时已点赞当前回复目标 ${tweetId}` });
      return true;
    } catch (error) {
      state.status = 'failed';
      throw error;
    }
  }

  async function runActivePostDraft(article, tweetId, { automatic = false, countForAutomation = false } = {}) {
    if (automatic && !pageAutomation.autoReplyFull) return false;
    const postText = getPostText(article);
    if (!postText) return false;
    if (isOwnPost(article)) return false;
    if (automatic && shouldSkipBlockedAutomation(article, '自动回复草稿')) return false;
    if (automatic && await isDone(tweetId, 'draft')) return true;

    const openReply = findOpenReplyComposer();
    if (openReply && openReply.tweetId !== String(tweetId)) {
      bridgeSend('XEE_LOG', { line: `跳过帖子 ${tweetId}：页面已有其他帖子的回复框，避免回复错帖` });
      return false;
    }
    await wait(randomBetween(
      configuredTimeMs(settings.enterPostWaitMinMs, 8000),
      configuredTimeMs(settings.enterPostWaitMaxMs, 13000),
    ));
    if (!article.isConnected || (automatic && !pageAutomation.autoReplyFull)) return false;
    if (automatic && shouldSkipBlockedAutomation(article, '自动回复草稿')) return false;
    let editor = openReply?.editor?.isConnected ? openReply.editor : findReplyComposerForArticle(article);
    if (!editor) {
      const replyButton = replyAction(article);
      if (!replyButton || !isVisible(replyButton)) return false;
      replyButton.click();
      editor = await waitForReplyComposer(article, 10000);
    }
    if (!editor) throw new Error('回复草稿：未找到与目标帖子关联的 X 回复框');
    const currentDraftState = composerDraftStates.get(editor) || activeDraftGenerations.get(tweetId);
    if (currentDraftState?.tweetId === tweetId && currentDraftState.status === 'generating') {
      const end = Date.now() + 65000;
      while (editor.isConnected && currentDraftState.status === 'generating' && Date.now() < end) await wait(150);
      return currentDraftState.status === 'done';
    }
    return generateComposerDraft(article, editor, { automatic, countForAutomation });
  }

  const FULL_REPLY_FLOW_STORAGE_KEY = 'xee-auto-reply-flow-v1';
  const FULL_REPLY_VISITED_STORAGE_KEY = 'xee-auto-reply-visited-v1';
  const FULL_REPLY_RUN_STORAGE_KEY = 'xee-auto-reply-run-v1';

  function readFullReplyRun() {
    try {
      const run = JSON.parse(sessionStorage.getItem(FULL_REPLY_RUN_STORAGE_KEY) || 'null');
      if (run && typeof run === 'object') {
        return {
          count: Math.max(0, Number(run.count) || 0),
          startedAt: Number(run.startedAt) || 0,
          active: run.active === true,
        };
      }
    } catch (_) {}
    return { count: 0, startedAt: 0, active: false };
  }

  function saveFullReplyRun(run) {
    try { sessionStorage.setItem(FULL_REPLY_RUN_STORAGE_KEY, JSON.stringify(run)); } catch (_) {}
  }

  // 仅在「上一次开启期间的计数已结束」时清零；页面跳转/刷新后同一轮运行仍继续累计。
  function resetFullReplyRunCounter() {
    saveFullReplyRun({ count: 0, startedAt: Date.now(), active: true });
  }

  function ensureFullReplyRunStarted() {
    const run = readFullReplyRun();
    if (run.active) return run;
    resetFullReplyRunCounter();
    return readFullReplyRun();
  }

  function endFullReplyRunCounter() {
    const run = readFullReplyRun();
    if (!run.active) return;
    saveFullReplyRun({ ...run, active: false });
  }

  function fullReplyRunCount() {
    return readFullReplyRun().count;
  }

  const FULL_REPLY_NEXT_AT_KEY = 'xee-full-reply-next-at-v1';
  function fullReplyIntervalMs() {
    const lo = Number.isFinite(Number(settings.fullReplyIntervalMinSec)) ? Math.max(0, Math.min(3600, Number(settings.fullReplyIntervalMinSec))) : 30;
    const hi = Number.isFinite(Number(settings.fullReplyIntervalMaxSec)) ? Math.max(0, Math.min(3600, Number(settings.fullReplyIntervalMaxSec))) : 120;
    const min = Math.min(lo, hi); const max = Math.max(lo, hi);
    return Math.round((min + Math.random() * (max - min)) * 1000 * rateLimitMultiplier);
  }
  // 回复间隔：上一条发送后随机等待，返回还需等待的毫秒数。
  function fullReplyRateLimitWaitMs(now = Date.now()) {
    try {
      const nextAt = Number(sessionStorage.getItem(FULL_REPLY_NEXT_AT_KEY)) || 0;
      return Math.max(0, nextAt - now);
    } catch (_) { return 0; }
  }
  function noteFullReplyRunSent() {
    try { sessionStorage.setItem(FULL_REPLY_NEXT_AT_KEY, String(Date.now() + fullReplyIntervalMs())); } catch (_) {}
    publishRuntimeStatus();
    const run = ensureFullReplyRunStarted();
    run.count += 1;
    run.active = true;
    if (!run.startedAt) run.startedAt = Date.now();
    saveFullReplyRun(run);
    return run.count;
  }

  // 「全自动回复每次」上限已移除：单次运行不再设条数上限。
  function fullReplyPerRunLimitReached() { return 0; }

  // 达到每次运行上限后停止本轮并关闭当前标签页的全自动回复开关，
  // 避免 HOME 页每轮 tick 都重复提示；用户重新开启时会重置计数。
  function stopFullAutoReplyForPerRunLimit(limit) {
    endFullReplyRunCounter();
    const flow = readFullReplyFlow();
    if (flow) {
      flow.phase = 'manual-review';
      flow.lastError = `已达到每次运行自动回复上限（${limit} 条）`;
      saveFullReplyFlow(flow);
    }
    bridgeSend('XEE_PAGE_AUTOMATION_STOP', { feature: 'autoReplyFull' });
    bridgeSend('XEE_LOG', { line: `已达到每次运行自动回复上限 ${limit}，停止当前标签页的全自动回复` });
  }
  const FULL_REPLY_HOME_URL = 'https://x.com/home';
  let nextFullReplyHomeScrollAt = 0;

  function readFullReplyFlow() {
    try {
      const flow = JSON.parse(sessionStorage.getItem(FULL_REPLY_FLOW_STORAGE_KEY) || 'null');
      return flow && typeof flow === 'object' ? flow : null;
    } catch (_) { return null; }
  }

  function saveFullReplyFlow(flow) {
    if (flow && typeof flow === 'object') flow.updatedAt = Date.now();
    try { sessionStorage.setItem(FULL_REPLY_FLOW_STORAGE_KEY, JSON.stringify(flow)); } catch (_) {}
    automationHeartbeat('reply');
    updateAutomationStatus();
  }

  function matchesFullReplyGeneratedDraft(flow, editor) {
    const generatedText = String(flow?.generatedReplyText || '').trim();
    // X's contenteditable may serialize equivalent whitespace differently after
    // navigation; compare normalized text without accepting changed words.
    return Boolean(generatedText && replyEditorMatches(editor, generatedText));
  }

  function clearFullReplyFlow() {
    try { sessionStorage.removeItem(FULL_REPLY_FLOW_STORAGE_KEY); } catch (_) {}
    updateAutomationStatus();
  }

  function fullReplyVisitedSet() {
    try {
      const values = JSON.parse(sessionStorage.getItem(FULL_REPLY_VISITED_STORAGE_KEY) || '[]');
      return new Set(Array.isArray(values) ? values.map(String) : []);
    } catch (_) { return new Set(); }
  }

  function rememberFullReplyVisited(tweetId) {
    const id = String(tweetId || '');
    if (!id) return;
    const values = Array.from(fullReplyVisitedSet()).filter((value) => value !== id);
    values.push(id);
    try { sessionStorage.setItem(FULL_REPLY_VISITED_STORAGE_KEY, JSON.stringify(values.slice(-300))); } catch (_) {}
    fullReplySkipped.add(id);
  }

  function fullReplyWasVisited(tweetId) {
    const id = String(tweetId || '');
    return fullReplySkipped.has(id) || fullReplyVisitedSet().has(id);
  }

  function isHomeTimelineRoute() {
    return location.origin === 'https://x.com' && location.pathname === '/home';
  }

  function statusUrlForArticle(article, tweetId) {
    const handle = authorHandle(article);
    const path = handle
      ? `/${encodeURIComponent(handle)}/status/${encodeURIComponent(tweetId)}`
      : `/i/status/${encodeURIComponent(tweetId)}`;
    return new URL(path, FULL_REPLY_HOME_URL).href;
  }

  function safeFullReplyPostUrl(flow) {
    const tweetId = String(flow?.tweetId || '');
    try {
      const url = new URL(String(flow?.postUrl || ''), FULL_REPLY_HOME_URL);
      const statusId = String(url.pathname).split('/status/')[1]?.match(/^\d+/)?.[0] || '';
      if (url.origin === new URL(FULL_REPLY_HOME_URL).origin && statusId === tweetId) return url.href;
    } catch (_) {}
    return new URL(`/i/status/${encodeURIComponent(tweetId)}`, FULL_REPLY_HOME_URL).href;
  }

  function isPromotedArticle(article) {
    if (!article?.isConnected) return false;
    if (article.closest('[data-testid="placementTracking"], [data-testid*="promoted" i], [data-promoted="true"]')) return true;
    const adLabel = /^(?:promoted|sponsored|promoted post|sponsored post|advertisement|ad|广告|廣告|推广|推廣|赞助|贊助|広告|プロモーション|프로모션)(?:$|[\s·:：])/i;
    for (const node of article.querySelectorAll('[data-testid], [aria-label]')) {
      const label = `${node.getAttribute('data-testid') || ''} ${node.getAttribute('aria-label') || ''}`.trim();
      if (adLabel.test(label)) return true;
    }
    return Array.from(article.querySelectorAll('span, div[dir="auto"]')).some((node) => {
      if (node.closest('[data-testid="tweetText"]')) return false;
      return adLabel.test(String(node.innerText || node.textContent || '').trim());
    });
  }

  function collectRelevantComments(targetArticle, targetId) {
    // Reply dialogs render their target comment inside a role="dialog" where it
    // is not a top-level timeline article. Search the target's own dialog
    // first, then the whole timeline.
    const dialog = targetArticle?.closest?.('[role="dialog"]');
    const dialogArticles = dialog
      ? Array.from(dialog.querySelectorAll('article[data-testid="tweet"], article'))
      : [];
    const articles = Array.from(new Set([
      ...dialogArticles,
      ...topLevelArticles(),
      ...Array.from(document.querySelectorAll('article[data-testid="tweet"], article')),
    ])).filter((article) => article && getTweetId(article));
    const comments = [];
    const seenTexts = new Set();
    for (const article of articles) {
      const id = getTweetId(article);
      if (!id || id === String(targetId) || isPromotedArticle(article)) continue;
      const data = tweetDataStore.get(String(id)) || getTweetDataForArticle(article, id);
      const replyTo = String(data?.replyToTweetId || '');
      const conversationId = String(data?.conversationId || '');
      const targetData = tweetDataStore.get(String(targetId));
      let related = replyTo === String(targetId)
        || (conversationId === String(targetId) && id !== String(targetId));
      // When replying to a comment, include its parent post and sibling
      // replies from the same conversation so the model understands the thread.
      if (!related && targetData?.conversationId && conversationId === String(targetData.conversationId)) {
        related = true;
      }
      if (!related && targetData?.replyToTweetId && (id === String(targetData.replyToTweetId) || replyTo === String(targetData.replyToTweetId))) {
        related = true;
      }
      // Never infer a reply from timeline order: adjacent posts can be unrelated
      // recommendations, so only X's conversation metadata is trusted here.
      if (!related) continue;
      const text = getPostText(article).replace(/\s+/g, ' ').trim();
      if (text.length < 2) continue;
      const signature = text.toLocaleLowerCase();
      if (seenTexts.has(signature)) continue;
      seenTexts.add(signature);
      comments.push(text.slice(0, 500));
      if (comments.length >= 8) break;
    }
    return comments;
  }

  function articleIsReply(article) {
    const id = getTweetId(article);
    const data = id ? tweetDataStore.get(String(id)) : null;
    return Boolean(data?.replyToTweetId);
  }

  function fullReplyPromptContext(article, comments, { requireComments = true } = {}) {
    const relevantComments = Array.isArray(comments) ? comments.filter((comment) => String(comment || '').trim()) : [];
    if (requireComments && !relevantComments.length) throw new Error('评论区尚未加载到相关评论；本次未请求 AI');
    const postText = getPostText(article).slice(0, 2500);
    const isComment = articleIsReply(article);
    const targetLabel = isComment ? '目标评论' : '原帖内容';
    if (!isComment) {
      if (!relevantComments.length) {
        return `${targetLabel}：\n${postText}\n\n请针对原帖撰写自然、相关的回复；不要照搬原文`;
      }
      const commentText = relevantComments.map((comment, index) => `${index + 1}. ${comment}`).join('\n');
      return `${targetLabel}：\n${postText}\n\n相关评论（已排除广告）：\n${commentText}\n\n请结合原帖和评论语境，针对原帖撰写自然、相关的回复；不要复述评论列表`;
    }
    // Replying to a comment: the comment's parent post is part of the thread
    // context, not a sibling comment. Split them so the model does not confuse
    // the original post with the comment being answered.
    const targetData = tweetDataStore.get(String(getTweetId(article) || ''));
    const parentId = String(targetData?.replyToTweetId || '');
    let parentText = '';
    let parentIsOwnPost = false;
    if (parentId) {
      const parentArticle = Array.from(document.querySelectorAll('article[data-testid="tweet"], article'))
        .find((candidate) => String(getTweetId(candidate)) === parentId);
      const parentData = tweetDataStore.get(parentId);
      if (parentArticle) {
        parentText = getPostText(parentArticle).slice(0, 1500);
        parentIsOwnPost = isOwnPost(parentArticle);
      } else if (parentData?.text) {
        parentText = String(parentData.text).slice(0, 1500);
        parentIsOwnPost = matchesOwnHandle(parentData.screenName, ownHandleSet());
      }
    }
    const siblingComments = relevantComments.filter((comment) => {
      const normalized = String(comment || '').replace(/\s+/g, ' ').trim();
      return normalized && normalized !== parentText.replace(/\s+/g, ' ').trim();
    });
    const sections = [];
    if (parentText) sections.push(`原帖内容：\n${parentText}`);
    if (parentIsOwnPost) sections.push('重要上下文：上面的原帖是当前用户自己的帖子。你正在回复该帖子下的一条评论，而不是以第三方身份回复原帖作者；请以原帖作者/账号本人身份、结合评论内容自然回应。');
    sections.push(`目标评论：\n${postText}`);
    if (siblingComments.length) {
      sections.push(`其他评论（已排除广告）：\n${siblingComments.slice(0, 6).map((comment, index) => `${index + 1}. ${comment}`).join('\n')}`);
    }
    return `${sections.join('\n\n')}\n\n请针对目标评论撰写自然、相关的回复，可以呼应原帖语境；不要照搬原文，也不要复述评论列表`;
  }

  async function waitFullAutoStep(stepLabel = '操作') {
    const humanize = settings.humanizeAutomation !== false;
    const isLongPause = humanize && Math.random() < 0.035;
    const delay = isLongPause
      ? randomBetween(1200, 2400)
      : humanize ? randomBetween(450, 1100) : randomBetween(150, 300);
    if (isLongPause) bridgeSend('XEE_LOG', { line: `随机真人节奏：全自动回复在「${stepLabel}」前暂停 ${Math.round(delay / 1000)} 秒` });
    await new Promise((resolve) => setTimeout(resolve, delay));
  }

  async function waitForTweetArticle(tweetId, timeoutMs = 9000) {
    const end = Date.now() + timeoutMs;
    while (Date.now() < end) {
      const article = topLevelArticles().find((candidate) => getTweetId(candidate) === String(tweetId));
      if (article) return article;
      await new Promise((resolve) => setTimeout(resolve, 220));
    }
    return null;
  }

  async function waitForRelevantComments(article, tweetId, timeoutMs = 12000) {
    const startedAt = Date.now();
    const end = startedAt + timeoutMs;
    let previousSignature = '';
    let stablePasses = 0;
    let comments = [];
    while (Date.now() < end) {
      automationHeartbeatCurrent();
      comments = collectRelevantComments(article, tweetId);
      const signature = comments.join('\n');
      if (comments.length > 0 && signature === previousSignature) stablePasses += 1;
      else stablePasses = 0;
      // Allow X's lazy-loaded reply list to settle before using it as context.
      if (comments.length > 0 && stablePasses >= 2 && Date.now() - startedAt >= 450) return comments;
      previousSignature = signature;
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
    const stableAtTimeout = comments.length > 0 && stablePasses >= 2 && Date.now() - startedAt >= 450;
    return stableAtTimeout ? comments : [];
  }

  function ownHandleMatchState(handle, ownHandles) {
    const normalizedHandle = String(handle || '').replace(/^@/, '').toLowerCase();
    // 无法读取作者（或未配置自己的用户名）时视为「未知」而不是失败：
    // 新回复的正文、线程归属与时间戳已经能可靠区分是否为我们刚发送的回复。
    if (!normalizedHandle) return 'unknown';
    if (!ownHandles.size) return 'unknown';
    return ownHandles.has(normalizedHandle) ? 'match' : 'other';
  }

  function matchesOwnHandle(handle, ownHandles) {
    // 只排除明确的「其他账号」，未知或未配置时放行，避免已成功发送却报错。
    return ownHandleMatchState(handle, ownHandles) !== 'other';
  }

  // 发布后的回复正文可能保留开头 @ 提及（X 的 CreateTweet 响应与推文正文都会带上
  // 「@作者 」前缀），而回复框里的草稿已被清理过提及；比较前先去掉这部分前缀。
  function stripLeadingReplyMentions(value) {
    return String(value || '').replace(/^(?:@[A-Za-z0-9_]{1,15}\s+)+/u, '').trim();
  }

  function replyContentMatches(published, expectedNormalized) {
    const actual = normalizeReplyContent(published);
    if (!actual || !expectedNormalized) return false;
    if (actual === expectedNormalized) return true;
    return normalizeReplyContent(stripLeadingReplyMentions(actual)) === expectedNormalized;
  }

  function publishedOwnReplyMatches(tweetId, replyText) {
    const expected = normalizeReplyContent(replyText);
    if (!expected) return [];
    const targetId = String(tweetId);
    const ownHandles = ownHandleSet();
    const matches = [];
    const seenIds = new Set();
    const statusPageId = location.pathname.match(/\/status\/(\d+)(?:[/?#]|$)/)?.[1] || '';
    const onTargetDetailPage = statusPageId === targetId;
    const considerReply = (id, data, text, handle, { domArticle = null } = {}) => {
      const replyId = String(id || '');
      if (!replyId || seenIds.has(replyId) || replyId === targetId) return;
      if (!replyContentMatches(text || data?.text, expected)) return;
      if (!matchesOwnHandle(handle, ownHandles)) return;
      const replyTo = String(data?.replyToTweetId || '');
      const conversation = String(data?.conversationId || '');
      let related = replyTo === targetId || conversation === targetId;
      if (!related && !replyTo && !conversation) {
        // CreateTweet responses include reply metadata, but X occasionally
        // renders a freshly sent reply from local state without exposing the
        // thread fields our hook parsed. Accept a rendered reply only when its
        // position is unambiguous: the target's own detail page (and the
        // article is not the target post itself), or the same reply dialog
        // that contains the target post.
        if (onTargetDetailPage && domArticle && getTweetId(domArticle) !== targetId) {
          related = true;
        }
        if (!related && domArticle) {
          const dialog = domArticle.closest('[role="dialog"]');
          if (dialog && Array.from(dialog.querySelectorAll('article[data-testid="tweet"], article'))
            .some((candidate) => candidate !== domArticle && getTweetId(candidate) === targetId)) {
            related = true;
          }
        }
      }
      if (!related) return;
      seenIds.add(replyId);
      const createdAt = Date.parse(String(data?.createdAt || snowflakeToIso(replyId) || ''));
      matches.push({
        id: replyId,
        createdAt: Number.isFinite(createdAt) ? createdAt : 0,
        via: domArticle ? 'dom' : 'data',
      });
    };

    // Search every rendered tweet (including nested replies and modal content),
    // not just feed roots; X can render a newly sent reply inside its dialog.
    for (const article of document.querySelectorAll('article[data-testid="tweet"], article')) {
      const id = getTweetId(article);
      if (!id || isPromotedArticle(article)) continue;
      const data = tweetDataStore.get(String(id)) || getTweetDataForArticle(article, id);
      considerReply(id, data, getPostText(article), authorHandle(article) || data?.screenName, { domArticle: article });
    }
    // CreateTweet responses can arrive before X mounts the reply in the DOM.
    // The network hook has already extracted their authored, thread-linked data.
    for (const [id, data] of tweetDataStore) {
      if (!seenIds.has(String(id))) considerReply(id, data, data?.text, data?.screenName);
    }
    for (const [id, data] of recentCreatedTweetIds) {
      if (!seenIds.has(String(id))) considerReply(id, data, data?.text, data?.screenName);
    }
    return matches;
  }

  function findPublishedOwnReplyIds(tweetId, replyText) {
    return new Set(publishedOwnReplyMatches(tweetId, replyText).map((reply) => reply.id));
  }

  function createdReplyMatches(tweetId, replyText, knownIds, submittedAt) {
    const expected = normalizeReplyContent(replyText);
    if (!expected) return null;
    const targetId = String(tweetId);
    const ownHandles = ownHandleSet();
    for (const [id, data] of recentCreatedTweetIds) {
      const replyId = String(id);
      if (knownIds.has(replyId) || replyId === targetId) continue;
      if (!replyContentMatches(data?.text, expected)) continue;
      if (!matchesOwnHandle(data?.screenName, ownHandles)) continue;
      const notedAt = Number(data?.notedAt) || 0;
      if (notedAt && notedAt < submittedAt - 5000) continue;
      const replyTo = String(data?.replyToTweetId || '');
      const conversation = String(data?.conversationId || '');
      let related = replyTo === targetId || conversation === targetId;
      if (!related && !replyTo && !conversation) {
        // CreateTweet 偶尔不返回线程字段（或解析不到）；只在响应确实产生于
        // 点击发送之后、且正文完全一致时放行，避免误判成历史回复。
        related = Boolean(notedAt && notedAt >= submittedAt - 1000);
      }
      if (!related) continue;
      return replyId;
    }
    return null;
  }

  function autoReplyComposerStillHasText(replyText) {
    const expected = normalizeReplyContent(replyText);
    if (!expected) return false;
    return Array.from(document.querySelectorAll(REPLY_EDITOR_SELECTOR)).some((editor) => (
      editorVisible(editor) && normalizeReplyContent(replyEditorText(editor)) === expected
    ));
  }

  async function waitForAutoReplySent(tweetId, replyText, previousReplyIds, submittedAt, timeoutMs = 30000) {
    const knownIds = previousReplyIds instanceof Set ? previousReplyIds : new Set();
    let end = Date.now() + timeoutMs;
    let composerClearedAt = 0;
    const freshDomReply = () => publishedOwnReplyMatches(tweetId, replyText).find((reply) => (
      !knownIds.has(reply.id)
      && (reply.createdAt > 0 ? reply.createdAt >= submittedAt - 5000 : true)
    ));
    while (Date.now() < end) {
      automationHeartbeatCurrent();
      // 1. Strongest signal: X accepted the reply and returned a new
      //    CreateTweet payload authored by us, in this thread, matching text.
      const networkId = createdReplyMatches(tweetId, replyText, knownIds, submittedAt);
      if (networkId) return true;
      // 2. Rendered confirmation, tolerant of missing reply metadata and of
      //    replies whose timestamp cannot be parsed (new id + exact text +
      //    own/unknown author + thread placement are enough).
      if (freshDomReply()) return true;
      // 3. 回复框已清空/关闭说明 X 已接受提交；给网络回执与时间线渲染多留一点
      //    时间，然后再判定一次，避免刚发送成功就误报「发送状态无法确认」。
      if (!composerClearedAt && !autoReplyComposerStillHasText(replyText)) {
        composerClearedAt = Date.now();
        end = Math.max(end, composerClearedAt + 20000);
      }
      await new Promise((resolve) => setTimeout(resolve, 260));
    }
    return Boolean(createdReplyMatches(tweetId, replyText, knownIds, submittedAt) || freshDomReply());
  }

  async function fullAutoLikeTarget(article, { deferPause = false, flow = null, skipStepWait = false } = {}) {
    const tweetId = getTweetId(article);
    if (!settings.autoLike || !tweetId || !article?.isConnected) return false;
    if (shouldSkipBlockedAutomation(article, '自动点赞')) return false;
    if (await isDone(tweetId, 'like') || isArticleLiked(article)) return false;
    const likeLimit = Math.max(1, Number(settings.dailyLikeLimit) || 100);
    if (Number(dailyStatus.likeCount || 0) >= likeLimit) {
      bridgeSend('XEE_LOG', { line: `已到每日自动点赞上限 ${likeLimit}，全自动回复不再点赞帖子 ${tweetId}` });
      return false;
    }
    if (!skipStepWait) await waitFullAutoStep('点赞');
    if (!pageAutomation.autoReplyFull || !settings.autoLike || !article.isConnected || isArticleLiked(article)) return false;
    if (shouldSkipBlockedAutomation(article, '自动点赞')) return false;
    if (!await clickLikeIfAvailable(article)) return false;
    await bumpDaily('like', tweetId);
    await recordAutomatedAction({ deferPause, flow });
    return true;
  }

  function beginFullReplyReturn(flow, { manualReview = false, message = '' } = {}) {
    if (flow?.tweetId) rememberFullReplyVisited(flow.tweetId);
    if (manualReview) {
      flow.phase = 'manual-review';
      flow.lastError = String(message || '').slice(0, 300);
      saveFullReplyFlow(flow);
      showToast(message || '全自动回复已暂停，请检查当前帖子', 'error');
      return;
    }
    flow.phase = 'returning';
    saveFullReplyFlow(flow);
    location.assign(FULL_REPLY_HOME_URL);
  }

  async function finishFullReplyReturn(flow) {
    const id = String(flow?.tweetId || '');
    if (id) rememberFullReplyVisited(id);
    const y = Number(flow?.returnScrollY);
    const postReturnPauseMs = Math.max(0, Number(flow?.postReturnPauseMs) || 0);
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    window.scrollTo(0, Number.isFinite(y) ? Math.max(0, y) : 0);
    await new Promise((resolve) => setTimeout(resolve, 250));
    clearFullReplyFlow();
    if (pageAutomation.autoReplyFull && postReturnPauseMs > AUTOMATION_LONG_PAUSE_MS) {
      deferAutomationPause(postReturnPauseMs,
        `随机真人节奏：返回主页后暂停 ${Math.round(postReturnPauseMs / 1000)} 秒`);
    } else if (pageAutomation.autoReplyFull && postReturnPauseMs > 0) {
      automationHeartbeat('reply');
      await new Promise((resolve) => setTimeout(resolve, postReturnPauseMs));
    }
    return true;
  }

  async function processFullReplyDetail(flow) {
    automationHeartbeat('reply');
    const tweetId = String(flow?.tweetId || '');
    if (!/^\d{1,30}$/.test(tweetId)) {
      clearFullReplyFlow();
      location.assign(FULL_REPLY_HOME_URL);
      return true;
    }
    const statusId = location.pathname.match(/\/status\/(\d+)(?:[/?#]|$)/)?.[1] || '';
    if (statusId !== tweetId) {
      if (isHomeTimelineRoute() && flow.phase === 'opening') {
        await waitFullAutoStep('打开帖子');
        location.assign(safeFullReplyPostUrl(flow));
        return true;
      }
      flow.phase = 'manual-review';
      flow.lastError = '当前页面与待处理帖子不匹配';
      saveFullReplyFlow(flow);
      return false;
    }
    if (flow.phase === 'submitting') {
      await requestBridge('XEE_MARK_DONE', { tweetId, kind: 'reply' }, 8000);
      cacheDone(`${tweetId}:reply`, true);
      beginFullReplyReturn(flow, { manualReview: true, message: '页面在发送回复时重新加载，发送状态不确定；为避免重复，已暂停自动化，请手动检查当前帖子' });
      return false;
    }
    if (flow.phase === 'manual-review') return false;
    if (!pageAutomation.autoReplyFull) {
      flow.phase = 'manual-review';
      saveFullReplyFlow(flow);
      return false;
    }

    const replyLimit = dailyReplyLimitReached();
    if (replyLimit) {
      bridgeSend('XEE_LOG', { line: `已到每日自动回复上限 ${replyLimit}，不再发送新回复并返回主页` });
      beginFullReplyReturn(flow, { message: `已达到每日自动回复上限（${replyLimit} 条），已返回主页` });
      return true;
    }

    const article = await waitForTweetArticle(tweetId, 9000);
    if (!article) {
      beginFullReplyReturn(flow, { message: '未能在帖子详情页找到原帖，已返回主页' });
      return true;
    }
    if (shouldSkipBlockedAutomation(article, '全自动回复')) {
      beginFullReplyReturn(flow);
      return true;
    }
    const exclusionReason = fullReplyExclusionReason(article);
    if (exclusionReason) {
      bridgeSend('XEE_LOG', { line: `全自动回复跳过帖子 ${tweetId}：${exclusionReason}` });
      beginFullReplyReturn(flow);
      return true;
    }
    const detailLanguageCheck = automaticReplyLanguageCheck(article);
    if (!detailLanguageCheck.allowed) {
      const language = detailLanguageCheck.detected;
      bridgeSend('XEE_LOG', { line: `全自动回复跳过帖子 ${tweetId}：检测语言为 ${language?.name || '其他/无法识别'}（${detailLanguageCheck.category}，来源 ${language?.source || 'unknown'}），已勾选 ${detailLanguageCheck.selected.join('/') || '无'}` });
      beginFullReplyReturn(flow);
      return true;
    }
    if (isOwnPost(article) || isPromotedArticle(article) || !getPostText(article)) {
      bridgeSend('XEE_LOG', { line: `全自动回复跳过帖子 ${tweetId}：自己的帖子、广告或不符合内容筛选` });
      beginFullReplyReturn(flow);
      return true;
    }

    const openReply = findOpenReplyComposer();
    if (openReply && openReply.tweetId !== tweetId) {
      beginFullReplyReturn(flow, { manualReview: true, message: '详情页已有其他帖子的回复框，为避免发错内容，自动化已暂停' });
      return false;
    }
    if (openReply && replyEditorText(openReply.editor)
      && !matchesFullReplyGeneratedDraft(flow, openReply.editor)
      && !isXPrefilledMentionOnly(article, openReply.editor)) {
      beginFullReplyReturn(flow, { manualReview: true, message: '检测到已有回复草稿；自动化不会覆盖或发送，请检查当前回复框' });
      return false;
    }
    const editorAtStart = openReply?.tweetId === tweetId ? openReply.editor : findReplyComposerForArticle(article);
    const resumeGeneratedDraft = Boolean(editorAtStart && matchesFullReplyGeneratedDraft(flow, editorAtStart));

    try {
      let comments = [];
      if (!resumeGeneratedDraft) {
        flow.phase = 'collecting';
        saveFullReplyFlow(flow);
        await waitFullAutoStep('等待评论加载');
        if (flow.scrollComments) {
          const scrollCount = Math.max(1, Math.min(3, Number(flow.commentScrollCount) || 1));
          for (let index = 0; index < scrollCount; index += 1) {
            if (!pageAutomation.autoReplyFull) return false;
            window.scrollBy({ top: Math.max(380, Math.round(window.innerHeight * 0.62)), behavior: 'smooth' });
            await waitFullAutoStep('滚动评论');
          }
        }
        comments = await waitForRelevantComments(article, tweetId, 12000);
        // Only require comments when the target is a top-level post; a
        // comment-reply target often has no visible replies of its own.
        if (!comments.length && !articleIsReply(article)) {
          throw new Error('等待评论区加载超时；全自动回复未请求 AI');
        }
        if (!pageAutomation.autoReplyFull || !article.isConnected) return false;
        flow.commentCount = comments.length;
      }
      flow.phase = resumeGeneratedDraft ? 'drafted' : 'preparing-reply';
      saveFullReplyFlow(flow);

      article.scrollIntoView({ behavior: 'smooth', block: 'center' });
      await waitFullAutoStep('定位原帖');
      if (!pageAutomation.autoReplyFull || !article.isConnected) return false;
      activeFullAutoReplyId = tweetId;

      if (!pageAutomation.autoReplyFull) return false;

      let editor = findReplyComposerForArticle(article);
      if (!editor) {
        const replyButton = replyAction(article);
        if (!replyButton || !isVisible(replyButton)) throw new Error('未找到原帖的回复按钮');
        await waitFullAutoStep('打开回复框');
        replyButton.click();
        editor = await waitForReplyComposer(article, 10000);
      }
      if (!editor) throw new Error('回复框加载超时');
      rememberOwnHandleFromEditor(editor);
      let replyText = '';
      const isGeneratedDraft = matchesFullReplyGeneratedDraft(flow, editor);
      if (replyEditorText(editor) && !isGeneratedDraft && !isXPrefilledMentionOnly(article, editor)) {
        beginFullReplyReturn(flow, { manualReview: true, message: '回复框已有用户草稿；为避免覆盖或误发，自动化已暂停' });
        return false;
      }
      if (isGeneratedDraft) {
        // A page reload may rebuild the composer and lose the in-memory marker.
        // Resume only when its normalized text still matches this flow's draft.
        replyText = String(flow.generatedReplyText || '').trim();
      } else {
        if (!clearXPrefilledMention(article, editor)) {
          beginFullReplyReturn(flow, { manualReview: true, message: '无法安全清理 X 自动添加的用户名；自动化已暂停，请检查回复框' });
          return false;
        }
        flow.generatedReplyText = '';
        flow.phase = 'preparing-reply';
        saveFullReplyFlow(flow);
        await waitFullAutoStep('生成回复');
        const context = fullReplyPromptContext(article, comments, { requireComments: false });
        automationHeartbeat('reply');
        const candidates = await generateCandidates(article, selectedTemplate(), 1, { postTextOverride: context });
        automationHeartbeat('reply');
        // 模拟真人输入错误只作用于全自动发送路径；手动候选/草稿不改，用户检查时看到的就是原文。
        replyText = maybeHumanTypo(String(candidates?.[0] || '').trim());
        if (!replyText) throw new Error('AI 没有返回可用的回复内容');
        if (replyNeedsChineseTranslation(replyText)) {
          try {
            automationHeartbeat('reply');
            flow.generatedReplyTranslation = await translateReplyToChinese(replyText);
            automationHeartbeat('reply');
            if (flow.generatedReplyTranslation) showAutomaticReplyTranslation(flow.generatedReplyTranslation);
          } catch (translationError) {
            flow.generatedReplyTranslation = '';
            setAutomationStatusNotice('reply', `自动回复中文翻译暂不可用：${translationError.message || String(translationError)}`, 12000);
          }
        } else {
          flow.generatedReplyTranslation = '';
        }
        if (shouldSkipBlockedAutomation(article, '全自动回复')) {
          beginFullReplyReturn(flow);
          return true;
        }
        if (!pageAutomation.autoReplyFull || !article.isConnected || isOwnPost(article)) return false;
        flow.generatedReplyText = replyText;
        flow.phase = 'drafting';
        saveFullReplyFlow(flow);
        const insertedEditor = await insertReplyTextReliably(article, replyText, editor, { preserveNonEmpty: true });
        if (!insertedEditor || !replyEditorMatches(insertedEditor, replyText)) {
          throw new Error('回复框没有准确接收 AI 回复内容；为避免误发，自动化已暂停');
        }
        editor = insertedEditor;
        replyText = replyEditorText(editor);
        flow.generatedReplyText = replyText;
        flow.phase = 'drafted';
        saveFullReplyFlow(flow);
      }
      if (!replyText) throw new Error('没有可发送的回复内容');
      await waitFullAutoStep('发送回复');
      if (!pageAutomation.autoReplyFull || !article.isConnected || isOwnPost(article)) return false;
      if (shouldSkipBlockedAutomation(article, '全自动回复')) {
        beginFullReplyReturn(flow, { manualReview: true, message: '作者命中屏蔽名单；自动化不会发送，草稿保留在回复框中，请检查' });
        return false;
      }
      if (!replyEditorMatches(editor, replyText)) {
        beginFullReplyReturn(flow, { manualReview: true, message: '回复内容在发送前发生变化；自动化不会发送或覆盖，请检查回复框中的草稿' });
        return false;
      }
      const composerRoot = findReplyComposerRoot(editor);
      const submitButton = composerRoot && await waitForComposerSubmitButton(composerRoot, editor);
      const submitForm = editor.closest('form');
      if (!pageAutomation.autoReplyFull || !article.isConnected) return false;
      if (shouldSkipBlockedAutomation(article, '全自动回复')) {
        beginFullReplyReturn(flow, { manualReview: true, message: '作者命中屏蔽名单；自动化不会发送，草稿保留在回复框中，请检查' });
        return false;
      }
      if (!replyEditorMatches(editor, replyText)) {
        beginFullReplyReturn(flow, { manualReview: true, message: '回复内容在发送前发生变化；自动化不会发送或覆盖，请检查回复框中的草稿' });
        return false;
      }
      const replyLimitBeforeSend = dailyReplyLimitReached();
      if (replyLimitBeforeSend) {
        bridgeSend('XEE_LOG', { line: `已到每日自动回复上限 ${replyLimitBeforeSend}，回复未发送` });
        beginFullReplyReturn(flow, { manualReview: true, message: `已达到每日自动回复上限（${replyLimitBeforeSend} 条）；回复未发送，草稿保留，请检查` });
        return false;
      }
      const perRunLimitBeforeSend = fullReplyPerRunLimitReached();
      if (perRunLimitBeforeSend) {
        bridgeSend('XEE_LOG', { line: `已到本次运行自动回复数量上限 ${perRunLimitBeforeSend}，回复未发送` });
        stopFullAutoReplyForPerRunLimit(perRunLimitBeforeSend);
        beginFullReplyReturn(flow, { message: `已达到每次运行自动回复上限（${perRunLimitBeforeSend} 条），已返回主页并停止本轮` });
        return true;
      }
      const submittedAt = Date.now();
      const previousReplyIds = new Set([
        ...findPublishedOwnReplyIds(tweetId, replyText),
        ...Array.from(recentCreatedTweetIds.keys()).filter((id) => {
          const item = recentCreatedTweetIds.get(id);
          return replyContentMatches(item?.text, normalizeReplyContent(replyText));
        }),
      ]);
      if (submitButton && !composerSubmitDisabled(submitButton)) {
        flow.phase = 'submitting';
        saveFullReplyFlow(flow);
        submitButton.focus();
        submitButton.click();
      } else if (!submitButton && typeof submitForm?.requestSubmit === 'function') {
        flow.phase = 'submitting';
        saveFullReplyFlow(flow);
        submitForm.requestSubmit();
      } else if (!submitButton) {
        flow.phase = 'submitting';
        saveFullReplyFlow(flow);
        editor.focus();
        editor.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', ctrlKey: true, bubbles: true, cancelable: true }));
        editor.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', code: 'Enter', ctrlKey: true, bubbles: true, cancelable: true }));
      } else {
        throw new Error('发送按钮仍不可用；生成内容仍保留在回复框中');
      }
      const sent = await waitForAutoReplySent(tweetId, replyText, previousReplyIds, submittedAt);
      if (!sent) {
        // X may accept a reply without exposing a matching CreateTweet response or
        // rendered reply to the content script. Treat this as an attempted send:
        // mark the post complete to avoid duplicates, log the uncertainty, and
        // continue the full-auto loop from the home timeline instead of pausing.
        await requestBridge('XEE_MARK_DONE', { tweetId, kind: 'reply' }, 8000);
        cacheDone(`${tweetId}:reply`, true);
        noteFullReplyRunSent();
        const notice = `帖子 ${tweetId} 的发送状态未能确认；已跳过本帖并返回主页，不会重复发送`;
        bridgeSend('XEE_LOG', { line: notice });
        setAutomationStatusNotice('reply', notice, 8000);
        beginFullReplyReturn(flow);
        return true;
      }

      try { await bumpDaily('reply', tweetId); }
      catch (_) {
        cacheDone(`${tweetId}:reply`, true);
        await requestBridge('XEE_MARK_DONE', { tweetId, kind: 'reply' }, 8000);
      }
      rememberSentReply(replyText);
      const runSentCount = noteFullReplyRunSent();
      const usedCommentCount = Math.max(comments.length, Number(flow.commentCount) || 0);
      bridgeSend('XEE_LOG', { line: `全自动回复已发送到帖子 ${tweetId}（本次运行第 ${runSentCount} 条）；提示上下文包含 ${usedCommentCount} 条非广告评论` });
      await recordAutomatedAction({ deferPause: true, flow });
      if (pageAutomation.autoReplyFull && flow.likeOrder === 'after' && settings.autoLike) {
        await fullAutoLikeTarget(article, { deferPause: true, flow, skipStepWait: true });
      }
      if (pageAutomation.autoReplyFull) await maybeFollowAuthorAfterReply(article).catch(() => {});
      // 回复完成并点赞后稍作停留再返回主页，避免动作连贯得不像真人；
      // 等待时长可在设置中调整（默认随机 2-5 秒）。
      const returnDelayMs = randomBetween(
        configuredTimeMs(settings.fullReplyAfterDoneWaitMinMs, 2000),
        configuredTimeMs(settings.fullReplyAfterDoneWaitMaxMs, 5000),
      );
      setAutomationStatusNotice('reply', `回复完成，等待 ${Math.round(returnDelayMs / 1000)} 秒后返回主页`, returnDelayMs + 1000);
      automationHeartbeat('reply');
      await new Promise((resolve) => setTimeout(resolve, returnDelayMs));
      automationHeartbeat('reply');
      bridgeSend('XEE_LOG', { line: `回复已发送并点赞，等待 ${returnDelayMs}ms 后返回主页` });
      beginFullReplyReturn(flow);
      return true;
    } catch (error) {
      const currentEditor = findReplyComposerForArticle(article);
      const text = replyEditorText(currentEditor);
      bridgeSend('XEE_LOG', { line: `全自动回复未能处理帖子 ${tweetId}：${error.message || String(error)}` });
      if (text) {
        beginFullReplyReturn(flow, { manualReview: true, message: `${error.message || '回复处理失败'}；草稿保留在回复框中，请检查后手动处理` });
      } else {
        beginFullReplyReturn(flow, { message: error.message || '回复处理失败，已返回主页' });
      }
      return true;
    } finally {
      if (activeFullAutoReplyId === tweetId) activeFullAutoReplyId = '';
    }
  }

  // 回复后按概率关注作者：找 article 内关注按钮点击，计数走 bumpDaily follow。
  async function maybeFollowAuthorAfterReply(article) {
    const percent = Math.max(0, Math.min(100, Number(settings.followAuthorAfterReplyPercent) || 0));
    if (!percent || Math.random() * 100 >= percent) return;
    const handle = String(authorHandle(article) || '').replace(/^@/, '');
    if (!handle || isOwnPost(article) || shouldSkipBlockedAutomation(article, '回复后关注作者')) return;
    const button = Array.from(article.querySelectorAll('button, [role="button"], a[role="button"]'))
      .find((node) => isFollowControl(node) && followButtonCanBeClicked(node));
    if (!button) {
      bridgeSend('XEE_LOG', { line: `回复后关注作者：帖子内未找到 @${handle} 的关注按钮，跳过` });
      return;
    }
    button.click();
    await new Promise((resolve) => setTimeout(resolve, 800));
    if (followButtonIsAlreadyHandled(button) || !button.isConnected) {
      await recordConfirmedFollow(handle).catch((error) => {
        bridgeSend('XEE_LOG', { line: `回复后已关注作者 @${handle}，但统计更新失败：${error.message || String(error)}` });
      });
      bridgeSend('XEE_LOG', { line: `回复后自动关注作者 @${handle}（概率 ${percent}%）` });
    }
  }

  function dailyReplyLimitValue() {
    const raw = Number(settings.dailyReplyLimit);
    return Number.isFinite(raw) && raw >= 1 ? Math.min(2000, Math.floor(raw)) : 50;
  }

  function dailyReplyLimitReached() {
    const limit = dailyReplyLimitValue();
    return Number(dailyStatus.replyCount || 0) >= limit ? limit : 0;
  }

  let replyLimitNoticeAt = 0;

  // 选帖评分：热度 velocity 高、发布时间新、评论数少者优先。
  function articleReplyPriority(article) {
    const tweetId = getTweetId(article);
    const data = tweetDataStore.get(String(tweetId || '')) || getTweetDataForArticle(article, tweetId);
    const heat = computeHeat(data);
    const velocity = heat && Number.isFinite(heat.velocity) ? heat.velocity
      : heat && Number.isFinite(heat.averageVelocity) ? heat.averageVelocity : 0;
    const createdMs = Date.parse(String(data?.createdAt || ''));
    const ageHours = Number.isFinite(createdMs) ? Math.max(0, (Date.now() - createdMs) / 3600000) : 24;
    const replies = Number(data?.replies || 0);
    return Math.log10(velocity + 1) * 30 + Math.max(0, 24 - ageHours) - Math.min(100, replies) * 0.2;
  }

  async function processFullAutoReply() {
    automationHeartbeat('reply');
    const flow = readFullReplyFlow();
    if (flow?.phase === 'returning') {
      if (isHomeTimelineRoute()) return finishFullReplyReturn(flow);
      location.assign(FULL_REPLY_HOME_URL);
      return true;
    }
    if (flow?.phase === 'manual-review') {
      if (isHomeTimelineRoute()) return finishFullReplyReturn(flow);
      return false;
    }
    if (!pageAutomation.autoReplyFull) return false;
    const replyLimitOnHome = dailyReplyLimitReached();
    if (replyLimitOnHome) {
      const notice = `已到每日自动回复上限 ${replyLimitOnHome}，全自动回复已暂停`;
      setAutomationStep('reply', 1);
      setAutomationStatusNotice('reply', notice, 8000);
      // 调度让行后本分支可能被高频 tick 反复调用，toast 与日志一起限频。
      if (Date.now() - replyLimitNoticeAt > 60000) {
        replyLimitNoticeAt = Date.now();
        showToast(notice, 'info');
        bridgeSend('XEE_LOG', { line: `已到每日自动回复上限 ${replyLimitOnHome}，全自动回复暂停` });
      }
      return false;
    }
    const perRunLimitOnHome = fullReplyPerRunLimitReached();
    if (perRunLimitOnHome) {
      const notice = `已达到每次运行自动回复上限 ${perRunLimitOnHome}，全自动回复已停止本轮；重新开启全自动回复可重置计数`;
      setAutomationStep('reply', 8);
      setAutomationStatusNotice('reply', notice, 8000);
      showToast(notice, 'info');
      if (Date.now() - replyLimitNoticeAt > 60000) {
        replyLimitNoticeAt = Date.now();
        bridgeSend('XEE_LOG', { line: `已达到每次运行自动回复上限 ${perRunLimitOnHome}，全自动回复停止本轮；重新开启可重置计数` });
      }
      stopFullAutoReplyForPerRunLimit(perRunLimitOnHome);
      return false;
    }

    if (flow?.tweetId) {
      if (isHomeTimelineRoute()) {
        if (flow.phase === 'submitting') {
          await requestBridge('XEE_MARK_DONE', { tweetId: String(flow.tweetId), kind: 'reply' }, 8000);
          cacheDone(`${flow.tweetId}:reply`, true);
          flow.phase = 'manual-review';
          saveFullReplyFlow(flow);
          return true;
        }
        if (flow.phase === 'opening') {
          await waitFullAutoStep('打开帖子');
          location.assign(safeFullReplyPostUrl(flow));
          return true;
        }
        rememberFullReplyVisited(flow.tweetId);
        clearFullReplyFlow();
        return true;
      }
      if (/\/status\/\d+/.test(location.pathname)) return processFullReplyDetail(flow);
      flow.phase = 'manual-review';
      flow.lastError = '全自动回复流离开了预期的帖子页面';
      saveFullReplyFlow(flow);
      return false;
    }

    if (!isHomeTimelineRoute()) {
      location.assign(FULL_REPLY_HOME_URL);
      return true;
    }
    const openReply = findOpenReplyComposer();
    if (openReply) return false;

    let visibleArticles = 0;
    let eligibleArticles = 0;
    const eligibleCandidates = [];
    let alreadyHandledArticles = 0;
    const skipReasons = {};
    const noteSkip = (tweetId, reason, { log = true } = {}) => {
      skipReasons[reason] = (skipReasons[reason] || 0) + 1;
      if (!log || !tweetId) return;
      const key = `${tweetId}\u001f${reason}`;
      if (fullReplySkipLogged.has(key)) return;
      fullReplySkipLogged.add(key);
      bridgeSend('XEE_LOG', { line: `全自动回复跳过帖子 ${tweetId}：${reason}` });
    };
    for (const article of topLevelArticles()) {
      automationHeartbeat('reply');
      if (!isVisible(article)) continue;
      visibleArticles += 1;
      const tweetId = getTweetId(article);
      if (!tweetId) { noteSkip('', '无法识别帖子 ID', { log: false }); continue; }
      if (fullReplyWasVisited(tweetId)) { noteSkip(tweetId, '已访问/已处理', { log: false }); continue; }
      if (isPromotedArticle(article)) { noteSkip(tweetId, '广告帖子', { log: false }); continue; }
      if (!getPostText(article)) { noteSkip(tweetId, '无正文', { log: false }); continue; }
      if (!authorHandle(article)) { noteSkip(tweetId, '无法识别作者'); continue; }
      if (isOwnPost(article)) { noteSkip(tweetId, '自己的帖子', { log: false }); continue; }
      // 语言/排除跳过不进永久集合：改设置后同一帖子会被重新考虑，
      // 日志用 fullReplySkipLogged 去重，避免每轮 tick 重复刷屏。
      const exclusionReason = fullReplyExclusionReason(article);
      if (exclusionReason) {
        noteSkip(tweetId, exclusionReason);
        continue;
      }
      const languageCheck = automaticReplyLanguageCheck(article);
      if (!languageCheck.allowed) {
        noteSkip(tweetId, `检测语言 ${languageCheck.detected?.name || '其他/无法识别'}（${languageCheck.category}，来源 ${languageCheck.detected?.source || 'unknown'}），已勾选 ${languageCheck.selected.join('/') || '无'}`);
        continue;
      }
      if (shouldSkipBlockedAutomation(article, '全自动回复')) {
        noteSkip(tweetId, '作者命中屏蔽名单', { log: false });
        continue;
      }
      eligibleArticles += 1;
      eligibleCandidates.push({ article, tweetId, score: articleReplyPriority(article) });
    }
    // 按热度/新帖/评论少排序后逐个核对是否已处理，取最高分未处理帖。
    eligibleCandidates.sort((a, b) => b.score - a.score);
    for (const { article, tweetId } of eligibleCandidates) {
      automationHeartbeat('reply');
      const [replyDone, draftDone] = await Promise.all([isDone(tweetId, 'reply'), isDone(tweetId, 'draft')]);
      if (replyDone || draftDone) {
        alreadyHandledArticles += 1;
        rememberFullReplyVisited(tweetId);
        continue;
      }

      const nextFlow = {
        tweetId: String(tweetId),
        postUrl: statusUrlForArticle(article, tweetId),
        returnScrollY: Math.max(0, Number(window.scrollY) || 0),
        phase: 'opening',
        createdAt: Date.now(),
        scrollComments: Math.random() < 0.52,
        commentScrollCount: randomBetween(1, 3),
        likeOrder: 'after',
        commentCount: 0,
      };
      saveFullReplyFlow(nextFlow);
      await waitFullAutoStep('打开帖子');
      if (!pageAutomation.autoReplyFull) return false;
      location.assign(nextFlow.postUrl);
      return true;
    }

    if (Date.now() - fullReplyScanDiagnosticAt >= 15000) {
      fullReplyScanDiagnosticAt = Date.now();
      const skipSummary = Object.entries(skipReasons)
        .map(([reason, count]) => `${reason}×${count}`).join('，') || '无';
      bridgeSend('XEE_LOG', { line: `全自动回复扫描状态：视口内帖子 ${visibleArticles} 条，符合基础条件 ${eligibleArticles} 条，已处理/已回复 ${alreadyHandledArticles} 条，跳过原因：${skipSummary}` });
    }
    if (Date.now() >= nextFullReplyHomeScrollAt) {
      // Use an immediate scroll here: the reply scan ticks frequently, and repeated
      // smooth-scroll requests can keep restarting the animation without advancing X's feed.
      scrollTimelineBy(randomBetween(520, Math.max(650, Math.round(window.innerHeight * 0.82))), 'auto');
      nextFullReplyHomeScrollAt = Date.now() + randomBetween(1500, 2200);
    }
    return false;
  }

  const FOLLOW_FLOW_STORAGE_KEY = 'xee-auto-follow-flow-v3';
  const FOLLOW_PROFILE_CACHE_KEY = 'xee-auto-follow-profile-cache-v1';
  const FOLLOW_PROFILE_CACHE_TTL_MS = 15 * 60 * 1000;
  const FOLLOW_MAX_PROCESSED = 2000;
  const FOLLOW_MAX_SEEDS = 80;
  const FOLLOW_MAX_EXPANSION_PER_SEED = 40;
  const FOLLOW_FOLLOWER_PAGE_SIZE = 100;
  const FOLLOW_IDLE_RETRY_MS = 45000;
  // 第一层种子池 = 自己的已认证关注者：每轮最多翻 5 页（每页 100 人）筛
  // 符合地区条件的蓝 V 作者作种子，游标保存在 flow 中，队列空了继续筛
  // 下一批；全池翻完仍无合格种子时才走关键词搜索兜底，且 10 分钟内不
  // 重复全池扫描（期间直接搜索，到期后先回种子池复查）。
  const FOLLOW_OWN_SEED_MAX_PAGES = 5;
  const FOLLOW_OWN_SEED_BATCH = 20;
  const FOLLOW_OWN_SEED_NONE_RETRY_MS = 10 * 60 * 1000;
  // 简介含回关/互关关键词的账号优先，刷粉/广告类简介直接跳过；
  // 粉丝上限、关注上限及关注/粉丝比例均可在自动化设置中调整。
  const FOLLOW_MUTUAL_BIO_RE = /フォロバ|ブルバ|相互|互关|互關|回关|回關|follow\s*back|followback|f4f|follow4follow|folback/i;
  const FOLLOW_SPAM_BIO_RE = /onlyfans|cash\s*app|telegram\s*[:：]|whatsapp\s*[:：]|wechat\s*[:：]|刷粉|买粉|買粉|代刷|免费领|免費領|点击领取|點擊領取|投资理财|投資理財|加密币|加密幣|博彩/i;

  function followFilters() {
    const maxRaw = Number(settings.followMaxFollowers);
    const maxFollowers = Number.isFinite(maxRaw) && maxRaw >= 1
      ? Math.min(1000000, Math.floor(maxRaw)) : 2000;
    const followingMaxRaw = Number(settings.followMaxFollowing);
    const maxFollowing = Number.isFinite(followingMaxRaw) && followingMaxRaw >= 1
      ? Math.min(1000000, Math.floor(followingMaxRaw)) : 2000;
    const ratioRaw = Number(settings.followMinRatioPercent);
    const minRatioPercent = Number.isFinite(ratioRaw) && ratioRaw >= 0
      ? Math.min(1000, ratioRaw) : 85;
    const rawRegion = settings.followRegion;
    const region = Array.isArray(rawRegion) ? rawRegion.filter((code) => ['zh', 'ja', 'en'].includes(code))
      : rawRegion === 'all' || !rawRegion ? ['zh', 'ja', 'en']
        : ['zh', 'ja', 'en'].includes(rawRegion) ? [rawRegion] : ['zh', 'ja', 'en'];
    return { maxFollowers, maxFollowing, minRatioPercent, minRatio: minRatioPercent / 100, region };
  }

  function followRegionOf(profile) {
    const language = String(profile?.language || '').toLowerCase();
    if (/^zh(?:[-_]|$)/.test(language)) return 'zh';
    if (/^ja(?:[-_]|$)/.test(language)) return 'ja';
    if (/^en(?:[-_]|$)/.test(language)) return 'en';
    if (/^ja(?:panese)?$/i.test(language)) return 'ja';
    if (/^zh(?:inese)?$/i.test(language)) return 'zh';
    if (/^en(?:glish)?$/i.test(language)) return 'en';
    if (language) return '';
    const sample = `${profile?.name || ''} ${profile?.description || ''}`;
    if (/[\u3040-\u30ff\u31f0-\u31ff]/u.test(sample)) return 'ja';
    const cjkCount = (sample.match(/[\u3400-\u9fff]/gu) || []).length;
    const latinCount = (sample.match(/[A-Za-z]/gu) || []).length;
    if (cjkCount > latinCount) return 'zh';
    if (latinCount > 0) return 'en';
    return '';
  }

  function followFilterSummary() {
    const { maxFollowers, maxFollowing, minRatioPercent, region } = followFilters();
    const regionNames = { zh: '中文', ja: '日文', en: '英文' };
    const regionLabel = region.map((code) => regionNames[code]).join('/') || '未选择地区';
    return `${regionLabel}、蓝 V、粉丝 < ${maxFollowers}、关注数 ≤ ${maxFollowing} 且 ≥ 粉丝的 ${minRatioPercent}%`;
  }

  function validHandle(value) {
    const handle = String(value || '').replace(/^@/, '').trim().toLowerCase();
    return /^[a-z0-9_]{1,15}$/.test(handle) ? handle : '';
  }

  function evaluateFollowCandidate(profile) {
    if (!profile || !profile.handle) return { ok: false, reason: 'profile-unavailable' };
    if (!profile.verified) return { ok: false, reason: 'not-blue-v', log: '未检测到蓝 V' };
    if (/organization|government/i.test(String(profile.verifiedType || ''))) {
      return { ok: false, reason: 'not-verified-individual', log: '不是个人蓝 V' };
    }
    if (profile.protected) return { ok: false, reason: 'protected', log: '受保护账号无法自动关注' };
    const filters = followFilters();
    const candidateRegion = followRegionOf(profile);
    if (!filters.region.includes(candidateRegion)) {
      const name = { zh: '中文', ja: '日文', en: '英文' }[candidateRegion] || '无法识别';
      return { ok: false, reason: 'region-mismatch', log: `博主语言为${name}，不符合已选地区筛选` };
    }
    const followers = Number(profile.followers);
    const following = Number(profile.following);
    if (!Number.isFinite(followers) || !Number.isFinite(following) || followers < 1) {
      return { ok: false, reason: 'no-follower-data', log: '缺少粉丝数据' };
    }
    if (followers >= filters.maxFollowers) {
      return { ok: false, reason: 'followers-too-many', log: `粉丝数 ${followers} 不少于 ${filters.maxFollowers}` };
    }
    if (following > filters.maxFollowing) {
      return { ok: false, reason: 'following-too-many', log: `关注数 ${following} 超过 ${filters.maxFollowing}` };
    }
    if (following < followers * filters.minRatio) {
      const ratio = Math.round((following / followers) * 100);
      return { ok: false, reason: 'ratio-too-low', log: `关注/粉丝比例 ${ratio}% 低于 ${filters.minRatioPercent}%` };
    }
    if (FOLLOW_SPAM_BIO_RE.test(String(profile.description || ''))) {
      return { ok: false, reason: 'spam-bio', log: '简介疑似刷粉或广告' };
    }
    return { ok: true, reason: '', mutual: FOLLOW_MUTUAL_BIO_RE.test(String(profile.description || '')) };
  }

  // 种子作者的筛选只看个人蓝 V + 已选地区（+非受保护/非广告简介）：
  // 粉丝数、关注数与比例上限是「要关注的目标」的条件，不该把日区大作者
  // 挡在种子池外——裂变正是进他的认证粉丝列表里找符合条件的目标。
  function evaluateFollowSeed(profile) {
    if (!profile || !profile.handle) return { ok: false, reason: 'profile-unavailable' };
    if (!profile.verified) return { ok: false, reason: 'not-blue-v', log: '未检测到蓝 V' };
    if (/organization|government/i.test(String(profile.verifiedType || ''))) {
      return { ok: false, reason: 'not-verified-individual', log: '不是个人蓝 V' };
    }
    if (profile.protected) return { ok: false, reason: 'protected', log: '受保护账号无法作种子' };
    const candidateRegion = followRegionOf(profile);
    if (!followFilters().region.includes(candidateRegion)) {
      const name = { zh: '中文', ja: '日文', en: '英文' }[candidateRegion] || '无法识别';
      return { ok: false, reason: 'region-mismatch', log: `博主语言为${name}，不符合已选地区筛选` };
    }
    if (FOLLOW_SPAM_BIO_RE.test(String(profile.description || ''))) {
      return { ok: false, reason: 'spam-bio', log: '简介疑似刷粉或广告' };
    }
    return { ok: true, reason: '' };
  }

  let followProfileCache = null;

  function loadFollowProfileCache() {
    if (followProfileCache) return followProfileCache;
    followProfileCache = new Map();
    try {
      const raw = JSON.parse(sessionStorage.getItem(FOLLOW_PROFILE_CACHE_KEY) || 'null');
      if (raw && typeof raw === 'object') {
        for (const [handle, entry] of Object.entries(raw)) {
          if (entry && typeof entry.ts === 'number' && Date.now() - entry.ts < FOLLOW_PROFILE_CACHE_TTL_MS) {
            followProfileCache.set(handle, entry);
          }
        }
      }
    } catch (_) {}
    return followProfileCache;
  }

  function persistFollowProfileCache() {
    if (!followProfileCache) return;
    try {
      const out = {};
      const entries = Array.from(followProfileCache.entries())
        .sort((a, b) => Number(b[1]?.ts || 0) - Number(a[1]?.ts || 0))
        .slice(0, 400);
      for (const [handle, entry] of entries) out[handle] = entry;
      sessionStorage.setItem(FOLLOW_PROFILE_CACHE_KEY, JSON.stringify(out));
    } catch (_) {}
  }

  function cachedFollowProfile(handle) {
    const cache = loadFollowProfileCache();
    const entry = cache.get(handle);
    if (!entry) return null;
    if (Date.now() - Number(entry.ts || 0) > FOLLOW_PROFILE_CACHE_TTL_MS) {
      cache.delete(handle);
      return null;
    }
    return entry.profile || null;
  }

  async function fetchFollowProfile(handle, { force = false } = {}) {
    const normalized = validHandle(handle);
    if (!normalized) return null;
    if (!force) {
      const cached = cachedFollowProfile(normalized);
      if (cached) return cached;
    }
    const response = await requestBridge('XEE_FX_PROFILE', { handle: normalized }, 20000);
    const profile = response?.ok ? response.profile : null;
    if (!profile || !validHandle(profile.handle)) return null;
    const cache = loadFollowProfileCache();
    cache.set(validHandle(profile.handle), { ts: Date.now(), profile });
    persistFollowProfileCache();
    return profile;
  }

  async function fetchFollowFollowers(handle, count = FOLLOW_FOLLOWER_PAGE_SIZE, cursor = '') {
    const normalized = validHandle(handle);
    if (!normalized) return null;
    const response = await requestBridge('XEE_FX_FOLLOWERS', { handle: normalized, count, cursor: cursor || '' }, 20000);
    if (!response?.ok || !Array.isArray(response.users)) return null;
    const cache = loadFollowProfileCache();
    const now = Date.now();
    const users = [];
    for (const user of response.users) {
      const profileHandle = validHandle(user?.handle);
      if (!profileHandle) continue;
      const profile = { ...user, handle: profileHandle };
      cache.set(profileHandle, { ts: now, profile });
      users.push(profile);
    }
    persistFollowProfileCache();
    return { users, cursor: response.cursor || null };
  }

  function readFollowFlow() {
    try {
      const flow = JSON.parse(sessionStorage.getItem(FOLLOW_FLOW_STORAGE_KEY) || 'null');
      return flow && typeof flow === 'object' ? flow : null;
    } catch (_) { return null; }
  }

  function saveFollowFlow(flow) {
    // 功能已关闭时不再写回存储：运行中的旧流程在退出前可能还会 save，
    // 若写回，重新开启时会恢复陈旧的 seed-page/discover-search 流程。
    if (!pageAutomation.autoFollowFull) {
      try { sessionStorage.removeItem(FOLLOW_FLOW_STORAGE_KEY); } catch (_) {}
      updateAutomationStatus();
      return;
    }
    if (flow && typeof flow === 'object') flow.updatedAt = Date.now();
    try { sessionStorage.setItem(FOLLOW_FLOW_STORAGE_KEY, JSON.stringify(flow)); } catch (_) {}
    automationHeartbeat('follow');
    updateAutomationStatus();
  }

  function clearFollowFlow() {
    try { sessionStorage.removeItem(FOLLOW_FLOW_STORAGE_KEY); } catch (_) {}
    updateAutomationStatus();
  }

  function normalizeFollowFlow(flow) {
    const safe = flow && typeof flow === 'object' ? flow : {};
    if (!Array.isArray(safe.seeds)) safe.seeds = [];
    if (!Array.isArray(safe.processed)) safe.processed = [];
    if (!Array.isArray(safe.followed)) safe.followed = [];
    if (!Array.isArray(safe.failedSeeds)) safe.failedSeeds = [];
    // If auto-follow starts while already on a seed's followers page, that page
    // must not become the return target. Otherwise each exhausted pass returns
    // to the same URL and re-processes the same seed forever.
    const currentSeed = seedFollowersPageHandle();
    let returnPath = '';
    try { returnPath = new URL(String(safe.returnUrl || ''), location.origin).pathname; } catch (_) {}
    const hasUsableReturnUrl = typeof safe.returnUrl === 'string' && safe.returnUrl
      && !/^\/[A-Za-z0-9_]{1,15}\/(?:verified_followers|followers)\/?$/i.test(returnPath);
    if (!hasUsableReturnUrl) {
      safe.returnUrl = currentSeed ? `${location.origin}/home` : location.href;
    }
    if (typeof safe.phase !== 'string' || !safe.phase) safe.phase = 'idle';
    if (typeof safe.phaseHandle !== 'string') safe.phaseHandle = '';
    if (!Number(safe.phaseStartedAt)) safe.phaseStartedAt = 0;
    if (!Number(safe.scrollAttempts)) safe.scrollAttempts = 0;
    if (!Number(safe.nextAllowedAt)) safe.nextAllowedAt = 0;
    if (!Number(safe.lastFollowAt)) safe.lastFollowAt = 0;
    if (!Number(safe.seedEnteredAt)) safe.seedEnteredAt = 0;
    // 第一层种子池（自己的已认证关注者）的翻页游标与「全池无合格」冷却。
    if (typeof safe.ownSeedCursor !== 'string') safe.ownSeedCursor = '';
    if (!Number(safe.ownSeedNoneUntil)) safe.ownSeedNoneUntil = 0;
    safe.version = 3;
    safe.kind = 'fission';
    return safe;
  }

  function createFollowFlow() {
    const returnUrl = seedFollowersPageHandle()
      ? `${location.origin}/home`
      : location.href;
    return normalizeFollowFlow({
      version: 3,
      kind: 'fission',
      returnUrl,
      seeds: [],
      processed: [],
      followed: [],
      failedSeeds: [],
      phase: 'idle',
      phaseHandle: '',
      phaseStartedAt: 0,
      scrollAttempts: 0,
      seedEnteredAt: 0,
      ownSeedCursor: '',
      ownSeedNoneUntil: 0,
      nextAllowedAt: 0,
      lastFollowAt: 0,
      lastResult: '',
    });
  }

  function safeFollowReturnUrl(flow) {
    try {
      const url = new URL(String(flow?.returnUrl || '/home'), location.origin);
      return url.origin === location.origin ? url.href : `${location.origin}/home`;
    } catch (_) { return `${location.origin}/home`; }
  }

  function followWasProcessed(flow, handle) {
    const normalized = validHandle(handle);
    if (!normalized) return false;
    return (Array.isArray(flow?.processed) ? flow.processed : [])
      .some((item) => validHandle(item?.handle || item) === normalized);
  }

  function markFollowProcessed(flow, handle, result) {
    const normalized = validHandle(handle);
    if (!normalized) return;
    const list = (Array.isArray(flow.processed) ? flow.processed : [])
      .filter((item) => validHandle(item?.handle || item) !== normalized);
    list.push({ handle: normalized, result: String(result || ''), at: Date.now() });
    flow.processed = list.slice(-FOLLOW_MAX_PROCESSED);
  }

  function isFollowUserSearchPage() {
    return location.pathname === '/search'
      && new URLSearchParams(location.search).get('f') === 'user';
  }

  function seedFollowersPageHandle() {
    const match = location.pathname.match(/^\/([A-Za-z0-9_]{1,15})\/(?:verified_followers|followers)\/?$/);
    if (!match) return '';
    const handle = match[1].toLowerCase();
    return RESERVED_PROFILE_HANDLES.has(handle) ? '' : handle;
  }

  // 自己的已认证关注者是第一层种子池（经接口翻页筛选，不在页面上滚动
  // 扫描）；要关注的目标在种子作者的认证粉丝列表里找。停在自己页面时
  // 从种子池选出符合地区条件的作者后导航去他的认证粉丝列表。
  function isOwnSeedPageHandle(handle) {
    const normalized = validHandle(handle);
    return Boolean(normalized && ownHandleSet().has(normalized));
  }

  function profilePageHandle() {
    const match = location.pathname.match(/^\/([A-Za-z0-9_]{1,15})\/?$/);
    if (!match) return '';
    const handle = match[1].toLowerCase();
    return RESERVED_PROFILE_HANDLES.has(handle) ? '' : handle;
  }

  function navigateForFollow(path, flow) {
    const url = new URL(path, location.origin).href;
    if (flow) {
      flow.phaseStartedAt = Date.now();
      flow.scrollAttempts = 0;
      saveFollowFlow(flow);
    }
    try { location.assign(url); }
    catch (_) { location.href = url; }
  }

  function followButtonIsAlreadyHandled(button) {
    if (!button) return false;
    if (button.getAttribute('aria-pressed') === 'true') return true;
    const testId = String(button.getAttribute('data-testid') || '').toLowerCase();
    const label = `${button.getAttribute('aria-label') || ''} ${button.getAttribute('title') || ''} ${button.textContent || ''}`.toLowerCase();
    return /unfollow|following|pending|requested|follow[_-]?request/.test(testId)
      || /\b(following|requested|pending|unfollow|follow request sent|request pending)\b|フォロー中|申請中|팔로우 중|요청됨|已关注|已關注|关注中|關注中|正在关注|正在關注|已发送关注请求|已送出關注要求|待处理|待處理/.test(label);
  }

  function isFollowControl(button) {
    if (!button) return false;
    const testId = String(button.getAttribute('data-testid') || '').trim();
    if (/(?:^|[-_:/.])(?:unfollow|following|follow(?:[-_]?back)?|requested|pending)(?:[-_:/.]*button)?(?:[-_:/.]|$)/i.test(testId)) return true;
    const label = `${button.getAttribute('aria-label') || ''} ${button.getAttribute('title') || ''} ${button.textContent || ''}`
      .replace(/\s+/g, ' ').trim();
    return /^(?:follow(?:\s+back)?|unfollow|following|requested|pending|回关|回關|关注|關注|已关注|已關注|关注中|關注中|正在关注|正在關注|待处理|待處理|フォロー(?:バック)?|팔로우(?:백)?)(?:\s|$|@)/i.test(label);
  }

  function isFollowBackControl(button) {
    if (!button) return false;
    const label = `${button.getAttribute('data-testid') || ''} ${button.getAttribute('aria-label') || ''} ${button.getAttribute('title') || ''} ${button.textContent || ''}`;
    return /follow[\s_-]*back|回关|回關|フォローバック|팔로우백/i.test(label);
  }

  function followButtonForUserCard(container) {
    if (!container?.querySelectorAll) return null;
    return Array.from(container.querySelectorAll('button, [role="button"], a[role="button"]'))
      .find(isFollowControl) || null;
  }

  function followButtonCanBeClicked(button) {
    return Boolean(button && !button.disabled && button.getAttribute('aria-disabled') !== 'true'
      && !followButtonIsAlreadyHandled(button));
  }

  function userNameRegions(container) {
    if (!container?.querySelectorAll) return [];
    const selector = '[data-testid="User-Name"], [data-testid="UserName"]';
    return [
      ...(container.matches?.(selector) ? [container] : []),
      ...Array.from(container.querySelectorAll(selector)),
    ];
  }

  function profileLinksForUserCard(container) {
    const regions = userNameRegions(container);
    const skipOwn = (link) => !link.closest?.('.xee-ai-panel, .xee-leaderboard, .xee-toast, .xee-automation-status');
    const candidates = regions.length
      ? regions.flatMap((region) => [
        ...(region.matches?.('a[href]') ? [region] : []),
        ...Array.from(region.querySelectorAll('a[href]')),
      ]).filter(skipOwn)
      : Array.from(container?.querySelectorAll?.('a[href]') || [])
        .filter((link) => skipOwn(link) && !link.closest('[data-testid="UserDescription"]'));
    return candidates.filter((link) => handleFromProfileHref(link.getAttribute('href') || ''));
  }

  function userHandlesIn(container) {
    return Array.from(new Set(profileLinksForUserCard(container)
      .map((link) => handleFromProfileHref(link.getAttribute('href') || ''))
      .filter(Boolean)));
  }

  function isXBlueColor(value) {
    const color = String(value || '').trim().toLowerCase();
    let red;
    let green;
    let blue;
    const hex = color.match(/^#([\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/i);
    if (hex) {
      let digits = hex[1];
      if (digits.length === 3 || digits.length === 4) digits = digits.slice(0, 3).split('').map((part) => part + part).join('');
      red = parseInt(digits.slice(0, 2), 16);
      green = parseInt(digits.slice(2, 4), 16);
      blue = parseInt(digits.slice(4, 6), 16);
    } else {
      const rgb = color.match(/^rgba?\(\s*(\d+(?:\.\d+)?)\s*[, ]\s*(\d+(?:\.\d+)?)\s*[, ]\s*(\d+(?:\.\d+)?)/i);
      if (!rgb) return false;
      red = Number(rgb[1]);
      green = Number(rgb[2]);
      blue = Number(rgb[3]);
    }
    const max = Math.max(red, green, blue);
    const min = Math.min(red, green, blue);
    const delta = max - min;
    if (!delta || blue < 135) return false;
    let hue;
    if (max === red) hue = 60 * (((green - blue) / delta) % 6);
    else if (max === green) hue = 60 * ((blue - red) / delta + 2);
    else hue = 60 * ((red - green) / delta + 4);
    if (hue < 0) hue += 360;
    return hue >= 190 && hue <= 225 && delta / max >= 0.35;
  }

  function userCardHasBlueVerification(container) {
    if (!container?.querySelectorAll) return false;
    const regions = userNameRegions(container);
    // Search the name region first, then the one-user card because X may move
    // the accessible badge outside the User-Name wrapper on some surfaces.
    const roots = Array.from(new Set([...regions, container].filter(Boolean)));
    const selector = '[data-testid*="verified" i], svg[aria-label], [aria-label*="verified" i], [aria-label*="认证" i], [aria-label*="認證" i], [aria-label*="验证" i], [aria-label*="驗證" i], [title*="verified" i], [title*="认证" i], [title*="認證" i], [title*="验证" i], [title*="驗證" i]';
    const candidates = roots.flatMap((region) => [
      ...(region.matches?.(selector) ? [region] : []),
      ...Array.from(region.querySelectorAll(selector)),
    ]);
    for (const candidate of candidates) {
      const testId = String(candidate.getAttribute('data-testid') || '').trim();
      const ariaLabel = String(candidate.getAttribute('aria-label') || '').trim();
      const signal = [testId, ariaLabel, candidate.getAttribute('title')]
        .filter(Boolean).join(' ').toLowerCase();
      if (!/(?:verified|verification|认证|認證|验证|驗證)/i.test(signal)) continue;
      if (/(?:organization|government|机构|機構|組織|政府)/i.test(signal)) continue;

      // Current X blue badges use this accessible marker (including localized
      // labels such as "认证账号"). The SVG inherits its color, so no explicit
      // fill attribute is required for this stable semantic identifier.
      if (/^icon-verified$/i.test(testId)) return true;

      const colorNodes = [candidate, ...Array.from(candidate.querySelectorAll('svg, path'))];
      for (const node of colorNodes) {
        let style = null;
        try { style = window.getComputedStyle?.(node) || null; } catch (_) {}
        const colors = [
          style?.color,
          style?.fill,
          style?.stroke,
          node.getAttribute?.('fill'),
          node.getAttribute?.('stroke'),
          node.style?.color,
          node.style?.fill,
          node.style?.stroke,
        ];
        if (colors.some(isXBlueColor)) return true;
      }
    }
    return false;
  }

  function primaryProfileLinkForUserCard(container, handle) {
    const links = profileLinksForUserCard(container)
      .filter((link) => handleFromProfileHref(link.getAttribute('href') || '') === handle);
    if (!links.length) return null;
    const score = (link) => {
      const text = String(link.innerText || link.textContent || '').replace(/\s+/g, ' ').trim();
      let value = 0;
      if (text) value += 4;
      if (text && !text.startsWith('@')) value += 6;
      if (link.closest('[data-testid="User-Name"], [data-testid="UserName"]')) value += 8;
      if (link.querySelector('img')) value -= 3;
      return value;
    };
    return links.slice().sort((a, b) => score(b) - score(a))[0] || null;
  }

  function collectUserSearchCards() {
    const cards = new Map();
    const addCard = (handle, link, container) => {
      if (!handle || !link || !container || !userHandlesIn(container).includes(handle)) return;
      const nameText = userNameRegions(container).map((node) => node.innerText || node.textContent || '').join(' ');
      const quickRegion = /[\u3040-\u30ff\u31f0-\u31ff]/u.test(nameText) ? 'ja' : '';
      const candidate = { handle, link, container, nameText, quickRegion };
      const score = (item) => {
        const button = followButtonForUserCard(item.container);
        return (isVisible(item.container) ? 8 : 0)
          + (button ? 2 : 0)
          + (button && isVisible(button) ? 4 : 0)
          + (item.container.matches?.('[data-testid="UserCell"]') ? 1 : 0);
      };
      const previous = cards.get(handle);
      if (!previous || score(candidate) > score(previous)) cards.set(handle, candidate);
    };

    // X's user cards provide a stable UserCell boundary. Resolve only the
    // handle in the card's name region so links in a bio cannot steal its
    // Follow button.
    const userCells = Array.from(document.querySelectorAll('[data-testid="UserCell"]'));
    for (const container of userCells) {
      const links = profileLinksForUserCard(container);
      const handles = Array.from(new Set(links.map((link) => handleFromProfileHref(link.getAttribute('href') || '')).filter(Boolean)));
      if (handles.length === 1) addCard(handles[0], primaryProfileLinkForUserCard(container, handles[0]), container);
    }

    // Some X surfaces no longer mark user rows as UserCell. Start from each
    // actual Follow control and walk upward only until its single-user row is
    // found. This is also much cheaper than walking every link through the
    // entire, potentially very large, followed-user list.
    const controls = Array.from(document.querySelectorAll('button, [role="button"], a[role="button"]'));
    for (const button of controls) {
      if (!isFollowControl(button) || button.closest('[data-testid="UserCell"]')) continue;
      let node = button.parentElement;
      for (let depth = 0; node && node !== document.body && depth < 10; depth += 1, node = node.parentElement) {
        const handles = userHandlesIn(node);
        if (handles.length !== 1) continue;
        const rowControls = Array.from(node.querySelectorAll('button, [role="button"], a[role="button"]')).filter(isFollowControl);
        if (rowControls.length !== 1 || !rowControls.includes(button)) continue;
        const link = primaryProfileLinkForUserCard(node, handles[0]);
        if (link) addCard(handles[0], link, node);
        break;
      }
    }
    return Array.from(cards.values());
  }

  function collectVisibleFollowCards() {
    return collectUserSearchCards().filter((result) => isVisible(followButtonForUserCard(result.container)));
  }

  function currentFollowCardForHandle(handle, fallbackContainer = null) {
    if (fallbackContainer?.isConnected && userHandlesIn(fallbackContainer).includes(handle)) {
      return { handle, container: fallbackContainer };
    }
    return collectUserSearchCards().find((result) => result.handle === handle) || null;
  }

  function followRateLimitMessageFromUi() {
    const messagePattern = /rate[ -]?limit|too many requests|try again later|please wait|temporarily (?:blocked|limited)|unable to follow|cannot follow|can't follow|follow limit|limite de solicitudes|demasiadas solicitudes|inténtalo de nuevo|trop de requêtes|limite de demandes|请求过多|请求过于频繁|請求過多|操作过于频繁|操作過於頻繁|稍后.*再试|稍後.*再試|暂时无法关注|暫時無法關注|关注.{0,12}(?:限制|频繁|无法|不能)|關注.{0,12}(?:限制|頻繁|無法|不能)|追蹤.{0,12}(?:限制|頻繁|無法)|リクエストが多すぎ|フォロー.{0,18}(?:制限|できません)|요청이 너무 많|팔로우.{0,18}(?:제한|할 수 없)/i;
    const notices = Array.from(document.querySelectorAll('[role="alert"], [data-testid*="toast" i], [data-testid*="notification" i], [data-testid*="Snackbar" i]'));
    for (const notice of notices) {
      const text = String(notice.innerText || notice.textContent || '').replace(/\s+/g, ' ').trim();
      if (text && messagePattern.test(text)) return text.slice(0, 120);
    }
    return '';
  }

  async function clickFollowButton(result, { fullAutomation = false } = {}) {
    automationHeartbeat('follow');
    const handle = String(result?.handle || '');
    const notConfirmed = { confirmed: false, clicked: false };
    if (!handle || (await syncFollowCooldownStatus()) > 0) return notConfirmed;
    // A basic visible-card pass must yield to full automation, and an in-flight
    // full-fission pass must stop if the user turned that mode off while waiting.
    if (Boolean(fullAutomation) !== Boolean(pageAutomation.autoFollowFull)) return notConfirmed;
    // The account list may virtualize/recycle rows while a cooldown check is
    // awaiting storage. Re-resolve by handle and verify the row still belongs
    // to this user immediately before clicking.
    let liveCard = currentFollowCardForHandle(handle, result?.container);
    if (!liveCard || !userHandlesIn(liveCard.container).includes(handle)) return notConfirmed;
    // This is the final guard shared by every automatic-follow path, whether
    // basic auto-follow is enabled or a full-fission flow has just been stopped.
    if (!userCardHasBlueVerification(liveCard.container)) {
      return { ...notConfirmed, skipped: 'unverified' };
    }
    // 先用紫色边框选中目标并滚动到可视区域，再读取并点击按钮。
    if (fullAutomation) {
      setAutomationStep('follow', 4);
      setFollowAutomationStatusNotice(`正在高亮并定位 @${handle} 的关注按钮…`, 12000);
    }
    try { liveCard.container.scrollIntoView?.({ block: 'center', behavior: 'smooth' }); } catch (_) {}
    const highlighted = highlightRelationCard(handle, { container: liveCard.container, smooth: true });
    if (highlighted) {
      await wait(480);
      if (Boolean(fullAutomation) !== Boolean(pageAutomation.autoFollowFull)) return notConfirmed;
      liveCard = currentFollowCardForHandle(handle, liveCard.container) || liveCard;
      if (!userHandlesIn(liveCard.container).includes(handle)) return notConfirmed;
    }
    let button = followButtonForUserCard(liveCard.container);
    if (!button || !isVisible(button)) {
      try { button?.scrollIntoView({ block: 'center', behavior: 'instant' }); } catch (_) {}
      if (!button || !isVisible(button)) return notConfirmed;
    }
    if (followButtonIsAlreadyHandled(button)) return { confirmed: true, clicked: false };
    if (!followButtonCanBeClicked(button)) return notConfirmed;
    const action = isFollowBackControl(button) ? '回关' : '关注';

    const context = { expiresAt: Date.now() + 20000, handle, status: 'pending', rateLimited: false };
    activeFollowRateContext = context;
    if (fullAutomation) {
      setAutomationStep('follow', 5);
      setFollowAutomationStatusNotice(`已点击${action} @${handle}，等待平台确认…`, 12000);
    }
    button.click();
    const end = Date.now() + 2400;
    while (Date.now() < end) {
      await wait(60);
      const uiMessage = followRateLimitMessageFromUi();
      if (uiMessage) {
        noteFollowRateLimit(uiMessage, context);
        return notConfirmed;
      }
      const currentCard = currentFollowCardForHandle(handle, liveCard.container);
      const updatedButton = followButtonForUserCard(currentCard?.container);
      if (followButtonIsAlreadyHandled(updatedButton)) {
        context.status = 'confirmed';
        return { confirmed: true, clicked: true, action };
      }
      button = updatedButton || button;
      if (context.rateLimited) return notConfirmed;
    }
    return notConfirmed;
  }

  function followIntervalDelay() {
    const interval = configuredTimeMs(settings.followIntervalMs, 250);
    return jitterDelay(Math.min(3600000, interval));
  }

  function shouldSkipFollowHumanPause() {
    const interval = configuredTimeMs(settings.followIntervalMs, 250);
    const configuredMaxPause = Number(settings.humanPauseMaxMs);
    const maxPause = Number.isFinite(configuredMaxPause) ? Math.max(10, configuredMaxPause) : 18000;
    return interval < maxPause;
  }

  function followPageCandidates(flow) {
    const candidates = [];
    let changed = false;
    const cards = collectUserSearchCards();
    for (const card of cards) {
      const handle = validHandle(card.handle);
      if (!handle || ownHandleSet().has(handle)) continue;
      if (followWasProcessed(flow, handle)) continue;
      if (Number(flow.profileFailures?.[handle]) >= 2) continue;
      // 允许已渲染但不在视口内的卡片进入候选：点击前会滚动到可视区域并高亮。
      if (!isRendered(card.container)) continue;
      const button = followButtonForUserCard(card.container);
      if (!button || !isRendered(button)) continue;
      if (followButtonIsAlreadyHandled(button)) {
        markFollowProcessed(flow, handle, 'already-following');
        changed = true;
        continue;
      }
      const cached = cachedFollowProfile(handle);
      const evaluation = cached ? evaluateFollowCandidate(cached) : null;
      candidates.push({
        handle,
        container: card.container,
        profile: cached || null,
        evaluation,
        blueV: userCardHasBlueVerification(card.container),
      });
    }
    if (changed) saveFollowFlow(flow);
    return { candidates, cardCount: cards.length };
  }

  function isSidebarCard(node) {
    return Boolean(node?.closest?.('aside, nav, [role="complementary"], [data-testid="sidebarColumn"], [data-testid="SideNav_AccountSwitcher_Button"]'));
  }

  function findUserCardContainerOnPage(handle) {
    const normalized = validHandle(handle);
    if (!normalized) return null;
    // 侧边栏「推荐关注」等区域的卡片不属于关系列表；如果把它当成目标，
    // scrollIntoView 会把页面突然拉回顶部，所以直接排除。
    const cards = collectUserSearchCards()
      .filter((result) => result.handle === normalized && !isSidebarCard(result.container));
    if (!cards.length) return null;
    // 虚拟列表里同一个账号可能同时存在多份卡片（旧位置残留 + 新渲染）。
    // 优先返回可视区域内且带有可点击关注/取关按钮的那一份。
    const score = (item) => {
      const button = followButtonForUserCard(item.container);
      return (isVisible(item.container) ? 8 : 0)
        + (isVisible(button) ? 6 : 0)
        + (button && followButtonCanBeClicked(button) ? 2 : 0)
        + (item.container.matches?.('[data-testid="UserCell"]') ? 1 : 0);
    };
    return cards.slice().sort((a, b) => score(b) - score(a))[0].container;
  }

  function pickWeightedFollowCandidate(candidates) {
    if (!candidates.length) return null;
    const weight = (candidate) => {
      let value = 1;
      if (candidate.evaluation?.ok) value += candidate.evaluation.mutual ? 6 : 2;
      else if (candidate.profile?.description && FOLLOW_MUTUAL_BIO_RE.test(candidate.profile.description)) value += 4;
      if (candidate.blueV) value += 1;
      return value;
    };
    const total = candidates.reduce((sum, candidate) => sum + weight(candidate), 0);
    let roll = Math.random() * total;
    for (const candidate of candidates) {
      roll -= weight(candidate);
      if (roll <= 0) return candidate;
    }
    return candidates[candidates.length - 1];
  }

  // 全自动关注裂变链：自己的已认证关注者（第一层种子池）→ 筛出符合地区
  // 条件的蓝 V 作者作种子 → 进他的认证粉丝列表关注符合条件的目标，新找到
  // 的合格作者入种子队列逐层继续；种子队列空了回自己的认证关注者筛下一
  // 批，全池无合格种子时才用关键词搜索兜底。不在自己页面滚动扫描。
  async function processFissionFollowFlow(flow) {
    automationHeartbeat('follow');
    if (!pageAutomation.autoFollowFull) return;
    if (followCooldownRemainingMs() > 0) return;
    if (Date.now() < Number(flow.nextAllowedAt || 0)) return;
    if ((await syncFollowCooldownStatus()) > 0) return;
    const cooldown = followCooldownRemainingMs();
    if (cooldown > 0) {
      flow.nextAllowedAt = Math.max(Number(flow.nextAllowedAt) || 0, Date.now() + cooldown);
      saveFollowFlow(flow);
      return;
    }

    if (isFollowUserSearchPage() && flow.phase === 'discover-search') {
      await processFollowDiscoverySearch(flow);
      return;
    }

    const seed = seedFollowersPageHandle();
    if (!seed) {
      if (flow.phase !== 'idle') {
        flow.phase = 'idle';
        flow.phaseHandle = '';
        flow.phaseStartedAt = 0;
        flow.seedEnteredAt = 0;
        saveFollowFlow(flow);
      }
      return;
    }

    if (isOwnSeedPageHandle(seed)) {
      // 自己的已认证关注者是第一层种子池：经接口翻页筛出符合地区条件的
      // 作者作种子，再导航去他的认证粉丝列表裂变；不在自己页面滚动扫描，
      // 自己账号本身不作种子。
      flow.seeds = flow.seeds.filter((handle) => !isOwnSeedPageHandle(handle));
      flow.phase = 'idle';
      flow.phaseHandle = '';
      flow.phaseStartedAt = 0;
      flow.seedEnteredAt = 0;
      flow.nextAllowedAt = 0;
      saveFollowFlow(flow);
      bridgeSend('XEE_LOG', { line: '全自动关注从自己的已认证关注者中筛选种子作者，前往其认证粉丝列表裂变' });
      setFollowAutomationStatusNotice('正在从自己的已认证关注者中筛选种子作者…', 12000);
      await maybeStartFissionFlow(flow);
      return;
    }

    const expectedSeed = validHandle(flow.phaseHandle);
    if (flow.phase === 'seed-page' && expectedSeed && expectedSeed !== seed) {
      // 当前页面不是流程记录的目标种子页：明确报错并离开，不在错误页面滚动。
      flow.phase = 'idle';
      flow.phaseHandle = '';
      flow.phaseStartedAt = 0;
      flow.seedEnteredAt = 0;
      flow.nextAllowedAt = Date.now() + jitterDelay(1200);
      saveFollowFlow(flow);
      bridgeSend('XEE_LOG', { line: `全自动关注目标种子为 @${expectedSeed}，当前页面 @${seed} 不匹配，已停止在当前页扫描` });
      setFollowAutomationStatusNotice(`当前页面不是目标种子 @${expectedSeed} 的关注者列表，正在重新前往…`, 8000);
      returnToFollowQueue(flow);
      return;
    }

    {
      const seedProfile = await fetchFollowProfile(seed).catch(() => null);
      const seedEvaluation = seedProfile && evaluateFollowSeed(seedProfile);
      if (!seedEvaluation?.ok) {
        if (!flow.failedSeeds.includes(seed)) flow.failedSeeds.push(seed);
        flow.seeds = flow.seeds.filter((handle) => validHandle(handle) !== seed);
        flow.phase = 'idle';
        flow.phaseHandle = '';
        flow.phaseStartedAt = 0;
        flow.seedEnteredAt = 0;
        flow.nextAllowedAt = Date.now() + jitterDelay(1200);
        saveFollowFlow(flow);
        bridgeSend('XEE_LOG', { line: `全自动关注跳过种子 @${seed}：${seedEvaluation?.log || '无法核实博主地区或个人蓝 V'}` });
        returnToFollowQueue(flow);
        return;
      }
    }

    if (flow.phase !== 'seed-page' || flow.phaseHandle !== seed) {
      flow.phase = 'seed-page';
      flow.phaseHandle = seed;
      flow.phaseStartedAt = Date.now();
      flow.seedEnteredAt = Date.now();
      flow.seedScrollHeight = 0;
      flow.seedScrollStableAt = 0;
      saveFollowFlow(flow);
    } else if (!flow.seedEnteredAt) {
      flow.seedEnteredAt = Date.now();
      saveFollowFlow(flow);
    }
    if (Date.now() - Number(flow.seedEnteredAt || Date.now()) < 800) return;
    if (!flow.seeds.includes(seed) && flow.seeds.length < FOLLOW_MAX_SEEDS) flow.seeds.push(seed);

    const { candidates, cardCount } = followPageCandidates(flow);
    // 被过滤掉的卡会被标记为已处理（返回 false），此时要继续尝试同页的其他候选，
    // 不能因为一个账号不符合条件就把整个种子页判定为已轮询完毕。
    let remaining = candidates.slice();
    while (remaining.length) {
      const chosen = pickWeightedFollowCandidate(remaining);
      if (!chosen) break;
      remaining = remaining.filter((item) => item !== chosen);
      const handled = await processFollowCandidate(flow, chosen);
      if (handled) return;
      if (followCooldownRemainingMs() > 0 || Date.now() < Number(flow.nextAllowedAt || 0)) {
        saveFollowFlow(flow);
        return;
      }
      if (pageAutomation.autoFollowFull !== true) return;
    }

    // 关注者页面刚打开时卡片可能尚未渲染；在超时窗口内先等待用户卡片出现，
    // 避免刚到页面就判定种子已处理完并立刻跳走。
    const elapsed = Date.now() - Number(flow.phaseStartedAt || Date.now());
    if (!cardCount && elapsed < 6000) {
      flow.nextAllowedAt = Date.now() + jitterDelay(900);
      saveFollowFlow(flow);
      return;
    }

    // Exhaust the current follower list before switching seeds. X lazy-loads rows
    // only as the list is scrolled; without this probe we abandoned each seed after
    // its initially rendered cards and never discovered the rest of the list.
    const now = Date.now();
    const root = document.scrollingElement;
    const pageHeight = Math.max(Number(root?.scrollHeight) || 0, Number(document.body?.scrollHeight) || 0);
    const scrollY = Number(window.scrollY) || 0;
    const viewportHeight = Number(window.innerHeight) || 0;
    if (Number(flow.seedScrollHeight || 0) !== pageHeight) {
      flow.seedScrollHeight = pageHeight;
      flow.seedScrollStableAt = now;
    }
    const atBottom = scrollY + viewportHeight >= pageHeight - 8;
    if (!atBottom) {
      scrollTimelineBy(Math.max(550, Math.round(viewportHeight * 0.8)), 'auto');
      flow.seedScrollStableAt = now;
      flow.nextAllowedAt = now + jitterDelay(900);
      saveFollowFlow(flow);
      return;
    }
    if (!Number(flow.seedScrollStableAt)) flow.seedScrollStableAt = now;
    if (now - Number(flow.seedScrollStableAt) < 3500) {
      flow.nextAllowedAt = now + jitterDelay(700);
      saveFollowFlow(flow);
      return;
    }

    // The bottom remained stable after lazy-load checks: switch to the next seed.
    if (!flow.failedSeeds.includes(seed)) flow.failedSeeds.push(seed);
    flow.failedSeeds = flow.failedSeeds.slice(-80);
    flow.phase = 'idle';
    flow.phaseHandle = '';
    flow.phaseStartedAt = 0;
    flow.seedEnteredAt = 0;
    flow.nextAllowedAt = Date.now() + jitterDelay(1800);
    saveFollowFlow(flow);
    returnToFollowQueue(flow);
  }

  function returnToFollowQueue(flow) {
    const target = safeFollowReturnUrl(flow);
    if (location.href === target) return;
    try { location.replace(target); }
    catch (_) { location.assign(`${location.origin}/home`); }
  }

  async function processFollowCandidate(flow, candidate) {
    automationHeartbeat('follow');
    const handle = validHandle(candidate?.handle);
    if (!handle) return false;
    if (ownHandleSet().has(handle) || followWasProcessed(flow, handle)) return false;

    // Japanese kana in the displayed name is a high-confidence, zero-network
    // region hint. Skip obvious mismatches locally; ambiguous names still go
    // through the full profile checks and configured follower/following limits.
    if (candidate.quickRegion && !followFilters().region.includes(candidate.quickRegion)) {
      markFollowProcessed(flow, handle, 'region-mismatch');
      logFollowSkip(handle, `名称特征为日文，不符合已选地区筛选`);
      saveFollowFlow(flow);
      return false;
    }
    let profile = candidate.profile;
    if (!profile) profile = await fetchFollowProfile(handle).catch(() => null);
    if (!profile) {
      // 无法读取粉丝/关注数据时不能核对筛选条件；记录失败次数，避免在同一次
      // 页面停留期间反复请求同一账号。
      flow.profileFailures = flow.profileFailures && typeof flow.profileFailures === 'object'
        ? flow.profileFailures : {};
      const attempts = (Number(flow.profileFailures[handle]) || 0) + 1;
      flow.profileFailures[handle] = attempts;
      if (!candidate.blueV || attempts >= 2) {
        markFollowProcessed(flow, handle, 'profile-unavailable');
        logFollowSkip(handle, '无法读取粉丝数据');
      }
      saveFollowFlow(flow);
      return false;
    }
    if (flow.profileFailures && flow.profileFailures[handle]) delete flow.profileFailures[handle];

    const evaluation = evaluateFollowCandidate(profile);
    if (!evaluation.ok) {
      markFollowProcessed(flow, handle, evaluation.reason || 'filtered');
      logFollowSkip(handle, evaluation.log || '不符合筛选条件');
      saveFollowFlow(flow);
      return false;
    }

    const container = candidate.container || findUserCardContainerOnPage(handle);
    if (!container) return false;

    setAutomationStep('follow', 3);
    setFollowAutomationStatusNotice(`正在核对 @${handle} 的粉丝数据并准备关注…`, 12000);
    const followResult = await clickFollowButton({ handle, container }, { fullAutomation: pageAutomation.autoFollowFull });
    if (followResult.skipped === 'unverified') {
      markFollowProcessed(flow, handle, 'unverified');
      logFollowSkip(handle, '未检测到蓝 V');
      saveFollowFlow(flow);
      return false;
    }
    if (!followResult.confirmed) {
      if (followCooldownRemainingMs() > 0) {
        flow.nextAllowedAt = Math.max(Date.now() + followCooldownRemainingMs(), Number(flow.nextAllowedAt) || 0);
        saveFollowFlow(flow);
        setAutomationStep('follow', 6);
      setFollowAutomationStatusNotice('平台触发关注冷却，自动关注已暂停', 5000);
        return false;
      }
      flow.nextAllowedAt = Date.now() + 1800;
      saveFollowFlow(flow);
      setAutomationStep('follow', 6);
      setFollowAutomationStatusNotice(`暂未确认对 @${handle} 的点击结果，将稍后重试`, 5000);
      return false;
    }

    markFollowProcessed(flow, handle, followResult.clicked ? 'followed' : 'already-following');
    if (followResult.clicked) {
      flow.followed = Array.from(new Set([...flow.followed, handle])).slice(-FOLLOW_MAX_PROCESSED);
      flow.lastFollowAt = Date.now();
      flow.nextAllowedAt = flow.lastFollowAt + followIntervalDelay();
      flow.lastResult = 'followed';
      const action = followResult.action || '关注';
      setAutomationStep('follow', 7);
      setFollowAutomationStatusNotice(`已${action}蓝 V 用户 @${handle}（已关注 ${flow.followed.length} 个，已检查 ${flow.processed.length} 个）`, 6500);
      await recordConfirmedFollow(handle).catch((error) => {
        bridgeSend('XEE_LOG', { line: `已确认${action} @${handle}，但今日关注统计更新失败：${error.message || String(error)}` });
      });
      bridgeSend('XEE_LOG', { line: `已确认${action}蓝 V 用户 @${handle}（${profile.followers} 粉丝 / ${profile.following} 关注${evaluation.mutual ? '，简介含回关关键词' : ''}）` });
      await recordAutomatedAction({ skipPause: shouldSkipFollowHumanPause() });

      if (pageAutomation.autoFollowFull) {
        // 裂变：刚关注的账号加入种子池，下一轮随机选择时可能从它的关注者继续。
        const asSeed = validHandle(handle);
        if (asSeed && flow.seeds.length < FOLLOW_MAX_SEEDS && !flow.seeds.includes(asSeed)) {
          flow.seeds.push(asSeed);
        }
      }
    } else {
      flow.lastResult = 'already-following';
      bridgeSend('XEE_LOG', { line: `用户 @${handle} 已处于关注状态，未重复操作` });
    }
    saveFollowFlow(flow);
    return true;
  }

  const FOLLOW_SEARCH_TERMS = {
    zh: ['中', '国', '人', '新', '生', '日', '上', '大', '我', '天'],
    ja: ['あ', 'い', 'う', 'え', 'お', 'か', 'き', 'く', 'け', 'こ', 'さ', 'し', 'す', 'せ', 'そ', 'の', 'は', 'に', 'と', 'が', '日', '本', '人', '東', '京', '生', '私'],
    en: ['a', 'e', 'i', 'o', 's', 't', 'n', 'r', 'h', 'l'],
  };

  function startFollowDiscoverySearch(flow) {
    const regions = followFilters().region;
    if (!regions.length) {
      flow.nextAllowedAt = Date.now() + jitterDelay(FOLLOW_IDLE_RETRY_MS);
      saveFollowFlow(flow);
      setFollowAutomationStatusNotice('请至少选择一个博主地区后再继续自动关注', 8000);
      return false;
    }
    const region = regions[Math.floor(Math.random() * regions.length)];
    const terms = FOLLOW_SEARCH_TERMS[region] || FOLLOW_SEARCH_TERMS.ja;
    const alternatives = terms.filter((candidate) => candidate !== flow.searchTerm);
    const termPool = alternatives.length ? alternatives : terms;
    const term = termPool[Math.floor(Math.random() * termPool.length)];
    const url = new URL('/search', location.origin);
    url.searchParams.set('q', term);
    url.searchParams.set('src', 'typed_query');
    url.searchParams.set('f', 'user');
    flow.returnUrl = url.href;
    flow.phase = 'discover-search';
    flow.phaseHandle = '';
    flow.searchStartedAt = Date.now();
    flow.searchScrollAt = 0;
    flow.searchTerm = term;
    flow.nextAllowedAt = 0;
    saveFollowFlow(flow);
    setAutomationStep('follow', 1);
    setFollowAutomationStatusNotice(`自己的已认证关注者中没有符合条件的种子，正在随机搜索「${term}」用户…`, 12000);
    try { location.assign(url.href); } catch (_) { location.href = url.href; }
    return true;
  }

  async function processFollowDiscoverySearch(flow) {
    automationHeartbeat('follow');
    if (!pageAutomation.autoFollowFull || !isFollowUserSearchPage()) return false;
    const elapsed = Date.now() - Number(flow.searchStartedAt || Date.now());
    const { candidates, cardCount } = followPageCandidates(flow);
    let remaining = candidates.slice();
    while (remaining.length) {
      const chosen = pickWeightedFollowCandidate(remaining);
      if (!chosen) break;
      remaining = remaining.filter((item) => item !== chosen);
      flow.lastResult = '';
      const handled = await processFollowCandidate(flow, chosen);
      if (handled) {
        if (flow.lastResult === 'followed') {
          // Immediately resume the Japanese seed/follower cascade after finding
          // and following a suitable account; search is only a fallback source.
          flow.phase = 'idle';
          flow.phaseHandle = '';
          flow.searchStartedAt = 0;
          flow.searchTerm = '';
          saveFollowFlow(flow);
        }
        return true;
      }
      if (followCooldownRemainingMs() > 0 || Date.now() < Number(flow.nextAllowedAt || 0)) return false;
      if (!pageAutomation.autoFollowFull) return false;
    }

    if (elapsed >= 18000) return startFollowDiscoverySearch(flow);
    if (!cardCount && elapsed < 5000) {
      flow.nextAllowedAt = Date.now() + jitterDelay(800);
      saveFollowFlow(flow);
      return false;
    }
    if (Date.now() >= Number(flow.searchScrollAt || 0)) {
      scrollTimelineBy(Math.max(480, Math.round(window.innerHeight * 0.72)));
      flow.searchScrollAt = Date.now() + jitterDelay(1400);
      saveFollowFlow(flow);
    }
    setFollowAutomationStatusNotice(`正在搜索「${flow.searchTerm || '日本語'}」的用户并筛选符合地区与蓝 V 条件的博主…`, 8000);
    return false;
  }

  function ownFollowHandle() {
    return validHandle(currentUserHandle())
      || validHandle(String(settings.ownHandles || '').split(/[\s,;]+/u)[0]);
  }

  // 第一层种子池补给：翻自己的已认证关注者列表，筛出符合已选地区条件的
  // 个人蓝 V 作者加入种子队列。游标保存在 flow 中分批推进，队列空了继续
  // 筛下一批；已在队列/已耗尽（failedSeeds）/自己账号一律跳过防重复。
  // 返回 { added, exhausted, failed }：exhausted 表示全池已翻完；
  // failed 表示接口失败（不等于没有合格种子，不能据此走搜索兜底）。
  async function replenishSeedsFromOwnVerifiedFollowers(flow) {
    if (Date.now() < Number(flow.ownSeedNoneUntil || 0)) {
      return { added: 0, exhausted: true, failed: false };
    }
    const own = ownFollowHandle();
    if (!own) return { added: 0, exhausted: false, failed: true };
    let added = 0;
    let scanned = 0;
    for (let page = 0; page < FOLLOW_OWN_SEED_MAX_PAGES; page += 1) {
      if (flow.seeds.length >= FOLLOW_MAX_SEEDS || added >= FOLLOW_OWN_SEED_BATCH) break;
      automationHeartbeat('follow');
      const list = await fetchFollowFollowers(own, FOLLOW_FOLLOWER_PAGE_SIZE, flow.ownSeedCursor || '')
        .catch(() => null);
      if (!list) {
        saveFollowFlow(flow);
        return { added, exhausted: false, failed: added === 0 };
      }
      scanned += list.users.length;
      for (const user of list.users) {
        if (flow.seeds.length >= FOLLOW_MAX_SEEDS || added >= FOLLOW_OWN_SEED_BATCH) break;
        const handle = validHandle(user?.handle);
        if (!handle || isOwnSeedPageHandle(handle)) continue;
        if (flow.seeds.includes(handle) || flow.failedSeeds.includes(handle)) continue;
        if (!evaluateFollowSeed({ ...user, handle }).ok) continue;
        flow.seeds.push(handle);
        added += 1;
      }
      flow.ownSeedCursor = list.cursor || '';
      saveFollowFlow(flow);
      if (!list.cursor) {
        // 全池翻完：游标归零，下次从头筛新一批（已耗尽种子靠 failedSeeds
        // 跳过）；本轮一个合格都没有则记冷却，期间才允许关键词搜索兜底。
        flow.ownSeedCursor = '';
        if (!added) flow.ownSeedNoneUntil = Date.now() + FOLLOW_OWN_SEED_NONE_RETRY_MS;
        saveFollowFlow(flow);
        if (added) {
          bridgeSend('XEE_LOG', { line: `裂变：从自己的已认证关注者中筛出 ${added} 个合格种子作者（本批扫描 ${scanned} 人）` });
        }
        return { added, exhausted: true, failed: false };
      }
    }
    if (added) {
      bridgeSend('XEE_LOG', { line: `裂变：从自己的已认证关注者中筛出 ${added} 个合格种子作者（本批扫描 ${scanned} 人）` });
    }
    saveFollowFlow(flow);
    return { added, exhausted: false, failed: false };
  }

  async function maybeStartFissionFlow(flow) {
    automationHeartbeat('follow');
    if (!pageAutomation.autoFollowFull) return false;
    if (followCooldownRemainingMs() > 0) return false;
    if (Date.now() < Number(flow.nextAllowedAt || 0)) return false;
    const currentSeedPage = seedFollowersPageHandle();
    // 已在种子作者的认证粉丝页时由 processFissionFollowFlow 处理；停在
    // 自己的已认证关注者页时从第一层种子池选种子并导航去他的列表。
    if (currentSeedPage && !isOwnSeedPageHandle(currentSeedPage)) return false;

    // 自己账号本身不作种子（旧版本残留的自己种子一并清掉）。
    flow.seeds = flow.seeds.filter((handle) => !isOwnSeedPageHandle(handle));
    let pool = flow.seeds.map((seed) => validHandle(seed)).filter((handle) =>
      handle && !isOwnSeedPageHandle(handle) && !flow.failedSeeds.includes(handle));
    if (!pool.length) {
      // 种子队列空：先回自己的已认证关注者筛下一批种子作者；只有全池
      // 没有符合条件的，才用关键词搜索兜底。接口失败/还没翻完则稍后
      // 继续筛，不提前搜索。
      const replenished = await replenishSeedsFromOwnVerifiedFollowers(flow);
      pool = flow.seeds.map((seed) => validHandle(seed)).filter((handle) =>
        handle && !isOwnSeedPageHandle(handle) && !flow.failedSeeds.includes(handle));
      if (!pool.length) {
        if (replenished.exhausted && !replenished.failed) {
          bridgeSend('XEE_LOG', { line: '自己的已认证关注者中没有符合条件的种子作者，改用关键词搜索兜底' });
          return startFollowDiscoverySearch(flow);
        }
        flow.nextAllowedAt = Date.now() + jitterDelay(replenished.failed ? 15000 : 1200);
        saveFollowFlow(flow);
        setFollowAutomationStatusNotice(replenished.failed
          ? '读取自己的已认证关注者失败，稍后重试筛选种子…'
          : '正在从自己的已认证关注者中筛选种子作者…', 8000);
        return false;
      }
    }

    const resumeSeed = flow.phase === 'seed-page' ? validHandle(flow.phaseHandle) : '';
    const seed = resumeSeed && !isOwnSeedPageHandle(resumeSeed) && !flow.failedSeeds.includes(resumeSeed)
      ? resumeSeed
      : validHandle(pool[Math.floor(Math.random() * pool.length)]);
    if (!seed) return false;
    {
      const seedProfile = await fetchFollowProfile(seed).catch(() => null);
      const seedEvaluation = seedProfile && evaluateFollowSeed(seedProfile);
      if (!seedEvaluation?.ok) {
        if (!flow.failedSeeds.includes(seed)) flow.failedSeeds.push(seed);
        flow.seeds = flow.seeds.filter((handle) => validHandle(handle) !== seed);
        flow.nextAllowedAt = Date.now() + jitterDelay(1200);
        saveFollowFlow(flow);
        bridgeSend('XEE_LOG', { line: `全自动关注不再选择种子 @${seed}：${seedEvaluation?.log || '无法核实地区或账号资料'}` });
        return false;
      }
    }
    flow.phase = 'seed-page';
    flow.phaseHandle = seed;
    flow.phaseStartedAt = Date.now();

    // 在跳转前用 FxTwitter 关注者列表给种子池补充更多合格蓝 V，
    // 供后续继续随机裂变（跳转后页面会卸载，无法等待请求）。
    const followerList = await fetchFollowFollowers(seed, FOLLOW_FOLLOWER_PAGE_SIZE).catch(() => null);
    if (followerList?.users?.length) {
      let added = 0;
      for (const user of followerList.users) {
        if (added >= FOLLOW_MAX_EXPANSION_PER_SEED) break;
        const handle = validHandle(user?.handle);
        if (!handle) continue;
        const evaluation = evaluateFollowSeed({ ...user, handle });
        if (!evaluation.ok) continue;
        if (flow.seeds.includes(handle) || flow.failedSeeds.includes(handle)) continue;
        flow.seeds.push(handle);
        added += 1;
        if (flow.seeds.length >= FOLLOW_MAX_SEEDS) break;
      }
      if (added) {
        flow.seeds = flow.seeds.slice(0, FOLLOW_MAX_SEEDS);
        bridgeSend('XEE_LOG', { line: `裂变：从 @${seed} 的关注者中补充 ${added} 个合格蓝 V 种子` });
      }
    }
    setAutomationStep('follow', 1);
    setFollowAutomationStatusNotice(`正在打开 @${seed} 的已验证关注者页面…`, 12000);
    navigateForFollow(`/${seed}/verified_followers`, flow);
    return true;
  }

  // --- 全自动关系操作：一键取关（关注列表中的非蓝 V）与一键回关（粉丝中的蓝 V） ---
  // 先用 FxTwitter 公开接口（/2/profile/{handle}/following|followers）枚举自己的
  // 关注/粉丝并筛选出待处理账号，再跳转到自己的对应列表页，逐个点击 X 官方
  // 关注/取关按钮。队列保存在 sessionStorage 中，刷新后继续；关闭开关即清空。
  const RELATION_FLOW_KEY = 'xee-auto-relation-flow-v1';
  const RELATION_MAX_ITEMS = 300;
  const RELATION_PAGE_SIZE = 100;
  // 逐页拉取关系列表，直到凑够本次运行上限（默认 50）或翻完上限页数。
  const RELATION_MAX_FETCH_PAGES = 40;
  const RELATION_VERIFY_TTL_MS = 10 * 60 * 1000;
  const RELATION_MAX_ATTEMPTS = 3;
  const RELATION_DEFAULT_PER_RUN = 50;
  const RELATION_SPECS = {
    unfollowNonBlueV: {
      label: '一键取关', verb: '取关', listPath: 'following', fetchKind: 'following',
      want: 'unfollow', targetIsBlue: false,
      empty: '关注列表中没有需要取关的非蓝 V 账号',
    },
    followBlueFollowers: {
      // 回关蓝 V 粉丝在自己的「认证账号粉丝」页面操作，与关注列表区分开。
      label: '一键回关', verb: '回关', listPath: 'verified_followers', fetchKind: 'followers',
      want: 'follow', targetIsBlue: true,
      empty: '认证账号粉丝中没有需要回关的蓝 V 账号',
    },
  };

  function relationRunLimit() {
    const raw = Number(settings.unfollowMaxPerRun);
    const limit = Number.isFinite(raw) && raw >= 1 ? Math.floor(raw) : RELATION_DEFAULT_PER_RUN;
    return Math.max(1, Math.min(5000, limit));
  }
  let relationFlow = null;

  function isBlueVCandidate(profile) {
    return Boolean(profile?.verified) && !/organization|government/i.test(String(profile?.verifiedType || ''));
  }

  // 只有「回关」（关注类操作）才受关注冷却限制；「取关」不等待、也不触发关注冷却。
  function relationSpecUsesFollowCooldown(spec) {
    return spec?.want === 'follow';
  }

  function relationFlowUsesFollowCooldown(flow) {
    return relationSpecUsesFollowCooldown(RELATION_SPECS[flow?.feature]);
  }

  function relationFeatureActive(feature) {
    return Boolean(RELATION_SPECS[feature]) && pageAutomation[feature] === true;
  }

  function activeRelationFeature() {
    if (pageAutomation.unfollowNonBlueV && pageAutomation.followBlueFollowers) {
      return relationFlow?.feature === 'followBlueFollowers' ? 'followBlueFollowers' : 'unfollowNonBlueV';
    }
    if (pageAutomation.unfollowNonBlueV) return 'unfollowNonBlueV';
    if (pageAutomation.followBlueFollowers) return 'followBlueFollowers';
    return '';
  }

  function normalizeRelationFlow(raw) {
    const flow = raw && typeof raw === 'object' ? raw : {};
    if (!RELATION_SPECS[flow.feature]) flow.feature = 'unfollowNonBlueV';
    if (!Array.isArray(flow.queue)) flow.queue = [];
    if (!Array.isArray(flow.processed)) flow.processed = [];
    if (!flow.verifiedAt || typeof flow.verifiedAt !== 'object') flow.verifiedAt = {};
    if (!flow.attempts || typeof flow.attempts !== 'object') flow.attempts = {};
    if (typeof flow.phase !== 'string' || !flow.phase) flow.phase = 'loading';
    if (typeof flow.lastError !== 'string') flow.lastError = '';
    if (typeof flow.ownHandle !== 'string') flow.ownHandle = '';
    if (!Number(flow.processedCount)) flow.processedCount = 0;
    if (!Number(flow.nextAllowedAt)) flow.nextAllowedAt = 0;
    if (typeof flow.limitReached !== 'boolean') flow.limitReached = false;
    if (typeof flow.listExhausted !== 'boolean') flow.listExhausted = false;
    if (!Number(flow.bottomStuck)) flow.bottomStuck = 0;
    if (!Number(flow.upwardPasses)) flow.upwardPasses = 0;
    return flow;
  }

  function readRelationFlow() {
    if (relationFlow) return relationFlow;
    try {
      const raw = JSON.parse(sessionStorage.getItem(RELATION_FLOW_KEY) || 'null');
      relationFlow = raw && typeof raw === 'object' ? normalizeRelationFlow(raw) : null;
    } catch (_) { relationFlow = null; }
    return relationFlow;
  }

  function saveRelationFlow(flow) {
    // 功能已关闭时不再写回存储：运行中的旧流程在退出前可能还会 save，
    // 若写回，重新开启时会恢复旧的 done/empty 流程而永久不再启动。
    if (flow && !relationFeatureActive(flow.feature)) {
      if (relationFlow === flow) relationFlow = null;
      try { sessionStorage.removeItem(RELATION_FLOW_KEY); } catch (_) {}
      updateAutomationStatus();
      return;
    }
    if (flow && typeof flow === 'object') flow.updatedAt = Date.now();
    relationFlow = flow;
    try {
      if (flow) sessionStorage.setItem(RELATION_FLOW_KEY, JSON.stringify(flow));
      else sessionStorage.removeItem(RELATION_FLOW_KEY);
    } catch (_) {}
    automationHeartbeat('relation');
    updateAutomationStatus();
  }

  function clearRelationFlow() {
    relationFlow = null;
    // 即使流程正在运行也要真正清存储；运行中的循环靠
    // relationFeatureActive() 检查自行退出，saveRelationFlow 也不会再写回。
    try { sessionStorage.removeItem(RELATION_FLOW_KEY); } catch (_) {}
    updateAutomationStatus();
  }

  const OWN_HANDLE_SESSION_KEY = 'xee-own-handle-v1';

  function rememberedOwnHandle() {
    try { return validHandle(sessionStorage.getItem(OWN_HANDLE_SESSION_KEY)); }
    catch (_) { return ''; }
  }

  function rememberOwnHandle(handle) {
    const normalized = validHandle(handle);
    if (!normalized) return '';
    try { sessionStorage.setItem(OWN_HANDLE_SESSION_KEY, normalized); } catch (_) {}
    return normalized;
  }

  const RELATION_LIST_PATHS = new Set(['following', 'followers', 'verified_followers']);

  function relationOwnHandle(flow) {
    const stored = validHandle(flow?.ownHandle);
    if (stored) return rememberOwnHandle(stored);
    const detected = validHandle(currentUserHandle());
    if (detected) return rememberOwnHandle(detected);
    const remembered = rememberedOwnHandle();
    if (remembered) return remembered;
    // 设置里手动填写的用户名也可作为登录账号的兜底（部分 X 布局没有侧边栏资料链接）。
    const configured = validHandle(String(settings.ownHandles || '').split(/[\s,;]+/u)[0]);
    if (configured) return rememberOwnHandle(configured);
    // 识别不到侧边栏账号时，如果当前就在「某个账号的」关注/粉丝/认证粉丝列表页，
    // 就把页面路径里的账号当作自己的账号，避免误判「不在列表页」而整页跳转刷新；
    // 注意必须接受任意一种列表页（之前只接受当前操作对应的 listPath，
    // 导致在 /following 页启用「一键回关」时识别不到账号、无法跳转）。
    const parts = location.pathname.replace(/\/+$/, '').toLowerCase().split('/').filter(Boolean);
    if (parts.length === 2 && RELATION_LIST_PATHS.has(parts[1])) {
      const fromPath = validHandle(parts[0]);
      if (fromPath) return rememberOwnHandle(fromPath);
    }
    return '';
  }

  function onRelationListPage(flow) {
    const spec = RELATION_SPECS[flow?.feature];
    if (!spec) return false;
    const parts = location.pathname.replace(/\/+$/, '').toLowerCase().split('/').filter(Boolean);
    if (parts.length !== 2 || parts[1] !== spec.listPath) return false;
    const pageHandle = validHandle(parts[0]);
    if (!pageHandle) return false;
    const own = relationOwnHandle(flow);
    if (own && pageHandle === own) return true;
    // 页面路径本来就是自己的账号（例如在设置里填写了自己的用户名），
    // 视为已在目标列表页，不需要再跳转刷新。
    return ownHandleSet().has(pageHandle);
  }

  function relationListUrl(flow) {
    const own = relationOwnHandle(flow);
    const spec = RELATION_SPECS[flow?.feature];
    if (!own || !spec) return '';
    return `${location.origin}/${own}/${spec.listPath}`;
  }

  function createRelationFlow(feature) {
    return normalizeRelationFlow({
      feature,
      ownHandle: validHandle(currentUserHandle()),
      listEnteredAt: 0,
      phase: 'loading',
      queue: [],
      processed: [],
      verifiedAt: {},
      attempts: {},
      processedCount: 0,
      lastError: '',
      nextAllowedAt: 0,
      createdAt: Date.now(),
    });
  }

  // 仅在收到开关同步后开始，避免页面加载时用旧状态把已关闭流程重新拉起。
  function startRelationFlow(feature) {
    if (!relationFeatureActive(feature)) return;
    const existing = readRelationFlow();
    // 只有正在进行中的同功能流程才沿用；done/empty/error 都是终态，
    // 重新开启时必须丢弃并新建，否则关掉再打开会永久卡死不再启动。
    if (existing && existing.feature === feature
      && !['done', 'empty', 'error'].includes(existing.phase)) return;
    if (existing) clearRelationFlow();
    const flow = createRelationFlow(feature);
    if (existing && existing.feature !== feature) {
      for (const node of document.querySelectorAll('.xee-relation-highlight')) node.classList.remove('xee-relation-highlight');
    }
    // 启用时已经在自己的目标列表页：直接标记为已进入列表页，不再跳转刷新页面。
    flow.ownHandle = rememberOwnHandle(relationOwnHandle(flow) || flow.ownHandle);
    if (onRelationListPage(flow)) flow.listEnteredAt = Date.now();
    saveRelationFlow(flow);
    bridgeSend('XEE_LOG', { line: `${RELATION_SPECS[feature].label}：开始获取账号列表` });
    updateAutomationStatus();
    void automationTick();
  }

  function fetchRelationPage(kind, handle, cursor = '') {
    const type = kind === 'following' ? 'XEE_FX_FOLLOWING' : 'XEE_FX_FOLLOWERS';
    const resultType = kind === 'following' ? 'XEE_FX_FOLLOWING_RESULT' : 'XEE_FX_FOLLOWERS_RESULT';
    // 后台关系列表预算约 18.7 秒（2 次 × 9 秒 + 退避），桥接超时须大于它，
    // 否则第一页慢请求会在前台先超时、整批队列误判失败。
    return requestBridge(type, { handle, count: RELATION_PAGE_SIZE, cursor: cursor || '' }, 30000).then((response) => {
      if (!response || (response.type && response.type !== resultType)) return null;
      if (!response.ok || !Array.isArray(response.users)) return null;
      return { users: response.users, cursor: response.cursor || '' };
    });
  }

  function relationButtonState(button) {
    // 'unfollow' = 按钮表示已处于关注状态（可点击取消关注）；'follow' = 未关注（可点击关注/回关）。
    if (!button) return 'none';
    const testId = String(button.getAttribute('data-testid') || '').toLowerCase();
    const label = `${button.getAttribute('aria-label') || ''} ${button.getAttribute('title') || ''}`
      .replace(/\s+/g, ' ').trim().toLowerCase();
    const text = String(button.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
    const combined = `${label} ${text}`.trim();
    const followingLabel = /\b(unfollow|following|requested|pending|follow[_-]?request)\b|フォロー中|申請中|팔로우 중|요청됨|已关注|已關注|关注中|關注中|正在关注|正在關注|已发送关注请求|已送出關注要求|待处理|待處理|siguiendo|abonné|suivi/.test(combined);
    if (/unfollow|following|requested|pending|follow[_-]?request/.test(testId) || followingLabel) return 'unfollow';
    if (/follow/.test(testId) || /^(?:follow|回关|回關|关注|關注|フォロー(?:バック)?|팔로우(?:백)?)(?:\s|$|@)/i.test(combined) || isFollowControl(button)) return 'follow';
    return 'none';
  }

  function relationCardButton(container, want) {
    if (!container?.querySelectorAll) return null;
    const buttons = Array.from(container.querySelectorAll('button, [role="button"], a[role="button"]'));
    return buttons.find((button) => (
      !button.closest('.xee-heat-badge, .xee-ai-panel, .xee-leaderboard, .xee-automation-status')
      && relationButtonState(button) === want
      && isVisible(button)
      && !button.disabled
      && button.getAttribute('aria-disabled') !== 'true'
    )) || null;
  }

  // 仅判断卡片当前按钮状态（不要求按钮在视口内），用于在滚动/高亮之前
  // 跳过已经关注或已经取关的账号。
  function relationCardButtonStateAny(container, want) {
    if (!container?.querySelectorAll) return null;
    const buttons = Array.from(container.querySelectorAll('button, [role="button"], a[role="button"]'));
    return buttons.find((button) => (
      !button.closest('.xee-heat-badge, .xee-ai-panel, .xee-leaderboard, .xee-automation-status')
      && relationButtonState(button) === want
      && !button.disabled
      && button.getAttribute('aria-disabled') !== 'true'
    )) || null;
  }

  function relationSheetConfirmButton() {
    // 直接查找 X 确认弹层的主按钮（不同版本外层的 testid/role 可能不同）。
    const direct = document.querySelector('[data-testid="confirmationSheetConfirm"]');
    if (direct && !direct.disabled && direct.getAttribute('aria-disabled') !== 'true') return direct;
    const sheets = Array.from(document.querySelectorAll('[role="alertdialog"], [role="dialog"], [data-testid="SheetDialog"], [data-testid="confirmationSheetDialog"], [data-testid="modalDialog"]'));
    for (const sheet of sheets) {
      if (direct && sheet.contains(direct)) return direct;
      const match = Array.from(sheet.querySelectorAll('button, [role="button"]')).find((candidate) => (
        /^(?:unfollow|取消关注|取消關注|取关|取消追蹤|取消追踪|フォロー解除|팔로우 취소|seguir|ne plus suivre|dejar de seguir)/i
          .test(`${candidate.textContent || ''} ${candidate.getAttribute('aria-label') || ''}`.trim())
      ));
      if (match && !match.disabled && match.getAttribute('aria-disabled') !== 'true') return match;
    }
    return null;
  }

  function relationDelay(ms) {
    return new Promise((resolve) => setTimeout(resolve, Math.max(0, Number(ms) || 0)));
  }

  // 判断「关系列表主栏」当前是否真的渲染了内容（或页面正在加载列表中）。
  // 刚整页跳转到 /following 时，较慢的网络下主栏可能暂时是空的，此时不应开始扫描，
  // 否则会把「尚未加载」误判为「列表已到底、找不到目标」并结束整个操作。
  function relationListPageReady() {
    if (relationQueueHasCards()) return true;
    if (document.querySelector(
      '[data-testid="primaryColumn"] [role="progressbar"], [data-testid="primaryColumn"] [aria-busy="true"], main [role="progressbar"]',
    )) return true;
    const root = primaryColumnRoot();
    if (root && String(root.textContent || '').trim().length > 0) return true;
    return false;
  }

  async function clickRelationAction(flow, handle, card, want) {
    // want: 'unfollow'（取关）或 'follow'（回关）。按钮切换为相反状态才算成功。
    let button = relationCardButton(card, want);
    if (!button) return { ok: false, missing: true };
    if (!isVisible(button)) {
      try { button.scrollIntoView({ block: 'center', behavior: 'instant' }); } catch (_) {}
      await relationDelay(300);
      if (!relationFeatureActive(flow.feature)) return { ok: false, cancelled: true };
      if (!button.isConnected) {
        card = findUserCardContainerOnPage(handle) || card;
        button = relationCardButton(card, want);
        if (!button) return { ok: false, missing: true };
      }
    }
    button.click();
    const opposite = want === 'unfollow' ? 'follow' : 'unfollow';
    // 取关：点击「取消关注」后等待 1–2 秒再点击弹窗里的确认按钮（接近真人节奏）。
    const confirmDelayMs = want === 'unfollow' ? randomBetween(1000, 2000) : 0;
    const clickedAt = Date.now();
    const deadline = clickedAt + (want === 'unfollow' ? confirmDelayMs + 6500 : 2600);
    let confirmClicked = false;
    if (want === 'unfollow') {
      setAutomationStep('relation', 4);
      setRelationAutomationStatusNotice(`已点击取关，${Math.round(confirmDelayMs / 1000 * 10) / 10} 秒后确认 @${handle}…`, 12000);
    }
    const succeeded = () => {
      if (card.isConnected && relationCardButtonStateAny(card, opposite)) return true;
      const current = findUserCardContainerOnPage(handle);
      if (current && relationCardButtonStateAny(current, opposite)) return true;
      // 点击确认后 X 会把该行从列表移除；回关没有确认弹窗，按钮切换/行移除都算成功。
      if (!card.isConnected && (confirmClicked || want === 'follow')) return true;
      if (!current && (confirmClicked || want === 'follow')) return true;
      return false;
    };
    while (Date.now() < deadline) {
      await relationDelay(80);
      if (!relationFeatureActive(flow.feature)) return { ok: false, cancelled: true };
      if (want === 'unfollow' && !confirmClicked) {
        const confirm = relationSheetConfirmButton();
        if (confirm && !confirm.disabled && confirm.getAttribute('aria-disabled') !== 'true') {
          if (Date.now() >= clickedAt + confirmDelayMs) {
            confirmClicked = true;
            setAutomationStep('relation', 5);
            confirm.click();
            await relationDelay(120);
            continue;
          }
        }
      }
      if (succeeded()) return { ok: true };
      // 只有「回关」受关注冷却限制；取关不等待、不触发关注冷却。
      if (want === 'follow') {
        const message = followRateLimitMessageFromUi();
        if (message) {
          // 用全新的上下文记录限流：关系流程不是 clickFollowButton，避免复用旧的 rateLimited 标记导致冷却不刷新。
          noteFollowRateLimit(message, { rateLimited: false });
          return { ok: false, rateLimited: true };
        }
      }
    }
    if (succeeded()) return { ok: true };
    return { ok: false, pending: true };
  }

  function highlightRelationCard(handle, { container = null, smooth = false } = {}) {
    for (const node of document.querySelectorAll('.xee-relation-highlight')) node.classList.remove('xee-relation-highlight');
    const card = container || findUserCardContainerOnPage(handle);
    if (!card) return null;
    const target = card.closest?.('[data-testid="UserCell"]') || card;
    try {
      target.classList.add('xee-relation-highlight');
      target.scrollIntoView({ block: 'center', behavior: smooth ? 'smooth' : 'instant' });
    } catch (_) {}
    return target;
  }

  function relationQueueHandleSet(flow) {
    return new Set((Array.isArray(flow?.queue) ? flow.queue : [])
      .map((item) => validHandle(item?.handle)).filter(Boolean));
  }

  // 只在主栏（关系列表所在列）中查找队列账号，减少遍历整页与侧栏推荐卡片。
  // 扫描轮询频繁，缓存主栏根节点（路径变化或节点失效时重新查询）。
  let cachedPrimaryColumnRoot = null;
  let cachedPrimaryColumnPath = '';
  function primaryColumnRoot() {
    const path = location.pathname.replace(/\/+$/, '').toLowerCase();
    if (path.split('/').filter(Boolean).length !== 2) return null;
    if (cachedPrimaryColumnRoot?.isConnected && cachedPrimaryColumnPath === path) {
      return cachedPrimaryColumnRoot;
    }
    const root = document.querySelector('[data-testid="primaryColumn"]')
      || document.querySelector('main[role="main"]')
      || document.querySelector('main');
    cachedPrimaryColumnRoot = root && !isSidebarCard(root) ? root : null;
    cachedPrimaryColumnPath = path;
    return cachedPrimaryColumnRoot;
  }

  // 卡片 handle 短时缓存：虚拟列表可能复用 DOM 节点，缓存只保留 1.5 秒，
  // 足够覆盖一轮扫描的重复查询，又不会长期认错账号。
  const relationCardHandleCache = new WeakMap();
  function relationCardHandle(container) {
    if (!container?.querySelectorAll) return '';
    const cached = relationCardHandleCache.get(container);
    if (cached && Date.now() - cached.at < 1500) return cached.handle;
    const handle = relationCardHandleUncached(container);
    relationCardHandleCache.set(container, { handle, at: Date.now() });
    return handle;
  }

  function relationCardHandleUncached(container) {
    const handles = userHandlesIn(container);
    if (handles.length === 1) return handles[0];
    // 宽松兜底：链接 /<handle>、/<handle>/status/...、/<handle>/followers 等都能识别，
    // 避免因 X 改版（例如 User-Name 区域结构变化、长名称可能不存在）而完全匹配不到卡片。
    const links = Array.from(container.querySelectorAll('a[href]'))
      .filter((link) => !link.closest('[data-testid="UserDescription"], .xee-heat-badge, .xee-leaderboard, .xee-ai-panel, .xee-toast, .xee-automation-status'));
    const found = new Set();
    for (const link of links) {
      const href = String(link.getAttribute('href') || '');
      const match = href.match(/^\/?(?:@)?([A-Za-z0-9_]{1,15})(?:\/(?:status|followers|following|verified_followers|with_replies|likes|lists|media|highlights|photo|header_photo)|\?|$)/)
        || href.match(/^\/?(?:@)?([A-Za-z0-9_]{1,15})\/?$/);
      if (!match) continue;
      const handle = validHandle(match[1]);
      if (handle && !RESERVED_PROFILE_HANDLES.has(handle)) found.add(handle);
    }
    if (found.size === 1) return Array.from(found)[0];
    return '';
  }

  // 只在关系列表的主栏区域内查找（排除侧边栏推荐、顶部导航等非列表区域）。
  function inPrimaryListArea(node) {
    if (!node?.closest) return false;
    if (node.closest('aside, nav, [role="complementary"], [data-testid="sidebarColumn"], header, [role="banner"]')) return false;
    const root = primaryColumnRoot();
    return root ? root.contains(node) : true;
  }

  // 在当前已渲染的关系列表里查找任意一个属于队列的账号卡片（排除侧边栏）。
  // 优先主栏卡片、当前可见卡片；不要求卡片上有对应按钮（状态稍后判断）。
  function findRelationQueueMatch(flow) {
    const spec = RELATION_SPECS[flow?.feature];
    const wanted = relationQueueHandleSet(flow);
    if (!spec || !wanted.size) return null;
    const collection = new Map();
    const consider = (container, handle) => {
      const normalized = validHandle(handle);
      if (!normalized || !wanted.has(normalized) || !container || !container.isConnected) return;
      if (isSidebarCard(container) || !inPrimaryListArea(container)) return;
      const score = (isVisible(container) ? 8 : 0)
        + (relationCardButton(container, spec.want) ? 4 : 0)
        + ((Number(flow.attempts?.[normalized]) || 0) ? -4 : 0)
        + (container.matches?.('[data-testid="UserCell"]') ? 2 : 0);
      const existing = collection.get(normalized);
      if (!existing || score > existing.score) collection.set(normalized, { handle: normalized, container, score });
    };
    const root = primaryColumnRoot() || document;
    const bestMatch = () => {
      if (!collection.size) return null;
      const candidates = Array.from(collection.values()).sort((a, b) => b.score - a.score);
      return { handle: candidates[0].handle, container: candidates[0].container };
    };
    // 1) 轻量路径：只查主栏已渲染的标准 UserCell，命中队列账号就直接返回，
    //    不再每轮全量扫 li/listitem/全部按钮（平方级开销、滚动卡顿的主因）。
    for (const cell of Array.from(root.querySelectorAll('[data-testid="UserCell"]'))) {
      if (root === document && !inPrimaryListArea(cell)) continue;
      const handle = relationCardHandle(cell);
      if (handle && wanted.has(handle)) consider(cell, handle);
    }
    const lightMatch = bestMatch();
    if (lightMatch) return lightMatch;
    // 2) 主栏中非 UserCell 结构的用户行（li / 含资料链接与关注按钮的条目）。
    for (const row of root.querySelectorAll('li, [role="listitem"], [data-testid*="cell" i], [data-testid*="user" i]')) {
      if (row.closest('[data-testid="UserCell"]')) continue;
      if (isSidebarCard(row) || !inPrimaryListArea(row)) continue;
      const handle = relationCardHandle(row);
      if (!handle || !wanted.has(handle)) continue;
      if (!followButtonForUserCard(row) && !relationCardButtonStateAny(row, 'unfollow') && !relationCardButtonStateAny(row, 'follow')) continue;
      consider(row, handle);
    }
    // 3) 兜底：直接检测每个关注/取关按钮所在的最小单用户容器
    //    （X 的 xds 版用户行没有稳定的 data-testid 时仍可识别）。
    const controls = Array.from(root.querySelectorAll('button, [role="button"], a[role="button"]'))
      .filter((button) => !isSidebarCard(button) && (isFollowControl(button) || relationButtonState(button) !== 'none'));
    for (const button of controls) {
      if (button.closest('[data-testid="UserCell"]')) continue;
      let node = button.parentElement;
      for (let depth = 0; node && node !== document.body && node !== root && depth < 12; depth += 1, node = node.parentElement) {
        if (isSidebarCard(node)) break;
        const handle = relationCardHandle(node);
        if (!handle) continue;
        // 容器内所有资料链接必须指向同一个账号，避免把整个列表当成一行。
        const handles = new Set();
        for (const link of node.querySelectorAll('a[href]')) {
          const match = String(link.getAttribute('href') || '').match(/^\/?(?:@)?([A-Za-z0-9_]{1,15})(?:\/|\?|$)/);
          const h = match && validHandle(match[1]);
          if (h && !RESERVED_PROFILE_HANDLES.has(h)) handles.add(h);
        }
        if (handles.size !== 1 || !handles.has(handle)) break;
        consider(node, handle);
        break;
      }
    }
    return bestMatch();
  }

  // 在关系列表里扫描：只要任意一个队列账号的卡片出现就直接返回；
  // X 的列表是分批懒加载的，滚到当前已加载内容的底部时（高度/滚动位置暂时不再变化）
  // 需要耐心等待 X 追加下一批用户行，确认真正到底（不再增长、也没有加载指示器）
  // 后才标记 listExhausted 并结束本次操作，避免「到底了但目标其实在更下面」。
  async function revealRelationCard(flow, { maxSteps = 200, maxMs = 120000, maxBackSteps = 60 } = {}) {
    const spec = RELATION_SPECS[flow?.feature];
    if (!spec) return null;
    automationHeartbeat('relation');
    const initial = findRelationQueueMatch(flow);
    if (initial) return initial;
    if (flow.listExhausted) return null;

    const stepPx = Math.max(520, Math.round((Number(window.innerHeight) || 800) * 0.9));
    const readY = () => Number(window.scrollY) || 0;
    const readHeight = () => Number(document.documentElement?.scrollHeight) || 0;
    const loadingMore = () => Boolean(document.querySelector(
      '[role="progressbar"], [data-testid="primaryColumn"] [aria-busy="true"], [data-testid="cellInnerDiv"] [role="progressbar"]',
    ));
    const pollMatch = async (ms) => {
      const end = Date.now() + ms;
      while (Date.now() < end) {
        automationHeartbeat('relation');
        await relationDelay(180);
        if (!relationFeatureActive(flow.feature)) return { cancelled: true };
        const found = findRelationQueueMatch(flow);
        if (found) return found;
      }
      return null;
    };
    const scrollStep = async (direction) => {
      const beforeY = readY();
      try { window.scrollBy({ top: stepPx * direction, behavior: 'smooth' }); }
      catch (_) { window.scrollBy(0, stepPx * direction); }
      const found = await pollMatch(520);
      if (found?.cancelled) return found;
      if (found) return found;
      return { moved: Math.abs(readY() - beforeY) };
    };

    const startY = readY();
    const deadline = Date.now() + maxMs;
    let confirmedBottom = false;

    // 向下扫描：每次滚动一步；遇到当前底部时等待 X 懒加载更多用户行再继续。
    const scanDown = async (startCount = 5) => {
      let bottomChecks = 0;
      for (let step = 0; step < maxSteps && Date.now() < deadline; step += 1) {
        automationHeartbeat('relation');
        if (!relationFeatureActive(flow.feature)) return { cancelled: true };
        const beforeHeight = readHeight();
        const result = await scrollStep(1);
        if (result?.cancelled) return result;
        if (result?.handle) return result;
        if (!relationFeatureActive(flow.feature)) return { cancelled: true };
        if ((Number(result?.moved) || 0) >= 6) {
          bottomChecks = 0;
          continue;
        }
        // 滚不动（当前已加载列表的底部）：等待 X 追加下一批用户行。
        const found = await pollMatch(loadingMore() ? 1500 : 1000);
        if (found?.cancelled) return found;
        if (found) return found;
        // 与滚动前的高度比较：懒加载追加了新行时高度会增长，应继续扫描，
        // 不能误判到底把队列剩余账号整批丢弃。
        if (readHeight() > beforeHeight + 4) {
          bottomChecks = 0;
          continue;
        }
        bottomChecks += 1;
        if (bottomChecks >= startCount) {
          confirmedBottom = true;
          return null;
        }
      }
      return null;
    };

    const downResult = await scanDown(5);
    if (downResult?.cancelled) return null;
    if (downResult?.handle) return downResult;

    // 向下没找到：从当前底部向上回扫到本次扫描起点，确认「已加载的列表」里确实没有目标。
    let sweepY = readY();
    const sweepDeadline = Date.now() + maxMs;
    for (let step = 0; step < maxBackSteps * 2 && Date.now() < sweepDeadline; step += 1) {
      automationHeartbeat('relation');
      if (!relationFeatureActive(flow.feature)) return null;
      const result = await scrollStep(-1);
      if (result?.cancelled) return null;
      if (result?.handle) return result;
      const y = readY();
      if (y <= 2 || y >= sweepY - 1) break;
      sweepY = y;
      if (y <= startY + 2) break;
    }
    const afterSweep = findRelationQueueMatch(flow);
    if (afterSweep) return afterSweep;

    // 回扫期间 X 可能又加载了更多用户行，或回扫一路到了顶部：再向下确认一轮。
    const reachedTop = readY() <= 2;
    if (confirmedBottom || reachedTop) {
      const heightBeforeRetry = readHeight();
      if (confirmedBottom) await pollMatch(900);
      const keepGoing = reachedTop || loadingMore() || readHeight() > heightBeforeRetry + 4;
      if (keepGoing) {
        confirmedBottom = false;
        const retry = await scanDown(6);
        if (retry?.cancelled) return null;
        if (retry?.handle) return retry;
      }
    }

    // 已经完整向下扫描到 X 不再加载更多、再向上回扫一遍仍未找到：整份列表里确实没有目标。
    if (confirmedBottom && !loadingMore() && !findRelationQueueMatch(flow)) {
      flow.listExhausted = true;
      flow.bottomStuck = 0;
      saveRelationFlow(flow);
    }
    return null;
  }

  async function processRelationTarget(flow, item, presetCard = null) {
    automationHeartbeat('relation');
    const spec = RELATION_SPECS[flow.feature];
    const handle = validHandle(item?.handle);
    if (!handle) return { ok: false, skipped: true, reason: 'invalid' };
    if (ownHandleSet().has(handle)) return { ok: false, skipped: true, reason: 'own-account' };
    // 只有「回关」需要等待关注冷却；「取关」不受关注冷却限制。
    if (relationSpecUsesFollowCooldown(spec)) {
      const cooldown = followCooldownRemainingMs();
      if (cooldown > 0) {
        flow.nextAllowedAt = Math.max(Number(flow.nextAllowedAt) || 0, Date.now() + cooldown);
        saveRelationFlow(flow);
        setRelationAutomationStatusNotice(`关注限流冷却中，等待约 ${Math.ceil(cooldown / 1000)} 秒后继续`, 6000);
        return { ok: false, rateLimited: true };
      }
    }

    // 操作前用资料接口复核蓝 V 状态，避免误取关蓝 V 或误回关非蓝 V。
    // 队列准备阶段已把列表数据写入资料缓存，这里通常直接命中缓存，无需再等网络。
    const verifiedAt = Number(flow.verifiedAt[handle] || 0);
    const verifiedFresh = verifiedAt > 0 && Date.now() - verifiedAt < RELATION_VERIFY_TTL_MS;
    let profile = verifiedFresh ? cachedFollowProfile(handle) : null;
    if (!profile) profile = await fetchFollowProfile(handle, { force: true }).catch(() => null);
    if (!profile) return { ok: false, skipped: true, reason: 'profile-unavailable' };
    flow.verifiedAt[handle] = Date.now();
    const blueV = isBlueVCandidate(profile);
    if (spec.targetIsBlue && !blueV) return { ok: false, skipped: true, reason: 'not-blue-v' };
    if (!spec.targetIsBlue && blueV) return { ok: false, skipped: true, reason: 'is-blue-v' };

    setAutomationStep('relation', 2);
    setRelationAutomationStatusNotice(`正在定位目标卡片 @${handle}…`, 12000);
    let card = presetCard?.isConnected && relationCardHandle(presetCard) === handle
      ? presetCard : findUserCardContainerOnPage(handle);
    if (!card) {
      // 列表是懒加载的：这里会耐心扫描并等待 X 追加更多用户行，
      // 确认到底后仍未找到才判定 not-in-list。
      const found = await revealRelationCard(flow);
      if (found?.container && found.handle === handle) card = found.container;
      else if (found?.container && found.handle) {
        // 扫描先命中了另一个队列账号：直接处理那个账号，
        // 不要把本次扫描算作当前目标的失败重试。
        return { ok: false, alternate: { handle: found.handle, container: found.container } };
      }
    }
    if (!relationFeatureActive(flow.feature)) return { ok: false, cancelled: true };
    if (!card) return { ok: false, reason: flow.listExhausted ? 'not-in-list' : 'card-not-found' };
    // 回关：资料接口已确认蓝 V，卡片徽标选择器没匹配到只是 DOM 识别失败，
    // 以接口结果为准继续，不要整批跳过。取关则相反：卡片明确显示蓝 V 时
    // 仍跳过，避免误取关蓝 V。
    const cardBlueV = userCardHasBlueVerification(card);
    if (spec.targetIsBlue && !cardBlueV) {
      bridgeSend('XEE_LOG', { line: `${spec.label} @${handle}：卡片未识别到蓝 V 徽标，以资料接口确认结果为准继续` });
    }
    if (!spec.targetIsBlue && cardBlueV) {
      return { ok: false, skipped: true, reason: '卡片显示为蓝 V，已跳过' };
    }

    // 滚动/高亮之前先按卡片按钮状态判断：已关注（或已取关）的账号直接跳过，
    // 不再移动紫色高亮，也不会重复点击。
    const oppositeWant = spec.want === 'follow' ? 'unfollow' : 'follow';
    const oppositeButton = relationCardButtonStateAny(card, oppositeWant);
    const wantButtonAny = relationCardButtonStateAny(card, spec.want);
    if (spec.want === 'follow') {
      if (oppositeButton || followButtonIsAlreadyHandled(followButtonForUserCard(card))) {
        return { ok: false, skipped: true, reason: '已经关注，已跳过' };
      }
    } else if (oppositeButton && !wantButtonAny) {
      return { ok: false, skipped: true, reason: '已经取关，已跳过' };
    }
    if (!wantButtonAny) return { ok: false, skipped: true, reason: 'button-missing' };

    // 用紫色边框选中目标并滚动到页面中间，等待 0.3 秒后再点击（整个取关/回关过程可见）。
    highlightRelationCard(handle, { container: card });
    await relationDelay(300);
    if (!relationFeatureActive(flow.feature)) return { ok: false, cancelled: true };
    card = findUserCardContainerOnPage(handle) || card;
    const targetButton = relationCardButton(card, spec.want);
    if (!targetButton) return { ok: false, skipped: true, reason: 'button-missing' };
    if (!isVisible(targetButton)) {
      try { targetButton.scrollIntoView({ block: 'center', behavior: 'instant' }); } catch (_) {}
    }
    setAutomationStep('relation', 3);
    setRelationAutomationStatusNotice(`正在${spec.verb} @${handle}…`, 12000);
    const result = await clickRelationAction(flow, handle, card, spec.want);
    if (result.cancelled) return { ok: false, cancelled: true };
    if (result.rateLimited) {
      flow.nextAllowedAt = Math.max(Number(flow.nextAllowedAt) || 0, Date.now() + followCooldownRemainingMs());
      saveRelationFlow(flow);
      return { ok: false, rateLimited: true };
    }
    if (result.pending) return { ok: false, reason: 'pending' };
    if (!result.ok) return { ok: false, skipped: true, reason: 'button-missing' };
    return { ok: true };
  }

  async function prepareRelationQueue(flow) {
    const spec = RELATION_SPECS[flow.feature];
    const ownHandle = relationOwnHandle(flow);
    if (!ownHandle) {
      flow.phase = 'error';
      flow.lastError = '无法识别当前登录的 X 账号，请刷新页面后重试';
      flow.nextAllowedAt = Date.now() + 15000;
      saveRelationFlow(flow);
      setRelationAutomationStatusNotice(`${spec.label}：${flow.lastError}`, 6000);
      return false;
    }
    flow.ownHandle = rememberOwnHandle(ownHandle);
    const limit = relationRunLimit();
    const ownHandles = ownHandleSet();
    const seen = new Set();
    const queue = [];
    const profileCache = loadFollowProfileCache();
    let cacheChanged = false;
    const cacheProfile = (account, handle) => {
      const profile = { ...account, handle };
      profileCache.set(handle, { ts: Date.now(), profile });
      cacheChanged = true;
      return profile;
    };
    let cursor = '';
    let pages = 0;
    let scanned = 0;
    let exhausted = false;
    // 列表接口不可用时的兜底：直接从当前已渲染的关系列表构建队列，
    // 由后续的资料接口复核蓝 V 状态，避免因为第三方接口异常而完全不执行。
    const buildQueueFromPageCards = () => {
      for (const card of collectUserSearchCards()) {
        if (isSidebarCard(card.container)) continue;
        const handle = validHandle(card.handle);
        if (!handle || seen.has(handle) || ownHandles.has(handle)) continue;
        seen.add(handle);
        scanned += 1;
        queue.push({ handle, blueV: null });
        if (queue.length >= limit) break;
      }
    };
    // 逐页拉取，凑够本次上限就停，避免只取前 1 页导致大量非蓝 V 被漏掉。
    while (pages < RELATION_MAX_FETCH_PAGES && queue.length < limit) {
      automationHeartbeat('relation');
      setRelationAutomationStatusNotice(
        `${spec.label}：正在扫描账号列表第 ${pages + 1} 页，已扫描 ${scanned} 个、筛选出 ${queue.length}/${limit} 个…`,
        15000,
      );
      const page = await fetchRelationPage(spec.fetchKind || (spec.listPath === 'following' ? 'following' : 'followers'), ownHandle, cursor);
      automationHeartbeat('relation');
      if (!page) {
        if (pages) {
          bridgeSend('XEE_LOG', { line: `${spec.label}：第 ${pages + 1} 页获取失败，先处理已筛选出的 ${queue.length} 个账号` });
        }
        if (!pages) {
          buildQueueFromPageCards();
          if (!queue.length) {
            flow.phase = 'error';
            flow.lastError = '获取账号列表失败，请稍后重试';
            flow.nextAllowedAt = Date.now() + 15000;
            saveRelationFlow(flow);
            setRelationAutomationStatusNotice(`${spec.label}：${flow.lastError}`, 6000);
            return false;
          }
        }
        break;
      }
      pages += 1;
      for (const account of page.users) {
        const handle = validHandle(account?.handle);
        if (!handle || seen.has(handle) || ownHandles.has(handle)) continue;
        seen.add(handle);
        scanned += 1;
        const blueV = isBlueVCandidate(account);
        if (spec.targetIsBlue && !blueV) continue;
        if (!spec.targetIsBlue && blueV) {
          flow.verifiedAt[handle] = Date.now();
          continue;
        }
        cacheProfile(account, handle);
        flow.verifiedAt[handle] = Date.now();
        queue.push({ handle, blueV });
        if (queue.length >= limit) break;
      }
      bridgeSend('XEE_LOG', { line: `${spec.label}：第 ${pages} 页扫描完成，累计扫描 ${scanned} 个、筛选出 ${queue.length}/${limit} 个` });
      if (!page.cursor || page.cursor === cursor) { exhausted = true; break; }
      cursor = page.cursor;
    }
    if (cacheChanged) persistFollowProfileCache();
    flow.queue = queue.slice(0, limit);
    flow.limitReached = flow.queue.length >= limit && !exhausted;
    flow.phase = flow.queue.length ? 'queued' : 'empty';
    flow.nextAllowedAt = 0;
    saveRelationFlow(flow);
    bridgeSend('XEE_LOG', { line: `${spec.label}：扫描 ${scanned} 个账号，筛选出 ${flow.queue.length} 个待处理账号（本次上限 ${limit}）` });
    if (!flow.queue.length) setRelationAutomationStatusNotice(`${spec.label}：${spec.empty}`, 8000);
    return flow.queue.length > 0;
  }

  function relationQueueHasCards() {
    const root = primaryColumnRoot();
    if (root) {
      if (root.querySelector('[data-testid="UserCell"]')) return true;
      if (Array.from(root.querySelectorAll('a[href], button')).some((node) => isFollowControl(node) || relationButtonState(node) !== 'none')) return true;
    }
    return collectUserSearchCards().some((result) => !isSidebarCard(result.container));
  }

  function dropRelationQueueItem(flow, handle) {
    const target = validHandle(handle);
    if (!target) return null;
    const index = flow.queue.findIndex((item) => validHandle(item?.handle) === target);
    if (index < 0) return null;
    return flow.queue.splice(index, 1)[0];
  }

  function finishRelationExhausted(flow, spec) {
    // 已滚到底部且 X 不再加载更多账号：队列里剩下的账号不在列表中，
    // 直接记为跳过并结束本次操作，避免继续滚动或反复重试。
    const remaining = flow.queue.map((item) => validHandle(item?.handle)).filter(Boolean);
    if (remaining.length) {
      flow.processed = [
        ...flow.processed,
        ...remaining.map((handle) => ({ handle, ok: false, reason: 'not-in-list', at: Date.now() })),
      ].slice(-RELATION_MAX_ITEMS);
    }
    flow.queue = [];
    flow.phase = 'done';
    flow.lastError = '';
    const failedCount = (Number(flow.failedCount) || 0) + remaining.length;
    flow.failedCount = failedCount;
    saveRelationFlow(flow);
    const failedNote = failedCount ? `，${failedCount} 个未在列表中找到` : '';
    const limitNote = flow.limitReached ? `（已达本次上限 ${relationRunLimit()}，再次开启可继续处理剩余账号）` : '';
    setRelationAutomationStatusNotice(`${spec.label}已完成，共${spec.verb} ${Number(flow.processedCount) || 0} 个账号${failedNote}${limitNote}`, 9000);
    bridgeSend('XEE_LOG', { line: `${spec.label}已完成，共${spec.verb} ${Number(flow.processedCount) || 0} 个账号${failedNote}${limitNote}` });
  }

  // 由统一调度器持有页面锁时调用；终态/等待的让行判断在调度层完成，
  // 这里的早返回只是防御。失败向上抛，由调度层计失败并指数退避。
  async function relationTick() {
    automationHeartbeat('relation');
    const feature = activeRelationFeature();
    if (!feature) {
      if (readRelationFlow()) clearRelationFlow();
      return;
    }
    let flow = readRelationFlow();
    if (!flow || flow.feature !== feature) {
      const previous = flow;
      flow = createRelationFlow(feature);
      // 切换到另一个操作时清除上一个操作的高亮。
      if (previous) for (const node of document.querySelectorAll('.xee-relation-highlight')) node.classList.remove('xee-relation-highlight');
      // 已经位于自己的目标列表页时直接沿用当前页面，不跳转刷新。
      flow.ownHandle = rememberOwnHandle(relationOwnHandle(flow) || flow.ownHandle);
      if (onRelationListPage(flow)) flow.listEnteredAt = Date.now();
      saveRelationFlow(flow);
    }
    if (Date.now() < Number(flow.nextAllowedAt || 0)) return;
    if (flow.phase === 'empty' || flow.phase === 'done') return;
    try {
      // 必须位于自己的关注/粉丝列表页才能点击官方按钮；否则先导航过去。
      // 先跳转再拉取队列，避免 FxTwitter 接口耗时导致看起来「根本不跳转」。
      if (!onRelationListPage(flow)) {
        const target = relationListUrl(flow);
        if (!target) {
          flow.phase = 'error';
          flow.lastError = '无法识别当前登录的 X 账号，请刷新页面后重试';
          flow.nextAllowedAt = Date.now() + 15000;
          saveRelationFlow(flow);
          setRelationAutomationStatusNotice(`${RELATION_SPECS[feature].label}：${flow.lastError}`, 8000);
          return;
        }
        flow.nextAllowedAt = Date.now() + 2500;
        flow.listEnteredAt = 0;
        flow.bottomStuck = 0;
        saveRelationFlow(flow);
        const currentUrl = (() => {
          try { return new URL(target, location.origin).href; } catch (_) { return target; }
        })();
        try { location.assign(currentUrl); } catch (_) { location.href = currentUrl; }
        return;
      }
      if (flow.phase === 'loading' || flow.phase === 'error') {
        const ready = await prepareRelationQueue(flow);
        if (!ready || relationFlow !== flow) return;
      }
      if (relationFlow !== flow || !relationFeatureActive(flow.feature)) return;
      if (!flow.queue.length) { flow.phase = 'done'; saveRelationFlow(flow); return; }

      const listReadyAt = Number(flow.listEnteredAt || 0);
      if (!listReadyAt) {
        // 等待列表页实际渲染出用户行后再开始计时，避免整页导航尚未完成就开始扫描。
        const hasCards = relationListPageReady();
        if (!hasCards && Date.now() - Number(flow.createdAt || 0) < 800) return;
        flow.listEnteredAt = Date.now();
        saveRelationFlow(flow);
        if (!hasCards) return;
      }
      if (Date.now() - Number(flow.listEnteredAt || 0) < 300) return;
      // 列表页还没渲染出用户行（或仍在加载）时继续等待，最多等 20 秒，
      // 避免刚到页面（网络较慢）就把队列项误判为「列表中不存在」。
      if (!flow.listExhausted && !relationListPageReady()) {
        if (Date.now() - Number(flow.listEnteredAt || 0) < 20000) {
          flow.nextAllowedAt = Date.now() + 350;
          saveRelationFlow(flow);
          return;
        }
      }

      const spec = RELATION_SPECS[flow.feature];
      // 优先处理当前已渲染的队列账号；否则扫描列表（滚到底部仍未加载更多时
      // 会标记 listExhausted 并停止继续滚动）。
      let match = findRelationQueueMatch(flow);
      if (!match) match = await revealRelationCard(flow);
      if (relationFlow !== flow) return;
      if (!relationFeatureActive(flow.feature)) return;
      if (!match) {
        if (flow.listExhausted) {
          finishRelationExhausted(flow, spec);
          return;
        }
        flow.nextAllowedAt = Date.now() + (spec.want === 'unfollow' ? 420 : 900);
        saveRelationFlow(flow);
        return;
      }
      let item = flow.queue.find((entry) => validHandle(entry?.handle) === match.handle);
      if (!item) {
        flow.nextAllowedAt = Date.now() + 300;
        saveRelationFlow(flow);
        return;
      }

      let outcome = await processRelationTarget(flow, item, match.container);
      // 扫描命中其他队列账号时直接改处理那个账号，不消耗原目标的重试次数。
      for (let alternateCount = 0; outcome.alternate && alternateCount < 3; alternateCount += 1) {
        const alternateItem = flow.queue.find(
          (entry) => validHandle(entry?.handle) === outcome.alternate.handle,
        );
        if (!alternateItem) break;
        item = alternateItem;
        outcome = await processRelationTarget(flow, item, outcome.alternate.container);
      }
      if (relationFlow !== flow) return;
      if (outcome.cancelled) return;
      if (outcome.rateLimited) return;
      if (outcome.ok) {
        dropRelationQueueItem(flow, item.handle);
        flow.processedCount = (Number(flow.processedCount) || 0) + 1;
        flow.processed = [...flow.processed, { handle: item.handle, ok: true, at: Date.now() }].slice(-RELATION_MAX_ITEMS);
        delete flow.attempts[item.handle];
        flow.lastError = '';
        flow.bottomStuck = 0;
        // 取关：不等待关注冷却，只用极短间隔；回关：沿用关注间隔设置。
        flow.nextAllowedAt = Date.now() + (spec.want === 'unfollow'
          ? jitterDelay(Math.min(150, configuredTimeMs(settings.followIntervalMs, 250)))
          : followIntervalDelay());
        setAutomationStep('relation', 6);
        setRelationAutomationStatusNotice(`已${spec.verb} @${item.handle}（已处理 ${flow.processedCount} 个，剩余 ${flow.queue.length} 个）`, 6500);
        bridgeSend('XEE_LOG', { line: `${spec.label}：已${spec.verb} @${item.handle}` });
        await recordAutomatedAction({ skipPause: spec.want === 'unfollow' || shouldSkipFollowHumanPause() }).catch(() => {});
        if (!flow.queue.length) {
          flow.phase = 'done';
          const failedNote = Number(flow.failedCount) ? `，${Number(flow.failedCount)} 个未在列表中找到` : '';
          const limitNote = flow.limitReached ? `（已达本次上限 ${relationRunLimit()}，再次开启可继续处理剩余账号）` : '';
          setRelationAutomationStatusNotice(`${spec.label}已完成，共${spec.verb} ${flow.processedCount} 个账号${failedNote}${limitNote}`, 9000);
          bridgeSend('XEE_LOG', { line: `${spec.label}已完成，共${spec.verb} ${flow.processedCount} 个账号${failedNote}${limitNote}` });
        }
        saveRelationFlow(flow);
        return;
      }
      if (outcome.skipped) {
        dropRelationQueueItem(flow, item.handle);
        flow.processed = [...flow.processed, { handle: item.handle, ok: false, reason: outcome.reason || '', at: Date.now() }].slice(-RELATION_MAX_ITEMS);
        delete flow.attempts[item.handle];
        if (outcome.reason) bridgeSend('XEE_LOG', { line: `${spec.label}跳过 @${item.handle}：${outcome.reason}` });
        flow.nextAllowedAt = Date.now() + jitterDelay(spec.want === 'unfollow' ? 90 : 350);
        saveRelationFlow(flow);
        return;
      }
      // 列表已到底且该账号确实不在列表里：直接跳过，不再无限重试。
      if (flow.listExhausted && outcome.reason === 'not-in-list') {
        dropRelationQueueItem(flow, item.handle);
        flow.processed = [...flow.processed, { handle: item.handle, ok: false, reason: 'not-in-list', at: Date.now() }].slice(-RELATION_MAX_ITEMS);
        flow.failedCount = (Number(flow.failedCount) || 0) + 1;
        delete flow.attempts[item.handle];
        bridgeSend('XEE_LOG', { line: `${spec.label}跳过 @${item.handle}：列表中未找到该账号` });
        flow.nextAllowedAt = Date.now() + jitterDelay(spec.want === 'unfollow' ? 90 : 350);
        saveRelationFlow(flow);
        return;
      }
      // pending / card-not-found 等暂时失败：保留队列项等待重试，连续失败过多则跳过。
      flow.attempts[item.handle] = (Number(flow.attempts[item.handle]) || 0) + 1;
      if (flow.attempts[item.handle] >= RELATION_MAX_ATTEMPTS) {
        dropRelationQueueItem(flow, item.handle);
        flow.processed = [...flow.processed, { handle: item.handle, ok: false, reason: outcome.reason || '', at: Date.now() }].slice(-RELATION_MAX_ITEMS);
        delete flow.attempts[item.handle];
        if (outcome.reason !== 'pending') flow.failedCount = (Number(flow.failedCount) || 0) + 1;
      }
      flow.lastError = outcome.reason || '';
      flow.nextAllowedAt = Date.now() + (spec.want === 'unfollow'
        ? (outcome.reason === 'pending' ? 800 : 900)
        : (outcome.reason === 'pending' ? 2200 : 2600));
      saveRelationFlow(flow);
    } catch (error) {
      const current = readRelationFlow();
      if (current) { current.lastError = error.message || String(error); current.nextAllowedAt = Date.now() + 3000; saveRelationFlow(current); }
      throw error;
    }
  }

  function relationAutomationStatusText(flow) {
    if (!flow) {
      setAutomationStep('relation', 1);
      return '正在准备…';
    }
    // 关系流程的即时提示（正在取关 / 已取关 / 限流冷却）显示在关系状态行。
    if (automationStatusNoticeScope === 'relation'
      && followAutomationStatusNotice && Date.now() < followAutomationStatusNoticeUntil) {
      return followAutomationStatusNotice;
    }
    const spec = RELATION_SPECS[flow.feature] || RELATION_SPECS.unfollowNonBlueV;
    if (!['done', 'empty', 'error'].includes(String(flow.phase || ''))) {
      if (replyOccupiesPage()) {
        setAutomationStep('relation', 1);
        return `${spec.label}被全自动回复流程占用当前标签页，暂时等待`;
      }
    }
    const remaining = Array.isArray(flow.queue) ? flow.queue.length : 0;
    const processed = Number(flow.processedCount) || 0;
    const progress = `已处理 ${processed} · 剩余 ${remaining}`;
    if (flow.phase === 'loading') {
      setAutomationStep('relation', 1);
      return `${spec.label}：正在获取账号列表并筛选…`;
    }
    if (flow.phase === 'empty') {
      setAutomationStep('relation', 1);
      return `${spec.label}：${spec.empty}`;
    }
    if (flow.phase === 'error') {
      return `${spec.label}：${flow.lastError || '出错了，请稍后重试'}`;
    }
    if (flow.phase === 'done') {
      setAutomationStep('relation', 6);
      const limitNote = flow.limitReached ? ` · 已达本次上限 ${relationRunLimit()}，再次开启可继续` : '';
      const failedNote = Number(flow.failedCount) ? ` · ${Number(flow.failedCount)} 个未在列表中找到` : '';
      return `${spec.label}已完成，共${spec.verb} ${processed} 个账号${failedNote}${limitNote}`;
    }
    const cooldown = relationFlowUsesFollowCooldown(flow) ? followCooldownRemainingMs() : 0;
    const cooldownText = cooldown > 0 ? ` · 冷却约 ${Math.ceil(cooldown / 1000)} 秒` : '';
    const waiting = Number(flow.nextAllowedAt || 0) > Date.now()
      ? ` · 等待 ${Math.ceil((Number(flow.nextAllowedAt) - Date.now()) / 1000)} 秒` : '';
    const listNote = flow.listExhausted ? ' · 已滚到底部，正在回扫确认' : '';
    return `${spec.label}：${progress}${listNote}${cooldownText}${waiting}`;
  }

  async function processVisibleFollowMatches() {
    if (!settings.autoFollow || pageAutomation.autoFollowFull
      || followCooldownRemainingMs() > 0 || Date.now() < nextVisibleFollowAt) return false;
    if ((await syncFollowCooldownStatus()) > 0 || pageAutomation.autoFollowFull) return false;
    const ownHandles = ownHandleSet();
    for (const result of collectVisibleFollowCards()) {
      automationHeartbeat('follow');
      if (pageAutomation.autoFollowFull) return false;
      if (!result.handle || ownHandles.has(result.handle)) continue;
      const key = result.handle;
      if (visibleFollowProcessed.has(key)) continue;
      const button = followButtonForUserCard(result.container);
      if (!button || !isVisible(button)) continue;
      if (followButtonIsAlreadyHandled(button)) {
        visibleFollowProcessed.add(key);
        continue;
      }
      if (!followButtonCanBeClicked(button)) continue;
      if (!userCardHasBlueVerification(result.container)) {
        logFollowSkip(result.handle, '未检测到蓝 V');
        continue;
      }
      if (Date.now() < (visibleFollowRetryAt.get(key) || 0)) continue;

      setFollowAutomationStatusNotice(`正在检查 @${result.handle} 的粉丝数据…`, 12000);
      const profile = await fetchFollowProfile(result.handle);
      if (!profile) continue;
      const evaluation = evaluateFollowCandidate(profile);
      if (!evaluation.ok) {
        logFollowSkip(result.handle, evaluation.log || '不符合筛选条件');
        visibleFollowProcessed.add(key);
        continue;
      }
      if (Date.now() < nextVisibleFollowAt) continue;

      const action = isFollowBackControl(button) ? '回关' : '关注';
      setFollowAutomationStatusNotice(`正在${action}符合条件的蓝 V 用户 @${result.handle}…`, 12000);
      const followResult = await clickFollowButton(result);
      if (followResult.skipped === 'unverified') {
        logFollowSkip(result.handle, '未检测到蓝 V');
        setFollowAutomationStatusNotice(`未检测到蓝 V，已跳过 @${result.handle}`, 5000);
        continue;
      }
      if (!followResult.confirmed && pageAutomation.autoFollowFull) return false;
      if (!followResult.confirmed) {
        if (followCooldownRemainingMs() > 0) {
          nextVisibleFollowAt = Math.max(nextVisibleFollowAt, followCooldownUntil);
          setFollowAutomationStatusNotice('平台触发关注冷却，自动关注已暂停', 5000);
          return true;
        }
        visibleFollowRetryAt.set(key, Date.now() + 3000);
        setFollowAutomationStatusNotice(`暂未确认对 @${result.handle} 的操作，将稍后重试`, 5000);
        return true;
      }
      visibleFollowProcessed.add(key);
      visibleFollowRetryAt.delete(key);
      if (followResult.clicked) {
        nextVisibleFollowAt = Date.now() + followIntervalDelay();
        const confirmedAction = followResult.action || action;
        setFollowAutomationStatusNotice(`已${confirmedAction}蓝 V 用户 @${result.handle}`, 6500);
        bridgeSend('XEE_LOG', { line: `已确认${confirmedAction}可见蓝 V 用户 @${result.handle}（${profile.followers} 粉丝 / ${profile.following} 关注）` });
        await recordConfirmedFollow(result.handle).catch((error) => {
          bridgeSend('XEE_LOG', { line: `已确认${confirmedAction} @${result.handle}，但今日关注统计更新失败：${error.message || String(error)}` });
        });
        await recordAutomatedAction({ skipPause: shouldSkipFollowHumanPause() });
      } else {
        bridgeSend('XEE_LOG', { line: `用户 @${result.handle} 已处于关注状态，未重复操作` });
      }
      return true;
    }
    return false;
  }

  // --- 自动化调度入口 -------------------------------------------------------
  // automationTick 是 interval 持续触发的调度入口：先做看门狗检查（锁被占
  // 也不能跳过），再按优先级挑可运行功能。终态 done/empty、error 退避期、
  // nextAllowedAt 等待期一律让行；本轮没实际干活（idle/waiting）的功能同
  // tick fall-through 到下一个。全自动关注+全自动回复同时开启时是明确的
  // 模式切换：无冷却只跑关注，平台冷却期间才启动回复，冷却结束先让已在
  // 进行的回复收尾、再恢复关注（见 followReplyMode）。

  function fullReplyShouldProcess() {
    const flow = readFullReplyFlow();
    return pageAutomation.autoReplyFull
      || flow?.phase === 'returning'
      || flow?.phase === 'submitting'
      || (flow?.phase === 'manual-review' && isHomeTimelineRoute());
  }

  function automationFeatureEnabled(feature) {
    if (feature === 'relation') return Boolean(activeRelationFeature());
    if (feature === 'follow') return Boolean(pageAutomation.autoFollowFull || settings.autoFollow);
    if (feature === 'reply') return fullReplyShouldProcess();
    if (feature === 'clean') return Boolean(pageAutomation.cleanRepliesFull);
    return false;
  }

  function bothFullAutomationsOn() {
    return Boolean(pageAutomation.autoFollowFull && pageAutomation.autoReplyFull);
  }

  // 已真正开始一条回复（打开帖子到返回主页之间）：冷却中途结束也不能
  // 把它丢下切回关注，必须先完整收尾。manual-review 不算进行中。
  function replyFlowInProgress() {
    const phase = String(readFullReplyFlow()?.phase || '');
    return ['opening', 'collecting', 'preparing-reply', 'drafting', 'drafted',
      'submitting', 'returning'].includes(phase);
  }

  function followReplyMode() {
    if (!bothFullAutomationsOn()) return '';
    if (replyFlowInProgress()) return 'reply-finishing';
    if (followCooldownRemainingMs() > 0) return 'reply-cooldown';
    return 'follow-priority';
  }

  function automationPriorityOrder() {
    const mode = followReplyMode();
    if (mode === 'reply-cooldown' || mode === 'reply-finishing') {
      return ['clean', 'relation', 'reply', 'follow'];
    }
    return ['clean', 'relation', 'follow', 'reply'];
  }

  let lastFollowReplyMode = '';
  function noteFollowReplyMode() {
    const mode = followReplyMode();
    if (mode === lastFollowReplyMode) return;
    const previous = lastFollowReplyMode;
    lastFollowReplyMode = mode;
    if (!mode || !previous) return;
    const line = mode === 'reply-cooldown'
      ? '全自动关注进入平台冷却，冷却期间切换为全自动回复'
      : mode === 'reply-finishing'
        ? '关注冷却已结束，先完成当前回复再恢复全自动关注'
        : '当前回复已完成，恢复全自动关注优先';
    bridgeSend('XEE_LOG', { line });
  }

  // 判断某功能此刻能否运行，并把结果写回其调度状态（供状态行显示）。
  // 返回 { eligible, state, blockedBy, reason }。
  function automationEligibility(feature, now = Date.now()) {
    const state = automationFeatureState(feature);
    const settle = (eligible, stateName, extra = {}) => {
      if (state && state.state !== 'running') {
        state.state = stateName;
        state.blockedBy = extra.blockedBy || '';
        state.waitingReason = extra.reason || '';
      }
      return { eligible, state: stateName, ...extra };
    };
    if (!state) return { eligible: false, state: 'idle' };
    if (state.orphanedGeneration) {
      return settle(false, 'stalled', { reason: '上一轮判定卡住，等待其真正结束' });
    }
    if (!automationFeatureEnabled(feature)) return settle(false, 'idle', { reason: '未开启' });
    if (now < automationScheduler.pauseUntil) {
      return settle(false, 'waiting', { reason: '真人暂停中' });
    }
    if (now < Number(state.nextAllowedAt || 0)) {
      return settle(false, state.failures ? 'backoff' : 'waiting', { reason: '退避中' });
    }
    const blockedBy = automationPageOccupiedBy(feature, now);
    if (blockedBy) return settle(false, 'blocked', { blockedBy });
    // 互斥兜底：旧状态若一键操作与全自动同时开启，一键操作优先，
    // 全自动关注/回复等它关闭后再跑，不抢同一页面。
    if (feature !== 'relation' && activeRelationFeature()
      && (pageAutomation.autoFollowFull || pageAutomation.autoReplyFull)) {
      return settle(false, 'blocked', { blockedBy: 'relation', reason: '与一键取关/回关互斥' });
    }
    if (feature !== 'clean' && pageAutomation.cleanRepliesFull) {
      return settle(false, 'blocked', { blockedBy: 'clean', reason: '与全自动清理回复互斥' });
    }

    if (feature === 'relation') {
      const flow = readRelationFlow();
      if (flow && flow.feature === activeRelationFeature()) {
        // 终态让行：done/empty 不再占用调度，其他功能继续跑。
        if (flow.phase === 'done' || flow.phase === 'empty') {
          return settle(false, 'done', { reason: '已完成' });
        }
        if (Number(flow.nextAllowedAt || 0) > now) {
          return settle(false, flow.phase === 'error' ? 'error' : 'waiting', {
            reason: flow.phase === 'error' ? '出错退避中' : '等待下一次操作',
          });
        }
      }
    } else if (feature === 'follow') {
      if (bothFullAutomationsOn() && replyFlowInProgress()) {
        return settle(false, 'blocked', { blockedBy: 'reply', reason: '等待当前回复完成' });
      }
      if (followCooldownRemainingMs() > 0) {
        return settle(false, 'waiting', { reason: '关注冷却中' });
      }
      if (pageAutomation.autoFollowFull) {
        const flow = readFollowFlow();
        if (flow && Number(flow.nextAllowedAt || 0) > now) {
          return settle(false, 'waiting', { reason: '等待下一次裂变' });
        }
      } else if (now < nextVisibleFollowAt) {
        return settle(false, 'waiting', { reason: '关注间隔中' });
      }
    } else if (feature === 'reply') {
      const flow = readFullReplyFlow();
      if (flow?.phase === 'manual-review' && !isHomeTimelineRoute()) {
        return settle(false, 'waiting', { reason: '等待手动检查' });
      }
      // 双开时关注优先：没有平台冷却就不启动新的回复扫描（关注的短间隔/
      // 滚动等待也不抢），只有冷却期间才回复；已开始的回复不受此门限制，
      // 冷却结束也先收尾。关注本身出错退避时回复同样等待，避免两边抢页面。
      if (bothFullAutomationsOn() && followCooldownRemainingMs() <= 0
        && !replyFlowInProgress()) {
        return settle(false, 'waiting', { reason: '全自动关注优先，等待平台冷却' });
      }
      const rateWaitMs = fullReplyRateLimitWaitMs();
      if (rateWaitMs > 0 && !replyFlowInProgress()) {
        return settle(false, 'waiting', { reason: `回复间隔中，约 ${Math.ceil(rateWaitMs / 1000)} 秒后继续` });
      }
      // 回复框已打开/达到上限等等待在 processFullAutoReply 内快速返回 false，
      // 调度层据此同 tick 让行 follow，这里不预先拦截（上限需要它做收尾）。
    }
    return settle(true, 'idle');
  }

  function automationFlowStaleRef(flow, keys) {
    let ref = 0;
    for (const key of keys) ref = Math.max(ref, Number(flow?.[key]) || 0);
    return ref;
  }

  // 陈旧流程恢复：sessionStorage 里的 phase 可能跨页面/跨开关残留，
  // 超过 10 分钟无进展（updatedAt 不再刷新）就按各功能的安全语义重置，
  // 避免永久卡在 seed-page/discover-search/collecting 等旧阶段。
  // 正在运行/有未 settle 旧运行的功能不碰，交给看门狗处理。
  function recoverStaleAutomationFlows(now = Date.now()) {
    const busy = (feature) => {
      const state = automationFeatureState(feature);
      return Boolean(state?.runningGeneration || state?.orphanedGeneration);
    };

    if (pageAutomation.autoFollowFull && !busy('follow')) {
      const flow = readFollowFlow();
      if (flow && ['seed-page', 'discover-search'].includes(String(flow.phase || ''))) {
        const ref = automationFlowStaleRef(flow, ['updatedAt', 'phaseStartedAt', 'searchStartedAt']);
        if (ref && now - ref > AUTOMATION_STALE_FLOW_MS) {
          flow.phase = 'idle';
          flow.phaseHandle = '';
          flow.phaseStartedAt = 0;
          flow.seedEnteredAt = 0;
          flow.searchStartedAt = 0;
          flow.nextAllowedAt = 0;
          saveFollowFlow(flow);
          bridgeSend('XEE_LOG', { line: '全自动关注流程超过 10 分钟无进展，已重置为待机并重新裂变' });
        }
      }
    }

    if (!busy('reply')) {
      const flow = readFullReplyFlow();
      const phase = String(flow?.phase || '');
      // submitting/manual-review 保持安全暂停，绝不自动清理。
      if (flow && ['opening', 'collecting', 'preparing-reply', 'drafting', 'drafted'].includes(phase)) {
        const statusId = location.pathname.match(/\/status\/(\d+)(?:[/?#]|$)/)?.[1] || '';
        const onDetailPage = Boolean(statusId) && statusId === String(flow.tweetId || '');
        const ref = automationFlowStaleRef(flow, ['updatedAt', 'createdAt']);
        if (!onDetailPage && ref && now - ref > AUTOMATION_STALE_FLOW_MS) {
          if (phase === 'drafting' || phase === 'drafted' || flow.generatedReplyText) {
            // 可能已有草稿留在某处：转人工检查，不自动丢弃也不自动发送。
            flow.phase = 'manual-review';
            flow.lastError = '回复流程超过 10 分钟无进展，已暂停请手动检查';
            saveFullReplyFlow(flow);
            bridgeSend('XEE_LOG', { line: '全自动回复流程超过 10 分钟无进展且不在帖子页，已转为手动检查' });
          } else {
            if (flow.tweetId) rememberFullReplyVisited(flow.tweetId);
            clearFullReplyFlow();
            bridgeSend('XEE_LOG', { line: '全自动回复流程超过 10 分钟无进展且不在帖子页，已清理并继续扫描' });
          }
        }
      }
    }

    if (!busy('relation')) {
      const flow = readRelationFlow();
      if (flow && relationFeatureActive(flow.feature)
        && ['loading', 'error'].includes(String(flow.phase || ''))) {
        const ref = automationFlowStaleRef(flow, ['updatedAt', 'createdAt']);
        if (ref && now - ref > AUTOMATION_STALE_FLOW_MS) {
          flow.phase = 'loading';
          flow.nextAllowedAt = 0;
          flow.lastError = '';
          saveRelationFlow(flow);
          // 重置重试但计入失败退避，避免 error 流程每轮无限重试占位。
          noteAutomationFailure('relation',
            new Error('关系列表流程超过 10 分钟无进展，已重置重试'), 'backoff');
          bridgeSend('XEE_LOG', { line: '一键回关/取关流程超过 10 分钟无进展，已重置为重新获取列表并退避重试' });
        }
      }
    }
  }

  // 各功能一轮工作的返回值约定：{ worked, state, error? }。
  // worked=false 表示本轮 idle/waiting，调度层同 tick 让行下一个功能。
  async function runRelationAutomation() {
    await relationTick();
    const flow = readRelationFlow();
    if (flow && (flow.phase === 'done' || flow.phase === 'empty')) {
      return { worked: true, state: 'done' };
    }
    if (flow?.phase === 'error') {
      return { worked: false, state: 'error', error: flow.lastError || '获取账号列表失败' };
    }
    return {
      worked: true,
      state: flow && Number(flow.nextAllowedAt || 0) > Date.now() ? 'waiting' : 'idle',
    };
  }

  async function runFollowAutomation() {
    if (pageAutomation.autoFollowFull) {
      const flow = normalizeFollowFlow(readFollowFlow());
      if (!shouldSkipFollowHumanPause() && await maybeHumanIdleBreak()) {
        return { worked: false, state: 'waiting' };
      }
      const seedPage = seedFollowersPageHandle();
      if ((seedPage && !isOwnSeedPageHandle(seedPage))
        || (isFollowUserSearchPage() && flow.phase === 'discover-search')) {
        await processFissionFollowFlow(flow);
        return { worked: true, state: 'idle' };
      }
      // 停在自己的认证关注者页时走 maybeStart 选目标种子/搜索并导航离开，
      // 不进入 processFission 在自己页面滚动。
      const started = await maybeStartFissionFlow(flow);
      return { worked: Boolean(started), state: started ? 'idle' : 'waiting' };
    }
    if (settings.autoFollow) {
      const worked = await processVisibleFollowMatches();
      return { worked: Boolean(worked), state: worked ? 'idle' : 'waiting' };
    }
    return { worked: false, state: 'idle' };
  }

  async function runReplyAutomation() {
    const worked = await processFullAutoReply();
    return { worked: Boolean(worked), state: worked ? 'idle' : 'waiting' };
  }


  // 全自动清理回复：到自己的 with_replies 页，删除 N 天前的自己的回复。
  const CLEAN_REPLY_DAILY_KEY = 'xee-clean-reply-daily-v1';
  let cleanReplyNoProgressScrolls = 0;
  function cleanReplyDailyRecord() {
    const today = new Date().toDateString();
    try {
      const rec = JSON.parse(localStorage.getItem(CLEAN_REPLY_DAILY_KEY) || 'null');
      if (rec?.date === today) return rec;
    } catch (_) {}
    return { date: today, count: 0 };
  }
  function cleanReplySettings() {
    const days = Number(settings.cleanReplyDaysAgo);
    const dailyMax = Number(settings.cleanReplyDailyMax);
    return {
      daysAgo: Number.isFinite(days) && days >= 0 ? Math.min(3650, Math.floor(days)) : 3,
      dailyMax: Number.isFinite(dailyMax) && dailyMax >= 1 ? Math.min(2000, Math.floor(dailyMax)) : 80,
      includeNested: settings.cleanReplyIncludeNested === true,
      maxChars: Number.isFinite(Number(settings.cleanReplyMaxChars)) ? Math.max(0, Math.min(10000, Math.floor(Number(settings.cleanReplyMaxChars)))) : 50,
      intervalMinSec: Number.isFinite(Number(settings.cleanReplyIntervalMinSec)) ? Math.max(0, Math.min(3600, Number(settings.cleanReplyIntervalMinSec))) : 3,
      intervalMaxSec: Number.isFinite(Number(settings.cleanReplyIntervalMaxSec)) ? Math.max(0, Math.min(3600, Number(settings.cleanReplyIntervalMaxSec))) : 20,
    };
  }
  function ownHandleForClean() {
    const first = String(settings.ownHandles || 'astrovelab').split(/[,\s]+/).filter(Boolean)[0] || 'astrovelab';
    return first.replace(/^@/, '');
  }
  async function deleteOwnReplyArticle(article) {
    const menuButton = article.querySelector('button[data-testid="caret"], button[aria-label="更多"], button[aria-label="More"]');
    if (!menuButton) return false;
    menuButton.scrollIntoView({ block: 'center' });
    await wait(350);
    menuButton.click();
    const end = Date.now() + 4000;
    let deleteItem = null;
    while (Date.now() < end && !deleteItem) {
      deleteItem = Array.from(document.querySelectorAll('[role="menuitem"], [data-testid="Dropdown"] [role="button"]'))
        .find((el) => /^(删除|Delete)$/.test(String(el.textContent || '').trim()));
      if (!deleteItem) await wait(180);
    }
    if (!deleteItem) { document.body.click(); return false; }
    deleteItem.click();
    const confirmEnd = Date.now() + 4000;
    let confirm = null;
    while (Date.now() < confirmEnd && !confirm) {
      confirm = document.querySelector('[data-testid="confirmationSheetConfirm"]')
        || Array.from(document.querySelectorAll('[role="dialog"] button, [data-testid="confirmationSheetDialog"] button'))
          .find((el) => /^(删除|Delete)$/.test(String(el.textContent || '').trim()));
      if (!confirm) await wait(180);
    }
    if (!confirm) return false;
    confirm.click();
    await wait(900);
    return true;
  }
  async function processCleanReplies() {
    const { daysAgo, dailyMax, includeNested, maxChars, intervalMinSec, intervalMaxSec } = cleanReplySettings();
    const daily = cleanReplyDailyRecord();
    if (daily.count >= dailyMax) {
      bridgeSend('XEE_LOG', { line: `全自动清理回复已达每天上限 ${dailyMax} 条，停止` });
      bridgeSend('XEE_PAGE_AUTOMATION_STOP', { feature: 'cleanRepliesFull' });
      return { worked: true, state: 'done' };
    }
    const handle = ownHandleForClean();
    const targetPath = `/${handle}/with_replies`;
    if (location.pathname.toLowerCase() !== targetPath.toLowerCase()) {
      location.assign(`https://x.com${targetPath}`);
      return { worked: true, state: 'waiting' };
    }
    const cutoff = Date.now() - daysAgo * 86400000;
    const articles = Array.from(document.querySelectorAll('article[data-testid="tweet"]'));
    for (const article of articles) {
      if ((authorHandle(article) || '').toLowerCase() !== handle.toLowerCase()) continue;
      const timeEl = article.querySelector('time[datetime]');
      const at = timeEl ? Date.parse(timeEl.getAttribute('datetime')) : NaN;
      if (!Number.isFinite(at) || at >= cutoff) continue;
      const tweetId = getTweetId(article);
      const data = tweetId ? tweetDataStore.get(String(tweetId)) : null;
      const isReply = Boolean(data?.replyToTweetId)
        || /回复\s*@|Replying to/i.test(article.textContent || '');
      if (!isReply) continue;
      const isNested = Boolean(data?.replyToTweetId && data?.conversationId
        && String(data.replyToTweetId) !== String(data.conversationId));
      if (!includeNested && (isNested || !data?.replyToTweetId)) continue;
      if (maxChars > 0) {
        const replyText = String(data?.text || getPostText(article) || '').trim();
        if ([...replyText].length >= maxChars) continue;
      }
      setAutomationStep('clean', 3);
      const deleted = await deleteOwnReplyArticle(article);
      if (!deleted) return { worked: false, state: 'waiting', error: '未找到删除菜单，已暂停清理' };
      daily.count += 1;
      try { localStorage.setItem(CLEAN_REPLY_DAILY_KEY, JSON.stringify(daily)); } catch (_) {}
      if (tweetId) void bumpDaily('delete', String(tweetId)).catch(() => {});
      cleanReplyNoProgressScrolls = 0;
      bridgeSend('XEE_LOG', { line: `已清理 ${daysAgo} 天前的回复 ${tweetId || ''}（今日 ${daily.count}/${dailyMax}）` });
      setAutomationStatusNotice('clean', `已清理 ${daily.count}/${dailyMax} 条（${daysAgo} 天前）`, 4000);
      const lo = Math.min(intervalMinSec, intervalMaxSec); const hi = Math.max(intervalMinSec, intervalMaxSec);
      await wait(Math.round((lo + Math.random() * (hi - lo)) * 1000));
      return { worked: true, state: 'idle' };
    }
    // 本屏没有可清理的：向下滚动找更旧的；连续多次无进展判定清理完成。
    setAutomationStep('clean', 2);
    const before = window.scrollY;
    window.scrollBy(0, Math.round(window.innerHeight * 1.6));
    await wait(350);
    if (Math.abs(window.scrollY - before) < 40) cleanReplyNoProgressScrolls += 1;
    else cleanReplyNoProgressScrolls = 0;
    if (cleanReplyNoProgressScrolls >= 6) {
      bridgeSend('XEE_LOG', { line: `全自动清理回复完成：${daysAgo} 天前无更多可清理回复（今日已清理 ${daily.count} 条）` });
      bridgeSend('XEE_PAGE_AUTOMATION_STOP', { feature: 'cleanRepliesFull' });
      cleanReplyNoProgressScrolls = 0;
      return { worked: true, state: 'done' };
    }
    return { worked: true, state: 'waiting' };
  }
  async function runCleanAutomation() {
    const result = await processCleanReplies();
    return result;
  }

  const AUTOMATION_RUNNERS = {
    clean: { run: runCleanAutomation, failLabel: '全自动清理回复失败' },
    relation: { run: runRelationAutomation, failLabel: '一键操作失败' },
    follow: { run: runFollowAutomation, failLabel: '自动关注失败' },
    reply: { run: runReplyAutomation, failLabel: '全自动回复失败' },
  };

  // 在页面锁保护下跑一轮某功能。失败（抛错或返回 error）计 failures 并
  // 指数退避（上限 60 秒），成功清零。运行期间被看门狗/关闭判定失效的
  // 旧运行 settle 时不改调度状态、不清新锁。
  async function runAutomationFeature(feature) {
    const state = automationFeatureState(feature);
    const generation = tryAcquireAutomationLock(feature);
    if (!generation) return { ran: false, worked: false, state: state?.state || 'idle' };
    const stillCurrent = () => state.runningGeneration === generation
      && !state.orphanedGeneration;
    try {
      const result = await AUTOMATION_RUNNERS[feature].run();
      if (!stillCurrent()) return { ran: true, worked: false, state: 'stalled', orphaned: true };
      if (result?.error) {
        noteAutomationFailure(feature, result.error, result.state || 'error');
        bridgeSend('XEE_LOG', {
          line: `${AUTOMATION_RUNNERS[feature].failLabel}：${state.lastError}（退避 ${Math.ceil((state.nextAllowedAt - Date.now()) / 1000)} 秒后重试）`,
        });
        return { ran: true, worked: false, state: state.state, error: result.error };
      }
      state.failures = 0;
      state.lastError = '';
      state.nextAllowedAt = 0;
      if (result?.worked) noteAutomationSuccess();
      state.state = result?.state || (result?.worked ? 'idle' : 'waiting');
      return { ran: true, worked: Boolean(result?.worked), state: state.state };
    } catch (error) {
      if (!stillCurrent()) return { ran: true, worked: false, state: 'stalled', orphaned: true };
      noteAutomationFailure(feature, error, 'backoff');
      bridgeSend('XEE_LOG', {
        line: `${AUTOMATION_RUNNERS[feature].failLabel}：${state.lastError}（退避 ${Math.ceil((state.nextAllowedAt - Date.now()) / 1000)} 秒后重试）`,
      });
      return { ran: true, worked: false, state: state.state, error };
    } finally {
      releaseAutomationLock(feature, generation);
    }
  }

  // updateAutomationStatus 本身已兜底，这里保留语义明确的别名供调度入口使用。
  function safeUpdateAutomationStatus() {
    updateAutomationStatus();
  }

  // 定时开关：时段内自动开启全自动回复+关注，时段外自动停止（支持跨夜）。
  let lastScheduleCheckAt = 0;
  function scheduleWindowActive(now = new Date()) {
    const parse = (value, fallback) => {
      const match = String(value || '').match(/^(\d{1,2}):(\d{2})$/);
      if (!match) return fallback;
      return Math.min(23, Number(match[1])) * 60 + Math.min(59, Number(match[2]));
    };
    const start = parse(settings.scheduleStart, 9 * 60);
    const end = parse(settings.scheduleEnd, 23 * 60);
    const current = now.getHours() * 60 + now.getMinutes();
    if (start === end) return true;
    return start < end ? current >= start && current < end : current >= start || current < end;
  }
  function checkScheduleAutomation() {
    if (!settings.scheduleEnabled) return;
    const now = Date.now();
    if (now - lastScheduleCheckAt < 20000) return;
    lastScheduleCheckAt = now;
    const active = scheduleWindowActive();
    if (active && !(pageAutomation.autoReplyFull && pageAutomation.autoFollowFull)) {
      bridgeSend('XEE_LOG', { line: `定时开关：进入 ${settings.scheduleStart}–${settings.scheduleEnd} 时段，自动开启全自动回复+全自动关注` });
      bridgeSend('XEE_PAGE_AUTOMATION_SET', { status: { autoReplyFull: true, autoFollowFull: true } });
    } else if (!active && (pageAutomation.autoReplyFull || pageAutomation.autoFollowFull)) {
      bridgeSend('XEE_LOG', { line: `定时开关：已到 ${settings.scheduleEnd}，自动停止全自动回复+全自动关注` });
      bridgeSend('XEE_PAGE_AUTOMATION_SET', { status: { autoReplyFull: false, autoFollowFull: false } });
    }
  }
  // 卡死自恢复：开关开着但超过 5 分钟无心跳则刷新页面，10 分钟内最多 1 次防循环。
  function checkStuckReload(now = Date.now()) {
    const anyOn = pageAutomation.autoReplyFull || pageAutomation.autoFollowFull
      || pageAutomation.unfollowNonBlueV || pageAutomation.followBlueFollowers || pageAutomation.cleanRepliesFull;
    if (!anyOn) return;
    const lock = automationScheduler.lock;
    if (!lock) return; // 没在跑不算卡死，避免刚启用时拿旧心跳误刷新
    const lastBeat = Number(automationFeatureState(lock.owner)?.lastHeartbeatAt || lock.acquiredAt || 0);
    if (!lastBeat || now - lastBeat < 5 * 60 * 1000) return;
    let lastReloadAt = 0;
    try { lastReloadAt = Number(sessionStorage.getItem('xee-stuck-reload-at-v1')) || 0; } catch (_) {}
    if (now - lastReloadAt < 10 * 60 * 1000) return;
    try { sessionStorage.setItem('xee-stuck-reload-at-v1', String(now)); } catch (_) {}
    bridgeSend('XEE_LOG', { line: '卡死自恢复：自动化超过 5 分钟无心跳，刷新页面恢复' });
    location.reload();
  }

  async function automationTick() {
    try {
      const now = Date.now();
      // 看门狗先行：锁被占时也要检查是否卡住，不能直接 return 跳过。
      checkAutomationWatchdog(now);
      checkScheduleAutomation();
      checkStuckReload(now);
      safeUpdateAutomationStatus();
      if (!document.body) return;
      // 功能刚开启、正在等新设置同步时不抢跑，避免用旧设置建队列/扫帖。
      if (pendingAutomationEnable.size) return;
      if (automationScheduler.lock || automationScheduler.tickLoopActive) return;
      if (now < automationScheduler.tickNextAllowedAt) return;

      automationScheduler.tickLoopActive = true;
      try {
        // 双开模式切换依赖冷却状态：先同步其他标签页触发的冷却（内部
        // 2.5 秒节流），避免本页不知道已冷却还一直挡着回复。
        if (bothFullAutomationsOn()) await syncFollowCooldownStatus();
        noteFollowReplyMode();
        recoverStaleAutomationFlows(now);
        // 已关闭功能的残留流程清掉（与旧行为一致），不占调度。
        if (!activeRelationFeature() && readRelationFlow()) clearRelationFlow();
        if (!pageAutomation.autoFollowFull && readFollowFlow()) clearFollowFlow();
        // 先刷新全部功能状态供状态行显示，再按优先级逐个尝试：
        // 没干活/终态/出错的功能让行下一个，干了活就结束本 tick。
        for (const feature of AUTOMATION_FEATURE_ORDER) automationEligibility(feature, now);
        for (const feature of automationPriorityOrder()) {
          if (automationScheduler.lock) break;
          const eligibility = automationEligibility(feature);
          if (!eligibility.eligible) continue;
          const result = await runAutomationFeature(feature);
          if (!result.ran) break;
          if (result.worked) break;
        }
        noteFollowReplyMode();
        automationScheduler.tickFailures = 0;
        automationScheduler.tickNextAllowedAt = 0;
      } finally {
        automationScheduler.tickLoopActive = false;
      }
      safeUpdateAutomationStatus();
    } catch (error) {
      // tick 顶层兜底：记日志并退避，避免 interval 每轮重复抛错静默卡住；
      // 看门狗检查在退避判断之前，卡住的锁仍能被回收。
      automationScheduler.tickFailures += 1;
      automationScheduler.tickNextAllowedAt = Date.now()
        + automationBackoffMs(automationScheduler.tickFailures);
      bridgeSend('XEE_LOG', {
        line: `自动化调度异常：${error.message || String(error)}（退避 ${Math.ceil(automationBackoffMs(automationScheduler.tickFailures) / 1000)} 秒后重试）`,
      });
    }
  }

  function automationTickIntervalMs() {
    const followEnabled = settings.autoFollow || pageAutomation.autoFollowFull
      || pageAutomation.unfollowNonBlueV || pageAutomation.followBlueFollowers;
    if (!followEnabled) return 1800;
    // 取关不需要等待关注冷却，轮询间隔也压到最短，加快整批处理速度。
    if (pageAutomation.unfollowNonBlueV) return 120;
    return Math.max(100, Math.min(1800, configuredTimeMs(settings.followIntervalMs, 250)));
  }

  let automationLoopIntervalMs = 0;
  function startAutomationLoop() {
    const interval = automationTickIntervalMs();
    if (!automationTimer || interval !== automationLoopIntervalMs) {
      if (automationTimer) clearInterval(automationTimer);
      automationLoopIntervalMs = interval;
      automationTimer = setInterval(automationTick, interval);
    }
    refreshStatus();
    updateAutomationStatus();
  }

  // --- Observer / init ----------------------------------------------------
  const ARTICLE_SELECTOR = 'article[data-testid="tweet"], article';
  const OWN_EXTENSION_SELECTOR = '.xee-heat-badge, [data-xee-ai-action], [data-xee-ai-button], [data-xee-views-action], [data-xee-views-link], [data-xee-engagement-percent], .xee-engagement-percent, .xee-ai-panel, .xee-leaderboard, .xee-toast, .xee-automation-status';

  function isExtensionMutationNode(node) {
    const element = node?.nodeType === Node.ELEMENT_NODE ? node : node?.parentElement;
    return Boolean(element?.closest?.(OWN_EXTENSION_SELECTOR));
  }

  function addTopLevelArticle(article, output) {
    if (!(article instanceof HTMLElement)) return;
    let top = article;
    let parent = top.parentElement?.closest(ARTICLE_SELECTOR);
    while (parent) {
      top = parent;
      parent = top.parentElement?.closest(ARTICLE_SELECTOR);
    }
    if (top.matches(ARTICLE_SELECTOR)
      && (top.getAttribute('data-testid') === 'tweet' || top.querySelector('a[href*="/status/"]'))) {
      output.add(top);
    }
  }

  function collectArticlesFromNode(node, output) {
    if (!(node instanceof HTMLElement) || isExtensionMutationNode(node)) return;
    const closest = node.closest(ARTICLE_SELECTOR);
    if (closest) addTopLevelArticle(closest, output);
    if (node.matches(ARTICLE_SELECTOR)) addTopLevelArticle(node, output);
    node.querySelectorAll(ARTICLE_SELECTOR).forEach((article) => addTopLevelArticle(article, output));
  }

  function unindexArticlesInNode(node) {
    if (!(node instanceof HTMLElement) || isExtensionMutationNode(node)) return;
    if (node.matches(ARTICLE_SELECTOR)) unindexArticle(node);
    node.querySelectorAll(ARTICLE_SELECTOR).forEach(unindexArticle);
  }

  function handleDomMutations(records) {
    const affected = new Set();
    let leaderboardChanged = false;
    for (const record of records) {
      if (isExtensionMutationNode(record.target)) continue;
      if (record.type === 'childList' && record.addedNodes.length
        && Array.from(record.addedNodes).every(isExtensionMutationNode)) continue;
      if (record.target instanceof HTMLElement) {
        const nearest = record.target.closest(ARTICLE_SELECTOR);
        if (nearest) addTopLevelArticle(nearest, affected);
      } else if (record.target.parentElement) {
        const nearest = record.target.parentElement.closest(ARTICLE_SELECTOR);
        if (nearest) addTopLevelArticle(nearest, affected);
      }
      if (record.type === 'childList') {
        for (const node of record.removedNodes) {
          unindexArticlesInNode(node);
          if (node instanceof HTMLElement && !isExtensionMutationNode(node)
            && (node.matches(ARTICLE_SELECTOR) || node.querySelector(ARTICLE_SELECTOR))) leaderboardChanged = true;
        }
        for (const node of record.addedNodes) {
          collectArticlesFromNode(node, affected);
          if (node instanceof HTMLElement && !isExtensionMutationNode(node)
            && (node.matches(ARTICLE_SELECTOR) || node.querySelector(ARTICLE_SELECTOR))) leaderboardChanged = true;
        }
      }
    }
    if (affected.size) scheduleRenderForArticles(affected);
    if (leaderboardChanged) scheduleLeaderboardRender();
    scheduleComposerAiInjection();
  }

  function startObservers() {
    const root = document.documentElement || document;
    const observer = new MutationObserver(handleDomMutations);
    observer.observe(root, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['aria-label', 'aria-pressed', 'data-testid', 'data-engagement-action', 'data-user-id', 'datetime', 'href'],
      characterData: true,
    });
    scheduleRender();
    scheduleComposerAiInjection();
    // Heat velocity changes slowly; avoid rescanning the entire virtualized
    // timeline every two seconds. Metrics and newly inserted tweets are handled
    // immediately by the GraphQL hook and targeted MutationObserver work above.
    setInterval(scheduleRender, 60000);
  }

  loadTweetViewHistory();
  requestSettings();
  requestPageAutomation();
  refreshStatus();
  if (document.documentElement) startObservers();
  else document.addEventListener('DOMContentLoaded', startObservers, { once: true });
})();

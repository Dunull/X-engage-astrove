const ext = typeof browser !== 'undefined' ? browser : chrome;

const DEFAULTS = {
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
  uiFontScale: 1,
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

// 输入后尽快保存：popup 关闭会销毁页面，等待太久容易丢掉刚输入的值。
const AUTO_SAVE_DELAY_MS = 350;
let settings = { ...DEFAULTS };
let templateList = [];
let selectedTemplateId = 'default';
let pendingClearKey = false;
let settingsLoaded = false;
let saveQueue = Promise.resolve();
let activeSettingsSaves = 0;
let saveErrorMessage = '';
let followCooldownUntil = 0;
let pageAutomationStatus = {
  autoReplyFull: false,
  autoFollowFull: false,
  unfollowNonBlueV: false,
  followBlueFollowers: false,
  cleanRepliesFull: false,
};
let pageAutomationTabId = null;
let pageAutomationAvailable = false;
const autoSaveTimers = new Map();
const POPUP_FONT_SIZES = [8, 9, 10, 11, 12, 13, 16, 18, 21];
const darkScheme = window.matchMedia?.('(prefers-color-scheme: dark)') || null;

const $ = (id) => document.getElementById(id);
const REPLY_POST_LANGUAGES = ['en', 'zh', 'ja'];
const FOLLOW_REGION_LANGUAGES = ['zh', 'ja', 'en'];

function normalizeSelection(raw, allowed, fallback, legacyAll = fallback) {
  if (Array.isArray(raw)) return raw.filter((value) => allowed.includes(value));
  if (raw === 'all') return legacyAll.slice();
  if (allowed.includes(raw)) return [raw];
  return fallback.slice();
}

function normalizedFontScale(value = settings.uiFontScale) {
  const scale = Number(value);
  return [1, 1.1, 1.2, 1.3, 1.4].includes(scale) ? scale : 1;
}

function applyPopupFontScale(value = settings.uiFontScale) {
  const scale = normalizedFontScale(value);
  document.documentElement.style.setProperty('--xee-font-scale', String(scale));
  for (const size of POPUP_FONT_SIZES) {
    const variable = `--xee-font-size-${String(size).replace('.', '-')}px`;
    document.documentElement.style.setProperty(variable, `${Math.round(size * 1.15 * scale * 10) / 10}px`);
  }
}

function applyPopupTheme(mode = 'system') {
  const resolved = mode === 'dark' || (mode === 'system' && Boolean(darkScheme?.matches)) ? 'dark' : 'light';
  document.documentElement.dataset.theme = resolved;
  document.documentElement.dataset.themeMode = mode;
  const label = { system: '跟随系统', light: '亮色模式', dark: '深色模式' }[mode] || '跟随系统';
  const status = $('overview-theme');
  if (status) status.textContent = label;
}

darkScheme?.addEventListener?.('change', () => {
  if ((settings.themeMode || 'system') === 'system') applyPopupTheme('system');
});

function renderFollowCooldown() {
  const remainingMs = Math.max(0, followCooldownUntil - Date.now());
  const remainingSeconds = Math.ceil(remainingMs / 1000);
  const formatted = `${String(Math.floor(remainingSeconds / 60)).padStart(2, '0')}:${String(remainingSeconds % 60).padStart(2, '0')}`;
  const overview = $('overview-follow-cooldown');
  if (overview) {
    overview.textContent = remainingMs ? formatted : '无';
    overview.dataset.state = remainingMs ? 'active' : 'inactive';
    overview.title = remainingMs ? 'X 关注限流后暂停自动关注中（冷却时长可在自动化设置中调整）' : '当前没有关注冷却';
  }
  const panel = $('follow-cooldown');
  if (panel) {
    panel.hidden = !remainingMs;
    panel.textContent = remainingMs ? `检测到关注限流，自动关注暂停：${formatted}` : '未触发关注冷却';
  }
}

const PAGE_AUTOMATION_LABELS = {
  autoFollowFull: '全自动关注',
  autoReplyFull: '全自动回复',
  unfollowNonBlueV: '一键取关非蓝 V',
  followBlueFollowers: '一键回关蓝 V 粉丝',
  cleanRepliesFull: '全自动清理回复',
};

function updatePageAutomationUi() {
  const controls = [
    ['auto-follow-full', 'autoFollowFull', 'overview-auto-follow-full'],
    ['auto-reply-full', 'autoReplyFull', 'overview-auto-reply-full'],
    ['unfollow-non-blue', 'unfollowNonBlueV', 'overview-unfollow-non-blue'],
    ['follow-blue-followers', 'followBlueFollowers', 'overview-follow-blue-followers'],
    ['clean-replies-full', 'cleanRepliesFull', 'overview-clean-replies-full'],
  ];
  for (const [id, feature, statusId] of controls) {
    const enabled = Boolean(pageAutomationStatus[feature]);
    const button = $(id);
    if (button) {
      button.textContent = enabled ? '停止' : '启用';
      button.dataset.state = enabled ? 'enabled' : 'disabled';
      button.setAttribute('aria-pressed', String(enabled));
      button.disabled = !pageAutomationAvailable || button.dataset.busy === 'true';
      button.title = pageAutomationAvailable
        ? `${enabled ? '停止' : '启用'}当前标签页的${PAGE_AUTOMATION_LABELS[feature] || ''}`
        : '请在已加载 X-Engaga-Astrove 的 X 页面使用';
    }
    const status = $(statusId);
    if (status) {
      status.textContent = enabled ? '开启' : '关闭';
      status.dataset.state = enabled ? 'enabled' : 'disabled';
    }
  }
}

function updateOverviewStatus() {
  const flags = [
    ['overview-auto-like', settings.autoLike],
    ['overview-auto-draft', settings.autoReplyDraft],
    ['overview-auto-follow', settings.autoFollow],
    ['overview-leaderboard', settings.leaderboardEnabled],
  ];
  for (const [id, enabled] of flags) {
    const node = $(id);
    if (!node) continue;
    node.textContent = enabled ? '开启' : '关闭';
    node.dataset.state = enabled ? 'enabled' : 'disabled';
  }
  const providers = {
    'x-grok': 'X 内置 Grok', gemini: 'Google Gemini', openai: 'OpenAI 兼容接口',
    ollama: '本地 Ollama', pollinations: 'Pollinations', auto: '自动回退',
  };
  const provider = $('overview-ai-provider');
  if (provider) provider.textContent = providers[settings.aiProvider] || '未配置';
  applyPopupTheme(settings.themeMode || 'system');
  applyPopupFontScale(settings.uiFontScale);
  applySettingTooltips();
  updatePageAutomationUi();
  renderFollowCooldown();
}

async function sendMessage(message) {
  return ext.runtime.sendMessage(message);
}

function activateTab(name) {
  document.querySelectorAll('.tab').forEach((button) => button.classList.toggle('is-active', button.dataset.tab === name));
  document.querySelectorAll('.tab-panel').forEach((panel) => panel.classList.toggle('is-active', panel.id === `tab-${name}`));
}

document.querySelectorAll('.tab').forEach((button) => button.addEventListener('click', () => activateTab(button.dataset.tab)));

function setHeaderStatus(state, label) {
  const node = $('page-status');
  node.dataset.state = state;
  node.querySelector('span').textContent = label;
}

async function activeTab() {
  const [tab] = await ext.tabs.query({ active: true, currentWindow: true });
  return tab || null;
}

function isXPage(tab) {
  try { return ['x.com', 'www.x.com', 'pro.x.com'].includes(new URL(tab?.url || '').hostname); }
  catch (_) { return false; }
}

let pageAutomationRefreshSeq = 0;
async function refreshPageAutomationStatus(tab = null) {
  const target = tab || await activeTab();
  const refreshId = ++pageAutomationRefreshSeq;
  pageAutomationStatus = {
    autoReplyFull: false,
    autoFollowFull: false,
    unfollowNonBlueV: false,
    followBlueFollowers: false,
    cleanRepliesFull: false,
  };
  pageAutomationAvailable = false;
  pageAutomationTabId = isXPage(target) ? target.id : null;
  updatePageAutomationUi();
  if (!pageAutomationTabId) return pageAutomationStatus;
  try {
    const response = await ext.tabs.sendMessage(target.id, { type: 'XEE_PAGE_AUTOMATION_GET' });
    if (refreshId !== pageAutomationRefreshSeq) return pageAutomationStatus;
    if (!response?.ok) throw new Error(response?.error || '无法读取本页自动化状态');
    pageAutomationStatus = {
      autoReplyFull: response.status?.autoReplyFull === true,
      autoFollowFull: response.status?.autoFollowFull === true,
      unfollowNonBlueV: response.status?.unfollowNonBlueV === true,
      followBlueFollowers: response.status?.followBlueFollowers === true,
      cleanRepliesFull: response.status?.cleanRepliesFull === true,
    };
    pageAutomationAvailable = true;
  } catch (_) {
    if (refreshId !== pageAutomationRefreshSeq) return pageAutomationStatus;
    pageAutomationAvailable = false;
  }
  updatePageAutomationUi();
  return pageAutomationStatus;
}

async function loadSettings() {
  const response = await sendMessage({ type: 'XEE_GET_SETTINGS' });
  if (!response?.ok) throw new Error(response?.error || '读取设置失败');
  settings = { ...DEFAULTS, ...(response.settings || {}) };
  templateList = Array.isArray(settings.aiPromptTemplates) && settings.aiPromptTemplates.length
    ? settings.aiPromptTemplates.map((item, index) => ({ ...item, id: item.id || `template-${index + 1}` }))
    : DEFAULTS.aiPromptTemplates.map((item) => ({ ...item }));
  fillForm();
  return settings;
}

const BADGE_STYLES = ['pill-solid', 'solid', 'gradient', 'glass', 'terminal', 'ticket', 'stamp', 'underline', 'plain'];
const BADGE_PREVIEW_CSS = {
  'pill-solid': 'background:rgba(220,38,38,.2);color:#b91c1c;border:1px solid transparent;border-radius:999px',
  outline: 'background:transparent;color:#b91c1c;border:1.5px solid #dc2626;border-radius:999px',
  solid: 'background:#dc2626;color:#fff;border:1px solid transparent;border-radius:999px',
  gradient: 'background:linear-gradient(120deg,#dc2626,#8b5cf6 70%,#ec4899);color:#fff;border:1px solid transparent;border-radius:999px',
  glass: 'background:rgba(220,38,38,.16);color:#b91c1c;border:1px solid rgba(255,255,255,.55);border-radius:999px;box-shadow:inset 0 1px 0 rgba(255,255,255,.5),0 2px 8px rgba(0,0,0,.08)',
  terminal: 'background:#0d1117;color:#3fb950;border:1px solid #30363d;border-radius:4px;font-family:ui-monospace,Menlo,Consolas,monospace',
  ticket: 'background:rgba(220,38,38,.14);color:#b91c1c;border:1.5px dashed #dc2626;border-radius:6px',
  stamp: 'background:transparent;color:#b91c1c;border:2px double #dc2626;border-radius:4px;transform:rotate(-2deg)',
  underline: 'background:transparent;color:#b91c1c;border:0;border-bottom:2px dotted #dc2626;border-radius:0;padding:1px 2px',
  plain: 'background:transparent;color:#b91c1c;border:0;border-radius:0;padding:1px 2px;font-size:14px',
};
const BADGE_STYLE_LABELS = {
  'pill-solid': '彩色徽章', outline: '描边线框', solid: '实心色块', gradient: '渐变流光',
  glass: '毛玻璃', terminal: '等宽终端', ticket: '票据虚线',
  stamp: '印章', underline: '极简下划线', plain: '纯文字',
};
function currentBadgeIcon() {
  if (!$('badge-icon-enabled')?.checked) return '';
  const style = document.querySelector('input[name="badge-icon-style"]:checked')?.value || settings.badgeIconStyle || 'emoji';
  const sample = BADGE_ICON_SAMPLES[style] || BADGE_ICON_SAMPLES.emoji;
  return sample.split(' ')[3];
}

function renderBadgeStyleOptions(selected) {
  const host = $('badge-style-options');
  if (!host) return;
  host.innerHTML = BADGE_STYLES.map((style) => `
    <label class="badge-style-option badge-style-option--chip" title="${BADGE_STYLE_LABELS[style]}">
      <input type="radio" name="badge-style" id="badge-style-${style}" value="${style}"${style === selected ? ' checked' : ''}>
      <span class="badge-preview-chip" style="${BADGE_PREVIEW_CSS[style]}">${currentBadgeIcon()}近10k/h</span>
    </label>`).join('');
  for (const input of host.querySelectorAll('input[name="badge-style"]')) {
    input.addEventListener('change', () => onSettingChanged(input.id, 'display', true));
  }
}

const BADGE_ICON_STYLES = ['emoji', 'text', 'weather', 'animal', 'heart', 'star', 'signal', 'moon'];
const BADGE_ICON_LABELS = { emoji: '默认图标', text: '文字图标', arrow: '箭头图标', weather: '天气图标', plant: '植物图标', animal: '动物图标', heart: '心形图标', star: '星星图标', signal: '信号图标', moon: '月亮图标' };
const BADGE_ICON_SAMPLES = {
  emoji: '🥀 🌱 🚀 🔥', text: '停 稳 涨 爆', arrow: '↘ → ↗ ⇈',
  weather: '🌧 ☁ ⛅ ☀', plant: '🍂 🌱 🌿 🌳', animal: '🐌 🐢 🐇 🐆',
  heart: '🤍 💛 🧡 ❤️', star: '☆ ★ ⭐ 🌟', signal: '▁ ▃ ▅ █', moon: '🌑 🌒 🌓 🌕',
};
function renderBadgeIconOptions(selected) {
  const host = $('badge-icon-options');
  if (!host) return;
  host.innerHTML = BADGE_ICON_STYLES.map((style) => `
    <label class="badge-style-option badge-style-option--icons" title="${BADGE_ICON_LABELS[style]}">
      <input type="radio" name="badge-icon-style" id="badge-icon-${style}" value="${style}"${style === selected ? ' checked' : ''}>
      <span class="badge-icon-sample">${BADGE_ICON_SAMPLES[style]}</span>
    </label>`).join('');
  for (const input of host.querySelectorAll('input[name="badge-icon-style"]')) {
    input.addEventListener('change', () => { onSettingChanged(input.id, 'display', true); renderBadgeStyleOptions(document.querySelector('input[name="badge-style"]:checked')?.value || 'pill-solid'); });
  }
  host.classList.toggle('is-disabled', !$('badge-icon-enabled').checked);
}

function setValue(id, value) {
  const element = $(id);
  if (!element) return;
  if (element.type === 'checkbox') element.checked = Boolean(value);
  else element.value = value ?? '';
}

function setDurationValue(id, value, divisor) {
  const milliseconds = Number(value);
  if (!Number.isFinite(milliseconds)) {
    setValue(id, '');
    return;
  }
  const duration = Math.max(10, milliseconds) / divisor;
  setValue(id, String(Number(duration.toPrecision(12))));
}

function fillForm({ markLoaded = true } = {}) {
  setValue('ai-provider', settings.aiProvider);
  setValue('ai-model', settings.aiModel);
  setValue('ai-count', settings.aiReplyCount);
  setValue('ai-max-chars-min', Math.max(1, Math.min(280, Number(settings.maxCharsMin) || 30)));
  setValue('ai-max-chars-max', Math.max(1, Math.min(280, Number(settings.maxCharsMax) || 80)));
  setValue('ai-base-url', settings.aiBaseUrl);
  setValue('ollama-url', settings.aiOllamaUrl);
  setValue('ollama-model', settings.aiOllamaModel);
  // The password input masks the saved key as dots; the raw value stays in the extension popup only.
  setValue('ai-key', settings.aiApiKey || '');
  setValue('system-prompt', settings.aiSysPrompt);
  setValue('temporary-chat', settings.aiTemporaryChat);
  setValue('reply-language-mode', settings.replyLanguageMode || 'ja');
  const postLanguages = normalizeSelection(settings.replyPostLanguage, ['auto', ...REPLY_POST_LANGUAGES], ['zh', 'ja'], ['zh', 'ja']);
  for (const language of ['auto', ...REPLY_POST_LANGUAGES]) {
    setValue(`reply-post-language-${language}`, postLanguages.includes(language));
  }
  setValue('auto-like', settings.autoLike);
  setValue('auto-draft', settings.autoReplyDraft);
  setValue('daily-like-limit', settings.dailyLikeLimit);
  setValue('daily-reply-limit', settings.dailyReplyLimit);
  setValue('full-reply-interval-min', settings.fullReplyIntervalMinSec);
  setValue('full-reply-interval-max', settings.fullReplyIntervalMaxSec);
  setValue('clean-reply-days-ago', settings.cleanReplyDaysAgo);
  setValue('clean-reply-daily-max', settings.cleanReplyDailyMax);
  setValue('clean-reply-max-chars', settings.cleanReplyMaxChars);
  setValue('clean-reply-include-nested', settings.cleanReplyIncludeNested === true);
  setValue('clean-reply-interval-min', settings.cleanReplyIntervalMinSec);
  setValue('clean-reply-interval-max', settings.cleanReplyIntervalMaxSec);
  const fullReplyExclude = new Set(Array.isArray(settings.fullReplyExclude) ? settings.fullReplyExclude : []);
  setValue('full-reply-exclude-blue', fullReplyExclude.has('non-blue'));
  setValue('full-reply-exclude-text-only', fullReplyExclude.has('text-only'));
  setValue('full-reply-exclude-image-only', fullReplyExclude.has('image-only'));
  setValue('full-reply-exclude-mutual', fullReplyExclude.has('mutual'));
  setValue('min-heat-per-hour', settings.minHeatPerHour ?? 0);
  setValue('blocked-keywords', settings.blockedKeywords || '');
  setValue('follow-author-percent', settings.followAuthorAfterReplyPercent ?? 0);
  setValue('schedule-enabled', settings.scheduleEnabled === true);
  setValue('schedule-start', settings.scheduleStart || '09:00');
  setValue('schedule-end', settings.scheduleEnd || '23:00');
  setValue('own-handles', settings.ownHandles);
  setValue('blocked-user-ids', settings.blockedUserIds);
  setDurationValue('enter-min', settings.enterPostWaitMinMs, 1000);
  setDurationValue('enter-max', settings.enterPostWaitMaxMs, 1000);
  setDurationValue('after-reply-like-min', settings.afterReplyLikeWaitMinMs, 1000);
  setDurationValue('after-reply-like-max', settings.afterReplyLikeWaitMaxMs, 1000);
  setDurationValue('full-reply-after-done-min', settings.fullReplyAfterDoneWaitMinMs, 1000);
  setDurationValue('full-reply-after-done-max', settings.fullReplyAfterDoneWaitMaxMs, 1000);
  setValue('humanize-actions', settings.humanizeAutomation !== false);
  setValue('human-typo-percent', settings.humanTypoPercent);
  setValue('human-action-min', settings.humanActionEveryMin);
  setValue('human-action-max', settings.humanActionEveryMax);
  setDurationValue('human-pause-min', settings.humanPauseMinMs, 1000);
  setDurationValue('human-pause-max', settings.humanPauseMaxMs, 1000);
  setDurationValue('human-idle-min', settings.humanIdleMinMs, 1000);
  setDurationValue('human-idle-max', settings.humanIdleMaxMs, 1000);
  setValue('auto-follow', settings.autoFollow);
  const followRegions = normalizeSelection(settings.followRegion, FOLLOW_REGION_LANGUAGES, ['ja'], ['ja']);
  for (const region of FOLLOW_REGION_LANGUAGES) setValue(`follow-region-${region}`, followRegions.includes(region));
  setValue('follow-max-followers', settings.followMaxFollowers);
  setValue('follow-max-following', settings.followMaxFollowing);
  setValue('follow-min-ratio', settings.followMinRatioPercent);
  setValue('unfollow-max-per-run', settings.unfollowMaxPerRun);
  setDurationValue('follow-interval', settings.followIntervalMs, 1000);
  setDurationValue('follow-cooldown-min', settings.followCooldownMinMs, 1000);
  setDurationValue('follow-cooldown-max', settings.followCooldownMaxMs, 1000);
  setValue('leaderboard-enabled', settings.leaderboardEnabled);
  setValue('leaderboard-count', settings.leaderboardCount);
  setValue('theme-mode', settings.themeMode || 'system');
  setValue('font-scale', normalizedFontScale(settings.uiFontScale));
  setValue('trending-threshold', settings.trendingThreshold);
  setValue('viral-threshold', settings.viralThreshold);
  setValue('stalled-threshold', settings.stalledThreshold);
  setValue('high-reply-rate', settings.highReplyRate);
  setValue('high-retweet-rate', settings.highRetweetRate);
  setValue('high-like-rate', settings.highLikeRate);
  setValue('badge-icon-enabled', settings.badgeIconEnabled !== false);
  renderBadgeIconOptions(BADGE_ICON_STYLES.includes(settings.badgeIconStyle) ? settings.badgeIconStyle : 'emoji');
  renderBadgeStyleOptions(BADGE_STYLES.includes(settings.badgeStyle) ? settings.badgeStyle : 'pill-solid');
  updateKeyState();
  renderTemplatePicker();
  updateProviderFields();
  updateOverviewStatus();
  if (markLoaded) settingsLoaded = true;
  updateSaveIndicator();
}

function renderTemplatePicker() {
  const select = $('prompt-template');
  select.replaceChildren();
  templateList.forEach((template) => {
    const option = document.createElement('option');
    option.value = template.id;
    option.textContent = template.name || template.id;
    select.appendChild(option);
  });
  selectedTemplateId = templateList.some((t) => t.id === settings.aiSelectedPromptId)
    ? settings.aiSelectedPromptId : (templateList[0]?.id || 'default');
  select.value = selectedTemplateId;
  $('prompt-text').value = templateList.find((t) => t.id === selectedTemplateId)?.prompt || '';
}

function saveCurrentTemplate() {
  const template = templateList.find((item) => item.id === selectedTemplateId);
  if (template) template.prompt = $('prompt-text').value;
}

$('prompt-template').addEventListener('change', () => {
  saveCurrentTemplate();
  selectedTemplateId = $('prompt-template').value;
  $('prompt-text').value = templateList.find((t) => t.id === selectedTemplateId)?.prompt || '';
});

$('ai-provider').addEventListener('change', () => {
  const modelDefaults = { 'x-grok': 'grok-3-latest', gemini: 'gemini-3.5-flash-lite', openai: 'gpt-4o-mini', ollama: 'qwen2.5:3b', pollinations: 'openai', auto: 'gpt-4o-mini' };
  if (new Set(Object.values(modelDefaults)).has($('ai-model').value.trim())) $('ai-model').value = modelDefaults[$('ai-provider').value] || '';
  updateProviderFields();
});
function updateProviderFields() {
  const provider = $('ai-provider').value;
  document.querySelectorAll('.provider-openai').forEach((node) => { node.style.display = provider === 'openai' || provider === 'auto' ? 'flex' : 'none'; });
  document.querySelectorAll('.provider-ollama').forEach((node) => { node.style.display = provider === 'ollama' || provider === 'auto' ? 'block' : 'none'; });
  document.querySelectorAll('.api-key-field').forEach((node) => { node.style.display = ['gemini', 'openai', 'auto'].includes(provider) ? 'grid' : 'none'; });
  const temporaryChatField = $('temporary-chat-field');
  if (temporaryChatField) temporaryChatField.style.display = provider === 'x-grok' ? 'flex' : 'none';
  const model = $('ai-model');
  const placeholders = { 'x-grok': 'grok-3-latest', gemini: 'gemini-3.5-flash-lite', openai: 'gpt-4o-mini', ollama: '由 Ollama 模型决定', pollinations: 'openai', auto: '服务商默认模型' };
  model.placeholder = placeholders[provider] || '';
}

$('clear-key')?.addEventListener('click', () => {
  pendingClearKey = true;
  $('ai-key').value = '';
  $('key-state').textContent = 'API Key 将自动清除';
  scheduleAutoSave('ai', true);
});
$('ai-key').addEventListener('focus', () => {
  const input = $('ai-key');
  if (settings.aiApiKey && input.value === settings.aiApiKey) input.select();
});
$('ai-key').addEventListener('input', () => {
  pendingClearKey = !$('ai-key').value.trim() && Boolean(settings.aiApiKey);
  updateKeyState();
});

async function ensureOptionalHostPermission(provider, baseUrl, ollamaUrl) {
  const urls = [];
  if (['openai', 'auto'].includes(provider) && baseUrl) urls.push(baseUrl);
  if (['ollama', 'auto'].includes(provider) && ollamaUrl) urls.push(ollamaUrl);
  const origins = [];
  for (const value of urls) {
    let url;
    try { url = new URL(value); } catch { throw new Error('AI 服务网址不是有效的网址'); }
    if (!['http:', 'https:'].includes(url.protocol)) throw new Error('AI 服务网址必须使用 HTTP 或 HTTPS');
    const pattern = `${url.protocol}//${url.host}/*`;
    if (!origins.includes(pattern)) origins.push(pattern);
  }
  if (!origins.length) return true;
  // Call request directly from the save/test click handler so Edge retains the user gesture.
  return ext.permissions.request({ origins });
}

function buildAiPatch() {
  saveCurrentTemplate();
  const patch = {
    aiProvider: $('ai-provider').value,
    aiModel: $('ai-model').value.trim() || settings.aiModel,
    aiBaseUrl: $('ai-base-url').value.trim() || settings.aiBaseUrl,
    aiOllamaUrl: $('ollama-url').value.trim() || settings.aiOllamaUrl,
    aiOllamaModel: $('ollama-model').value.trim() || settings.aiOllamaModel,
    aiReplyCount: Math.max(1, Math.min(10, Number($('ai-count').value) || 5)),
    maxCharsMin: Math.max(1, Math.min(280, Math.round(Number($('ai-max-chars-min').value) || 30))),
    maxCharsMax: Math.max(1, Math.min(280, Math.round(Number($('ai-max-chars-max').value) || 80))),
    aiSysPrompt: $('system-prompt').value.trim() || DEFAULTS.aiSysPrompt,
    aiPromptTemplates: templateList,
    aiSelectedPromptId: selectedTemplateId,
    aiTemporaryChat: $('temporary-chat').checked,
  };
  const key = $('ai-key').value.trim();
  if (key) patch.aiApiKey = key;
  else if (pendingClearKey) patch.aiApiKey = '';
  return patch;
}

function updateSaveIndicator() {
  const node = $('settings-save-state');
  if (!node) return;
  if (saveErrorMessage) {
    node.dataset.state = 'error';
    node.textContent = '自动保存失败';
    node.title = saveErrorMessage;
  } else if (autoSaveTimers.size) {
    node.dataset.state = 'pending';
    node.textContent = '等待自动保存';
    node.title = '更改会自动保存';
  } else if (activeSettingsSaves > 0) {
    node.dataset.state = 'saving';
    node.textContent = '正在自动保存';
    node.title = '设置正在同步';
  } else {
    node.dataset.state = 'saved';
    node.textContent = '设置已自动保存';
    node.title = '所有更改已同步';
  }
}

function savePatch(patch, { requestPermissions = false } = {}) {
  // Start a permission request in the click handler itself; autosave never asks
  // for permissions because debounced work has no reliable user gesture.
  const permissionPromise = requestPermissions && patch.aiProvider
    ? ensureOptionalHostPermission(patch.aiProvider, patch.aiBaseUrl, patch.aiOllamaUrl)
    : Promise.resolve(true);
  activeSettingsSaves += 1;
  updateSaveIndicator();
  const previousSave = saveQueue;
  const operation = Promise.all([previousSave, permissionPromise]).then(async ([, permitted]) => {
    if (!permitted) throw new Error('未授权 AI API 主机访问权限，设置未保存');
    const response = await sendMessage({ type: 'XEE_SAVE_SETTINGS', patch });
    if (!response?.ok) throw new Error(response?.error || '保存失败');
    settings = { ...settings, ...(response.settings || {}), ...patch };
    if (Object.prototype.hasOwnProperty.call(patch, 'aiApiKey')) pendingClearKey = false;
    updateOverviewStatus();
    if (Object.prototype.hasOwnProperty.call(patch, 'aiApiKey')) updateKeyState();
    saveErrorMessage = '';
    return settings;
  }).catch((error) => {
    saveErrorMessage = error?.message || '设置同步失败';
    throw error;
  });
  saveQueue = operation.catch(() => undefined);
  return operation.finally(() => {
    activeSettingsSaves = Math.max(0, activeSettingsSaves - 1);
    updateSaveIndicator();
  });
}

function showResult(message, kind = 'success') {
  const result = $('test-result');
  result.hidden = false;
  result.dataset.kind = kind;
  result.textContent = message;
  if (kind === 'success') setTimeout(() => { if (result.textContent === message) result.hidden = true; }, 3200);
}

$('test-ai').addEventListener('click', async () => {
  const button = $('test-ai');
  button.disabled = true;
  showResult('正在测试…', '');
  clearTimeout(autoSaveTimers.get('ai'));
  autoSaveTimers.delete('ai');
  updateSaveIndicator();
  try {
    await savePatch(buildAiPatch(), { requestPermissions: true });
    const provider = $('ai-provider').value;
    let result;
    if (provider === 'x-grok') {
      const tab = await activeTab();
      if (!tab?.id || !/^https:\/\/(?:www\.)?(?:x\.com|pro\.x\.com)\//i.test(tab.url || '')) {
        throw new Error('请先在当前标签页打开 X，再测试内置 Grok');
      }
      result = await ext.tabs.sendMessage(tab.id, { type: 'XEE_POPUP_TEST_GROK', requestId: `popup-${Date.now()}` });
    } else {
      result = await sendMessage({ type: 'XEE_TEST_AI' });
    }
    if (!result?.ok) throw new Error(result?.error || result?.result?.error || '连接测试失败');
    showResult(provider === 'x-grok' ? (result.message || 'Grok 登录态与签名检查通过') : `连接成功：${String(result.text || '').slice(0, 180)}`, 'success');
    await refreshStatus();
  } catch (e) { showResult(e.message || '测试失败', 'error'); }
  finally { button.disabled = false; }
});

function buildAutomationPatch() {
  const number = (id, fallback) => {
    const value = Number($(id).value);
    return Number.isFinite(value) && value > 0 ? value : fallback;
  };
  const seconds = (id, fallback) => {
    const raw = $(id).value.trim();
    if (!raw) return fallback;
    const value = Number(raw);
    return Number.isFinite(value) && value >= 0 ? Math.max(0.01, value) * 1000 : fallback;
  };
  return {
    autoLike: $('auto-like').checked,
    autoReplyDraft: $('auto-draft').checked,
    replyLanguageMode: $('reply-language-mode').value,
    replyPostLanguage: $('reply-post-language-auto').checked ? ['auto'] : REPLY_POST_LANGUAGES.filter((language) => $(`reply-post-language-${language}`).checked),
    dailyLikeLimit: Math.max(1, Math.min(2000, number('daily-like-limit', 100))),
    dailyReplyLimit: Math.max(1, Math.min(2000, number('daily-reply-limit', 100))),
    fullReplyIntervalMinSec: Math.max(0, Math.min(3600, number('full-reply-interval-min', 30))),
    fullReplyIntervalMaxSec: Math.max(0, Math.min(3600, number('full-reply-interval-max', 120))),
    cleanReplyDaysAgo: Math.max(0, Math.min(3650, Math.round(number('clean-reply-days-ago', 3)))),
    cleanReplyDailyMax: Math.max(1, Math.min(2000, Math.round(number('clean-reply-daily-max', 80)))),
    cleanReplyMaxChars: Math.max(0, Math.min(10000, Math.round(number('clean-reply-max-chars', 50)))),
    cleanReplyIncludeNested: $('clean-reply-include-nested').checked,
    cleanReplyIntervalMinSec: Math.max(0, Math.min(3600, number('clean-reply-interval-min', 3))),
    cleanReplyIntervalMaxSec: Math.max(0, Math.min(3600, number('clean-reply-interval-max', 20))),
    fullReplyExclude: [
      $('full-reply-exclude-blue').checked ? 'non-blue' : '',
      $('full-reply-exclude-text-only').checked ? 'text-only' : '',
      $('full-reply-exclude-image-only').checked ? 'image-only' : '',
      $('full-reply-exclude-mutual').checked ? 'mutual' : '',
    ].filter(Boolean),
    minHeatPerHour: Math.max(0, Number($('min-heat-per-hour').value) || 0),
    blockedKeywords: $('blocked-keywords').value.trim(),
    followAuthorAfterReplyPercent: Math.max(0, Math.min(100, Number($('follow-author-percent').value) || 0)),
    scheduleEnabled: $('schedule-enabled').checked,
    scheduleStart: /^\d{2}:\d{2}$/.test($('schedule-start').value) ? $('schedule-start').value : '09:00',
    scheduleEnd: /^\d{2}:\d{2}$/.test($('schedule-end').value) ? $('schedule-end').value : '23:00',
    ownHandles: $('own-handles').value.trim(),
    blockedUserIds: $('blocked-user-ids').value.trim(),
    enterPostWaitMinMs: seconds('enter-min', 8000),
    enterPostWaitMaxMs: seconds('enter-max', 13000),
    afterReplyLikeWaitMinMs: seconds('after-reply-like-min', 2000),
    afterReplyLikeWaitMaxMs: seconds('after-reply-like-max', 5000),
    fullReplyAfterDoneWaitMinMs: seconds('full-reply-after-done-min', 2000),
    fullReplyAfterDoneWaitMaxMs: seconds('full-reply-after-done-max', 5000),
    humanizeAutomation: $('humanize-actions').checked,
    humanTypoPercent: Math.max(0, Math.min(100, number('human-typo-percent', 2))),
    humanActionEveryMin: Math.max(1, Math.min(50, number('human-action-min', 3))),
    humanActionEveryMax: Math.max(1, Math.min(50, number('human-action-max', 6))),
    humanPauseMinMs: seconds('human-pause-min', 8000),
    humanPauseMaxMs: seconds('human-pause-max', 18000),
    humanIdleMinMs: Math.max(10, seconds('human-idle-min', 300000)),
    humanIdleMaxMs: Math.max(10, seconds('human-idle-max', 600000)),
    autoFollow: $('auto-follow').checked,
    followRegion: FOLLOW_REGION_LANGUAGES.filter((region) => $(`follow-region-${region}`).checked),
    followMaxFollowers: Math.max(1, Math.min(1000000, Math.round(number('follow-max-followers', 3500)))),
    followMaxFollowing: Math.max(1, Math.min(1000000, Math.round(number('follow-max-following', 3500)))),
    followMinRatioPercent: Math.max(0, Math.min(1000, Math.round(number('follow-min-ratio', 85)))),
    unfollowMaxPerRun: Math.max(1, Math.min(5000, Math.round(number('unfollow-max-per-run', 50)))),
    followIntervalMs: Math.max(10, Math.min(3600000, seconds('follow-interval', 250))),
    followCooldownMinMs: Math.max(1000, Math.min(3600000, seconds('follow-cooldown-min', 120000))),
    followCooldownMaxMs: Math.max(1000, Math.min(3600000, seconds('follow-cooldown-max', 120000))),
  };
}

function buildBadgePatch() {
  const number = (id, fallback) => {
    const value = Number($(id).value);
    return Number.isFinite(value) && value > 0 ? value : fallback;
  };
  const rawStalled = $('stalled-threshold').value.trim();
  const stalledValue = rawStalled === '' ? 50 : Number(rawStalled);
  const percentValue = (id, fallback) => {
    const raw = $(id).value.trim();
    if (raw === '') return fallback;
    const value = Number(raw);
    return Number.isFinite(value) && value >= 0 ? value : fallback;
  };
  return {
    themeMode: $('theme-mode').value,
    uiFontScale: normalizedFontScale($('font-scale').value),
    leaderboardEnabled: $('leaderboard-enabled').checked,
    leaderboardCount: Math.max(5, Math.min(20, Number($('leaderboard-count').value) || 10)),
    trendingThreshold: Math.max(1, number('trending-threshold', 1000)),
    viralThreshold: Math.max(1, number('viral-threshold', 10000)),
    stalledThreshold: Math.max(0, Number.isFinite(stalledValue) ? stalledValue : 50),
    highReplyRate: percentValue('high-reply-rate', 1),
    highRetweetRate: percentValue('high-retweet-rate', 0.5),
    highLikeRate: percentValue('high-like-rate', 3),
    badgeStyle: document.querySelector('input[name="badge-style"]:checked')?.value || 'pill-solid',
    badgeIconEnabled: $('badge-icon-enabled').checked,
    badgeIconStyle: document.querySelector('input[name="badge-icon-style"]:checked')?.value || 'emoji',
  };
}

function showAutomationFeedback(message, kind = 'error') {
  const node = $('automation-feedback');
  node.hidden = false;
  node.dataset.kind = kind;
  node.textContent = message;
}

function showOverviewFeedback(message, kind = 'error') {
  for (const node of document.querySelectorAll('.page-automation-feedback')) {
    node.hidden = false;
    node.dataset.kind = kind;
    node.textContent = message;
  }
}


// 每个设置项的悬浮提示：鼠标停在标签/控件上显示用途说明。
const SETTING_TOOLTIPS = {
  'auto-like': '全自动回复发送后，自动给原帖点赞',
  'auto-draft': '刷到帖子时自动生成 AI 回复草稿，手动确认再发',
  'reply-language-mode': 'AI 回复用什么语言生成',
  'daily-like-limit': '每天自动点赞的上限，达到后当天不再点赞',
  'daily-reply-limit': '每天自动回复的上限，达到后当天不再回复',
  'full-reply-interval-min': '每发一条回复后随机等待的间隔下限（秒）',
  'full-reply-interval-max': '每发一条回复后随机等待的间隔上限（秒）',
  'own-handles': '自己的 X 用户名，多个用逗号分隔，避免回复自己',
  'blocked-user-ids': '屏蔽名单里的用户不会被自动回复/关注',
  'clean-reply-days-ago': '清理多少天以前的自己的回复',
  'clean-reply-max-chars': '只清理字数少于这个数的回复，填 0 表示不限字数',
  'clean-reply-daily-max': '每天最多清理几条，达到后自动停止',
  'clean-reply-interval-min': '每删一条后随机等待的间隔下限（秒）',
  'clean-reply-interval-max': '每删一条后随机等待的间隔上限（秒）',
  'clean-reply-include-nested': '开：连回复他人评论的嵌套回复一起清理；关：只清理直接回复原帖的',
  'auto-follow': '基础自动关注：看到符合条件的博主就关注',
  'follow-max-followers': '只关注粉丝数低于此值的博主',
  'follow-max-following': '只关注关注数不超过此值的博主',
  'follow-min-ratio': '关注数至少达到粉丝数的这个比例才关注',
  'follow-interval': '两次关注之间的间隔秒数',
  'unfollow-max-per-run': '一键取关每次最多取关几人',
  'humanize-actions': '开启后自动化会随机暂停、发呆，模拟真人节奏',
  'human-typo-percent': '每条回复按这个概率出现一个常见输入错误（邻键误触、多空格、漏字等），0 为关闭',
  'ai-provider': 'AI 回复的生成服务',
  'ai-model': '生成服务使用的模型名',
  'ai-max-chars-min': '每条回复随机字数上限的下限',
  'ai-max-chars-max': '每条回复随机字数上限的上限',
  'ai-count': '每次生成几个候选回复',
  'theme-mode': '面板颜色模式',
  'font-scale': '面板字体大小',
  'leaderboard-enabled': '在 X 页面显示本页热度榜',
  'leaderboard-count': '热度榜显示条数',
  'stalled-threshold': '低于此浏览/小时判定为已停止增长',
  'trending-threshold': '达到此浏览/小时判定为持续增长',
  'viral-threshold': '达到此浏览/小时判定为正在爆发',
  'high-reply-rate': '回复率达到此百分比显示高讨论标签',
  'high-retweet-rate': '转推率达到此百分比显示高传播标签',
  'high-like-rate': '点赞率达到此百分比显示高喜爱标签',
  'badge-icon-enabled': '热度徽章是否显示图标',
  'min-heat-per-hour': '只回复热度达到此浏览/小时的帖子，0 为关闭',
  'blocked-keywords': '帖子正文含任一关键词就不回复，逗号分隔',
  'follow-author-percent': '全自动回复成功后，按此概率关注作者，0 为关闭',
  'schedule-enabled': '开启后时段内自动开全自动回复+关注，时段外自动停止',
  'schedule-start': '定时开关开始时间',
  'schedule-end': '定时开关结束时间，可跨夜（如 23:00 到 02:00）',
  'settings-search': '输入关键词过滤设置项并跳到对应分组',
};
function applySettingTooltips() {
  for (const [id, tip] of Object.entries(SETTING_TOOLTIPS)) {
    const el = $(id);
    if (!el) continue;
    el.title = tip;
    const label = el.closest('label, .control-row, .field');
    if (label) label.title = tip;
  }
}

function updateKeyState() {
  const node = $('key-state');
  if (!node) return;
  if (pendingClearKey) node.textContent = 'API Key 将自动清除';
  else if (settings.aiApiKey || $('ai-key')?.value.trim()) node.textContent = '';
  else node.textContent = '未配置，Grok、Ollama 和 Pollinations 不需要此 Key';
}

function buildAutoSavePatch(group) {
  if (group === 'ai') return buildAiPatch();
  if (group === 'automation') return buildAutomationPatch();
  return buildBadgePatch();
}

async function flushAutoSave(group) {
  clearTimeout(autoSaveTimers.get(group));
  autoSaveTimers.delete(group);
  if (!settingsLoaded) return;

  const patch = buildAutoSavePatch(group);
  saveErrorMessage = '';
  updateSaveIndicator();
  try {
    await savePatch(patch);
    if (group === 'ai') updateKeyState();
    saveErrorMessage = '';
  } catch (error) {
    saveErrorMessage = error?.message || '设置同步失败';
    if (group === 'automation') showAutomationFeedback(saveErrorMessage, 'error');
  }
  updateSaveIndicator();
}

async function flushPendingAutoSaves() {
  const groups = Array.from(autoSaveTimers.keys());
  for (const group of groups) await flushAutoSave(group);
  await saveQueue;
}

function scheduleAutoSave(group, immediate = false) {
  if (!settingsLoaded) return;
  clearTimeout(autoSaveTimers.get(group));
  autoSaveTimers.delete(group);
  saveErrorMessage = '';
  if (immediate) {
    updateSaveIndicator();
    void flushAutoSave(group);
    return;
  }
  autoSaveTimers.set(group, setTimeout(() => {
    autoSaveTimers.delete(group);
    updateSaveIndicator();
    void flushAutoSave(group);
  }, AUTO_SAVE_DELAY_MS));
  updateSaveIndicator();
}

function onSettingChanged(id, group, immediate) {
  if (id.startsWith('reply-post-language-')) {
    if (id === 'reply-post-language-auto' && $('reply-post-language-auto').checked) {
      for (const language of REPLY_POST_LANGUAGES) $(`reply-post-language-${language}`).checked = false;
    } else if (id !== 'reply-post-language-auto' && $(`reply-post-language-${id.slice('reply-post-language-'.length)}`).checked) {
      $('reply-post-language-auto').checked = false;
    } else if (id !== 'reply-post-language-auto'
      && !REPLY_POST_LANGUAGES.some((language) => $(`reply-post-language-${language}`).checked)) {
      $('reply-post-language-auto').checked = true;
    }
  }
  if (group === 'automation') {
    const feedback = $('automation-feedback');
    feedback.hidden = true;
    feedback.textContent = '';
  }
  if (id === 'badge-icon-enabled') {
    $('badge-icon-options')?.classList.toggle('is-disabled', !$('badge-icon-enabled').checked);
    renderBadgeStyleOptions(document.querySelector('input[name="badge-style"]:checked')?.value || 'pill-solid');
  }
  if (id === 'theme-mode') {
    settings.themeMode = $('theme-mode').value;
    applyPopupTheme(settings.themeMode);
    updateOverviewStatus();
  }
  if (id === 'font-scale') {
    settings.uiFontScale = normalizedFontScale($('font-scale').value);
    applyPopupFontScale(settings.uiFontScale);
  }
  if (id === 'ai-key') {
    pendingClearKey = !$('ai-key').value.trim() && Boolean(settings.aiApiKey);
    updateKeyState();
  }
  scheduleAutoSave(group, immediate);
}

const AUTO_SAVE_GROUPS = {
  ai: ['ai-provider', 'ai-model', 'ai-count', 'ai-max-chars-min', 'ai-max-chars-max', 'ai-base-url', 'ollama-url', 'ollama-model', 'ai-key', 'system-prompt', 'prompt-template', 'prompt-text', 'temporary-chat'],
  automation: ['auto-like', 'auto-draft', 'reply-language-mode', 'reply-post-language-auto', 'reply-post-language-en', 'reply-post-language-zh', 'reply-post-language-ja', 'follow-region-zh', 'follow-region-ja', 'follow-region-en', 'daily-like-limit', 'daily-reply-limit', 'full-reply-interval-min', 'full-reply-interval-max', 'full-reply-exclude-blue', 'full-reply-exclude-text-only', 'full-reply-exclude-image-only', 'full-reply-exclude-mutual', 'own-handles', 'blocked-user-ids', 'enter-min', 'enter-max', 'after-reply-like-min', 'after-reply-like-max', 'humanize-actions', 'human-typo-percent', 'human-action-min', 'human-action-max', 'human-pause-min', 'human-pause-max', 'human-idle-min', 'human-idle-max', 'auto-follow', 'follow-max-followers', 'follow-max-following', 'follow-min-ratio', 'follow-interval', 'follow-cooldown-min', 'follow-cooldown-max', 'unfollow-max-per-run', 'clean-reply-days-ago', 'clean-reply-daily-max', 'clean-reply-max-chars', 'clean-reply-include-nested', 'clean-reply-interval-min', 'clean-reply-interval-max', 'min-heat-per-hour', 'blocked-keywords', 'follow-author-percent', 'schedule-enabled', 'schedule-start', 'schedule-end'],
  display: ['theme-mode', 'font-scale', 'leaderboard-enabled', 'leaderboard-count', 'stalled-threshold', 'trending-threshold', 'viral-threshold', 'high-reply-rate', 'high-retweet-rate', 'high-like-rate', 'badge-icon-enabled'],
};

for (const [group, ids] of Object.entries(AUTO_SAVE_GROUPS)) {
  for (const id of ids) {
    const element = $(id);
    if (!element) continue;
    const immediateOnChange = ['checkbox', 'select-one'].includes(element.type);
    const saveImmediatelyOnInput = ['follow-max-followers', 'follow-max-following'].includes(id);
    if (!immediateOnChange) element.addEventListener('input', () => onSettingChanged(id, group, saveImmediatelyOnInput));
    element.addEventListener('change', () => onSettingChanged(id, group, true));
  }
}

const PAGE_AUTOMATION_LIST_FEATURES = new Set(['unfollowNonBlueV', 'followBlueFollowers', 'cleanRepliesFull']);

async function togglePageAutomation(feature, button) {
  const label = PAGE_AUTOMATION_LABELS[feature] || '全自动操作';
  if (!button || button.disabled) return;
  button.dataset.busy = 'true';
  updatePageAutomationUi();
  try {
    // Flush pending edits first so a just-changed limit/filter is applied before
    // the user starts a page-level automation run. content 侧开启功能时还会
    // 重新拉取设置后才启动，避免保存与启用之间的同步竞态读到旧值。
    await flushAutoSave('automation');
    await flushPendingAutoSaves();
    if (saveErrorMessage) throw new Error(saveErrorMessage);
    const tab = await activeTab();
    if (!isXPage(tab) || !tab.id) throw new Error('请先在当前标签页打开 X');
    await refreshPageAutomationStatus(tab);
    if (!pageAutomationAvailable) throw new Error('当前 X 页面尚未就绪，请刷新页面后重试');
    const previousStatus = { ...pageAutomationStatus };
    const response = await ext.tabs.sendMessage(tab.id, { type: 'XEE_PAGE_AUTOMATION_TOGGLE', feature });
    if (!response?.ok) throw new Error(response?.error || `${label}操作失败`);
    if (pageAutomationTabId === tab.id) {
      pageAutomationStatus = {
        autoReplyFull: response.status?.autoReplyFull === true,
        autoFollowFull: response.status?.autoFollowFull === true,
        unfollowNonBlueV: response.status?.unfollowNonBlueV === true,
        followBlueFollowers: response.status?.followBlueFollowers === true,
        cleanRepliesFull: response.status?.cleanRepliesFull === true,
      };
      pageAutomationAvailable = true;
      updatePageAutomationUi();
      const action = pageAutomationStatus[feature] ? '启用' : '停止';
      const hint = pageAutomationStatus[feature] && PAGE_AUTOMATION_LIST_FEATURES.has(feature)
        ? '，请保持 X 页面打开'
        : '';
      const stopped = Object.keys(PAGE_AUTOMATION_LABELS)
        .filter((key) => key !== feature && previousStatus[key] && !pageAutomationStatus[key])
        .map((key) => PAGE_AUTOMATION_LABELS[key]);
      const stoppedHint = stopped.length ? `，已自动停止${stopped.join('、')}` : '';
      showOverviewFeedback(`${label}已在当前标签页${action}${hint}${stoppedHint}`, 'success');
    }
  } catch (error) {
    showOverviewFeedback(error?.message || `${label}操作失败`, 'error');
  } finally {
    delete button.dataset.busy;
    updatePageAutomationUi();
  }
}

for (const [id, feature] of [
  ['auto-follow-full', 'autoFollowFull'],
  ['auto-reply-full', 'autoReplyFull'],
  ['unfollow-non-blue', 'unfollowNonBlueV'],
  ['follow-blue-followers', 'followBlueFollowers'],
  ['clean-replies-full', 'cleanRepliesFull'],
]) {
  $(id).addEventListener('click', (event) => void togglePageAutomation(feature, event.currentTarget));
}

async function refreshStatus() {

  try {
    const response = await sendMessage({ type: 'XEE_GET_STATUS' });
    if (!response?.ok) throw new Error(response?.error || '状态读取失败');
    const status = response.status || {};
    $('reply-count').textContent = String(status.replyCount || 0);
    $('draft-count').textContent = String(status.draftCount || 0);
    $('delete-count').textContent = String(status.deleteCount || 0);
    $('like-count').textContent = String(status.likeCount || 0);
    $('follow-count').textContent = String(status.followCount || 0);
    followCooldownUntil = Math.max(followCooldownUntil, Number(status.followCooldownUntil) || 0);
    renderFollowCooldown();
    renderDailyHistory(status.dailyHistory || {});
    const replyLeft = Math.max(0, (Number(settings.dailyReplyLimit) || 100) - (status.replyCount || 0));
    const likeLeft = Math.max(0, (Number(settings.dailyLikeLimit) || 100) - (status.likeCount || 0));
    $('overview-remaining-quota').textContent = `回复剩 ${replyLeft} · 点赞剩 ${likeLeft} · 关注无上限`;
    const nextReplyAt = Number(status.runtimeStatus?.nextReplyAt) || 0;
    $('overview-next-reply').textContent = nextReplyAt > Date.now()
      ? new Date(nextReplyAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      : '—';
    $('overview-alert').textContent = status.runtimeStatus?.alert || '无';
    $('last-request').textContent = status.lastAiReq || '尚无记录';
    $('last-response').textContent = status.lastAiResp || '尚无记录';
    const tab = await activeTab();
    if (isXPage(tab)) setHeaderStatus('ready', 'X 页面');
    else setHeaderStatus('', '未在 X');
    await refreshPageAutomationStatus(tab);
    return status;
  } catch (_) {
    setHeaderStatus('error', '离线');
    return null;
  }
}

setInterval(() => {
  if (!document.hidden) void refreshStatus();
}, 3000);
setInterval(renderFollowCooldown, 1000);
ext.storage?.onChanged?.addListener((changes, area) => {
  if (area === 'local' && changes.daily) void refreshStatus();
  if (area !== 'local' || !changes.followCooldownUntil) return;
  followCooldownUntil = Number(changes.followCooldownUntil.newValue) || 0;
  renderFollowCooldown();
});

$('open-x-brand').addEventListener('click', async () => {
  const tab = await activeTab();
  if (isXPage(tab) && tab.id) {
    await ext.tabs.update(tab.id, { active: true });
    if (tab.windowId) await ext.windows.update(tab.windowId, { focused: true }).catch(() => {});
  } else {
    await ext.tabs.create({ url: 'https://x.com/home' });
  }
  window.close();
});

$('view-logs').addEventListener('click', async () => {
  const panel = $('logs-panel');
  panel.hidden = !panel.hidden;
  $('view-logs').setAttribute('aria-expanded', String(!panel.hidden));
  if (panel.hidden) return;
  try {
    const { logs = [] } = await ext.storage.local.get(['logs']);
    cachedLogs = logs;
    renderLogs();
  } catch (_) { $('logs-content').textContent = '读取日志失败'; }
});
$('close-logs').addEventListener('click', () => {
  $('logs-panel').hidden = true;
  $('view-logs').setAttribute('aria-expanded', 'false');
});
$('view-diagnostics').addEventListener('click', () => {
  const panel = $('diagnostics-panel');
  panel.hidden = !panel.hidden;
  $('view-diagnostics').setAttribute('aria-expanded', String(!panel.hidden));
});
$('close-diagnostics').addEventListener('click', () => {
  $('diagnostics-panel').hidden = true;
  $('view-diagnostics').setAttribute('aria-expanded', 'false');
});

// popup 即将关闭时把待保存的输入立刻发出，避免防抖计时器随页面销毁而丢失。
window.addEventListener('pagehide', () => { void flushPendingAutoSaves(); });
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') void flushPendingAutoSaves();
});

function renderDailyHistory(history) {
  const host = $('daily-history-list');
  if (!host) return;
  const series = [
    { key: 'reply', label: '回复', color: '#a855f7' },
    { key: 'like', label: '点赞', color: '#f472b6' },
    { key: 'follow', label: '关注', color: '#34d399' },
    { key: 'delete', label: '删除', color: '#f87171' },
  ];
  const days = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date(Date.now() - offset * 86400000);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    days.push({ label: key.slice(5), data: history[key] || {} });
  }
  const max = Math.max(1, ...days.flatMap((d) => series.map((s) => Number(d.data[s.key]) || 0)));
  const W = 320; const H = 130; const padL = 26; const padR = 8; const padT = 10; const padB = 20;
  const x = (i) => padL + (i * (W - padL - padR)) / 6;
  const y = (v) => padT + (1 - v / max) * (H - padT - padB);
  let svg = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="近7天数据折线图">`;
  for (let g = 0; g <= 2; g += 1) {
    const v = Math.round((max * g) / 2); const gy = y(v);
    svg += `<line x1="${padL}" y1="${gy}" x2="${W - padR}" y2="${gy}" stroke="currentColor" opacity="0.15"/>`;
    svg += `<text x="${padL - 4}" y="${gy + 3}" font-size="8" text-anchor="end" fill="currentColor" opacity="0.6">${v}</text>`;
  }
  days.forEach((d, i) => {
    svg += `<text x="${x(i)}" y="${H - 6}" font-size="8" text-anchor="middle" fill="currentColor" opacity="0.6">${d.label}</text>`;
  });
  for (const s of series) {
    const pts = days.map((d, i) => `${x(i)},${y(Number(d.data[s.key]) || 0)}`).join(' ');
    svg += `<polyline points="${pts}" fill="none" stroke="${s.color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
    days.forEach((d, i) => {
      const v = Number(d.data[s.key]) || 0;
      svg += `<circle cx="${x(i)}" cy="${y(v)}" r="2.6" fill="${s.color}"><title>${d.label} ${s.label} ${v}</title></circle>`;
    });
  }
  svg += '</svg>';
  const legend = series.map((s) => {
    const total = days.reduce((sum, d) => sum + (Number(d.data[s.key]) || 0), 0);
    return `<span style="display:inline-flex;align-items:center;gap:4px;margin-right:10px"><i style="width:14px;height:3px;border-radius:2px;background:${s.color};display:inline-block"></i>${s.label} ${total}</span>`;
  }).join('');
  host.innerHTML = `${svg}<div style="font-size:11px;margin-top:2px">${legend}</div>`;
  host.style.whiteSpace = 'normal';
}

// 设置档与导出/导入：不含 API Key。
function settingsWithoutKey(source) {
  const out = {};
  for (const key of Object.keys(DEFAULTS)) {
    if (source && source[key] !== undefined) out[key] = source[key];
  }
  return out;
}
function profileFeedback(message, kind = 'success') {
  const node = $('profile-feedback');
  node.hidden = false;
  node.dataset.kind = kind;
  node.textContent = message;
}
async function refreshProfileSelect() {
  const { settingsProfiles = {} } = await ext.storage.local.get(['settingsProfiles']);
  const select = $('profile-select');
  select.replaceChildren();
  for (const name of Object.keys(settingsProfiles)) {
    const option = document.createElement('option');
    option.value = name;
    option.textContent = name;
    select.appendChild(option);
  }
  return settingsProfiles;
}
$('profile-save').addEventListener('click', async () => {
  const name = $('profile-name').value.trim() || $('profile-select').value;
  if (!name) { profileFeedback('先输入设置档名称', 'error'); return; }
  await flushPendingAutoSaves();
  const profiles = await refreshProfileSelect();
  profiles[name] = settingsWithoutKey(settings);
  await ext.storage.local.set({ settingsProfiles: profiles });
  await refreshProfileSelect();
  $('profile-select').value = name;
  profileFeedback(`已保存设置档「${name}」（不含 API Key）`);
});
$('profile-apply').addEventListener('click', async () => {
  const name = $('profile-select').value;
  const profiles = await refreshProfileSelect();
  if (!name || !profiles[name]) { profileFeedback('没有可切换的设置档', 'error'); return; }
  await savePatch(settingsWithoutKey(profiles[name]));
  await loadSettings();
  profileFeedback(`已切换到设置档「${name}」`);
});
$('profile-delete').addEventListener('click', async () => {
  const name = $('profile-select').value;
  const profiles = await refreshProfileSelect();
  if (!name || !profiles[name]) { profileFeedback('没有可删除的设置档', 'error'); return; }
  delete profiles[name];
  await ext.storage.local.set({ settingsProfiles: profiles });
  await refreshProfileSelect();
  profileFeedback(`已删除设置档「${name}」`);
});
$('settings-export').addEventListener('click', async () => {
  await flushPendingAutoSaves();
  const blob = new Blob([JSON.stringify(settingsWithoutKey(settings), null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'x-engage-settings.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  profileFeedback('已导出设置 JSON（不含 API Key）');
});
$('settings-import-button').addEventListener('click', () => $('settings-import-file').click());
$('settings-import-file').addEventListener('change', async () => {
  const file = $('settings-import-file').files?.[0];
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    const patch = settingsWithoutKey(parsed?.settings || parsed);
    if (!Object.keys(patch).length) throw new Error('文件里没有可导入的设置');
    await savePatch(patch);
    await loadSettings();
    profileFeedback('已导入设置（API Key 未改动）');
  } catch (error) {
    profileFeedback(`导入失败：${error.message || String(error)}`, 'error');
  } finally {
    $('settings-import-file').value = '';
  }
});

// 设置搜索：过滤设置项并自动切到含匹配的分组，清空恢复。
$('settings-search').addEventListener('input', () => {
  const query = $('settings-search').value.trim().toLowerCase();
  const items = document.querySelectorAll('.tab-panel .field, .tab-panel .control-row');
  if (!query) {
    items.forEach((item) => { item.style.display = ''; });
    updateProviderFields();
    return;
  }
  let firstPanel = null;
  items.forEach((item) => {
    const match = item.textContent.toLowerCase().includes(query)
      || Array.from(item.querySelectorAll('input, select, textarea')).some((el) => el.id.toLowerCase().includes(query));
    item.style.display = match ? '' : 'none';
    if (match && !firstPanel) firstPanel = item.closest('.tab-panel');
  });
  if (firstPanel) activateTab(firstPanel.id.replace('tab-', ''));
});

// 日志分类筛选。
let cachedLogs = [];
function renderLogs() {
  const category = $('logs-filter').value;
  const patterns = {
    reply: /回复/,
    follow: /关注/,
    clean: /清理|删除/,
    error: /失败|异常|错误|限流|卡住|提醒/,
  };
  const lines = category === 'all' ? cachedLogs : cachedLogs.filter((line) => patterns[category]?.test(line));
  $('logs-content').textContent = lines.length ? lines.join('\n') : '暂无日志';
}
$('logs-filter').addEventListener('change', renderLogs);

(async () => {
  try {
    // 先用默认值立即渲染，再异步加载存储覆盖，面板打开不空白等待。
    templateList = DEFAULTS.aiPromptTemplates.map((item) => ({ ...item }));
    fillForm({ markLoaded: false });
    void refreshProfileSelect();
    await loadSettings();
    await refreshStatus();
  } catch (e) {
    setHeaderStatus('error', '初始化失败');
    showResult(e.message || '初始化失败', 'error');
  }
})();

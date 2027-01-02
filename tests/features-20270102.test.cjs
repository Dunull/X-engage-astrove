const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8');

test('new settings defaults synced in popup/background/content', () => {
  for (const f of ['popup.js', 'background.js', 'content.js']) {
    const src = read(f);
    for (const key of ['scheduleEnabled: false', "scheduleStart: '09:00'", "scheduleEnd: '23:00'",
      'minHeatPerHour: 0', "blockedKeywords: ''", 'followAuthorAfterReplyPercent: 0']) {
      assert.match(src, new RegExp(key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `${f} ${key}`);
    }
  }
  const html = read('popup.html');
  for (const id of ['schedule-enabled', 'schedule-start', 'schedule-end', 'min-heat-per-hour',
    'blocked-keywords', 'follow-author-percent', 'settings-search', 'logs-filter',
    'daily-history-list', 'profile-save', 'settings-export', 'settings-import-file']) {
    assert.match(html, new RegExp(`id="${id}"`), id);
  }
});

test('reply quality filter, scoring, retry wired', () => {
  const src = read('content.js');
  assert.match(src, /function replyQualityRejectReason/);
  assert.match(src, /recentSentReplies/);
  assert.match(src, /回复质量过滤后无可用候选/);
  assert.match(src, /function rankReplyCandidates/);
  assert.match(src, /generateCandidatesOnceWithRetry/);
  assert.match(src, /Math\.min\(3, Number\(settings\.aiReplyCount\)/);
});

test('schedule, heat gate, blocked keywords, follow author', () => {
  const src = read('content.js');
  assert.match(src, /function scheduleWindowActive/);
  assert.match(src, /XEE_PAGE_AUTOMATION_SET/);
  assert.match(src, /只回复高热帖阈值/);
  assert.match(src, /黑名单关键词/);
  assert.match(src, /maybeFollowAuthorAfterReply/);
  assert.match(read('background.js'), /action === 'set'/);
  assert.match(read('bridge.js'), /XEE_SET_PAGE_AUTOMATION/);
});

test('daily history, profiles, export/import, alert, quota', () => {
  assert.match(read('background.js'), /dailyHistory/);
  assert.match(read('background.js'), /slice\(0, -14\)/);
  const popup = read('popup.js');
  assert.match(popup, /settingsProfiles/);
  assert.match(popup, /settingsWithoutKey/);
  assert.match(popup, /renderDailyHistory/);
  assert.doesNotMatch(popup, /overview-remaining-quota/);
  assert.match(popup, /overview-next-reply/);
  assert.match(read('content.js'), /rateLimitMultiplier/);
  assert.match(read('content.js'), /连续失败/);
});

test('scan priority, stuck reload, log filter, search, fast render', () => {
  const src = read('content.js');
  assert.match(src, /function articleReplyPriority/);
  assert.match(src, /eligibleCandidates\.sort/);
  assert.match(src, /checkStuckReload/);
  assert.match(src, /xee-stuck-reload-at-v1/);
  const popup = read('popup.js');
  assert.match(popup, /logs-filter/);
  assert.match(popup, /settings-search/);
  assert.match(popup, /fillForm\(\{ markLoaded: false \}\)/);
});

test('human typo is wired into full-auto reply path', () => {
  const src = read('content.js');
  assert.match(src, /function maybeHumanTypo/);
  // 定义之外必须有调用点，否则设置项是死代码（2027-01-02 实查漏接）。
  const calls = src.match(/maybeHumanTypo\(String\(candidates/g) || [];
  assert.equal(calls.length, 1);
  for (const f of ['popup.js', 'background.js', 'content.js']) {
    assert.match(read(f), /humanTypoPercent: 2/, f);
  }
});

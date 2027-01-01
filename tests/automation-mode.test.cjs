const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8');

test('full follow and full reply: follow priority, reply only during cooldown', () => {
  const content = read('content.js');
  assert.match(content, /function followReplyMode\(\)/);
  assert.match(content, /return \['clean', 'relation', 'reply', 'follow'\]/);
  assert.match(content, /return \['clean', 'relation', 'follow', 'reply'\]/);
  assert.match(content, /bothFullAutomationsOn\(\) && followCooldownRemainingMs\(\) <= 0\s+&& !replyFlowInProgress\(\)/);
  assert.match(content, /全自动关注优先，等待平台冷却/);
  assert.match(content, /等待当前回复完成/);
  assert.doesNotMatch(content, /automationScheduler\.cursor/);
});

test('keyboard shortcuts are removed', () => {
  const manifest = JSON.parse(read('manifest.json'));
  assert.equal(manifest.commands, undefined);
  for (const name of ['background.js', 'bridge.js', 'popup.html', 'README.md']) {
    assert.doesNotMatch(read(name), /Alt\+Shift|键盘快捷键|onCommand/, name);
  }
  assert.doesNotMatch(read('bridge.js'), /run-active-post/);
});

test('{max} prompt variable is configurable', () => {
  assert.match(read('popup.html'), /id="ai-max-chars"/);
  assert.match(read('popup.js'), /maxChars: Math\.max\(1, Math\.min\(280/);
  assert.match(read('popup.js'), /'ai-max-chars'/);
  assert.match(read('content.js'), /function maxReplyChars\(\)/);
  assert.match(read('content.js'), /replaceAll\('\{max\}', String\(maxReplyChars\(\)\)\)/);
});

test('reply templates redesigned except default, old defaults migrate', () => {
  for (const name of ['background.js', 'content.js', 'popup.js']) {
    const src = read(name);
    assert.match(src, /默认评论.*为我生成针对该推文的\{count\}条评论/, name);
    for (const label of ['随口短评', '共鸣互动', '观点站队', '吐槽玩梗', '日常生活感', '新闻吃瓜点评']) {
      assert.match(src, new RegExp(label), `${name} ${label}`);
    }
    if (name !== 'background.js') assert.doesNotMatch(src, /友好、真诚的互动评论|能引导讨论的提问式评论/, name);
  }
  assert.match(read('background.js'), /promptTemplatesV2Migrated/);
});

test('human rhythm ranges use wave layout with in-input units, version 1.2', () => {
  const html = read('popup.html');
  assert.doesNotMatch(html, /最少|最短|最长|暂停秒数/);
  assert.equal((html.match(/range-wave/g) || []).length, 7);
  assert.equal((html.match(/range-unit/g) || []).length, 14);
  assert.match(read('popup.css'), /\.range-unit\{[^}]*pointer-events:none/);
  assert.equal(JSON.parse(read('manifest.json')).version, '1.2.1');
});

test('human rhythm ranges one per row with one-line hints', () => {
  const html = read('popup.html');
  assert.equal((html.match(/range-hint/g) || []).length, 8);
  assert.match(read('popup.css'), /\.range-grid\{grid-template-columns:1fr;/);
  assert.match(read('popup.css'), /\.range-hint\{[^}]*white-space:nowrap/);
});

test('one-click relation ops and full automations are mutually exclusive', () => {
  const bg = read('background.js');
  assert.match(bg, /status\.autoFollowFull = false;\s+status\.autoReplyFull = false;/);
  assert.match(bg, /status\.unfollowNonBlueV = false;\s+status\.followBlueFollowers = false;/);
  assert.match(read('content.js'), /与一键取关\/回关互斥/);
  assert.match(read('popup.js'), /已自动停止/);
});

test('quick actions removed, brand title/icon opens X', () => {
  assert.doesNotMatch(read('popup.html'), /快捷操作|处理当前帖子|id="open-x"|id="run-current"/);
  assert.match(read('popup.html'), /id="open-x-brand"/);
  assert.match(read('popup.js'), /open-x-brand.*x\.com\/home/s);
});

test('exclude image-only posts option', () => {
  assert.match(read('popup.html'), /full-reply-exclude-image-only.*排除纯图片帖子/);
  assert.match(read('content.js'), /exclusions\.has\('image-only'\)/);
  assert.match(read('background.js'), /imageOnlyExcludeMigrated/);
  for (const name of ['background.js', 'content.js', 'popup.js']) {
    assert.match(read(name), /'non-blue', 'text-only', 'image-only', 'mutual'/, name);
  }
});

test('badge styles: colorful kept, radio chips, plain style added', () => {
  const html = read('popup.html');
  assert.match(html, /id="badge-style-options"/);
  assert.doesNotMatch(html, /<select id="badge-style">/);
  const js = read('popup.js');
  assert.doesNotMatch(html + read('styles.css') + js, /inline-classic|pill-icon|neon|blackgold|candy|bubble/);
  assert.match(js, /type="radio" name="badge-style"/);
  assert.match(js, /'pill-solid': '彩色徽章'/);
  const css = read('styles.css');
  for (const style of ['outline','solid','gradient','glass','terminal','ticket','stamp','underline','plain']) {
    assert.match(css, new RegExp(`data-style="${style}"`), style);
  }
  // Solid must win over dark-theme translucent tier overrides.
  assert.match(css, /data-style="solid"[^}]*background:var\(--xee-tier\) !important/);
});

test('badge icon toggle and 10 icon styles as symbol-only radio options', () => {
  assert.match(read('popup.html'), /id="badge-icon-enabled"/);
  assert.match(read('popup.html'), /id="badge-icon-options"/);
  const js = read('popup.js');
  assert.match(js, /name="badge-icon-style"/);
  assert.match(js, /emoji: '默认图标'/);
  assert.match(js, /currentBadgeIcon\(\)\}近100k\/h/);
  assert.doesNotMatch(js, /badge-style-name/);
  const content = read('content.js');
  for (const style of ['emoji','text','arrow','weather','plant','animal','heart','star','signal','moon']) {
    assert.match(content, new RegExp(`${style}: \{ wilted:`), style);
  }
  assert.doesNotMatch(content, /symbol: \{|dot: \{|spark: \{/);
  assert.match(content, /badgeIconEnabled: true/);
  assert.match(read('styles.css'), /data-icon-style="off"/);
});

test('extension update reloads X tabs so new settings apply', () => {
  const bg = read('background.js');
  assert.match(bg, /runtime\.onInstalled\.addListener/);
  assert.match(bg, /tabs\.reload\(tab\.id\)/);
});

test('plain badge inline transparent and tabs permission for reload', () => {
  assert.match(read('content.js'), /badge\.dataset\.style === 'plain'[\s\S]*?background', 'transparent', 'important'/);
  assert.match(read('manifest.json'), /"tabs"/);
});

test('in-progress reply is not blocked by follow occupation (no deadlock)', () => {
  const src = read('content.js');
  assert.match(src, /feature === 'reply' && followOccupiesPage\(now\) && !replyOccupiesPage\(now\)/);
});

test('full reply per-minute rate limit wired end to end', () => {
  assert.match(read('popup.html'), /id="full-reply-max-per-minute"/);
  assert.match(read('popup.js'), /fullReplyMaxPerMinute: Math\.max\(1, Math\.min\(60/);
  assert.match(read('background.js'), /fullReplyMaxPerMinute: 3/);
  const src = read('content.js');
  assert.match(src, /fullReplyRateLimitWaitMs/);
  assert.match(src, /回复限速中（每分钟最多/);
});

test('follow defaults 3500/3500/85/ja and clean replies wired', () => {
  for (const f of ['popup.js','background.js','content.js']) {
    assert.match(read(f), /followMaxFollowers: 3500/, f);
    assert.match(read(f), /followMaxFollowing: 3500/, f);
    assert.match(read(f), /cleanReplyDaysAgo: 30/, f);
  }
  assert.match(read('popup.html'), /id="clean-reply-days-ago"/);
  assert.match(read('popup.html'), /id="clean-reply-include-nested"/);
  assert.match(read('popup.html'), /id="clean-reply-daily-max"/);
  assert.match(read('popup.html'), /id="clean-replies-full"/);
  const src = read('content.js');
  assert.match(src, /processCleanReplies/);
  assert.match(src, /with_replies/);
  assert.match(src, /clean: \{ run: runCleanAutomation/);
});

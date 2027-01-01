const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8');

test('full follow and full reply: follow priority, reply only during cooldown', () => {
  const content = read('content.js');
  assert.match(content, /function followReplyMode\(\)/);
  assert.match(content, /return \['relation', 'reply', 'follow'\]/);
  assert.match(content, /return \['relation', 'follow', 'reply'\]/);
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
  // Popup "处理当前帖子" button still works via XEE_COMMAND.
  assert.match(read('bridge.js'), /run-active-post/);
});

test('{max} prompt variable is configurable', () => {
  assert.match(read('popup.html'), /id="ai-max-chars"/);
  assert.match(read('popup.js'), /maxChars: Math\.max\(1, Math\.min\(280/);
  assert.match(read('popup.js'), /'ai-max-chars'/);
  assert.match(read('content.js'), /function maxReplyChars\(\)/);
  assert.match(read('content.js'), /replaceAll\('\{max\}', String\(maxReplyChars\(\)\)\)/);
});

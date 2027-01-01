const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, '..', 'content.js'), 'utf8');

// Extract the pure helpers from content.js (IIFE, not a module) and eval them
// with minimal stubs so parsing/translation logic is covered by tests.
function extract(startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker, start);
  assert.ok(start >= 0 && end > start, `markers not found: ${startMarker}`);
  return source.slice(start, end);
}

const helpers = [
  extract('  const WRAPPING_QUOTE_PAIRS = [', '  async function generateCandidatesOnce'),
  extract('  function containsChineseText', '  async function translateRepliesToChinese'),
].join('\n');

// candidateCountInstruction is defined before WRAPPING_QUOTE_PAIRS; pull it in too.
const countHelper = extract('  function candidateCountInstruction', '  function getAiSystemPrompt');
const api = new Function(
  'window', 'settings', 'replyLanguageMode',
  `${countHelper}\n${helpers}\nreturn { parseCandidates, splitCandidateBlock, candidateCountInstruction, replyNeedsChineseTranslation, parseTranslationList };`,
)({}, { aiReplyCount: 5 }, () => 'ja');

test('candidate count instruction overrides single-reply wording for count 5', () => {
  const text = api.candidateCountInstruction(5);
  assert.match(text, /恰好 5 条/);
  assert.match(text, /不要只生成 1 条/);
  assert.match(api.candidateCountInstruction(1), /恰好 1 条/);
});

test('parses five code-block candidates', () => {
  const raw = ['```\nすごいね\n```', '```\nわかる\n```', '```\nいいね\n```', '```\n楽しそう\n```', '```\n応援してる\n```'].join('\n');
  assert.equal(api.parseCandidates(raw).length, 5);
});

test('splits five candidates stuffed into one code block', () => {
  const raw = '```\n1. すごいね\n2. わかる\n3. いいね\n4. 楽しそう\n5. 応援してる\n```';
  assert.deepEqual(api.parseCandidates(raw), ['すごいね', 'わかる', 'いいね', '楽しそう', '応援してる']);
  const plain = '```\nすごいね\nわかる\nいいね\n楽しそう\n応援してる\n```';
  assert.equal(api.parseCandidates(plain).length, 5);
});

test('japanese reply with kanji still needs chinese translation', () => {
  assert.equal(api.replyNeedsChineseTranslation('今日は楽しかったね'), true);
  assert.equal(api.replyNeedsChineseTranslation('That looks great'), true);
  assert.equal(api.replyNeedsChineseTranslation('今天真开心'), false);
});

test('parses batch translation JSON in order', () => {
  assert.deepEqual(
    api.parseTranslationList('["太厉害了","我懂","不错"]', 3),
    ['太厉害了', '我懂', '不错'],
  );
  assert.deepEqual(api.parseTranslationList('1. 太厉害了\n2. 我懂', 2), ['太厉害了', '我懂']);
});

test('translation is display-only and panel has no copy button or prefix', () => {
  // Static guard: candidate fill handler must reference `candidate`
  // (original), never the translation node/text.
  assert.match(source, /await fillReply\(article, candidate, preferredEditor\)/);
  assert.doesNotMatch(source, /fillReply\(article, translation/);
  // Compact panel: no copy button, no translation prefix label.
  assert.doesNotMatch(source, /copy\.textContent = '复制'/);
  assert.doesNotMatch(source, /navigator\.clipboard\.writeText\(candidate\)/);
  const panelStart = source.indexOf('function renderCandidates');
  const panelEnd = source.indexOf('function openAiPanel');
  assert.doesNotMatch(source.slice(panelStart, panelEnd), /中文翻译（仅供查看，不会发送）/);
});

test('reply defaults: exclusions all on, zh+ja post language, auto-like on', () => {
  for (const file of ['background.js', 'popup.js', 'content.js']) {
    const text = fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
    assert.match(text, /replyPostLanguage: \['zh', 'ja'\]/, file);
    assert.match(text, /autoLike: true/, file);
    assert.match(text, /fullReplyExclude: \['non-blue', 'text-only', 'image-only', 'mutual'\]/, file);
  }
  const background = fs.readFileSync(path.join(__dirname, '..', 'background.js'), 'utf8');
  // Existing installs get the new defaults applied exactly once.
  assert.match(background, /replyDefaultsMigrated/);
});

test('reply text is typed character by character, not pasted at once', () => {
  assert.match(source, /async function typeTextIntoReply/);
  assert.match(source, /execCommand\('insertText', false, text\)/);
  assert.match(source, /typingDelayMs\(segment, segments\.length\)/);
  // Paste is only a fallback when typing was rejected before any character.
  assert.match(source, /typed === null|typed === false/);
});

test('full auto reply waits a configurable 2-5s after reply and like', () => {
  for (const file of ['background.js', 'popup.js', 'content.js']) {
    const text = fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
    assert.match(text, /fullReplyAfterDoneWaitMinMs: 2000/, file);
    assert.match(text, /fullReplyAfterDoneWaitMaxMs: 5000/, file);
  }
  assert.match(source, /settings\.fullReplyAfterDoneWaitMinMs/);
  assert.doesNotMatch(source, /const returnDelayMs = randomBetween\(0, 1000\)/);
});

test('translation popup has no view-only suffix', () => {
  assert.doesNotMatch(source, /仅供查看/);
  assert.match(source, /自动回复中文翻译：/);
});

test('fill is single-flight and typing is human-paced', () => {
  assert.match(source, /replyFillInProgress/);
  assert.match(source, /75 \+ Math\.random\(\) \* 85/);
});

test('typing aborts on focus loss or text blow-up', () => {
  assert.match(source, /typedAny && document\.activeElement !== editable/);
  assert.match(source, /replyEditorText\(editable\)\.length > value\.length \+ 8/);
});

test('typing writes cumulative text to avoid DraftJS prefix duplication', () => {
  assert.match(source, /writeCumulative\(typed\)/);
});

test('typing clears prefilled mention and repairs each step', () => {
  assert.match(source, /clearReplyEditor\(editable\);[\s\S]*?writeCumulative/);
  assert.match(source, /normalizeReplyContent\(replyEditorText\(editable\)\) !== normalizeReplyContent\(typed\)/);
});

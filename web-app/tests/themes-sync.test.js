const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..', '..');
const shared = require(path.join(root, 'shared', 'themes.js'));
const web = require(path.join(root, 'web-app', 'js', 'themes.js'));
const ext = require(path.join(root, 'browser-extension', 'js', 'themes.js'));

test('generated theme copies match the canonical shared/themes.js', () => {
  for (const [name, copy] of [['web-app', web], ['browser-extension', ext]]) {
    assert.deepEqual(copy.THEMES, shared.THEMES, `${name} THEMES drifted — run node scripts/sync-themes.js`);
    assert.deepEqual(copy.THEME_DISPLAY_NAMES, shared.THEME_DISPLAY_NAMES, `${name} display names drifted`);
    assert.deepEqual(copy.BADGE_COLORS, shared.BADGE_COLORS, `${name} badge colors drifted`);
  }
  assert.equal(shared.THEMES.length, 18);
  assert.equal(Object.keys(shared.THEME_DISPLAY_NAMES).length, 18);
  assert.equal(Object.keys(shared.BADGE_COLORS).length, 18);
});

test('no consumer hardcodes its own theme list', () => {
  const consumers = [
    'web-app/js/app.js',
    'browser-extension/background.js',
    'browser-extension/js/popup.js',
    'browser-extension/js/detached.js'
  ];
  for (const rel of consumers) {
    const src = fs.readFileSync(path.join(root, rel), 'utf8');
    assert.ok(!src.includes("'midnight', 'aqua', 'sunset'"), `${rel} still hardcodes THEMES`);
    assert.ok(src.includes('StandbyThemes'), `${rel} does not use StandbyThemes`);
  }
});

test('clock uses local fonts without an external font stylesheet', () => {
  const html = fs.readFileSync(path.join(root, 'web-app', 'index.html'), 'utf8');
  assert.ok(!html.includes('fonts.googleapis.com'));
});

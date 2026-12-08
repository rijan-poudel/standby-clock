const { test } = require('node:test');
const assert = require('node:assert/strict');
const { formatBadgeTime, isValidTheme, BADGE_COLORS, THEMES } =
  require('../../browser-extension/background.js');

test('formatBadgeTime pads minutes, drops :00', () => {
  const at = (h, m) => formatBadgeTime(new Date(2024, 0, 1, h, m));
  assert.equal(at(15, 0), '3');
  assert.equal(at(15, 5), '3:05');
  assert.equal(at(0, 30), '12:30');
  assert.equal(at(9, 9), '9:09');
});

test('every theme has a badge color', () => {
  for (const t of THEMES) {
    assert.ok(isValidTheme(t), t);
    assert.match(BADGE_COLORS[t], /^#[0-9a-f]{6}$/i, t);
  }
});

const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  THEMES, isValidTheme, formatTime, nextThemeIndex, THEME_DISPLAY_NAMES
} = require('../js/app.js');

test('formatTime: midnight/noon/AM/PM boundaries', () => {
  const at = (h, m) => formatTime(new Date(2024, 0, 1, h, m));
  assert.deepEqual(at(0, 0), { hours: '12', minutes: '00', ampm: 'AM' });
  assert.deepEqual(at(12, 5), { hours: '12', minutes: '05', ampm: 'PM' });
  assert.deepEqual(at(13, 7), { hours: '01', minutes: '07', ampm: 'PM' });
  assert.deepEqual(at(23, 59), { hours: '11', minutes: '59', ampm: 'PM' });
  assert.deepEqual(at(9, 3), { hours: '09', minutes: '03', ampm: 'AM' });
});

test('theme validation rejects unknown/empty themes', () => {
  assert.equal(isValidTheme('default'), true);
  assert.equal(isValidTheme('aurora'), true);
  assert.equal(isValidTheme('nope'), false);
  assert.equal(isValidTheme(''), false);
  assert.equal(isValidTheme(undefined), false);
  assert.equal(THEMES.length, 18);
  assert.equal(Object.keys(THEME_DISPLAY_NAMES).length, 18);
});

test('nextThemeIndex wraps both directions', () => {
  assert.equal(nextThemeIndex(0, 1, 18), 1);
  assert.equal(nextThemeIndex(17, 1, 18), 0);
  assert.equal(nextThemeIndex(0, -1, 18), 17);
  assert.equal(nextThemeIndex(5, -1, 18), 4);
});

test('web clock switches correctly between 12 and 24 hour display', () => {
  const { AppleStandbyClock } = require('../js/app.js');
  const clock = Object.create(AppleStandbyClock.prototype);
  const date = new Date(2024, 0, 1, 23, 7);
  clock.hour24 = true;
  assert.deepEqual(clock.formatTime(date), { hours: '23', minutes: '07', ampm: '' });
  clock.hour24 = false;
  assert.deepEqual(clock.formatTime(date), { hours: '11', minutes: '07', ampm: 'PM' });
});

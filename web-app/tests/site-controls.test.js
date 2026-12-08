const { test } = require('node:test');
const assert = require('node:assert/strict');
const { AppleStandbyClock, THEMES } = require('../js/app.js');

test('website controls populate themes and save time format', () => {
  const originalDocument = global.document;
  const originalStorage = global.localStorage;
  const elements = {};
  const element = id => elements[id] ||= {
    value: '', textContent: '', attributes: {}, listeners: {}, options: [],
    addEventListener(type, callback) { this.listeners[type] = callback; },
    setAttribute(key, value) { this.attributes[key] = value; },
    appendChild(option) { this.options.push(option); }
  };
  const saved = {};
  const classes = new Set();
  global.document = {
    body: { classList: { toggle(name, active) { if (active) classes.add(name); else classes.delete(name); } } },
    getElementById: element,
    createElement: () => ({}),
    fullscreenEnabled: false
  };
  global.localStorage = { getItem(key) { return saved[key] || null; }, setItem(key, value) { saved[key] = value; } };
  try {
    const clock = Object.create(AppleStandbyClock.prototype);
    clock.themes = THEMES;
    clock.hour24 = false;
    clock.setTheme = value => { clock.chosen = value; };
    clock.updateClock = () => { clock.updated = true; };
    clock.setupControls();
    assert.equal(element('themeSelect').options.length, THEMES.length);
    element('themeSelect').value = 'ocean';
    element('themeSelect').listeners.change();
    assert.equal(clock.chosen, 'ocean');
    element('layoutButton').listeners.click();
    assert.equal(saved.standbyLayout, 'stacked');
    assert.ok(classes.has('layout-stacked'));
    element('formatButton').listeners.click();
    assert.equal(saved.standbyHour24, 'true');
    assert.equal(element('formatButton').textContent, '24H');
    assert.equal(element('formatButton').attributes['aria-pressed'], 'true');
    assert.equal(clock.updated, true);
    assert.equal(element('fullscreenButton').hidden, true);
  } finally {
    global.document = originalDocument;
    global.localStorage = originalStorage;
  }
});

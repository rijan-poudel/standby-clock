const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '../..');
const themes = require('../../shared/themes.js');

test('new tab override points to a packaged local page', () => {
  const base = path.join(root, 'browser-extension');
  const manifest = JSON.parse(fs.readFileSync(path.join(base, 'manifest.json')));
  assert.equal(manifest.chrome_url_overrides.newtab, 'newtab.html');
  const html = fs.readFileSync(path.join(base, manifest.chrome_url_overrides.newtab), 'utf8');
  for (const resource of ['css/themes.css', 'css/newtab.css', 'js/themes.js', 'js/newtab.js']) {
    assert.ok(html.includes(resource));
    assert.ok(fs.existsSync(path.join(base, resource)), resource);
  }
});

test('new tab loads, saves and synchronizes preferences', () => {
  const elements = {};
  const classes = new Set();
  function element(id) {
    return elements[id] ||= {
      value: '', textContent: '', attributes: {}, listeners: {}, options: [],
      addEventListener(type, fn) { this.listeners[type] = fn; },
      setAttribute(key, value) { this.attributes[key] = value; },
      appendChild(child) { this.options.push(child); }
    };
  }
  let changed;
  let saved;
  const chrome = { storage: {
    sync: { get(keys, callback) { callback({ theme: 'purple', newTabHour24: true }); }, set(value) { saved = value; } },
    onChanged: { addListener(fn) { changed = fn; } }
  } };
  const document = { getElementById: element, createElement: () => ({}),
    body: { classList: { add: x => classes.add(x), remove: (...xs) => xs.forEach(x => classes.delete(x)), toggle: (x, active) => active ? classes.add(x) : classes.delete(x) } },
    addEventListener() {}, hidden: false };
  const window = { StandbyThemes: themes, addEventListener() {} };
  vm.runInNewContext(fs.readFileSync(path.join(root, 'browser-extension/js/newtab.js'), 'utf8'), {
    window, document, chrome, Intl, Date, setTimeout: () => 1, clearTimeout() {}
  });
  assert.equal(element('themeSelect').options.length, themes.THEMES.length);
  assert.ok(classes.has('theme-purple'));
  assert.equal(element('formatButton').textContent, '24H');
  assert.match(element('hours').textContent, /^\d{2}$/);
  assert.match(element('seconds').textContent, /^\d{2}$/);
  assert.ok(element('secondsProgress').value >= 0 && element('secondsProgress').value < 60);
  element('themeSelect').listeners.change({ target: { value: 'ocean' } });
  assert.equal(saved.theme, 'ocean');
  assert.ok(classes.has('theme-ocean'));
  changed({ theme: { newValue: 'green' } }, 'sync');
  assert.ok(classes.has('theme-green'));
  assert.equal(element('themeSelect').value, 'green');
  element('layoutButton').listeners.click();
  assert.equal(saved.newTabLayout, 'stacked');
  assert.ok(classes.has('layout-stacked'));
  changed({ newTabLayout: { newValue: 'wide' } }, 'sync');
  assert.equal(classes.has('layout-stacked'), false);
  element('formatButton').listeners.click();
  assert.equal(saved.newTabHour24, false);
  assert.equal(element('formatButton').attributes['aria-pressed'], 'false');
});

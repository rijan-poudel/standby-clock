const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../..');

function checkPng(base, src, sizes) {
  const file = path.resolve(base, src);
  assert.ok(file.startsWith(base + path.sep), `Asset must stay inside ${base}: ${src}`);
  const data = fs.readFileSync(file);
  assert.ok(data.length >= 24 && data.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')), `${src} is not a PNG`);
  const dimensions = `${data.readUInt32BE(16)}x${data.readUInt32BE(20)}`;
  assert.ok(sizes.split(/\s+/).includes(dimensions), `${src}: actual ${dimensions}, declared ${sizes}`);
}

test('web manifest icons, screenshots and shortcut icons exist with declared dimensions', () => {
  const base = path.join(root, 'web-app');
  const manifest = JSON.parse(fs.readFileSync(path.join(base, 'manifest.json')));
  const assets = [...manifest.icons, ...manifest.screenshots, ...manifest.shortcuts.flatMap(s => s.icons || [])];
  assert.ok(assets.length > 0);
  for (const { src, sizes } of assets) checkPng(base, src, sizes);
});

test('extension manifest icons exist with declared dimensions', () => {
  const base = path.join(root, 'browser-extension');
  const manifest = JSON.parse(fs.readFileSync(path.join(base, 'manifest.json')));
  for (const icons of [manifest.icons, manifest.action.default_icon]) {
    assert.ok(Object.keys(icons).length > 0);
    for (const [size, src] of Object.entries(icons)) checkPng(base, src, `${size}x${size}`);
  }
});

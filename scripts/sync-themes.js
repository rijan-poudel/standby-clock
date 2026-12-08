#!/usr/bin/env node
// Copy the canonical shared/themes.js to the web app and extension.
// Run after editing shared/themes.js:  node scripts/sync-themes.js
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const src = path.join(root, 'shared', 'themes.js');
const dests = [
  path.join(root, 'web-app', 'js', 'themes.js'),
  path.join(root, 'browser-extension', 'js', 'themes.js')
];

const content = fs.readFileSync(src, 'utf8');
for (const dest of dests) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, content);
  console.log(`synced ${path.relative(root, dest)}`);
}

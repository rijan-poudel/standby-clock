# Shared theme definitions

`themes.js` in this folder is the **single source of truth** for the 18
theme ids, display names, and extension badge colors.

Generated copies (do not edit directly):

- `web-app/js/themes.js`
- `browser-extension/js/themes.js`

After editing `shared/themes.js`, run:

```bash
node scripts/sync-themes.js
```

Consumers load the generated copy (`<script src="js/themes.js">` in the
web app / popup / detached pages, `importScripts('js/themes.js')` in the
extension background worker). `web-app/tests/themes-sync.test.js`
fails CI if a copy drifts from this file.

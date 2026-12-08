# Archived documentation

These files are historical fix/debugging logs from early development.
They are kept for provenance only — **do not follow them as current
instructions**. In particular, `FIX_SUMMARY.md` and
`FINAL_FIX_GUIDE.md` contradict each other on Google Fonts / CSP
(one says allow `googleapis.com`, the other says remove fonts entirely).
The current state is: the web app loads theme fonts lazily from Google
Fonts (`web-app/js/app.js` → `loadThemeFont`), and the extension uses
system fonts only (MV3 CSP in `browser-extension/manifest.json`).

Current documentation lives in `../` (see `../README.md`).

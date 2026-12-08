# 🚀 Deployment Guide

## Web Application — GitHub Pages (primary, automated)

The repo ships `.github/workflows/static.yml`, which deploys `./web-app`
to GitHub Pages on every push to `main`.

1. Push to `main`.
2. Repo **Settings → Pages → Source: GitHub Actions** (one-time).
3. Site is live at `https://rijankanxo.github.io/standby-clock/`.

Serve locally over HTTP (the service worker / PWA manifest do not work
on `file://`):

```bash
cd web-app
npx http-server . -p 3000   # or: python3 -m http.server 3000
```

Other static hosts (Netlify/Vercel/Firebase) work too — upload the
`web-app/` folder contents. There is no build step.

## Browser Extension — Chrome Web Store (manual)

1. Open `chrome://extensions/`, enable **Developer mode**, **Load unpacked**
   → select `browser-extension/` for local testing.
2. Package (exclude dev-only files):

   ```bash
   cd browser-extension
   zip -r extension.zip . -x "*.pem" "*.crx"
   ```

3. Upload `extension.zip` at the
   [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole/)
   ($5 one-time developer fee) and submit for review.

## Versioning

`deploy.sh` / `deploy.ps1` bump every version stamp together
(`web-app/manifest.json`, `browser-extension/manifest.json`,
`web-app/package.json`, and the service-worker cache name in
`web-app/sw.js`), commit, tag, and push the current branch.
The cache-name bump is what makes returning PWA users pick up new assets.

## Pre-Deployment Checklist

- [ ] `npm --prefix web-app test` and `npm --prefix web-app run lint` pass (also run in CI)
- [ ] All 18 themes work (web + popup + detached + badge color)
- [ ] Theme persists across reload; detached window opens/closes cleanly
- [ ] Responsive layout + keyboard shortcuts checked
- [ ] PWA install + offline reload checked

## File Structure

```
standby-clock/
├── shared/themes.js          # canonical theme definitions (edit here)
├── scripts/sync-themes.js    # copies shared/themes.js to both apps
├── web-app/                  # PWA (deployed to GitHub Pages)
│   ├── index.html  css/  js/  assets/  manifest.json  sw.js
├── browser-extension/        # MV3 extension (zipped for the Web Store)
│   ├── manifest.json  background.js  popup.html  detached.html
│   ├── css/  js/  icons/
├── documentation/            # current docs + archive/ (historical fix logs)
└── README.md
```

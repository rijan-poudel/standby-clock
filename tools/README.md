# Dev tools (not shipped)

These files are for local development only and must not be included in
the extension zip or the web-app deployment:

- `debug.js` — paste into the extension popup/background console to
  probe badge/storage APIs.
- `test.html` — manual badge/theme smoke page (uses inline handlers,
  so it cannot run under MV3 CSP. It is retained as historical reference;
  as a standalone file it cannot access extension APIs directly).
- `icon-generator.html` — SVG icon source used to generate
  `browser-extension/icons/*.png`.

Package the extension with only the `browser-extension/` folder:

```bash
cd browser-extension && zip -r extension.zip . -x "*.pem" "*.crx"
```

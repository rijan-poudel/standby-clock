# Apple Standby Clock - Complete Project

A beautiful, professional clock application inspired by Apple's standby mode, available as both a responsive web application and a Chrome browser extension.

## 🚀 Project Overview

This repository contains two related but separate applications:

### 📱 [Web Application](./web-app/)
- **Responsive web app** that works on all devices
- **Progressive Web App (PWA)** - installable on mobile and desktop
- **18 beautiful themes** with unique typography and colors
- **Enhanced accessibility** with keyboard navigation and ARIA support
- **Modern glassmorphic UI** with smooth animations

### 🔌 [Browser Extension](./browser-extension/)
- **Chrome extension** with compact popup interface
- **Dynamic height popup** that expands only when needed
- **Detached floating window** for always-visible clock
- **Toolbar badge** showing live time
- **Same 18 themes** as web app with sync support

## ✨ Key Features

### Universal Features (Both Apps)
- **18 Stunning Themes**: Classic, Dark Blue, Purple, Green, Red, Orange, Pink, Midnight, Aqua, Sunset, Forest, Ocean, Neon, Retro, Cyber, Minimal, Vintage, Aurora
- **Thoughtful Typography**: Locally bundled Manrope with system font fallback
- **Keyboard Navigation**: Arrow keys, spacebar, number keys, and shortcuts
- **Theme Persistence**: Remembers your preferred theme
- **Responsive Design**: Works on all screen sizes
- **Accessibility**: ARIA labels, screen reader support, motor accessibility

## 🎯 Quick Start

### 🌐 Web Application
**Live Demo**: https://RijanKanxo.github.io/standby-clock/

**Local Development**:
```bash
cd web-app
# Open index.html in browser or use local server
npx http-server . -p 3000
```

### 🔌 Browser Extension
**Chrome Web Store**: *Coming Soon*

**Development Install**:
1. Open `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked" → select `browser-extension` folder
4. Pin extension to toolbar

## 🚀 Deployment

### Web App (GitHub Pages)
1. Push code to GitHub repository
2. Go to Settings → Pages
3. Source: "GitHub Actions"
4. The workflow will automatically deploy from `web-app/` folder
5. Your app will be live at: `https://rijankanxo.github.io/standby-clock/`

### Extension (Chrome Web Store)
1. Create developer account at [Chrome Web Store Developer Console](https://chrome.google.com/webstore/devconsole/)
2. Package extension: `cd browser-extension && zip -r extension.zip . -x "*.pem" "*.crx"`
3. Upload to Web Store following [publishing guide](./documentation/DEPLOYMENT.md)

## 📁 Project Structure

```
apple-standby-clock/
├── web-app/                 # Web application
│   ├── index.html          # Main page
│   ├── css/styles.css      # All themes and styles
│   ├── js/app.js           # Application logic
│   ├── assets/             # Images and icons
│   ├── manifest.json       # PWA manifest
│   ├── sw.js              # Service worker
│   └── README.md          # Web app documentation
│
├── browser-extension/       # Chrome extension
│   ├── manifest.json       # Extension manifest
│   ├── popup.html          # Popup interface
│   ├── detached.html       # Floating window
│   ├── background.js       # Service worker
│   ├── css/               # Extension styles
│   ├── js/                # Extension logic
│   ├── icons/             # Extension icons
│   └── README.md          # Extension documentation
│
├── shared/themes.js        # Canonical theme definitions (single source)
├── scripts/sync-themes.js  # Syncs themes.js into both apps
├── documentation/          # Project guides (+ archive/ of historical fix logs)
│   ├── README.md           # Documentation index
│   └── DEPLOYMENT.md       # Deployment instructions
│
└── README.md              # This file
```

## 🤝 Contributing

We welcome contributions! Whether it's:
- 🎨 New themes or visual improvements
- 🐛 Bug fixes and optimizations
- 📱 New platform support
- 📚 Documentation improvements
- 💡 Feature suggestions

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

⭐ **Star this repository if you find it useful!**

Made with ❤️ by Rijan

### Chrome new tab clock

The extension replaces Chrome's New Tab page with a StandBy-inspired clock.
Build a downloadable ZIP with `./scripts/package-extension.sh`, extract
`dist/standby-clock-extension.zip`, then load the extracted folder through
`chrome://extensions` → **Developer mode** → **Load unpacked**. Confirm Chrome's
new-tab prompt if shown. See the [extension guide](browser-extension/README.md)
for controls, conflicts, and how to restore Chrome's default New Tab page.

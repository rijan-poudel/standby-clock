# Apple Standby Clock - Web Application

A beautiful, responsive clock application inspired by Apple's standby mode with modern glassmorphic design.

## ✨ Features

- **18 Beautiful Themes** - Classic, Dark Blue, Purple, Green, Red, Orange, Pink, Midnight, Aqua, Sunset, Forest, Ocean, Neon, Retro, Cyber, Minimal, Vintage, and Aurora
- **Quiet design** - Large, legible clock with subtle motion and locally bundled Manrope
- **Responsive Design** - Works perfectly on desktop, tablet, and mobile devices
- **PWA Support** - Install as a progressive web app for native-like experience
- **Keyboard Navigation** - Full keyboard control with arrow keys and shortcuts
- **Enhanced Accessibility** - ARIA labels, screen reader support, and motor accessibility
- **Personal controls** - Choose a color, 12/24-hour time, and fullscreen mode; reduced-motion preferences are respected

## 🚀 Quick Start

### Online Demo
Visit the live demo: https://rijankanxo.github.io/standby-clock/

### Local Development
1. Clone this repository
2. Serve over HTTP (the service worker and PWA manifest do not work on `file://`):
   ```bash
   npx http-server . -p 3000
   # or
   python -m http.server 3000
   ```

### PWA Installation
1. Open the web app in Chrome/Edge
2. Click the install button in the address bar
3. Or use "Add to Home Screen" on mobile

## 🎨 Theme System

### Available Themes
- **Classic Black** - Pure minimalist design
- **Dark Blue** - Professional corporate look
- **Purple** - Creative and artistic vibe
- **Green** - Natural and calming
- **Red** - Bold and energetic
- **Orange** - Warm and vibrant
- **Pink** - Playful and modern
- **Midnight** - Deep cosmic feeling
- **Aqua** - Fresh and clean
- **Sunset** - Warm evening tones
- **Forest** - Natural green variations
- **Ocean** - Deep blue serenity
- **Neon** - Electric bright colors
- **Retro** - Nostalgic vintage feel
- **Cyber** - Futuristic digital aesthetic
- **Minimal** - Ultra-clean simplicity
- **Vintage** - Classic golden elegance
- **Aurora** - Mystical purple gradients

### Controls and shortcuts
- Choose a color using the **Color** selector. Your choice is saved locally.
- Switch between **12H** and **24H**, or use **Stack** for a vertical clock. Your choices are saved locally.
- Use **Fullscreen** where supported; Escape exits fullscreen.
- With no control focused, use left/right arrows or Space to cycle themes, or keys 1–9 and 0 for the first ten themes.

The layout adapts to desktop and mobile screens. The extension and website store preferences separately.

## 🛠️ Technical Details

- **Framework** - Vanilla JavaScript (no dependencies)
- **CSS** - Modern CSS3 with custom properties
- **Fonts** - Locally bundled Manrope (SIL Open Font License), with system font fallback
- **Storage** - localStorage for theme and time format persistence
- **PWA** - Service Worker for offline support
- **Performance** - Optimized animations and efficient rendering

## 🎯 Browser Support

- Chrome 80+
- Firefox 78+
- Safari 13+
- Edge 80+

## 📂 File Structure

```
web-app/
├── index.html          # Main HTML file
├── css/
│   └── styles.css      # All styles and themes
├── js/
│   └── app.js          # Main application logic
├── assets/
│   └── images/         # Icons and images
├── manifest.json       # PWA manifest
├── sw.js              # Service worker
└── package.json       # Project metadata
```

## 🚀 Deployment

### Netlify (Recommended)
1. Connect your GitHub repository
2. Build command: (none needed)
3. Publish directory: `web-app`
4. Deploy!

### Vercel
1. Import project from GitHub
2. Framework preset: Other
3. Build command: (none needed)
4. Output directory: `web-app`

### GitHub Pages
1. Enable GitHub Pages in repository settings
2. Set source to GitHub Actions; the Pages workflow deploys `web-app/`
3. Access the Pages URL shown in your repository settings

## 🎨 Customization

### Adding New Themes
1. Add the theme id to `shared/themes.js` (`THEMES`, `THEME_DISPLAY_NAMES`, `BADGE_COLORS`)
2. Run `node scripts/sync-themes.js` to regenerate `js/themes.js` + `browser-extension/js/themes.js`
3. Add theme variables in `css/styles.css` (+ extension `css/themes.css`)
4. Add corresponding extension popup options and theme styles as needed

## 📄 License

This project is open source and available under the [MIT License](../LICENSE).

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Support

If you have any questions or issues, please open an issue on GitHub.

---

Made with ❤️ by Rijan

# Apple Standby Clock - Browser Extension

A Chrome browser extension that brings Apple's standby clock aesthetic to your browser with floating window support and toolbar time display.

## ✨ Features

- **Compact Popup** - Beautiful mini clock in browser toolbar
- **Dynamic Height** - Popup expands only when needed (320px → 420px)
- **18 Themes** - Same beautiful themes as the web app
- **Detached Window** - Floating clock window (Chrome extensions cannot do true always-on-top; the window opens focused in the top-right corner)
- **Toolbar Badge** - Time display in extension icon (1-minute granularity via `chrome.alarms`)
- **Smooth Animations** - Glassmorphic UI with elegant transitions
- **Keyboard Navigation** - Theme options are focusable (Tab + Enter/Space); detached window supports Space/Escape

## 🚀 Installation

### From Chrome Web Store (Recommended)
*[Link will be added when published]*

### Manual Installation (Developer Mode)
1. Download or clone this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" (top right toggle)
4. Click "Load unpacked" and select the `browser-extension` folder
5. The extension will appear in your toolbar

### Pre-built Package
If you have the `.crx` file:
1. Download `extension.crx`
2. Drag and drop it into Chrome extensions page
3. Click "Add extension" when prompted

## 🎯 Usage

### Popup Interface
- **Click extension icon** - Opens compact popup with mini clock
- **Theme button (🎨)** - Expands popup to show theme selector
- **Detached button (📱)** - Opens floating window
- **Fullsize button (🖥️)** - Opens the clock in a full browser tab (detached page)
- **Toolbar toggle** - Enable/disable time in extension badge

### Keyboard Shortcuts
- Popup theme options: `Tab` to focus, `Enter`/`Space` to select
- Detached window: `Space` cycles themes, `Escape` closes the window
- (Arrow keys / number keys are web-app shortcuts — see `web-app/README.md`)

### Detached Window
- **Floating clock** - A separate window that can be covered by other windows
- **Auto-positioning** - Opens in top-right corner
- **Theme sync** - Matches your selected theme
- **Compact size** - 380x280px, perfect for corner placement

## 🎨 Theme System

All 18 themes from the web application:
- Classic Black, Dark Blue, Purple, Green, Red, Orange, Pink
- Midnight, Aqua, Sunset, Forest, Ocean, Neon, Retro
- Cyber, Minimal, Vintage, Aurora

Themes sync across:
- Popup interface
- Detached window
- Toolbar badge color
- Full-size extension tab (the separate web app has its own preferences)

## 📱 Interface States

### Compact Mode (Default)
- **Height**: 320px
- **Content**: Mini clock + controls + badge toggle
- **Perfect for**: Quick time check and basic controls

### Expanded Mode (Theme Selection)
- **Height**: 420px (smooth transition)
- **Content**: All compact mode + theme grid
- **Perfect for**: Choosing and previewing themes

### Detailed Installation & Troubleshooting:
See **[INSTALLATION.md](INSTALLATION.md)** for complete step-by-step instructions and troubleshooting guide if the time badge doesn't appear.

## How to Use

### Popup Clock
- Click the clock icon in your browser toolbar
- See current time and date in a compact view
- Access theme selector by clicking the 🎨 button

### Detached Floating Window
- Click the 📱 button in the popup
- A separate window opens that can float anywhere on your screen
- Drag the window to position it wherever you want
- Use the 🎨 button to cycle through themes
- Click ✕ to close the window

### Full-size tab
- Click the 🖥️ button in the popup
- Opens the clock in a full browser tab (the detached page at large size)

### Keyboard Shortcuts (in detached window)
- **Spacebar**: Cycle through themes
- **Escape**: Close the detached window

## File Structure

```
browser-extension/
├── manifest.json          # Extension configuration
├── popup.html             # Mini clock popup
├── detached.html          # Floating window
├── background.js          # Extension background script
├── css/
│   ├── themes.css        # Shared theme variables (popup + detached)
│   ├── popup.css         # Popup styles
│   └── detached.css      # Detached window styles
├── js/
│   ├── themes.js         # Generated from shared/themes.js (do not edit)
│   ├── popup.js          # Popup functionality
│   └── detached.js       # Detached window functionality
└── icons/
    ├── icon-16.png       # Toolbar icon (16x16)
    ├── icon-32.png       # Toolbar icon (32x32)
    ├── icon-48.png       # Extension page icon (48x48)
    └── icon-128.png      # Chrome Web Store icon (128x128)
```

## Permissions

The extension requires minimal permissions:
- **storage**: To save your theme preferences
- **alarms**: To refresh the toolbar badge every minute (MV3 workers sleep when idle)
- **tabs**: To open the full-size clock tab
- **system.display**: To position the detached window on the primary display

## Themes Available

All 18 themes (canonical list in `shared/themes.js`): Classic Black, Dark Blue, Purple, Green, Red, Orange, Pink, Midnight, Aqua, Sunset, Forest, Ocean, Neon, Retro, Cyber, Minimal, Vintage, Aurora. Each theme also tints the toolbar badge.

## Development

To modify the extension:

1. Edit the relevant files in the `browser-extension` folder (themes: edit `shared/themes.js`, then run `node scripts/sync-themes.js`)
2. Go to `chrome://extensions/`
3. Click the refresh icon on the "Apple Standby Clock" extension
4. Test your changes

## Troubleshooting

**Extension doesn't load:**
- Make sure Developer mode is enabled
- Check that all files are in the correct locations
- Look for errors in the browser console

**Detached window doesn't open:**
- Check if popup blockers are disabled
- Ensure the extension has proper permissions

**Icons not showing:**
- Icons ship in `icons/` (`icon-16/32/48/128.png`) and are wired in `manifest.json` — reload the extension after changing them

## Icon Requirements

Icons are included (`icons/icon-16.png`, `icon-32.png`, `icon-48.png`, `icon-128.png`) and referenced by `manifest.json`. Replace them with branded artwork before Web Store submission; regenerate with `tools/icon-generator.html` if needed.

## License

This extension is part of the Apple Standby Clock project.

## Standby on every new tab

This extension replaces Chrome's New Tab page with a minimal, full-screen
StandBy-inspired clock. Use the **Color** selector, **Stack/Wide** and **12H/24H** buttons at
the bottom to personalize it. Your theme is shared with the extension popup;
the time format and layout are saved across new tabs. The clock uses your device's local
time and time zone, and works offline. The separate web app does not sync
preferences with the extension.

### Download and install the unpacked extension

1. Download the extension ZIP from a project release, or build it locally from
   the repository root with `./scripts/package-extension.sh`. The result is
   `dist/standby-clock-extension.zip`.
2. **Extract the ZIP** to a folder and keep that folder on your computer.
3. Open `chrome://extensions`, turn on **Developer mode**, and choose
   **Load unpacked**. Select the extracted folder containing `manifest.json`.
4. Open a new tab. If Chrome asks whether to keep the new tab page, confirm.

Chrome does not install this unsigned ZIP by dragging it into the browser. It
is not a Chrome Web Store installation. Chrome allows only one extension to
control New Tab at a time; disable a conflicting extension if necessary. To
restore Chrome's standard New Tab page, disable or remove this extension in
`chrome://extensions`.

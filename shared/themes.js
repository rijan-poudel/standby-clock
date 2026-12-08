/**
 * Standby Clock — canonical theme definitions (single source of truth).
 *
 * This file is the ONLY place theme ids, display names and badge colors
 * are defined. Generated copies live at:
 *   - web-app/js/themes.js
 *   - browser-extension/js/themes.js
 * Run `node scripts/sync-themes.js` after editing this file to refresh
 * the copies. Do not edit the copies directly.
 *
 * Loadable as:
 *   - browser:  <script src="js/themes.js"></script>  -> window.StandbyThemes
 *   - MV3 SW:   importScripts('js/themes.js')         -> globalThis.StandbyThemes
 *   - Node:     require('./themes.js')                -> module.exports
 */
(function (global) {
    var THEMES = [
        'default', 'dark-blue', 'purple', 'green', 'red', 'orange', 'pink',
        'midnight', 'aqua', 'sunset', 'forest', 'ocean', 'neon', 'retro',
        'cyber', 'minimal', 'vintage', 'aurora'
    ];

    var THEME_DISPLAY_NAMES = {
        'default': 'Classic Black',
        'dark-blue': 'Dark Blue',
        'purple': 'Purple',
        'green': 'Green',
        'red': 'Red',
        'orange': 'Orange',
        'pink': 'Pink',
        'midnight': 'Midnight',
        'aqua': 'Aqua',
        'sunset': 'Sunset',
        'forest': 'Forest',
        'ocean': 'Ocean',
        'neon': 'Neon',
        'retro': 'Retro',
        'cyber': 'Cyber',
        'minimal': 'Minimal',
        'vintage': 'Vintage',
        'aurora': 'Aurora'
    };

    var BADGE_COLORS = {
        'default': '#dc2626',
        'dark-blue': '#1d4ed8',
        'purple': '#7c3aed',
        'green': '#16a34a',
        'red': '#dc2626',
        'orange': '#ea580c',
        'pink': '#e11d48',
        'midnight': '#1e3a5f',
        'aqua': '#0891b2',
        'sunset': '#c2410c',
        'forest': '#15803d',
        'ocean': '#0369a1',
        'neon': '#16a34a',
        'retro': '#a21caf',
        'cyber': '#0d9488',
        'minimal': '#525252',
        'vintage': '#a16207',
        'aurora': '#6d28d9'
    };

    function isValidTheme(themeName) {
        return THEMES.indexOf(themeName) !== -1;
    }

    function formatTime(date) {
        var hours = date.getHours();
        var minutes = date.getMinutes();
        var ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12;
        return {
            hours: String(hours).padStart(2, '0'),
            minutes: String(minutes).padStart(2, '0'),
            ampm: ampm
        };
    }

    function formatBadgeTime(date) {
        var hours = date.getHours() % 12 || 12;
        var minutes = date.getMinutes();
        if (minutes === 0) return String(hours);
        return hours + ':' + String(minutes).padStart(2, '0');
    }

    function nextThemeIndex(currentIndex, direction, length) {
        var next = currentIndex + direction;
        if (next >= length) next = 0;
        if (next < 0) next = length - 1;
        return next;
    }

    var api = {
        THEMES: THEMES,
        THEME_DISPLAY_NAMES: THEME_DISPLAY_NAMES,
        BADGE_COLORS: BADGE_COLORS,
        isValidTheme: isValidTheme,
        formatTime: formatTime,
        formatBadgeTime: formatBadgeTime,
        nextThemeIndex: nextThemeIndex
    };

    global.StandbyThemes = api;
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }
})(typeof globalThis !== 'undefined' ? globalThis : this);

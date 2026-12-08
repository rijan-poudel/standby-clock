/**
 * Apple Standby Clock Application
 * Professional JavaScript Module
 *
 * Features:
 * - Real-time clock display with 12-hour format (incl. AM/PM)
 * - Multiple color themes with smooth transitions
 * - Local storage for theme persistence
 * - Keyboard shortcuts and accessibility
 * - Responsive design support
 */

// Theme definitions come from the canonical shared/themes.js
// (loaded via <script> before this file, or require()d in Node tests).
// Run `node scripts/sync-themes.js` after editing shared/themes.js.
const SHARED_THEMES = (() => {
    if (typeof window !== 'undefined' && window.StandbyThemes) return window.StandbyThemes;
    if (typeof globalThis !== 'undefined' && globalThis.StandbyThemes) return globalThis.StandbyThemes;
    if (typeof require !== 'undefined') {
        try { return require('./themes.js'); } catch (e) { /* fall through */ }
    }
    throw new Error('StandbyThemes not loaded — include js/themes.js before js/app.js');
})();

const THEMES = SHARED_THEMES.THEMES;
const THEME_DISPLAY_NAMES = SHARED_THEMES.THEME_DISPLAY_NAMES;
const isValidTheme = SHARED_THEMES.isValidTheme;
const formatTime = SHARED_THEMES.formatTime;
const nextThemeIndex = SHARED_THEMES.nextThemeIndex;

const STORAGE_KEY = 'theme';
const LEGACY_STORAGE_KEY = 'appleStandbyClockTheme';

// Web fonts are loaded lazily per theme (see loadThemeFont) instead of
// one render-blocking stylesheet with every family. Each entry is the
// Google Fonts family spec for that theme; 'default'/'minimal' use
// system fonts and need no download.
const THEME_FONTS = {
    'midnight': 'JetBrains+Mono:wght@400;700',
    'aqua': 'Space+Mono:wght@400;700',
    'sunset': 'Poppins:wght@400;600',
    'forest': 'Inter:wght@400;500',
    'ocean': 'Roboto+Mono:wght@400;500',
    'neon': 'Orbitron:wght@400;700',
    'retro': 'Press+Start+2P',
    'cyber': 'Rajdhani:wght@400;600',
    'vintage': 'Courier+Prime:wght@400;700',
    'aurora': 'Nunito:wght@400;600'
};
const _loadedFonts = new Set();
function loadThemeFont(themeName) {
    const spec = THEME_FONTS[themeName];
    if (!spec || _loadedFonts.has(spec) || typeof document === 'undefined') return;
    _loadedFonts.add(spec);
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?family=${spec}&display=swap`;
    document.head.appendChild(link);
}

class AppleStandbyClock {
    constructor() {
        this.themes = THEMES;
        this.currentThemeIndex = 0;
        this.clockUpdateTimeout = null;
        this._lastAnnouncedMinute = null;

        // Bound handlers so destroy() can actually remove them.
        this._onKeydown = (e) => this.handleKeydown(e);
        this._onScreenWake = (e) => this.handleScreenWake(e);
        this._onVisibilityChange = () => this.handleVisibilityChange();

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.startClock();
        this.loadSavedTheme();
        this.setupAccessibility();
    }

    setupEventListeners() {
        const themeToggle = document.querySelector('.theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleDropdown();
            });
        }

        document.querySelectorAll('.theme-dropdown-item').forEach(item => {
            const theme = item.dataset.theme;
            if (theme) {
                item.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.setTheme(theme);
                    this.hideDropdown();
                });
                item.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        this.setTheme(theme);
                        this.hideDropdown();
                        document.querySelector('.theme-toggle')?.focus();
                    }
                });
            }
        });

        document.querySelectorAll('.theme-dot').forEach(dot => {
            const theme = dot.dataset.theme ||
                Array.from(dot.classList).find(cls =>
                    cls !== 'theme-dot' && cls !== 'active'
                );
            if (theme) {
                dot.addEventListener('click', () => this.setTheme(theme));
            }
        });

        const prevBtn = document.querySelector('.theme-prev');
        const nextBtn = document.querySelector('.theme-next');
        if (prevBtn) prevBtn.addEventListener('click', () => this.navigateTheme(-1));
        if (nextBtn) nextBtn.addEventListener('click', () => this.navigateTheme(1));

        document.addEventListener('click', (e) => {
            const toggle = document.querySelector('.theme-toggle');
            const dropdown = document.getElementById('themeDropdown');
            if (toggle && dropdown &&
                !toggle.contains(e.target) &&
                !dropdown.contains(e.target)) {
                this.hideDropdown();
            }
        });

        document.addEventListener('keydown', this._onKeydown);
        document.addEventListener('click', this._onScreenWake);
        document.addEventListener('visibilitychange', this._onVisibilityChange);
    }

    /**
     * Start the clock, aligned to the next second boundary so the
     * displayed minute never lags behind wall-clock time.
     */
    startClock() {
        this.stopClock();
        this.updateClock();
        this._scheduleTick();
    }

    _scheduleTick() {
        const delay = 1000 - (Date.now() % 1000);
        this.clockUpdateTimeout = setTimeout(() => {
            this.updateClock();
            this._scheduleTick();
        }, delay);
    }

    stopClock() {
        if (this.clockUpdateTimeout) {
            clearTimeout(this.clockUpdateTimeout);
            this.clockUpdateTimeout = null;
        }
    }

    updateClock() {
        const now = new Date();
        const timeString = this.formatTime(now);
        const dateString = this.formatDate(now);
        this.updateTimeDisplay(timeString);
        this.updateDateDisplay(dateString);
        this._announceTime(timeString);
    }

    // Announce to screen readers at most once per minute, not every second.
    _announceTime(timeObj) {
        const key = `${timeObj.hours}:${timeObj.minutes} ${timeObj.ampm}`;
        if (key === this._lastAnnouncedMinute) return;
        this._lastAnnouncedMinute = key;
        const sr = document.getElementById('srTime');
        if (sr) sr.textContent = `Current time ${timeObj.hours}:${timeObj.minutes} ${timeObj.ampm}`;
        const clock = document.getElementById('clock');
        if (clock) clock.setAttribute('aria-label', `Current time ${key}`);
    }

    formatTime(date) {
        return formatTime(date);
    }

    formatDate(date) {
        const options = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        };
        return date.toLocaleDateString(undefined, options); // user's locale
    }

    updateTimeDisplay(timeObj) {
        const timeParts = document.querySelectorAll('.time-part');
        if (timeParts.length >= 2) {
            timeParts[0].textContent = timeObj.hours;
            timeParts[1].textContent = timeObj.minutes;
        }
        const ampmEl = document.querySelector('.ampm, #ampm');
        if (ampmEl) ampmEl.textContent = timeObj.ampm;
    }

    updateDateDisplay(dateString) {
        const dateElement = document.querySelector('.current-date');
        if (dateElement) dateElement.textContent = dateString;
    }

    setTheme(themeName) {
        if (!isValidTheme(themeName)) {
            console.warn(`Theme "${themeName}" not found`);
            return;
        }

        // Remove only theme classes — never wipe unrelated body classes.
        document.body.classList.remove(
            ...this.themes.map(t => `theme-${t}`)
        );
        if (themeName !== 'default') {
            document.body.classList.add(`theme-${themeName}`);
        }

        loadThemeFont(themeName);
        this.updateThemeIndicator(themeName);
        this.updateDropdownIndicator(themeName);
        this.currentThemeIndex = this.themes.indexOf(themeName);
        this.saveTheme(themeName);
        this.dispatchThemeChangeEvent(themeName);
    }

    toggleDropdown() {
        const dropdown = document.getElementById('themeDropdown');
        const button = document.querySelector('.theme-toggle');
        if (dropdown && button) {
            if (dropdown.classList.contains('show')) this.hideDropdown();
            else this.showDropdown();
        }
    }

    showDropdown() {
        const dropdown = document.getElementById('themeDropdown');
        const button = document.querySelector('.theme-toggle');
        if (dropdown && button) {
            dropdown.classList.add('show');
            button.classList.add('active');
            button.setAttribute('aria-expanded', 'true');
            this.updateDropdownIndicator(this.getCurrentTheme());
        }
    }

    hideDropdown() {
        const dropdown = document.getElementById('themeDropdown');
        const button = document.querySelector('.theme-toggle');
        if (dropdown && button) {
            dropdown.classList.remove('show');
            button.classList.remove('active');
            button.setAttribute('aria-expanded', 'false');
        }
    }

    updateDropdownIndicator(activeTheme) {
        document.querySelectorAll('.theme-dropdown-item').forEach(item => {
            item.classList.toggle('active', item.dataset.theme === activeTheme);
        });
    }

    cycleTheme() {
        this.currentThemeIndex =
            (this.currentThemeIndex + 1) % this.themes.length;
        this.setTheme(this.themes[this.currentThemeIndex]);
    }

    updateThemeIndicator(activeTheme) {
        document.querySelectorAll('.theme-dot').forEach(dot => {
            dot.classList.toggle('active', dot.dataset.theme === activeTheme);
        });

        const currentThemeDot = document.getElementById('currentThemeDot');
        const currentThemeName = document.getElementById('currentThemeName');
        if (currentThemeDot) {
            currentThemeDot.classList.remove(...this.themes);
            currentThemeDot.classList.add(activeTheme);
        }
        if (currentThemeName) {
            currentThemeName.textContent = this.getThemeDisplayName(activeTheme);
        }
    }

    saveTheme(themeName) {
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
            chrome.storage.sync.set({ theme: themeName });
            return;
        }
        try {
            localStorage.setItem(STORAGE_KEY, themeName);
        } catch (error) {
            console.warn('Failed to save theme to localStorage:', error);
        }
    }

    loadSavedTheme() {
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
            chrome.storage.sync.get(['theme'], (result) => {
                this.setTheme(isValidTheme(result.theme) ? result.theme : 'default');
            });
            return;
        }
        let theme = 'default';
        try {
            theme = localStorage.getItem(STORAGE_KEY) ||
                localStorage.getItem(LEGACY_STORAGE_KEY) || 'default';
        } catch (error) {
            console.warn('Failed to load theme from localStorage:', error);
        }
        this.setTheme(isValidTheme(theme) ? theme : 'default');
    }

    handleKeydown(event) {
        // Don't hijack keys when the user is interacting with a control:
        // Space/Enter on a focused button must activate that button.
        const target = event.target;
        const interactive = target && target.closest &&
            target.closest('button, input, textarea, select, [contenteditable], .theme-dot, .theme-dropdown-item');
        if (interactive && event.code !== 'Escape') return;
        if (event.ctrlKey || event.metaKey || event.altKey) {
            if (event.code === 'KeyT' && (event.ctrlKey || event.metaKey)) {
                event.preventDefault();
                this.toggleDropdown();
            }
            return;
        }

        switch (event.code) {
            case 'Space':
                event.preventDefault();
                this.cycleTheme();
                this.hideDropdown();
                break;
            case 'Escape':
                this.setTheme('default');
                this.hideDropdown();
                break;
            case 'ArrowLeft':
                event.preventDefault();
                this.navigateTheme(-1);
                this.hideDropdown();
                break;
            case 'ArrowRight':
                event.preventDefault();
                this.navigateTheme(1);
                this.hideDropdown();
                break;
            default:
                if (event.code.startsWith('Digit')) {
                    const digit = parseInt(event.code.replace('Digit', ''), 10);
                    const themeIndex = digit === 0 ? 9 : digit - 1;
                    if (themeIndex >= 0 && themeIndex < this.themes.length) {
                        event.preventDefault();
                        this.setTheme(this.themes[themeIndex]);
                        this.hideDropdown();
                    }
                }
                break;
        }
    }

    handleScreenWake(event) {
        if (event.target.closest('.theme-toggle') ||
            event.target.closest('.theme-indicator') ||
            event.target.closest('.theme-dropdown')) {
            return;
        }
        document.body.style.animation = 'none';
        setTimeout(() => {
            document.body.style.animation = '';
        }, 100);
    }

    handleVisibilityChange() {
        if (document.hidden) this.stopClock();
        else this.startClock();
    }

    setupAccessibility() {
        const clock = document.getElementById('clock');
        if (clock) {
            clock.setAttribute('role', 'timer');
            // Ticking digits must NOT be a live region (announces every
            // second). #srTime is the polite live region, updated per minute.
            clock.setAttribute('aria-live', 'off');
        }
        const themeToggle = document.querySelector('.theme-toggle');
        if (themeToggle) {
            themeToggle.setAttribute('aria-label', 'Cycle through color themes');
        }
        document.querySelectorAll('.theme-dot').forEach(dot => {
            const theme = dot.dataset.theme ||
                Array.from(dot.classList).find(cls =>
                    cls !== 'theme-dot' && cls !== 'active'
                );
            if (theme) {
                const themeName = this.getThemeDisplayName(theme);
                dot.setAttribute('aria-label', `Switch to ${themeName} theme`);
                dot.setAttribute('role', 'button');
                dot.setAttribute('tabindex', '0');
                dot.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        this.setTheme(theme);
                    }
                });
            }
        });
    }

    navigateTheme(direction) {
        this.currentThemeIndex = nextThemeIndex(
            this.currentThemeIndex, direction, this.themes.length
        );
        this.setTheme(this.themes[this.currentThemeIndex]);
    }

    getThemeDisplayName(themeName) {
        return THEME_DISPLAY_NAMES[themeName] || themeName;
    }

    dispatchThemeChangeEvent(themeName) {
        document.dispatchEvent(new CustomEvent('themechange', {
            detail: {
                theme: themeName,
                displayName: this.getThemeDisplayName(themeName)
            }
        }));
    }

    getCurrentTheme() {
        return this.themes[this.currentThemeIndex];
    }

    destroy() {
        this.stopClock();
        document.removeEventListener('keydown', this._onKeydown);
        document.removeEventListener('click', this._onScreenWake);
        document.removeEventListener('visibilitychange', this._onVisibilityChange);
    }
}

// Initialize when DOM is loaded (browser only; guarded for Node tests).
if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
        window.appleStandbyClock = new AppleStandbyClock();
        window.setTheme = (themeName) => window.appleStandbyClock.setTheme(themeName);
        window.cycleTheme = () => window.appleStandbyClock.cycleTheme();
    });

    // Service Worker registration for PWA capabilities.
    // Only over http(s) — file:// and extension pages can't register one.
    if ('serviceWorker' in navigator &&
        (location.protocol === 'http:' || location.protocol === 'https:')) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('./sw.js')
                .then(registration => {
                    console.log('SW registered: ', registration);
                })
                .catch(registrationError => {
                    console.log('SW registration failed: ', registrationError);
                });
        });
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        AppleStandbyClock,
        THEMES,
        THEME_DISPLAY_NAMES,
        STORAGE_KEY,
        isValidTheme,
        formatTime,
        nextThemeIndex,
        THEME_FONTS,
        loadThemeFont
    };
}

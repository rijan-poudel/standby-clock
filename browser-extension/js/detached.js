// Apple Standby Clock Extension - Detached Window Script
// Theme list comes from js/themes.js (canonical: shared/themes.js).
const DETACHED_THEMES = window.StandbyThemes.THEMES;

class DetachedClock {
    constructor() {
        this.themes = DETACHED_THEMES;
        this.currentTheme = 'default';
        this.currentThemeIndex = 0;
        this.clockTimeout = null;
        this.init();
    }

    init() {
        this.loadThemeFromURL();
        this.setupEventListeners();
        this.startClock();
    }

    setupEventListeners() {
        document.getElementById('themeCycle').addEventListener('click', () => {
            this.cycleTheme();
        });
        document.getElementById('closeBtn').addEventListener('click', () => {
            this.closeWindow();
        });
        document.addEventListener('keydown', (e) => {
            // Don't hijack Space when a button is focused.
            if (e.target && e.target.closest && e.target.closest('button') && e.key === ' ') return;
            if (e.key === ' ') {
                e.preventDefault();
                this.cycleTheme();
            } else if (e.key === 'Escape') {
                this.closeWindow();
            }
        });
        window.addEventListener('beforeunload', () => this.stopClock());
    }

    startClock() {
        this.stopClock();
        this.updateClock();
        const tick = () => {
            this.updateClock();
            this.clockTimeout = setTimeout(tick, 1000 - (Date.now() % 1000));
        };
        this.clockTimeout = setTimeout(tick, 1000 - (Date.now() % 1000));
    }

    stopClock() {
        if (this.clockTimeout) {
            clearTimeout(this.clockTimeout);
            this.clockTimeout = null;
        }
    }

    updateClock() {
        const now = new Date();
        const hours = now.getHours() % 12 || 12;
        const minutes = now.getMinutes();
        const ampm = now.getHours() >= 12 ? 'PM' : 'AM';

        document.getElementById('hours').textContent = hours.toString().padStart(2, '0');
        document.getElementById('minutes').textContent = minutes.toString().padStart(2, '0');
        const ampmEl = document.getElementById('ampm');
        if (ampmEl) ampmEl.textContent = ampm;

        const options = { weekday: 'short', month: 'short', day: 'numeric' };
        document.getElementById('dateDisplay').textContent =
            now.toLocaleDateString(undefined, options);
    }

    loadThemeFromURL() {
        const theme = new URLSearchParams(window.location.search).get('theme');
        this.setTheme(this.themes.includes(theme) ? theme : 'default');
    }

    setTheme(theme) {
        if (!this.themes.includes(theme)) theme = 'default';
        this.currentTheme = theme;
        this.currentThemeIndex = this.themes.indexOf(theme);
        document.body.classList.remove(...this.themes.map(t => `theme-${t}`));
        if (theme !== 'default') document.body.classList.add(`theme-${theme}`);
        chrome.runtime.sendMessage({ action: 'saveTheme', theme: theme });
    }

    cycleTheme() {
        this.currentThemeIndex = (this.currentThemeIndex + 1) % this.themes.length;
        this.setTheme(this.themes[this.currentThemeIndex]);
    }

    closeWindow() {
        chrome.runtime.sendMessage({ action: 'closeDetachedWindow' });
        window.close();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new DetachedClock();
});

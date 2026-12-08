// Apple Standby Clock Extension - Popup Script
// Theme list comes from js/themes.js (canonical: shared/themes.js).
const POPUP_THEMES = window.StandbyThemes.THEMES;

class ClockPopup {
    constructor() {
        this.themes = POPUP_THEMES;
        this.currentTheme = 'default';
        this.clockTimeout = null;
        this.init();
    }

    init() {
        this.startClock();
        this.setupEventListeners();
        this.loadTheme();
        this.loadBadgeToggleState();
    }

    setupEventListeners() {
        document.getElementById('themeBtn').addEventListener('click', () => {
            this.toggleThemeSelector();
        });
        document.getElementById('detachBtn').addEventListener('click', () => {
            this.openDetachedWindow();
        });
        document.getElementById('fullsizeBtn').addEventListener('click', () => {
            this.openFullsizeWindow();
        });
        document.getElementById('badgeToggle').addEventListener('change', (e) => {
            this.toggleBadgeDisplay(e.target.checked);
        });
        document.querySelectorAll('.theme-option').forEach(option => {
            option.addEventListener('click', () => {
                this.setTheme(option.dataset.theme);
                this.hideThemeSelector();
            });
            option.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.setTheme(option.dataset.theme);
                    this.hideThemeSelector();
                    document.getElementById('themeBtn').focus();
                }
            });
        });
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.theme-selector') && !e.target.closest('.theme-btn')) {
                this.hideThemeSelector();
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

        const options = { weekday: 'long', month: 'long', day: 'numeric' };
        document.getElementById('dateDisplay').textContent =
            now.toLocaleDateString(undefined, options);
    }

    loadTheme() {
        chrome.storage.sync.get(['theme'], (result) => {
            this.setTheme(this.themes.includes(result.theme) ? result.theme : 'default');
        });
    }

    setTheme(theme) {
        if (!this.themes.includes(theme)) theme = 'default';
        this.currentTheme = theme;
        // Toggle only theme classes — don't wipe e.g. theme-selector-expanded.
        document.body.classList.remove(...this.themes.map(t => `theme-${t}`));
        if (theme !== 'default') document.body.classList.add(`theme-${theme}`);

        document.querySelectorAll('.theme-option').forEach(opt => {
            opt.classList.toggle('active', opt.dataset.theme === theme);
        });
        chrome.runtime.sendMessage({ action: 'saveTheme', theme: theme });
    }

    toggleThemeSelector() {
        const selector = document.getElementById('themeSelector');
        const isShowing = selector.classList.toggle('show');
        document.body.classList.toggle('theme-selector-expanded', isShowing);
        document.getElementById('themeBtn').setAttribute('aria-expanded', String(isShowing));
    }

    hideThemeSelector() {
        document.getElementById('themeSelector').classList.remove('show');
        document.body.classList.remove('theme-selector-expanded');
        document.getElementById('themeBtn').setAttribute('aria-expanded', 'false');
    }

    openDetachedWindow() {
        chrome.runtime.sendMessage({
            action: 'openDetachedWindow',
            theme: this.currentTheme
        }, () => {
            if (chrome.runtime.lastError) return;
            window.close();
        });
    }

    openFullsizeWindow() {
        chrome.runtime.sendMessage({ action: 'openFullsizeWindow' });
        window.close();
    }

    toggleBadgeDisplay(enabled) {
        // Background persists showTimeInBadge — don't write it twice here.
        chrome.runtime.sendMessage({ action: 'toggleBadge', enabled: enabled });
    }

    loadBadgeToggleState() {
        chrome.storage.sync.get(['showTimeInBadge'], (result) => {
            document.getElementById('badgeToggle').checked =
                result.showTimeInBadge !== false;
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new ClockPopup();
});

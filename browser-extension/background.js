// Apple Standby Clock Extension - Background Script (MV3 service worker)
//
// MV3 service workers are terminated when idle, so setInterval cannot
// drive the badge. Use chrome.alarms (wakes the worker) + storage
// change listeners instead. Badge granularity is therefore 1 minute,
// which is all a toolbar badge can usefully show.

// Canonical theme definitions: shared/themes.js (synced copy in js/themes.js).
// Run `node scripts/sync-themes.js` after editing shared/themes.js.
if (typeof importScripts !== 'undefined') {
    try { importScripts('js/themes.js'); } catch (e) { /* Node tests use require() below */ }
}
const SHARED_THEMES = (() => {
    if (typeof globalThis !== 'undefined' && globalThis.StandbyThemes) return globalThis.StandbyThemes;
    if (typeof require !== 'undefined') {
        try { return require('./js/themes.js'); } catch (e) { /* fall through */ }
    }
    throw new Error('StandbyThemes not loaded — include js/themes.js');
})();

const THEMES = SHARED_THEMES.THEMES;
const BADGE_COLORS = SHARED_THEMES.BADGE_COLORS;
const isValidTheme = SHARED_THEMES.isValidTheme;
const formatBadgeTime = SHARED_THEMES.formatBadgeTime;

const BADGE_ALARM = 'badge-tick';

// In-memory cache of prefs — avoids storage.sync.get on every tick.
let prefs = { theme: 'default', showTimeInBadge: true };

function loadPrefs(callback) {
    chrome.storage.sync.get(['theme', 'showTimeInBadge'], (result) => {
        prefs = {
            theme: isValidTheme(result.theme) ? result.theme : 'default',
            showTimeInBadge: result.showTimeInBadge !== false
        };
        if (callback) callback(prefs);
    });
}

function updateTimeBadge() {
    if (!prefs.showTimeInBadge) {
        chrome.action.setBadgeText({ text: '' });
        return;
    }
    chrome.action.setBadgeText({ text: formatBadgeTime(new Date()) });
    chrome.action.setBadgeBackgroundColor({
        color: BADGE_COLORS[prefs.theme] || BADGE_COLORS.default
    });
    chrome.action.setBadgeTextColor({ color: '#ffffff' });
}

function startTimeDisplay() {
    updateTimeBadge();
    // chrome.alarms minimum period is 1 minute (30s in unpacked dev).
    chrome.alarms.create(BADGE_ALARM, { periodInMinutes: 1 });
}

function stopTimeDisplay() {
    chrome.alarms.clear(BADGE_ALARM);
    chrome.action.setBadgeText({ text: '' });
}

function checkAndStartTimeDisplay() {
    loadPrefs(() => {
        if (prefs.showTimeInBadge) startTimeDisplay();
        else stopTimeDisplay();
    });
}

if (typeof chrome !== 'undefined') {
    chrome.runtime.onInstalled.addListener((details) => {
        // Only seed defaults on first install — never clobber prefs on update.
        if (details.reason !== 'install') {
            checkAndStartTimeDisplay();
            return;
        }
        chrome.storage.sync.get(['theme', 'showTimeInBadge'], (result) => {
            const defaults = {};
            if (!isValidTheme(result.theme)) defaults.theme = 'default';
            if (result.showTimeInBadge === undefined) defaults.showTimeInBadge = true;
            if (Object.keys(defaults).length) {
                chrome.storage.sync.set(defaults, checkAndStartTimeDisplay);
            } else {
                checkAndStartTimeDisplay();
            }
        });
    });

    chrome.runtime.onStartup.addListener(checkAndStartTimeDisplay);

    // Keep the badge fresh even when the worker was asleep.
    chrome.alarms.onAlarm.addListener((alarm) => {
        if (alarm.name === BADGE_ALARM) updateTimeBadge();
    });

    // React to theme/badge changes made by popup or detached window.
    chrome.storage.onChanged.addListener((changes, area) => {
        if (area !== 'sync') return;
        if (changes.theme) {
            prefs.theme = isValidTheme(changes.theme.newValue)
                ? changes.theme.newValue : 'default';
            updateTimeBadge();
        }
        if (changes.showTimeInBadge) {
            prefs.showTimeInBadge = changes.showTimeInBadge.newValue !== false;
            if (prefs.showTimeInBadge) startTimeDisplay();
            else stopTimeDisplay();
        }
    });

    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        if (!request || typeof request.action !== 'string') {
            sendResponse({ success: false, message: 'Unknown action' });
            return false;
        }
        switch (request.action) {
            case 'openDetachedWindow': {
                const theme = isValidTheme(request.theme) ? request.theme : prefs.theme;
                openDetachedWindow(theme);
                sendResponse({ success: true, message: 'Detached window opened' });
                break;
            }
            case 'openFullsizeWindow':
                openFullsizeWindow();
                sendResponse({ success: true, message: 'Fullsize window opened' });
                break;
            case 'closeDetachedWindow':
                closeDetachedWindow();
                sendResponse({ success: true, message: 'Detached window closed' });
                break;
            case 'saveTheme': {
                if (!isValidTheme(request.theme)) {
                    sendResponse({ success: false, message: 'Invalid theme' });
                    break;
                }
                prefs.theme = request.theme;
                chrome.storage.sync.set({ theme: request.theme });
                updateTimeBadge();
                sendResponse({ success: true, message: 'Theme saved' });
                break;
            }
            case 'toggleBadge': {
                const enabled = request.enabled === true;
                prefs.showTimeInBadge = enabled;
                chrome.storage.sync.set({ showTimeInBadge: enabled }, () => {
                    if (enabled) startTimeDisplay();
                    else stopTimeDisplay();
                    sendResponse({ success: true, message: 'Badge toggled' });
                });
                return true; // async response
            }
            case 'getTheme':
                sendResponse({ theme: prefs.theme });
                break;
            default:
                sendResponse({ success: false, message: 'Unknown action' });
        }
        return false;
    });

    function openDetachedWindow(theme = 'default') {
        if (!isValidTheme(theme)) theme = 'default';
        chrome.storage.sync.get(['detachedWindowId'], (result) => {
            const existing = result.detachedWindowId;
            if (existing) {
                chrome.windows.remove(existing, () => {
                    void chrome.runtime.lastError; // already closed — ignore
                    createDetachedWindow(theme);
                });
            } else {
                createDetachedWindow(theme);
            }
        });
    }

    function createDetachedWindow(theme) {
        const windowWidth = 380;
        const windowHeight = 280;
        const create = (left, top) => {
            const opts = {
                url: `detached.html?theme=${encodeURIComponent(theme)}`,
                type: 'popup',
                width: windowWidth,
                height: windowHeight,
                focused: true,
                state: 'normal'
            };
            if (typeof left === 'number') { opts.left = left; opts.top = top; }
            chrome.windows.create(opts, (win) => {
                if (chrome.runtime.lastError || !win) return;
                chrome.storage.sync.set({ detachedWindowId: win.id });
            });
        };

        if (!chrome.system || !chrome.system.display) {
            create(undefined, undefined);
            return;
        }
        chrome.system.display.getInfo((displays) => {
            if (chrome.runtime.lastError || !displays || !displays.length) {
                create(undefined, undefined);
                return;
            }
            const primary = displays.find(d => d.isPrimary) || displays[0];
            const bounds = primary.bounds || { left: 0, width: 1920 };
            const left = bounds.left + bounds.width - windowWidth - 50;
            create(left, 50);
        });
    }

    // There is no index.html in the extension package — open the detached
    // clock in a normal tab instead of a missing page.
    function openFullsizeWindow() {
        chrome.tabs.create({
            url: chrome.runtime.getURL('detached.html'),
            active: true
        });
    }

    function closeDetachedWindow() {
        chrome.storage.sync.get(['detachedWindowId'], (result) => {
            if (result.detachedWindowId) {
                chrome.windows.remove(result.detachedWindowId, () => {
                    void chrome.runtime.lastError;
                    chrome.storage.sync.set({ detachedWindowId: null });
                });
            }
        });
    }

    chrome.windows.onRemoved.addListener((windowId) => {
        chrome.storage.sync.get(['detachedWindowId'], (result) => {
            if (result.detachedWindowId === windowId) {
                chrome.storage.sync.set({ detachedWindowId: null });
            }
        });
    });
}

// Export pure helpers for Node tests (no-op in the extension).
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { THEMES, BADGE_COLORS, isValidTheme, formatBadgeTime };
}

/* New tab clock. Chrome storage sync shares the theme with the extension popup. */
(() => {
    const { THEMES, THEME_DISPLAY_NAMES, isValidTheme } = window.StandbyThemes;
    const $ = id => document.getElementById(id);
    const storage = typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync;
    let theme = 'default';
    let hour24 = false;
    let stacked = false;
    let timer;

    for (const id of THEMES) {
        const option = document.createElement('option');
        option.value = id;
        option.textContent = THEME_DISPLAY_NAMES[id];
        $('themeSelect').appendChild(option);
    }

    function applyTheme(value) {
        theme = isValidTheme(value) ? value : 'default';
        document.body.classList.remove(...THEMES.map(id => `theme-${id}`));
        if (theme !== 'default') document.body.classList.add(`theme-${theme}`);
        $('themeSelect').value = theme;
    }

    function applyLayout(value) {
        stacked = value === 'stacked';
        document.body.classList.toggle('layout-stacked', stacked);
        $('layoutButton').textContent = stacked ? 'WIDE' : 'STACK';
        $('layoutButton').setAttribute('aria-pressed', String(stacked));
        $('layoutButton').setAttribute('aria-label', `Switch to ${stacked ? 'wide' : 'stacked'} clock`);
    }

    function applyFormat(value) {
        hour24 = value === true;
        $('formatButton').textContent = hour24 ? '24H' : '12H';
        $('formatButton').setAttribute('aria-pressed', String(hour24));
        $('formatButton').setAttribute('aria-label', `Switch to ${hour24 ? '12' : '24'}-hour time`);
        render();
    }

    function render() {
        const now = new Date();
        $('seconds').textContent = String(now.getSeconds()).padStart(2, '0');
        $('secondsProgress').value = now.getSeconds();
        const hours = hour24 ? now.getHours() : now.getHours() % 12 || 12;
        $('hours').textContent = String(hours).padStart(2, '0');
        $('minutes').textContent = String(now.getMinutes()).padStart(2, '0');
        $('period').textContent = hour24 ? '' : (now.getHours() < 12 ? 'AM' : 'PM');
        $('date').textContent = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(now);
        $('accessibleTime').textContent = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit', hour12: !hour24 }).format(now);
    }

    function tick() {
        clearTimeout(timer);
        render();
        timer = setTimeout(tick, 1000 - Date.now() % 1000);
    }

    function save(values) {
        if (storage) storage.set(values);
        else {
            try { for (const [key, value] of Object.entries(values)) localStorage.setItem(`standby-${key}`, JSON.stringify(value)); } catch (_) { /* storage may be unavailable */ }
        }
    }

    $('themeSelect').addEventListener('change', event => {
        applyTheme(event.target.value);
        save({ theme });
    });
    $('layoutButton').addEventListener('click', () => {
        applyLayout(stacked ? 'wide' : 'stacked');
        save({ newTabLayout: stacked ? 'stacked' : 'wide' });
    });
    $('formatButton').addEventListener('click', () => {
        applyFormat(!hour24);
        save({ newTabHour24: hour24 });
    });
    if (storage) {
        storage.get(['theme', 'newTabHour24', 'newTabLayout'], values => {
            applyTheme(values.theme);
            applyFormat(values.newTabHour24);
            applyLayout(values.newTabLayout);
        });
        chrome.storage.onChanged.addListener((changes, area) => {
            if (area !== 'sync') return;
            if (changes.theme) applyTheme(changes.theme.newValue);
            if (changes.newTabHour24) applyFormat(changes.newTabHour24.newValue);
            if (changes.newTabLayout) applyLayout(changes.newTabLayout.newValue);
        });
    } else {
        try {
            applyTheme(JSON.parse(localStorage.getItem('standby-theme')));
            applyFormat(JSON.parse(localStorage.getItem('standby-newTabHour24')));
            applyLayout(JSON.parse(localStorage.getItem('standby-newTabLayout')));
        } catch (_) { applyTheme('default'); applyFormat(false); applyLayout('wide'); }
    }
    try { $('timezone').textContent = Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g, ' ').toUpperCase(); } catch (_) { /* retain LOCAL */ }
    document.addEventListener('visibilitychange', () => { if (document.hidden) clearTimeout(timer); else tick(); });
    window.addEventListener('pagehide', () => clearTimeout(timer));
    window.addEventListener('pageshow', tick);
    tick();
})();

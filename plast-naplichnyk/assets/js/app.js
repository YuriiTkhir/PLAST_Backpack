(function () {
  const THEME_KEY = 'plast_theme';
  let dataCache = null;
  let artCounter = 0;

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeGetStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function safeSetStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ігноруємо помилку квоти / приватного режиму браузера
    }
  }

  async function fetchData() {
    if (dataCache) return dataCache;
    const response = await fetch('./data/data.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    dataCache = await response.json();
    return dataCache;
  }

  function formatWeight(grams) {
    const safe = Math.max(0, Number(grams) || 0);
    return `${(safe / 1000).toFixed(2)} кг`;
  }

  function formatPrice(uah) {
    const safe = Math.max(0, Math.round(Number(uah) || 0));
    return `${safe.toLocaleString('uk-UA')} грн`;
  }

  // Багатошарові SVG-ілюстрації для карток таборів (унікальні ID градієнтів!)
  function getCampArtwork(type) {
    const uid = `ca${++artCounter}`;

    if (type === 'winter_trip') {
      return `
        <svg class="camp-art-svg" viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="${uid}sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#142b44"/><stop offset="65%" stop-color="#29527a"/><stop offset="100%" stop-color="#76a5c7"/>
            </linearGradient>
          </defs>
          <rect width="400" height="170" fill="url(#${uid}sky)"/>
          <circle cx="322" cy="38" r="18" fill="#fef3c7" opacity="0.92"/>
          <path d="M0 120 L70 52 L145 110 L228 38 L315 104 L400 58 V170 H0 Z" fill="#1e3c58"/>
          <path d="M70 52 L92 78 L75 74 L62 82 L50 74 Z M228 38 L254 68 L234 62 L218 72 L203 64 Z" fill="#f1f5f9"/>
          <path d="M0 138 Q120 118 240 134 T400 128 V170 H0 Z" fill="#dbeafe" opacity="0.92"/>
          <path d="M312 132 L322 92 L332 132 Z M336 134 L344 102 L352 134 Z" fill="#153243"/>
          <circle class="anim-snow" style="animation-delay:0s" cx="60" cy="10" r="2.6" fill="#fff"/>
          <circle class="anim-snow" style="animation-delay:1.2s" cx="150" cy="0" r="2" fill="#fff"/>
          <circle class="anim-snow" style="animation-delay:2.1s" cx="255" cy="10" r="2.8" fill="#fff"/>
          <circle class="anim-snow" style="animation-delay:0.6s" cx="355" cy="4" r="2.2" fill="#fff"/>
          <rect width="400" height="170" fill="rgba(10,25,40,0.22)"/>
        </svg>`;
    }

    if (type === 'water_rafting') {
      return `
        <svg class="camp-art-svg" viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="${uid}sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0f3c42"/><stop offset="55%" stop-color="#1d7874"/><stop offset="100%" stop-color="#7ec8b5"/>
            </linearGradient>
          </defs>
          <rect width="400" height="170" fill="url(#${uid}sky)"/>
          <circle cx="315" cy="54" r="28" fill="#fde68a" opacity="0.72"/>
          <path d="M0 105 L65 62 L135 82 L210 56 L295 88 L400 66 V130 H0 Z" fill="#165352" opacity="0.88"/>
          <path d="M0 118 H400 V170 H0 Z" fill="#115e59"/>
          <g class="anim-wave">
            <path d="M-20 132 Q20 124 60 132 T140 132 T220 132 T300 132 T380 132 T460 132" stroke="#a7f3d0" stroke-width="2.5" fill="none" opacity="0.65"/>
            <path d="M-20 150 Q25 142 70 150 T160 150 T250 150 T340 150 T430 150" stroke="#fde68a" stroke-width="2" fill="none" opacity="0.45"/>
          </g>
          <path d="M250 126 Q285 138 324 124 L318 118 Q286 124 256 118 Z" fill="#f4c95d"/>
          <path d="M276 120 V110 M296 120 V112" stroke="#1f2937" stroke-width="3" stroke-linecap="round"/>
          <rect width="400" height="170" fill="rgba(6,32,34,0.2)"/>
        </svg>`;
    }

    if (type === 'two_day_hike') {
      return `
        <svg class="camp-art-svg" viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="${uid}sky" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#223528"/><stop offset="55%" stop-color="#486649"/><stop offset="100%" stop-color="#b78a44"/>
            </linearGradient>
          </defs>
          <rect width="400" height="170" fill="url(#${uid}sky)"/>
          <circle cx="332" cy="40" r="22" fill="#f8dc82" opacity="0.75"/>
          <path d="M0 128 L92 64 L168 112 L262 42 L345 98 L400 72 V170 H0 Z" fill="#2c4832"/>
          <path d="M0 142 L130 98 L248 134 L360 88 L400 112 V170 H0 Z" fill="#1e3523"/>
          <path d="M262 42 V18 M262 18 L280 24 L262 30 Z" fill="#f4c95d" stroke="#f4c95d" stroke-width="2"/>
          <path d="M40 162 Q130 126 188 132 T262 56" fill="none" stroke="#f4c95d" stroke-width="2.4" stroke-dasharray="6 6" opacity="0.8"/>
          <rect width="400" height="170" fill="rgba(16,28,20,0.22)"/>
        </svg>`;
    }

    // summer_camp (default)
    return `
      <svg class="camp-art-svg" viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="${uid}sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#173e28"/><stop offset="55%" stop-color="#2f6f42"/><stop offset="100%" stop-color="#cf9929"/>
          </linearGradient>
        </defs>
        <rect width="400" height="170" fill="url(#${uid}sky)"/>
        <circle cx="320" cy="58" r="30" fill="#fde68a" opacity="0.8"/>
        <path d="M0 118 L84 62 L176 114 L276 54 L364 108 L400 88 V170 H0 Z" fill="#214d31"/>
        <path d="M0 138 Q160 114 400 138 V170 H0 Z" fill="#14321e"/>
        <!-- Намет -->
        <path d="M262 142 L294 94 L326 142 Z" fill="#e8bc3c"/>
        <path d="M286 142 L294 116 L302 142 Z" fill="#1b311e"/>
        <!-- Ватра -->
        <g class="anim-flame-outer" transform="translate(342 126)">
          <path d="M0 -14 C6 -5 9 2 5 12 C2 15 -2 15 -5 12 C-9 2 -6 -5 0 -14 Z" fill="#ff7c52"/>
        </g>
        <path d="M356 142 L366 106 L376 142 Z M372 144 L380 114 L388 144 Z" fill="#0f2416"/>
        <rect width="400" height="170" fill="rgba(10,28,16,0.2)"/>
      </svg>`;
  }

  function showToast(message, variant = 'info') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-xs';
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }

    const styles = {
      success: 'bg-[#1f5e39] text-white border-[#2e7a4d]',
      error: 'bg-red-600 text-white border-red-700',
      info: 'bg-[#182c20] text-[#f3f7f3] border-[#315941]'
    };

    const toast = document.createElement('div');
    toast.className = `px-4 py-3 rounded-xl border shadow-lg text-sm font-medium animate-fade-in ${styles[variant] || styles.info}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 3000);
  }

  function showDataError(targetEl) {
    if (!targetEl) return;
    targetEl.innerHTML = `
      <div class="col-span-full surface-card rounded-2xl border-l-4 border-l-amber-500 p-6">
        <p class="font-bold text-base mb-1">Не вдалося завантажити <code>data/data.json</code></p>
        <p class="text-sm text-sub leading-relaxed">
          Якщо сторінку відкрито подвійним кліком (через <code>file://</code>), браузер блокує <code>fetch()</code>.
          Запустіть проєкт у VS Code через кнопку <strong>Go Live</strong> (розширення Live Server).
        </p>
      </div>`;
  }

  function applyTheme(isDark, persist = true) {
    const html = document.documentElement;
    html.classList.toggle('dark', isDark);
    html.dataset.theme = isDark ? 'dark' : 'light';
    html.style.colorScheme = isDark ? 'dark' : 'light';

    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
      } catch {
        // Ignore
      }
    }

    const btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', String(isDark));
      btn.setAttribute('title', isDark ? 'Увімкнути світлу тему' : 'Увімкнути темну тему');
    }

    const sun = document.getElementById('theme-icon-sun');
    const moon = document.getElementById('theme-icon-moon');
    if (sun && moon) {
      sun.classList.toggle('hidden', isDark);
      moon.classList.toggle('hidden', !isDark);
    }

    document.dispatchEvent(new CustomEvent('plast:themechange', { detail: { isDark } }));
  }

  function initTheme() {
    let isDark = document.documentElement.classList.contains('dark');
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark') isDark = true;
      else if (saved === 'light') isDark = false;
    } catch {
      // Ignore
    }

    applyTheme(isDark, false);

    const toggleBtn = document.getElementById('theme-toggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const nextDark = !document.documentElement.classList.contains('dark');
        applyTheme(nextDark, true);
        showToast(nextDark ? '🌙 Увімкнено нічний режим табору' : '☀️ Увімкнено денний режим', 'info');
      });
    }

    // Синхронізація теми між кількома вкладками браузера
    window.addEventListener('storage', (e) => {
      if (e.key === THEME_KEY && (e.newValue === 'dark' || e.newValue === 'light')) {
        applyTheme(e.newValue === 'dark', false);
      }
    });
  }

  function initMobileMenu() {
    const btn = document.getElementById('mobile-menu-btn');
    const menu = document.getElementById('mobile-menu');
    if (!btn || !menu) return;

    btn.addEventListener('click', () => {
      const isHidden = menu.classList.toggle('hidden');
      btn.setAttribute('aria-expanded', String(!isHidden));
    });
  }

  function highlightActiveNav() {
    const current = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('[data-nav]').forEach((link) => {
      const href = link.getAttribute('href').replace('./', '');
      const active = href === current || (current === '' && href === 'index.html');
      if (active) {
        link.classList.add('is-active');
        link.setAttribute('aria-current', 'page');
      }
    });
  }

  window.PlastApp = {
    escapeHtml,
    safeGetStorage,
    safeSetStorage,
    fetchData,
    formatWeight,
    formatPrice,
    getCampArtwork,
    showToast,
    showDataError
  };

  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initMobileMenu();
    highlightActiveNav();
  });
})();
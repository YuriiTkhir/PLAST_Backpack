(function () {
  function createDecorLayer() {
    if (document.getElementById('plast-bg-decor')) return;

    const layer = document.createElement('div');
    layer.id = 'plast-bg-decor';
    layer.className = 'no-print';
    layer.setAttribute('aria-hidden', 'true');

    layer.innerHTML = `
      <!-- 1. Пластовий герб (стилізована трилисна лілія з тризубом) -->
      <div class="plast-decor-item anim-lily-pulse hidden sm:block" style="top:13%; left:2.5%; width:138px;">
        <svg viewBox="0 0 120 140" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="60" cy="68" r="52" stroke-dasharray="5 6" opacity="0.5" stroke="var(--decor-gold)"/>
          <path d="M60 18 C75 40 76 62 60 88 C44 62 45 40 60 18 Z" fill="var(--decor-gold-fill)" stroke="var(--decor-gold)"/>
          <path d="M60 86 C34 84 18 68 18 46 C34 50 48 64 56 80" fill="var(--decor-fill)"/>
          <path d="M60 86 C86 84 102 68 102 46 C86 50 72 64 64 80" fill="var(--decor-fill)"/>
          <path d="M40 90 H80" stroke="var(--decor-gold)" stroke-width="4.2"/>
          <path d="M60 88 L46 116 C54 112 60 112 60 122 C60 112 66 112 74 116 Z" fill="var(--decor-gold-fill)" stroke="var(--decor-gold)"/>
          <path d="M60 36 V70 M51 44 V58 C51 64 60 66 60 66 C60 66 69 64 69 58 V44" stroke="var(--decor-gold)" stroke-width="2.1"/>
        </svg>
      </div>

      <!-- 2. Ватра з живим полум’ям та іскрами -->
      <div class="plast-decor-item hidden md:block" style="bottom:8%; left:4%; width:126px;">
        <svg viewBox="0 0 120 120" fill="none">
          <g stroke="currentColor" stroke-width="6" stroke-linecap="round" opacity="0.72">
            <path d="M22 104 L98 86"/>
            <path d="M22 86 L98 104"/>
          </g>
          <circle cx="60" cy="78" r="24" fill="var(--decor-ember)" opacity="0.16"/>
          <g class="anim-flame-outer">
            <path d="M60 22 C76 44 86 60 76 84 C70 94 50 94 44 84 C34 60 44 44 60 22 Z" fill="var(--decor-ember)" opacity="0.82"/>
          </g>
          <g class="anim-flame-inner">
            <path d="M60 42 C69 56 72 68 66 84 C63 89 57 89 54 84 C48 68 51 56 60 42 Z" fill="#ffd366"/>
          </g>
          <circle class="anim-ember" style="--ember-dx:-10px; animation-delay:0s;" cx="54" cy="64" r="2.6" fill="#ffd366"/>
          <circle class="anim-ember" style="--ember-dx:14px; animation-delay:0.9s;" cx="64" cy="58" r="2.2" fill="var(--decor-ember)"/>
          <circle class="anim-ember" style="--ember-dx:4px; animation-delay:1.7s;" cx="59" cy="52" r="2.8" fill="#ffd366"/>
        </svg>
      </div>

      <!-- 3. Пластовий намет -->
      <div class="plast-decor-item anim-drift-side hidden lg:block" style="top:46%; right:2.5%; width:152px;">
        <svg viewBox="0 0 150 100" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M22 86 L75 18 L128 86 Z" fill="var(--decor-fill)"/>
          <path d="M75 18 V86 M64 12 L75 18 L86 12"/>
          <path d="M58 86 L75 50 L92 86" fill="var(--decor-gold-fill)" stroke="var(--decor-gold)"/>
          <path d="M10 86 H140" stroke-width="2" opacity="0.65"/>
          <path d="M22 86 L12 92 M128 86 L138 92" stroke="var(--decor-gold)"/>
          <path d="M116 32 L124 18 L132 32 Z M124 32 V40" opacity="0.65"/>
        </svg>
      </div>

      <!-- 4. Туристичний наплічник -->
      <div class="plast-decor-item anim-bob-pack hidden md:block" style="top:20%; right:5%; width:114px;">
        <svg viewBox="0 0 110 130" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
          <rect x="26" y="10" width="58" height="18" rx="9" fill="var(--decor-gold-fill)" stroke="var(--decor-gold)"/>
          <path d="M40 10 V28 M70 10 V28" stroke="var(--decor-gold)"/>
          <rect x="22" y="30" width="66" height="82" rx="18" fill="var(--decor-fill)"/>
          <path d="M24 54 H86"/>
          <rect x="36" y="68" width="38" height="30" rx="8" fill="var(--decor-gold-fill)" stroke="var(--decor-gold)"/>
          <path d="M42 30 V58 M68 30 V58" opacity="0.8"/>
          <path d="M14 58 H22 V92 H14 A4 4 0 0 1 10 88 V62 A4 4 0 0 1 14 58 Z" opacity="0.7"/>
          <path d="M88 58 H96 A4 4 0 0 1 100 62 V88 A4 4 0 0 1 96 92 H88 Z" opacity="0.7"/>
        </svg>
      </div>

      <!-- 5. Компас зі стрілкою, що гойдається -->
      <div class="plast-decor-item anim-float-slow hidden lg:block" style="bottom:14%; right:6%; width:112px; animation-delay:1.8s;">
        <svg viewBox="0 0 110 110" fill="none" stroke="currentColor" stroke-width="2.3">
          <circle cx="55" cy="55" r="42" fill="var(--decor-fill)"/>
          <circle cx="55" cy="55" r="34" stroke-dasharray="3 5" opacity="0.7"/>
          <path d="M55 15 V24 M55 86 V95 M15 55 H24 M86 55 H95" stroke="var(--decor-gold)" stroke-width="2.8"/>
          <g class="anim-needle">
            <polygon points="55,24 62,55 55,49 48,55" fill="var(--decor-ember)" stroke="none"/>
            <polygon points="55,86 62,55 55,61 48,55" fill="var(--decor-gold)" stroke="none" opacity="0.9"/>
          </g>
          <circle cx="55" cy="55" r="4.5" fill="var(--decor-gold)"/>
        </svg>
      </div>

      <!-- 6. Другий маленький герб Пласту (ліворуч посередині) -->
      <div class="plast-decor-item anim-float-slow hidden xl:block" style="top:54%; left:3.5%; width:84px; animation-delay:2.6s;">
        <svg viewBox="0 0 100 100" fill="none" stroke="var(--decor-gold)" stroke-width="2.2" stroke-linecap="round">
          <path d="M50 14 C61 30 62 46 50 66 C38 46 39 30 50 14 Z" fill="var(--decor-gold-fill)"/>
          <path d="M50 64 C30 62 18 50 18 36 C30 38 41 48 47 60"/>
          <path d="M50 64 C70 62 82 50 82 36 C70 38 59 48 53 60"/>
          <path d="M36 68 H64" stroke-width="3.4"/>
          <path d="M50 66 L41 86 L50 82 L59 86 Z" fill="var(--decor-gold-fill)"/>
        </svg>
      </div>

      <!-- 7. М’який силует Карпат і ялинок унизу -->
      <svg class="fixed bottom-0 left-0 w-full h-36 sm:h-44 opacity-[0.14] dark:opacity-[0.22]" viewBox="0 0 1440 200" preserveAspectRatio="none" fill="currentColor" style="color: var(--decor-stroke);">
        <path d="M0 160 L140 105 L280 140 L440 68 L610 132 L780 58 L950 124 L1120 74 L1280 132 L1440 90 V200 H0 Z" opacity="0.45"/>
        <path d="M0 175 L190 128 L380 162 L560 112 L740 156 L920 116 L1110 158 L1310 118 L1440 150 V200 H0 Z" opacity="0.8"/>
      </svg>

      <!-- 8. Циклічні іскри / світлячки -->
      <span class="plast-ember" style="width:7px; height:7px; left:11%; bottom:12%; --dx:28px; animation:bgEmberFloat 6.2s ease-in-out infinite;"></span>
      <span class="plast-ember" style="width:5px; height:5px; left:24%; bottom:6%; --dx:-18px; animation:bgEmberFloat 7.4s ease-in-out 1.4s infinite;"></span>
      <span class="plast-ember" style="width:6px; height:6px; left:48%; bottom:8%; --dx:22px; animation:bgEmberFloat 8.1s ease-in-out 2.3s infinite;"></span>
      <span class="plast-ember" style="width:8px; height:8px; left:72%; bottom:10%; --dx:-26px; animation:bgEmberFloat 6.8s ease-in-out 0.7s infinite;"></span>
      <span class="plast-ember" style="width:5px; height:5px; left:86%; bottom:14%; --dx:16px; animation:bgEmberFloat 7.9s ease-in-out 3.1s infinite;"></span>
      <span class="plast-ember" style="width:6px; height:6px; left:36%; top:34%; --dx:24px; animation:bgEmberFloat 9s ease-in-out 1.9s infinite;"></span>
      <span class="plast-ember" style="width:5px; height:5px; left:64%; top:30%; --dx:-20px; animation:bgEmberFloat 8.4s ease-in-out 2.7s infinite;"></span>
    `;

    document.body.prepend(layer);
  }

  function initScrollReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

    items.forEach((el) => observer.observe(el));
  }

  document.addEventListener('DOMContentLoaded', () => {
    createDecorLayer();
    initScrollReveal();
  });
})();
document.addEventListener('DOMContentLoaded', async () => {
  const { escapeHtml, fetchData, formatPrice, getCampArtwork, showDataError } = window.PlastApp;

  const gridEl = document.getElementById('camps-grid');
  const countEl = document.getElementById('camps-count');
  const emptyEl = document.getElementById('camps-empty');
  const modal = document.getElementById('camp-modal');
  const modalContent = document.getElementById('modal-content');

  const fSearch = document.getElementById('filter-search');
  const fType = document.getElementById('filter-type');
  const fSeason = document.getElementById('filter-season');
  const fUlad = document.getElementById('filter-ulad');
  const fDiff = document.getElementById('filter-difficulty');
  const fSort = document.getElementById('filter-sort');

  let camps = [];

  function openModal(camp) {
    modalContent.innerHTML = `
      <div class="camp-art-wrap p-6 text-white flex flex-col justify-end min-h-[190px]">
        ${getCampArtwork(camp.type)}
        <div class="relative z-10">
          <p class="inline-block px-2.5 py-0.5 rounded-full bg-black/45 backdrop-blur-sm text-xs uppercase tracking-wider font-bold mb-2">
            ${escapeHtml(camp.seasonLabel)} · ${Number(camp.days)} дн. · ${escapeHtml(camp.difficultyLabel)}
          </p>
          <h2 class="text-2xl sm:text-3xl font-extrabold leading-tight drop-shadow">${escapeHtml(camp.title)}</h2>
          <p class="text-sm text-white/95 mt-1 drop-shadow">📍 ${escapeHtml(camp.location)}</p>
        </div>
      </div>
      <div class="p-6 space-y-4">
        <p class="text-sub leading-relaxed">${escapeHtml(camp.summary)}</p>
        <div class="surface-soft rounded-xl p-4">
          <h3 class="font-bold text-xs uppercase tracking-wide text-muted mb-2.5">У програмі виїзду</h3>
          <ul class="space-y-1.5 text-sm text-main">
            ${camp.highlights.map((h) => `<li class="flex items-start gap-2"><span class="text-gold-accent font-bold">✦</span><span>${escapeHtml(h)}</span></li>`).join('')}
          </ul>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-theme">
          <div>
            <p class="text-xs text-muted">Орієнтовна вкладка</p>
            <p class="text-xl font-extrabold text-accent">${formatPrice(camp.priceUah)}</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <a href="./contacts.html?camp=${encodeURIComponent(camp.title)}" class="px-4 py-2.5 rounded-xl border border-theme text-main text-sm font-bold hover:opacity-80 transition">Записатися</a>
            <a href="./builder.html?preset=${encodeURIComponent(camp.type)}" class="btn-primary px-4 py-2.5 rounded-xl text-sm font-bold">Зібрати наплічник →</a>
          </div>
        </div>
      </div>
    `;
    modal.classList.remove('hidden');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('overflow-hidden');
    document.getElementById('modal-close').focus();
  }

  function closeModal() {
    modal.classList.add('hidden');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('overflow-hidden');
  }

  function diffColor(difficulty) {
    if (difficulty === 'easy') return 'bg-emerald-500/90 text-white';
    if (difficulty === 'medium') return 'bg-amber-400/95 text-stone-950';
    return 'bg-[#d45834]/95 text-white';
  }

  function applyFilters() {
    const q = fSearch.value.trim().toLowerCase();
    const type = fType.value;
    const season = fSeason.value;
    const ulad = fUlad.value;
    const diff = fDiff.value;

    let result = camps.filter((c) => {
      const matchQ = !q || c.title.toLowerCase().includes(q) || c.location.toLowerCase().includes(q) || c.summary.toLowerCase().includes(q);
      const matchType = type === 'all' || c.type === type;
      const matchSeason = season === 'all' || c.season === season;
      const matchUlad = ulad === 'all' || c.ulads.includes(ulad);
      const matchDiff = diff === 'all' || c.difficulty === diff;
      return matchQ && matchType && matchSeason && matchUlad && matchDiff;
    });

    if (fSort.value === 'price_asc') result.sort((a, b) => a.priceUah - b.priceUah);
    else if (fSort.value === 'price_desc') result.sort((a, b) => b.priceUah - a.priceUah);
    else if (fSort.value === 'days_asc') result.sort((a, b) => a.days - b.days);

    countEl.textContent = `Знайдено виїздів: ${result.length}`;
    emptyEl.classList.toggle('hidden', result.length > 0);

    gridEl.innerHTML = result.map((camp) => `
      <article class="surface-card surface-card-hover flex flex-col rounded-2xl overflow-hidden animate-fade-in">
        <div class="camp-art-wrap p-5 flex flex-col justify-between text-white">
          ${getCampArtwork(camp.type)}
          <div class="relative z-10 flex items-center justify-between gap-2">
            <span class="inline-block px-2.5 py-0.5 rounded-full bg-black/40 backdrop-blur-sm text-xs font-bold border border-white/20">
              ${escapeHtml(camp.seasonLabel)} · ${Number(camp.days)} дн.
            </span>
            <span class="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${diffColor(camp.difficulty)}">
              ${escapeHtml(camp.difficultyLabel)}
            </span>
          </div>
          <h2 class="relative z-10 text-lg font-extrabold leading-snug drop-shadow mt-8 max-w-[78%]">${escapeHtml(camp.title)}</h2>
        </div>
        <div class="p-5 flex flex-col flex-1 gap-3">
          <div class="flex flex-wrap gap-1.5 text-xs">
            <span class="px-2.5 py-0.5 rounded-md badge-theme font-bold">${escapeHtml(camp.uladLabel)}</span>
            <span class="px-2.5 py-0.5 rounded-md surface-soft text-sub font-medium">📍 ${escapeHtml(camp.location)}</span>
          </div>
          <p class="text-sm text-sub leading-relaxed flex-1">${escapeHtml(camp.summary)}</p>
          <div class="pt-3 border-t border-theme flex items-center justify-between gap-2">
            <span class="font-extrabold text-main">${formatPrice(camp.priceUah)}</span>
            <button type="button" data-open-camp="${escapeHtml(camp.id)}" class="btn-primary px-4 py-2 rounded-xl text-xs font-bold">
              Детальніше →
            </button>
          </div>
        </div>
      </article>
    `).join('');
  }

  try {
    const data = await fetchData();
    camps = data.camps;
    applyFilters();
  } catch {
    showDataError(gridEl);
  }

  [fSearch, fType, fSeason, fUlad, fDiff, fSort].forEach((el) => {
    el.addEventListener(el === fSearch ? 'input' : 'change', applyFilters);
  });

  document.getElementById('btn-reset-filters').addEventListener('click', () => {
    fSearch.value = '';
    fType.value = 'all';
    fSeason.value = 'all';
    fUlad.value = 'all';
    fDiff.value = 'all';
    fSort.value = 'default';
    applyFilters();
  });

  gridEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-open-camp]');
    if (!btn) return;
    const camp = camps.find((c) => c.id === btn.dataset.openCamp);
    if (camp) openModal(camp);
  });

  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal-backdrop').addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeModal();
  });
});
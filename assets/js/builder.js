document.addEventListener('DOMContentLoaded', async () => {
  const STORAGE_KEY = 'plast_builder_v1';
  const { escapeHtml, fetchData, formatWeight, formatPrice, safeGetStorage, safeSetStorage, showToast, showDataError } = window.PlastApp;

  const gearListEl = document.getElementById('gear-list');
  const tripSelect = document.getElementById('trip-type');
  const tripPresetsEl = document.getElementById('trip-presets');
  const uladSelect = document.getElementById('ulad-select');
  const daysInput = document.getElementById('days-input');
  const bodyWeightInput = document.getElementById('body-weight-input');
  const normHintEl = document.getElementById('norm-hint');
  const searchInput = document.getElementById('gear-search');
  const categoryTabsEl = document.getElementById('gear-category-tabs');
  const categoryBreakdownEl = document.getElementById('category-breakdown');
  const customForm = document.getElementById('custom-item-form');
  const customError = document.getElementById('custom-error');

  let appData = null;
  let weightChart = null;
  let activeCategory = 'all';
  let searchQuery = '';

  const presetIcons = {
    summer_camp: '⛺',
    two_day_hike: '🧭',
    winter_trip: '❄️',
    water_rafting: '🛶'
  };

  const defaultState = {
    tripType: 'summer_camp',
    ulad: 'upy',
    days: 7,
    bodyWeight: 55,
    excludedIds: [],
    packedIds: [],
    qtyOverrides: {},
    customItems: []
  };

  let state = { ...defaultState, ...safeGetStorage(STORAGE_KEY, {}) };

  function clamp(num, min, max, fallback) {
    const parsed = Number(num);
    if (!Number.isFinite(parsed)) return fallback;
    return Math.min(max, Math.max(min, Math.round(parsed)));
  }

  function persist() {
    safeSetStorage(STORAGE_KEY, state);
  }

  function getActiveItems() {
    const base = appData.gear.filter((item) => {
      const tripMatch = item.trips.includes(state.tripType);
      const uladMatch = item.ulads === 'all' || item.ulads.includes(state.ulad);
      return tripMatch && uladMatch;
    });
    return [...base, ...state.customItems];
  }

  function getItemQty(item) {
    if (state.qtyOverrides[item.id] !== undefined) {
      return clamp(state.qtyOverrides[item.id], 1, 30, 1);
    }
    return item.perDay ? clamp(state.days, 1, 14, 1) : 1;
  }

  function getCategoryObj(catId) {
    return appData.categories.find((c) => c.id === catId) || { id: catId, label: 'Інше', color: '#5f8575' };
  }

  function getSafeNormGrams() {
    const uladObj = appData.ulads.find((u) => u.id === state.ulad) || appData.ulads[1];
    const calculated = state.bodyWeight * uladObj.weightRatio;
    const finalKg = Math.min(uladObj.maxKg, Math.max(2.5, calculated));
    return { grams: finalKg * 1000, uladObj };
  }

  function renderTripPresets() {
    if (!tripPresetsEl) return;
    tripPresetsEl.innerHTML = appData.tripTypes.map((t) => {
      const active = t.id === state.tripType;
      return `
        <button type="button" data-trip-btn="${escapeHtml(t.id)}"
          class="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition flex items-center gap-2 ${
            active
              ? 'btn-gold border-transparent scale-[1.02]'
              : 'bg-white/10 hover:bg-white/20 text-white border-white/25'
          }">
          <span>${presetIcons[t.id] || '🎒'}</span>
          <span>${escapeHtml(t.label)}</span>
        </button>`;
    }).join('');
  }

  function renderSelectOptions() {
    tripSelect.innerHTML = appData.tripTypes
      .map((t) => `<option value="${escapeHtml(t.id)}">${escapeHtml(t.label)}</option>`)
      .join('');
    uladSelect.innerHTML = appData.ulads
      .map((u) => `<option value="${escapeHtml(u.id)}">${escapeHtml(u.name)}</option>`)
      .join('');

    tripSelect.value = appData.tripTypes.some((t) => t.id === state.tripType) ? state.tripType : 'summer_camp';
    uladSelect.value = appData.ulads.some((u) => u.id === state.ulad) ? state.ulad : 'upy';
    daysInput.value = clamp(state.days, 1, 14, 7);
    bodyWeightInput.value = clamp(state.bodyWeight, 20, 150, 55);
  }

  function renderCategoryTabs() {
    const tabs = [{ id: 'all', label: 'Усі категорії', color: '' }, ...appData.categories];
    categoryTabsEl.innerHTML = tabs.map((tab) => {
      const isActive = tab.id === activeCategory;
      const style = isActive
        ? 'background: var(--accent-green); color: #fff; border-color: var(--accent-green);'
        : 'background: var(--bg-card); color: var(--text-sub); border-color: var(--border-color);';
      const dot = tab.color ? `<span class="inline-block w-2 h-2 rounded-full" style="background:${escapeHtml(tab.color)}"></span>` : '';
      return `<button type="button" data-cat="${escapeHtml(tab.id)}" style="${style}" class="px-3 py-1.5 rounded-full text-xs font-semibold border transition inline-flex items-center gap-1.5 hover:opacity-90">${dot}${escapeHtml(tab.label)}</button>`;
    }).join('');
  }

  function renderCategoryBreakdown(byCat, totalWeightG) {
    if (!categoryBreakdownEl) return;
    categoryBreakdownEl.innerHTML = appData.categories.map((cat) => {
      const grams = byCat[cat.id] || 0;
      const pct = totalWeightG > 0 ? Math.round((grams / totalWeightG) * 100) : 0;
      return `
        <div class="space-y-1">
          <div class="flex items-center justify-between text-xs">
            <span class="flex items-center gap-2 font-medium text-sub">
              <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${escapeHtml(cat.color)}"></span>
              ${escapeHtml(cat.label)}
            </span>
            <span class="font-bold text-main">${formatWeight(grams)} <span class="font-normal text-muted">(${pct}%)</span></span>
          </div>
          <div class="h-1.5 rounded-full overflow-hidden" style="background: var(--bg-soft);">
            <div class="h-full rounded-full transition-all duration-300" style="width:${pct}%; background:${escapeHtml(cat.color)};"></div>
          </div>
        </div>`;
    }).join('');
  }

  function updateSummaryAndChart(items) {
    let totalWeightG = 0;
    let totalPrice = 0;
    let includedCount = 0;
    let packedCount = 0;

    const byCat = {};
    appData.categories.forEach((c) => { byCat[c.id] = 0; });

    items.forEach((item) => {
      if (state.excludedIds.includes(item.id)) return;
      includedCount += 1;
      if (state.packedIds.includes(item.id)) packedCount += 1;

      const qty = getItemQty(item);
      const w = (Number(item.weightG) || 0) * qty;
      const p = (Number(item.priceUah) || 0) * qty;
      totalWeightG += w;
      totalPrice += p;
      byCat[item.category] = (byCat[item.category] || 0) + w;
    });

    const { grams: normG, uladObj } = getSafeNormGrams();
    normHintEl.textContent = uladObj.tip;

    document.getElementById('total-weight-kg').textContent = formatWeight(totalWeightG);
    document.getElementById('norm-weight-kg').textContent = formatWeight(normG);
    document.getElementById('total-budget').textContent = formatPrice(totalPrice);

    const packedPct = includedCount > 0 ? Math.round((packedCount / includedCount) * 100) : 0;
    document.getElementById('packed-progress-text').textContent = `${packedCount} / ${includedCount} (${packedPct}%)`;
    document.getElementById('packed-progress-bar').style.width = `${packedPct}%`;

    const ratioPct = normG > 0 ? Math.round((totalWeightG / normG) * 100) : 0;
    const wBar = document.getElementById('weight-progress-bar');
    const badge = document.getElementById('weight-status-badge');
    const box = document.getElementById('weight-status-box');
    const statusText = document.getElementById('weight-status-text');

    wBar.style.width = `${Math.min(100, ratioPct)}%`;

    if (totalWeightG === 0) {
      wBar.style.background = '#94a3b8';
      badge.className = 'px-2.5 py-0.5 rounded-full text-xs font-bold badge-theme';
      badge.textContent = 'Порожньо';
      box.className = 'surface-soft rounded-xl p-3.5 text-sm';
      statusText.textContent = 'Додайте або увімкніть хоча б одну річ у списку нижче.';
    } else if (totalWeightG <= normG * 0.85) {
      wBar.style.background = 'linear-gradient(90deg, #10b981, #34d399)';
      badge.className = 'px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-700 dark:text-emerald-300';
      badge.textContent = `Норма (${ratioPct}%)`;
      box.className = 'rounded-xl p-3.5 text-sm border border-emerald-500/35 bg-emerald-500/10 text-main';
      statusText.textContent = `✅ Чудовий баланс! У запасі ще ${formatWeight(normG - totalWeightG)} до безпечної межі (вода рахується окремо).`;
    } else if (totalWeightG <= normG) {
      wBar.style.background = 'linear-gradient(90deg, #d97706, #fbbf24)';
      badge.className = 'px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-800 dark:text-amber-300';
      badge.textContent = `На межі (${ratioPct}%)`;
      box.className = 'rounded-xl p-3.5 text-sm border border-amber-500/40 bg-amber-500/10 text-main';
      statusText.textContent = `⚠️ Наплічник майже досяг межі. Зменште кількість змінних речей або поділіть намет/пальник із гуртком.`;
    } else {
      const diff = totalWeightG - normG;
      wBar.style.background = 'linear-gradient(90deg, #dc2626, #f87171)';
      badge.className = 'px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-500/20 text-red-700 dark:text-red-300';
      badge.textContent = `Перевантаження (${ratioPct}%)`;
      box.className = 'rounded-xl p-3.5 text-sm border border-red-500/40 bg-red-500/10 text-main';
      statusText.textContent = `🚨 Перевищення безпечної ваги на ${formatWeight(diff)}. Вимкніть зайві позиції або розподіліть спільне спорядження.`;
    }

    renderChart(byCat);
    renderCategoryBreakdown(byCat, totalWeightG);
  }

  function renderChart(byCat) {
    const canvas = document.getElementById('weightChart');
    if (!canvas || typeof Chart === 'undefined') return;

    const labels = appData.categories.map((c) => c.label);
    const values = appData.categories.map((c) => Number(((byCat[c.id] || 0) / 1000).toFixed(2)));
    const colors = appData.categories.map((c) => c.color);
    const isDark = document.documentElement.classList.contains('dark');
    const borderColor = isDark ? '#12251b' : '#ffffff';
    const textColor = isDark ? '#e6f0e8' : '#26382b';

    if (!weightChart) {
      weightChart = new Chart(canvas, {
        type: 'doughnut',
        data: {
          labels,
          datasets: [{ data: values, backgroundColor: colors, borderWidth: 2, borderColor, hoverOffset: 6 }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '64%',
          plugins: {
            legend: {
              position: 'bottom',
              labels: { color: textColor, boxWidth: 11, font: { size: 11 } }
            },
            tooltip: {
              callbacks: { label: (ctx) => `${ctx.label}: ${ctx.raw} кг` }
            }
          }
        }
      });
    } else {
      weightChart.data.datasets[0].data = values;
      weightChart.data.datasets[0].borderColor = borderColor;
      weightChart.options.plugins.legend.labels.color = textColor;
      weightChart.update();
    }
  }

  function renderGearList(items) {
    const q = searchQuery.trim().toLowerCase();
    const filtered = items.filter((item) => {
      const catOk = activeCategory === 'all' || item.category === activeCategory;
      const searchOk = !q || item.name.toLowerCase().includes(q) || (item.note || '').toLowerCase().includes(q);
      return catOk && searchOk;
    });

    document.getElementById('gear-empty').classList.toggle('hidden', filtered.length > 0);

    gearListEl.innerHTML = filtered.map((item) => {
      const excluded = state.excludedIds.includes(item.id);
      const packed = state.packedIds.includes(item.id);
      const qty = getItemQty(item);
      const cat = getCategoryObj(item.category);
      const totalItemW = (Number(item.weightG) || 0) * qty;
      const totalItemP = (Number(item.priceUah) || 0) * qty;
      const isCustom = String(item.id).startsWith('custom_');

      return `
        <li class="print-break-avoid surface-card flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border-l-4 ${
          excluded ? 'opacity-55' : packed ? 'ring-1 ring-emerald-500/40' : ''
        }" style="border-left-color: ${excluded ? 'var(--border-strong)' : escapeHtml(cat.color)};">
          <div class="flex items-start gap-3 flex-1 min-w-0">
            <input type="checkbox" data-action="toggle-include" data-id="${escapeHtml(item.id)}"
              ${excluded ? '' : 'checked'}
              aria-label="Включити ${escapeHtml(item.name)} у список"
              class="mt-1 h-4 w-4 rounded accent-[#225435] cursor-pointer shrink-0">
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <span class="font-bold text-sm ${packed && !excluded ? 'line-through text-muted' : 'text-main'}">
                  ${escapeHtml(item.name)}
                </span>
                ${item.essential ? '<span class="text-[10px] px-2 py-0.5 rounded-full bg-amber-400/25 text-amber-800 dark:text-amber-300 font-bold">Базове</span>' : ''}
                ${isCustom ? '<span class="text-[10px] px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-700 dark:text-sky-300 font-bold">Своя річ</span>' : ''}
              </div>
              <p class="text-xs text-muted mt-0.5">
                ${escapeHtml(cat.label)}${item.note ? ` · ${escapeHtml(item.note)}` : ''}
              </p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2 sm:gap-3 pl-7 sm:pl-0 shrink-0">
            <div class="no-print flex items-center rounded-lg border border-theme overflow-hidden surface-soft">
              <button type="button" data-action="dec-qty" data-id="${escapeHtml(item.id)}" aria-label="Зменшити кількість"
                class="px-2.5 py-1 text-sm font-bold hover:opacity-75">−</button>
              <span class="px-2 text-xs font-bold min-w-[2.4rem] text-center text-main">${qty} шт</span>
              <button type="button" data-action="inc-qty" data-id="${escapeHtml(item.id)}" aria-label="Збільшити кількість"
                class="px-2.5 py-1 text-sm font-bold hover:opacity-75">+</button>
            </div>

            <div class="text-right min-w-[5.2rem]">
              <div class="text-sm font-extrabold text-main">${formatWeight(totalItemW)}</div>
              <div class="text-[11px] text-muted">${item.priceUah > 0 ? formatPrice(totalItemP) : 'власне'}</div>
            </div>

            <button type="button" data-action="toggle-packed" data-id="${escapeHtml(item.id)}"
              ${excluded ? 'disabled' : ''}
              class="no-print px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                packed && !excluded
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'border-theme text-sub hover:border-amber-500 disabled:opacity-40'
              }">
              ${packed && !excluded ? 'У наплічнику ✓' : 'Спакувати'}
            </button>

            ${isCustom ? `<button type="button" data-action="delete-custom" data-id="${escapeHtml(item.id)}" aria-label="Видалити власну річ" class="no-print px-2 py-1.5 rounded-lg text-xs font-bold text-red-500 hover:bg-red-500/10">✕</button>` : ''}
          </div>
        </li>
      `;
    }).join('');
  }

  function renderAll() {
    const items = getActiveItems();
    renderTripPresets();
    renderCategoryTabs();
    updateSummaryAndChart(items);
    renderGearList(items);
  }

  function selectTripType(typeId) {
    state.tripType = typeId;
    tripSelect.value = typeId;
    const trip = appData.tripTypes.find((t) => t.id === typeId);
    if (trip) {
      state.days = trip.defaultDays;
      daysInput.value = state.days;
    }
    state.qtyOverrides = {};
    persist();
    renderAll();
  }

  function applyUrlPreset() {
    const params = new URLSearchParams(window.location.search);
    const preset = params.get('preset');
    const uladParam = params.get('ulad');
    if (preset && appData.tripTypes.some((t) => t.id === preset)) {
      state.tripType = preset;
      const trip = appData.tripTypes.find((t) => t.id === preset);
      state.days = trip.defaultDays;
      state.qtyOverrides = {};
      showToast(`Підібрано спорядження: «${trip.label}»`, 'info');
    }
    if (uladParam && appData.ulads.some((u) => u.id === uladParam)) {
      state.ulad = uladParam;
      const uladObj = appData.ulads.find((u) => u.id === uladParam);
      state.bodyWeight = uladObj.defaultBodyWeight;
    }
    persist();
  }

  function bindEvents() {
    tripSelect.addEventListener('change', () => selectTripType(tripSelect.value));

    if (tripPresetsEl) {
      tripPresetsEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-trip-btn]');
        if (!btn) return;
        selectTripType(btn.dataset.tripBtn);
      });
    }

    uladSelect.addEventListener('change', () => {
      state.ulad = uladSelect.value;
      const uladObj = appData.ulads.find((u) => u.id === state.ulad);
      if (uladObj) {
        state.bodyWeight = uladObj.defaultBodyWeight;
        bodyWeightInput.value = state.bodyWeight;
      }
      persist();
      renderAll();
    });

    daysInput.addEventListener('input', () => {
      state.days = clamp(daysInput.value, 1, 14, 1);
      persist();
      renderAll();
    });

    bodyWeightInput.addEventListener('input', () => {
      state.bodyWeight = clamp(bodyWeightInput.value, 20, 150, 55);
      persist();
      renderAll();
    });

    searchInput.addEventListener('input', () => {
      searchQuery = searchInput.value;
      renderGearList(getActiveItems());
    });

    categoryTabsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-cat]');
      if (!btn) return;
      activeCategory = btn.dataset.cat;
      renderAll();
    });

    gearListEl.addEventListener('click', (e) => {
      const el = e.target.closest('[data-action]');
      if (!el) return;
      const id = el.dataset.id;
      const action = el.dataset.action;
      const item = getActiveItems().find((i) => i.id === id);
      if (!item) return;

      if (action === 'toggle-include') {
        if (state.excludedIds.includes(id)) {
          state.excludedIds = state.excludedIds.filter((x) => x !== id);
        } else {
          state.excludedIds.push(id);
          state.packedIds = state.packedIds.filter((x) => x !== id);
        }
      } else if (action === 'toggle-packed') {
        if (state.packedIds.includes(id)) {
          state.packedIds = state.packedIds.filter((x) => x !== id);
        } else {
          state.packedIds.push(id);
        }
      } else if (action === 'inc-qty') {
        state.qtyOverrides[id] = Math.min(30, getItemQty(item) + 1);
      } else if (action === 'dec-qty') {
        state.qtyOverrides[id] = Math.max(1, getItemQty(item) - 1);
      } else if (action === 'delete-custom') {
        state.customItems = state.customItems.filter((c) => c.id !== id);
        state.packedIds = state.packedIds.filter((x) => x !== id);
        state.excludedIds = state.excludedIds.filter((x) => x !== id);
        showToast('Власну річ видалено', 'info');
      }
      persist();
      renderAll();
    });

    customForm.addEventListener('submit', (e) => {
      e.preventDefault();
      customError.classList.add('hidden');
      const name = document.getElementById('custom-name').value.trim();
      const weightRaw = document.getElementById('custom-weight').value.trim();
      const priceRaw = document.getElementById('custom-price').value.trim() || '0';
      const category = document.getElementById('custom-category').value;

      const weightG = Number(weightRaw);
      const priceUah = Number(priceRaw);

      if (name.length < 2 || name.length > 60) {
        customError.textContent = 'Вкажіть назву речі від 2 до 60 символів.';
        customError.classList.remove('hidden');
        return;
      }
      if (!Number.isFinite(weightG) || weightG <= 0 || weightG > 20000) {
        customError.textContent = 'Вага має бути числом від 1 до 20 000 грамів.';
        customError.classList.remove('hidden');
        return;
      }
      if (!Number.isFinite(priceUah) || priceUah < 0 || priceUah > 100000) {
        customError.textContent = 'Ціна має бути числом від 0 до 100 000 грн.';
        customError.classList.remove('hidden');
        return;
      }

      state.customItems.push({
        id: `custom_${Date.now()}`,
        name,
        category,
        weightG: Math.round(weightG),
        priceUah: Math.round(priceUah),
        perDay: false,
        essential: false,
        note: 'Додано вручну'
      });

      customForm.reset();
      persist();
      renderAll();
      showToast(`Додано: ${name}`, 'success');
    });

    document.getElementById('btn-pack-all').addEventListener('click', () => {
      const includedIds = getActiveItems().filter((i) => !state.excludedIds.includes(i.id)).map((i) => i.id);
      const allPacked = includedIds.length > 0 && includedIds.every((id) => state.packedIds.includes(id));
      state.packedIds = allPacked ? [] : includedIds;
      persist();
      renderAll();
      showToast(allPacked ? 'Позначки пакування знято' : 'Усі активні речі відмічено як спаковані!', 'success');
    });

    document.getElementById('btn-reset-builder').addEventListener('click', () => {
      state = { ...defaultState };
      persist();
      renderSelectOptions();
      renderAll();
      showToast('Конструктор скинуто до стандартних налаштувань', 'info');
    });

    document.getElementById('btn-print-list').addEventListener('click', () => window.print());

    document.getElementById('btn-copy-list').addEventListener('click', async () => {
      const trip = appData.tripTypes.find((t) => t.id === state.tripType);
      const included = getActiveItems().filter((i) => !state.excludedIds.includes(i.id));
      const lines = [
        `🎒 Пластовий наплічник — ${trip ? trip.label : ''} (${state.days} дн.)`,
        `Загальна вага: ${document.getElementById('total-weight-kg').textContent}`,
        `Орієнтовний бюджет: ${document.getElementById('total-budget').textContent}`,
        '',
        ...included.map((i) => {
          const mark = state.packedIds.includes(i.id) ? '[✓]' : '[ ]';
          return `${mark} ${i.name} × ${getItemQty(i)} (${formatWeight(i.weightG * getItemQty(i))})`;
        })
      ];
      try {
        await navigator.clipboard.writeText(lines.join('\n'));
        showToast('Список скопійовано у буфер обміну!', 'success');
      } catch {
        showToast('Браузер не дозволив копіювання — скористайтеся кнопкою «Друк».', 'error');
      }
    });

    document.addEventListener('plast:themechange', () => {
      updateSummaryAndChart(getActiveItems());
    });
  }

  try {
    appData = await fetchData();
    document.getElementById('custom-category').innerHTML = appData.categories
      .map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.label)}</option>`)
      .join('');
    applyUrlPreset();
    renderSelectOptions();
    renderAll();
    bindEvents();
  } catch {
    showDataError(gearListEl);
  }
});
document.addEventListener('DOMContentLoaded', async () => {
  const STORAGE_KEY = 'plast_safety_v1';
  const { escapeHtml, fetchData, safeGetStorage, safeSetStorage, showToast, showDataError } = window.PlastApp;

  const listEl = document.getElementById('safety-checklist');
  const progressText = document.getElementById('safety-progress-text');
  const progressBar = document.getElementById('safety-progress-bar');

  let checkedIds = safeGetStorage(STORAGE_KEY, []);
  let items = [];

  function renderChecklist() {
    const done = items.filter((i) => checkedIds.includes(i.id)).length;
    const pct = items.length ? Math.round((done / items.length) * 100) : 0;
    progressText.textContent = `${done} з ${items.length} (${pct}%)`;
    progressBar.style.width = `${pct}%`;

    listEl.innerHTML = items.map((item) => {
      const checked = checkedIds.includes(item.id);
      return `
        <li class="surface-card flex items-start gap-3 p-4 rounded-xl border-l-4 transition ${checked ? 'border-l-emerald-500 opacity-85' : 'border-l-amber-500'}">
          <input type="checkbox" id="chk-${escapeHtml(item.id)}" data-safety-id="${escapeHtml(item.id)}"
            ${checked ? 'checked' : ''}
            class="mt-1 h-4 w-4 rounded accent-[#225435] cursor-pointer shrink-0">
          <label for="chk-${escapeHtml(item.id)}" class="cursor-pointer">
            <span class="block text-sm font-bold ${checked ? 'line-through text-muted' : 'text-main'}">${escapeHtml(item.title)}</span>
            <span class="block text-xs text-sub mt-0.5">${escapeHtml(item.detail)}</span>
          </label>
        </li>
      `;
    }).join('');
  }

  document.querySelectorAll('.accordion-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      const panel = document.getElementById(btn.getAttribute('aria-controls'));
      btn.setAttribute('aria-expanded', String(!expanded));
      panel.classList.toggle('hidden', expanded);
      const arrow = btn.querySelector('.accordion-arrow');
      if (arrow) arrow.style.transform = expanded ? 'rotate(0deg)' : 'rotate(180deg)';
    });
  });

  listEl.addEventListener('change', (e) => {
    const input = e.target.closest('input[data-safety-id]');
    if (!input) return;
    const id = input.dataset.safetyId;
    if (input.checked) {
      if (!checkedIds.includes(id)) checkedIds.push(id);
    } else {
      checkedIds = checkedIds.filter((x) => x !== id);
    }
    safeSetStorage(STORAGE_KEY, checkedIds);
    renderChecklist();
  });

  document.getElementById('btn-reset-safety').addEventListener('click', () => {
    checkedIds = [];
    safeSetStorage(STORAGE_KEY, checkedIds);
    renderChecklist();
    showToast('Чекліст перед виїздом очищено', 'info');
  });

  try {
    const data = await fetchData();
    items = data.safetyChecklist;
    renderChecklist();
  } catch {
    showDataError(listEl);
  }
});
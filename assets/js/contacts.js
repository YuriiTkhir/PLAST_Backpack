document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'plast_requests_v1';
  const { escapeHtml, safeGetStorage, safeSetStorage, showToast } = window.PlastApp;

  const form = document.getElementById('contact-form');
  const nameInput = document.getElementById('contact-name');
  const phoneInput = document.getElementById('contact-phone');
  const emailInput = document.getElementById('contact-email');
  const campSelect = document.getElementById('contact-camp');
  const msgInput = document.getElementById('contact-message');
  const consentInput = document.getElementById('contact-consent');
  const successBox = document.getElementById('form-success');
  const savedSection = document.getElementById('saved-requests-section');
  const savedList = document.getElementById('saved-requests-list');

  const nameRegex = /^[А-Яа-яІіЇїЄєҐґA-Za-z'\-ʼ\s]{2,60}$/;
  const phoneRegex = /^\+380 \(\d{2}\) \d{3}-\d{2}-\d{2}$/;
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  const params = new URLSearchParams(window.location.search);
  const preCamp = params.get('camp');
  if (preCamp) {
    const exists = Array.from(campSelect.options).some((opt) => opt.value === preCamp);
    if (!exists) {
      const opt = document.createElement('option');
      opt.value = preCamp;
      opt.textContent = preCamp;
      campSelect.appendChild(opt);
    }
    campSelect.value = preCamp;
  }

  function formatUaPhone(raw) {
    let digits = raw.replace(/\D/g, '');
    if (digits.startsWith('380')) digits = digits.slice(3);
    else if (digits.startsWith('0')) digits = digits.slice(1);
    digits = digits.slice(0, 9);

    if (digits.length === 0) return '';
    let result = '+380 (';
    result += digits.slice(0, 2);
    if (digits.length >= 2) result += ') ';
    if (digits.length > 2) result += digits.slice(2, 5);
    if (digits.length > 5) result += `-${digits.slice(5, 7)}`;
    if (digits.length > 7) result += `-${digits.slice(7, 9)}`;
    return result;
  }

  function setError(id, input, message) {
    const errEl = document.getElementById(id);
    if (message) {
      errEl.textContent = message;
      errEl.classList.remove('hidden');
      input.style.borderColor = '#dc2626';
      input.setAttribute('aria-invalid', 'true');
      return false;
    }
    errEl.textContent = '';
    errEl.classList.add('hidden');
    input.style.borderColor = '';
    input.setAttribute('aria-invalid', 'false');
    return true;
  }

  function validateField(field) {
    if (field === 'name') {
      return setError('err-name', nameInput, nameRegex.test(nameInput.value.trim()) ? '' : 'Введіть коректне ім’я та прізвище (літери, мінімум 2 символи).');
    }
    if (field === 'phone') {
      return setError('err-phone', phoneInput, phoneRegex.test(phoneInput.value.trim()) ? '' : 'Формат телефону: +380 (XX) XXX-XX-XX');
    }
    if (field === 'email') {
      return setError('err-email', emailInput, emailRegex.test(emailInput.value.trim()) ? '' : 'Введіть коректну електронну пошту (наприклад, olena@example.com).');
    }
    if (field === 'message') {
      const len = msgInput.value.trim().length;
      return setError('err-message', msgInput, len >= 10 && len <= 1000 ? '' : 'Повідомлення має містити від 10 до 1000 символів.');
    }
    if (field === 'consent') {
      return setError('err-consent', consentInput, consentInput.checked ? '' : 'Підтвердіть згоду на локальне збереження демо-заявки.');
    }
    return true;
  }

  function renderSavedRequests() {
    const items = safeGetStorage(STORAGE_KEY, []);
    savedSection.classList.toggle('hidden', items.length === 0);
    savedList.innerHTML = items.slice().reverse().map((r) => `
      <li class="surface-card p-4 rounded-xl border-l-4 border-l-[#d4a017] text-sm">
        <div class="flex flex-wrap justify-between gap-2 mb-1">
          <span class="font-bold text-main">${escapeHtml(r.name)}</span>
          <span class="text-xs text-muted">${escapeHtml(r.createdAt)}</span>
        </div>
        <p class="text-xs font-semibold text-accent mb-1">${escapeHtml(r.camp)} · ${escapeHtml(r.phone)} · ${escapeHtml(r.email)}</p>
        <p class="text-sub">${escapeHtml(r.message)}</p>
      </li>
    `).join('');
  }

  phoneInput.addEventListener('input', () => {
    phoneInput.value = formatUaPhone(phoneInput.value);
    if (phoneInput.getAttribute('aria-invalid') === 'true') validateField('phone');
  });

  nameInput.addEventListener('blur', () => validateField('name'));
  phoneInput.addEventListener('blur', () => validateField('phone'));
  emailInput.addEventListener('blur', () => validateField('email'));
  msgInput.addEventListener('blur', () => validateField('message'));
  consentInput.addEventListener('change', () => validateField('consent'));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    successBox.classList.add('hidden');

    const results = ['name', 'phone', 'email', 'message', 'consent'].map(validateField);
    if (results.includes(false)) {
      showToast('Перевірте підсвічені поля форми.', 'error');
      return;
    }

    const entry = {
      name: nameInput.value.trim(),
      phone: phoneInput.value.trim(),
      email: emailInput.value.trim(),
      camp: campSelect.value,
      message: msgInput.value.trim(),
      createdAt: new Date().toLocaleString('uk-UA')
    };

    const existing = safeGetStorage(STORAGE_KEY, []);
    existing.push(entry);
    safeSetStorage(STORAGE_KEY, existing);

    form.reset();
    successBox.classList.remove('hidden');
    renderSavedRequests();
    showToast('Демо-заявку перевірено та збережено локально!', 'success');
  });

  document.getElementById('btn-clear-requests').addEventListener('click', () => {
    safeSetStorage(STORAGE_KEY, []);
    renderSavedRequests();
    showToast('Історію заявок очищено', 'info');
  });

  renderSavedRequests();
});
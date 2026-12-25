(() => {
  const { parseAddress, parseAddressList, loadRules } = globalThis.AutoBcc;

  const t = chrome.i18n.getMessage;

  const form = document.getElementById('form');
  const list = document.getElementById('rules');
  const status = document.getElementById('status');
  const template = document.getElementById('rule');

  /** data-i18n="key" translates the text; data-i18n-<attribute>="key" translates that attribute. */
  function localize(root) {
    for (const element of root.querySelectorAll('*')) {
      if (element.dataset.i18n) element.textContent = t(element.dataset.i18n);
      for (const attribute of ['placeholder', 'title', 'aria-label']) {
        const key = element.getAttribute(`data-i18n-${attribute}`);
        if (key) element.setAttribute(attribute, t(key));
      }
    }
  }

  function addRow({ from, bcc } = { from: '', bcc: [] }) {
    const row = template.content.firstElementChild.cloneNode(true);
    row.querySelector('[name="from"]').value = from;
    row.querySelector('[name="bcc"]').value = bcc.join(', ');
    row.querySelector('.remove').addEventListener('click', () => row.remove());
    list.append(row);
    return row;
  }

  /** Reads the form and flags invalid fields. Completely empty rows are ignored. */
  function readRules() {
    const rules = [];
    let isValid = true;
    for (const row of list.children) {
      const fromInput = row.querySelector('[name="from"]');
      const bccInput = row.querySelector('[name="bcc"]');
      const isEmpty = !fromInput.value.trim() && !bccInput.value.trim();
      const from = parseAddress(fromInput.value);
      const { valid: bcc, invalid } = parseAddressList(bccInput.value);
      const isBccValid = bcc.length > 0 && invalid.length === 0;
      fromInput.setAttribute('aria-invalid', String(!isEmpty && !from));
      bccInput.setAttribute('aria-invalid', String(!isEmpty && !isBccValid));
      if (isEmpty) continue;
      if (from && isBccValid) rules.push({ from, bcc });
      else isValid = false;
    }
    return isValid ? rules : null;
  }

  document.getElementById('add').addEventListener('click', () => {
    addRow().querySelector('[name="from"]').focus();
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const rules = readRules();
    if (!rules) {
      status.textContent = t('statusInvalid');
      return;
    }
    try {
      await chrome.storage.sync.set({ rules });
      status.textContent = t('statusSaved');
    } catch (error) {
      status.textContent = t('statusSaveFailed', [error.message]);
    }
  });

  document.documentElement.lang = t('languageCode');
  localize(document);
  localize(template.content);
  loadRules().then((rules) => {
    if (rules.length) rules.forEach((rule) => addRow(rule));
    else addRow();
  });
})();

// Watches Gmail compose windows and fills in the Bcc field based on the From address.
(() => {
  const { parseAddress, bccFor, loadRules } = globalThis.AutoBcc;

  // Everything that depends on Gmail's DOM is here: check this first if the extension stops working
  // after a Gmail update.
  const SELECTORS = {
    from: 'input[name="from"]',
    bccField: 'div[name="bcc"]',
    bccInput: 'div[name="bcc"] input, div[name="bcc"] textarea',
    bccLink: 'span.pB', // “Bcc” link to the right of the To field
    collapsedRecipients: '.aoD.hl', // recipient summary, collapsed in replies
    chip: '[role="option"][data-hovercard-id]',
    chipRemove: '.afX',
  };
  const TIMEOUT_MS = 3000;

  let rules = [];

  const isVisible = (element) => Boolean(element) && element.offsetParent !== null;

  /** Waits until `check` returns a truthy value. Returns null after TIMEOUT_MS. */
  async function until(check) {
    const deadline = Date.now() + TIMEOUT_MS;
    for (;;) {
      const result = check();
      if (result) return result;
      if (Date.now() > deadline) return null;
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
  }

  function findChips(form, field) {
    return [...form.querySelectorAll(`div[name="${field}"] ${SELECTORS.chip}`)];
  }

  const chipAddress = (chip) => parseAddress(chip.getAttribute('data-hovercard-id'));

  function hasRecipient(form, address, fields = ['to', 'cc', 'bcc']) {
    return fields.some((field) => findChips(form, field).some((chip) => chipAddress(chip) === address));
  }

  /** Gmail only creates the Bcc input on the first click on the “Bcc” link. */
  async function openBccInput(form) {
    const existing = form.querySelector(SELECTORS.bccInput);
    if (existing) return existing;

    const link = await until(() => {
      const candidate = form.querySelector(SELECTORS.bccLink);
      if (isVisible(candidate)) return candidate;
      form.querySelector(SELECTORS.collapsedRecipients)?.focus();
      return isVisible(candidate) ? candidate : null;
    });
    link?.click();
    return until(() => form.querySelector(SELECTORS.bccInput));
  }

  async function addBcc(form, address) {
    const input = await openBccInput(form);
    if (!input) return false;
    input.value = address;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Enter',
        code: 'Enter',
        keyCode: 13,
        which: 13,
        bubbles: true,
        cancelable: true,
      }),
    );
    return Boolean(await until(() => hasRecipient(form, address, ['bcc'])));
  }

  function removeBcc(form, address) {
    for (const chip of findChips(form, 'bcc')) {
      if (chipAddress(chip) === address) chip.querySelector(SELECTORS.chipRemove)?.click();
    }
  }

  /** Opening the Bcc field moves the focus: put it back, with the caret, where it was. */
  function rememberFocus() {
    const element = document.activeElement;
    const selection = document.getSelection();
    const range =
      element?.isContentEditable && selection.rangeCount ? selection.getRangeAt(0).cloneRange() : null;
    return () => {
      if (!element?.isConnected || element === document.activeElement) return;
      element.focus({ preventScroll: true });
      if (range) {
        selection.removeAllRanges();
        selection.addRange(range);
      }
    };
  }

  /** A silent failure would let the user believe the copy was sent, so show it on screen. */
  function warn(addresses) {
    const banner = document.createElement('div');
    banner.setAttribute('role', 'alert');
    banner.textContent = chrome.i18n.getMessage('addFailed', [addresses.join(', ')]);
    banner.style.cssText =
      'position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:2147483647;' +
      'padding:12px 20px;border-radius:8px;background:#b3261e;color:#fff;font:14px/1.4 sans-serif;' +
      'box-shadow:0 2px 8px rgba(0,0,0,.3)';
    document.body.append(banner);
    setTimeout(() => banner.remove(), 10000);
  }

  /** Only acts on the first run and when From changes: a Bcc removed by hand is not added back. */
  async function applyRules(form, state) {
    const from = parseAddress(form.querySelector(SELECTORS.from)?.value);
    if (!from || from === state.from) return;
    const isFirstRun = state.from === null;
    state.from = from;

    const wanted = bccFor(rules, from);
    if (isFirstRun) {
      // Reopened draft: Bcc addresses already set by the rule stay managed by the extension.
      for (const address of wanted) {
        if (hasRecipient(form, address, ['bcc'])) state.added.add(address);
      }
    }

    const obsolete = [...state.added].filter((address) => !wanted.includes(address));
    const missing = wanted.filter((address) => !hasRecipient(form, address));
    if (!obsolete.length && !missing.length) return;

    const restoreFocus = rememberFocus();
    for (const address of obsolete) {
      removeBcc(form, address);
      state.added.delete(address);
    }
    const failed = [];
    for (const address of missing) {
      if (await addBcc(form, address)) state.added.add(address);
      else failed.push(address);
    }
    if (!form.isConnected) return;
    restoreFocus();
    if (failed.length) warn(failed);
  }

  const seen = new WeakSet();

  function watchCompose(fromInput) {
    const form = fromInput.closest('form');
    if (!form || seen.has(form) || !form.querySelector(SELECTORS.bccField)) return;
    seen.add(form);

    const state = { from: null, added: new Set() };
    let queue = Promise.resolve();
    const run = () => {
      queue = queue
        .then(() => applyRules(form, state))
        .catch((error) => console.error('[Auto Bcc]', error));
    };
    new MutationObserver(run).observe(fromInput, { attributes: true, attributeFilter: ['value'] });
    run();
  }

  let scanScheduled = false;
  function scheduleScan() {
    if (scanScheduled) return;
    scanScheduled = true;
    setTimeout(() => {
      scanScheduled = false;
      document.querySelectorAll(SELECTORS.from).forEach(watchCompose);
    }, 100);
  }

  async function start() {
    rules = await loadRules();
    chrome.storage.onChanged.addListener((changes) => {
      if (changes.rules) rules = changes.rules.newValue ?? [];
    });
    new MutationObserver(scheduleScan).observe(document.body, { childList: true, subtree: true });
    scheduleScan();
  }

  start();
})();

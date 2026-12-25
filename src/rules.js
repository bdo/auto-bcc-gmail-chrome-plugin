// “From address → Bcc addresses” rules, shared by the content script and the options page.
(() => {
  const EMAIL = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/;

  /** “Name <a@b.c>” or “a@b.c” → “a@b.c” in lower case, or null if it is not an address. */
  function parseAddress(text) {
    const value = String(text ?? '').trim();
    const address = (value.match(/<([^<>]*)>\s*$/)?.[1] ?? value).trim().toLowerCase();
    return EMAIL.test(address) ? address : null;
  }

  /** Splits a list separated by commas, semicolons or line breaks. */
  function parseAddressList(text) {
    const parts = String(text ?? '').split(/[,;\n]/).map((part) => part.trim()).filter(Boolean);
    const valid = [];
    const invalid = [];
    for (const part of parts) {
      const address = parseAddress(part);
      if (!address) invalid.push(part);
      else if (!valid.includes(address)) valid.push(address);
    }
    return { valid, invalid };
  }

  function bccFor(rules, from) {
    const sender = parseAddress(from);
    if (!sender) return [];
    return [...new Set(rules.filter((rule) => rule.from === sender).flatMap((rule) => rule.bcc))];
  }

  async function loadRules() {
    const { rules } = await chrome.storage.sync.get({ rules: [] });
    return rules;
  }

  const api = { parseAddress, parseAddressList, bccFor, loadRules };
  if (typeof module !== 'undefined') module.exports = api;
  else globalThis.AutoBcc = api;
})();

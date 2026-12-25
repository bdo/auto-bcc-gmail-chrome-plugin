const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const loadLocale = (locale) => JSON.parse(read(`_locales/${locale}/messages.json`));

const reference = loadLocale(JSON.parse(read('manifest.json')).default_locale);

for (const locale of fs.readdirSync(path.join(root, '_locales'))) {
  test(`${locale}: same keys and placeholders as the default locale`, () => {
    const messages = loadLocale(locale);
    assert.deepEqual(Object.keys(messages).sort(), Object.keys(reference).sort());
    for (const [key, { message, placeholders }] of Object.entries(messages)) {
      assert.ok(message.trim(), key);
      assert.deepEqual(placeholders, reference[key].placeholders, key);
      for (const name of Object.keys(placeholders ?? {})) {
        assert.ok(message.includes(`$${name.toUpperCase()}$`), key);
      }
    }
  });
}

test('every key in use exists', () => {
  const patterns = {
    'manifest.json': /__MSG_(\w+)__/g,
    'src/options.html': /data-i18n(?:-[\w-]+)?="(\w+)"/g,
    'src/options.js': /\bt\('(\w+)'/g,
    'src/content.js': /getMessage\('(\w+)'/g,
  };
  for (const [file, pattern] of Object.entries(patterns)) {
    const keys = [...read(file).matchAll(pattern)].map((match) => match[1]);
    assert.ok(keys.length, file);
    for (const key of keys) assert.ok(reference[key], `${file}: ${key}`);
  }
});

test('names and descriptions fit the Chrome Web Store limits', () => {
  for (const locale of fs.readdirSync(path.join(root, '_locales'))) {
    const { extensionName, extensionDescription } = loadLocale(locale);
    assert.ok(extensionName.message.length <= 75, locale);
    assert.ok(extensionDescription.message.length <= 132, locale);
  }
});

const test = require('node:test');
const assert = require('node:assert/strict');
const { parseAddress, parseAddressList, bccFor } = require('../src/rules.js');

test('parseAddress accepts an address with or without a name', () => {
  assert.equal(parseAddress(' Me@Example.com '), 'me@example.com');
  assert.equal(parseAddress('First Last <Me@Example.com>'), 'me@example.com');
  assert.equal(parseAddress('not an address'), null);
  assert.equal(parseAddress(''), null);
  assert.equal(parseAddress(undefined), null);
});

test('parseAddressList splits, removes duplicates and reports invalid entries', () => {
  assert.deepEqual(parseAddressList('a@example.com; C <c@example.com>, A@example.com, oops'), {
    valid: ['a@example.com', 'c@example.com'],
    invalid: ['oops'],
  });
});

test('bccFor only applies to the matching From address', () => {
  const rules = [{ from: 'team@example.com', bcc: ['archive@example.com'] }];
  assert.deepEqual(bccFor(rules, 'team@example.com'), ['archive@example.com']);
  assert.deepEqual(bccFor(rules, 'Team <TEAM@example.com>'), ['archive@example.com']);
  assert.deepEqual(bccFor(rules, 'me@example.com'), []);
  assert.deepEqual(bccFor([], 'team@example.com'), []);
});

test('bccFor merges several rules for the same address', () => {
  const rules = [
    { from: 'a@example.com', bcc: ['x@example.com'] },
    { from: 'a@example.com', bcc: ['x@example.com', 'z@example.com'] },
  ];
  assert.deepEqual(bccFor(rules, 'a@example.com'), ['x@example.com', 'z@example.com']);
});

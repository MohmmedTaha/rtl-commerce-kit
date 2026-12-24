import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeDigits, parseQuantity, normalizeSearch, matchesSearch, formatMoney, setCartItem, cartTotals } from '../src/commerce.js';

test('Arabic and Persian decimal digits', () => assert.equal(normalizeDigits('١٢۳٤٥'), '12345'));
test('quantities accept local digits and explicit bounds', () => {
  assert.equal(parseQuantity(' ۰۷ '), 7);
  assert.equal(parseQuantity('١٢', { max: 10 }), null);
  assert.equal(parseQuantity('٠', { min: 1 }), null);
});
test('invalid quantity representations fail closed', () => {
  for (const value of ['', '-1', '1.5', '1e1', '100', 'Infinity', '99999999999999999'])
    assert.equal(parseQuantity(value), null);
  assert.throws(() => parseQuantity(2, { min: 5, max: 3 }), RangeError);
});
test('Arabic search tolerates diacritics, tatweel and common alef variants', () => {
  assert.equal(normalizeSearch('  إِبْرَاهِيــم ١٢ '), 'ابراهيم 12');
  assert.equal(matchesSearch('قَهْوَة عربية ٢٥٠ غرام', 'عربية 250'), true);
  assert.equal(matchesSearch('شاي أخضر', 'قهوة'), false);
});
test('money preserves locale and ISO currency minor-unit precision', () => {
  assert.equal(formatMoney(12345, { locale: 'en-US', currency: 'USD' }), '$123.45');
  assert.equal(formatMoney(500, { locale: 'en-US', currency: 'JPY' }), '¥500');
  assert.throws(() => formatMoney(1.5), TypeError);
});
test('cart is immutable and computes integer totals', () => {
  const old = [];
  const updated = setCartItem(old, { id: 'one', price: 1550 }, '٣');
  assert.deepEqual(old, []);
  assert.deepEqual(cartTotals(updated), { units: 3, subtotal: 4650 });
  assert.deepEqual(setCartItem(updated, { id: 'one', price: 1550 }, 0), []);
});
test('reject malformed and overflowing cart data', () => {
  assert.throws(() => setCartItem([], { id: 'a', price: -1 }, 1), TypeError);
  assert.throws(() => cartTotals([{ price: Number.MAX_SAFE_INTEGER, quantity: 2 }]), RangeError);
});

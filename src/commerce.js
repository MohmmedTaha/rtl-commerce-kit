/** Convert common Arabic and Persian decimal digits without changing other characters. */
export function normalizeDigits(value) {
  return String(value).replace(/[٠-٩۰-۹]/g, digit =>
    String(digit.charCodeAt(0) - (digit >= '۰' ? 0x06f0 : 0x0660)));
}

/** Parse a whole non-negative quantity; reject fractions, exponent notation and unsafe integers. */
export function parseQuantity(input, { min = 0, max = 99 } = {}) {
  if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max) || min < 0 || max < min)
    throw new RangeError('Invalid quantity bounds');
  const value = normalizeDigits(input).trim();
  if (!/^\d+$/.test(value)) return null;
  const n = Number(value);
  return Number.isSafeInteger(n) && n >= min && n <= max ? n : null;
}

/** Format integer minor units; respects the requested currency's decimal precision. */
export function formatMoney(minorUnits, { locale = 'ar-SA', currency = 'SAR' } = {}) {
  if (!Number.isSafeInteger(minorUnits)) throw new TypeError('Expected integer minor units');
  const formatter = new Intl.NumberFormat(locale, { style: 'currency', currency });
  const decimals = formatter.resolvedOptions().maximumFractionDigits;
  return formatter.format(minorUnits / 10 ** decimals);
}

/** Match common Arabic spelling variants without treating unrelated letters as identical. */
export function normalizeSearch(text) {
  return normalizeDigits(text).normalize('NFKC').toLocaleLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .trim().replace(/\s+/g, ' ');
}

export function matchesSearch(text, query) {
  const target = normalizeSearch(text);
  return normalizeSearch(query).split(' ').filter(Boolean).every(token => target.includes(token));
}

/** Return a new cart. A quantity of 0 removes the entry. IDs are strings; price is in minor units. */
export function setCartItem(cart, item, quantity) {
  const parsed = parseQuantity(quantity);
  if (parsed === null || typeof item?.id !== 'string' || !item.id ||
      !Number.isSafeInteger(item.price) || item.price < 0)
    throw new TypeError('Invalid cart item or quantity');
  const next = cart.filter(line => line.id !== item.id);
  return parsed ? [...next, { ...item, quantity: parsed }] : next;
}

export function cartTotals(cart) {
  return cart.reduce((total, item) => {
    if (!Number.isSafeInteger(item.price) || item.price < 0 ||
        parseQuantity(item.quantity, { min: 1 }) === null)
      throw new TypeError('Invalid cart line');
    const quantity = Number(normalizeDigits(item.quantity));
    const units = total.units + quantity;
    const subtotal = total.subtotal + item.price * quantity;
    if (!Number.isSafeInteger(subtotal) || !Number.isSafeInteger(units)) throw new RangeError('Cart total overflow');
    return { units, subtotal };
  }, { units: 0, subtotal: 0 });
}

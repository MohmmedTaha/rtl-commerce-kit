# RTL Commerce Kit

A small, dependency-free toolkit for bilingual Arabic/English storefronts. Version 0.1.0 is an early-stage release, built to address directionality, localized quantities, Arabic search, and currency formatting in commerce interfaces.

## What is included?

- Normalize Arabic-Indic and Persian digits in quantity inputs.
- Search Arabic text across common alef variants, diacritics and tatweel.
- Format integer minor currency units with the browser's Intl API.
- Immutable cart updates and integer totals.
- Responsive direction-neutral CSS components using logical properties.
- A runnable bilingual demo with live search, quantity controls, a dialog cart, keyboard focus styling and status announcements.
- Seven automated tests using Node's built-in test runner.

## Run locally

Requires Node.js 20 or newer. No third-party packages are required.

    npm test
    npm run demo

Open http://127.0.0.1:4173 and toggle Arabic/English. The demo uses fictional product data; it does not connect to a store, collect data, process payments or place orders.

## Example

```js
import { parseQuantity, formatMoney, matchesSearch, setCartItem, cartTotals } from './src/commerce.js';

const quantity = parseQuantity('٣');
const cart = setCartItem([], { id: 'coffee', price: 3200 }, quantity);
console.log(formatMoney(cartTotals(cart).subtotal, { currency: 'SAR' })); 
console.log(matchesSearch('قَهْوَة ٢٥٠ غرام', 'قهوة 250'));
```

Load src/commerce.css and set the document's lang and dir attributes to match the interface language. See demo/index.html for component markup.

## Scope and limitations

This is a starter toolkit, not a complete commerce platform. Prices are represented in integer minor currency units. Quantity validation is client-side only; real checkout requires server-side validation. Arabic search normalization is deliberately conservative and is not a linguistic stemmer. The demo has not been independently certified for accessibility.

## Roadmap

- Add browser-based keyboard and RTL regression tests.
- Extend currency and localized numeral test coverage.
- Document integrations for independent storefronts.
- Collect feedback and accept community contributions.

## العربية

مجموعة أدوات مفتوحة المصدر للمطورين الذين يعملون على واجهات المتاجر العربية والإنجليزية. تدعم الأرقام العربية والفارسية، والبحث العربي المبسط، وتنسيق العملات، ومكونات واجهة مرنة للاتجاهين.

المشروع في مرحلة التطوير الأولى. يمكن تشغيل الاختبارات والنموذج التجريبي بالأوامر المذكورة أعلاه.

## Contributing

Open an issue with a reproducible example or submit a small pull request. Include tests for behavior changes, keep the toolkit dependency-free, and avoid adding real customer or store data. Please report suspected security issues privately to the repository owner.

## License

MIT. See LICENSE.

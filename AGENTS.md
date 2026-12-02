# Repository Guidelines

## Stack

Node.js/CommonJS application using Express and body-parser. `server.js` serves the static HTML/CSS/vanilla-JavaScript UI in `public/` and mounts API routers. `lib/store.js` synchronously reads and writes the JSON datastore at `data/db.json`. Configuration is in `config.js`.

## Module Map

- `routes/products.js` — product catalog and active-coupon GET endpoints.
- `routes/orders.js` — order list/get/create/cancel endpoints.
- `routes/customers.js` — customer and Khata-settlement endpoints.
- `routes/reports.js` — dashboard, GST reconciliation, pricing preview, and export endpoints.
- `lib/coupons.js` — coupon normalization, validation, and discounts.
- `lib/dates.js` — date formatting, normalization, and fiscal-year helpers.
- `lib/inventory.js` — product lookup, stock checks, reservations, releases, and summary.
- `lib/invoice.js` — invoice figures and printable HTML rendering.
- `lib/ledger.js` — customer balances, Khata charges, reversals, and settlements.
- `lib/orders.js` — order creation, lookup, cancellation, and listing.
- `lib/pricing.js` — subtotal, discount, and checkout-total calculation.
- `lib/reports.js` — dashboard and invoice-reconciliation calculations.
- `lib/store.js` — JSON read/write and audit-log persistence.
- `lib/tax.js` — GST-rate lookup and CGST/SGST split.

## Commands

- `npm start` — runs `node server.js`.
- `node --test` — runs Node's test runner. No committed test files exist today; `npm test` is not a test runner and intentionally exits with an error.

## Rules

1. Write characterization tests before changing behaviour.
2. Change only the module(s) the ticket is about.
3. Tests never read or write `data/db.json`; use in-memory data.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current Ticket

Invoice totals and GST breakdown do not match what the customer was billed. Code changes are limited to `lib/invoice.js`; use `lib/tax.js` only if it is truly needed. If a characterization test needs a new test file, obtain authorization before adding a file outside that scope.

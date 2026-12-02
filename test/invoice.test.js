var test = require('node:test');
var assert = require('node:assert');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function calculate(order) {
  return {
    invoice: invoice.computeInvoiceFigures(order),
    checkout: pricing.computeTotals(order.items, order.coupon)
  };
}

test('CURRENT BEHAVIOUR: #1001 uses supplied 5% and 12% GST rates without a coupon', function () {
  var order = {
    id: 1001,
    coupon: '',
    items: [
      { name: 'Five percent item', sku: 'RICE-001', hsn: '1006', price: 140, qty: 2, gstRate: 5 },
      { name: 'Twelve percent item', sku: 'GHEE-001', hsn: '0405', price: 165, qty: 2, gstRate: 12 }
    ]
  };
  var result = calculate(order);

  assert.deepStrictEqual(result.invoice, {
    subtotal: 610,
    discount: 0,
    tax: 53.6,
    cgst: 26.8,
    sgst: 26.8,
    total: 663.6,
    rows: [
      { name: 'Five percent item', sku: 'RICE-001', hsn: '1006', qty: 2, price: 140, gstPercent: 5, line: 280, lineTax: 14 },
      { name: 'Twelve percent item', sku: 'GHEE-001', hsn: '0405', qty: 2, price: 165, gstPercent: 12, line: 330, lineTax: 39.6 }
    ]
  });
  assert.strictEqual(result.checkout.tax, 53.6);
  assert.strictEqual(result.checkout.total, 663.6);
});

test('CURRENT BEHAVIOUR: #1002 matches checkout GST and total with SAVE10', function () {
  var order = {
    id: 1002,
    coupon: 'SAVE10',
    items: [
      { name: 'Rice', sku: 'GRN-001', hsn: '1006', price: 640, qty: 1, gstRate: 5 },
      { name: 'Sunflower oil', sku: 'OIL-001', hsn: '1512', price: 190, qty: 2, gstRate: 5 }
    ]
  };
  var result = calculate(order);

  assert.deepStrictEqual(result.invoice, {
    subtotal: 1020,
    discount: 102,
    tax: 45.9,
    cgst: 22.95,
    sgst: 22.95,
    total: 963.9,
    rows: [
      { name: 'Rice', sku: 'GRN-001', hsn: '1006', qty: 1, price: 640, gstPercent: 5, line: 640, lineTax: 28.8 },
      { name: 'Sunflower oil', sku: 'OIL-001', hsn: '1512', qty: 2, price: 190, gstPercent: 5, line: 380, lineTax: 17.1 }
    ]
  });
  assert.strictEqual(result.checkout.discount, 102);
  assert.strictEqual(result.checkout.tax, 45.9);
  assert.strictEqual(result.checkout.total, result.invoice.total);
  assert.strictEqual(result.checkout.tax, result.invoice.tax);
});

test('CURRENT BEHAVIOUR: #1004 matches the capped SAVE10 checkout calculation', function () {
  var order = {
    id: 1004,
    coupon: 'SAVE10',
    items: [
      { name: 'Groundnut oil', sku: 'OIL-002', hsn: '1508', price: 1120, qty: 2, gstRate: 5 }
    ]
  };
  var result = calculate(order);

  assert.deepStrictEqual(result.invoice, {
    subtotal: 2240,
    discount: 150,
    tax: 104.5,
    cgst: 52.25,
    sgst: 52.25,
    total: 2194.5,
    rows: [
      { name: 'Groundnut oil', sku: 'OIL-002', hsn: '1508', qty: 2, price: 1120, gstPercent: 5, line: 2240, lineTax: 104.5 }
    ]
  });
  assert.strictEqual(result.checkout.discount, 150);
  assert.strictEqual(result.checkout.tax, 104.5);
  assert.strictEqual(result.checkout.total, 2194.5);
  assert.strictEqual(result.checkout.total, result.invoice.total);
});

test('CURRENT BEHAVIOUR: #1008 all-18% items without a coupon match checkout totals', function () {
  var order = {
    id: 1008,
    coupon: '',
    items: [
      { name: 'Tea', sku: 'BEV-001', hsn: '0902', price: 140, qty: 1, gstRate: 18 },
      { name: 'Kokum concentrate', sku: 'BEV-003', hsn: '2106', price: 180, qty: 2, gstRate: 18 }
    ]
  };
  var result = calculate(order);

  assert.deepStrictEqual(result.invoice, {
    subtotal: 500,
    discount: 0,
    tax: 90,
    cgst: 45,
    sgst: 45,
    total: 590,
    rows: [
      { name: 'Tea', sku: 'BEV-001', hsn: '0902', qty: 1, price: 140, gstPercent: 18, line: 140, lineTax: 25.2 },
      { name: 'Kokum concentrate', sku: 'BEV-003', hsn: '2106', price: 180, qty: 2, gstPercent: 18, line: 360, lineTax: 64.8 }
    ]
  });
  assert.strictEqual(result.checkout.tax, 90);
  assert.strictEqual(result.checkout.total, result.invoice.total);
});

test('invoice matches checkout totals and GST for #1004 HSN pricing with capped SAVE10', function () {
  var order = {
    id: 1004,
    coupon: 'SAVE10',
    items: [
      { name: 'Groundnut oil', sku: 'OIL-002', hsn: '1508', price: 1120, qty: 2 }
    ]
  };
  var result = calculate(order);

  assert.deepStrictEqual(result.invoice, {
    subtotal: 2240,
    discount: 150,
    tax: 104.5,
    cgst: 52.25,
    sgst: 52.25,
    total: 2194.5,
    rows: [
      { name: 'Groundnut oil', sku: 'OIL-002', hsn: '1508', qty: 2, price: 1120, gstPercent: 5, line: 2240, lineTax: 104.5 }
    ]
  });
  assert.strictEqual(result.invoice.total, result.checkout.total);
  assert.strictEqual(result.invoice.tax, result.checkout.tax);
});

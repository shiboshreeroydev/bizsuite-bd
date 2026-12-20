/* BizSuite BD — Node verification (no dependencies). Run: node tests/run-tests.js */
'use strict';
const assert = require('assert');
const { REGISTRY } = require('../js/registry.js');
const C = require('../js/core.js');

let passed = 0;
function check(name, fn) { fn(); passed++; console.log('  ok - ' + name); }

const EXPECTED = [
  ['construction', 'Construction & Contracting', 'কনস্ট্রাকশন ও ঠিকাদারি'],
  ['retail_pos', 'Retail Shop & POS', 'দোকান ও পিওএস'],
  ['wholesale', 'Wholesale & Distribution', 'পাইকারি ও ডিস্ট্রিবিউশন'],
  ['pharmacy', 'Pharmacy Management', 'ফার্মেসি ম্যানেজমেন্ট'],
  ['farm', 'Farm & Murgi Suite (Poultry, Fish, Dairy, Crop)', 'ফার্ম ও মুরগি ম্যানেজমেন্ট'],
  ['school', 'School, Coaching & Madrasa', 'স্কুল, কোচিং ও মাদ্রাসা'],
  ['manufacturing', 'Manufacturing & Garments', 'ম্যানুফ্যাকচারিং ও গার্মেন্টস'],
  ['restaurant', 'Restaurant & Food', 'রেস্টুরেন্ট ও ফুড'],
  ['rental', 'Rental & Real Estate', 'ভাড়া ও রিয়েল এস্টেট'],
  ['clinic', 'Clinic & Diagnostic Lab', 'ক্লিনিক ও ডায়াগনস্টিক ল্যাব'],
  ['transport', 'Transport & Logistics', 'পরিবহন ও লজিস্টিকস'],
  ['service', 'Service, Repair & Salon', 'সার্ভিস, রিপেয়ার ও সেলুন'],
  ['ngo', 'NGO & Microfinance', 'এনজিও ও ক্ষুদ্রঋণ'],
  ['hotel', 'Hotel & Guest House', 'হোটেল ও গেস্ট হাউস'],
  ['ecommerce', 'E-commerce & Online Orders', 'ই-কমার্স ও অনলাইন অর্ডার'],
];
check('registry has exactly 15 softwares, exact keys/names/order', () => {
  assert.strictEqual(REGISTRY.length, 15);
  EXPECTED.forEach(([key, en, bn], i) => {
    assert.strictEqual(REGISTRY[i].key, key, 'key #' + i);
    assert.strictEqual(REGISTRY[i].en, en, 'en ' + key);
    assert.strictEqual(REGISTRY[i].bn, bn, 'bn ' + key);
  });
});
check('every software has >=5 entities, unique ids, valid fields', () => {
  REGISTRY.forEach((sw) => {
    assert.ok(sw.entities.length >= 5, sw.key);
    const ids = new Set(sw.entities.map((e) => e.id));
    assert.strictEqual(ids.size, sw.entities.length, sw.key + ' duplicate entity');
    sw.entities.forEach((en) => {
      assert.ok(en.fields.length >= 4, sw.key + '/' + en.id);
      en.fields.forEach((fd) => {
        assert.ok(fd.k && fd.label && fd.type, sw.key + '/' + en.id);
        if (fd.type === 'select' || fd.type === 'status')
          assert.ok(Array.isArray(fd.options) && fd.options.length >= 2, sw.key + '/' + en.id + '/' + fd.k);
      });
      if (en.amount) assert.ok(en.fields.some((x) => x.k === en.amount), sw.key + '/' + en.id + ' amount field');
      if (en.due) assert.ok(en.fields.some((x) => x.k === en.due), sw.key + '/' + en.id + ' due field');
    });
  });
});
check('money math: total = subtotal - discount + vat, due, change', () => {
  assert.deepStrictEqual(
    C.moneyTotals({ subtotal: 1000, discount: 100, vat: 50, paid: 700 }),
    { subtotal: 1000, discount: 100, vat: 50, total: 950, paid: 700, due: 250, change: 0 });
  assert.strictEqual(C.moneyTotals({ subtotal: 500, paid: 600 }).change, 100);
  assert.strictEqual(C.moneyTotals({ subtotal: 100, discount: 500 }).total, 0);
});
check('normalizeRecord recomputes typed-in wrong totals', () => {
  const sw = REGISTRY[1], sales = sw.entities.find((e) => e.id === 'sales');
  const r = C.normalizeRecord(sales, { party: 'X', subtotal: 2000, discount: 200, vat: 100, total: 99999, paid: 900, due: 8888 });
  assert.strictEqual(r.total, 1900); assert.strictEqual(r.due, 1000);
});
check('CRUD + validation + search + delete', () => {
  const state = C.emptyState();
  const sw = REGISTRY[1], products = sw.entities.find((e) => e.id === 'products');
  const bad = C.addRecord(state, sw, products, { name: '' });
  assert.strictEqual(bad.ok, false);
  const good = C.addRecord(state, sw, products, { name: 'Rice 25kg', sku: 'R1', price: 1450, cost: 1300, stock: 20, lowStock: 5, status: 'Active' });
  assert.strictEqual(good.ok, true);
  const upd = C.updateRecord(state, sw, products, good.record.id, { stock: 18 });
  assert.strictEqual(upd.record.stock, 18);
  assert.strictEqual(C.searchRecords(state.data.retail_pos.products, 'rice', 'All').length, 1);
  assert.strictEqual(C.searchRecords(state.data.retail_pos.products, 'rice', 'Inactive').length, 0);
  assert.strictEqual(C.deleteRecord(state, sw, products, good.record.id), true);
  assert.strictEqual(state.data.retail_pos.products.length, 0);
});
check('POS sale reduces stock, blocks negative stock', () => {
  const products = [{ id: 'p1', name: 'Oil 5L', price: 850, stock: 3 }, { id: 'p2', name: 'Sugar', price: 120, stock: 10 }];
  const okSale = C.applySale(products, [{ productId: 'p1', qty: 2 }, { productId: 'p2', qty: 5 }]);
  assert.strictEqual(okSale.ok, true); assert.strictEqual(okSale.subtotal, 2300);
  okSale.commit(); assert.strictEqual(products[0].stock, 1); assert.strictEqual(products[1].stock, 5);
  const blocked = C.applySale(products, [{ productId: 'p1', qty: 2 }]);
  assert.strictEqual(blocked.ok, false);
  assert.ok(/Not enough stock/.test(blocked.errors[0]));
  assert.strictEqual(products[0].stock, 1, 'blocked sale must not change stock');
});
check('dashboard reconciles income/expense/due and alerts', () => {
  const state = C.emptyState();
  const sw = REGISTRY[1];
  const en = (id) => sw.entities.find((e) => e.id === id);
  C.addRecord(state, sw, en('products'), { name: 'Tea', price: 200, stock: 2, lowStock: 10, status: 'Active' });
  C.addRecord(state, sw, en('sales'), { date: C.today(), party: 'Rahim', subtotal: 1000, discount: 0, vat: 0, paid: 600, method: 'Cash', status: 'Partial' });
  C.addRecord(state, sw, en('sales'), { date: C.today(), party: 'Ghost', subtotal: 5000, paid: 0, status: 'Cancelled' });
  C.addRecord(state, sw, en('expenses'), { date: C.today(), title: 'Rent', amount: 300, status: 'Paid' });
  const d = C.dashboard(state, sw);
  assert.strictEqual(d.income, 1000); assert.strictEqual(d.expense, 300);
  assert.strictEqual(d.net, 700); assert.strictEqual(d.due, 400);
  assert.ok(d.alerts.some((a) => a.type === 'low-stock'));
  assert.ok(d.alerts.some((a) => a.type === 'due'));
});
check('data separated per software key', () => {
  const state = C.emptyState();
  REGISTRY.forEach((sw) => C.ensureSoftware(state, sw));
  const retail = REGISTRY[1], pharmacy = REGISTRY[3];
  C.addRecord(state, retail, retail.entities[0], { name: 'Only Retail', price: 10, stock: 1, status: 'Active' });
  assert.strictEqual(state.data.retail_pos.products.length, 1);
  assert.strictEqual(state.data.pharmacy.medicines.length, 0);
});
check('CSV export escapes quotes; report totals by module', () => {
  const sw = REGISTRY[1], sales = sw.entities.find((e) => e.id === 'sales');
  const csv = C.toCSV(sales, [{ party: 'A "quoted" shop', total: 100 }]);
  assert.ok(csv.includes('"A ""quoted"" shop"'));
  const state = C.emptyState();
  C.addRecord(state, sw, sales, { date: '2026-12-01', party: 'Rahim', subtotal: 800, paid: 800, status: 'Completed' });
  const rep = C.reportByModule(state, sw, '2026-12-01', '2026-12-31');
  assert.strictEqual(rep.find((r) => r.entity.id === 'sales').income, 800);
  const repOut = C.reportByModule(state, sw, '2027-01-01', '2027-01-31');
  assert.strictEqual(repOut.find((r) => r.entity.id === 'sales').income, 0);
});
check('BDT formatting', () => {
  assert.strictEqual(C.formatBDT(1234567), '৳12,34,567');
});
console.log('\nAll ' + passed + ' checks passed ✅');

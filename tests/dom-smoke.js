/* Headless smoke test: boots js/app.js with a minimal DOM shim (no browser),
   verifies first-run demo seeding across all 15 softwares + initial render.
   This is NOT a real browser click-through. Run: node tests/dom-smoke.js */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

function makeEl() {
  return {
    innerHTML: '', textContent: '', value: '', hidden: false, dataset: {}, style: {},
    classList: { add() {}, remove() {} },
    addEventListener() {}, querySelectorAll: () => [], querySelector: () => null,
    appendChild() {}, remove() {}, focus() {}, setSelectionRange() {}, click() {},
  };
}
const els = {};
const store = {};
const sandbox = {
  console, setTimeout, clearTimeout,
  localStorage: {
    getItem: (k) => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
  },
  document: {
    querySelector: (s) => els[s] || (els[s] = makeEl()),
    querySelectorAll: () => [],
    createElement: () => makeEl(),
    addEventListener() {},
  },
};
sandbox.window = sandbox;
sandbox.self = sandbox;
sandbox.BizRegistry = require('../js/registry.js');
sandbox.BizCore = require('../js/core.js');
vm.createContext(sandbox);
const code = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');
vm.runInContext(code, sandbox, { filename: 'app.js' });

assert.ok(store.bizsuite_bd_v1, 'state saved to localStorage on first run');
const state = JSON.parse(store.bizsuite_bd_v1);
const { REGISTRY } = sandbox.BizRegistry;
let total = 0;
REGISTRY.forEach((sw) => {
  assert.ok(state.data[sw.key], 'data bucket for ' + sw.key);
  sw.entities.forEach((en) => {
    const list = state.data[sw.key][en.id];
    assert.strictEqual(list.length, 2, sw.key + '/' + en.id + ' seeded records');
    list.forEach((r) => assert.strictEqual(r.demo, true, 'seed labelled demo'));
    total += list.length;
  });
  const d = sandbox.BizCore.dashboard(state, sw);
  assert.ok(d.totalRecords > 0 && isFinite(d.income) && isFinite(d.due), sw.key + ' dashboard computes');
});
assert.ok(els['#view'].innerHTML.includes('BizSuite BD'), 'registry home rendered');
assert.ok(els['#sideNav'].innerHTML.includes('কনস্ট্রাকশন'), 'sidebar rendered with Bangla names');
console.log('DOM smoke OK ✅ — app booted, ' + total + ' demo records seeded across 15 softwares, home + sidebar rendered.');

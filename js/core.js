/* BizSuite BD — pure core logic (money, store, dashboard, CSV, POS stock).
   UMD: browser window.BizCore + Node module.exports for tests. No DOM here. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BizCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const num = (v) => { const n = parseFloat(v); return isFinite(n) ? n : 0; };
  const round2 = (n) => Math.round((num(n) + Number.EPSILON) * 100) / 100;
  const uid = () => 'id_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 9);
  const today = () => new Date().toISOString().slice(0, 10);

  function formatBDT(v, currency) {
    const cur = currency || '৳';
    return cur + num(v).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  }
  /* Money rule: total = subtotal - discount + vat ; due = max(total - paid, 0) */
  function moneyTotals(r) {
    const subtotal = num(r.subtotal), discount = num(r.discount), vat = num(r.vat), paid = num(r.paid);
    const total = round2(Math.max(subtotal - discount + vat, 0));
    return { subtotal, discount, vat, total, paid, due: round2(Math.max(total - paid, 0)),
             change: round2(Math.max(paid - total, 0)) };
  }
  /* Fill computed fields of a record from its entity schema. Never trust typed totals. */
  function normalizeRecord(entity, input) {
    const r = Object.assign({}, input);
    entity.fields.forEach((fd) => {
      if (fd.type === 'money' || fd.type === 'number') r[fd.k] = num(r[fd.k]);
      if (typeof r[fd.k] === 'string') r[fd.k] = r[fd.k].trim();
    });
    if ('subtotal' in r && entity.fields.some((x) => x.k === 'total' && x.computed) &&
        entity.fields.some((x) => x.k === 'subtotal')) {
      const t = moneyTotals(r); r.total = t.total; if ('due' in r) r.due = t.due;
    }
    entity.fields.forEach((fd) => {
      if (fd.computed && fd.from) {
        let v = fd.from.reduce((acc, k) => acc * num(r[k]), 1);
        if (fd.percent) v = v / 100;
        r[fd.k] = round2(v);
      }
    });
    return r;
  }
  function validateRecord(entity, r) {
    const errors = [];
    entity.fields.forEach((fd) => {
      const v = r[fd.k];
      if (fd.req && (v === undefined || v === null || String(v).trim() === '' || (fd.type === 'money' && num(v) <= 0)))
        errors.push(fd.label + ' is required');
      if ((fd.type === 'money' || fd.type === 'number') && num(v) < 0)
        errors.push(fd.label + ' cannot be negative');
      if (fd.type === 'phone' && v && !/^[+0-9][0-9\s-]{6,}$/.test(String(v)))
        errors.push(fd.label + ' looks invalid');
      if (fd.k === 'progress' && num(v) > 100) errors.push('Progress % cannot exceed 100');
    });
    return errors;
  }
  /* ---- Store: state = {version, data:{swKey:{entityId:[rec]}}, settings:{swKey:{}}} ---- */
  function emptyState() { return { version: 1, data: {}, settings: {} }; }
  function ensureSoftware(state, sw) {
    if (!state.data[sw.key]) state.data[sw.key] = {};
    sw.entities.forEach((en) => { if (!Array.isArray(state.data[sw.key][en.id])) state.data[sw.key][en.id] = []; });
    if (!state.settings[sw.key]) state.settings[sw.key] = { businessName: '', phone: '', address: '', currency: '৳' };
    return state;
  }
  function addRecord(state, sw, entity, input) {
    ensureSoftware(state, sw);
    const r = normalizeRecord(entity, input);
    const errors = validateRecord(entity, r);
    if (errors.length) return { ok: false, errors };
    r.id = uid(); r.createdAt = new Date().toISOString(); r.updatedAt = r.createdAt;
    state.data[sw.key][entity.id].unshift(r);
    return { ok: true, record: r };
  }
  function updateRecord(state, sw, entity, id, input) {
    ensureSoftware(state, sw);
    const list = state.data[sw.key][entity.id];
    const i = list.findIndex((x) => x.id === id);
    if (i < 0) return { ok: false, errors: ['Record not found'] };
    const r = normalizeRecord(entity, Object.assign({}, list[i], input));
    const errors = validateRecord(entity, r);
    if (errors.length) return { ok: false, errors };
    r.id = id; r.updatedAt = new Date().toISOString();
    list[i] = r;
    return { ok: true, record: r };
  }
  function deleteRecord(state, sw, entity, id) {
    ensureSoftware(state, sw);
    const list = state.data[sw.key][entity.id];
    const i = list.findIndex((x) => x.id === id);
    if (i < 0) return false;
    list.splice(i, 1); return true;
  }
  function searchRecords(records, query, status) {
    const q = String(query || '').trim().toLowerCase();
    return records.filter((r) => {
      if (status && status !== 'All' && r.status !== status) return false;
      if (!q) return true;
      return Object.values(r).some((v) => String(v).toLowerCase().includes(q));
    });
  }
  function sortRecords(records, mode) {
    const arr = records.slice();
    if (mode === 'oldest') arr.sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
    else if (mode === 'amount-desc') arr.sort((a, b) => num(b.total || b.amount) - num(a.total || a.amount));
    else if (mode === 'amount-asc') arr.sort((a, b) => num(a.total || a.amount) - num(b.total || b.amount));
    else arr.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    return arr;
  }
  /* Dashboard computed only from stored records. Cancelled/Returned excluded from income. */
  function dashboard(state, sw) {
    ensureSoftware(state, sw);
    let income = 0, expense = 0, due = 0, totalRecords = 0;
    const counts = {}, recent = [], alerts = [];
    const in30 = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);
    sw.entities.forEach((en) => {
      const list = state.data[sw.key][en.id];
      counts[en.id] = list.length; totalRecords += list.length;
      list.forEach((r) => {
        const dead = r.status === 'Cancelled' || r.status === 'Returned';
        if (!dead && en.amount) {
          if (en.kind === 'income') income += num(r[en.amount]);
          if (en.kind === 'expense') expense += num(r[en.amount]);
        }
        if (!dead && en.due) due += num(r[en.due]);
        recent.push({ entity: en, record: r });
        if (r.stock !== undefined && r.lowStock !== undefined && num(r.stock) <= num(r.lowStock) && r.status !== 'Inactive')
          alerts.push({ type: 'low-stock', text: (r.name || 'Item') + ' — stock ' + num(r.stock) + ' (low level ' + num(r.lowStock) + ')' });
        if (r.expiry && r.expiry <= in30 && num(r.stock) > 0)
          alerts.push({ type: 'expiry', text: (r.name || 'Medicine') + ' — expiry ' + r.expiry + (r.batch ? ' (batch ' + r.batch + ')' : '') });
        if (r.status === 'Overdue') alerts.push({ type: 'overdue', text: (r.member || r.party || r.name || 'Record') + ' — overdue' });
        if (en.due && num(r[en.due]) > 0 && !dead)
          alerts.push({ type: 'due', text: (r.party || r.student || r.member || r.name || en.label) + ' — due ' + formatBDT(r[en.due]) });
      });
    });
    recent.sort((a, b) => String(b.record.createdAt).localeCompare(String(a.record.createdAt)));
    return { income: round2(income), expense: round2(expense), net: round2(income - expense),
             due: round2(due), totalRecords, counts, recent: recent.slice(0, 8),
             alerts: alerts.slice(0, 12) };
  }
  /* POS: items=[{productId,qty}] against product records. Blocks negative stock. */
  function applySale(products, items) {
    const lines = [];
    for (const it of items) {
      const p = products.find((x) => x.id === it.productId);
      if (!p) return { ok: false, errors: ['Product not found'] };
      const qty = num(it.qty);
      if (qty <= 0) return { ok: false, errors: ['Quantity must be more than 0 for ' + p.name] };
      if (qty > num(p.stock))
        return { ok: false, errors: ['Not enough stock for ' + p.name + ' — available ' + num(p.stock) + ', requested ' + qty] };
      lines.push({ product: p, qty, price: num(p.price), lineTotal: round2(qty * num(p.price)) });
    }
    const subtotal = round2(lines.reduce((a, l) => a + l.lineTotal, 0));
    return { ok: true, lines, subtotal,
      commit() { lines.forEach((l) => { l.product.stock = round2(num(l.product.stock) - l.qty); }); } };
  }
  function toCSV(entity, records) {
    const cols = entity.fields.map((x) => x.k);
    const esc = (v) => '"' + String(v === undefined || v === null ? '' : v).replace(/"/g, '""') + '"';
    const head = entity.fields.map((x) => esc(x.label)).join(',');
    const rows = records.map((r) => cols.map((c) => esc(r[c])).join(','));
    return [head].concat(rows).join('\r\n');
  }
  function reportByModule(state, sw, from, to) {
    ensureSoftware(state, sw);
    return sw.entities.map((en) => {
      const list = state.data[sw.key][en.id].filter((r) => {
        const d = r[en.date || 'date'] || (r.createdAt || '').slice(0, 10);
        return (!from || d >= from) && (!to || d <= to);
      });
      let income = 0, expense = 0, due = 0;
      list.forEach((r) => {
        const dead = r.status === 'Cancelled' || r.status === 'Returned';
        if (!dead && en.amount && en.kind === 'income') income += num(r[en.amount]);
        if (!dead && en.amount && en.kind === 'expense') expense += num(r[en.amount]);
        if (!dead && en.due) due += num(r[en.due]);
      });
      return { entity: en, count: list.length, income: round2(income), expense: round2(expense), due: round2(due) };
    });
  }
  return { num, round2, uid, today, formatBDT, moneyTotals, normalizeRecord, validateRecord,
           emptyState, ensureSoftware, addRecord, updateRecord, deleteRecord,
           searchRecords, sortRecords, dashboard, applySale, toCSV, reportByModule };
});

/* BizSuite BD — UI engine. Schema-driven: every screen is generated from
   js/registry.js; all money/store logic lives in js/core.js. */
(function () {
  'use strict';
  const { REGISTRY } = window.BizRegistry;
  const C = window.BizCore;
  const LS_KEY = 'bizsuite_bd_v1';
  const $ = (s) => document.querySelector(s);
  const esc = (v) => String(v === undefined || v === null ? '' : v)
    .replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let state;
  try { state = JSON.parse(localStorage.getItem(LS_KEY)) || C.emptyState(); }
  catch (e) { state = C.emptyState(); }
  if (!state.data) state = C.emptyState();
  REGISTRY.forEach((sw) => C.ensureSoftware(state, sw));

  const nav = { sw: null, tab: 'dashboard', entity: null, q: '', status: 'All', sort: 'newest', homeQ: '' };
  let cart = [];

  function save() { try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) { toast('Storage full — take a JSON backup now.', 'err'); } }
  function toast(msg, kind) {
    const t = document.createElement('div');
    t.className = 'toast ' + (kind || ''); t.textContent = msg;
    $('#toasts').appendChild(t);
    setTimeout(() => t.remove(), 3800);
  }
  const swByKey = (k) => REGISTRY.find((s) => s.key === k);
  const cur = () => (nav.sw ? (state.settings[nav.sw].currency || '৳') : '৳');
  const money = (v) => C.formatBDT(v, cur());
  const recordsOf = (sw, en) => state.data[sw.key][en.id];
  const totalRecordsAll = () => REGISTRY.reduce((a, sw) =>
    a + sw.entities.reduce((b, en) => b + recordsOf(sw, en).length, 0), 0);
  const hasDemo = () => REGISTRY.some((sw) =>
    sw.entities.some((en) => recordsOf(sw, en).some((r) => r.demo)));

  /* ---------- Starter (demo) data: realistic, labelled, deletable ---------- */
  const PEOPLE = ['Rahim Uddin', 'Fatema Begum', 'Karim Traders', 'Nasrin Akter', 'Hasan Enterprise', 'Sumaiya Islam'];
  const ITEMS = ['Rice 25kg', 'Soybean Oil 5L', 'Sugar 1kg', 'Flour 2kg', 'Tea 500g', 'Soap Bar'];
  function seedValue(sw, en, fd, i) {
    const k = fd.k, pick = (arr) => arr[i % arr.length];
    if (fd.type === 'date') {
      if (k === 'expiry') return new Date(Date.now() + (i === 0 ? 240 : 18) * 864e5).toISOString().slice(0, 10);
      if (/end|delivery|harvest|nextDue|checkOut/.test(k)) return new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);
      return new Date(Date.now() - i * 3 * 864e5).toISOString().slice(0, 10);
    }
    if (fd.type === 'status' || fd.type === 'select') {
      const good = ['Active', 'Completed', 'Paid', 'Available', 'Running', 'Delivered', 'Received',
        'Collected', 'Published', 'Free', 'Clean', 'Present', 'Done', 'Booked', 'Confirmed', 'Cash'];
      return fd.options.find((o) => good.includes(o)) || fd.options[0];
    }
    if (fd.type === 'phone') return '017' + String(10000000 + i * 137913).slice(0, 8);
    if (fd.type === 'money') {
      if (k === 'price') return 120 + i * 85;
      if (k === 'cost' || k === 'rate') return 80 + i * 55;
      if (k === 'subtotal') return 2500 + i * 1750;
      if (k === 'discount') return 100 * i;
      if (k === 'vat') return 125 + i * 60;
      if (k === 'paid') return i === 0 ? 2625 : 2000;
      if (k === 'openingDue') return i * 1500;
      if (k === 'salary' || k === 'amount') return 18000 + i * 4000;
      if (k === 'budget' || k === 'principal' || k === 'creditLimit') return 500000 + i * 250000;
      if (k === 'rent' || k === 'monthlyFee' || k === 'fee') return 8000 + i * 2500;
      if (k === 'advance') return 5000 * (i + 1);
      if (k === 'outstanding') return 32000 - i * 9000;
      if (k === 'balance') return 12500 + i * 3000;
      if (k === 'installmentAmount') return 2500;
      return 1500 + i * 900;
    }
    if (fd.type === 'number') {
      if (k === 'stock') return i === 0 ? 60 : 4;
      if (k === 'lowStock') return 10;
      if (k === 'progress') return 35 + i * 30;
      if (k === 'birds') return 1000; if (k === 'mortality') return 18;
      if (k === 'eggs') return 420; if (k === 'feedKg') return 650;
      if (k === 'qty' || k === 'doneQty') return 500 - i * 120;
      if (k === 'marks') return 82; if (k === 'fullMarks') return 100;
      if (k === 'present') return 42; if (k === 'absent') return 3; if (k === 'leave') return 1;
      if (k === 'installments') return 12; if (k === 'paidInstallments') return 4;
      if (k === 'nights') return 2; if (k === 'percent') return 10;
      if (k === 'workers') return 12; if (k === 'days') return 6;
      return 5 + i * 3;
    }
    if (/party|customer|student|member|patient|guest|tenant|dealer|client|buyer|supplier|guardian|sender|receiver|collector|officer|staff|driver|doctor|teacher|name/.test(k)
        && !/class|group|project|batch|pond|plot|room|unit|table|vehicle|property|medicine|product|service|test|exam|title/.test(k))
      return pick(PEOPLE);
    const named = {
      name: en.id === 'products' || en.id === 'finishedGoods' ? pick(ITEMS)
        : en.id === 'medicines' ? pick(['Napa 500mg', 'Seclo 20mg', 'Fexo 120mg'])
        : en.id === 'menu' ? pick(['Chicken Biryani', 'Beef Tehari', 'Faluda'])
        : en.id === 'services' ? pick(['Hair Cut', 'Mobile Display Repair', 'AC Servicing'])
        : en.id === 'tests' ? pick(['CBC', 'Blood Sugar (Fasting)', 'Lipid Profile'])
        : en.id === 'classes' ? pick(['Class Six', 'Class Seven'])
        : en.id === 'rooms' ? pick(['Room 101', 'Room 202'])
        : en.id === 'units' ? pick(['Flat 3A', 'Flat 4B'])
        : en.id === 'tables' ? pick(['Table 1', 'Table 2'])
        : en.id === 'vehicles' ? pick(['Truck Dhaka Metro-Ta 11-2233', 'Pickup Dhaka Metro-Na 14-5566'])
        : en.id === 'groups' ? pick(['Shapla Group', 'Golap Group'])
        : en.id === 'properties' ? pick(['Banani Heights', 'Uttara Plaza'])
        : en.id === 'projects' ? pick(['Banani Office Building', 'Uttara Duplex House'])
        : pick(PEOPLE),
      title: pick(['Office supplies', 'Transport cost', 'Utility bill']),
      project: 'Banani Office Building', batch: pick(['Batch A — Broiler', 'Batch B — Layer']),
      pond: pick(['Pond 1 — Rui/Katla', 'Pond 2 — Tilapia']),
      plot: pick(['Plot 1 — Boro Rice', 'Plot 2 — Vegetables']),
      animal: pick(['Cow-01 (Friesian Cross)', 'Cow-02 (Local)']),
      crop: pick(['Boro Rice', 'Tomato']), species: 'Rui, Katla, Silver Carp',
      className: pick(['Class Six', 'Class Seven']), section: pick(['A', 'B']),
      exam: pick(['Half-Yearly Exam', 'Annual Exam']), subject: pick(['Mathematics', 'English']),
      generic: pick(['Paracetamol', 'Omeprazole']), company: pick(['Beximco', 'Square']),
      strength: pick(['500mg', '20mg']), batchNo: 'B2401',
      sku: 'SKU-100' + (i + 1), category: pick(['General', 'Grocery', 'Household']),
      unit: pick(['pcs', 'kg']), items: pick(['Rice 25kg x2, Oil 5L x1', 'Sugar 1kg x5, Tea 500g x2']),
      item: pick(['RCC Column Casting', 'Brick Work']), challanNo: 'CH-100' + (i + 1),
      orderNo: 'ORD-100' + (i + 1), jobNo: 'JOB-100' + (i + 1), trackingNo: 'TRK-900' + (i + 1),
      shipmentNo: 'SHP-100' + (i + 1), roll: String(1 + i), month: 'December 2026',
      area: pick(['Banani', 'Uttara']), village: pick(['Charpara', 'Shantipur']),
      address: pick(['House 12, Road 5, Banani, Dhaka', 'Sector 11, Uttara, Dhaka']),
      site: 'Banani, Dhaka', from: 'Dhaka', to: 'Chattogram',
      destination: 'Chattogram', vehicle: 'Truck Dhaka Metro-Ta 11-2233',
      room: pick(['Room 101', 'Room 202']), property: 'Banani Heights',
      table: pick(['Table 1', 'Table 2']), service: pick(['Hair Cut', 'AC Servicing']),
      device: pick(['Samsung Galaxy A54', 'Walton Fridge']),
      problem: 'Display not working', test: pick(['CBC', 'Blood Sugar (Fasting)']),
      result: 'Within normal range', body: 'Classes will remain closed on Friday.',
      time: pick(['10:30 AM', '4:00 PM']), schedule: 'Sat–Thu, 6–9 PM',
      qualification: 'BSc, Dhaka University', licence: 'DL-2024-00123',
      regNo: 'Dhaka Metro-Ta 11-2233', floor: pick(['3rd', '4th']),
      courier: pick(['Pathao Courier', 'Steadfast']), reason: 'Customer changed mind',
      meetingDay: 'Sunday', duration: '45 min', deliveryTime: 'Same day, 8 PM',
      idProof: 'NID (verified)', email: 'customer@example.com', grade: 'A',
      group: 'Shapla Group', officer: 'Rina Akter', staff: 'Arif Hossain',
      driver: 'Md. Jalal', doctor: 'Dr. Tanvir Ahmed', teacher: 'Shirin Akter',
      guardian: 'Abdul Karim', sender: 'Karim Traders', receiver: 'Hasan Enterprise',
      collector: 'Rina Akter', buyer: 'Hasan Enterprise', client: 'Karim Traders',
      customer: pick(PEOPLE), member: pick(PEOPLE), patient: pick(PEOPLE),
      guest: pick(PEOPLE), tenant: pick(PEOPLE), party: pick(PEOPLE),
      note: 'Starter record — edit or delete anytime.',
    };
    if (k === 'batch' && en.id === 'medicines') return 'B240' + (i + 1);
    return named[k] !== undefined ? named[k] : (fd.label + ' ' + (i + 1));
  }
  function seedDemo() {
    REGISTRY.forEach((sw) => {
      C.ensureSoftware(state, sw);
      sw.entities.forEach((en) => {
        for (let i = 0; i < 2; i++) {
          const input = {};
          en.fields.forEach((fd) => { if (!fd.computed) input[fd.k] = seedValue(sw, en, fd, i); });
          const res = C.addRecord(state, sw, en, input);
          if (res.ok) {
            res.record.demo = true;
            res.record.createdAt = new Date(Date.now() - (i * 2 + 1) * 864e5).toISOString();
          }
        }
      });
    });
    save();
  }
  if (!localStorage.getItem(LS_KEY)) seedDemo();

  /* ---------- Modal ---------- */
  function openModal(title, bodyHTML) {
    $('#modalTitle').textContent = title;
    $('#modalBody').innerHTML = bodyHTML;
    $('#modalWrap').hidden = false;
  }
  function closeModal() { $('#modalWrap').hidden = true; $('#modalBody').innerHTML = ''; }
  $('#modalClose').addEventListener('click', closeModal);
  $('#modalWrap').addEventListener('click', (ev) => { if (ev.target.id === 'modalWrap') closeModal(); });
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') closeModal(); });

  function confirmDialog(title, message, confirmLabel, onConfirm) {
    openModal(title, '<p>' + esc(message) + '</p><div class="form-actions">' +
      '<button class="btn ghost" id="cfNo">Cancel</button>' +
      '<button class="btn danger" id="cfYes">' + esc(confirmLabel || 'Delete') + '</button></div>');
    $('#cfNo').onclick = closeModal;
    $('#cfYes').onclick = () => { closeModal(); onConfirm(); };
  }

  /* ---------- Navigation / sidebar ---------- */
  function setTitle(t, sub) { $('#pageTitle').textContent = t; $('#pageSub').textContent = sub || ''; }
  function renderSidebar() {
    const navEl = $('#sideNav');
    if (!nav.sw) {
      navEl.innerHTML = '<div class="nav-head">App Registry • 15 Softwares</div>' +
        REGISTRY.map((sw) =>
          '<button class="nav-item" data-open-sw="' + sw.key + '"><span class="ic">' + sw.icon + '</span>' +
          '<span>' + esc(sw.en) + '<span class="bn">' + esc(sw.bn) + '</span></span></button>').join('');
    } else {
      const sw = swByKey(nav.sw);
      const item = (tab, icon, label, bn) =>
        '<button class="nav-item' + (nav.tab === tab ? ' active' : '') + '" data-tab="' + tab + '">' +
        '<span class="ic">' + icon + '</span><span>' + esc(label) +
        (bn ? '<span class="bn">' + esc(bn) + '</span>' : '') + '</span></button>';
      navEl.innerHTML =
        '<button class="nav-item" data-back="1"><span class="ic">⬅</span><span>App Registry<span class="bn">সব সফটওয়্যার</span></span></button>' +
        '<div class="nav-head">' + sw.icon + ' ' + esc(sw.en) + '</div>' +
        item('dashboard', '📊', 'Dashboard', 'ড্যাশবোর্ড') +
        (sw.key === 'retail_pos' ? item('pos', '🧾', 'POS Billing', 'পিওএস বিলিং') : '') +
        '<div class="nav-head">Modules</div>' +
        sw.entities.map((en) => item('entity:' + en.id, '▸', en.label, en.bn)).join('') +
        '<div class="nav-head">Accounts</div>' +
        item('ledger', '📒', 'Income / Expense Ledger', 'আয় / ব্যয় খাতা') +
        item('reports', '📈', 'Reports', 'রিপোর্ট') +
        item('settings', '⚙️', 'Settings', 'সেটিংস');
    }
    navEl.querySelectorAll('[data-open-sw]').forEach((b) => b.onclick = () => openSoftware(b.dataset.openSw));
    navEl.querySelectorAll('[data-tab]').forEach((b) => b.onclick = () => {
      nav.tab = b.dataset.tab; nav.q = ''; nav.status = 'All'; closeSidebarMobile(); render();
    });
    const back = navEl.querySelector('[data-back]');
    if (back) back.onclick = () => { nav.sw = null; nav.tab = 'dashboard'; closeSidebarMobile(); render(); };
  }
  function openSoftware(key) {
    nav.sw = key; nav.tab = 'dashboard'; nav.q = ''; nav.status = 'All'; cart = [];
    closeSidebarMobile(); render();
  }
  function closeSidebarMobile() { $('#sidebar').classList.remove('open'); $('#scrim').classList.remove('show'); }
  $('#menuBtn').addEventListener('click', () => { $('#sidebar').classList.add('open'); $('#scrim').classList.add('show'); });
  $('#sidebarClose').addEventListener('click', closeSidebarMobile);
  $('#scrim').addEventListener('click', closeSidebarMobile);

  function badge(status) {
    const s = String(status || '');
    const cls = /Paid|Completed|Delivered|Active|Available|Free|Clean|Done|Collected|Received|Present|Published|Served|Ready|Milking/.test(s) ? 'green'
      : /Cancelled|Returned|Overdue|Defaulted|Absent|Dropped|Unavailable|Maintenance/.test(s) ? 'red'
      : /Pending|Partial|Due|Waiting|Cooking|Processing|Checking|Booked|Reserved|Occupied|Cleaning|Running|In Progress|Shipped|Confirmed/.test(s) ? 'amber' : 'grey';
    return '<span class="badge ' + cls + '">' + esc(s) + '</span>';
  }
  const titleOf = (en, r) => r[en.title || 'name'] || r.party || r.title || r.name || en.label;

  /* ---------- Registry home ---------- */
  function renderHome() {
    setTitle('App Registry', 'সব ব্যবসার সফটওয়্যার এক প্ল্যাটফর্মে • 15 business softwares');
    const q = nav.homeQ.trim().toLowerCase();
    const list = REGISTRY.filter((sw) => !q ||
      (sw.key + ' ' + sw.en + ' ' + sw.bn + ' ' + sw.desc).toLowerCase().includes(q));
    $('#view').innerHTML =
      '<section class="hero"><div class="hero-brand">' +
      '<img class="hero-logo" src="assets/logo.svg" alt="BizSuite BD logo" width="84" height="84">' +
      '<div><h2>BizSuite BD — One Platform • Every Business Industry</h2>' +
      '<p>15টি পূর্ণাঙ্গ ব্যবসায়িক সফটওয়্যার একসাথে — construction থেকে e-commerce পর্যন্ত। ' +
      'প্রতিটি সফটওয়্যারে নিজস্ব dashboard, module, হিসাব ও report; সব সংখ্যা আপনার আসল data থেকে হিসাব করা।</p></div></div></section>' +
      '<div class="toolbar"><input class="input grow" id="homeSearch" placeholder="Search software… (e.g. pharmacy, ফার্মেসি, retail_pos)" value="' + esc(nav.homeQ) + '">' +
      (hasDemo() ? '<button class="btn ghost" id="clearDemo">🧹 Clear demo data</button>' : '') +
      (totalRecordsAll() === 0 ? '<button class="btn" id="loadDemo">Load starter data</button>' : '') +
      '</div>' +
      (list.length ? '<div class="grid">' + list.map((sw) => {
        const d = C.dashboard(state, sw);
        return '<button class="card sw-card" data-open-sw="' + sw.key + '">' +
          '<span class="ic">' + sw.icon + '</span><h3>' + esc(sw.en) + '</h3>' +
          '<div class="bn">' + esc(sw.bn) + '</div><div class="key">' + sw.key + '</div>' +
          '<p>' + esc(sw.desc) + '</p>' +
          '<div class="sw-stats"><span>Records <b>' + d.totalRecords + '</b></span>' +
          '<span>Income <b>' + money(d.income) + '</b></span>' +
          '<span>Due <b>' + money(d.due) + '</b></span></div></button>';
      }).join('') + '</div>'
      : '<div class="card empty"><span class="big">🔍</span>No software matches “' + esc(nav.homeQ) + '”.</div>');
    const hs = $('#homeSearch');
    hs.addEventListener('input', () => { nav.homeQ = hs.value; renderHome(); const el = $('#homeSearch'); el.focus(); el.setSelectionRange(el.value.length, el.value.length); });
    document.querySelectorAll('#view [data-open-sw]').forEach((b) => b.onclick = () => openSoftware(b.dataset.openSw));
    const cd = $('#clearDemo');
    if (cd) cd.onclick = () => confirmDialog('Clear demo data?',
      'All starter/demo records in all 15 softwares will be deleted. Records you created yourself will stay.',
      'Clear demo data', () => {
        REGISTRY.forEach((sw) => sw.entities.forEach((en) => {
          state.data[sw.key][en.id] = recordsOf(sw, en).filter((r) => !r.demo);
        }));
        save(); toast('Demo data cleared. Your own records are untouched.', 'ok'); render();
      });
    const ld = $('#loadDemo');
    if (ld) ld.onclick = () => { seedDemo(); toast('Starter data loaded (labelled DEMO, deletable).', 'ok'); render(); };
  }

  /* ---------- Workspace dashboard ---------- */
  function renderDashboard(sw) {
    const d = C.dashboard(state, sw);
    const settings = state.settings[sw.key];
    setTitle(sw.en, sw.bn + (settings.businessName ? ' • ' + settings.businessName : ''));
    $('#view').innerHTML =
      '<div class="kpis">' +
      '<div class="kpi green"><div class="lab">Total Income • মোট আয়</div><div class="val">' + money(d.income) + '</div></div>' +
      '<div class="kpi red"><div class="lab">Total Expense • মোট ব্যয়</div><div class="val">' + money(d.expense) + '</div></div>' +
      '<div class="kpi"><div class="lab">Net • নিট</div><div class="val">' + money(d.net) + '</div></div>' +
      '<div class="kpi amber"><div class="lab">Total Due • মোট বকেয়া</div><div class="val">' + money(d.due) + '</div></div>' +
      '<div class="kpi"><div class="lab">Records • রেকর্ড</div><div class="val">' + d.totalRecords + '</div></div></div>' +
      '<div class="grid mb">' + sw.entities.map((en) =>
        '<button class="card sw-card" data-goto-entity="' + en.id + '"><h3>' + esc(en.label) + '</h3>' +
        '<div class="bn">' + esc(en.bn) + '</div>' +
        '<div class="sw-stats"><span>Records <b>' + d.counts[en.id] + '</b></span>' +
        '<span>' + (en.kind === 'income' ? 'Income' : en.kind === 'expense' ? 'Expense' : 'Module') + '</span></div></button>').join('') +
      '</div><div class="cols">' +
      '<section class="card"><h3>⚠️ Alerts • সতর্কতা</h3>' +
      (d.alerts.length ? d.alerts.map((a) =>
        '<div class="alert-row"><span>' + esc(a.text) + '</span><span class="badge ' +
        (a.type === 'overdue' || a.type === 'expiry' ? 'red' : 'amber') + '">' + a.type + '</span></div>').join('')
        : '<p class="muted">No alerts. Low stock, expiry, overdue and dues will appear here automatically.</p>') +
      '</section>' +
      '<section class="card"><h3>🕒 Recent Records • সাম্প্রতিক</h3>' +
      (d.recent.length ? d.recent.map(({ entity, record }) =>
        '<div class="recent-row"><span><strong>' + esc(titleOf(entity, record)) + '</strong> ' +
        '<span class="muted small">(' + esc(entity.label) + ')</span>' +
        (record.demo ? ' <span class="demo-tag">DEMO</span>' : '') + '</span>' +
        '<span>' + (entity.amount ? money(record[entity.amount]) : '') + '</span></div>').join('')
        : '<p class="muted">No records yet — open a module and add your first record.</p>') +
      '</section></div>';
    document.querySelectorAll('[data-goto-entity]').forEach((b) => b.onclick = () => {
      nav.tab = 'entity:' + b.dataset.gotoEntity; nav.q = ''; nav.status = 'All'; render();
    });
  }

  /* ---------- Entity list + CRUD ---------- */
  function fieldInput(fd, value) {
    const v = value === undefined || value === null ? '' : value;
    const dis = fd.computed ? ' disabled title="Auto-calculated"' : '';
    if (fd.type === 'select' || fd.type === 'status')
      return '<select class="input" name="' + fd.k + '">' +
        fd.options.map((o) => '<option' + (o === v ? ' selected' : '') + '>' + esc(o) + '</option>').join('') + '</select>';
    if (fd.type === 'textarea')
      return '<textarea class="input" name="' + fd.k + '" rows="2">' + esc(v) + '</textarea>';
    const type = fd.type === 'date' ? 'date' : (fd.type === 'money' || fd.type === 'number') ? 'number' : fd.type === 'phone' ? 'tel' : 'text';
    const step = fd.type === 'money' || fd.type === 'number' ? ' step="any" min="0"' : '';
    return '<input class="input" type="' + type + '"' + step + ' name="' + fd.k + '" value="' + esc(v) + '"' + dis +
      (fd.computed ? ' placeholder="Auto"' : '') + '>';
  }
  function openForm(sw, en, record) {
    const isEdit = !!record;
    openModal((isEdit ? 'Edit — ' : 'Add — ') + en.label,
      '<div id="formError"></div><form id="recForm"><div class="form-grid">' +
      en.fields.map((fd) =>
        '<div class="' + (fd.type === 'textarea' ? 'full' : '') + '">' +
        '<label class="flabel">' + esc(fd.label) + (fd.req ? ' <span class="req">*</span>' : '') +
        (fd.computed ? ' <span class="muted small">(auto)</span>' : '') + '</label>' +
        fieldInput(fd, record ? record[fd.k] : (fd.type === 'date' ? C.today() : '')) + '</div>').join('') +
      '</div><div class="form-actions"><button type="button" class="btn ghost" id="formCancel">Cancel</button>' +
      '<button type="submit" class="btn">' + (isEdit ? 'Save Changes' : 'Add Record') + '</button></div></form>');
    $('#formCancel').onclick = closeModal;
    $('#recForm').onsubmit = (ev) => {
      ev.preventDefault();
      const input = {};
      en.fields.forEach((fd) => { if (!fd.computed) input[fd.k] = ev.target.elements[fd.k].value; });
      const res = isEdit ? C.updateRecord(state, sw, en, record.id, input)
                         : C.addRecord(state, sw, en, input);
      if (!res.ok) {
        $('#formError').innerHTML = '<div class="form-error">⚠️ ' + res.errors.map(esc).join('<br>') + '</div>';
        return;
      }
      if (isEdit && record.demo) res.record.demo = record.demo;
      save(); closeModal();
      toast(en.label + (isEdit ? ' updated.' : ' added successfully.'), 'ok');
      render();
    };
  }
  function openDetail(sw, en, r) {
    openModal(en.label + ' — Details',
      '<dl class="detail-grid">' + en.fields.map((fd) =>
        '<dt>' + esc(fd.label) + '</dt><dd>' +
        (fd.type === 'money' ? money(r[fd.k])
          : fd.type === 'status' ? badge(r[fd.k]) : esc(r[fd.k] === '' || r[fd.k] === undefined ? '—' : r[fd.k])) +
        '</dd>').join('') +
      '<dt>Created</dt><dd>' + esc((r.createdAt || '').slice(0, 10)) + (r.demo ? ' <span class="demo-tag">DEMO</span>' : '') + '</dd></dl>' +
      '<div class="form-actions"><button class="btn ghost" id="dtPrint">🖨 Print</button>' +
      '<button class="btn" id="dtEdit">Edit</button></div>');
    $('#dtEdit').onclick = () => openForm(sw, en, r);
    $('#dtPrint').onclick = () => printHTML(
      '<h1>' + esc(state.settings[sw.key].businessName || sw.en) + '</h1><h2>' + esc(en.label) + '</h2>' +
      '<table>' + en.fields.map((fd) => '<tr><th>' + esc(fd.label) + '</th><td>' +
        esc(fd.type === 'money' ? money(r[fd.k]) : (r[fd.k] ?? '—')) + '</td></tr>').join('') + '</table>');
  }
  function renderEntity(sw, en) {
    setTitle(en.label, sw.en + ' • ' + en.bn);
    const all = recordsOf(sw, en);
    const statusField = en.fields.find((x) => x.type === 'status');
    const rows = C.sortRecords(C.searchRecords(all, nav.q, nav.status), nav.sort);
    const cols = en.fields.filter((x) => x.type !== 'textarea').slice(0, 6);
    $('#view').innerHTML =
      '<div class="toolbar"><input class="input grow" id="entSearch" placeholder="Search ' + esc(en.label) + '…" value="' + esc(nav.q) + '">' +
      (statusField ? '<select class="input" id="entStatus" style="width:auto"><option>All</option>' +
        statusField.options.map((o) => '<option' + (o === nav.status ? ' selected' : '') + '>' + esc(o) + '</option>').join('') + '</select>' : '') +
      '<select class="input" id="entSort" style="width:auto">' +
      [['newest', 'Newest first'], ['oldest', 'Oldest first'], ['amount-desc', 'Amount: high → low'], ['amount-asc', 'Amount: low → high']]
        .map(([v, l]) => '<option value="' + v + '"' + (v === nav.sort ? ' selected' : '') + '>' + l + '</option>').join('') + '</select>' +
      '<button class="btn ghost" id="entCsv">⬇ CSV</button>' +
      '<button class="btn" id="entAdd">+ Add ' + esc(en.label.replace(/s$/, '')) + '</button></div>' +
      (rows.length
        ? '<div class="table-wrap"><table><thead><tr>' +
          cols.map((fd) => '<th class="' + (fd.type === 'money' || fd.type === 'number' ? 'num' : '') + '">' + esc(fd.label) + '</th>').join('') +
          '<th></th></tr></thead><tbody>' +
          rows.map((r) => '<tr>' + cols.map((fd, i) =>
            '<td class="' + (fd.type === 'money' || fd.type === 'number' ? 'num' : '') + '">' +
            (fd.type === 'money' ? money(r[fd.k])
              : fd.type === 'status' ? badge(r[fd.k])
              : esc(r[fd.k] === '' || r[fd.k] === undefined ? '—' : r[fd.k])) +
            (i === 0 && r.demo ? ' <span class="demo-tag">DEMO</span>' : '') + '</td>').join('') +
            '<td class="row-actions"><button data-view="' + r.id + '">View</button>' +
            '<button data-edit="' + r.id + '">Edit</button>' +
            '<button class="del" data-del="' + r.id + '">Delete</button></td></tr>').join('') +
          '</tbody></table></div><p class="muted small mt">Showing ' + rows.length + ' of ' + all.length + ' records.</p>'
        : '<div class="card empty"><span class="big">📭</span>' +
          (all.length ? 'No records match your search/filter.' : 'No ' + esc(en.label) + ' yet. Click “+ Add” to create the first record.') +
          '</div>');
    const search = $('#entSearch');
    search.addEventListener('input', () => {
      nav.q = search.value; renderEntity(sw, en);
      const el = $('#entSearch'); el.focus(); el.setSelectionRange(el.value.length, el.value.length);
    });
    const st = $('#entStatus'); if (st) st.onchange = () => { nav.status = st.value; renderEntity(sw, en); };
    $('#entSort').onchange = (ev) => { nav.sort = ev.target.value; renderEntity(sw, en); };
    $('#entAdd').onclick = () => openForm(sw, en, null);
    $('#entCsv').onclick = () => download(sw.key + '-' + en.id + '.csv', C.toCSV(en, rows), 'text/csv');
    const byId = (id) => all.find((r) => r.id === id);
    document.querySelectorAll('[data-view]').forEach((b) => b.onclick = () => openDetail(sw, en, byId(b.dataset.view)));
    document.querySelectorAll('[data-edit]').forEach((b) => b.onclick = () => openForm(sw, en, byId(b.dataset.edit)));
    document.querySelectorAll('[data-del]').forEach((b) => b.onclick = () => {
      const r = byId(b.dataset.del);
      confirmDialog('Delete record?', '“' + titleOf(en, r) + '” will be permanently deleted from ' + en.label + '.',
        'Delete', () => { C.deleteRecord(state, sw, en, r.id); save(); toast('Record deleted.', 'ok'); render(); });
    });
  }

  /* ---------- Retail POS cart ---------- */
  function renderPOS(sw) {
    setTitle('POS Billing', sw.en + ' • পিওএস বিলিং');
    const productsEn = sw.entities.find((e) => e.id === 'products');
    const salesEn = sw.entities.find((e) => e.id === 'sales');
    const products = recordsOf(sw, productsEn).filter((p) => p.status !== 'Inactive');
    const check = C.applySale(products, cart);
    const subtotal = check.ok ? check.subtotal : 0;
    $('#view').innerHTML =
      '<div class="pos-wrap"><section><div class="toolbar">' +
      '<input class="input grow" id="posSearch" placeholder="Search product by name / SKU / barcode…" value="' + esc(nav.q) + '"></div>' +
      '<div class="pos-products">' +
      products.filter((p) => !nav.q || (p.name + ' ' + (p.sku || '')).toLowerCase().includes(nav.q.toLowerCase()))
        .map((p) => '<button class="pos-item" data-add-cart="' + p.id + '"' + (C.num(p.stock) <= 0 ? ' disabled' : '') + '>' +
          '<div class="pname">' + esc(p.name) + (p.demo ? ' <span class="demo-tag">DEMO</span>' : '') + '</div>' +
          '<div class="pmeta">' + esc(p.sku || '') + ' • Stock: ' + C.num(p.stock) + ' ' + esc(p.unit || '') + '</div>' +
          '<div><strong>' + money(p.price) + '</strong></div></button>').join('') +
      '</div>' + (products.length ? '' : '<div class="card empty"><span class="big">🛒</span>No products yet — add products first from the Products module.</div>') +
      '</section>' +
      '<section class="card"><h3>🧾 Cart • কার্ট</h3><div id="cartLines">' +
      (cart.length && check.ok ? check.lines.map((l, i) =>
        '<div class="cart-line"><span><strong>' + esc(l.product.name) + '</strong><br>' +
        '<span class="muted small">' + money(l.price) + ' × ' + l.qty + '</span></span>' +
        '<span><button class="qty-btn" data-qty="' + i + ':-1">−</button> ' + l.qty +
        ' <button class="qty-btn" data-qty="' + i + ':1">+</button></span>' +
        '<strong>' + money(l.lineTotal) + '</strong></div>').join('')
        : '<p class="muted">Cart is empty — click a product to add it.</p>') +
      '</div>' +
      '<div class="form-grid mt">' +
      '<div><label class="flabel">Customer</label><input class="input" id="posCustomer" value="Walk-in Customer"></div>' +
      '<div><label class="flabel">Payment Method</label><select class="input" id="posMethod">' +
      ['Cash', 'Card', 'bKash', 'Nagad', 'Rocket', 'Bank', 'Due/Credit'].map((m) => '<option>' + m + '</option>').join('') + '</select></div>' +
      '<div><label class="flabel">Discount (৳)</label><input class="input" type="number" min="0" step="any" id="posDiscount" value="0"></div>' +
      '<div><label class="flabel">VAT/Tax (৳)</label><input class="input" type="number" min="0" step="any" id="posVat" value="0"></div>' +
      '<div><label class="flabel">Paid (৳)</label><input class="input" type="number" min="0" step="any" id="posPaid" value="0"></div>' +
      '</div><div class="totals" id="posTotals"></div>' +
      '<button class="btn mt" id="posCheckout" style="width:100%"' + (cart.length ? '' : ' disabled') + '>Complete Sale • বিক্রয় সম্পন্ন করুন</button>' +
      '</section></div>';
    const totalsEl = $('#posTotals');
    function refreshTotals() {
      const t = C.moneyTotals({ subtotal, discount: $('#posDiscount').value,
        vat: $('#posVat').value, paid: $('#posPaid').value });
      totalsEl.innerHTML =
        '<div><span>Subtotal</span><span>' + money(t.subtotal) + '</span></div>' +
        '<div><span>Discount</span><span>− ' + money(t.discount) + '</span></div>' +
        '<div><span>VAT/Tax</span><span>+ ' + money(t.vat) + '</span></div>' +
        '<div class="grand"><span>Total</span><span>' + money(t.total) + '</span></div>' +
        '<div><span>Due</span><span>' + money(t.due) + '</span></div>' +
        (t.change > 0 ? '<div><span>Change to return</span><span>' + money(t.change) + '</span></div>' : '');
      return t;
    }
    refreshTotals();
    ['posDiscount', 'posVat', 'posPaid'].forEach((id) => $('#' + id).addEventListener('input', refreshTotals));
    const ps = $('#posSearch');
    ps.addEventListener('input', () => { nav.q = ps.value; renderPOS(sw);
      const el = $('#posSearch'); el.focus(); el.setSelectionRange(el.value.length, el.value.length); });
    document.querySelectorAll('[data-add-cart]').forEach((b) => b.onclick = () => {
      const line = cart.find((x) => x.productId === b.dataset.addCart);
      if (line) line.qty += 1; else cart.push({ productId: b.dataset.addCart, qty: 1 });
      renderPOS(sw);
    });
    document.querySelectorAll('[data-qty]').forEach((b) => b.onclick = () => {
      const [i, delta] = b.dataset.qty.split(':').map(Number);
      cart[i].qty += delta;
      if (cart[i].qty <= 0) cart.splice(i, 1);
      renderPOS(sw);
    });
    $('#posCheckout').onclick = () => {
      const fresh = C.applySale(products, cart);
      if (!fresh.ok) { toast(fresh.errors[0], 'err'); return; }
      const t = refreshTotals();
      const customer = $('#posCustomer').value.trim() || 'Walk-in Customer';
      const res = C.addRecord(state, sw, salesEn, {
        date: C.today(), party: customer,
        items: fresh.lines.map((l) => l.product.name + ' x' + l.qty).join(', '),
        subtotal: fresh.subtotal, discount: t.discount, vat: t.vat, paid: t.paid,
        method: $('#posMethod').value,
        status: t.due > 0 ? (t.paid > 0 ? 'Partial' : 'Due') : 'Completed',
        note: 'POS sale',
      });
      if (!res.ok) { toast(res.errors[0], 'err'); return; }
      fresh.commit(); // reduce stock only after sale record succeeds
      save();
      const receipt = '<h1>' + esc(state.settings[sw.key].businessName || sw.en) + '</h1>' +
        '<p>' + esc(state.settings[sw.key].address || '') + ' ' + esc(state.settings[sw.key].phone || '') + '</p>' +
        '<p>Customer: ' + esc(customer) + ' • Date: ' + C.today() + ' • ' + esc(res.record.method) + '</p>' +
        '<table><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr>' +
        fresh.lines.map((l) => '<tr><td>' + esc(l.product.name) + '</td><td>' + l.qty + '</td><td>' +
          money(l.price) + '</td><td>' + money(l.lineTotal) + '</td></tr>').join('') + '</table>' +
        '<p>Subtotal: ' + money(t.subtotal) + '<br>Discount: ' + money(t.discount) +
        '<br>VAT: ' + money(t.vat) + '<br><strong>Total: ' + money(t.total) + '</strong>' +
        '<br>Paid: ' + money(t.paid) + '<br>Due: ' + money(t.due) + '</p>' +
        '<p>Thank you! • ধন্যবাদ!</p>';
      cart = [];
      toast('Sale completed — stock & due updated. Total ' + money(t.total) + ', due ' + money(t.due) + '.', 'ok');
      openModal('Sale Completed ✅',
        '<p>Total <strong>' + money(t.total) + '</strong> • Paid <strong>' + money(t.paid) +
        '</strong> • Due <strong>' + money(t.due) + '</strong>' +
        (t.change > 0 ? ' • Change <strong>' + money(t.change) + '</strong>' : '') + '</p>' +
        '<div class="form-actions"><button class="btn ghost" id="rcPrint">🖨 Print Receipt</button>' +
        '<button class="btn" id="rcOk">Done</button></div>');
      $('#rcPrint').onclick = () => printHTML(receipt);
      $('#rcOk').onclick = () => { closeModal(); render(); };
      renderSidebar();
    };
  }

  /* ---------- Ledger / Reports / Settings ---------- */
  function renderLedger(sw) {
    setTitle('Income / Expense Ledger', sw.en + ' • আয় / ব্যয় খাতা');
    const rows = [];
    sw.entities.forEach((en) => {
      if (en.kind === 'neutral' || !en.amount) return;
      recordsOf(sw, en).forEach((r) => {
        if (r.status === 'Cancelled' || r.status === 'Returned') return;
        rows.push({ en, r, date: r[en.date || 'date'] || (r.createdAt || '').slice(0, 10) });
      });
    });
    rows.sort((a, b) => String(b.date).localeCompare(String(a.date)));
    const income = rows.filter((x) => x.en.kind === 'income').reduce((a, x) => a + C.num(x.r[x.en.amount]), 0);
    const expense = rows.filter((x) => x.en.kind === 'expense').reduce((a, x) => a + C.num(x.r[x.en.amount]), 0);
    $('#view').innerHTML =
      '<div class="kpis"><div class="kpi green"><div class="lab">Income</div><div class="val">' + money(income) + '</div></div>' +
      '<div class="kpi red"><div class="lab">Expense</div><div class="val">' + money(expense) + '</div></div>' +
      '<div class="kpi"><div class="lab">Net</div><div class="val">' + money(income - expense) + '</div></div></div>' +
      (rows.length ? '<div class="table-wrap"><table><thead><tr><th>Date</th><th>Module</th><th>Details</th>' +
        '<th>Type</th><th class="num">Amount</th><th>Status</th></tr></thead><tbody>' +
        rows.map(({ en, r, date }) => '<tr><td>' + esc(date) + '</td><td>' + esc(en.label) + '</td>' +
          '<td>' + esc(titleOf(en, r)) + (r.demo ? ' <span class="demo-tag">DEMO</span>' : '') + '</td>' +
          '<td>' + (en.kind === 'income' ? '<span class="badge green">Income</span>' : '<span class="badge red">Expense</span>') + '</td>' +
          '<td class="num">' + money(r[en.amount]) + '</td><td>' + badge(r.status || '—') + '</td></tr>').join('') +
        '</tbody></table></div>'
        : '<div class="card empty"><span class="big">📒</span>No income/expense records yet.</div>');
  }
  function renderReports(sw) {
    setTitle('Reports', sw.en + ' • রিপোর্ট');
    const from = nav.repFrom || '', to = nav.repTo || '';
    const rows = C.reportByModule(state, sw, from, to);
    const tot = rows.reduce((a, r) => ({ count: a.count + r.count, income: a.income + r.income,
      expense: a.expense + r.expense, due: a.due + r.due }), { count: 0, income: 0, expense: 0, due: 0 });
    $('#view').innerHTML =
      '<div class="toolbar"><label class="flabel" style="margin:0">From</label>' +
      '<input class="input" type="date" id="repFrom" style="width:auto" value="' + esc(from) + '">' +
      '<label class="flabel" style="margin:0">To</label>' +
      '<input class="input" type="date" id="repTo" style="width:auto" value="' + esc(to) + '">' +
      '<button class="btn ghost" id="repClear">All time</button>' +
      '<button class="btn ghost" id="repCsv">⬇ Report CSV</button>' +
      '<button class="btn" id="repPrint">🖨 Print Report</button></div>' +
      '<div class="table-wrap"><table><thead><tr><th>Module</th><th class="num">Records</th>' +
      '<th class="num">Income</th><th class="num">Expense</th><th class="num">Due</th></tr></thead><tbody>' +
      rows.map((r) => '<tr><td><strong>' + esc(r.entity.label) + '</strong> <span class="muted small">' + esc(r.entity.bn) + '</span></td>' +
        '<td class="num">' + r.count + '</td><td class="num">' + money(r.income) + '</td>' +
        '<td class="num">' + money(r.expense) + '</td><td class="num">' + money(r.due) + '</td></tr>').join('') +
      '<tr><td><strong>Total</strong></td><td class="num"><strong>' + tot.count + '</strong></td>' +
      '<td class="num"><strong>' + money(tot.income) + '</strong></td>' +
      '<td class="num"><strong>' + money(tot.expense) + '</strong></td>' +
      '<td class="num"><strong>' + money(tot.due) + '</strong></td></tr>' +
      '</tbody></table></div>' +
      '<p class="muted small mt">Net (income − expense) for selected period: <strong>' + money(tot.income - tot.expense) + '</strong>. ' +
      'Cancelled/returned records are excluded.</p>';
    $('#repFrom').onchange = (e) => { nav.repFrom = e.target.value; renderReports(sw); };
    $('#repTo').onchange = (e) => { nav.repTo = e.target.value; renderReports(sw); };
    $('#repClear').onclick = () => { nav.repFrom = ''; nav.repTo = ''; renderReports(sw); };
    $('#repCsv').onclick = () => download(sw.key + '-report.csv',
      'Module,Records,Income,Expense,Due\r\n' + rows.map((r) =>
        [r.entity.label, r.count, r.income, r.expense, r.due].join(',')).join('\r\n'), 'text/csv');
    $('#repPrint').onclick = () => printHTML(
      '<h1>' + esc(state.settings[sw.key].businessName || sw.en) + '</h1><h2>Report — ' + esc(sw.en) +
      (from || to ? ' (' + esc(from || '…') + ' to ' + esc(to || '…') + ')' : ' (all time)') + '</h2>' +
      '<table><tr><th>Module</th><th>Records</th><th>Income</th><th>Expense</th><th>Due</th></tr>' +
      rows.map((r) => '<tr><td>' + esc(r.entity.label) + '</td><td>' + r.count + '</td><td>' + money(r.income) +
        '</td><td>' + money(r.expense) + '</td><td>' + money(r.due) + '</td></tr>').join('') +
      '<tr><th>Total</th><th>' + tot.count + '</th><th>' + money(tot.income) + '</th><th>' +
      money(tot.expense) + '</th><th>' + money(tot.due) + '</th></tr></table>');
  }
  function renderSettings(sw) {
    setTitle('Settings', sw.en + ' • সেটিংস');
    const s = state.settings[sw.key];
    $('#view').innerHTML =
      '<section class="card" style="max-width:680px"><h3>Business Profile • ব্যবসার তথ্য</h3>' +
      '<form id="settingsForm"><div class="form-grid">' +
      '<div class="full"><label class="flabel">Business Name</label><input class="input" name="businessName" value="' + esc(s.businessName) + '" placeholder="e.g. Karim Traders"></div>' +
      '<div><label class="flabel">Phone</label><input class="input" name="phone" value="' + esc(s.phone) + '"></div>' +
      '<div><label class="flabel">Currency Symbol</label><input class="input" name="currency" value="' + esc(s.currency || '৳') + '"></div>' +
      '<div class="full"><label class="flabel">Address</label><input class="input" name="address" value="' + esc(s.address) + '"></div>' +
      '</div><div class="form-actions"><button class="btn" type="submit">Save Settings</button></div></form></section>' +
      '<section class="card mt" style="max-width:680px"><h3>Data • ডেটা</h3>' +
      '<p class="muted small">Data for <strong>' + esc(sw.en) + '</strong> is stored separately in this browser. ' +
      'Use Backup (top bar) for a full JSON backup of all 15 softwares.</p>' +
      '<div class="toolbar">' +
      '<button class="btn ghost" id="setExport">⬇ Export this software (JSON)</button>' +
      (hasDemo() ? '<button class="btn ghost" id="setClearDemo">🧹 Clear demo data (all)</button>' : '') +
      '<button class="btn danger" id="setReset">Reset this software’s data</button></div></section>';
    $('#settingsForm').onsubmit = (ev) => {
      ev.preventDefault();
      ['businessName', 'phone', 'address', 'currency'].forEach((k) => { s[k] = ev.target.elements[k].value.trim(); });
      if (!s.currency) s.currency = '৳';
      save(); toast('Settings saved.', 'ok'); render();
    };
    $('#setExport').onclick = () => download(sw.key + '-backup.json',
      JSON.stringify({ software: sw.key, exportedAt: new Date().toISOString(),
        settings: s, data: state.data[sw.key] }, null, 2), 'application/json');
    const cd = $('#setClearDemo');
    if (cd) cd.onclick = () => confirmDialog('Clear demo data?',
      'All starter/demo records in all 15 softwares will be deleted. Your own records stay.',
      'Clear demo data', () => {
        REGISTRY.forEach((x) => x.entities.forEach((en) => {
          state.data[x.key][en.id] = recordsOf(x, en).filter((r) => !r.demo);
        }));
        save(); toast('Demo data cleared.', 'ok'); render();
      });
    $('#setReset').onclick = () => confirmDialog('Reset ' + sw.en + '?',
      'ALL records of ' + sw.en + ' in this browser will be permanently deleted. Take a backup first if needed.',
      'Reset data', () => {
        sw.entities.forEach((en) => { state.data[sw.key][en.id] = []; });
        save(); toast(sw.en + ' data reset.', 'ok'); render();
      });
  }

  /* ---------- Download / print / backup ---------- */
  function download(filename, content, type) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + content], { type: type + ';charset=utf-8' }));
    a.download = filename; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast('Downloaded ' + filename, 'ok');
  }
  function printHTML(html) {
    $('#printArea').innerHTML = html +
      '<p style="margin-top:28px;font-size:12px;color:#555">BizSuite BD • Developed by Shiboshree Roy, Qodora • ' +
      new Date().toLocaleString() + '</p>';
    window.print();
  }
  $('#backupBtn').addEventListener('click', () => download('bizsuite-bd-backup-' + C.today() + '.json',
    JSON.stringify(state, null, 2), 'application/json'));
  $('#restoreInput').addEventListener('change', (ev) => {
    const file = ev.target.files[0];
    if (!file) return;
    file.text().then((text) => {
      try {
        const parsed = JSON.parse(text);
        if (!parsed || typeof parsed.data !== 'object') throw new Error('bad file');
        confirmDialog('Restore backup?',
          'Current data in this browser will be replaced by the backup file. Continue?',
          'Restore', () => {
            state = parsed;
            if (!state.settings) state.settings = {};
            REGISTRY.forEach((sw) => C.ensureSoftware(state, sw));
            save(); nav.sw = null; render();
            toast('Backup restored successfully.', 'ok');
          });
      } catch (e) { toast('Invalid backup file — nothing was changed.', 'err'); }
      ev.target.value = '';
    });
  });

  /* ---------- Render dispatch ---------- */
  function render() {
    renderSidebar();
    if (!nav.sw) { renderHome(); return; }
    const sw = swByKey(nav.sw);
    if (nav.tab === 'dashboard') renderDashboard(sw);
    else if (nav.tab === 'pos') renderPOS(sw);
    else if (nav.tab === 'ledger') renderLedger(sw);
    else if (nav.tab === 'reports') renderReports(sw);
    else if (nav.tab === 'settings') renderSettings(sw);
    else if (nav.tab.indexOf('entity:') === 0) {
      const en = sw.entities.find((e) => e.id === nav.tab.slice(7));
      if (en) renderEntity(sw, en); else renderDashboard(sw);
    } else renderDashboard(sw);
    $('#view').scrollTop = 0;
  }
  render();
})();

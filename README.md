<p align="center">
  <img src="assets/banner.svg" alt="BizSuite BD — One Platform, Every Business Industry" width="100%">
</p>

# BizSuite BD — One Platform • Every Business Industry

**15 real-world business softwares in one platform** for Bangladesh businesses —
construction to e-commerce — with Bangla + English labels, BDT (৳) formatting,
and every dashboard number computed from your actual records. No dummy stats,
no dead buttons.

Developed by **Shiboshree Roy** • Qodora Software Solution Service Ltd., Banani, Dhaka.

**Current release: v1.0.2** — auto-update from GitHub Releases (Android app
checks on launch + sidebar "Check for update"; web sidebar shows version and
links to the newest release), professional logo & README banner fix.

## The 15 Softwares (App Registry)

| # | Key | Software | বাংলা |
|---|-----|----------|-------|
| 1 | `construction` | Construction & Contracting | কনস্ট্রাকশন ও ঠিকাদারি |
| 2 | `retail_pos` | Retail Shop & POS | দোকান ও পিওএস |
| 3 | `wholesale` | Wholesale & Distribution | পাইকারি ও ডিস্ট্রিবিউশন |
| 4 | `pharmacy` | Pharmacy Management | ফার্মেসি ম্যানেজমেন্ট |
| 5 | `farm` | Farm & Murgi Suite (Poultry, Fish, Dairy, Crop) | ফার্ম ও মুরগি ম্যানেজমেন্ট |
| 6 | `school` | School, Coaching & Madrasa | স্কুল, কোচিং ও মাদ্রাসা |
| 7 | `manufacturing` | Manufacturing & Garments | ম্যানুফ্যাকচারিং ও গার্মেন্টস |
| 8 | `restaurant` | Restaurant & Food | রেস্টুরেন্ট ও ফুড |
| 9 | `rental` | Rental & Real Estate | ভাড়া ও রিয়েল এস্টেট |
| 10 | `clinic` | Clinic & Diagnostic Lab | ক্লিনিক ও ডায়াগনস্টিক ল্যাব |
| 11 | `transport` | Transport & Logistics | পরিবহন ও লজিস্টিকস |
| 12 | `service` | Service, Repair & Salon | সার্ভিস, রিপেয়ার ও সেলুন |
| 13 | `ngo` | NGO & Microfinance | এনজিও ও ক্ষুদ্রঋণ |
| 14 | `hotel` | Hotel & Guest House | হোটেল ও গেস্ট হাউস |
| 15 | `ecommerce` | E-commerce & Online Orders | ই-কমার্স ও অনলাইন অর্ডার |

Full module/field list per software: [docs/MODULES.md](docs/MODULES.md) ·
Machine-readable registry: [data/app-registry.json](data/app-registry.json)

## How to run

No build step, no dependencies.

- **Simplest:** double-click `index.html` — it opens in your browser and works.
- **Or serve it:** `npx serve .` / `python -m http.server` and open the local URL.
- Works on desktop and mobile browsers (responsive sidebar layout).

On first run, clearly-labelled **DEMO** starter records are loaded so you can see
every module working. Delete them anytime with **🧹 Clear demo data** — your own
records are never touched.

## What works in every software

- **Own dashboard** — income, expense, net, total due, record counts, alerts
  (low stock, medicine expiry, overdue, customer dues), recent records — all
  computed live from stored data.
- **Full CRUD per module** — add / view / edit / delete with validation, clear
  error messages, confirm-before-delete, search, status filter, sorting.
- **Correct money math** — `total = subtotal − discount + VAT`,
  `due = total − paid`; totals are auto-calculated, never typed in.
- **Income/Expense ledger** and **date-range reports** with CSV export and
  print view (invoice/receipt/report printing included).
- **Settings** — business name, phone, address, currency symbol.
- **Data separated per software** — switching software never mixes records.
- **Backup / Restore** — full JSON backup of all 15 softwares from the top bar;
  per-software JSON export and per-module CSV export.
- **Retail POS cart billing** — click products, quantity +/−, discount, VAT,
  cash/card/bKash/Nagad/due, change calculation, printable receipt; a sale
  **reduces stock**, updates due/dashboard, and **overselling is blocked**
  with a clear error (stock can never go negative).
- Payment methods everywhere: Cash, Card, bKash, Nagad, Rocket, Bank, Due/Credit
  (COD for e-commerce).

Domain highlights: construction BOQ/running bills & labour; pharmacy
batch/expiry alerts; farm poultry batches (birds/feed/mortality/eggs), fish
ponds, dairy milk, crop plots; school students/fees/results/payroll; garments
production stages (cutting → sewing → finishing); restaurant tables & kitchen
order status; rental leases & monthly rent dues; clinic appointments & lab
report status; transport vehicles/trips/consignments; repair job cards; NGO
members/savings/loans/installments/overdue; hotel rooms/bookings/housekeeping;
e-commerce order pipeline (pending → confirmed → shipped → delivered).

## Honest limits (read this)

- **Local-first, single-device:** data lives in your browser's `localStorage`
  on one device. There is **no multi-user login, no cloud sync, no shared
  database yet** — do not treat this build as a multi-branch production system.
  Take regular JSON backups (top bar ⬇ Backup); clearing browser data without
  a backup loses records.
- **Payments are recorded, not processed:** bKash/Nagad/card are payment-method
  labels for your ledger — there is no live payment-gateway integration.
- **Android app:** the original BizSuite BD / SitePayroll native Android
  (Kotlin + Firebase) source lives in Google AI Studio and is pending export
  (account sign-in). This repository is the workable web suite built from the
  same 15-software registry.
- Print output uses the browser's print dialog (save as PDF from there).

## Roadmap

1. Backend with real database + auth/roles (Laravel/MySQL or Firebase) for
   multi-user, multi-branch use with cloud sync.
2. Export the Android/Firebase source from AI Studio and unify the registry.
3. Barcode scanner support in POS, SMS/email reminders for dues & fees,
   live bKash/Nagad merchant API integration.

## Project structure

```
index.html            App shell (sidebar + topbar)
assets/logo.svg       BizSuite BD logo (scalable master, app-grid "B")
assets/logo-512.png   Logo 512×512
assets/banner.svg     README/social banner 1280×640 (SVG, renders on GitHub)
assets/banner.png     README/social banner PNG (in release/APK bundle)
assets/favicon.png    Browser favicon
css/styles.css        Dark teal/navy + green theme, responsive, print styles
js/registry.js        App Registry: 15 softwares, modules, fields (exact keys/names)
js/core.js            Pure logic: money, store/CRUD, dashboard, POS stock, CSV, reports
js/app.js             UI engine: registry home, dashboards, CRUD screens, POS, reports
js/update.js          Update check: semver + GitHub Releases API, sidebar version/button
data/app-registry.json  Machine-readable registry seed
docs/MODULES.md       Per-software module & field documentation
tests/run-tests.js    Node tests: registry exactness, money, CRUD, POS, dashboard
tests/dom-smoke.js    Headless boot + demo-seed smoke test (DOM shim)
```

## Verify

```bash
node tests/run-tests.js   # 10 checks: registry, money math, CRUD, POS stock, dashboard, CSV
node tests/dom-smoke.js   # boots the app headlessly, seeds all 15 softwares
node tests/update-test.js # semver + GitHub release parsing for auto-update
```

## Changelog

- **v1.0.2** — **Auto-update**: Android app checks GitHub Releases on launch
  (throttled, silent offline, never forced) and from the sidebar
  "Check for update" button; downloads the new APK, verifies SHA-256 when
  published, and opens the installer (allow "Install unknown apps" once).
  Web sidebar shows `Web v1.0.2` with the same check linking to the release.
  Logo banner fix folded in (SVG banner renders in README). APK v1.0.2
  (versionCode 3) installs over v1.0.0/v1.0.1, same signing key, data kept.

- **v1.0.1** — Professional BizSuite BD logo everywhere: web sidebar + registry
  hero, favicon, README/social banner, Android launcher icon (adaptive +
  legacy). Android APK v1.0.1 (versionCode 2) installs over v1.0.0.
- **v1.0.0** — Initial release: 15 business softwares, 91 modules, web suite,
  GitHub Pages live demo, offline Android APK.

## License

MIT © Shiboshree Roy — see [LICENSE](LICENSE).

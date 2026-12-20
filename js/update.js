/* BizSuite BD — update check (web + Android bridge).
   Pure logic (semver + GitHub release parsing) is UMD-exported for Node tests;
   UI wiring runs only in a browser. Fails gracefully offline / on file://. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BizUpdate = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var VERSION = '1.0.2';
  var RELEASES_API = 'https://api.github.com/repos/shiboshreeroydev/bizsuite-bd/releases/latest';
  var RELEASES_PAGE = 'https://github.com/shiboshreeroydev/bizsuite-bd/releases/latest';

  function parseVersion(v) {
    if (typeof v !== 'string') return null;
    var m = v.trim().replace(/^v/i, '').match(/^(\d+)\.(\d+)\.(\d+)(?:[-+].*)?$/);
    if (!m) return null;
    return [parseInt(m[1], 10), parseInt(m[2], 10), parseInt(m[3], 10)];
  }
  /* Returns 1 if a>b, -1 if a<b, 0 if equal, null if either malformed. */
  function compareVersions(a, b) {
    var pa = parseVersion(a), pb = parseVersion(b);
    if (!pa || !pb) return null;
    for (var i = 0; i < 3; i++) {
      if (pa[i] > pb[i]) return 1;
      if (pa[i] < pb[i]) return -1;
    }
    return 0;
  }
  function isNewer(latest, current) {
    var c = compareVersions(latest, current);
    return c !== null && c > 0;
  }
  /* Parse GitHub releases/latest JSON. Returns null on malformed input. */
  function parseLatestRelease(json) {
    if (!json || typeof json !== 'object') return null;
    var tag = typeof json.tag_name === 'string' ? json.tag_name : '';
    if (!parseVersion(tag)) return null;
    var apk = null, checksumUrl = null;
    var assets = Array.isArray(json.assets) ? json.assets : [];
    for (var i = 0; i < assets.length; i++) {
      var a = assets[i] || {};
      var name = typeof a.name === 'string' ? a.name : '';
      var url = typeof a.browser_download_url === 'string' ? a.browser_download_url : '';
      if (!url) continue;
      if (!apk && /\.apk$/i.test(name)) {
        apk = { name: name, url: url, size: typeof a.size === 'number' ? a.size : 0 };
      }
      if (/^SHA256SUMS/i.test(name)) checksumUrl = url;
    }
    return {
      tag: tag,
      version: tag.replace(/^v/i, ''),
      name: typeof json.name === 'string' ? json.name : '',
      notes: typeof json.body === 'string' ? json.body : '',
      htmlUrl: typeof json.html_url === 'string' ? json.html_url : RELEASES_PAGE,
      apk: apk,
      checksumUrl: checksumUrl
    };
  }

  var api = {
    VERSION: VERSION, RELEASES_API: RELEASES_API, RELEASES_PAGE: RELEASES_PAGE,
    parseVersion: parseVersion, compareVersions: compareVersions,
    isNewer: isNewer, parseLatestRelease: parseLatestRelease
  };

  /* ---------- Browser UI (skipped under Node) ---------- */
  if (typeof document !== 'undefined' && typeof window !== 'undefined') {
    var toast = function (msg, kind) {
      var box = document.querySelector('#toasts');
      if (!box) return;
      var t = document.createElement('div');
      t.className = 'toast ' + (kind || '');
      t.textContent = msg;
      box.appendChild(t);
      setTimeout(function () { t.remove(); }, 4200);
    };
    var showUpdateBanner = function (rel) {
      var old = document.querySelector('#updateBanner');
      if (old) old.remove();
      var bar = document.createElement('div');
      bar.id = 'updateBanner';
      bar.className = 'update-banner';
      var text = document.createElement('span');
      text.textContent = 'Update available — BizSuite BD v' + rel.version +
        ' (you have v' + VERSION + '). ';
      var link = document.createElement('a');
      link.href = /^https:\/\/github\.com\//.test(rel.htmlUrl) ? rel.htmlUrl : RELEASES_PAGE;
      link.target = '_blank'; link.rel = 'noopener';
      link.textContent = 'View release & download';
      var close = document.createElement('button');
      close.type = 'button'; close.textContent = 'Later'; close.className = 'btn ghost';
      close.addEventListener('click', function () { bar.remove(); });
      bar.appendChild(text); bar.appendChild(link); bar.appendChild(close);
      document.body.appendChild(bar);
    };
    var checkWebUpdate = function () {
      toast('Checking for update…');
      var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 10000) : null;
      fetch(RELEASES_API, {
        headers: { 'Accept': 'application/vnd.github+json' },
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      }).then(function (json) {
        var rel = parseLatestRelease(json);
        if (!rel) { toast('Could not check — unexpected response.', 'err'); return; }
        if (isNewer(rel.version, VERSION)) showUpdateBanner(rel);
        else toast('You are on the latest version (v' + VERSION + ').', 'ok');
      }).catch(function () {
        toast('Could not check — no internet.', 'err');
      }).then(function () { if (timer) clearTimeout(timer); });
    };
    var init = function () {
      var foot = document.querySelector('.side-foot');
      if (!foot || document.querySelector('#bizsuite-update-item')) return;
      var isAndroid = !!(window.AndroidBridge && window.AndroidBridge.checkForUpdate);
      var appVersion = VERSION;
      if (isAndroid && window.AndroidBridge.getAppVersion) {
        try { appVersion = window.AndroidBridge.getAppVersion() || VERSION; } catch (e) { /* keep web version */ }
      }
      var item = document.createElement('div');
      item.id = 'bizsuite-update-item';
      item.className = 'update-item';
      var label = document.createElement('span');
      label.id = 'bizsuite-version-label';
      label.textContent = (isAndroid ? 'App v' : 'Web v') + appVersion;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'bizsuite-update-btn';
      btn.className = 'update-btn';
      btn.textContent = 'Check for update';
      btn.addEventListener('click', function () {
        if (window.AndroidBridge && window.AndroidBridge.checkForUpdate) {
          window.AndroidBridge.checkForUpdate();
        } else {
          checkWebUpdate();
        }
      });
      item.appendChild(label);
      item.appendChild(btn);
      foot.appendChild(item);
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
    api.checkWebUpdate = checkWebUpdate;
  }

  return api;
});

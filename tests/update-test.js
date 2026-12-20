/* Node tests for js/update.js — semver + GitHub release parsing.
   Run: node tests/update-test.js */
'use strict';
const assert = require('assert');
const U = require('../js/update.js');

let passed = 0;
function check(name, fn) { fn(); passed++; console.log('  ok - ' + name); }

check('semver compare: 1.0.2 < 1.0.10 (numeric, not string)', () => {
  assert.strictEqual(U.compareVersions('1.0.2', '1.0.10'), -1);
  assert.strictEqual(U.compareVersions('v1.0.10', '1.0.2'), 1);
  assert.strictEqual(U.isNewer('1.0.10', '1.0.2'), true);
});
check('semver compare: equal and older', () => {
  assert.strictEqual(U.compareVersions('1.0.2', 'v1.0.2'), 0);
  assert.strictEqual(U.compareVersions('1.0.0', '1.0.2'), -1);
  assert.strictEqual(U.isNewer('1.0.0', '1.0.2'), false);
  assert.strictEqual(U.isNewer('1.0.2', '1.0.2'), false);
});
check('semver compare: malformed returns null, never "newer"', () => {
  assert.strictEqual(U.compareVersions('banana', '1.0.2'), null);
  assert.strictEqual(U.compareVersions('1.0', '1.0.2'), null);
  assert.strictEqual(U.compareVersions(null, '1.0.2'), null);
  assert.strictEqual(U.isNewer('banana', '1.0.2'), false);
});
check('parseLatestRelease: tag + apk asset + checksum extracted', () => {
  const rel = U.parseLatestRelease({
    tag_name: 'v1.0.3',
    name: 'BizSuite BD v1.0.3',
    body: 'Notes here',
    html_url: 'https://github.com/shiboshreeroydev/bizsuite-bd/releases/tag/v1.0.3',
    assets: [
      { name: 'bizsuite-bd-v1.0.3.zip', browser_download_url: 'https://example.com/web.zip', size: 123 },
      { name: 'BizSuiteBD-1.0.3.apk', browser_download_url: 'https://example.com/app.apk', size: 374606 },
      { name: 'SHA256SUMS-v1.0.3', browser_download_url: 'https://example.com/sums', size: 200 },
    ],
  });
  assert.strictEqual(rel.version, '1.0.3');
  assert.strictEqual(rel.apk.name, 'BizSuiteBD-1.0.3.apk');
  assert.strictEqual(rel.apk.url, 'https://example.com/app.apk');
  assert.strictEqual(rel.apk.size, 374606);
  assert.strictEqual(rel.checksumUrl, 'https://example.com/sums');
});
check('parseLatestRelease: no apk asset -> apk null, still parses', () => {
  const rel = U.parseLatestRelease({
    tag_name: 'v1.0.3', assets: [{ name: 'web.zip', browser_download_url: 'https://example.com/w.zip', size: 1 }],
  });
  assert.strictEqual(rel.version, '1.0.3');
  assert.strictEqual(rel.apk, null);
  assert.strictEqual(rel.checksumUrl, null);
});
check('parseLatestRelease: malformed JSON shapes return null', () => {
  assert.strictEqual(U.parseLatestRelease(null), null);
  assert.strictEqual(U.parseLatestRelease('nope'), null);
  assert.strictEqual(U.parseLatestRelease({}), null);
  assert.strictEqual(U.parseLatestRelease({ tag_name: 'latest' }), null);
});
check('current version is 1.0.2 and API points at the real repo', () => {
  assert.strictEqual(U.VERSION, '1.0.2');
  assert.ok(U.RELEASES_API.includes('shiboshreeroydev/bizsuite-bd/releases/latest'));
});

console.log('update-test: all ' + passed + ' checks passed ✅');

import test from 'node:test';
import assert from 'node:assert/strict';
import { PRESETS, CLEAN_CSV_SAMPLE, ISSUE_CSV_SAMPLE } from '../src/presets.js';
import {
  evaluateSearchCatalog,
  auditSearchLogCsv,
  exportSafeCsv,
  renderSynonymJson,
  renderSynonymCardHtml,
  runSynChecks,
  buildCostMatrix,
} from '../src/calculations.js';

test('evaluateSearchCatalog passes all 3 presets with SAFE verdict', () => {
  for (const p of PRESETS) {
    const ev = evaluateSearchCatalog(p);
    assert.equal(ev.verdict, 'SAFE', `${p.id} should be SAFE`);
    assert.equal(ev.zeroResultRatePct, 0);
    assert.ok(ev.activeResult.status === 'synonym' || ev.activeResult.status === 'direct');
  }
});

test('evaluateSearchCatalog flags collisions, stopwords, and lost revenue when disabled', () => {
  const bad = structuredClone(PRESETS[0]);
  bad.groups[0].enabled = false;
  bad.groups[1].terms = 't-shirt, trainers, best';
  bad.activeQuery = 'kicks';
  const ev = evaluateSearchCatalog(bad);
  assert.equal(ev.verdict, 'RISK');
  assert.ok(ev.collisionCount >= 1);
  assert.ok(ev.stopwordCount >= 1);
  assert.ok(ev.zeroVolume > 0);
  assert.ok(ev.monthlyLostRevenueUsd > 0);
  assert.equal(ev.activeResult.status, 'zero');
});

test('auditSearchLogCsv flags all 7 defects', () => {
  const audit = auditSearchLogCsv(ISSUE_CSV_SAMPLE);
  const allFlags = new Set(audit.rows.flatMap((r) => r.flags));
  for (const f of [
    'FORMULA_RISK',
    'MISSING_FIELD',
    'DUPLICATE_QUERY',
    'SYNONYM_COLLISION',
    'STOPWORD_OR_PII',
    'ZERO_RESULT_HIGH_VOL',
    'INVALID_REDIRECT_URL',
  ]) {
    assert.ok(allFlags.has(f), `missing flag ${f}`);
  }
});

test('exportSafeCsv escapes formula prefix and adds UTF-8 BOM', () => {
  const audit = auditSearchLogCsv(ISSUE_CSV_SAMPLE);
  const out = exportSafeCsv(audit);
  assert.ok(out.startsWith('\uFEFF'));
  assert.ok(out.includes("'=HYPERLINK"));
});

test('renderSynonymCardHtml stays under 2048 bytes, zero script, and omits COGS', () => {
  for (const p of PRESETS) {
    const html = renderSynonymCardHtml(p, true);
    const bytes = new TextEncoder().encode(html).length;
    assert.ok(bytes < 2048, `${p.id} card too large: ${bytes}`);
    assert.ok(!/<script/i.test(html));
    const bodyOnly = html.replace(/<style>[\s\S]*?<\/style>/i, '');
    assert.ok(!/cogs|margin/i.test(bodyOnly));
  }
});

test('renderSynonymJson emits valid array with active rules', () => {
  const arr = JSON.parse(renderSynonymJson(PRESETS[0]));
  assert.equal(arr.length, 5);
  assert.equal(arr[0].type, 'synonym');
  assert.ok(arr[0].terms.includes('trainers'));
});

test('runSynChecks passes 10/10 and buildCostMatrix computes up to $21,941 savings', () => {
  const audit = auditSearchLogCsv(CLEAN_CSV_SAMPLE);
  const checks = runSynChecks(PRESETS[0], audit, true);
  assert.equal(checks.length, 10);
  assert.ok(checks.every((c) => c.pass), JSON.stringify(checks.filter((c) => !c.pass)));
  const matrix = buildCostMatrix();
  assert.equal(matrix.length, 4);
  assert.equal(matrix[0].totals[3] - matrix[3].totals[3], 21941);
});

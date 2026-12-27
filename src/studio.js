/**
 * SynBench 四页签工作台交互：规则模拟、SY01–SY10 与三年费用、5,000 行 CSV 审核、零脚本说明卡 / JSON 与 90 天简报。
 */
import { PRESETS, CLEAN_CSV_SAMPLE, ISSUE_CSV_SAMPLE } from './presets.js';
import {
  evaluateSearchCatalog,
  auditSearchLogCsv,
  exportSafeCsv,
  renderSynonymJson,
  renderSynonymCardHtml,
  runSynChecks,
  buildCostMatrix,
  escapeHtml,
} from './calculations.js';
import { SITE } from './identity.js';
import { fetchAccountState, startCheckout, getSavedToken } from './login.js';

const zh = typeof document !== 'undefined' && document.documentElement.lang.startsWith('zh');
let state = {
  presetId: PRESETS[0].id,
  spec: structuredClone(PRESETS[0]),
  includeNotice: true,
  csvText: CLEAN_CSV_SAMPLE,
  csvAudit: auditSearchLogCsv(CLEAN_CSV_SAMPLE, SITE.freeMaxRows),
  account: { signedIn: false, pro: false, user: null, token: '' },
};

function currentLimit() { return state.account.pro ? SITE.proMaxRows : SITE.freeMaxRows; }

function updateCsvAudit() {
  state.csvAudit = auditSearchLogCsv(state.csvText, currentLimit());
}

function renderTab1() {
  const ev = evaluateSearchCatalog(state.spec);
  const badge = document.getElementById('sim-verdict');
  if (badge) {
    badge.textContent = ev.verdict;
    badge.className = `pill-badge ${ev.verdict === 'SAFE' ? 'is-ok' : (ev.verdict === 'REVIEW' ? 'is-warn' : 'is-bad')}`;
  }
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set('sk-zero', `${ev.zeroResultRatePct}%`);
  set('sk-lost', `$${ev.monthlyLostRevenueUsd.toLocaleString()}`);
  set('sk-terms', `${ev.totalTerms} terms`);
  set('sk-saved', `$${ev.annualRecoveredRevenueUsd.toLocaleString()}`);

  const matchBox = document.getElementById('sim-match-box');
  if (matchBox) {
    const ar = ev.activeResult;
    matchBox.innerHTML = ar.matches.length === 0
      ? `<div class="sy-miss">${zh ? `“${escapeHtml(ar.query)}” 当前返回 0 件商品` : `“${escapeHtml(ar.query)}” returns 0 items`}</div>`
      : ar.matches.map((m) => `<div class="sy-hit"><strong>${escapeHtml(m.title)}</strong><span>${escapeHtml(m.sku)} · ${ar.status === 'synonym' ? (zh ? '同义词命中' : 'synonym hit') : (zh ? '直接命中' : 'direct hit')}</span></div>`).join('');
  }

  const tbody = document.getElementById('syn-rows');
  if (tbody) {
    tbody.innerHTML = state.spec.groups.map((g, i) => {
      const pg = ev.groups[i];
      const pill = pg.dupes.length
        ? `<span class="pill-badge is-bad">${zh ? '冲突' : 'DUP'}</span>`
        : (pg.hasStop ? `<span class="pill-badge is-bad">${zh ? '停用词' : 'STOP'}</span>` : (pg.enabled ? `<span class="pill-badge is-ok">OK</span>` : `<span class="pill-badge is-warn">OFF</span>`));
      return `<tr>
        <td><input type="checkbox" data-idx="${i}" data-field="enabled" ${g.enabled !== false ? 'checked' : ''} aria-label="Toggle group ${i + 1}"></td>
        <td><input class="sy-in" type="text" data-idx="${i}" data-field="primary" value="${escapeHtml(g.primary)}"></td>
        <td><input class="sy-in" type="text" data-idx="${i}" data-field="terms" value="${escapeHtml(g.terms)}"></td>
        <td><input class="sy-in sy-num" type="number" min="0" data-idx="${i}" data-field="monthlyVolume" value="${escapeHtml(g.monthlyVolume)}"></td>
        <td>${pill}</td>
      </tr>`;
    }).join('');
    tbody.querySelectorAll('input').forEach((inp) => {
      inp.addEventListener('change', (e) => {
        const idx = Number(e.target.dataset.idx);
        const f = e.target.dataset.field;
        if (f === 'enabled') state.spec.groups[idx].enabled = Boolean(e.target.checked);
        else if (f === 'monthlyVolume') state.spec.groups[idx].monthlyVolume = Number(e.target.value) || 0;
        else state.spec.groups[idx][f] = e.target.value;
        renderAll();
      });
    });
  }
}

function renderTab2() {
  const checks = runSynChecks(state.spec, state.csvAudit, state.includeNotice);
  const passCount = checks.filter((c) => c.pass).length;
  const scoreEl = document.getElementById('qa-score');
  if (scoreEl) scoreEl.textContent = `${passCount}/10 (${passCount * 10}%)`;
  const listEl = document.getElementById('qa-list');
  if (listEl) {
    listEl.innerHTML = checks.map((c) => (
      `<div class="sy-qa-row"><span class="sy-qa-id">${c.id}</span><span class="sy-qa-label">${escapeHtml(zh ? c.labelZh : c.labelEn)}</span><span class="pill-badge ${c.pass ? 'is-ok' : 'is-bad'}">${c.pass ? 'PASS' : 'FAIL'}</span></div>`
    )).join('');
  }
  const mEl = document.getElementById('cost-matrix-body');
  if (mEl) {
    mEl.innerHTML = buildCostMatrix().map((row) => (
      `<tr${row.isSelf ? ' class="is-self"' : ''}><td><strong>${escapeHtml(row.name)}</strong></td><td>${escapeHtml(row.billing)}</td>${row.totals.map((v) => `<td class="num">$${v.toLocaleString()}</td>`).join('')}</tr>`
    )).join('');
  }
}

function renderTab3() {
  const a = state.csvAudit;
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set('ck-rows', String(a.totalRows));
  set('ck-issues', String(a.issueCount));
  set('ck-formula', String(a.formulaCount));
  set('ck-clean', `${a.cleanPct}%`);
  const tb = document.getElementById('csv-body');
  if (tb) {
    tb.innerHTML = a.rows.slice(0, 40).map((r) => (
      `<tr><td>${r.rowNum}</td><td><strong>${escapeHtml(r.query || '—')}</strong></td><td>${r.vol}</td><td>${r.resultsCount}</td><td>${escapeHtml(r.synTarget || '—')}</td><td>${r.flags.length ? r.flags.map((f) => `<span class="pill-badge is-bad">${f}</span>`).join(' ') : '<span class="pill-badge is-ok">OK</span>'}</td></tr>`
    )).join('');
  }
}

function renderTab4() {
  const html = renderSynonymCardHtml(state.spec, state.includeNotice);
  const bytes = new TextEncoder().encode(html).length;
  const bytesEl = document.getElementById('card-bytes');
  if (bytesEl) bytesEl.textContent = `${bytes} B`;
  const preview = document.getElementById('card-preview');
  if (preview) preview.innerHTML = html;
  const code = document.getElementById('card-code');
  if (code) code.value = html;
  const jsonBox = document.getElementById('json-code');
  if (jsonBox) jsonBox.value = renderSynonymJson(state.spec);
}

function renderAuthStatus() {
  const pill = document.getElementById('auth-tier');
  if (pill) {
    pill.textContent = state.account.pro
      ? (zh ? 'Pro · 5,000 行已解锁' : 'Pro · 5,000-row unlocked')
      : (zh ? '免费版 · 20 行上限' : 'Free · 20-row cap');
  }
}

function renderAll() {
  renderAuthStatus();
  renderTab1();
  renderTab2();
  renderTab3();
  renderTab4();
}

function requirePro(btn) {
  if (state.account.pro) return true;
  if (confirm(zh ? 'Pro 版一次买断 $19（使用 WELCOME25 实付 $14.25）即可解锁 5,000 行安全导出、代码复制、JSON 下载与 90 天脱敏简报。立即前往结账？' : 'Unlock SynBench Pro ($19 once, $14.25 with WELCOME25) for 5,000-row safe CSV export, HTML/JSON copy, spec download, and 90-day share links. Proceed to checkout?')) {
    startCheckout(btn);
  }
  return false;
}

document.addEventListener('DOMContentLoaded', async () => {
  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = btn.dataset.tab;
      document.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('is-on', b === btn));
      document.querySelectorAll('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== t; });
    });
  });
  document.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = PRESETS.find((x) => x.id === btn.dataset.preset);
      if (!p) return;
      state.presetId = p.id;
      state.spec = structuredClone(p);
      document.querySelectorAll('[data-preset]').forEach((b) => b.classList.toggle('is-on', b === btn));
      const bindVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
      bindVal('in-store', state.spec.storeName);
      bindVal('in-aov', state.spec.aovUsd);
      bindVal('in-cvr', state.spec.searchCvrPct);
      bindVal('in-query', state.spec.activeQuery);
      renderAll();
    });
  });

  const bindInput = (id, key, isNum = false) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', () => {
      state.spec[key] = isNum ? (Number(el.value) || 0) : el.value;
      renderAll();
    });
  };
  bindInput('in-store', 'storeName');
  bindInput('in-aov', 'aovUsd', true);
  bindInput('in-cvr', 'searchCvrPct', true);
  bindInput('in-query', 'activeQuery');

  const noticeEl = document.getElementById('in-notice');
  if (noticeEl) noticeEl.addEventListener('change', (e) => { state.includeNotice = Boolean(e.target.checked); renderAll(); });

  const csvEl = document.getElementById('csv-input');
  if (csvEl) {
    csvEl.value = state.csvText;
    csvEl.addEventListener('input', () => { state.csvText = csvEl.value; updateCsvAudit(); renderAll(); });
  }
  const loadBtn = (id, text) => {
    const b = document.getElementById(id);
    if (b) b.addEventListener('click', () => { state.csvText = text; if (csvEl) csvEl.value = text; updateCsvAudit(); renderAll(); });
  };
  loadBtn('btn-csv-clean', CLEAN_CSV_SAMPLE);
  loadBtn('btn-csv-issue', ISSUE_CSV_SAMPLE);

  const fileIn = document.getElementById('csv-file');
  if (fileIn) fileIn.addEventListener('change', async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    state.csvText = await f.text();
    if (csvEl) csvEl.value = state.csvText;
    updateCsvAudit();
    renderAll();
  });

  const exportCsvBtn = document.getElementById('btn-export-csv');
  if (exportCsvBtn) exportCsvBtn.addEventListener('click', () => {
    if (!requirePro(exportCsvBtn)) return;
    const blob = new Blob([exportSafeCsv(state.csvAudit)], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'synbench-safe-search-log.csv'; a.click();
  });
  const copyHtmlBtn = document.getElementById('btn-copy-html');
  if (copyHtmlBtn) copyHtmlBtn.addEventListener('click', async () => {
    if (!requirePro(copyHtmlBtn)) return;
    await navigator.clipboard.writeText(renderSynonymCardHtml(state.spec, state.includeNotice));
    copyHtmlBtn.textContent = zh ? '已复制 HTML' : 'HTML Copied';
    setTimeout(() => { copyHtmlBtn.textContent = zh ? '复制零脚本说明卡' : 'Copy HTML Card'; }, 1600);
  });
  const copyJsonBtn = document.getElementById('btn-copy-json');
  if (copyJsonBtn) copyJsonBtn.addEventListener('click', async () => {
    if (!requirePro(copyJsonBtn)) return;
    await navigator.clipboard.writeText(renderSynonymJson(state.spec));
    copyJsonBtn.textContent = zh ? '已复制 JSON' : 'JSON Copied';
    setTimeout(() => { copyJsonBtn.textContent = zh ? '复制同义词 JSON' : 'Copy Synonym JSON'; }, 1600);
  });
  const dlJsonBtn = document.getElementById('btn-dl-json');
  if (dlJsonBtn) dlJsonBtn.addEventListener('click', () => {
    if (!requirePro(dlJsonBtn)) return;
    const blob = new Blob([renderSynonymJson(state.spec)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'synbench-synonyms.json'; a.click();
  });
  const shareBtn = document.getElementById('btn-share');
  if (shareBtn) shareBtn.addEventListener('click', async () => {
    if (!requirePro(shareBtn)) return;
    const out = document.getElementById('share-out');
    const ev = evaluateSearchCatalog(state.spec);
    const res = await fetch('/api/shares', {
      method: 'POST',
      headers: { Authorization: `Bearer ${getSavedToken()}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: `${state.spec.storeName} · Synonym Spec`,
        teamLabel: 'Merchandising Ops',
        payload: {
          storeName: state.spec.storeName,
          zeroResultRatePct: ev.zeroResultRatePct,
          annualRecoveredRevenueUsd: ev.annualRecoveredRevenueUsd,
          rules: JSON.parse(renderSynonymJson(state.spec)),
        },
      }),
    });
    const data = await res.json().catch(() => null);
    if (out) out.innerHTML = res.ok && data?.shareUrl ? `<a href="${escapeHtml(data.shareUrl)}" target="_blank" rel="noopener">${escapeHtml(data.shareUrl)}</a>` : (zh ? '创建简报失败，请稍后重试' : 'Unable to create share link.');
  });

  renderAll();
  state.account = await fetchAccountState();
  updateCsvAudit();
  renderAll();
});

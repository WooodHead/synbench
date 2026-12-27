/**
 * SynBench 首页实时站内搜索同义词诊断台交互脚本。
 */
import { PRESETS } from './presets.js';
import { evaluateSearchCatalog, escapeHtml } from './calculations.js';

const zh = typeof document !== 'undefined' && document.documentElement.lang.startsWith('zh');
let activePreset = structuredClone(PRESETS[0]);
let synEnabled = true;

function currentSpec() {
  const input = document.getElementById('hero-query-input');
  const q = input ? input.value : activePreset.activeQuery;
  return {
    ...activePreset,
    activeQuery: q,
    groups: activePreset.groups.map((g) => ({ ...g, enabled: synEnabled ? g.enabled : false })),
  };
}

function renderHero() {
  const stage = document.getElementById('hero-stage');
  if (!stage) return;
  const spec = currentSpec();
  const ev = evaluateSearchCatalog(spec);
  const ar = ev.activeResult;

  const badgeEl = document.getElementById('hero-verdict');
  if (badgeEl) {
    badgeEl.textContent = ar.status === 'zero' ? (zh ? '0 结果漏单' : '0 RESULTS') : (ar.status === 'synonym' ? (zh ? '同义词命中' : 'SYNONYM HIT') : (ar.status === 'direct' ? (zh ? '直接命中' : 'DIRECT HIT') : '—'));
    badgeEl.className = `pill-badge ${ar.status === 'zero' ? 'is-bad' : 'is-ok'}`;
  }

  const hitsEl = document.getElementById('hero-hits');
  if (hitsEl) {
    if (ar.matches.length === 0) {
      hitsEl.innerHTML = `<div class="sy-miss">${zh ? `未找到匹配 “${escapeHtml(ar.query || '...')}” 的商品。顾客离开后将计入月度流失订单。` : `No catalog items matched “${escapeHtml(ar.query || '...')}”. Shoppers hit a dead end and bounce.`}</div>`;
    } else {
      hitsEl.innerHTML = ar.matches.map((m) => (
        `<div class="sy-hit"><strong>${escapeHtml(m.title)}</strong><span>${escapeHtml(m.sku)} · ${ar.status === 'synonym' ? (zh ? `经 ${escapeHtml(ar.viaGroup)} 救回` : `via ${escapeHtml(ar.viaGroup)}`) : (zh ? '标题直匹' : 'exact match')}</span></div>`
      )).join('');
    }
  }

  const chipsEl = document.getElementById('hero-query-chips');
  if (chipsEl) {
    chipsEl.innerHTML = activePreset.testQueries.map((q) => (
      `<button type="button" class="sy-qchip${q === spec.activeQuery.trim().toLowerCase() ? ' is-on' : ''}" data-q="${escapeHtml(q)}">${escapeHtml(q)}</button>`
    )).join('');
    chipsEl.querySelectorAll('[data-q]').forEach((b) => {
      b.addEventListener('click', () => {
        const inp = document.getElementById('hero-query-input');
        if (inp) inp.value = b.dataset.q;
        renderHero();
      });
    });
  }

  const setText = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  setText('hk-zero', `${ev.zeroResultRatePct}%`);
  setText('hk-orders', String(ev.monthlyLostOrders));
  setText('hk-lost', `$${ev.monthlyLostRevenueUsd.toLocaleString()}`);
  setText('hk-saved', `$${ev.annualRecoveredRevenueUsd.toLocaleString()}`);
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const found = PRESETS.find((p) => p.id === btn.dataset.preset);
      if (!found) return;
      activePreset = structuredClone(found);
      document.querySelectorAll('[data-preset]').forEach((b) => b.classList.toggle('is-on', b === btn));
      const inp = document.getElementById('hero-query-input');
      if (inp) inp.value = activePreset.activeQuery;
      renderHero();
    });
  });
  const toggle = document.getElementById('hero-syn-toggle');
  if (toggle) toggle.addEventListener('change', (e) => { synEnabled = Boolean(e.target.checked); renderHero(); });
  const inp = document.getElementById('hero-query-input');
  if (inp) inp.addEventListener('input', renderHero);
  renderHero();
});

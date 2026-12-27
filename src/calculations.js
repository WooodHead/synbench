/**
 * SynBench 核心测算与审核引擎：站内搜索同义词 live 匹配、冲突检测、零结果损失测算、SY01–SY10、5,000 行 CSV 与零脚本 <2 KB 说明卡。
 */
import { STOPWORDS } from './presets.js';

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function num(v, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export function splitTerms(raw) {
  return String(raw ?? '')
    .split(',')
    .map((s) => s.trim().toLowerCase().replace(/\s+/g, ' '))
    .filter(Boolean);
}

const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const PAN_RE = /\b(?:\d[ -]*?){14,15}\d\b/;

export function evaluateSearchCatalog(spec) {
  const catalog = spec.catalog || [];
  const groups = spec.groups || [];
  const aov = Math.max(1, num(spec.aovUsd, 80));
  const cvr = Math.max(0.1, num(spec.searchCvrPct, 2.5)) / 100;
  const activeQuery = String(spec.activeQuery || '').trim().toLowerCase().replace(/\s+/g, ' ');

  const termOwners = new Map();
  let collisionCount = 0;
  let stopwordCount = 0;
  let shortTermCount = 0;
  let emptyGroupCount = 0;
  let totalTerms = 0;

  const parsedGroups = groups.map((g) => {
    const terms = splitTerms(g.terms);
    const vol = Math.max(0, num(g.monthlyVolume, 0));
    const uniqueInGroup = [...new Set(terms)];
    const hasStop = uniqueInGroup.some((t) => STOPWORDS.has(t));
    const hasShort = uniqueInGroup.some((t) => t.length < 3);
    if (uniqueInGroup.length < 2) emptyGroupCount++;
    if (hasStop) stopwordCount++;
    if (hasShort) shortTermCount++;
    totalTerms += uniqueInGroup.length;

    const dupes = [];
    for (const t of uniqueInGroup) {
      if (termOwners.has(t) && termOwners.get(t) !== g.id) {
        collisionCount++;
        dupes.push(t);
      } else {
        termOwners.set(t, g.id);
      }
    }

    const enabled = g.enabled !== false;
    return {
      ...g,
      primary: String(g.primary || uniqueInGroup[0] || '').trim().toLowerCase(),
      termList: uniqueInGroup,
      monthlyVolume: vol,
      enabled,
      hasStop,
      hasShort,
      dupes,
    };
  });

  function matchQuery(q) {
    const clean = String(q || '').trim().toLowerCase().replace(/\s+/g, ' ');
    if (!clean) return { query: clean, status: 'empty', matches: [], viaGroup: null };
    const tokens = clean.split(' ');
    const direct = catalog.filter((item) => {
      const hay = `${item.title} ${item.tags}`.toLowerCase();
      return hay.includes(clean) || tokens.every((tk) => hay.includes(tk));
    });
    if (direct.length > 0) return { query: clean, status: 'direct', matches: direct, viaGroup: null };
    for (const g of parsedGroups) {
      if (!g.enabled) continue;
      if (g.termList.includes(clean)) {
        const expanded = [g.primary, ...g.termList];
        const synMatches = catalog.filter((item) => {
          const hay = `${item.title} ${item.tags}`.toLowerCase();
          return expanded.some((et) => et && hay.includes(et));
        });
        if (synMatches.length > 0) {
          return { query: clean, status: 'synonym', matches: synMatches, viaGroup: g.id };
        }
      }
    }
    return { query: clean, status: 'zero', matches: [], viaGroup: null };
  }

  let totalVolume = 0;
  let rescuedVolume = 0;
  let zeroVolume = 0;
  let activeGroupCount = 0;
  const queryResults = parsedGroups.map((g) => {
    totalVolume += g.monthlyVolume;
    if (g.enabled) activeGroupCount++;
    const sampleTerm = g.termList.find((t) => t !== g.primary) || g.termList[0] || '';
    const r = matchQuery(sampleTerm);
    if (r.status === 'zero') zeroVolume += g.monthlyVolume;
    else rescuedVolume += g.monthlyVolume;
    return { groupId: g.id, term: sampleTerm, status: r.status, volume: g.monthlyVolume, matchCount: r.matches.length };
  });

  const activeResult = matchQuery(activeQuery);
  const zeroResultRatePct = totalVolume > 0 ? +((zeroVolume / totalVolume) * 100).toFixed(1) : 0;
  const monthlyLostOrders = Math.round(zeroVolume * cvr);
  const monthlyLostRevenueUsd = Math.round(zeroVolume * cvr * aov);
  const annualRecoveredRevenueUsd = Math.round(rescuedVolume * cvr * aov * 12);

  const verdict = (collisionCount > 0 || stopwordCount > 0 || emptyGroupCount > 0)
    ? 'RISK'
    : (zeroResultRatePct > 0 || shortTermCount > 0 ? 'REVIEW' : 'SAFE');

  return {
    groups: parsedGroups,
    queryResults,
    activeResult,
    totalTerms,
    activeGroupCount,
    collisionCount,
    stopwordCount,
    shortTermCount,
    emptyGroupCount,
    totalVolume,
    rescuedVolume,
    zeroVolume,
    zeroResultRatePct,
    monthlyLostOrders,
    monthlyLostRevenueUsd,
    annualRecoveredRevenueUsd,
    verdict,
  };
}

export function parseCsvRfc4180(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  const s = String(text ?? '').replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (inQuotes) {
      if (ch === '"') {
        if (s[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else field += ch;
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field); field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some((c) => c.trim() !== '')) rows.push(row);
      row = [];
    } else field += ch;
  }
  row.push(field);
  if (row.some((c) => c.trim() !== '')) rows.push(row);
  return rows;
}

const FORMULA_PREFIX = /^[=+\-@\t\r]/;
const PURE_NEG_NUM = /^-\d+(\.\d+)?$/;

function isSafeRedirect(url) {
  if (!url) return true;
  if (url.startsWith('/') && !url.startsWith('//')) return true;
  try {
    const u = new URL(url);
    return u.protocol === 'https:';
  } catch {
    return false;
  }
}

export function auditSearchLogCsv(csvText, maxRows = 5000) {
  const matrix = parseCsvRfc4180(csvText);
  if (matrix.length < 2) {
    return { headers: [], rows: [], totalRows: 0, truncated: false, issueCount: 0, formulaCount: 0, cleanPct: 100 };
  }
  const headers = matrix[0].map((h) => h.trim().toLowerCase());
  const idx = (n) => headers.indexOf(n);
  const iQ = idx('query'), iVol = idx('monthly_searches'), iRes = idx('results_count');
  const iClicks = idx('clicks'), iSyn = idx('synonym_target'), iRedir = idx('redirect_url');
  const iGrp = idx('group_id'), iNotes = idx('notes');

  const body = matrix.slice(1);
  const truncated = body.length > maxRows;
  const slice = body.slice(0, maxRows);
  const seenQuery = new Map();
  const rows = [];
  let issueCount = 0;
  let formulaCount = 0;
  const numCols = new Set([iVol, iRes, iClicks]);

  for (let r = 0; r < slice.length; r++) {
    const raw = slice[r];
    const get = (i) => (i >= 0 ? String(raw[i] ?? '').trim() : '');
    const query = get(iQ);
    const vol = Number(get(iVol));
    const resultsCount = Number(get(iRes));
    const clicks = Number(get(iClicks));
    const synTarget = get(iSyn);
    const redirectUrl = get(iRedir);
    const groupId = get(iGrp);
    const notes = get(iNotes);

    const flags = [];
    let hasFormula = false;
    for (let c = 0; c < raw.length; c++) {
      const val = String(raw[c] ?? '').trim();
      if (!val) continue;
      if (FORMULA_PREFIX.test(val) && !(numCols.has(c) && PURE_NEG_NUM.test(val))) hasFormula = true;
    }
    if (hasFormula) { flags.push('FORMULA_RISK'); formulaCount++; }

    if (!query || !Number.isFinite(vol) || !Number.isFinite(resultsCount)) {
      flags.push('MISSING_FIELD');
    }
    const qKey = query.toLowerCase();
    if (qKey) {
      if (seenQuery.has(qKey)) {
        flags.push('DUPLICATE_QUERY');
        const prev = seenQuery.get(qKey);
        if (prev.syn !== synTarget.toLowerCase() || prev.grp !== groupId.toLowerCase()) {
          flags.push('SYNONYM_COLLISION');
        }
      } else {
        seenQuery.set(qKey, { syn: synTarget.toLowerCase(), grp: groupId.toLowerCase() });
      }
      if (STOPWORDS.has(qKey) || EMAIL_RE.test(query) || PAN_RE.test(query)) {
        flags.push('STOPWORD_OR_PII');
      }
    }
    if (Number.isFinite(resultsCount) && resultsCount === 0 && Number.isFinite(vol) && vol >= 50 && !synTarget && !redirectUrl) {
      flags.push('ZERO_RESULT_HIGH_VOL');
    }
    if (redirectUrl && !isSafeRedirect(redirectUrl)) {
      flags.push('INVALID_REDIRECT_URL');
    }

    if (flags.length > 0) issueCount++;
    rows.push({
      rowNum: r + 1,
      raw,
      query,
      vol: Number.isFinite(vol) ? vol : 0,
      resultsCount: Number.isFinite(resultsCount) ? resultsCount : 0,
      clicks: Number.isFinite(clicks) ? clicks : 0,
      synTarget,
      redirectUrl,
      groupId,
      notes,
      flags,
    });
  }
  const cleanPct = rows.length ? Math.round(((rows.length - issueCount) / rows.length) * 100) : 100;
  return { headers, rows, totalRows: rows.length, truncated, issueCount, formulaCount, cleanPct };
}

function csvCellEscape(val, isNumeric = false) {
  let s = String(val ?? '');
  if (FORMULA_PREFIX.test(s) && !(isNumeric && PURE_NEG_NUM.test(s))) s = `'${s}`;
  if (/[",\n\r]/.test(s)) s = `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function exportSafeCsv(audit) {
  const numCols = new Set(['monthly_searches', 'results_count', 'clicks']);
  const head = audit.headers.join(',');
  const lines = audit.rows.map((r) => audit.headers.map((h, i) => csvCellEscape(r.raw[i] ?? '', numCols.has(h))).join(','));
  return `\uFEFF${head}\n${lines.join('\n')}`;
}

export function renderSynonymJson(spec) {
  const active = (spec.groups || []).filter((g) => g.enabled !== false);
  const rules = active.map((g) => ({
    id: String(g.id || '').trim() || 'rule',
    type: 'synonym',
    terms: [...new Set(splitTerms(g.terms))],
  })).filter((r) => r.terms.length >= 2);
  return JSON.stringify(rules, null, 2);
}

export function renderSynonymCardHtml(spec, includeNotice = true) {
  const ev = evaluateSearchCatalog(spec);
  const store = escapeHtml(spec.storeName || 'Store Search Spec');
  const rows = ev.groups.filter((g) => g.enabled).map((g) => (
    `<tr><td>${escapeHtml(g.primary)}</td><td>${escapeHtml(g.termList.join(', '))}</td><td class="n">${g.monthlyVolume.toLocaleString()}</td></tr>`
  )).join('');
  const disc = includeNotice ? '<p class="d">Search synonym reference only; does not index live storefronts.</p>' : '';
  return `<section class="syc"><style>.syc{font:12px/1.45 -apple-system,Segoe UI,sans-serif;color:#1e1b18;max-width:460px;padding:12px;border:1px solid #e3ddd3;background:#fffdfa}.syc b{display:block;font-size:13px;color:#b45309}.syc table{width:100%;border-collapse:collapse;margin:8px 0}.syc th,.syc td{padding:4px 3px;border-bottom:1px solid #ece7de;text-align:left;vertical-align:top}.syc .n{text-align:right;white-space:nowrap}.syc .d{margin:6px 0 0;font-size:10px;color:#575049}</style><b>${store} · Search Synonyms</b><table><thead><tr><th>Head</th><th>Terms</th><th class="n">Vol/mo</th></tr></thead><tbody>${rows}</tbody></table><p class="d">Zero-result rate: ${ev.zeroResultRatePct}% · Est. recovered/yr: $${ev.annualRecoveredRevenueUsd.toLocaleString()}</p>${disc}</section>`;
}

export function runSynChecks(spec, csvAudit, includeNotice = true) {
  const ev = evaluateSearchCatalog(spec);
  const html = renderSynonymCardHtml(spec, includeNotice);
  const cardBytes = new TextEncoder().encode(html).length;
  const maxTermsPerGroup = ev.groups.reduce((m, g) => Math.max(m, g.termList.length), 0);
  const hasPiiInGroups = ev.groups.some((g) => EMAIL_RE.test(g.terms) || PAN_RE.test(g.terms));
  return [
    { id: 'SY01', labelEn: 'At least 1 active synonym group configured', labelZh: '至少配置 1 组启用的同义词规则', pass: ev.activeGroupCount >= 1 },
    { id: 'SY02', labelEn: 'Zero duplicate terms across synonym groups', labelZh: '不同规则组之间无重复冲突词条', pass: ev.collisionCount === 0 },
    { id: 'SY03', labelEn: 'No generic stopwords polluting synonym sets', labelZh: '无常见泛停用词混入同义词组', pass: ev.stopwordCount === 0 },
    { id: 'SY04', labelEn: 'Every group contains at least 2 distinct terms', labelZh: '每组至少包含 2 个独立同义词', pass: ev.emptyGroupCount === 0 },
    { id: 'SY05', labelEn: 'Zero 1–2 character ambiguous short aliases', labelZh: '无 1–2 字符的过短歧义别名', pass: ev.shortTermCount === 0 },
    { id: 'SY06', labelEn: `Group breadth <= 12 terms (max ${maxTermsPerGroup})`, labelZh: `单组词数不超 12 个（最高 ${maxTermsPerGroup} 个）`, pass: maxTermsPerGroup <= 12 },
    { id: 'SY07', labelEn: 'No email or card-number PII inside rules', labelZh: '规则中未混入邮箱或敏感卡号信息', pass: !hasPiiInGroups },
    { id: 'SY08', labelEn: `Zero-JS synonym card under 2 KB (${cardBytes} B)`, labelZh: `零脚本说明卡体积低于 2 KB（${cardBytes} B）`, pass: cardBytes < 2048 },
    { id: 'SY09', labelEn: 'Search-log CSV audit clean (0 anomalies)', labelZh: '搜索日志表格核查无异常', pass: (csvAudit?.issueCount ?? 0) === 0 },
    { id: 'SY10', labelEn: 'Non-indexing estimate notice attached', labelZh: '说明卡已附非线上索引估算声明', pass: Boolean(includeNotice) },
  ];
}

export function buildCostMatrix() {
  const counts = [1, 3, 5, 10];
  return [
    { name: 'Doofinder Search & Discovery', billing: '$61 / store / mo', totals: counts.map((n) => 61 * 36 * n) },
    { name: 'Boost AI Search & Filter', billing: '$29 / store / mo', totals: counts.map((n) => 29 * 36 * n) },
    { name: 'WooCommerce Product Search', billing: '$59 / store / yr', totals: counts.map((n) => 59 * 3 * n) },
    { name: 'SynBench Pro', billing: '$19 one-time', isSelf: true, totals: counts.map(() => 19) },
  ];
}

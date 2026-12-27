/**
 * SynBench 页面模板与样式：暖书纸白（#F7F5F0）+ 焦赭橙（#B45309）+ 鼠尾草橄榄绿（#3F6212），无紫色、无左侧彩条、无边框嵌套。
 */
import { SITE } from '../src/identity.js';
import { PRESETS } from '../src/presets.js';
import { buildCostMatrix, escapeHtml } from '../src/calculations.js';

const CSS = `
:root{
  --bg:#F7F5F0;--surface:#FFFEFA;--tray:#EFECE4;--ink:#1E1B18;--ink-2:#575049;--line:#E3DDD3;
  --accent:#B45309;--accent-h:#92400E;--accent-soft:#FEF3E2;
  --ok:#3F6212;--ok-soft:#ECF3E1;--warn:#92400E;--warn-soft:#FEF3C7;--bad:#B91C1C;--bad-soft:#FDECEC;
}
*{box-sizing:border-box}
html,body{margin:0;padding:0;overflow-x:clip;background:var(--bg);color:var(--ink);font:15px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;-webkit-font-smoothing:antialiased}
h1,h2,h3,h4{font-style:normal;letter-spacing:-.02em;color:var(--ink);margin:0}
h1{font-size:clamp(1.85rem,4vw,2.75rem);line-height:1.12;overflow-wrap:anywhere;min-width:0}
h2{font-size:clamp(1.35rem,2.5vw,1.7rem);line-height:1.25}
a{color:var(--accent);text-decoration:none}
a:hover{text-decoration:underline}
.sy-wrap{max-width:1120px;margin:0 auto;padding:0 20px}
.sy-nav{background:var(--surface);border-bottom:1px solid var(--line)}
.sy-nav-in{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:12px 0;flex-wrap:wrap}
.sy-brand{display:inline-flex;align-items:center;gap:9px;font-weight:700;color:var(--ink);font-size:16px;white-space:nowrap}
.sy-brand img{width:28px;height:28px;border-radius:6px;display:block}
.sy-links{display:flex;align-items:center;gap:18px;flex-wrap:wrap}
.sy-links a{color:var(--ink-2);font-size:14px;font-weight:500;white-space:nowrap}
.sy-links a:hover{color:var(--ink);text-decoration:none}
.sy-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:8px 14px;border-radius:8px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font:600 13.5px/1.2 inherit;cursor:pointer;white-space:nowrap;text-decoration:none}
.btn:hover{background:var(--tray);text-decoration:none}
.btn-dark{background:var(--ink);color:#FFFEFA;border-color:var(--ink)}
.btn-dark:hover{background:#352F29;color:#FFFEFA}
.btn-accent{background:var(--accent);color:#FFFEFA;border-color:var(--accent)}
.btn-accent:hover{background:var(--accent-h);color:#FFFEFA}
.pill-badge{display:inline-flex;align-items:center;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:600;white-space:nowrap;background:var(--tray);color:var(--ink-2)}
.pill-badge.is-ok{background:var(--ok-soft);color:var(--ok)}
.pill-badge.is-warn{background:var(--warn-soft);color:var(--warn)}
.pill-badge.is-bad{background:var(--bad-soft);color:var(--bad)}
.sy-kicker{display:inline-block;padding:4px 11px;border-radius:999px;background:var(--accent-soft);color:var(--accent);font-size:12.5px;font-weight:600;margin-bottom:14px}
.sy-hero{padding:36px 0 28px}
.sy-sub{color:var(--ink-2);font-size:16px;max-width:680px;margin:12px 0 18px}
.sy-bar-row{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:18px}
.sy-chips{display:flex;gap:8px;flex-wrap:wrap}
.sy-chip,.sy-qchip{padding:6px 12px;border-radius:999px;border:1px solid var(--line);background:var(--surface);color:var(--ink-2);font:600 13px/1.2 inherit;cursor:pointer;white-space:nowrap}
.sy-chip.is-on,.sy-qchip.is-on{background:var(--ink);color:#FFFEFA;border-color:var(--ink)}
.sy-card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:20px}
.sy-card-flush{border:none;box-shadow:0 1px 4px rgba(30,27,24,.08)}
.sy-tray{background:var(--tray);border-radius:10px;padding:16px}
.sy-search-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:12px}
.sy-search-input{flex:1 1 220px;min-width:0;padding:10px 14px;border-radius:9px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font:500 15px/1.3 inherit}
.sy-hero-grid{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:18px;align-items:start}
.sy-kpis{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.sy-kpi{background:var(--tray);border-radius:10px;padding:12px 14px}
.sy-kpi-l{font-size:11.5px;font-weight:700;letter-spacing:.03em;text-transform:uppercase;color:var(--ink-2)}
.sy-kpi-v{font-size:24px;font-weight:700;font-variant-numeric:tabular-nums;margin-top:2px;color:var(--ink)}
.sy-kpi-n{font-size:12px;color:var(--ink-2)}
.sy-hit{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 12px;border-radius:8px;background:var(--surface);margin-top:8px;font-size:13.5px}
.sy-hit span{color:var(--ok);font-size:12px;font-weight:600;white-space:nowrap}
.sy-miss{padding:12px;border-radius:8px;background:var(--bad-soft);color:var(--bad);font-size:13.5px;font-weight:500;margin-top:8px}
.sy-sec{padding:32px 0}
.sy-feats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-top:16px}
.sy-feat{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:18px}
.sy-feat p{color:var(--ink-2);font-size:14px;margin:8px 0 0}
.sy-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0 18px}
.sy-tab{padding:8px 14px;border-radius:8px;border:0;background:var(--tray);color:var(--ink-2);font:600 13.5px/1.2 inherit;cursor:pointer;white-space:nowrap}
.sy-tab.is-on{background:var(--ink);color:#FFFEFA}
.sy-studio-grid{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,.95fr);gap:18px;align-items:start}
.sy-fgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:14px}
.sy-label{display:block;font-size:12px;font-weight:600;color:var(--ink-2);margin-bottom:4px}
.sy-in,.sy-ta{width:100%;padding:7px 10px;border-radius:7px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font:400 13.5px/1.4 inherit}
.sy-num{max-width:96px;font-variant-numeric:tabular-nums}
.sy-ta{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12.5px;min-height:132px;resize:vertical}
.sy-table-wrap{overflow-x:auto}
table.sy-tbl{width:100%;border-collapse:collapse;font-size:13px;margin-top:10px}
.sy-tbl th{text-align:left;padding:8px;background:var(--tray);color:var(--ink-2);font-size:11.5px;text-transform:uppercase;letter-spacing:.03em;white-space:nowrap}
.sy-tbl td{padding:8px;border-bottom:1px solid var(--line);vertical-align:middle}
.sy-tbl tr.is-self td{background:var(--accent-soft)}
.sy-tbl td.num,.sy-tbl th.num{text-align:right;font-variant-numeric:tabular-nums}
.sy-qa-row{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:8px;background:var(--tray);margin-top:8px;font-size:13.5px}
.sy-qa-id{font-weight:700;color:var(--accent);font-variant-numeric:tabular-nums;width:44px;flex:0 0 44px}
.sy-qa-label{flex:1 1 auto;min-width:0}
.sy-kpis-4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:14px 0}
.sy-article{max-width:820px;margin:0 auto;background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:28px}
.sy-article h2{margin:24px 0 10px}
.sy-article p{color:var(--ink-2);margin:10px 0}
.sy-article table{width:100%;border-collapse:collapse;font-size:13.5px;margin:14px 0}
.sy-article th,.sy-article td{padding:8px 10px;border-bottom:1px solid var(--line);text-align:left}
.sy-article th{background:var(--tray);color:var(--ink)}
.sy-article details{padding:10px 0;border-bottom:1px solid var(--line)}
.sy-article summary{font-weight:600;cursor:pointer;color:var(--ink)}
.sy-guides-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-top:18px}
.sy-foot{margin-top:42px;border-top:1px solid var(--line);padding:18px 0 28px;color:var(--ink-2);font-size:13px}
.sy-foot-in{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.sy-note{font-size:12.5px;color:var(--ink-2);margin-top:10px}
.sy-head-row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:12px}
.sy-price-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;margin-top:18px}
@media(max-width:860px){
  .sy-hero-grid,.sy-studio-grid,.sy-feats,.sy-guides-grid,.sy-price-grid{grid-template-columns:minmax(0,1fr)}
  .sy-fgrid{grid-template-columns:repeat(2,minmax(0,1fr))}
  .sy-kpis-4{grid-template-columns:repeat(2,minmax(0,1fr))}
  .sy-article{padding:18px}
}
@media(max-width:480px){
  .sy-fgrid{grid-template-columns:minmax(0,1fr)}
  .sy-nav-in{gap:10px}
  .sy-links{gap:12px}
}
`;

function layout({ lang, title, desc, path, body, scripts = [], ldJson = null }) {
  const zh = lang === 'zh';
  const base = zh ? '/zh' : '';
  const altPath = zh ? (path.replace(/^\/zh/, '') || '/') : (`/zh${path === '/' ? '' : path}`);
  const ld = ldJson ? `<script type="application/ld+json">${JSON.stringify(ldJson)}</script>` : '';
  return `<!doctype html>
<html lang="${zh ? 'zh-CN' : 'en'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(desc)}">
<link rel="canonical" href="${SITE.origin}${path}">
<link rel="icon" type="image/png" href="/assets/favicon-64.png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(desc)}">
<meta property="og:image" content="${SITE.origin}/assets/logo-512.png">
<style>${CSS}</style>
${ld}
</head>
<body>
<header class="sy-nav">
  <div class="sy-wrap sy-nav-in">
    <a class="sy-brand" href="${base || '/'}"><img src="/assets/favicon-64.png" alt="SynBench logo"><span>SynBench</span></a>
    <nav class="sy-links" aria-label="Primary">
      <a href="${base}/app">${zh ? '工作台' : 'Workbench'}</a>
      <a href="${base}/guides">${zh ? '指南' : 'Guides'}</a>
      <a href="${base}/pricing">${zh ? '定价 ($19)' : 'Pricing ($19)'}</a>
    </nav>
    <div class="sy-actions">
      <a class="btn" href="${altPath}">${zh ? 'EN' : '中文'}</a>
      <button type="button" class="btn" id="top-login">${zh ? '登录' : 'Sign in'}</button>
      <a class="btn btn-dark" href="${base}/app">${zh ? '打开工具' : 'Open App'}</a>
    </div>
  </div>
</header>
<main class="sy-wrap">${body}</main>
<footer class="sy-foot">
  <div class="sy-wrap sy-foot-in">
    <span>© 2026 SynBench · ${zh ? '仅作站内搜索同义词配置与流失估算参考，不替代线上搜索引擎索引。' : 'Search synonym hygiene & loss estimates only — does not index live storefronts.'}</span>
    <span class="sy-links">
      <a href="${base}/guides">${zh ? '指南' : 'Guides'}</a>
      <a href="${base}/pricing">${zh ? '定价' : 'Pricing'}</a>
      <a href="${base}/privacy">${zh ? '隐私' : 'Privacy'}</a>
      <a href="${base}/terms">${zh ? '条款' : 'Terms'}</a>
      <a href="mailto:${SITE.email}">${SITE.email}</a>
    </span>
  </div>
</footer>
<script type="module" src="/src/login.js"></script>
${scripts.map((s) => `<script type="module" src="${s}"></script>`).join('\n')}
</body>
</html>`;
}

export function renderLanding(lang, guides) {
  const zh = lang === 'zh';
  const base = zh ? '/zh' : '';
  const body = `
<section class="sy-hero">
  <span class="sy-kicker">${zh ? '纯浏览器本地处理 · 无需续费 · $19 一次买断' : 'Browser RAM only · Zero renewals · $19 once'}</span>
  <h1>${zh ? '在顾客撞上“0 结果”之前，先修好站内搜索同义词' : 'Catch zero-result search queries before shoppers bounce'}</h1>
  <p class="sy-sub">${zh ? '面向服饰鞋履、家居家具与户外装备独立站运营：实时模拟顾客同义词命中与冲突、量化零结果漏单损失、审核最多 5,000 行搜索日志并导出不足 2 KB 的零脚本说明卡。' : 'Built for DTC apparel, home goods, and specialty catalog teams. Test buyer synonyms live, quantify zero-result revenue loss, audit 5,000 search-log rows locally, and export <2 KB zero-JS spec cards.'}</p>
  <div class="sy-bar-row">
    <div class="sy-chips">
      ${PRESETS.map((p, i) => `<button type="button" class="sy-chip${i === 0 ? ' is-on' : ''}" data-preset="${p.id}">${escapeHtml(zh ? p.labelZh : p.labelEn)}</button>`).join('')}
    </div>
    <div class="sy-actions">
      <a class="btn btn-accent" href="${base}/app">${zh ? '免费打开工作台 →' : 'Open Free Workbench →'}</a>
      <a class="btn" href="${base}/pricing">${zh ? '查看定价 ($19)' : 'Pricing ($19 once)'}</a>
    </div>
  </div>
  <div class="sy-card" id="hero-stage">
    <div class="sy-hero-grid">
      <div>
        <div class="sy-head-row">
          <strong>${zh ? '站内搜索实时模拟框' : 'Live Storefront Search Simulator'}</strong>
          <span class="pill-badge is-ok" id="hero-verdict">${zh ? '同义词命中' : 'SYNONYM HIT'}</span>
        </div>
        <div class="sy-search-row">
          <input type="text" class="sy-search-input" id="hero-query-input" value="trainers" aria-label="${zh ? '模拟顾客搜索词' : 'Simulated shopper query'}">
          <label style="display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap">
            <input type="checkbox" id="hero-syn-toggle" checked>${zh ? '启用同义词规则' : 'Synonyms active'}
          </label>
        </div>
        <div class="sy-chips" id="hero-query-chips" style="margin-bottom:8px"></div>
        <div class="sy-tray" id="hero-hits"></div>
      </div>
      <div>
        <div class="sy-kpis">
          <div class="sy-kpi"><div class="sy-kpi-l">${zh ? '零结果率' : 'ZERO-RESULT %'}</div><div class="sy-kpi-v" id="hk-zero">0%</div><div class="sy-kpi-n">${zh ? '基于当前规则开关' : 'from active groups'}</div></div>
          <div class="sy-kpi"><div class="sy-kpi-l">${zh ? '月流失订单' : 'LOST ORDERS / MO'}</div><div class="sy-kpi-v" id="hk-orders">0</div><div class="sy-kpi-n">${zh ? '按预设转化率估算' : 'at catalog CVR'}</div></div>
          <div class="sy-kpi"><div class="sy-kpi-l">${zh ? '月度流失额' : 'LOST REV / MO'}</div><div class="sy-kpi-v" id="hk-lost">$0</div><div class="sy-kpi-n">${zh ? '零结果直接损失' : 'unmapped queries'}</div></div>
          <div class="sy-kpi"><div class="sy-kpi-l">${zh ? '年救回营收' : 'RECOVERED / YR'}</div><div class="sy-kpi-v" id="hk-saved">$0</div><div class="sy-kpi-n">${zh ? '同义词命中估值' : 'rescued demand'}</div></div>
        </div>
        <p class="sy-note">${zh ? '提示：取消勾选“启用同义词规则”，立即对比漏单变化。' : 'Tip: Uncheck “Synonyms active” to preview zero-result loss instantly.'}</p>
      </div>
    </div>
  </div>
</section>

<section class="sy-sec">
  <h2>${zh ? '解决独立站搜索最常见的三类隐形损失' : 'Eliminate three hidden storefront search failures'}</h2>
  <div class="sy-feats">
    <div class="sy-feat"><h3>${zh ? '拦截跨组冲突与泛词污染' : 'Block rule collisions & stopwords'}</h3><p>${zh ? '实时标出同一搜索词被放进两组规则、泛停用词混入以及 1–2 位短词歧义，避免搜什么都出无关商品。' : 'Spot duplicate terms across groups, broad stopwords, and ambiguous 1–2 char aliases before pushing JSON to production.'}</p></div>
    <div class="sy-feat"><h3>${zh ? '5,000 行搜索日志本地体检' : '5,000-row log audit in RAM'}</h3><p>${zh ? '零上传解析 RFC 4180 日志表格，识别高搜量零结果词、危险跳转链接、公式前缀及邮箱或卡号残留。' : 'Parse RFC 4180 query logs locally to catch high-volume misses, unsafe redirects, formula prefixes, and stray PII.'}</p></div>
    <div class="sy-feat"><h3>${zh ? '一次买断省下数千美元年费' : 'Cut $21,941 in 3-year SaaS fees'}</h3><p>${zh ? '对比 Doofinder、Boost 与 WooCommerce Search 十年期订阅开销，SynBench 一次买断只需 $19，团队随时导出标准 JSON。' : 'Compare Doofinder, Boost AI, and WooCommerce Search across 1–10 stores—SynBench Pro stays $19 once with clean JSON specs.'}</p></div>
  </div>
</section>

<section class="sy-sec">
  <div class="sy-head-row">
    <h2>${zh ? '实用指南与参考资料' : 'Guides & Reference Library'}</h2>
    <a href="${base}/guides">${zh ? '查看全部指南 →' : 'Browse all guides →'}</a>
  </div>
  <div class="sy-guides-grid">
    ${guides.slice(0, 4).map((g) => `<a class="sy-card" href="${base}/guides/${g.slug}"><strong>${escapeHtml(zh ? g.titleZh : g.titleEn)}</strong><p class="sy-note" style="margin:6px 0 0">${escapeHtml(zh ? g.descZh : g.descEn)}</p></a>`).join('')}
  </div>
</section>`;

  return layout({
    lang,
    title: zh ? 'SynBench — 站内搜索同义词与零结果损失审核工作台' : 'SynBench — Storefront Search Synonym & Zero-Result Audit Workbench',
    desc: zh ? '实时测试独立站搜索同义词、量化零结果流失营收、审核 5,000 行搜索日志并导出低于 2 KB 零脚本说明卡。' : 'Simulate ecommerce search synonyms, quantify zero-result revenue loss, audit 5,000 query-log rows locally, and export <2 KB zero-JS spec cards.',
    path: base || '/',
    body,
    scripts: ['/src/landing.js'],
  });
}

export function renderApp(lang) {
  const zh = lang === 'zh';
  const body = `
<section class="sy-sec" style="padding-top:24px">
  <div class="sy-head-row">
    <h1>${zh ? '搜索同义词与零结果工作台' : 'Search Synonym & Zero-Result Workbench'}</h1>
    <div class="sy-actions">
      <span class="pill-badge is-warn" id="auth-tier">${zh ? '免费版 · 20 行上限' : 'Free · 20-row cap'}</span>
      <button type="button" class="btn btn-accent" data-checkout-pro>${zh ? '升级 Pro ($19)' : 'Buy Pro ($19)'}</button>
    </div>
  </div>
  <div class="sy-tabs" role="tablist">
    <button type="button" class="sy-tab is-on" data-tab="sim">${zh ? '1. 规则与模拟' : '1. Rules & Sim'}</button>
    <button type="button" class="sy-tab" data-tab="qa">${zh ? '2. SY01–SY10 与成本' : '2. SY01–SY10 & Cost'}</button>
    <button type="button" class="sy-tab" data-tab="csv">${zh ? '3. 日志表审核' : '3. Search-Log CSV'}</button>
    <button type="button" class="sy-tab" data-tab="card">${zh ? '4. 说明卡与 JSON' : '4. Card, JSON & Share'}</button>
  </div>
  <div class="sy-chips" style="margin-bottom:16px">
    ${PRESETS.map((p, i) => `<button type="button" class="sy-chip${i === 0 ? ' is-on' : ''}" data-preset="${p.id}">${escapeHtml(zh ? p.labelZh : p.labelEn)}</button>`).join('')}
  </div>

  <div data-panel="sim">
    <div class="sy-studio-grid">
      <div class="sy-card">
        <div class="sy-fgrid">
          <div><label class="sy-label" for="in-store">${zh ? '店铺名称' : 'Store Name'}</label><input class="sy-in" id="in-store" type="text" value="${escapeHtml(PRESETS[0].storeName)}"></div>
          <div><label class="sy-label" for="in-aov">${zh ? '客单价 ($)' : 'AOV ($)'}</label><input class="sy-in" id="in-aov" type="number" min="1" value="${PRESETS[0].aovUsd}"></div>
          <div><label class="sy-label" for="in-cvr">${zh ? '搜索转化率 (%)' : 'Search CVR (%)'}</label><input class="sy-in" id="in-cvr" type="number" min="0.1" step="0.1" value="${PRESETS[0].searchCvrPct}"></div>
        </div>
        <div class="sy-search-row">
          <input class="sy-search-input" id="in-query" type="text" value="${PRESETS[0].activeQuery}" placeholder="${zh ? '输入模拟搜索词...' : 'Type test query...'}">
          <label style="display:inline-flex;align-items:center;gap:6px;font-size:13px;white-space:nowrap"><input type="checkbox" id="in-notice" checked>${zh ? '附估算声明' : 'Attach notice'}</label>
        </div>
        <div class="sy-table-wrap">
          <table class="sy-tbl">
            <thead><tr><th>${zh ? '启用' : 'On'}</th><th>${zh ? '主词' : 'Head'}</th><th>${zh ? '同义词组（逗号分隔）' : 'Synonyms (comma-separated)'}</th><th>${zh ? '月搜量' : 'Vol/mo'}</th><th>${zh ? '状态' : 'Check'}</th></tr></thead>
            <tbody id="syn-rows"></tbody>
          </table>
        </div>
      </div>
      <div class="sy-card">
        <div class="sy-head-row"><strong>${zh ? '测算摘要' : 'Match & Loss Summary'}</strong><span class="pill-badge is-ok" id="sim-verdict">SAFE</span></div>
        <div class="sy-kpis">
          <div class="sy-kpi"><div class="sy-kpi-l">${zh ? '零结果率' : 'ZERO-RESULT'}</div><div class="sy-kpi-v" id="sk-zero">0%</div></div>
          <div class="sy-kpi"><div class="sy-kpi-l">${zh ? '月流失营收' : 'LOST / MO'}</div><div class="sy-kpi-v" id="sk-lost">$0</div></div>
          <div class="sy-kpi"><div class="sy-kpi-l">${zh ? '有效词条' : 'TERM COUNT'}</div><div class="sy-kpi-v" id="sk-terms">0</div></div>
          <div class="sy-kpi"><div class="sy-kpi-l">${zh ? '年救回营收' : 'RECOVERED / YR'}</div><div class="sy-kpi-v" id="sk-saved">$0</div></div>
        </div>
        <div class="sy-tray" id="sim-match-box" style="margin-top:14px"></div>
      </div>
    </div>
  </div>

  <div data-panel="qa" hidden>
    <div class="sy-card">
      <div class="sy-head-row"><strong>${zh ? 'SY01–SY10 十项规则核查' : 'SY01–SY10 Hygiene Checks'}</strong><span class="pill-badge is-ok" id="qa-score">10/10 (100%)</span></div>
      <div id="qa-list"></div>
    </div>
    <div class="sy-card" style="margin-top:16px">
      <h2 style="font-size:18px;margin-bottom:8px">${zh ? '4×4 三年费用对比（1 / 3 / 5 / 10 家门店）' : '4×4 Three-Year Search SaaS Cost Matrix'}</h2>
      <div class="sy-table-wrap">
        <table class="sy-tbl">
          <thead><tr><th>${zh ? '方案' : 'Product'}</th><th>${zh ? '收费方式' : 'Billing'}</th><th class="num">1</th><th class="num">3</th><th class="num">5</th><th class="num">10</th></tr></thead>
          <tbody id="cost-matrix-body"></tbody>
        </table>
      </div>
    </div>
  </div>

  <div data-panel="csv" hidden>
    <div class="sy-card">
      <div class="sy-head-row">
        <strong>${zh ? '搜索日志表格审核（Pro 支持 5,000 行）' : 'Bulk Search-Log CSV Audit (up to 5,000 rows)'}</strong>
        <button type="button" class="btn btn-accent" id="btn-export-csv">${zh ? '导出安全 CSV' : 'Export Safe CSV'}</button>
      </div>
      <div class="sy-actions" style="margin-bottom:10px">
        <label class="btn" style="cursor:pointer">${zh ? '上传本地 CSV' : 'Upload Local CSV'}<input type="file" id="csv-file" accept=".csv,text/csv" hidden></label>
        <button type="button" class="btn" id="btn-csv-clean">${zh ? '加载正常样本' : 'Load Clean Sample'}</button>
        <button type="button" class="btn" id="btn-csv-issue">${zh ? '加载异常样本' : 'Load Issue Demo'}</button>
      </div>
      <textarea class="sy-ta" id="csv-input" aria-label="Search-log CSV"></textarea>
      <div class="sy-kpis-4">
        <div class="sy-kpi"><div class="sy-kpi-l">ROWS</div><div class="sy-kpi-v" id="ck-rows">0</div></div>
        <div class="sy-kpi"><div class="sy-kpi-l">ISSUES</div><div class="sy-kpi-v" id="ck-issues">0</div></div>
        <div class="sy-kpi"><div class="sy-kpi-l">FORMULA</div><div class="sy-kpi-v" id="ck-formula">0</div></div>
        <div class="sy-kpi"><div class="sy-kpi-l">CLEAN %</div><div class="sy-kpi-v" id="ck-clean">100%</div></div>
      </div>
      <div class="sy-table-wrap">
        <table class="sy-tbl">
          <thead><tr><th>#</th><th>${zh ? '搜索词' : 'Query'}</th><th>${zh ? '月搜' : 'Vol'}</th><th>${zh ? '结果数' : 'Hits'}</th><th>${zh ? '同义目标' : 'Target'}</th><th>${zh ? '异常标记' : 'Flags'}</th></tr></thead>
          <tbody id="csv-body"></tbody>
        </table>
      </div>
    </div>
  </div>

  <div data-panel="card" hidden>
    <div class="sy-card sy-card-flush">
      <div class="sy-head-row">
        <strong>${zh ? '零脚本同义词说明卡（低于 2 KB）' : 'Zero-JS Synonym Spec Card (<2 KB)'}</strong>
        <span class="pill-badge is-ok" id="card-bytes">0 B</span>
      </div>
      <div class="sy-tray" id="card-preview" style="margin-bottom:14px"></div>
      <label class="sy-label" for="card-code">${zh ? 'HTML 说明卡代码' : 'HTML Spec Snippet'}</label>
      <textarea class="sy-ta" id="card-code" readonly style="min-height:92px"></textarea>
      <label class="sy-label" for="json-code" style="margin-top:12px">${zh ? '同义词 JSON 规则（兼容 Shopify / Algolia 格式）' : 'Synonym JSON Rules (Shopify / Algolia compatible)'}</label>
      <textarea class="sy-ta" id="json-code" readonly style="min-height:110px"></textarea>
      <div class="sy-actions" style="margin-top:12px">
        <button type="button" class="btn btn-dark" id="btn-copy-html">${zh ? '复制零脚本说明卡' : 'Copy HTML Card'}</button>
        <button type="button" class="btn" id="btn-copy-json">${zh ? '复制同义词 JSON' : 'Copy Synonym JSON'}</button>
        <button type="button" class="btn" id="btn-dl-json">${zh ? '下载 JSON 文件' : 'Download JSON'}</button>
        <button type="button" class="btn btn-accent" id="btn-share">${zh ? '生成 90 天脱敏简报' : 'Create 90-Day Share'}</button>
      </div>
      <div id="share-out" class="sy-note"></div>
    </div>
  </div>
</section>`;

  return layout({
    lang,
    title: zh ? '工作台 — SynBench' : 'Workbench — SynBench',
    desc: zh ? '在线模拟独立站搜索同义词、核查 SY01–SY10、审核 5,000 行日志表并导出零脚本说明卡。' : 'Simulate ecommerce search synonyms, run SY01–SY10 checks, audit 5,000 CSV rows, and export <2 KB HTML and JSON specs.',
    path: `${zh ? '/zh' : ''}/app`,
    body,
    scripts: ['/src/studio.js'],
  });
}

export function renderPricing(lang) {
  const zh = lang === 'zh';
  const rows = buildCostMatrix();
  const body = `
<section class="sy-sec">
  <h1>${zh ? '简单直白，一次买断 $19' : 'One honest price: $19 once'}</h1>
  <p class="sy-sub">${zh ? '无需绑定年费订阅。叠加优惠码 WELCOME25 实付 $14.25。' : 'No recurring fees. Use code WELCOME25 at checkout for $14.25.'}</p>
  <div class="sy-price-grid">
    <div class="sy-card">
      <h2>${zh ? '免费版 · $0' : 'Free · $0'}</h2>
      <ul>
        <li>${zh ? '3 套行业预设与实时搜索词模拟' : '3 catalog presets & live query simulator'}</li>
        <li>${zh ? 'SY01–SY10 十项冲突规则检查' : 'Full SY01–SY10 conflict & hygiene checks'}</li>
        <li>${zh ? '最多 20 行搜索日志表格预览' : 'Up to 20 search-log CSV rows audited'}</li>
        <li>${zh ? '实时预览不足 2 KB 零脚本说明卡' : 'Live preview of <2 KB zero-JS spec card'}</li>
      </ul>
      <a class="btn" href="${zh ? '/zh' : ''}/app">${zh ? '开始免费使用' : 'Open Free Workbench'}</a>
    </div>
    <div class="sy-card">
      <div class="sy-head-row"><h2>SynBench Pro · $19</h2><span class="pill-badge is-ok">${zh ? '一次买断' : 'One-time'}</span></div>
      <ul>
        <li>${zh ? '解锁最多 5,000 行本地日志审核与安全导出' : '5,000-row local CSV audit & UTF-8 BOM safe export'}</li>
        <li>${zh ? '复制 HTML 说明卡与 JSON 同义词规则' : 'Copy <2 KB HTML card & JSON synonym rules'}</li>
        <li>${zh ? '下载标准 JSON 规则文件' : 'Download structured JSON spec files'}</li>
        <li>${zh ? '生成 90 天可撤回只读脱敏简报链接' : 'Create 90-day revocable redacted brief links'}</li>
      </ul>
      <div class="sy-actions">
        <button type="button" class="btn btn-accent" data-checkout-pro>${zh ? '立即买断 ($19)' : 'Buy Pro ($19 once)'}</button>
        <button type="button" class="btn" data-google-signin>${zh ? 'Google 一键登录' : 'Google sign-in'}</button>
      </div>
    </div>
  </div>
  <div class="sy-card" style="margin-top:20px">
    <h2 style="font-size:18px;margin-bottom:8px">${zh ? '三年总费用横向对比' : 'Three-Year Cost Comparison (1–10 Stores)'}</h2>
    <div class="sy-table-wrap"><table class="sy-tbl"><thead><tr><th>${zh ? '工具' : 'Product'}</th><th>${zh ? '计费' : 'Billing'}</th><th class="num">1</th><th class="num">3</th><th class="num">5</th><th class="num">10</th></tr></thead><tbody>
      ${rows.map((r) => `<tr${r.isSelf ? ' class="is-self"' : ''}><td><strong>${escapeHtml(r.name)}</strong></td><td>${escapeHtml(r.billing)}</td>${r.totals.map((v) => `<td class="num">$${v.toLocaleString()}</td>`).join('')}</tr>`).join('')}
    </tbody></table></div>
  </div>
</section>`;
  return layout({ lang, title: zh ? '定价 ($19 一次买断) — SynBench' : 'Pricing ($19 once) — SynBench', desc: zh ? 'SynBench 免费版与 Pro 一次买断 $19 定价说明。' : 'Free tier and $19 one-time SynBench Pro pricing.', path: `${zh ? '/zh' : ''}/pricing`, body });
}

export function renderGuidesIndex(lang, guides) {
  const zh = lang === 'zh';
  const base = zh ? '/zh' : '';
  const body = `
<section class="sy-sec">
  <h1>${zh ? '站内搜索同义词与零结果优化指南' : 'Storefront Search & Synonym Guides'}</h1>
  <div class="sy-guides-grid">
    ${guides.map((g) => `<a class="sy-card" href="${base}/guides/${g.slug}"><strong>${escapeHtml(zh ? g.titleZh : g.titleEn)}</strong><p class="sy-note" style="margin:6px 0 0">${escapeHtml(zh ? g.descZh : g.descEn)}</p></a>`).join('')}
  </div>
</section>`;
  return layout({ lang, title: zh ? '指南 — SynBench' : 'Guides — SynBench', desc: zh ? '独立站站内搜索同义词、零结果损失测算与日志防错指南库。' : 'Guides on ecommerce search synonyms, zero-result query audits, and cost comparisons.', path: `${base}/guides`, body });
}

export function renderGuide(lang, g) {
  const zh = lang === 'zh';
  const base = zh ? '/zh' : '';
  const title = zh ? g.titleZh : g.titleEn;
  const desc = zh ? g.descZh : g.descEn;
  const html = zh ? g.htmlZh : g.htmlEn;
  const faqs = zh ? g.faqsZh : g.faqsEn;
  const ldJson = [
    { '@context': 'https://schema.org', '@type': 'Article', headline: title, description: desc, url: `${SITE.origin}${base}/guides/${g.slug}`, publisher: { '@type': 'Organization', name: 'SynBench' } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ];
  const body = `
<section class="sy-sec">
  <article class="sy-article">
    <p class="sy-note" style="margin-top:0"><a href="${base}/guides">${zh ? '← 返回指南列表' : '← All Guides'}</a></p>
    <h1>${escapeHtml(title)}</h1>
    <p class="sy-sub">${escapeHtml(desc)}</p>
    ${html}
    <h2>${zh ? '常见问题' : 'Frequently Asked Questions'}</h2>
    ${faqs.map(([q, a]) => `<details><summary>${escapeHtml(q)}</summary><p>${escapeHtml(a)}</p></details>`).join('')}
    <p style="margin-top:24px"><a class="btn btn-accent" href="${base}/app">${zh ? '打开 SynBench 工作台 →' : 'Open SynBench Workbench →'}</a></p>
  </article>
</section>`;
  return layout({ lang, title: `${title} — SynBench`, desc, path: `${base}/guides/${g.slug}`, body, ldJson });
}

export function renderLegal(lang, kind) {
  const zh = lang === 'zh';
  const isPrivacy = kind === 'privacy';
  const title = isPrivacy ? (zh ? '隐私政策 — SynBench' : 'Privacy Policy — SynBench') : (zh ? '服务条款 — SynBench' : 'Terms of Service — SynBench');
  const body = `<section class="sy-sec"><article class="sy-article"><h1>${title}</h1>
    ${isPrivacy
      ? `<p>${zh ? '所有搜索日志与同义词表格均在您的浏览器本地内存中解析，不会上传到我们的服务器。' : 'All search-log CSV files and synonym rules are parsed strictly inside your browser memory and are never uploaded.'}</p>
         <p>${zh ? '仅当您主动生成 90 天只读简报时，服务端才保存经过脱敏的规则快照与账号单向哈希值，不包含您的原始邮箱。' : 'Only when you create a 90-day brief do we store the redacted rule JSON and a one-way account hash (never your raw email).'}</p>`
      : `<p>${zh ? 'SynBench 提供站内搜索同义词配置核查与流失金额估算参考，不直接接入线上商店索引，不构成商业业绩承诺或法律意见。' : 'SynBench provides storefront search synonym hygiene checks and loss estimates only. It does not index live storefronts or guarantee conversion lifts.'}</p>
         <p>${zh ? 'Pro 版为 $19 一次买断（支持优惠码）。如需协助，请联系 support@windseed.app。' : 'Pro is a $19 one-time purchase (promo codes supported). Questions: support@windseed.app.'}</p>`}
  </article></section>`;
  return layout({ lang, title, desc: title, path: `${zh ? '/zh' : ''}/${kind}`, body });
}

export function renderShareView(lang) {
  const zh = lang === 'zh';
  const body = `<section class="sy-sec"><div class="sy-card" id="share-root"><h1>${zh ? '搜索同义词简报' : 'Search Synonym Brief'}</h1><p class="sy-note">${zh ? '正在加载脱敏规则快照...' : 'Loading redacted brief...'}</p></div></section>
<script>
(async()=>{
  const t=new URLSearchParams(location.search).get('t')||'';
  const root=document.getElementById('share-root');
  if(!t){root.innerHTML='<h1>Invalid link</h1>';return;}
  const r=await fetch('/api/shares/view?t='+encodeURIComponent(t));
  if(!r.ok){root.innerHTML='<h1>Brief expired or revoked</h1>';return;}
  const d=await r.json();
  root.innerHTML='<h1>'+String(d.title||'').replace(/[<>&]/g,'')+'</h1><p class="sy-note">Zero-result rate: '+(d.payload?.zeroResultRatePct??0)+'% · Est. recovered/yr: $'+Number(d.payload?.annualRecoveredRevenueUsd||0).toLocaleString()+'</p><pre style="background:#EFECE4;padding:14px;border-radius:10px;overflow-x:auto;font-size:12.5px">'+JSON.stringify(d.payload?.rules||[],null,2).replace(/[<>&]/g,'')+'</pre>';
})();
</script>`;
  return layout({ lang, title: zh ? '只读简报 — SynBench' : 'Read-Only Brief — SynBench', desc: 'Redacted search synonym specification brief.', path: `${zh ? '/zh' : ''}/share`, body });
}

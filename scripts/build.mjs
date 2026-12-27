/**
 * SynBench 静态构建脚本：生成双语 22 个公开路由 + 2 个简报页、sitemap.xml、robots.txt 与 IndexNow 验证文件。
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { SITE } from '../src/identity.js';
import {
  renderLanding, renderApp, renderPricing,
  renderGuidesIndex, renderGuide, renderLegal, renderShareView,
} from './pages.mjs';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'public');
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

function writeRoute(route, html) {
  const clean = route === '/' ? '' : route.replace(/^\/+/, '');
  const dir = path.join(OUT, clean);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf8');
}
function copyDir(src, dst) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dst, { recursive: true });
  for (const ent of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, ent.name), d = path.join(dst, ent.name);
    if (ent.isDirectory()) copyDir(s, d); else fs.copyFileSync(s, d);
  }
}
copyDir(path.join(ROOT, 'assets'), path.join(OUT, 'assets'));
copyDir(path.join(ROOT, 'src'), path.join(OUT, 'src'));

const guidesDir = path.join(ROOT, 'src', 'guides');
const guides = [];
for (const gf of (fs.existsSync(guidesDir) ? fs.readdirSync(guidesDir).filter((f) => f.endsWith('.ts')).sort() : [])) {
  const tmp = path.join(OUT, `__tmp_${gf}.mjs`);
  fs.writeFileSync(tmp, fs.readFileSync(path.join(guidesDir, gf), 'utf8'), 'utf8');
  guides.push((await import(pathToFileURL(tmp).href)).default);
  fs.unlinkSync(tmp);
}

const publicRoutes = [];
for (const lang of ['en', 'zh']) {
  const base = lang === 'zh' ? '/zh' : '';
  const home = base || '/';
  writeRoute(home, renderLanding(lang, guides)); publicRoutes.push(home);
  writeRoute(`${base}/app`, renderApp(lang)); publicRoutes.push(`${base}/app`);
  writeRoute(`${base}/pricing`, renderPricing(lang)); publicRoutes.push(`${base}/pricing`);
  writeRoute(`${base}/guides`, renderGuidesIndex(lang, guides)); publicRoutes.push(`${base}/guides`);
  for (const g of guides) {
    const r = `${base}/guides/${g.slug}`;
    writeRoute(r, renderGuide(lang, g));
    publicRoutes.push(r);
  }
  writeRoute(`${base}/privacy`, renderLegal(lang, 'privacy')); publicRoutes.push(`${base}/privacy`);
  writeRoute(`${base}/terms`, renderLegal(lang, 'terms')); publicRoutes.push(`${base}/terms`);
  writeRoute(`${base}/share`, renderShareView(lang));
}

fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${publicRoutes.map((r) => `  <url><loc>${SITE.origin}${r}</loc></url>`).join('\n')}\n</urlset>\n`, 'utf8');
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE.origin}/sitemap.xml\n`, 'utf8');
fs.writeFileSync(path.join(OUT, `${SITE.indexNowKey}.txt`), SITE.indexNowKey, 'utf8');
let jsBytes = 0;
for (const f of fs.readdirSync(path.join(OUT, 'src'))) if (f.endsWith('.js')) jsBytes += fs.statSync(path.join(OUT, 'src', f)).size;
console.log(`Built ${publicRoutes.length} public routes + 2 share views | JS ${(jsBytes / 1024).toFixed(2)} KiB`);

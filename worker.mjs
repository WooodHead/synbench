/**
 * SynBench 边缘入口：静态页面、账户跳转、90 天只读脱敏搜索同义词简报接口与安全响应头。
 */
import { SITE } from './src/identity.js';
import { extractBearer, verifyWindseedUser, hasProAccess } from './src/access.js';

const SHARE_TTL_MS = 90 * 24 * 60 * 60 * 1000;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}
async function sha256Hex(input) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(input)));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
function randomToken() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function handleApi(request, env, url) {
  const path = url.pathname;
  const method = request.method;
  if (path === '/api/health' && method === 'GET') return json({ ok: true, service: SITE.id });
  if (path === '/api/account/config' && method === 'GET') {
    return json({ windseedOrigin: env.WINDSEED_ACCOUNT_ORIGIN || SITE.accountOrigin, productId: SITE.id, priceUsd: SITE.priceUsd });
  }
  if (path === '/api/account/me' && method === 'GET') {
    const token = extractBearer(request);
    if (!token) return json({ ok: false, error: 'unauthorized' }, 401);
    const r = await verifyWindseedUser(env, token);
    if (!r.ok) return json({ ok: false, error: 'unauthorized' }, 401);
    return json({ ok: true, user: r.user, entitlement: r.entitlement, pro: hasProAccess(r.entitlement) });
  }
  if (path === '/api/account/checkout' && method === 'POST') {
    const token = extractBearer(request);
    if (!token) return json({ ok: false, error: 'unauthorized' }, 401);
    const res = await env.WINDSEED_AUTH.fetch('https://windseed.app/api/account/checkout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: await request.text(),
    });
    return new Response(await res.text(), {
      status: res.status,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }
  if (path === '/api/shares' && method === 'GET') {
    const token = extractBearer(request);
    if (!token) return json({ ok: false, error: 'unauthorized' }, 401);
    const r = await verifyWindseedUser(env, token);
    if (!r.ok) return json({ ok: false, error: 'unauthorized' }, 401);
    const ownerHash = await sha256Hex(r.user.id);
    const rows = await env.DB.prepare(
      'SELECT id, title, team_label, created_at, expires_at, revoked_at FROM synbench_shares WHERE owner_hash = ? ORDER BY created_at DESC LIMIT 25',
    ).bind(ownerHash).all();
    return json({ ok: true, shares: rows.results || [] });
  }
  if (path === '/api/shares' && method === 'POST') {
    const token = extractBearer(request);
    if (!token) return json({ ok: false, error: 'unauthorized' }, 401);
    const r = await verifyWindseedUser(env, token);
    if (!r.ok) return json({ ok: false, error: 'unauthorized' }, 401);
    if (!hasProAccess(r.entitlement)) return json({ ok: false, error: 'pro_required' }, 403);
    const body = await request.json().catch(() => null);
    if (!body || typeof body.payload !== 'object') return json({ ok: false, error: 'invalid_payload' }, 400);
    const raw = JSON.stringify(body.payload);
    if (raw.length > 8192) return json({ ok: false, error: 'payload_too_large' }, 413);
    const rawToken = randomToken();
    const tokenHash = await sha256Hex(rawToken);
    const ownerHash = await sha256Hex(r.user.id);
    const now = Date.now();
    const id = crypto.randomUUID();
    await env.DB.prepare(
      'INSERT INTO synbench_shares (id, owner_hash, token_hash, title, team_label, payload_json, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    ).bind(
      id,
      ownerHash,
      tokenHash,
      String(body.title || 'Search Synonym Spec Brief').slice(0, 80),
      String(body.teamLabel || 'Merchandising Ops').slice(0, 40),
      raw,
      now,
      now + SHARE_TTL_MS,
    ).run();
    return json({ ok: true, id, shareUrl: `${url.origin}/share?t=${rawToken}`, expiresAt: now + SHARE_TTL_MS }, 201);
  }
  if (path === '/api/shares/view' && method === 'GET') {
    const rawToken = url.searchParams.get('t') || '';
    if (!rawToken || rawToken.length < 16) return json({ ok: false, error: 'invalid_token' }, 400);
    const tokenHash = await sha256Hex(rawToken);
    const row = await env.DB.prepare(
      'SELECT title, team_label, payload_json, created_at, expires_at, revoked_at FROM synbench_shares WHERE token_hash = ? LIMIT 1',
    ).bind(tokenHash).first();
    if (!row || row.revoked_at || row.expires_at < Date.now()) return json({ ok: false, error: 'not_found' }, 404);
    let payload = {};
    try { payload = JSON.parse(row.payload_json); } catch {}
    return json({ ok: true, title: row.title, teamLabel: row.team_label, createdAt: row.created_at, expiresAt: row.expires_at, payload });
  }
  if (path === '/api/shares/revoke' && method === 'POST') {
    const token = extractBearer(request);
    if (!token) return json({ ok: false, error: 'unauthorized' }, 401);
    const r = await verifyWindseedUser(env, token);
    if (!r.ok) return json({ ok: false, error: 'unauthorized' }, 401);
    const body = await request.json().catch(() => null);
    if (!body?.id) return json({ ok: false, error: 'invalid_id' }, 400);
    const ownerHash = await sha256Hex(r.user.id);
    await env.DB.prepare(
      'UPDATE synbench_shares SET revoked_at = ? WHERE id = ? AND owner_hash = ?',
    ).bind(Date.now(), String(body.id), ownerHash).run();
    return json({ ok: true });
  }
  return json({ ok: false, error: 'not_found' }, 404);
}

function addSecurityHeaders(resp) {
  const h = new Headers(resp.headers);
  h.set('X-Content-Type-Options', 'nosniff');
  h.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  h.set('X-Frame-Options', 'DENY');
  return new Response(resp.body, { status: resp.status, statusText: resp.statusText, headers: h });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) return addSecurityHeaders(await handleApi(request, env, url));
    const assetPath = url.pathname;
    if (assetPath === '/account' || assetPath === '/zh/account') {
      return Response.redirect(`${env.WINDSEED_ACCOUNT_ORIGIN || SITE.accountOrigin}/account?from=${SITE.id}`, 302);
    }
    if (assetPath.length > 1 && assetPath.endsWith('/')) {
      return Response.redirect(url.origin + assetPath.slice(0, -1) + url.search, 301);
    }
    if (assetPath === '/tools' || assetPath === '/zh/tools') {
      return Response.redirect(url.origin + (assetPath.startsWith('/zh') ? '/zh/app' : '/app'), 301);
    }
    const res = await env.ASSETS.fetch(request);
    if (res.status !== 404) return addSecurityHeaders(res);
    if (!assetPath.includes('.')) {
      const candidate = assetPath === '/' ? '/index.html' : `${assetPath}/index.html`;
      const altRes = await env.ASSETS.fetch(new Request(new URL(candidate, url.origin), { method: request.method, headers: request.headers }));
      if (altRes.ok) return addSecurityHeaders(altRes);
    }
    return addSecurityHeaders(res);
  },
};

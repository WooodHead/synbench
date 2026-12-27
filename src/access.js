/**
 * SynBench 鉴权辅助：提取令牌并向 WindSeed 主站核验会话与 Pro 权限。
 */
export function extractBearer(request) {
  const auth = request.headers.get('Authorization') || '';
  const m = auth.match(/^Bearer\s+(.+)$/i);
  return m ? m[1].trim() : '';
}

export async function verifyWindseedUser(env, token) {
  const res = await env.WINDSEED_AUTH.fetch('https://windseed.app/api/account/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return { ok: false };
  const data = await res.json().catch(() => null);
  if (!data?.ok || !data?.user?.id) return { ok: false };
  return { ok: true, user: data.user, entitlement: data.entitlement || null };
}

export function hasProAccess(entitlement) {
  if (!entitlement) return false;
  const plan = String(entitlement.plan || entitlement.entitlementPlan || '').toLowerCase();
  const status = String(entitlement.status || '').toLowerCase();
  return (plan === 'pro' || entitlement.hasPro === true) && (status === '' || status === 'active' || status === 'paid' || status === 'lifetime');
}

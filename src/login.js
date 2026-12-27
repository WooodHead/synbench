/**
 * SynBench 浏览器端统一 Google 登录与免登录结账交互。
 */
import { SITE } from './identity.js';

const TOKEN_KEY = 'sy_ws_session';
const CHALLENGE_KEY = 'sy_ws_login';

export function getSavedToken() {
  try { return sessionStorage.getItem(TOKEN_KEY) || ''; } catch { return ''; }
}
export function saveToken(tok) {
  try { if (tok) sessionStorage.setItem(TOKEN_KEY, tok); else sessionStorage.removeItem(TOKEN_KEY); } catch {}
}
export function captureTokenFromUrl() {
  try {
    const args = new URLSearchParams(window.location.hash.slice(1));
    const tok = args.get('ws_session');
    if (tok) {
      saveToken(tok);
      history.replaceState(null, '', window.location.pathname + window.location.search);
      return tok;
    }
  } catch {}
  return getSavedToken();
}
export async function redirectToGoogleLogin(returnPath = '/app') {
  try {
    const cfgRes = await fetch('/api/account/config');
    const cfg = cfgRes.ok ? await cfgRes.json() : {};
    const origin = String(cfg.windseedOrigin || SITE.accountOrigin).replace(/\/$/, '');
    const challenge = Array.from(crypto.getRandomValues(new Uint8Array(12))).map((b) => b.toString(16).padStart(2, '0')).join('');
    try { sessionStorage.setItem(CHALLENGE_KEY, challenge); } catch {}
    window.location.assign(`${origin}/api/account/google/start?returnTo=${encodeURIComponent(`${window.location.origin}${returnPath}`)}&product=${encodeURIComponent(SITE.id)}&challenge=${encodeURIComponent(challenge)}`);
  } catch {
    window.location.assign(`${SITE.accountOrigin}/api/account/google/start?returnTo=${encodeURIComponent(`${window.location.origin}${returnPath}`)}`);
  }
}
export async function fetchAccountState() {
  const tok = captureTokenFromUrl();
  if (!tok) return { signedIn: false, pro: false, user: null, token: '' };
  try {
    const res = await fetch('/api/account/me', { headers: { Authorization: `Bearer ${tok}` } });
    if (!res.ok) { saveToken(''); return { signedIn: false, pro: false, user: null, token: '' }; }
    const data = await res.json();
    return { signedIn: Boolean(data?.ok), pro: Boolean(data?.pro), user: data?.user || null, token: tok };
  } catch {
    return { signedIn: false, pro: false, user: null, token: tok };
  }
}
export async function startCheckout(buttonEl) {
  if (buttonEl) buttonEl.disabled = true;
  try {
    const tok = getSavedToken();
    if (tok) {
      const res = await fetch('/api/account/checkout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${tok}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: SITE.id, planSlug: 'pro' }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.checkoutUrl) { window.location.assign(data.checkoutUrl); return; }
      if (data?.alreadyOwned) { window.location.reload(); return; }
    }
    const cfgRes = await fetch('/api/account/config').catch(() => null);
    const cfg = cfgRes?.ok ? await cfgRes.json().catch(() => ({})) : {};
    const origin = String(cfg?.windseedOrigin || SITE.accountOrigin).replace(/\/$/, '');
    const res = await fetch(`${origin}/api/account/guest-checkout`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: cfg.productId || SITE.id, planSlug: 'pro' }),
    });
    const data = await res.json().catch(() => null);
    if (data?.checkoutUrl) {
      const host = new URL(data.checkoutUrl).hostname.toLowerCase();
      if (host === 'dodopayments.com' || host.endsWith('.dodopayments.com')) {
        window.location.assign(data.checkoutUrl);
        return;
      }
    }
    alert('Checkout is temporarily unavailable. Please try again shortly.');
  } finally {
    if (buttonEl) buttonEl.disabled = false;
  }
}
function wireLoginButtons() {
  captureTokenFromUrl();
  document.querySelectorAll('[data-auth-login], #top-login, #btn-google-login, [data-google-signin]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      redirectToGoogleLogin(window.location.pathname.startsWith('/zh') ? '/zh/app' : '/app');
    });
  });
  document.querySelectorAll('[data-checkout-pro], #btn-upgrade-pro, [data-buy-pro]').forEach((btn) => {
    btn.addEventListener('click', (e) => { e.preventDefault(); startCheckout(btn); });
  });
}
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wireLoginButtons);
  else wireLoginButtons();
}

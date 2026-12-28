// Shared auth helpers for Nexora admin (Cloudflare Pages Functions).
// Password is never stored: ADMIN_PASSWORD_HASH env secret holds
// "pbkdf2$<iterations>$<salt_b64>$<hash_b64>". Sessions are HMAC-signed
// tokens in an HttpOnly cookie, keyed by SESSION_SECRET env secret.
const enc = new TextEncoder();
const b64url = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const fromB64url = (s) => Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')), c=>c.charCodeAt(0));
const fromB64 = (s) => Uint8Array.from(atob(s), c=>c.charCodeAt(0));

export function json(data, status=200, headers={}) {
  return new Response(JSON.stringify(data), {status, headers:{'content-type':'application/json', 'cache-control':'no-store', ...headers}});
}

export function verifyPlainPassword(password, expected) {
  if (!expected) return false;
  const a = enc.encode(String(password||'')), b = enc.encode(String(expected));
  let diff = a.length ^ b.length;
  const n = Math.max(a.length, b.length);
  for (let i=0;i<n;i++) diff |= (a[i]||0) ^ (b[i]||0);
  return diff === 0;
}

export async function verifyPassword(password, stored) {
  if (!stored || !stored.startsWith('pbkdf2$')) return false;
  const [, iterS, saltB64, hashB64] = stored.split('$');
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    {name:'PBKDF2', hash:'SHA-256', salt: fromB64(saltB64), iterations: parseInt(iterS,10)}, key, 256);
  const expected = fromB64(hashB64), actual = new Uint8Array(bits);
  if (expected.length !== actual.length) return false;
  let diff = 0; for (let i=0;i<expected.length;i++) diff |= expected[i]^actual[i];
  return diff === 0;
}

async function hmac(secret, data) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), {name:'HMAC', hash:'SHA-256'}, false, ['sign']);
  return b64url(await crypto.subtle.sign('HMAC', key, enc.encode(data)));
}

export async function makeSession(env, username) {
  const payload = b64url(enc.encode(JSON.stringify({u: username, exp: Date.now() + 1000*60*60*12})));
  return payload + '.' + await hmac(env.SESSION_SECRET, payload);
}

export async function requireAuth(request, env) {
  if (!env.SESSION_SECRET) return false;
  const cookie = request.headers.get('cookie') || '';
  const m = cookie.match(/(?:^|;\s*)nexora_admin=([^;]+)/);
  if (!m) return false;
  const [payload, sig] = decodeURIComponent(m[1]).split('.');
  if (!payload || !sig) return false;
  if (await hmac(env.SESSION_SECRET, payload) !== sig) return false;
  try {
    const data = JSON.parse(new TextDecoder().decode(fromB64url(payload)));
    return data.exp > Date.now();
  } catch { return false; }
}

export const sessionCookie = (token) =>
  `nexora_admin=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${60*60*12}`;
export const clearCookie = 'nexora_admin=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0';

export function cleanBlock(input) {
  const types = ['announcement','course','text','box'];
  const title = String(input.title||'').trim().slice(0,200);
  const body = String(input.body||'').trim().slice(0,5000);
  const link = String(input.link||'').trim().slice(0,500);
  if (!title || !body) return null;
  if (link && !/^https?:\/\//i.test(link)) return null;
  return {
    title, body, link,
    type: types.includes(input.type) ? input.type : 'text',
    sort_order: Number.isFinite(+input.sort_order) ? Math.trunc(+input.sort_order) : 0,
    visible: input.visible ? 1 : 0,
  };
}

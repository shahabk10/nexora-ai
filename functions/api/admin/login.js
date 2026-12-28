import { json, verifyPassword, verifyPlainPassword, makeSession, sessionCookie, clearCookie } from '../_auth.js';

export async function onRequestPost({ request, env }) {
  if ((!env.ADMIN_PASSWORD_HASH && !env.ADMIN_PASSWORD) || !env.SESSION_SECRET)
    return json({ error: 'Admin not configured yet. Set ADMIN_PASSWORD (or ADMIN_PASSWORD_HASH) and SESSION_SECRET secrets.' }, 503);
  const { username, password } = await request.json().catch(() => ({}));
  const expectedUser = env.ADMIN_USERNAME || 'shahab';
  const pw = String(password||'');
  const okPw = verifyPlainPassword(pw, env.ADMIN_PASSWORD) || (await verifyPassword(pw, env.ADMIN_PASSWORD_HASH));
  if (username !== expectedUser || !okPw)
    return json({ error: 'Wrong username or password.' }, 401);
  const token = await makeSession(env, username);
  return json({ ok: true }, 200, { 'set-cookie': sessionCookie(token) });
}
export async function onRequestDelete() {
  return json({ ok: true }, 200, { 'set-cookie': clearCookie });
}

import { json, requireAuth } from '../_auth.js';
import { SETTING_KEYS, readSettings } from '../_settings.js';

export async function onRequestGet({ request, env }) {
  if (!(await requireAuth(request, env))) return json({ error: 'Login required.' }, 401);
  return json({ settings: await readSettings(env) });
}
// PUT {settings:{key:value,...}} — empty value deletes key (back to original).
export async function onRequestPut({ request, env }) {
  if (!(await requireAuth(request, env))) return json({ error: 'Login required.' }, 401);
  const body = await request.json().catch(() => ({}));
  const input = body.settings || {};
  const entries = Object.entries(input).filter(([k]) => SETTING_KEYS.includes(k));
  if (!entries.length) return json({ error: 'No valid settings.' }, 400);
  try {
    for (const [key, raw] of entries) {
      const value = String(raw ?? '').trim().slice(0, 3000);
      if (key === 'contact_email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
        return json({ error: 'Email sahi likhein.' }, 400);
      if (key.endsWith('_link') && value && !/^(https?:\/\/|#|mailto:)/i.test(value))
        return json({ error: 'Link https:// ya # se shuru ho.' }, 400);
      if (!value) {
        await env.DB.prepare('DELETE FROM settings WHERE key=?').bind(key).run();
      } else {
        await env.DB.prepare(
          'INSERT INTO settings (key,value,updated_at) VALUES (?,?,CURRENT_TIMESTAMP) ' +
          'ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=CURRENT_TIMESTAMP'
        ).bind(key, value).run();
      }
    }
  } catch {
    return json({ error: 'Settings table abhi nahi bani. Pehle D1 mein settings table banayein.' }, 503);
  }
  return json({ ok: true, settings: await readSettings(env) });
}
// DELETE {keys:[...]} — reset section to original text.
export async function onRequestDelete({ request, env }) {
  if (!(await requireAuth(request, env))) return json({ error: 'Login required.' }, 401);
  const body = await request.json().catch(() => ({}));
  const keys = (body.keys || []).filter(k => SETTING_KEYS.includes(k));
  try {
    for (const key of keys)
      await env.DB.prepare('DELETE FROM settings WHERE key=?').bind(key).run();
  } catch {
    return json({ error: 'Settings table abhi nahi bani.' }, 503);
  }
  return json({ ok: true, settings: await readSettings(env) });
}

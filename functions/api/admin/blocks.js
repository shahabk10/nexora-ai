import { json, requireAuth, cleanBlock } from '../_auth.js';

export async function onRequestGet({ request, env }) {
  if (!(await requireAuth(request, env))) return json({ error: 'Login required.' }, 401);
  const { results } = await env.DB.prepare(
    'SELECT * FROM blocks ORDER BY sort_order ASC, id ASC').all();
  return json({ blocks: results || [] });
}
export async function onRequestPost({ request, env }) {
  if (!(await requireAuth(request, env))) return json({ error: 'Login required.' }, 401);
  const b = cleanBlock(await request.json().catch(() => ({})));
  if (!b) return json({ error: 'Title and text are required; link must start with http.' }, 400);
  const r = await env.DB.prepare(
    'INSERT INTO blocks (title, body, link, type, sort_order, visible) VALUES (?,?,?,?,?,?)')
    .bind(b.title, b.body, b.link, b.type, b.sort_order, b.visible).run();
  return json({ ok: true, id: r.meta.last_row_id }, 201);
}

import { json, requireAuth, cleanBlock } from '../../_auth.js';

export async function onRequestPut({ request, env, params }) {
  if (!(await requireAuth(request, env))) return json({ error: 'Login required.' }, 401);
  const b = cleanBlock(await request.json().catch(() => ({})));
  if (!b) return json({ error: 'Title and text are required; link must start with http.' }, 400);
  await env.DB.prepare(
    "UPDATE blocks SET title=?, body=?, link=?, type=?, sort_order=?, visible=?, updated_at=datetime('now') WHERE id=?")
    .bind(b.title, b.body, b.link, b.type, b.sort_order, b.visible, params.id).run();
  return json({ ok: true });
}
export async function onRequestDelete({ request, env, params }) {
  if (!(await requireAuth(request, env))) return json({ error: 'Login required.' }, 401);
  await env.DB.prepare('DELETE FROM blocks WHERE id=?').bind(params.id).run();
  return json({ ok: true });
}

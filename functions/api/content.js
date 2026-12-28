import { json } from './_auth.js';
// Public endpoint: visible content blocks only. Website falls back to
// static content if this fails, so the live site never breaks.
export async function onRequestGet({ env }) {
  if (!env.DB) return json({ blocks: [] });
  try {
    const { results } = await env.DB.prepare(
      'SELECT id, title, body, link, type, sort_order FROM blocks WHERE visible=1 ORDER BY sort_order ASC, id ASC'
    ).all();
    return json({ blocks: results || [] }, 200, {'cache-control':'public, max-age=60'});
  } catch { return json({ blocks: [] }); }
}

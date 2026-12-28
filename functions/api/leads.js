import { json } from './_auth.js';
// Public lead capture from service questionnaire. Stores in D1 leads table
// when available; gracefully reports fallback (mailto) if table missing,
// so the client brief is never lost.
const clean = (v, max=2000) => String(v ?? '').trim().slice(0, max);
export async function onRequestPost({ request, env }) {
  let b;
  try { b = await request.json(); } catch { return json({ ok:false, error:'Invalid data' }, 400); }
  const lead = {
    service: clean(b.service, 120), company: clean(b.company, 200),
    business: clean(b.business), need: clean(b.need),
    budget: clean(b.budget, 80), timeline: clean(b.timeline, 80),
    name: clean(b.name, 120), contact: clean(b.contact, 200),
    brief: clean(b.brief, 5000),
  };
  if (!lead.company || !lead.need || !lead.name || !lead.contact)
    return json({ ok:false, error:'Missing required fields' }, 400);
  if (!env.DB) return json({ ok:true, stored:false, fallback:'mailto' });
  try {
    await env.DB.prepare(
      'INSERT INTO leads (service,company,business,need,budget,timeline,name,contact,brief) VALUES (?,?,?,?,?,?,?,?,?)'
    ).bind(lead.service, lead.company, lead.business, lead.need, lead.budget,
           lead.timeline, lead.name, lead.contact, lead.brief).run();
    return json({ ok:true, stored:true });
  } catch {
    return json({ ok:true, stored:false, fallback:'mailto' });
  }
}
export async function onRequestGet() {
  return json({ ok:true, endpoint:'POST /api/leads' });
}

// Allowlisted CMS setting keys for full-website admin control.
export const SETTING_KEYS = [
  'hero_badge','hero_title','hero_title_grad','hero_subtitle',
  'hero_cta_text','hero_cta_link','hero_cta2_text','hero_cta2_link','nav_cta_text',
  'services_heading','services_sub',
  'service1_title','service1_desc','service2_title','service2_desc',
  'service3_title','service3_desc','service4_title','service4_desc',
  'service5_title','service5_desc','service6_title','service6_desc',
  'service7_title','service7_desc',
  'tools_heading','tools_sub',
  'pricing_heading','pricing_sub',
  'pkg1_name','pkg1_price','pkg1_features',
  'pkg2_name','pkg2_price','pkg2_features',
  'pkg3_name','pkg3_price','pkg3_features',
  'founder_heading','founder_name','founder_title','founder_bio',
  'band_heading','band_text','band_cta_text',
  'contact_email','footer_text',
];
export async function readSettings(env) {
  if (!env.DB) return {};
  try {
    const { results } = await env.DB.prepare('SELECT key, value FROM settings').all();
    const out = {};
    for (const r of results || []) if (SETTING_KEYS.includes(r.key)) out[r.key] = r.value;
    return out;
  } catch { return {}; } // table not created yet -> static fallback
}

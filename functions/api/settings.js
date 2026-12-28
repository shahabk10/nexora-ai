import { json } from './_auth.js';
import { readSettings } from './_settings.js';
// Public: website text overrides. Empty {} = original static text shows.
export async function onRequestGet({ env }) {
  return json({ settings: await readSettings(env) }, 200, {'cache-control':'public, max-age=60'});
}

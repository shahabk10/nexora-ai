'use strict';
/** Connector layer. Real Gmail / Drive / WhatsApp sending only happens when
 *  the business owner supplies credentials via environment variables.
 *  Without them, status is honestly reported as not_connected and the
 *  agent only drafts — it never pretends to send. */
function status() {
  return {
    gmail: process.env.GMAIL_CLIENT_ID ? 'configured' : 'not_connected',
    drive: process.env.GOOGLE_DRIVE_CLIENT_ID ? 'configured' : 'not_connected',
    whatsapp: process.env.WHATSAPP_TOKEN ? 'configured' : 'not_connected',
  };
}
async function sendApproved(item) {
  const s = status();
  if (item.channel==='email' && s.gmail!=='configured') return {sent:false, reason:'Gmail not connected — draft kept in approval queue'};
  if (item.channel==='whatsapp' && s.whatsapp!=='configured') return {sent:false, reason:'WhatsApp Business not connected — draft kept in approval queue'};
  // With credentials configured, plug the provider SDK call here.
  return {sent:false, reason:'Connector configured but provider send not enabled in this build'};
}
module.exports = { status, sendApproved };

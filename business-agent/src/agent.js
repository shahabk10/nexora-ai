'use strict';
/** Core agent logic — pure functions, shared by API server and tests.
 *  Connectors (Gmail/Drive/WhatsApp) plug in via src/connectors.js;
 *  without credentials the agent drafts/searches locally and NEVER sends.
 *  Every outbound item goes through the approval queue first. */

const sentiment = (text='') => {
  const t = text.toLowerCase();
  const neg = ['bad','worst','late','broken','refund','angry','poor','kharab','bura','complaint'];
  const pos = ['great','excellent','thanks','good','best','happy','love','shukriya','acha','zabardast'];
  const n = neg.filter(w=>t.includes(w)).length, p = pos.filter(w=>t.includes(w)).length;
  return n>p ? 'negative' : p>n ? 'positive' : 'neutral';
};

function emailDraft({from='Customer', subject='', body='', tone='polite', business='our business'}={}) {
  const open = tone==='formal' ? `Dear ${from},` : `Hello ${from},`;
  const thanks = sentiment(body)==='negative'
    ? 'We are sorry for the trouble and we are looking into it right away.'
    : 'Thank you for your message.';
  return { channel:'email', subject: subject?`Re: ${subject}`:'Re: Your message',
    body:`${open}\n\n${thanks}\n\nRegarding your message, our team at ${business} will confirm the details and get back to you shortly. If anything is urgent, please reply to this email.\n\nKind regards,\n${business}`,
    status:'pending_approval' };
}

function whatsappDraft({name='Customer', product='', price=null, inStock=null, business='our shop'}={}) {
  const priceLine = price!=null ? `${product} is Rs ${Number(price).toLocaleString('en-PK')}.` : '';
  const stockLine = inStock===true ? 'It is available in stock.' : inStock===false ? 'It is currently out of stock; we can inform you when it arrives.' : '';
  return { channel:'whatsapp',
    body:`Assalam o Alaikum ${name}, thank you for asking. ${priceLine} ${stockLine} Please confirm if you would like us to reserve it for you. — ${business}`.replace(/\s+/g,' ').trim(),
    status:'pending_approval' };
}

function driveSearch(documents=[], query='') {
  const q = query.toLowerCase().trim(); if(!q) return [];
  return documents.map(d=>({ ...d, score: (d.title+' '+(d.body||'')).toLowerCase().split(q).length-1 }))
    .filter(d=>d.score>0).sort((a,b)=>b.score-a.score);
}

const lowStock = (items=[], threshold=5) => items.filter(i=>Number(i.qty)<= (i.reorderAt ?? threshold));

function eveningReport({sales=0, orders=0, items=[], feedback=[], approvals=[]}={}) {
  const low = lowStock(items);
  const neg = feedback.filter(f=>sentiment(f.text)==='negative').length;
  return { date:new Date().toISOString().slice(0,10), sales, orders,
    lowStock: low.map(i=>({name:i.name, qty:i.qty})), negativeFeedback:neg,
    pendingApprovals: approvals.filter(a=>a.status==='pending_approval').length,
    summary:`Today: Rs ${Number(sales).toLocaleString('en-PK')} sales, ${orders} orders, ${low.length} low-stock item(s), ${neg} negative feedback, ${approvals.filter(a=>a.status==='pending_approval').length} item(s) waiting for owner approval.` };
}

class ApprovalQueue {
  constructor(){ this.items=[]; this.seq=1; }
  add(item){ const it={id:this.seq++, createdAt:new Date().toISOString(), status:'pending_approval', ...item}; this.items.push(it); return it; }
  decide(id, approve){ const it=this.items.find(i=>i.id===Number(id)); if(!it) return null;
    it.status = approve ? 'approved' : 'rejected'; it.decidedAt=new Date().toISOString(); return it; }
  pending(){ return this.items.filter(i=>i.status==='pending_approval'); }
}

module.exports = { sentiment, emailDraft, whatsappDraft, driveSearch, lowStock, eveningReport, ApprovalQueue };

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

/* ---- v2 additions: intent, orders, money, customers, reorder ---- */
function detectIntent(text=''){const m=text.toLowerCase();
  if(/refund|return|wapis/.test(m))return 'refund';
  if(/complaint|broken|kharab|damage|wrong|late/.test(m))return 'complaint';
  if(/price|rate|cost|discount|bulk|wholesale/.test(m))return 'price';
  if(/deliver|delivery|track|parcel|when/.test(m))return 'delivery';
  if(/available|stock|size|colour|color/.test(m))return 'availability';
  return 'general';}
const orderTotals=(orders=[])=>({count:orders.length,
  sales:orders.reduce((a,o)=>a+Number(o.amount||0),0),
  pending:orders.filter(o=>o.status!=='Delivered').length,
  delivered:orders.filter(o=>o.status==='Delivered').length});
const profit=(entries=[])=>entries.reduce((a,e)=>a+(e.type==='Income'?1:-1)*Number(e.amount||0),0);
const reorderQty=(item={})=>Math.max(20,((item.low??5)*3)-Number(item.qty||0));
const topCustomer=(customers=[])=>[...customers].sort((a,b)=>(b.spent||0)-(a.spent||0))[0]||null;
function askAgent(question='',ctx={}){const t=question.toLowerCase();
  const low=lowStock(ctx.items||[]),tot=orderTotals(ctx.orders||[]);
  if(/stock|khatam/.test(t))return low.length?`Low stock: ${low.map(s=>`${s.name} (${s.qty} left, reorder ~${reorderQty(s)})`).join(', ')}`:'Stock is healthy.';
  if(/profit|munafa/.test(t))return `Profit today: Rs ${profit(ctx.money||[]).toLocaleString('en-PK')}.`;
  if(/sale|bikri/.test(t))return `Sales today: Rs ${tot.sales.toLocaleString('en-PK')} from ${tot.count} orders (${tot.pending} pending).`;
  if(/order/.test(t))return `${tot.pending} pending order(s), ${tot.delivered} delivered.`;
  return 'Ask me about sales, profit, stock or orders.';}
Object.assign(module.exports,{detectIntent,orderTotals,profit,reorderQty,topCustomer,askAgent});

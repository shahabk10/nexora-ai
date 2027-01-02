'use strict';
/** Nexora Business Agent API — zero-dependency Node server.
 *  Run: npm start   (PORT env, default 8080)
 *  Serves the dashboard at / and JSON API under /api/. */
const http = require('http'); const fs = require('fs'); const path = require('path');
const agent = require('./agent'); const connectors = require('./connectors');
const queue = new agent.ApprovalQueue();
const state = { items:[{name:'Sugar 1kg',qty:3,reorderAt:5},{name:'Tea 950g',qty:22,reorderAt:5}],
  documents:[{title:'Price List 2027',body:'Sugar tea rice flour rates'},{title:'Warranty Policy',body:'7 day replacement warranty'}],
  feedback:[], sales:0, orders:0 };
const json=(res,code,obj)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(obj));};
const body=req=>new Promise(r=>{let d='';req.on('data',c=>d+=c);req.on('end',()=>{try{r(JSON.parse(d||'{}'))}catch{r({})}});});
const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://x');
  if(url.pathname==='/'||url.pathname==='/index.html'){
    res.writeHead(200,{'Content-Type':'text/html'});return res.end(fs.readFileSync(path.join(__dirname,'..','public','index.html')));}
  if(url.pathname==='/api/health') return json(res,200,{ok:true,connectors:connectors.status()});
  if(url.pathname==='/api/stock'&&req.method==='GET') return json(res,200,{items:state.items,lowStock:agent.lowStock(state.items)});
  if(url.pathname==='/api/report') return json(res,200,agent.eveningReport({...state,approvals:queue.items}));
  if(url.pathname==='/api/approvals'&&req.method==='GET') return json(res,200,{pending:queue.pending(),all:queue.items});
  if(req.method==='POST'){
    const b=await body(req);
    if(url.pathname==='/api/email/draft') return json(res,200,queue.add(agent.emailDraft(b)));
    if(url.pathname==='/api/whatsapp/draft') return json(res,200,queue.add(agent.whatsappDraft(b)));
    if(url.pathname==='/api/drive/search') return json(res,200,{results:agent.driveSearch(state.documents,b.query||'')});
    if(url.pathname==='/api/feedback'){const f={...b,sentiment:agent.sentiment(b.text)};state.feedback.push(f);return json(res,200,f);}
    const m=url.pathname.match(/^\/api\/approvals\/(\d+)\/(approve|reject)$/);
    if(m){const it=queue.decide(m[1],m[2]==='approve');if(!it)return json(res,404,{error:'not found'});
      const send=m[2]==='approve'?await connectors.sendApproved(it):{sent:false,reason:'rejected by owner'};
      return json(res,200,{item:it,send});}
  }
  json(res,404,{error:'not found'});
});
if(require.main===module) server.listen(process.env.PORT||8080,()=>console.log('Nexora Business Agent on port '+(process.env.PORT||8080)));
module.exports={server,queue,state};

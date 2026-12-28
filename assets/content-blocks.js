// Renders admin-managed blocks from /api/content. If API is down or empty,
// section stays hidden and the static site is unchanged (safe fallback).
(function(){
  var host=document.getElementById('cms-blocks'); if(!host) return;
  function esc(s){return String(s??'').replace(/[&<>"']/g,function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  fetch('/api/content').then(function(r){return r.ok?r.json():{blocks:[]};})
  .then(function(d){
    var blocks=(d.blocks||[]); if(!blocks.length) return;
    host.innerHTML='<div class="wrap"><div class="kicker">Latest from Nexora AI</div>'+
      '<h2>Updates &amp; Courses</h2><div class="grid">'+blocks.map(function(b){
        return '<div class="card"><h3>'+esc(b.title)+'</h3><p>'+esc(b.body)+'</p>'+
          (b.link?'<a class="cta" href="'+esc(b.link)+'">Learn more →</a>':'')+'</div>';
      }).join('')+'</div></div>';
    host.style.display='';
  }).catch(function(){/* static fallback: keep hidden */});
})();

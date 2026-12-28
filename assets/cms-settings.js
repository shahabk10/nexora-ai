// Applies admin text overrides from /api/settings. Empty/down = original text.
(function(){
  fetch('/api/settings').then(function(r){return r.ok?r.json():{settings:{}};})
  .then(function(d){
    var s=d.settings||{};
    document.querySelectorAll('[data-cms]').forEach(function(el){
      var v=s[el.getAttribute('data-cms')];
      if(v) el.textContent=v;
    });
    document.querySelectorAll('[data-cms-href]').forEach(function(el){
      var v=s[el.getAttribute('data-cms-href')];
      if(v) el.setAttribute('href',v);
    });
    document.querySelectorAll('[data-cms-email-href]').forEach(function(el){
      var v=s[el.getAttribute('data-cms-email-href')];
      if(v) el.setAttribute('href','mailto:'+v);
    });
    document.querySelectorAll('[data-cms-list]').forEach(function(el){
      var v=s[el.getAttribute('data-cms-list')];
      if(!v) return;
      el.innerHTML='';
      v.split('\n').map(function(x){return x.trim();}).filter(Boolean).forEach(function(line){
        var li=document.createElement('li'); li.textContent=line; el.appendChild(li);
      });
    });
  }).catch(function(){/* original static text stays */});
})();

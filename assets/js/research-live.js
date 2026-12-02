/* Research page: papers added from the admin panel (Firebase) — shown in their own block */
(function(){
  var sec=document.getElementById('live-papers');if(!sec||!window.bbLiveList)return;
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  window.bbLiveList('papers').then(function(list){
    list=list.filter(function(p){return p&&p.t&&/^https:\/\//.test(p.url||'')});
    if(!list.length)return;
    list.sort(function(a,b){return (b.added||'').localeCompare(a.added||'')});
    sec.querySelector('.lv-g').innerHTML=list.map(function(p){
      return '<a class="rs-item" href="'+esc(p.url)+'" target="_blank" rel="noopener"><div class="rs-meta"><span class="tag">إضافة حديثة</span><span>·</span><span class="mono">'+esc(p.y)+'</span><span>·</span><span class="ltr">'+esc(p.j)+'</span></div><h4>'+esc(p.t)+'</h4>'+(p.sum?'<p>'+esc(p.sum)+'</p>':'')+(p.kr?'<small class="ltr">'+esc(p.kr)+'</small>':'')+'</a>';
    }).join('');
    sec.hidden=false;
  });
})();

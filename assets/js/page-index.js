/* Page script for index.html (moved out of inline <script> for CSP) */
(function(){
  var P=window.BB_PAPERS||[];var T=window.BB_TOPICS||{};
  var recent=P.filter(function(p){return p.y>=2023});
  var pc=document.getElementById('paper-count');if(pc)pc.dataset.count=P.length;
  var cr=document.getElementById('c-recent');if(cr)cr.textContent=recent.length;
  var cf=document.getElementById('c-found');if(cf)cf.textContent=P.length-recent.length;
  var pick=recent.slice().sort(function(a,b){return b.y-a.y||(b.c||0)-(a.c||0)}).filter(function(p,i,arr){return arr.findIndex(function(q){return q.topic===p.topic})===i}).slice(0,4);
  var box=document.getElementById('latest-papers');if(!box)return;
  box.innerHTML=pick.map(function(p){return '<a class="rs-item" href="'+p.url+'" target="_blank" rel="noopener"><div class="rs-meta"><span class="tag">'+T[p.topic]+'</span><span>·</span><span class="mono">'+p.y+'</span><span>·</span><span class="ltr">'+p.j+'</span></div><h4>'+p.t+'</h4></a>'}).join('');
})();

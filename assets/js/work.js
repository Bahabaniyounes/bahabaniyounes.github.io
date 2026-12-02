/* Renders projects and testimonials from work-data.js + live Firebase content (hidden while empty) */
(function(){
  var W=window.BB_WORK||{projects:[],testimonials:[]};
  var EN=document.documentElement.lang==='en';function T(a,e){return EN?e:a}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function safe(u){u=String(u||'');return /^(https:\/\/|assets\/)[^\s"'<>]*$/.test(u)?u:''}
  function projects(list){
    var pl=document.getElementById('work-more');if(!pl||!list.length)return;
    pl.querySelector('.wk-list').innerHTML=list.map(function(p){
      var img=safe(p.image),lnk=safe(p.link),tags=Array.isArray(p.tags)?p.tags:String(p.tags||'').split(/[,،]/).map(function(x){return x.trim()}).filter(Boolean);
      return '<article class="wk">'+(img?'<div class="wk-img"><img src="'+esc(img)+'" alt="'+esc(p.title)+'" loading="lazy"></div>':'')+
        '<div class="wk-b"><div class="wk-meta">'+[p.sector,p.place,p.year].filter(Boolean).map(esc).join(' · ')+'</div><h3>'+esc(p.title)+'</h3>'+
        (p.client?'<small class="wk-cl">'+esc(p.client)+'</small>':'')+
        '<dl>'+[[T('المشكلة','Problem'),p.problem],[T('البيانات','Data'),p.data],[T('المنهجية','Method'),p.method],[T('النتيجة','Result'),p.result],[T('الأثر','Impact'),p.impact]].filter(function(r){return r[1]}).map(function(r){return '<dt>'+r[0]+'</dt><dd>'+esc(r[1])+'</dd>'}).join('')+'</dl>'+
        '<div class="chips">'+tags.map(function(t){return '<span class="chip">'+esc(t)+'</span>'}).join('')+'</div>'+
        (lnk?'<a class="link-arrow" href="'+esc(lnk)+'" target="_blank" rel="noopener">التفاصيل ←</a>':'')+'</div></article>';
    }).join('');
    pl.hidden=false;
  }
  function testimonials(list){
    if(!list.length)return;
    document.querySelectorAll('[data-testimonials]').forEach(function(sec){
      sec.querySelector('.tm-g').innerHTML=list.map(function(t){
        return '<figure class="tm"><blockquote>'+esc(t.quote)+'</blockquote><figcaption><b>'+esc(t.name)+'</b><small>'+esc(t.role)+'</small></figcaption></figure>';
      }).join('');
      sec.hidden=false;
    });
  }
  var live=window.bbLiveList||function(){return Promise.resolve([])};
  Promise.all([live('projects'),live('testimonials')]).then(function(r){
    projects((W.projects||[]).concat(r[0]||[]));
    testimonials((W.testimonials||[]).concat(r[1]||[]));
  });
})();

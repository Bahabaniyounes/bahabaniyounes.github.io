/* Site-wide search: header button + overlay (Ctrl+K or /). Lazy-loads the index, papers and ArcGIS tools. */
(function(){
  'use strict';
  var act=document.querySelector('.hdr-act');if(!act)return;
  var ICON='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  var btn=document.createElement('button');btn.type='button';btn.className='icon-btn';btn.setAttribute('aria-label','البحث في الموقع (Ctrl+K)');btn.innerHTML=ICON;
  act.insertBefore(btn,act.firstChild);
  var ov=document.createElement('div');ov.className='sx';ov.hidden=true;ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','البحث في الموقع');
  ov.innerHTML='<div class="sx-box"><div class="sx-in">'+ICON+'<input type="search" placeholder="ابحث في الأبحاث، الأدوات، المقالات، المصطلحات…" aria-label="كلمة البحث" autocomplete="off"><kbd>Esc</kbd></div><div class="sx-res" aria-live="polite"></div></div>';
  document.body.appendChild(ov);
  var inp=ov.querySelector('input'),res=ov.querySelector('.sx-res'),data=null,loading=null;
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function norm(s){return String(s||'').toLowerCase().replace(/[إأآا]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[ًٌٍَُِّْـ]/g,'')}
  function script(src){return new Promise(function(ok){var s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=ok;document.head.appendChild(s)})}
  var ver=(document.querySelector('script[src*="site.js?v="]')||{src:''}).src.split('?v=')[1]||'1';
  function ensure(){
    if(data)return Promise.resolve(data);
    if(loading)return loading;
    var need=[];
    if(!window.BB_SEARCH)need.push(script('assets/js/search-index.js?v='+ver));
    if(!window.BB_PAPERS)need.push(script('assets/js/research-data.js?v='+ver));
    if(!window.BB_TOOLS)need.push(script('assets/js/arcgis-data.js?v='+ver));
    loading=Promise.all(need).then(function(){
      var all=(window.BB_SEARCH||[]).slice();
      (window.BB_TOOLS||[]).forEach(function(t){all.push({k:'أداة ArcGIS',t:t.n+' — '+t.ar,d:t.what,u:'arcgis-tools.html#tool-'+t.id})});
      (window.BB_PAPERS||[]).forEach(function(p){all.push({k:'بحث',t:p.t,d:(p.a||'')+' · '+(p.j||'')+' · '+(p.y||''),u:p.url,x:1,s:p.sum||''})});
      all.forEach(function(i){i.n=norm(i.t+' '+i.d+' '+(i.s||''));i.nt=norm(i.t)});
      data=all;return all;
    });
    return loading;
  }
  var ORDER=['صفحة','أداة ArcGIS','مقال','قسم','مصطلح','بحث'];
  function run(){
    var q=norm(inp.value.trim());
    if(q.length<2){res.innerHTML='<p class="sx-hint">اكتب حرفين على الأقل. أمثلة: <button type="button">NDVI</button><button type="button">انحدار</button><button type="button">Hot Spot</button><button type="button">انهيارات</button><button type="button">AHP</button></p>';return}
    var terms=q.split(/\s+/);
    var hits=data.filter(function(i){return terms.every(function(t){return i.n.indexOf(t)>-1})})
      .map(function(i){var sc=(i.nt.indexOf(q)>-1?10:0)+(i.nt.indexOf(terms[0])===0?5:0)+(6-ORDER.indexOf(i.k));return {i:i,sc:sc}})
      .sort(function(a,b){return b.sc-a.sc}).slice(0,40);
    if(!hits.length){res.innerHTML='<p class="sx-hint">لا نتائج لـ «'+esc(inp.value)+'». جرّب كلمة أخرى أو اسأل المساعد الذكي.</p>';return}
    var groups={};hits.forEach(function(h){(groups[h.i.k]=groups[h.i.k]||[]).push(h.i)});
    res.innerHTML=ORDER.filter(function(k){return groups[k]}).map(function(k){
      return '<div class="sx-g"><h4>'+esc(k)+' <span>'+groups[k].length+'</span></h4>'+groups[k].slice(0,8).map(function(i){
        return '<a href="'+esc(i.u)+'"'+(i.x?' target="_blank" rel="noopener"':'')+'><b'+(i.k==='بحث'?' dir="ltr"':'')+'>'+esc(i.t)+'</b><small>'+esc(i.d)+'</small></a>'}).join('')+'</div>'}).join('');
  }
  var t;
  inp.addEventListener('input',function(){clearTimeout(t);t=setTimeout(function(){ensure().then(run)},120)});
  res.addEventListener('click',function(e){var b=e.target.closest('.sx-hint button');if(b){inp.value=b.textContent;ensure().then(run);inp.focus()}else if(e.target.closest('a'))close()});
  var last=null;
  function open(){last=document.activeElement;ov.hidden=false;document.documentElement.classList.add('sx-open');setTimeout(function(){inp.focus();inp.select()},30);ensure().then(run)}
  function close(){ov.hidden=true;document.documentElement.classList.remove('sx-open');if(last&&last.focus)last.focus()}
  btn.addEventListener('click',open);
  ov.addEventListener('click',function(e){if(e.target===ov)close()});
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'&&!ov.hidden){close();return}
    var typing=/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||'');
    if(((e.ctrlKey||e.metaKey)&&(e.key==='k'||e.key==='K'))||(e.key==='/'&&!typing)){e.preventDefault();ov.hidden?open():close()}
  });
  window.bbSearch=open;
})();

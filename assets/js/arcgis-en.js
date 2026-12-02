/* English view of the ArcGIS Pro tools library (en/arcgis-tools.html): names, toolbox, licence, ArcPy and official docs. */
(function(){
  'use strict';
  var T=window.BB_TOOLS||[],TB=window.BB_TB||{},DOC=window.BB_DOCBASE;if(!T.length)return;
  var byId={};T.forEach(function(t){byId[t.id]=t});
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  var LIC={'Spatial Analyst أو 3D Analyst':'Spatial Analyst or 3D Analyst','Spatial Analyst أو Image Analyst':'Spatial Analyst or Image Analyst','Image Analyst (الدالة في arcpy.ia)':'Image Analyst (function in arcpy.ia)','Image Analyst أو Spatial Analyst':'Image Analyst or Spatial Analyst','Image Analyst + مكتبات Deep Learning':'Image Analyst + deep learning libraries','كل المستويات (Basic+)':'All licence levels (Basic+)','كل المستويات':'All licence levels','كل المستويات (رسترات المعاملات تحتاج Advanced)':'All licence levels (coefficient rasters need Advanced)','كل المستويات (استخدام الرسترات يحتاج Spatial Analyst)':'All licence levels (raster inputs need Spatial Analyst)','Basic: Spatial Analyst أو 3D Analyst · Standard/Advanced: متاحة':'Basic: Spatial Analyst or 3D Analyst · Standard/Advanced: included','الأداة بكل المستويات · شبكة محلية تتطلب Network Analyst · خدمات ArcGIS Online تستهلك Credits':'All levels · a local network needs Network Analyst · ArcGIS Online services consume credits','كما في منطقة الخدمة':'Same as Service Area','Advanced (الرسترات التفسيرية تحتاج Spatial Analyst) + مكتبات Deep Learning':'Advanced (explanatory rasters need Spatial Analyst) + deep learning libraries','Advanced (Predict raster يحتاج Spatial Analyst)':'Advanced (predicting a raster needs Spatial Analyst)','Advanced (تضمينات الصور تحتاج Image Analyst)':'Advanced (image embeddings need Image Analyst)','Advanced + Image Analyst (المعالجة اللاحقة تحتاج 3D وSpatial Analyst وTopographic Mapping)':'Advanced + Image Analyst (post-processing needs 3D, Spatial Analyst and Topographic Mapping)','Advanced + Image Analyst':'Advanced + Image Analyst','Basic (بعض المعاملات محدودة بالمستوى)':'Basic (some parameters depend on licence level)'};
  function lic(s){return LIC[s]||s}
  function core(t){return /^كل المستويات|^Basic(\s|\(|$)/.test(t.lic)}
  function docUrl(t){return t.doc||(DOC+t.d+'.html')}
  var list=document.getElementById('tlist'),q=document.getElementById('tq'),ftb=document.getElementById('ftb'),flic=document.getElementById('flic'),cnt=document.getElementById('tcount');
  Object.keys(TB).forEach(function(k){var n=T.filter(function(t){return t.tb===k}).length;var o=document.createElement('option');o.value=k;o.textContent=TB[k].n+' ('+n+')';ftb.appendChild(o)});
  function card(t){var tb=TB[t.tb]||{};
    var rel=(t.rel||[]).filter(function(r){return byId[r]}).map(function(r){return '<a href="#tool-'+r+'" class="chip" data-goto="'+r+'">'+esc(byId[r].n)+'</a>'}).join('');
    return '<details class="tool" id="tool-'+t.id+'" style="--tb:'+(tb.c||'#0E8A8A')+'"><summary><span class="tool-tb">'+esc(tb.n||'')+'</span><span class="tool-h"><b>'+esc(t.n)+'</b><i>'+esc(t.ts)+'</i></span><span class="tool-meta"><span class="chip'+(core(t)?' t':' g')+'">'+(core(t)?'No extension needed':'Needs an extension / licence')+'</span></span></summary>'+
      '<div class="tool-b"><div class="code"><div class="code-h"><span>Python · ArcPy</span><button type="button" data-codecopy>Copy</button></div><pre>'+esc(t.py)+'</pre></div>'+
      '<div class="tool-f"><div><h5>Licence</h5><p>'+esc(lic(t.lic))+'</p></div><div><h5>Toolbox</h5><p>'+esc(tb.n||'')+' · '+esc(t.ts)+'</p></div></div>'+
      (rel?'<div class="tool-rel"><h5>Related tools</h5><div class="chips">'+rel+'</div></div>':'')+
      '<a class="tool-doc" href="'+esc(docUrl(t))+'" target="_blank" rel="noopener">Official Esri documentation ↗</a></div></details>'}
  function render(){var s=q.value.trim().toLowerCase(),b=ftb.value,l=flic.value;
    var r=T.filter(function(t){if(b&&t.tb!==b)return false;if(l==='core'&&!core(t))return false;if(l==='ext'&&core(t))return false;return !s||[t.n,t.ts,(TB[t.tb]||{}).n,t.py].join(' ').toLowerCase().indexOf(s)>-1});
    list.innerHTML=r.length?r.map(card).join(''):'<p class="empty">No matching tools. Try a word like slope, hot spot, classify or LiDAR.</p>';
    cnt.textContent=r.length+' of '+T.length+' tools'}
  [q,ftb,flic].forEach(function(el){el.addEventListener(el.tagName==='INPUT'?'input':'change',render)});
  list.addEventListener('click',function(e){var b=e.target.closest('[data-codecopy]');
    if(b){(window.bbCopy||function(){return Promise.resolve()})(b.closest('.code').querySelector('pre').innerText).then(function(){b.textContent='Copied ✓';setTimeout(function(){b.textContent='Copy'},1600)});return}
    var g=e.target.closest('[data-goto]');if(g){e.preventDefault();var id=g.getAttribute('data-goto');if(!document.getElementById('tool-'+id)){q.value='';ftb.value='';flic.value='';render()}var el=document.getElementById('tool-'+id);if(el){el.open=true;el.scrollIntoView({behavior:'smooth',block:'start'})}}});
  render();
  var st=document.getElementById('tstat');if(st){st.querySelector('[data-n="tools"]').textContent=T.length;st.querySelector('[data-n="tb"]').textContent=Object.keys(TB).length}
  var h=location.hash.replace('#','');if(h.indexOf('tool-')===0){var el=document.getElementById(h);if(el){el.open=true;setTimeout(function(){el.scrollIntoView({block:'start'})},100)}}
})();

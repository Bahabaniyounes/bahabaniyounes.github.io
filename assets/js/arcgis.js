/* ArcGIS Pro Tools Library — renderer (search, filters, problem explorer, deep links) */
(function(){
  var T=window.BB_TOOLS||[],TB=window.BB_TB||{},F=window.BB_FLOWS||[],DOC=window.BB_DOCBASE;
  if(!T.length)return;
  var byId={};T.forEach(function(t){byId[t.id]=t});
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function norm(s){return String(s||'').toLowerCase().replace(/[إأآا]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[ًٌٍَُِّْـ]/g,'')}
  function hl(code){
    var out='',re=/(#[^\n]*)|(r?"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(import|from|as|for|in|if|else|None|True|False|print)\b|\b(arcpy(?:\.\w+)*)\b/g,last=0,m;
    while((m=re.exec(code))){
      out+=esc(code.slice(last,m.index));
      if(m[1])out+='<span class="c">'+esc(m[1])+'</span>';
      else if(m[2])out+='<span class="s">'+esc(m[2])+'</span>';
      else if(m[3])out+='<span class="k">'+m[3]+'</span>';
      else out+='<span class="f">'+esc(m[4])+'</span>';
      last=re.lastIndex;
    }
    return out+esc(code.slice(last));
  }
  function docUrl(t){return t.doc||(DOC+t.d+'.html')}
  function core(t){return /^كل المستويات|^Basic(\s|\(|$)/.test(t.lic)}
  function card(t){
    var tb=TB[t.tb]||{};
    var rel=(t.rel||[]).filter(function(r){return byId[r]}).map(function(r){return '<a href="#tool-'+r+'" class="chip" data-goto="'+r+'">'+esc(byId[r].n)+'</a>'}).join('');
    var steps=(t.steps||[]).map(function(s){return '<li>'+esc(s)+'</li>'}).join('');
    return '<details class="tool" id="tool-'+t.id+'" data-id="'+t.id+'" style="--tb:'+(tb.c||'#0E8A8A')+'">'+
      '<summary><span class="tool-tb">'+esc(tb.n||'')+'</span><span class="tool-h"><b dir="ltr">'+esc(t.n)+'</b><i>'+esc(t.ar)+'</i></span>'+
      '<span class="tool-what">'+esc(t.what)+'</span><span class="tool-meta"><span class="chip'+(core(t)?' t':' g')+'">'+(core(t)?'متاحة دون امتداد':'تتطلب امتدادًا/ترخيصًا')+'</span><span class="chip" dir="ltr">'+esc(t.ts)+'</span></span></summary>'+
      '<div class="tool-b">'+
        '<div class="tool-g">'+
          '<div><h5>المشكلة التي تعالجها</h5><p>'+esc(t.prob)+'</p></div>'+
          '<div><h5>البيانات المدخلة</h5><p>'+esc(t.inp)+'</p></div>'+
          '<div><h5>أهم المعاملات</h5><p dir="auto">'+esc(t.par)+'</p></div>'+
          '<div><h5>المخرجات</h5><p>'+esc(t.out)+'</p></div>'+
        '</div>'+
        '<div class="tool-2"><div><h5>خطوات العمل في ArcGIS Pro</h5><ol class="tool-steps">'+steps+'</ol></div>'+
        '<div><h5>مثال تطبيقي</h5><p>'+esc(t.ex)+'</p><h5>تفسير النتائج</h5><p>'+esc(t.interp)+'</p></div></div>'+
        '<div class="tool-warn"><b>أخطاء شائعة:</b> '+esc(t.err)+'</div>'+
        (t.ai?'<div class="tool-ai"><b>العلاقة بالذكاء الاصطناعي:</b> '+esc(t.ai)+'</div>':'')+
        '<div class="code"><div class="code-h"><span>Python · ArcPy</span><button type="button" data-codecopy>Copy</button></div><pre>'+hl(t.py)+'</pre></div>'+
        '<div class="tool-f"><div><h5>الترخيص</h5><p>'+esc(t.lic)+'</p></div>'+
        '<div><h5>ModelBuilder</h5><p>اسحب الأداة إلى نموذج جديد واربط مخرجها بمدخل الأداة التالية؛ حوّل المعاملات المتغيرة إلى Model Parameters لتصبح أداة قابلة لإعادة الاستخدام.</p></div></div>'+
        (rel?'<div class="tool-rel"><h5>أدوات مرتبطة</h5><div class="chips">'+rel+'</div></div>':'')+
        '<a class="tool-doc" href="'+docUrl(t)+'" target="_blank" rel="noopener">صفحة التوثيق الرسمية في Esri ↗</a>'+
      '</div></details>';
  }
  /* --- library --- */
  var list=document.getElementById('tlist'),q=document.getElementById('tq'),ftb=document.getElementById('ftb'),flic=document.getElementById('flic'),cnt=document.getElementById('tcount');
  Object.keys(TB).forEach(function(k){var n=T.filter(function(t){return t.tb===k}).length;var o=document.createElement('option');o.value=k;o.textContent=TB[k].n+' ('+n+')';ftb.appendChild(o)});
  function render(){
    var s=norm(q.value.trim()),b=ftb.value,l=flic.value;
    var r=T.filter(function(t){
      if(b&&t.tb!==b)return false;
      if(l==='core'&&!core(t))return false;
      if(l==='ext'&&core(t))return false;
      if(!s)return true;
      return norm([t.n,t.ar,t.what,t.prob,t.ex,t.ts,(TB[t.tb]||{}).n,t.py].join(' ')).indexOf(s)>-1;
    });
    list.innerHTML=r.length?r.map(card).join(''):'<p class="empty">لا توجد أدوات مطابقة. جرّب كلمة أخرى مثل: انحدار، Hot Spot، تصنيف، LiDAR.</p>';
    cnt.textContent=r.length+' أداة من أصل '+T.length;
  }
  [q,ftb,flic].forEach(function(el){el.addEventListener(el.tagName==='INPUT'?'input':'change',render)});
  list.addEventListener('click',function(e){
    var b=e.target.closest('[data-codecopy]');
    if(b){var pre=b.closest('.code').querySelector('pre');(window.bbCopy||function(){return Promise.resolve()})(pre.innerText).then(function(){b.textContent='Copied ✓';setTimeout(function(){b.textContent='Copy'},1600)});return}
    var g=e.target.closest('[data-goto]');if(g){e.preventDefault();openTool(g.getAttribute('data-goto'))}
  });
  function openTool(id){
    if(!byId[id])return;
    if(!document.getElementById('tool-'+id)){q.value='';ftb.value='';flic.value='';render()}
    var el=document.getElementById('tool-'+id);if(!el)return;
    el.open=true;el.classList.add('flash');setTimeout(function(){el.classList.remove('flash')},1600);
    el.scrollIntoView({behavior:'smooth',block:'start'});
    if(history.replaceState)history.replaceState(null,'','#tool-'+id);
  }
  window.bbOpenTool=openTool;
  render();
  /* --- problem explorer --- */
  var fx=document.getElementById('flows'),fo=document.getElementById('flowout');
  if(fx){
    fx.innerHTML=F.map(function(f,i){return '<button type="button" class="flow-b'+(i===0?' on':'')+'" data-flow="'+f.id+'"><svg class="ic"><use href="#'+f.ic+'"/></svg><span>'+esc(f.t)+'</span></button>'}).join('');
    function showFlow(id){
      var f=F.filter(function(x){return x.id===id})[0];if(!f)return;
      fx.querySelectorAll('.flow-b').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-flow')===id)});
      fo.innerHTML='<div class="flow-h"><h3>'+esc(f.t)+'</h3><p>'+esc(f.d)+'</p></div><ol class="flow-s">'+f.tools.filter(function(t){return byId[t]}).map(function(t,i){var x=byId[t],tb=TB[x.tb]||{};
        return '<li style="--tb:'+tb.c+'"><span class="n">'+(i+1)+'</span><div><a href="#tool-'+t+'" data-goto="'+t+'" dir="ltr">'+esc(x.n)+'</a><small>'+esc(x.ar)+' · '+esc(tb.n)+'</small><p>'+esc(x.what)+'</p></div></li>'}).join('')+'</ol>';
    }
    fx.addEventListener('click',function(e){var b=e.target.closest('[data-flow]');if(b)showFlow(b.getAttribute('data-flow'))});
    fo.addEventListener('click',function(e){var g=e.target.closest('[data-goto]');if(g){e.preventDefault();openTool(g.getAttribute('data-goto'))}});
    showFlow(F[0].id);
  }
  /* stats */
  var st=document.getElementById('tstat');if(st){st.querySelector('[data-n="tools"]').textContent=T.length;st.querySelector('[data-n="tb"]').textContent=Object.keys(TB).length;st.querySelector('[data-n="flows"]').textContent=F.length}
  /* deep link */
  function fromHash(){var h=location.hash.replace('#','');if(h.indexOf('tool-')===0)setTimeout(function(){openTool(h.slice(5))},150)}
  fromHash();window.addEventListener('hashchange',fromHash);
})();

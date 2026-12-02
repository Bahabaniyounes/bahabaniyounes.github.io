/* Page script for research.html (moved out of inline <script> for CSP) */
(function(){
  var P=BB_PAPERS,T=BB_TOPICS,D=BB_DATASETS,J=BB_JOURNALS,G=BB_GLOSSARY;
  var $=function(s){return document.querySelector(s)};
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  var recent=P.filter(function(p){return p.y>=2023}).length;
  $('#s-papers').textContent=P.length;$('#s-recent').textContent=recent;$('#s-ds').textContent=D.length;$('#s-j').textContent=J.length;
  $('#n-papers').textContent=P.length;$('#n-ds').textContent=D.length;$('#n-j').textContent=J.length;

  /* Tabs + hash */
  function show(t){
    document.querySelectorAll('.tab').forEach(function(b){var on=b.dataset.tab===t;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
    document.querySelectorAll('.panel').forEach(function(p){p.classList.toggle('on',p.id==='p-'+t)});
  }
  document.querySelectorAll('.tab').forEach(function(b){b.addEventListener('click',function(){show(b.dataset.tab);history.replaceState(null,'','#'+b.dataset.tab)})});
  document.querySelectorAll('[data-tab-link]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();show(a.dataset.tabLink);history.replaceState(null,'','#'+a.dataset.tabLink);document.querySelector('.tabs').scrollIntoView({behavior:'smooth',block:'center'})})});
  function fromHash(){var h=location.hash.replace('#','');if(['papers','datasets','journals','learn'].indexOf(h)>-1)show(h)}
  fromHash();window.addEventListener('hashchange',fromHash);

  /* Papers */
  var state={topic:'',q:'',type:'',sort:'new',tech:'',year:''};
  var TECH=window.BB_TECH||{};
  var techSel=$('#ftech');Object.keys(TECH).forEach(function(k){var n=P.filter(function(p){return (p.tg||[]).indexOf(k)>-1}).length;if(!n)return;var o=document.createElement('option');o.value=k;o.textContent=TECH[k]+' ('+n+')';techSel.appendChild(o)});
  techSel.addEventListener('change',function(){state.tech=this.value;render()});
  $('#fyear').addEventListener('change',function(){state.year=this.value;render()});
  var typeLbl={s:'دراسة',r:'مراجعة',f:'تأسيسي'};
  var tc=$('#topics');
  var counts={};P.forEach(function(p){counts[p.topic]=(counts[p.topic]||0)+1});
  tc.innerHTML='<button class="fchip on" data-t="">الكل<span class="n">'+P.length+'</span></button>'+Object.keys(T).map(function(k){return '<button class="fchip" data-t="'+k+'">'+T[k]+'<span class="n">'+(counts[k]||0)+'</span></button>'}).join('');
  tc.addEventListener('click',function(e){var b=e.target.closest('.fchip');if(!b)return;tc.querySelectorAll('.fchip').forEach(function(x){x.classList.remove('on')});b.classList.add('on');state.topic=b.dataset.t;render()});
  (function(){var m=/[?&]topic=([a-z]+)/.exec(location.search);if(m&&T[m[1]]){state.topic=m[1];tc.querySelectorAll('.fchip').forEach(function(x){x.classList.toggle('on',x.dataset.t===m[1])})}})();
  $('#q').addEventListener('input',function(){state.q=this.value.trim().toLowerCase();render()});
  $('#ftype').addEventListener('change',function(){state.type=this.value;render()});
  $('#fsort').addEventListener('change',function(){state.sort=this.value;render()});
  function cite(p){return p.a+' ('+p.y+'). '+p.t+'. '+p.j+'. '+p.url}
  function render(){
    var list=P.filter(function(p){
      if(state.topic&&p.topic!==state.topic)return false;
      if(state.type&&p.type!==state.type)return false;
      if(state.tech&&(p.tg||[]).indexOf(state.tech)<0)return false;
      if(state.year){if(state.year==='old'){if(p.y>=2023)return false}else if(String(p.y)!==state.year)return false}
      if(state.q){var hay=(p.t+' '+p.a+' '+p.j+' '+p.sum+' '+(p.m||'')+' '+(p.kr||'')+' '+(T[p.topic]||'')+' '+(p.tg||[]).map(function(k){return TECH[k]||k}).join(' ')).toLowerCase();return hay.indexOf(state.q)>-1}
      return true});
    list.sort(function(a,b){if(state.sort==='cite')return(b.c||0)-(a.c||0)||b.y-a.y;if(state.sort==='old')return a.y-b.y;return b.y-a.y||(b.c||0)-(a.c||0)});
    $('#result-line').textContent='عرض '+list.length+' من '+P.length+' مرجعًا';
    $('#empty').classList.toggle('show',!list.length);
    $('#papers').innerHTML=list.map(function(p){
      var cls=p.type==='f'?'f':p.type==='r'?'r':'';
      return '<article class="paper"><div class="paper-yr"><b>'+p.y+'</b><span class="'+cls+'">'+typeLbl[p.type]+'</span></div><div>'+
        '<h3><a href="'+esc(p.url)+'" target="_blank" rel="noopener">'+esc(p.t)+'</a></h3>'+
        '<div class="au">'+esc(p.a)+' · <i>'+esc(p.j)+'</i>'+(p.c!=null?' · '+p.c+' citations':'')+'</div>'+
        '<p class="sum">'+esc(p.sum)+'</p>'+(p.m?'<p class="meth"><b>المنهجية والبيانات:</b> '+esc(p.m)+'</p>':'')+(p.kr?'<div class="kr">الخلاصة: <b>'+esc(p.kr)+'</b></div>':'')+
        '<div class="paper-f"><div class="chips"><span class="chip t">'+(T[p.topic]||'')+'</span>'+(p.tg||[]).map(function(k){return '<span class="chip">'+(TECH[k]||k)+'</span>'}).join('')+'</div><div class="paper-a">'+
        '<button class="mini" data-copy="text" data-text="'+esc(cite(p))+'" data-msg="تم نسخ المرجع ✓"><svg class="ic ic-sm"><use href="#i-copy"/></svg>نسخ المرجع</button>'+
        '<a class="mini" href="'+esc(p.url)+'" target="_blank" rel="noopener"><svg class="ic ic-sm"><use href="#i-ext"/></svg>المصدر</a></div></div></div></article>'}).join('');
  }
  render();

  /* Datasets */
  var dtypes=[];D.forEach(function(d){if(dtypes.indexOf(d.type)<0)dtypes.push(d.type)});
  var dsf=$('#dsf'),dsT='';
  dsf.innerHTML='<button class="fchip on" data-t="">الكل<span class="n">'+D.length+'</span></button>'+dtypes.map(function(t){return '<button class="fchip" data-t="'+t+'">'+t+'</button>'}).join('');
  dsf.addEventListener('click',function(e){var b=e.target.closest('.fchip');if(!b)return;dsf.querySelectorAll('.fchip').forEach(function(x){x.classList.remove('on')});b.classList.add('on');dsT=b.dataset.t;rds()});
  function rds(){$('#datasets').innerHTML=D.filter(function(d){return !dsT||d.type===dsT}).map(function(d){return '<article class="ds"><div class="ds-h"><div><h4>'+esc(d.n)+'</h4><div class="org">'+esc(d.o)+'</div></div><span class="chip g">'+d.cost+'</span></div><p>'+esc(d.d)+'</p><div class="spec"><div><small>الدقة المكانية</small><b>'+esc(d.res)+'</b></div><div><small>التكرار الزمني</small><b style="font-family:var(--ff);font-size:12.5px">'+esc(d.rev)+'</b></div></div><a class="link-arrow" href="'+esc(d.url)+'" target="_blank" rel="noopener">الوصول إلى البيانات <svg class="ic ic-sm"><use href="#i-arrow"/></svg></a></article>'}).join('')}
  rds();

  /* Journals */
  $('#journals').innerHTML=J.map(function(j){return '<tr><td class="en"><b>'+esc(j.n)+'</b></td><td class="en">'+esc(j.p)+'</td><td>'+esc(j.f)+'</td><td><span class="chip '+(j.oa==='وصول مفتوح'?'t':'')+'">'+j.oa+'</span></td><td><a class="mini" href="'+esc(j.url)+'" target="_blank" rel="noopener"><svg class="ic ic-sm"><use href="#i-ext"/></svg>الموقع</a></td></tr>'}).join('');

  /* Glossary */
  function rgl(q){$('#glossary').innerHTML=G.filter(function(g){return !q||(g.ar+g.en+g.d).toLowerCase().indexOf(q)>-1}).map(function(g){return '<div class="gl-i"><h4>'+esc(g.ar)+'<span>'+esc(g.en)+'</span></h4><p>'+esc(g.d)+'</p></div>'}).join('')}
  rgl('');$('#gq').addEventListener('input',function(){rgl(this.value.trim().toLowerCase())});

  /* Calculator */
  var bands=[{k:'B',n:'Blue (B2)'},{k:'G',n:'Green (B3)'},{k:'R',n:'Red (B4)'},{k:'N',n:'NIR (B8)'},{k:'S',n:'SWIR1 (B11)'}];
  var presets={'مياه صافية':{B:.06,G:.07,R:.04,N:.02,S:.01},'نبات كثيف':{B:.03,G:.07,R:.04,N:.45,S:.20},'مبانٍ حضرية':{B:.12,G:.14,R:.16,N:.22,S:.28},'تربة جرداء':{B:.12,G:.17,R:.24,N:.30,S:.38}};
  var notes={'مياه صافية':'الماء يمتص NIR وSWIR بقوة، لذا يصبح NDWI وMNDWI موجبين بوضوح وNDVI سالبًا.','نبات كثيف':'الخلايا الإسفنجية في الأوراق تعكس NIR بقوة بينما يمتص الكلوروفيل الأحمر، فيرتفع NDVI فوق 0.5.','مبانٍ حضرية':'المواد الإنشائية تعكس SWIR أكثر من NIR فيصبح NDBI موجبًا، ويبقى NDVI منخفضًا.','تربة جرداء':'انتبه: NDBI موجب أيضًا للتربة الجرداء! لهذا لا يكفي NDBI وحده للفصل بين المباني والتربة في البيئات الجافة.'};
  var v={B:.06,G:.07,R:.04,N:.02,S:.01};
  $('#presets').innerHTML=Object.keys(presets).map(function(k,i){return '<button class="fchip'+(i?'':' on')+'" data-p="'+k+'">'+k+'</button>'}).join('');
  $('#sliders').innerHTML=bands.map(function(b){return '<div class="sl"><label for="sl-'+b.k+'"><span style="font-family:var(--ff)">'+b.n+'</span><span id="lv-'+b.k+'"></span></label><input type="range" id="sl-'+b.k+'" min="0" max="0.6" step="0.01"></div>'}).join('');
  var idx=[{k:'NDVI',f:function(){return(v.N-v.R)/(v.N+v.R)},lab:function(x){return x>.5?'نبات كثيف':x>.2?'نبات متفرق':x>0?'تربة/مبانٍ':'ماء أو سطح غير نباتي'}},
           {k:'NDWI',f:function(){return(v.G-v.N)/(v.G+v.N)},lab:function(x){return x>0?'ماء محتمل':'ليس ماء'}},
           {k:'MNDWI',f:function(){return(v.G-v.S)/(v.G+v.S)},lab:function(x){return x>0?'ماء محتمل':'ليس ماء'}},
           {k:'NDBI',f:function(){return(v.S-v.N)/(v.S+v.N)},lab:function(x){return x>0?'مبنى أو تربة':'غير مبني'}}];
  $('#outs').innerHTML=idx.map(function(i){return '<div><small>'+i.k+'</small><b id="o-'+i.k+'">0</b><em id="e-'+i.k+'"></em><div class="calc-bar"><i id="m-'+i.k+'"></i></div></div>'}).join('');
  function upd(){bands.forEach(function(b){$('#sl-'+b.k).value=v[b.k];$('#lv-'+b.k).textContent=v[b.k].toFixed(2)});
    idx.forEach(function(i){var x=i.f();if(!isFinite(x))x=0;$('#o-'+i.k).textContent=(x>=0?'+':'')+x.toFixed(3);$('#e-'+i.k).textContent=i.lab(x);$('#m-'+i.k).style.left=((x+1)/2*100)+'%'})}
  function setNote(k){$('#calc-note').innerHTML='<b>لاحظ</b>'+(notes[k]||'قيم مخصصة: قارن النتائج بالأسطح الجاهزة لفهم البصمة الطيفية.')}
  bands.forEach(function(b){$('#sl-'+b.k).addEventListener('input',function(){v[b.k]=parseFloat(this.value);document.querySelectorAll('#presets .fchip').forEach(function(x){x.classList.remove('on')});setNote('');upd()})});
  $('#presets').addEventListener('click',function(e){var b=e.target.closest('.fchip');if(!b)return;document.querySelectorAll('#presets .fchip').forEach(function(x){x.classList.remove('on')});b.classList.add('on');v=Object.assign({},presets[b.dataset.p]);setNote(b.dataset.p);upd()});
  setNote('مياه صافية');upd();
})();

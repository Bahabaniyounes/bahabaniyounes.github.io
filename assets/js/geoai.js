/* GeoAI hub — Spectral Index Explorer + Confusion Matrix calculator (real formulas, client-side) */
(function(){
var EN=document.documentElement.lang==='en';function T(a,e){return EN?e:a}
  function $(s,r){return (r||document).querySelector(s)}
  function fmt(x,d){return (isFinite(x)?x:0).toFixed(d==null?3:d)}
  /* ---------- Spectral index explorer ---------- */
  var sx=$('#spx');
  if(sx){
    var B=[{k:'b',n:'Blue',s2:'B2',wl:490},{k:'g',n:'Green',s2:'B3',wl:560},{k:'r',n:'Red',s2:'B4',wl:665},{k:'n',n:'NIR',s2:'B8',wl:842},{k:'s',n:'SWIR1',s2:'B11',wl:1610}];
    var P={veg:{t:T('نبات كثيف سليم','Dense healthy vegetation'),v:[.03,.07,.04,.45,.20]},stress:{t:T('نبات مجهد / جاف','Stressed / dry vegetation'),v:[.05,.08,.10,.28,.30]},soil:{t:T('تربة جرداء / صحراء','Bare soil / desert'),v:[.15,.22,.28,.33,.42]},water:{t:T('ماء صافٍ','Clear water'),v:[.06,.05,.03,.02,.01]},urban:{t:T('سطح عمراني','Urban surface'),v:[.12,.14,.16,.22,.28]}};
    var I=[
      {k:'NDVI',f:function(v){return (v.n-v.r)/(v.n+v.r)},eq:'(NIR − Red) / (NIR + Red)',ref:'Rouse et al., 1974',use:T('كثافة وحيوية الغطاء النباتي','Vegetation density and vigour')},
      {k:'EVI',f:function(v){return 2.5*(v.n-v.r)/(v.n+6*v.r-7.5*v.b+1)},eq:'2.5 × (NIR − Red) / (NIR + 6·Red − 7.5·Blue + 1)',ref:'Huete et al., 2002',use:T('أقل تشبعًا في الغطاء الكثيف ويصحح أثر الغلاف الجوي','Less saturation over dense canopy; corrects atmospheric effects')},
      {k:'SAVI',f:function(v){return 1.5*(v.n-v.r)/(v.n+v.r+0.5)},eq:'1.5 × (NIR − Red) / (NIR + Red + 0.5)',ref:'Huete, 1988',use:T('يقلل أثر خلفية التربة في البيئات الجافة','Reduces soil-background effects in dry environments')},
      {k:'NDWI',f:function(v){return (v.g-v.n)/(v.g+v.n)},eq:'(Green − NIR) / (Green + NIR)',ref:'McFeeters, 1996',use:T('إبراز المسطحات المائية المفتوحة','Highlights open water bodies')},
      {k:'MNDWI',f:function(v){return (v.g-v.s)/(v.g+v.s)},eq:'(Green − SWIR1) / (Green + SWIR1)',ref:'Xu, 2006',use:T('المياه مع خلط أقل بالعمران','Water with less confusion with built-up areas')},
      {k:'NDBI',f:function(v){return (v.s-v.n)/(v.s+v.n)},eq:'(SWIR1 − NIR) / (SWIR1 + NIR)',ref:'Zha et al., 2003',use:T('الأسطح المبنية (يرتفع أيضًا للتربة الجرداء)','Built-up surfaces (also high over bare soil)')}
    ];
    var sl=$('#spx-sl'),out=$('#spx-out'),chart=$('#spx-chart'),pre=$('#spx-pre'),note=$('#spx-note');
    pre.innerHTML=Object.keys(P).map(function(k,i){return '<button type="button" class="chip'+(i===0?' on':'')+'" data-p="'+k+'">'+P[k].t+'</button>'}).join('');
    sl.innerHTML=B.map(function(b){return '<label class="spx-r"><span><b dir="ltr">'+b.n+'</b><small dir="ltr">S2 '+b.s2+' · '+b.wl+' nm</small></span><input type="range" min="0" max="0.6" step="0.005" data-b="'+b.k+'" aria-label="'+T('انعكاسية ','Reflectance of ')+b.n+'"><output dir="ltr"></output></label>'}).join('');
    var inputs=sl.querySelectorAll('input');
    function setPreset(k){P[k].v.forEach(function(x,i){inputs[i].value=x});pre.querySelectorAll('.chip').forEach(function(c){c.classList.toggle('on',c.getAttribute('data-p')===k)});upd()}
    function interp(ndvi,mndwi,ndbi){
      if(mndwi>0.2&&ndvi<0)return T('الاستجابة الطيفية تشبه <b>الماء</b>: انعكاس منخفض جدًا في NIR وSWIR فيصبح MNDWI موجبًا وNDVI سالبًا.','The spectral response looks like <b>water</b>: very low NIR and SWIR reflectance, so MNDWI is positive and NDVI negative.');
      if(ndvi>0.6)return T('استجابة <b>نبات كثيف سليم</b>: الكلوروفيل يمتص الأحمر بقوة، وبنية الأوراق تعكس NIR بشدة. لاحظ أن EVI يبقى أقل تشبعًا من NDVI.','A <b>dense, healthy vegetation</b> response: chlorophyll absorbs red strongly and leaf structure reflects NIR. Note that EVI saturates less than NDVI.');
      if(ndvi>0.3)return T('غطاء نباتي <b>متوسط أو مجهد</b>: الفجوة بين الأحمر وNIR تضيق. قارن SAVI بـ NDVI لتقدير أثر التربة الظاهرة.','<b>Moderate or stressed</b> vegetation: the red–NIR gap narrows. Compare SAVI with NDVI to judge the effect of exposed soil.');
      if(ndbi>0.05&&ndvi<0.2)return T('السطح يشبه <b>العمران أو التربة الجرداء</b>: SWIR أعلى من NIR فيصبح NDBI موجبًا. يصعب الفصل بينهما بهذا المؤشر وحده، وتساعد الحرارة أو النسيج أو التعلم الآلي.','The surface looks <b>built-up or bare soil</b>: SWIR exceeds NIR, so NDBI is positive. This index alone cannot separate the two; thermal data, texture or machine learning help.');
      return T('غطاء <b>متناثر أو مختلط</b>: القيم قرب الصفر؛ البكسل غالبًا يحتوي خليطًا من الأسطح (Mixed pixel).','<b>Sparse or mixed</b> cover: values near zero; the pixel probably mixes several surfaces (mixed pixel).');
    }
    function upd(){
      var v={};inputs.forEach(function(x){v[x.getAttribute('data-b')]=+x.value;x.nextElementSibling.textContent=(+x.value).toFixed(3)});
      var vals=I.map(function(ix){return ix.f(v)});
      out.innerHTML=I.map(function(ix,i){var x=vals[i],c=Math.max(-1,Math.min(1,x)),w=Math.abs(c)*50;
        return '<div class="spx-i"><div class="spx-h"><b dir="ltr">'+ix.k+'</b><span dir="ltr">'+fmt(x)+'</span></div><div class="spx-bar"><i class="'+(c<0?'neg':'pos')+'" style="width:'+w+'%;'+(c<0?'inset-inline-end:50%':'inset-inline-start:50%')+'"></i></div><small dir="ltr">'+ix.eq+'</small><small>'+ix.use+' — <span dir="ltr">'+ix.ref+'</span></small></div>'}).join('');
      note.innerHTML=interp(vals[0],vals[4],vals[5]);
      /* spectral signature chart (LTR coordinates) */
      var W=520,H=210,pl=44,pr=14,pt=14,pb=34,xs=function(i){return pl+i*(W-pl-pr)/(B.length-1)},ys=function(r){return pt+(H-pt-pb)*(1-r/0.6)};
      var pts=B.map(function(b,i){return xs(i).toFixed(1)+','+ys(v[b.k]).toFixed(1)}).join(' ');
      var g='';for(var r=0;r<=0.6001;r+=0.1){g+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+ys(r)+'" y2="'+ys(r)+'" class="gl"/><text x="'+(pl-8)+'" y="'+(ys(r)+4)+'" text-anchor="end" class="ax">'+r.toFixed(1)+'</text>'}
      var lab=B.map(function(b,i){return '<text x="'+xs(i)+'" y="'+(H-12)+'" text-anchor="middle" class="ax">'+b.n+'</text>'}).join('');
      var dots=B.map(function(b,i){return '<circle cx="'+xs(i)+'" cy="'+ys(v[b.k])+'" r="4.5" class="pt"/>'}).join('');
      chart.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+T('منحنى البصمة الطيفية للقيم الحالية','Spectral signature for the current values')+'" direction="ltr">'+g+lab+'<polyline points="'+pts+'" class="ln"/>'+dots+'<text x="'+pl+'" y="10" class="ax">Reflectance</text></svg>';
    }
    pre.addEventListener('click',function(e){var c=e.target.closest('[data-p]');if(c)setPreset(c.getAttribute('data-p'))});
    sl.addEventListener('input',function(){pre.querySelectorAll('.chip').forEach(function(c){c.classList.remove('on')});upd()});
    setPreset('veg');
  }
  /* ---------- Confusion matrix calculator ---------- */
  var cm=$('#cm');
  if(cm){
    var nSel=$('#cm-n'),grid=$('#cm-grid'),res=$('#cm-res');
    var DEF={2:{n:EN?['Built-up','Not built-up']:['مبنى','غير مبنى'],m:[[88,12],[9,91]]},3:{n:EN?['Water','Vegetation','Urban']:['ماء','نبات','عمران'],m:[[48,1,1],[2,85,13],[0,9,91]]},4:{n:EN?['Water','Vegetation','Urban','Soil']:['ماء','نبات','عمران','تربة'],m:[[47,1,1,1],[1,80,6,8],[0,5,70,25],[0,6,18,76]]},5:{n:EN?['Water','Vegetation','Urban','Soil','Cropland']:['ماء','نبات','عمران','تربة','زراعة'],m:[[45,1,1,1,2],[1,70,3,4,22],[0,4,72,22,2],[0,3,20,74,3],[1,18,2,4,75]]}};
    function build(n){
      var d=DEF[n],h='<table class="cm-t"><thead><tr><th class="corner"><small>'+T('المصنَّف ↓ / المرجع →','Classified ↓ / Reference →')+'</small></th>';
      for(var j=0;j<n;j++)h+='<th><input class="cm-name" data-j="'+j+'" value="'+d.n[j]+'" aria-label="'+T('اسم الفئة ','Class name ')+(j+1)+'"></th>';
      h+='</tr></thead><tbody>';
      for(var i=0;i<n;i++){h+='<tr><th class="rn" data-i="'+i+'">'+d.n[i]+'</th>';for(var j2=0;j2<n;j2++)h+='<td><input type="number" min="0" step="1" inputmode="numeric" class="'+(i===j2?'dg':'')+'" data-i="'+i+'" data-j="'+j2+'" value="'+d.m[i][j2]+'" aria-label="'+T('صف ','Row ')+(i+1)+T(' عمود ',' column ')+(j2+1)+'"></td>';h+='</tr>'}
      grid.innerHTML=h+'</tbody></table>';calc();
    }
    function calc(){
      var n=+nSel.value,M=[],i,j;
      for(i=0;i<n;i++){M.push([]);for(j=0;j<n;j++){var el=grid.querySelector('input[data-i="'+i+'"][data-j="'+j+'"]');M[i].push(Math.max(0,+el.value||0))}}
      var names=[].map.call(grid.querySelectorAll('.cm-name'),function(x){return x.value||'—'});
      grid.querySelectorAll('.rn').forEach(function(th,k){th.textContent=names[k]});
      var N=0,diag=0,row=[],col=[];
      for(i=0;i<n;i++){row[i]=0;col[i]=0}
      for(i=0;i<n;i++)for(j=0;j<n;j++){N+=M[i][j];row[i]+=M[i][j];col[j]+=M[i][j];if(i===j)diag+=M[i][j]}
      if(!N){res.innerHTML='<p>'+T('أدخل أعدادًا في المصفوفة.','Enter counts in the matrix.')+'</p>';return}
      var oa=diag/N,pe=0,Q=0;for(i=0;i<n;i++){pe+=(row[i]/N)*(col[i]/N);Q+=Math.abs(row[i]-col[i])/N}
      Q=Q/2;var kap=(oa-pe)/(1-pe),A=(1-oa)-Q;
      var rows=names.map(function(nm,k){var ua=row[k]?M[k][k]/row[k]:0,pa=col[k]?M[k][k]/col[k]:0,f1=(ua+pa)?2*ua*pa/(ua+pa):0;
        return '<tr><td>'+nm+'</td><td>'+fmt(ua*100,1)+'%</td><td>'+fmt(pa*100,1)+'%</td><td>'+fmt(f1,3)+'</td><td>'+fmt((1-ua)*100,1)+'%</td><td>'+fmt((1-pa)*100,1)+'%</td></tr>'}).join('');
      res.innerHTML='<div class="cm-kpi"><div><b>'+fmt(oa*100,1)+'%</b><small>'+T('الدقة الكلية OA','Overall accuracy OA')+'</small></div><div><b>'+fmt(kap,3)+'</b><small>'+T('معامل كابا κ','Cohen’s kappa κ')+'</small></div><div><b>'+fmt(Q*100,1)+'%</b><small>'+T('اختلاف الكمية (Pontius)','Quantity disagreement (Pontius)')+'</small></div><div><b>'+fmt(A*100,1)+'%</b><small>'+T('اختلاف التوزيع (Pontius)','Allocation disagreement (Pontius)')+'</small></div><div><b>'+N+'</b><small>'+T('عدد نقاط التحقق','Validation points')+'</small></div></div>'+
        '<div class="tbl-wrap"><table class="cm-r"><thead><tr><th>'+T('الفئة','Class')+'</th><th>'+T('دقة المستخدم (Precision)','User’s accuracy (Precision)')+'</th><th>'+T('دقة المنتج (Recall)','Producer’s accuracy (Recall)')+'</th><th>F1</th><th>'+T('خطأ الإدراج','Commission error')+'</th><th>'+T('خطأ الإغفال','Omission error')+'</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
    }
    nSel.addEventListener('change',function(){build(+nSel.value)});
    grid.addEventListener('input',calc);
    build(3);
  }
})();

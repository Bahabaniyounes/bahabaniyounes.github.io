/* AHP calculator — Saaty pairwise comparison, principal eigenvector, consistency ratio */
(function(){
  var root=document.getElementById('ahp');if(!root)return;
var EN=document.documentElement.lang==='en';function T(a,e){return EN?e:a}
  var RI=[0,0,0,0.58,0.90,1.12,1.24,1.32,1.41,1.45,1.49];
  var SCALE=[9,8,7,6,5,4,3,2,1,1/2,1/3,1/4,1/5,1/6,1/7,1/8,1/9];
  var PRESETS={
    solar:{t:T('اختيار موقع محطة شمسية (مثال توضيحي)','Solar plant site selection (illustrative)'),c:[T('الإشعاع الشمسي','Solar irradiance'),T('الانحدار','Slope'),T('القرب من شبكة الكهرباء','Proximity to grid'),T('القرب من الطرق','Proximity to roads'),T('البعد عن العمران','Distance from settlements')],
      m:[[1,3,5,5,7],[0,1,3,3,5],[0,0,1,2,3],[0,0,0,1,2],[0,0,0,0,1]]},
    landslide:{t:T('قابلية الانهيارات الأرضية (مثال توضيحي)','Landslide susceptibility (illustrative)'),c:[T('الانحدار','Slope'),T('الجيولوجيا','Geology'),T('القرب من الأودية','Proximity to streams'),T('استخدام الأرض','Land use'),T('الأمطار','Rainfall')],
      m:[[1,2,3,5,4],[0,1,2,4,3],[0,0,1,3,2],[0,0,0,1,1/2],[0,0,0,0,1]]},
    classic:{t:T('مثال Saaty الكلاسيكي (3 معايير)','Classic Saaty example (3 criteria)'),c:[T('المعيار أ','Criterion A'),T('المعيار ب','Criterion B'),T('المعيار ج','Criterion C')],m:[[1,3,5],[0,1,3],[0,0,1]]}
  };
  var state={c:PRESETS.solar.c.slice(),m:null};
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function lab(v){if(v>=1)return String(Math.round(v));return '1/'+Math.round(1/v)}
  function full(n,up){var A=[];for(var i=0;i<n;i++){A[i]=[];for(var j=0;j<n;j++){A[i][j]=i===j?1:(i<j?up[i][j]:1/up[j][i])}}return A}
  function compute(A){
    var n=A.length,w=[],i,j,k;for(i=0;i<n;i++)w[i]=1/n;
    for(k=0;k<200;k++){var nw=[],s=0;for(i=0;i<n;i++){var t=0;for(j=0;j<n;j++)t+=A[i][j]*w[j];nw[i]=t;s+=t}
      var d=0;for(i=0;i<n;i++){nw[i]/=s;d+=Math.abs(nw[i]-w[i])}w=nw;if(d<1e-12)break}
    var lam=0;for(i=0;i<n;i++){var r=0;for(j=0;j<n;j++)r+=A[i][j]*w[j];lam+=r/w[i]}lam/=n;
    var CI=n>2?(lam-n)/(n-1):0,CR=n>2&&RI[n]?CI/RI[n]:0;
    return {w:w,lam:lam,CI:CI,CR:CR};
  }
  window.bbAHP=function(up){return compute(full(up.length,up))}; /* exposed for testing */
  var elN=root.querySelector('[data-ahp-n]'),elNames=root.querySelector('.ahp-names'),elMx=root.querySelector('.ahp-mx'),elOut=root.querySelector('.ahp-out'),elPre=root.querySelector('.ahp-pre');
  elPre.innerHTML=Object.keys(PRESETS).map(function(k,i){return '<button type="button" class="chip'+(i===0?' on':'')+'" data-p="'+k+'">'+esc(PRESETS[k].t)+'</button>'}).join('');
  function blankUp(n){var u=[];for(var i=0;i<n;i++){u[i]=[];for(var j=0;j<n;j++)u[i][j]=1}return u}
  function load(k){var p=PRESETS[k];state.c=p.c.slice();state.m=p.m.map(function(r){return r.slice()});elN.value=state.c.length;build()}
  function build(){
    var n=state.c.length;
    elNames.innerHTML=state.c.map(function(c,i){return '<label><span>'+(i+1)+'</span><input type="text" value="'+esc(c)+'" data-i="'+i+'" maxlength="40" aria-label="'+T('اسم المعيار ','Criterion name ')+(i+1)+'"></label>'}).join('');
    var h='<table><thead><tr><th></th>'+state.c.map(function(c,i){return '<th title="'+esc(c)+'">'+(i+1)+'</th>'}).join('')+'</tr></thead><tbody>';
    for(var i=0;i<n;i++){h+='<tr><th title="'+esc(state.c[i])+'">'+(i+1)+' · '+esc(state.c[i])+'</th>';
      for(var j=0;j<n;j++){
        if(i===j)h+='<td class="d">1</td>';
        else if(i<j){h+='<td><select data-i="'+i+'" data-j="'+j+'" aria-label="'+T('أهمية ','Importance of ')+esc(state.c[i])+T(' مقارنة بـ ',' compared with ')+esc(state.c[j])+'">'+SCALE.map(function(v){var on=Math.abs(v-state.m[i][j])<1e-9;return '<option value="'+v+'"'+(on?' selected':'')+'>'+lab(v)+'</option>'}).join('')+'</select></td>'}
        else h+='<td class="r" data-ri="'+i+'" data-rj="'+j+'">'+lab(1/state.m[j][i])+'</td>';
      }h+='</tr>'}
    elMx.innerHTML=h+'</tbody></table>';calc();
  }
  function calc(){
    var n=state.c.length,res=compute(full(n,state.m)),ok=res.CR<0.1;
    root.querySelectorAll('td.r').forEach(function(td){var i=+td.dataset.ri,j=+td.dataset.rj;td.textContent=lab(1/state.m[j][i])});
    var order=res.w.map(function(w,i){return {i:i,w:w}}).sort(function(a,b){return b.w-a.w});
    var expr=order.map(function(o){return res.w[o.i].toFixed(3)+' * "'+state.c[o.i].replace(/"/g,'')+'"'}).join(' + ');
    elOut.innerHTML='<div class="ahp-kpi"><div><b>'+res.lam.toFixed(3)+'</b><small>λmax</small></div><div><b>'+res.CI.toFixed(3)+'</b><small>'+T('مؤشر الاتساق CI','Consistency index CI')+'</small></div><div class="'+(n<3?'':ok?'ok':'bad')+'"><b>'+(n<3?'—':res.CR.toFixed(3))+'</b><small>'+T('نسبة الاتساق CR','Consistency ratio CR')+'</small></div></div>'+
      '<p class="ahp-v '+(n<3?'':ok?'ok':'bad')+'">'+(n<3?T('نسبة الاتساق لا تُحسب لمعيارين فقط.','The consistency ratio is not computed for two criteria.'):ok?T('✓ المقارنات متسقة (CR أقل من 0.10) ويمكن اعتماد الأوزان.','✓ Judgements are consistent (CR below 0.10); the weights can be used.'):T('✗ المقارنات غير متسقة (CR ≥ 0.10). راجع الأحكام الأكثر تطرفًا ثم أعد الحساب.','✗ Judgements are inconsistent (CR ≥ 0.10). Revisit the most extreme comparisons and recalculate.'))+'</p>'+
      '<div class="ahp-bars">'+order.map(function(o){var p=res.w[o.i]*100;return '<div class="ahp-bar"><span>'+esc(state.c[o.i])+'</span><i><em style="width:'+p.toFixed(1)+'%"></em></i><b>'+p.toFixed(1)+'%</b></div>'}).join('')+'</div>'+
      '<div class="code"><div class="code-h"><span>Raster Calculator · Weighted Sum</span><button type="button" data-ahp-copy>Copy</button></div><pre dir="ltr">'+esc(expr)+'</pre></div>';
  }
  elN.addEventListener('change',function(){var n=Math.max(2,Math.min(8,+this.value||3));var old=state.m||[],oc=state.c;state.c=[];state.m=blankUp(n);
    for(var i=0;i<n;i++){state.c[i]=oc[i]||(T('المعيار ','Criterion ')+(i+1));for(var j=0;j<n;j++)if(old[i]&&old[i][j]!=null&&i<oc.length&&j<oc.length)state.m[i][j]=old[i][j]}
    elPre.querySelectorAll('.chip').forEach(function(b){b.classList.remove('on')});build()});
  elNames.addEventListener('input',function(e){var t=e.target;if(t.dataset.i==null)return;state.c[+t.dataset.i]=t.value||(T('المعيار ','Criterion ')+(+t.dataset.i+1));
    elMx.querySelectorAll('tbody th').forEach(function(th,i){th.textContent=(i+1)+' · '+state.c[i]});calc()});
  elMx.addEventListener('change',function(e){var s=e.target;if(s.tagName!=='SELECT')return;state.m[+s.dataset.i][+s.dataset.j]=parseFloat(s.value);calc()});
  elPre.addEventListener('click',function(e){var b=e.target.closest('[data-p]');if(!b)return;elPre.querySelectorAll('.chip').forEach(function(x){x.classList.toggle('on',x===b)});load(b.dataset.p)});
  root.addEventListener('click',function(e){var b=e.target.closest('[data-ahp-copy]');if(!b)return;(window.bbCopy||function(){return Promise.resolve()})(root.querySelector('.ahp-out pre').innerText).then(function(){b.textContent='Copied ✓';setTimeout(function(){b.textContent='Copy'},1600)})});
  load('solar');
})();

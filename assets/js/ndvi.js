/* NDVI / VARI lab: everything runs in the visitor's browser; no file is uploaded anywhere. */
(function(){
  'use strict';
  var root=document.getElementById('ndvi');if(!root)return;
  var EN=document.documentElement.lang==='en';
  function T(a,e){return EN?e:a}
  var MAX=1400;
  var RAMP=[[-1,[140,81,10]],[0,[216,179,101]],[.15,[246,232,195]],[.3,[199,234,229]],[.5,[90,180,172]],[.8,[1,102,94]],[1,[0,60,48]]];
  function col(v){if(v!==v)return [0,0,0,0];for(var i=1;i<RAMP.length;i++){if(v<=RAMP[i][0]){var a=RAMP[i-1],b=RAMP[i],t=(v-a[0])/(b[0]-a[0]);return [a[1][0]+(b[1][0]-a[1][0])*t,a[1][1]+(b[1][1]-a[1][1])*t,a[1][2]+(b[1][2]-a[1][2])*t,255]}}return RAMP[RAMP.length-1][1].concat(255)}
  var CLS={ndvi:[[-1,0,T('ماء أو سحب أو ظل','Water, cloud or shadow'),'#8c510a'],[0,.2,T('تربة جرداء أو عمران','Bare soil or built-up'),'#d8b365'],[.2,.5,T('غطاء نباتي متوسط أو متناثر','Sparse or moderate vegetation'),'#5ab4ac'],[.5,1.01,T('غطاء نباتي كثيف','Dense vegetation'),'#01665e']],
           vari:[[-1,0,T('غير نباتي','Non-vegetated'),'#d8b365'],[0,.15,T('نبات ضعيف أو مختلط','Weak or mixed vegetation'),'#c7eae5'],[.15,1.01,T('نبات واضح','Clear vegetation'),'#01665e']]};
  var out=root.querySelector('.nd-cv'),stats=root.querySelector('.nd-st'),cls=root.querySelector('.nd-cls'),dl=root.querySelector('[data-dl]'),pix=root.querySelector('[data-pix]');
  var cur=null;

  /* tabs */
  root.querySelectorAll('.nd-tabs button').forEach(function(b){b.addEventListener('click',function(){
    root.querySelectorAll('.nd-tabs button').forEach(function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-selected',x===b)});
    root.querySelectorAll('.nd-mode').forEach(function(m){m.classList.toggle('on',m.dataset.mode===b.dataset.mode)});
  })});

  function readFile(f){
    if(!f)return Promise.reject(T('لم يُختر ملف.','No file selected.'));
    if(!/^image\/(png|jpeg|webp|bmp|gif)$/.test(f.type))return Promise.reject(T('الصيغة غير مدعومة. استخدم PNG أو JPG أو WebP.','Unsupported format. Use PNG, JPG or WebP.'));
    if(f.size>40*1024*1024)return Promise.reject(T('الملف أكبر من 40 ميغابايت.','File is larger than 40 MB.'));
    return createImageBitmap(f);
  }
  function pixels(bmp,w,h){var c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d',{willReadFrequently:true});x.drawImage(bmp,0,0,w,h);return x.getImageData(0,0,w,h).data}
  function fit(bmp){var s=Math.min(1,MAX/Math.max(bmp.width,bmp.height));return [Math.max(1,Math.round(bmp.width*s)),Math.max(1,Math.round(bmp.height*s))]}
  function fail(m){out.innerHTML='<span>'+m+'</span>';stats.innerHTML='';cls.innerHTML='';dl.hidden=true;pix.textContent=''}

  function render(vals,w,h,kind){
    var c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d'),img=x.createImageData(w,h),d=img.data;
    var n=0,sum=0,mn=1,mx=-1,bins=CLS[kind].map(function(){return 0});
    for(var i=0;i<vals.length;i++){var v=vals[i],p=col(v);d[i*4]=p[0];d[i*4+1]=p[1];d[i*4+2]=p[2];d[i*4+3]=p[3];
      if(v===v){n++;sum+=v;if(v<mn)mn=v;if(v>mx)mx=v;for(var k=0;k<bins.length;k++){if(v>=CLS[kind][k][0]&&v<CLS[kind][k][1]){bins[k]++;break}}}}
    x.putImageData(img,0,0);
    out.innerHTML='';out.appendChild(c);
    cur={vals:vals,w:w,h:h,canvas:c,kind:kind};
    var lab=kind==='ndvi'?'NDVI':'VARI';
    stats.innerHTML=n?[[T('المتوسط','Mean')+' '+lab,(sum/n).toFixed(3)],[T('الأدنى','Min'),mn.toFixed(3)],[T('الأعلى','Max'),mx.toFixed(3)],[T('البكسلات','Pixels'),n.toLocaleString(EN?'en':'ar')]].map(function(s){return '<div><small>'+s[0]+'</small><b>'+s[1]+'</b></div>'}).join(''):'';
    cls.innerHTML=n?CLS[kind].map(function(c,k){var pc=bins[k]/n*100;return '<div><i style="background:'+c[3]+'"></i><span>'+c[2]+'</span><b class="mono">'+pc.toFixed(1)+'%</b><span class="bar"><em style="width:'+pc.toFixed(1)+'%"></em></span></div>'}).join(''):'';
    dl.hidden=false;pix.textContent=T('انقر على الصورة لقراءة قيمة أي بكسل.','Click the image to read any pixel value.');
  }
  out.addEventListener('click',function(e){
    if(!cur||e.target!==cur.canvas)return;var r=cur.canvas.getBoundingClientRect();
    var px=Math.floor((e.clientX-r.left)/r.width*cur.w),py=Math.floor((e.clientY-r.top)/r.height*cur.h),v=cur.vals[py*cur.w+px];
    pix.textContent=(cur.kind==='ndvi'?'NDVI':'VARI')+' = '+(v===v?v.toFixed(3):'—')+'  ·  ('+px+', '+py+')';
  });
  dl.addEventListener('click',function(){if(!cur)return;cur.canvas.toBlob(function(b){var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=cur.kind+'-geoai-lab.png';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500)})});

  /* Mode 1: Red + NIR band images */
  root.querySelector('[data-run=bands]').addEventListener('click',function(){
    var fr=root.querySelector('[data-f=red]').files[0],fn=root.querySelector('[data-f=nir]').files[0];
    out.innerHTML='<span>'+T('جارٍ الحساب…','Computing…')+'</span>';
    Promise.all([readFile(fr),readFile(fn)]).then(function(b){
      if(Math.abs(b[0].width/b[0].height-b[1].width/b[1].height)>.01)throw T('أبعاد النطاقين غير متطابقة. صدّرهما من نفس المنطقة والدقة.','The two bands have different dimensions. Export both for the same extent and resolution.');
      var wh=fit(b[0]),r=pixels(b[0],wh[0],wh[1]),n=pixels(b[1],wh[0],wh[1]),v=new Float32Array(wh[0]*wh[1]);
      for(var i=0;i<v.length;i++){var R=r[i*4],N=n[i*4],a=r[i*4+3];v[i]=(a===0||R+N===0)?NaN:(N-R)/(N+R)}
      render(v,wh[0],wh[1],'ndvi');
    }).catch(function(m){fail(typeof m==='string'?m:T('تعذّر قراءة الصور.','Could not read the images.'))});
  });

  /* Mode 2: ordinary RGB photo -> VARI */
  root.querySelector('[data-run=rgb]').addEventListener('click',function(){
    var f=root.querySelector('[data-f=rgb]').files[0];
    out.innerHTML='<span>'+T('جارٍ الحساب…','Computing…')+'</span>';
    readFile(f).then(function(b){
      var wh=fit(b),p=pixels(b,wh[0],wh[1]),v=new Float32Array(wh[0]*wh[1]);
      for(var i=0;i<v.length;i++){var R=p[i*4],G=p[i*4+1],B=p[i*4+2],den=G+R-B;v[i]=(p[i*4+3]===0||den===0)?NaN:Math.max(-1,Math.min(1,(G-R)/den))}
      render(v,wh[0],wh[1],'vari');
    }).catch(function(m){fail(typeof m==='string'?m:T('تعذّر قراءة الصورة.','Could not read the image.'))});
  });

  /* Mode 3: single-pixel calculator */
  var cr=root.querySelector('[data-c=red]'),cn=root.querySelector('[data-c=nir]'),res=root.querySelector('.nd-res');
  function calc(){
    var R=parseFloat(cr.value),N=parseFloat(cn.value);
    if(!(R>=0)||!(N>=0)||R+N===0){res.innerHTML=T('أدخل قيمتين موجبتين للانعكاسية.','Enter two non-negative reflectance values.');return}
    var v=(N-R)/(N+R),c=CLS.ndvi.filter(function(k){return v>=k[0]&&v<k[1]})[0];
    res.innerHTML='NDVI = <b>'+v.toFixed(3)+'</b><br><span style="color:var(--ink-soft)">'+(c?c[2]:'')+'</span>';
  }
  cr.addEventListener('input',calc);cn.addEventListener('input',calc);calc();
})();

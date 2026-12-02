/* =========================================================
   لوحة التحرير الداخلية — GeoAI Lab
   الفتح: Ctrl + Shift + E  أو إضافة #admin إلى رابط الصفحة
   مصادر المحتوى (بالترتيب): site-content.js ← Firebase (اختياري) ← مسودة هذا المتصفح
   ========================================================= */
(function(){
  'use strict';
  var C=window.BB_CONTENT||{fields:{}};
  var LS={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}},del:function(k){try{localStorage.removeItem(k)}catch(e){}}};
  var K_DRAFT='bb_admin_draft',K_FB='bb_admin_fb',K_SEC='bb_admin_sec',K_PW='bb_admin_pw';

  /* ---------- SHA-256 (works on http, https and file://) ---------- */
  function sha256(s){
    var ascii=unescape(encodeURIComponent(s));
    function rr(v,a){return(v>>>a)|(v<<(32-a))}
    var mp=Math.pow,maxWord=mp(2,32),result='',words=[],len=ascii.length*8,hash=[],k=[],pc=0,isC={},i,j;
    for(var c=2;pc<64;c++){if(!isC[c]){for(i=0;i<313;i+=c)isC[i]=c;hash[pc]=(mp(c,.5)*maxWord)|0;k[pc++]=(mp(c,1/3)*maxWord)|0}}
    ascii+='\x80';while(ascii.length%64-56)ascii+='\x00';
    for(i=0;i<ascii.length;i++){j=ascii.charCodeAt(i);words[i>>2]|=j<<((3-i)%4)*8}
    words[words.length]=((len/maxWord)|0);words[words.length]=len;
    for(j=0;j<words.length;){var w=words.slice(j,j+=16),oh=hash;hash=hash.slice(0,8);
      for(i=0;i<64;i++){var w15=w[i-15],w2=w[i-2],a=hash[0],e=hash[4];
        var t1=hash[7]+(rr(e,6)^rr(e,11)^rr(e,25))+((e&hash[5])^((~e)&hash[6]))+k[i]+(w[i]=(i<16)?w[i]:(w[i-16]+(rr(w15,7)^rr(w15,18)^(w15>>>3))+w[i-7]+(rr(w2,17)^rr(w2,19)^(w2>>>10)))|0);
        var t2=(rr(a,2)^rr(a,13)^rr(a,22))+((a&hash[1])^(a&hash[2])^(hash[1]&hash[2]));
        hash=[(t1+t2)|0].concat(hash);hash[4]=(hash[4]+t1)|0}
      for(i=0;i<8;i++)hash[i]=(hash[i]+oh[i])|0}
    for(i=0;i<8;i++)for(j=3;j+1;j--){var b=(hash[i]>>(j*8))&255;result+=((b<16)?0:'')+b.toString(16)}
    return result;
  }
  window.bbSha256=sha256;

  /* ---------- Editable fields ---------- */
  var F=[
    {s:'الهوية والهيدر',k:'brand_name',l:'الاسم (الهيدر والتذييل)',q:'.hdr .brand-tx b, .ftr .brand-tx b'},
    {s:'الهوية والهيدر',k:'brand_sub',l:'السطر تحت الاسم',q:'.hdr .brand-tx small'},
    {s:'الهوية والهيدر',k:'nav_cta',l:'زر الهيدر',q:'.hdr .hdr-act .btn-sm'},
    {s:'الواجهة الرئيسية',k:'hero_badge',l:'الشارة',q:'#d-badge'},
    {s:'الواجهة الرئيسية',k:'hero_h1',l:'العنوان (السطر الأول)',q:'#d-h1'},
    {s:'الواجهة الرئيسية',k:'hero_hl',l:'العنوان الملوّن (السطر الثاني)',q:'#d-hl'},
    {s:'الواجهة الرئيسية',k:'hero_lead',l:'النص التعريفي',q:'.hero-lead',ta:1},
    {s:'الواجهة الرئيسية',k:'hero_b1',l:'الزر الأول',q:'#d-b1'},
    {s:'الواجهة الرئيسية',k:'hero_b2',l:'الزر الثاني',q:'.hero-ctas .btn-w'},
    {s:'الواجهة الرئيسية',k:'stat_years',l:'سنوات الخبرة (رقم)',q:'.hstat:nth-child(1) [data-count]',m:'count'},
    {s:'الواجهة الرئيسية',k:'stat_projects',l:'عدد المشاريع (رقم)',q:'.hstat:nth-child(2) [data-count]',m:'count'}
  ];
  var svcNames=['الخدمة الرئيسية','خدمة 1','خدمة 2','خدمة 3','خدمة 4','خدمة 5'];
  for(var n=1;n<=6;n++){
    var b='.bento > .bx:nth-child('+n+') ';
    F.push({s:'الخدمات',k:'svc'+n+'_name',l:svcNames[n-1]+' — الاسم',q:b+'h3'});
    F.push({s:'الخدمات',k:'svc'+n+'_desc',l:svcNames[n-1]+' — الوصف',q:b+'p',ta:1});
    F.push({s:'الخدمات',k:'svc'+n+'_price',l:svcNames[n-1]+' — السعر',q:b+'.price',m:'price'});
  }
  F=F.concat([
    {s:'نبذة عني',k:'about_name',l:'الاسم',q:'#about .about h3, .about-id b'},
    {s:'نبذة عني',k:'about_role',l:'المسمى',q:'#about .role, .about-id small'},
    {s:'نبذة عني',k:'about_p1',l:'الفقرة الأولى',q:'#about .about > div:nth-child(2) > p:nth-of-type(1)',ta:1},
    {s:'نبذة عني',k:'about_p2',l:'الفقرة الثانية',q:'#about .about > div:nth-child(2) > p:nth-of-type(2)',ta:1},
    {s:'بانر الدعوة',k:'cta_title',l:'العنوان',q:'.cta-band h2'},
    {s:'بانر الدعوة',k:'cta_text',l:'الوصف',q:'.cta-band > div:first-child > p',ta:1},
    {s:'بانر الدعوة',k:'cta_btn',l:'نص الزر',q:'.cta-band .acts .btn-p'},
    {s:'التواصل',k:'contact_title',l:'العنوان',q:'#contact .sh h2'},
    {s:'التواصل',k:'contact_desc',l:'الوصف',q:'#contact .sh p',ta:1},
    {s:'التواصل',k:'email',l:'البريد الإلكتروني',q:'a[href^="mailto:"]',m:'email'},
    {s:'التواصل',k:'phone_sa',l:'جوال السعودية',q:'a[href^="tel:+966"]',m:'phone'},
    {s:'التواصل',k:'phone_jo',l:'جوال الأردن',q:'a[href^="tel:+962"]',m:'phone'},
    {s:'التواصل',k:'linkedin',l:'رابط LinkedIn',q:'a[href*="linkedin.com/in/"]',m:'link'},
    {s:'التواصل',k:'formspree',l:'رابط نموذج Formspree',q:'#cform',m:'form',tip:'الرسائل تصل بريدك عبر Formspree'},
    {s:'التذييل',k:'footer_desc',l:'الوصف المختصر',q:'.ftr-g > div:first-child > p',ta:1},
    {s:'التذييل',k:'footer_copy',l:'نص الحقوق',q:'.ftr-b > span:first-child'}
  ]);

  function firstText(el){for(var i=0;i<el.childNodes.length;i++){if(el.childNodes[i].nodeType===3&&el.childNodes[i].nodeValue.trim())return el.childNodes[i]}return null}
  function read(f){
    var el=f.els[0];if(!el)return '';
    switch(f.m){
      case 'price':var t=firstText(el);return t?t.nodeValue.trim():el.textContent.trim();
      case 'count':return el.dataset.count||el.textContent.trim();
      case 'email':for(var i=0;i<f.els.length;i++){if(f.els[i].textContent.indexOf('@')>-1)return f.els[i].textContent.trim()}return el.getAttribute('href').replace('mailto:','');
      case 'phone':for(var p=0;p<f.els.length;p++){if(/\d/.test(f.els[p].textContent))return f.els[p].textContent.trim()}return el.getAttribute('href').replace('tel:','');
      case 'link':return el.getAttribute('href');
      case 'form':return el.getAttribute('action');
      default:return el.textContent.trim();
    }
  }
  /* Only safe URL schemes may be written into href/action (blocks javascript:, data: …) */
  function safeUrl(v,m){v=String(v).trim();if(m==='form')return /^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/.test(v);return /^https:\/\/[^\s"'<>]+$/i.test(v)}
  function apply(f,v){
    if(v==null)return;
    if((f.m==='link'||f.m==='form')&&!safeUrl(v,f.m))return;
    if(f.m==='email'&&!/^[^\s@"'<>]+@[^\s@"'<>]+\.[^\s@"'<>]+$/.test(v))return;
    f.els.forEach(function(el){
      switch(f.m){
        case 'price':var t=firstText(el);if(t)t.nodeValue=v+' ';else el.textContent=v;break;
        case 'count':el.dataset.count=v;el.textContent=v;break;
        case 'email':el.setAttribute('href','mailto:'+v);if(el.textContent.indexOf('@')>-1)el.textContent=v;window.BB_EMAIL=v;break;
        case 'phone':el.setAttribute('href','tel:'+v.replace(/[^\d+]/g,''));if(/\d/.test(el.textContent))el.textContent=v;break;
        case 'link':el.setAttribute('href',v);break;
        case 'form':el.setAttribute('action',v);break;
        default:el.textContent=v;
      }
    });
  }

  F.forEach(function(f){f.els=[].slice.call(document.querySelectorAll(f.q));f.def=read(f)});
  var byKey={};F.forEach(function(f){byKey[f.k]=f});
  var state={};
  function applyAll(obj){if(!obj)return;Object.keys(obj).forEach(function(k){if(byKey[k]&&typeof obj[k]==='string'){state[k]=obj[k];apply(byKey[k],obj[k])}})}

  /* 1) Published file */
  applyAll(C.fields);
  /* 2) Firebase (public read, for all visitors) */
  var fbUrl=(LS.get(K_FB)||C._fbUrl||'').trim(),fbSec=LS.get(K_SEC)||'';
  function ep(p){return fbUrl.replace(/\/+$/,'')+'/'+p+'.json'+(fbSec?'?auth='+encodeURIComponent(fbSec):'')}
  var fbReady=fbUrl?fetch(ep('content/fields'),{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(d){applyAll(d);return true}).catch(function(){return false}):Promise.resolve(false);
  /* 3) Local draft (this browser only) */
  fbReady.then(function(){var d=LS.get(K_DRAFT);if(d){try{applyAll(JSON.parse(d))}catch(e){}}});

  /* ---------- UI ---------- */
  var css='\
#bbx-ov{position:fixed;inset:0;z-index:10000;background:rgba(3,10,18,.86);backdrop-filter:blur(14px);display:none;align-items:center;justify-content:center;font-family:var(--ff)}\
#bbx-ov.show{display:flex}\
.bbx-login{background:#1F2528;border:1px solid rgba(255,255,255,.12);border-radius:22px;padding:42px 36px;width:min(360px,92vw);text-align:center;color:#F4EFE6;box-shadow:0 40px 90px rgba(0,0,0,.55)}\
.bbx-login .lk{width:56px;height:56px;border-radius:16px;margin:0 auto 16px;display:grid;place-items:center;background:linear-gradient(135deg,#2E5B4F,#B4532E);font-size:24px}\
.bbx-login h3{font:700 19px var(--ff-d);margin-bottom:6px}.bbx-login p{font-size:13px;color:#A9A194;margin-bottom:22px}\
.bbx-in{width:100%;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);color:#fff;padding:13px 16px;border-radius:12px;font:inherit;font-size:15px;text-align:center;letter-spacing:4px;margin-bottom:12px}\
.bbx-in:focus{outline:0;border-color:#E9B48F}\
.bbx-btn{width:100%;border:0;cursor:pointer;padding:13px;border-radius:12px;font:700 14px var(--ff);color:#fff;background:linear-gradient(135deg,#B4532E,#C9693F)}\
.bbx-link{background:none;border:0;color:#A9A194;font:13px var(--ff);margin-top:12px;cursor:pointer}\
.bbx-err{color:#F59E8B;font-size:12.5px;margin-top:10px;display:none}\
#bbx-ed{position:fixed;top:0;left:0;height:100vh;width:min(400px,100vw);z-index:9999;background:#1A1F21;color:#F4EFE6;border-right:1px solid rgba(255,255,255,.08);transform:translateX(-102%);transition:transform .35s cubic-bezier(.4,0,.2,1);display:none;flex-direction:column;font-family:var(--ff);box-shadow:20px 0 60px rgba(0,0,0,.4);direction:rtl}\
#bbx-ed.open{transform:none;display:flex;animation:bbxIn .35s cubic-bezier(.4,0,.2,1)}@keyframes bbxIn{from{transform:translateX(-102%)}to{transform:none}}\
.bbx-hd{padding:14px 16px;border-bottom:1px solid rgba(255,255,255,.08);display:flex;gap:10px;align-items:flex-start;justify-content:space-between}\
.bbx-hd h2{font:700 15px var(--ff-d);margin-bottom:2px}#bbx-st{font-size:11.5px;color:#E9B48F}\
.bbx-acts{display:flex;gap:6px;flex-shrink:0}\
.bbx-acts button{border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:#F4EFE6;border-radius:9px;padding:7px 10px;font:600 12px var(--ff);cursor:pointer}\
.bbx-acts .dl{background:linear-gradient(135deg,#10b981,#059669);border:0}\
.bbx-acts .rs{color:#F59E8B}\
.bbx-body{overflow-y:auto;padding:6px 16px 30px;flex:1}\
.bbx-sec{border-bottom:1px solid rgba(255,255,255,.07)}\
.bbx-sec summary{cursor:pointer;list-style:none;padding:14px 0;font:700 13px var(--ff);color:#E9B48F;display:flex;justify-content:space-between}\
.bbx-sec summary::after{content:"+";font-family:var(--ff-m)}.bbx-sec[open] summary::after{content:"−"}\
.bbx-r{margin-bottom:12px}.bbx-r label{display:flex;justify-content:space-between;font-size:11.5px;color:#A9A194;margin-bottom:4px}\
.bbx-r label i{font-style:normal;color:#F0C9A6;cursor:pointer}\
.bbx-r input,.bbx-r textarea{width:100%;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);color:#fff;border-radius:9px;padding:8px 10px;font:13px var(--ff)}\
.bbx-r textarea{min-height:70px;resize:vertical;line-height:1.7}\
.bbx-r input:focus,.bbx-r textarea:focus{outline:0;border-color:#E9B48F}\
.bbx-r.chg input,.bbx-r.chg textarea{border-color:rgba(232,202,151,.6)}\
.bbx-tip{font-size:11px;color:#7E786D;margin-top:4px;line-height:1.7}\
.bbx-box{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);border-radius:10px;padding:10px 12px;font-size:11.5px;color:#A9A194;line-height:1.9;margin-bottom:12px}\
.bbx-box b{color:#34d399}\
.bbx-wide{width:100%;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:#E9B48F;border-radius:9px;padding:8px;font:600 12.5px var(--ff);cursor:pointer;margin-top:4px}\
.bbx-pub{margin:14px 0 4px;background:rgba(180,83,46,.1);border:1px solid rgba(233,180,143,.3);border-radius:12px;padding:12px;font-size:12px;line-height:1.9;color:#D9D0C0}\
.bbx-pub b{color:#fff}\
';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

  var ov=document.createElement('div');ov.id='bbx-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
  ov.innerHTML='<div class="bbx-login"><div class="lk">🔐</div><h3>لوحة الإدارة الداخلية</h3><p>أدخل كلمة السر للوصول إلى لوحة التحرير</p><input class="bbx-in" type="password" id="bbx-pw" placeholder="••••••••" autocomplete="current-password"><button class="bbx-btn" id="bbx-go">دخول</button><br><button class="bbx-link" id="bbx-cancel">إلغاء</button><div class="bbx-err" id="bbx-err">كلمة السر غير صحيحة</div></div>';
  document.body.appendChild(ov);

  var ed=document.createElement('aside');ed.id='bbx-ed';ed.setAttribute('aria-label','لوحة التحرير');
  var secs={};F.forEach(function(f){(secs[f.s]=secs[f.s]||[]).push(f)});
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  var body='<div class="bbx-pub"><b>كيف تُنشر التعديلات؟</b><br>تظهر فورًا في متصفحك. لتظهر لكل الزوار: اضغط <b>«تنزيل ملف المحتوى»</b> وارفع الملف <code>site-content.js</code> مكان الملف الموجود في <code>assets/js/</code> على Netlify — أو اربط Firebase أدناه للنشر المباشر.</div>';
  Object.keys(secs).forEach(function(s,i){
    body+='<details class="bbx-sec"'+(i===0?' open':'')+'><summary>'+s+'</summary>';
    secs[s].forEach(function(f){
      body+='<div class="bbx-r" data-k="'+f.k+'"><label for="bbx-'+f.k+'">'+f.l+'<i data-reset="'+f.k+'" title="استرجاع القيمة الأصلية">↺</i></label>'+
        (f.ta?'<textarea id="bbx-'+f.k+'"></textarea>':'<input id="bbx-'+f.k+'" type="text"'+(/email|phone|link|form/.test(f.m||'')?' dir="ltr"':'')+'>')+
        (f.tip?'<div class="bbx-tip">'+f.tip+'</div>':'')+'</div>';
    });
    body+='</details>';
  });
  body+='<details class="bbx-sec"><summary>السيرة الذاتية (CV)</summary>'+
    '<div class="bbx-box" id="bbx-cvinfo">…</div>'+
    '<div class="bbx-r"><label for="bbx-cvfile">ملف PDF جديد (حتى 5 ميغابايت)</label><input id="bbx-cvfile" type="file" accept="application/pdf,.pdf"></div>'+
    '<button class="bbx-wide" id="bbx-cvup">⬆ رفع ونشر السيرة الذاتية</button>'+
    '<button class="bbx-wide" id="bbx-cvrm" style="color:#F59E8B">↺ الرجوع إلى الملف الافتراضي</button>'+
    '<div class="bbx-tip" id="bbx-cvmsg">يُنشر الملف فورًا لكل أزرار تنزيل السيرة الذاتية في الموقع (العربي والإنجليزي) عبر Firebase، ويتطلب رابط قاعدة البيانات ومفتاح الكتابة من قسم Firebase.</div></details>';
  body+='<details class="bbx-sec"><summary>Firebase — نشر مباشر (اختياري)</summary>'+
    '<div class="bbx-box"><b>١.</b> console.firebase.google.com ← Realtime Database<br><b>٢.</b> انسخ رابط قاعدة البيانات والصقه أدناه<br><b>٣.</b> اختبر الاتصال، ثم نزّل ملف المحتوى مرة واحدة ليحمل الرابط لكل الزوار</div>'+
    '<div class="bbx-r"><label for="bbx-fb">رابط قاعدة البيانات</label><input id="bbx-fb" type="text" dir="ltr" placeholder="https://project-default-rtdb.firebaseio.com"></div>'+
    '<div class="bbx-r"><label for="bbx-sec">مفتاح الكتابة (اختياري — يُحفظ في متصفحك فقط)</label><input id="bbx-sec" type="password" dir="ltr"></div>'+
    '<button class="bbx-wide" id="bbx-fbtest">اختبار الاتصال</button>'+
    '<div class="bbx-tip">تنبيه: «وضع الاختبار» في Firebase يسمح لأي شخص بالكتابة. للاستخدام الدائم فعّل قواعد تسمح بالقراءة للجميع والكتابة بمفتاح فقط.</div></details>'+
    '<details class="bbx-sec"><summary>كلمة السر</summary><div class="bbx-r"><label for="bbx-newpw">كلمة سر جديدة</label><input id="bbx-newpw" type="password" autocomplete="new-password"></div><button class="bbx-wide" id="bbx-setpw">حفظ كلمة السر</button><div class="bbx-tip">تُحفظ كبصمة مشفّرة (SHA-256) لا كنص، وتُضمَّن في ملف المحتوى عند تنزيله.</div></details>';
  ed.innerHTML='<div class="bbx-hd"><div><h2>✏️ لوحة التحرير</h2><div id="bbx-st">جاهز</div></div><div class="bbx-acts"><button class="dl" id="bbx-dl" title="تنزيل site-content.js">⬇ تنزيل ملف المحتوى</button><button class="rs" id="bbx-rs" title="حذف مسودة هذا المتصفح">↺</button><button id="bbx-x" aria-label="إغلاق">✕</button></div></div><div class="bbx-body">'+body+'</div>';
  document.body.appendChild(ed);

  var $=function(id){return document.getElementById(id)};
  function status(m,c){var s=$('bbx-st');s.textContent=m;s.style.color=c||'#E9B48F'}
  function draft(){var d={};try{d=JSON.parse(LS.get(K_DRAFT)||'{}')}catch(e){}return d}
  function fill(){F.forEach(function(f){var inp=$('bbx-'+f.k);var v=state[f.k]!=null?state[f.k]:f.def;inp.value=v;inp.closest('.bbx-r').classList.toggle('chg',v!==f.def)});$('bbx-fb').value=fbUrl;$('bbx-sec').value=fbSec}
  var tmr;
  function save(k,v){
    var d=draft();d[k]=v;LS.set(K_DRAFT,JSON.stringify(d));
    status('جارٍ الحفظ…','#fbbf24');clearTimeout(tmr);
    if(fbUrl){fetch(ep('content/fields/'+k),{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(v)})
      .then(function(r){status(r.ok?'✓ حُفظ في Firebase — يظهر لكل الزوار':'✗ Firebase رفض الحفظ ('+r.status+') — محفوظ محليًا',r.ok?'#34d399':'#F59E8B')})
      .catch(function(){status('✗ تعذّر الاتصال بـ Firebase — محفوظ محليًا','#F59E8B')})}
    else tmr=setTimeout(function(){status('✓ محفوظ في متصفحك — نزّل ملف المحتوى للنشر','#34d399')},400);
  }
  F.forEach(function(f){
    $('bbx-'+f.k).addEventListener('input',function(){state[f.k]=this.value;apply(f,this.value);this.closest('.bbx-r').classList.toggle('chg',this.value!==f.def);save(f.k,this.value)});
  });
  ed.addEventListener('click',function(e){var r=e.target.closest('[data-reset]');if(!r)return;var f=byKey[r.dataset.reset];var inp=$('bbx-'+f.k);inp.value=f.def;inp.dispatchEvent(new Event('input'))});

  function open(){ov.classList.remove('show');ed.classList.add('open');fill();cvInfo()}
  function showLogin(){if(ed.classList.contains('open'))return;ov.classList.add('show');$('bbx-err').style.display='none';setTimeout(function(){$('bbx-pw').focus()},60)}
  function closeLogin(){ov.classList.remove('show');$('bbx-pw').value=''}
  function check(){
    var want=LS.get(K_PW)||C._pwHash;
    if(sha256($('bbx-pw').value)===want){$('bbx-pw').value='';open()}
    else{$('bbx-err').style.display='block';$('bbx-pw').value='';$('bbx-pw').focus()}
  }
  $('bbx-go').addEventListener('click',check);
  $('bbx-pw').addEventListener('keydown',function(e){if(e.key==='Enter')check();if(e.key==='Escape')closeLogin()});
  $('bbx-cancel').addEventListener('click',closeLogin);
  $('bbx-x').addEventListener('click',function(){ed.classList.remove('open')});
  document.addEventListener('keydown',function(e){if(e.ctrlKey&&e.shiftKey&&(e.key==='E'||e.key==='e')){e.preventDefault();showLogin()}});
  if(location.hash==='#admin')showLogin();
  window.addEventListener('hashchange',function(){if(location.hash==='#admin')showLogin()});

  $('bbx-rs').addEventListener('click',function(){if(!confirm('حذف مسودة هذا المتصفح وإعادة تحميل الصفحة؟ (لا يؤثر على Firebase أو الملف المنشور)'))return;LS.del(K_DRAFT);location.reload()});
  $('bbx-fb').addEventListener('change',function(){fbUrl=this.value.trim();LS.set(K_FB,fbUrl)});
  $('bbx-sec').addEventListener('change',function(){fbSec=this.value.trim();LS.set(K_SEC,fbSec)});
  $('bbx-fbtest').addEventListener('click',function(){
    var b=this;fbUrl=$('bbx-fb').value.trim();LS.set(K_FB,fbUrl);fbSec=$('bbx-sec').value.trim();LS.set(K_SEC,fbSec);
    if(!/^https:\/\/.+/.test(fbUrl)){b.textContent='✗ أدخل رابطًا يبدأ بـ https://';return}
    b.textContent='جارٍ الاختبار…';
    fetch(ep('_test'),{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify('ok')})
      .then(function(r){b.textContent=r.ok?'✓ الاتصال ناجح':'✗ خطأ '+r.status})
      .catch(function(e){b.textContent='✗ '+e.message})
      .finally(function(){setTimeout(function(){b.textContent='اختبار الاتصال'},4000)});
  });
  $('bbx-setpw').addEventListener('click',function(){
    var v=$('bbx-newpw').value;if(v.length<6){status('كلمة السر 6 أحرف على الأقل','#F59E8B');return}
    LS.set(K_PW,sha256(v));$('bbx-newpw').value='';status('✓ حُفظت كلمة السر — نزّل ملف المحتوى لاعتمادها على الموقع','#34d399');
  });
  $('bbx-dl').addEventListener('click',function(){
    var fields={};F.forEach(function(f){var v=state[f.k];if(v!=null&&v!==f.def)fields[f.k]=v});
    var out={_pwHash:LS.get(K_PW)||C._pwHash,_fbUrl:fbUrl,fields:fields};
    var txt='/* =========================================================\n   محتوى الصفحة الرئيسية المنشور — مولَّد من لوحة التحرير بتاريخ '+new Date().toISOString().slice(0,10)+'\n   ارفع هذا الملف إلى assets/js/site-content.js على Netlify\n   ========================================================= */\nwindow.BB_CONTENT = '+JSON.stringify(out,null,2)+';\n';
    var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/javascript;charset=utf-8'}));a.download='site-content.js';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},2000);
    status('✓ نُزّل site-content.js — ارفعه إلى assets/js/','#34d399');
  });

  /* ---------- CV (PDF) stored in Firebase: content/cv/meta (small) + content/cv/file (base64) ---------- */
  var CV_MAX=5*1024*1024;
  function cvMsg(m,c){var e=$('bbx-cvmsg');e.textContent=m;e.style.color=c||'#A9A194'}
  function cvInfo(){
    var box=$('bbx-cvinfo');
    if(!fbUrl){box.innerHTML='الملف الحالي: <b>الافتراضي</b> (assets/cv). اربط Firebase أولًا لرفع ملف جديد.';return}
    fetch(ep('content/cv/meta'),{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(m){
      box.innerHTML=m&&m.v?'الملف الحالي: <b>'+esc(m.name||'CV.pdf')+'</b><br>'+Math.round((m.size||0)/1024)+' KB · رُفع '+esc(m.updated||''):'الملف الحالي: <b>الافتراضي</b> (assets/cv)';
    }).catch(function(){box.textContent='تعذّر الاتصال بـ Firebase.'});
  }
  $('bbx-cvup').addEventListener('click',function(){
    if(!fbUrl||!fbSec){cvMsg('✗ أدخل رابط Firebase ومفتاح الكتابة أولًا (قسم Firebase).','#F59E8B');return}
    var file=$('bbx-cvfile').files[0];
    if(!file){cvMsg('✗ اختر ملف PDF أولًا.','#F59E8B');return}
    if(!/\.pdf$/i.test(file.name)&&file.type!=='application/pdf'){cvMsg('✗ الملف يجب أن يكون PDF.','#F59E8B');return}
    if(file.size>CV_MAX){cvMsg('✗ حجم الملف أكبر من 5 ميغابايت.','#F59E8B');return}
    var rd=new FileReader();
    rd.onload=function(){
      var b64=String(rd.result).split(',')[1]||'';
      if(b64.indexOf('JVBER')!==0){cvMsg('✗ محتوى الملف ليس PDF صالحًا.','#F59E8B');return}
      cvMsg('جارٍ الرفع…','#fbbf24');
      fetch(ep('content/cv/file'),{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({data:b64})})
        .then(function(r){if(!r.ok)throw new Error(r.status);
          var meta={v:Date.now(),name:file.name.replace(/[<>"]/g,''),size:file.size,updated:new Date().toISOString().slice(0,10)};
          return fetch(ep('content/cv/meta'),{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(meta)})})
        .then(function(r){if(!r.ok)throw new Error(r.status);cvMsg('✓ نُشرت السيرة الذاتية الجديدة لكل الزوار.','#34d399');$('bbx-cvfile').value='';cvInfo()})
        .catch(function(e){cvMsg('✗ رفض Firebase الرفع ('+e.message+').','#F59E8B')});
    };
    rd.onerror=function(){cvMsg('✗ تعذّرت قراءة الملف.','#F59E8B')};
    rd.readAsDataURL(file);
  });
  $('bbx-cvrm').addEventListener('click',function(){
    if(!fbUrl||!fbSec){cvMsg('✗ أدخل رابط Firebase ومفتاح الكتابة أولًا.','#F59E8B');return}
    if(!confirm('حذف السيرة الذاتية المرفوعة والرجوع إلى الملف الافتراضي في الموقع؟'))return;
    fetch(ep('content/cv'),{method:'DELETE'}).then(function(r){cvMsg(r.ok?'✓ عاد الموقع إلى الملف الافتراضي.':'✗ تعذّر الحذف ('+r.status+')',r.ok?'#34d399':'#F59E8B');cvInfo()})
      .catch(function(){cvMsg('✗ تعذّر الاتصال','#F59E8B')});
  });

  /* ---------- Live content manager (Firebase): add / delete projects, testimonials, papers ---------- */
  var CM=[
    {p:'projects',t:'الأعمال والمشاريع',f:[['title','عنوان المشروع'],['client','الجهة (اختياري)'],['place','الموقع'],['year','السنة'],['sector','القطاع'],['problem','المشكلة',1],['method','البيانات والمنهجية',1],['result','النتيجة والأثر',1],['tags','وسوم مفصولة بفواصل'],['image','رابط صورة https:// (اختياري)'],['link','رابط التفاصيل (اختياري)']]},
    {p:'testimonials',t:'التوصيات',f:[['quote','نص التوصية (بموافقة صاحبها)',1],['name','الاسم'],['role','المسمى والجهة']]},
    {p:'papers',t:'أبحاث مضافة',f:[['t','عنوان البحث (بالإنجليزية)'],['a','المؤلفون'],['y','السنة'],['j','المجلة'],['url','الرابط https://'],['sum','ملخص عربي',1],['kr','النتيجة الرئيسية (اختياري)']]}
  ];
  var cmHtml=CM.map(function(c){
    return '<details class="bbx-sec" data-cm="'+c.p+'"><summary>إدارة: '+c.t+'</summary>'+
      c.f.map(function(x){return '<div class="bbx-r"><label>'+x[1]+'</label>'+(x[2]?'<textarea data-f="'+x[0]+'"></textarea>':'<input type="text" data-f="'+x[0]+'"'+(/url|image|link|year|y$/.test(x[0])?' dir="ltr"':'')+'>')+'</div>'}).join('')+
      '<button class="bbx-wide" data-add>إضافة ونشر</button><div class="bbx-tip" data-msg></div><div data-list style="margin-top:10px"></div></details>';
  }).join('');
  ed.querySelector('.bbx-body').insertAdjacentHTML('beforeend','<div class="bbx-box" style="margin-top:14px"><b>المحتوى المباشر</b><br>تُنشر الإضافات فورًا لكل الزوار عبر Firebase. يتطلب رابط قاعدة البيانات ومفتاح الكتابة من قسم Firebase أعلاه.</div>'+cmHtml);
  function cmUrl(path){return fbUrl&&fbSec?ep('content/'+path):''}
  function cmLoad(box){
    var c=box.getAttribute('data-cm'),list=box.querySelector('[data-list]');
    if(!fbUrl){list.innerHTML='<div class="bbx-tip">اربط Firebase أولًا لعرض المحتوى المنشور.</div>';return}
    fetch(ep('content/'+c),{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(d){
      var keys=d?Object.keys(d):[];
      list.innerHTML=keys.length?keys.map(function(k){var o=d[k]||{};return '<div class="bbx-box" style="display:flex;gap:8px;justify-content:space-between;align-items:center;margin-bottom:6px"><span>'+esc(o.title||o.name||o.t||k)+'</span><button class="bbx-link" style="margin:0;color:#F59E8B" data-del="'+esc(k)+'">حذف</button></div>'}).join(''):'<div class="bbx-tip">لا يوجد محتوى منشور بعد.</div>';
    }).catch(function(){list.innerHTML='<div class="bbx-tip">تعذّر الاتصال بـ Firebase.</div>'});
  }
  ed.addEventListener('toggle',function(e){var b=e.target;if(b.hasAttribute&&b.hasAttribute('data-cm')&&b.open)cmLoad(b)},true);
  ed.addEventListener('click',function(e){
    var box=e.target.closest('[data-cm]');if(!box)return;
    var c=box.getAttribute('data-cm'),msg=box.querySelector('[data-msg]');
    if(e.target.closest('[data-add]')){
      var url=cmUrl(c);if(!url){msg.textContent='✗ أدخل رابط Firebase ومفتاح الكتابة أولًا.';return}
      var o={};box.querySelectorAll('[data-f]').forEach(function(i){var v=i.value.trim();if(v)o[i.getAttribute('data-f')]=v});
      if(!o.title&&!o.quote&&!o.t){msg.textContent='✗ العنوان أو النص مطلوب.';return}
      ['image','link','url'].forEach(function(k){if(o[k]&&!/^https:\/\/[^\s"'<>]+$/.test(o[k]))delete o[k]});
      if(o.tags)o.tags=o.tags.split(/[,،]/).map(function(x){return x.trim()}).filter(Boolean);
      if(o.y)o.y=parseInt(o.y,10)||o.y;
      o.added=new Date().toISOString().slice(0,10);
      msg.textContent='جارٍ النشر…';
      fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o)}).then(function(r){
        msg.textContent=r.ok?'✓ نُشر ويظهر لكل الزوار':'✗ رفض Firebase الحفظ ('+r.status+')';
        if(r.ok){box.querySelectorAll('[data-f]').forEach(function(i){i.value=''});cmLoad(box)}
      }).catch(function(){msg.textContent='✗ تعذّر الاتصال'});
    }
    var del=e.target.closest('[data-del]');
    if(del){
      if(!fbSec){msg.textContent='✗ مفتاح الكتابة مطلوب للحذف.';return}
      if(!confirm('حذف هذا العنصر نهائيًا من الموقع؟'))return;
      fetch(ep('content/'+c+'/'+del.getAttribute('data-del')),{method:'DELETE'}).then(function(r){msg.textContent=r.ok?'✓ حُذف':'✗ تعذّر الحذف ('+r.status+')';cmLoad(box)});
    }
  });
})();

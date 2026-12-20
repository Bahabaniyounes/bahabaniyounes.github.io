/* Request-a-quote wizard (Arabic / English). Builds the form inside #qf and posts to Formspree. */
(function(){
  'use strict';
  var root=document.getElementById('qf');if(!root)return;
  var EN=document.documentElement.lang==='en';
  function T(a,e){return EN?e:a}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  var ENDPOINT='https://formspree.io/f/mwvddnln';

  var TYPES=[
    ['study',T('دراسة جيومكانية مخصصة','Custom geospatial study'),T('قابلية المخاطر، ملاءمة المواقع، تغير الغطاء الأرضي','Hazard susceptibility, site suitability, land-cover change')],
    ['gis',T('تحليل GIS وخرائط','GIS analysis & maps'),T('تحليل مكاني وخرائط جاهزة لدعم القرار','Spatial analysis and decision-ready maps')],
    ['rs',T('رصد بالاستشعار عن بعد','Remote sensing monitoring'),T('Sentinel وLandsat وسلاسل زمنية','Sentinel, Landsat and time series')],
    ['auto',T('أتمتة بيانات وسكربتات','Data automation & scripts'),T('Python وArcPy وGoogle Earth Engine','Python, ArcPy and Google Earth Engine')],
    ['ai',T('أدوات ذكاء اصطناعي','Applied AI tools'),T('نماذج تعلم آلة بتقييم دقة شفاف','ML models with transparent accuracy')],
    ['training',T('تدريب وورش عمل','Training & workshops'),T('للجامعات والجهات وفرق العمل','For universities, agencies and teams')],
    ['research',T('استشارة بحثية أو رسالة جامعية','Research or thesis consultation'),T('المنهجية والتحليل المكاني ومراجعة الفصول','Methodology, spatial analysis, chapter review')],
    ['other',T('أخرى','Other'),T('صف طلبك في الخطوة الرابعة','Describe it in step four')]
  ];
  var SCALE=[['site',T('موقع واحد أو مشروع محدد','A single site or project')],['city',T('مدينة أو حوض','A city or catchment')],['region',T('محافظة أو منطقة','A province or region')],['country',T('دولة أو أكثر','One or more countries')],['unknown',T('غير محدد بعد','Not defined yet')]];
  var DATA=[['imagery',T('صور أقمار صناعية أو طائرات مسيّرة','Satellite or drone imagery')],['dem',T('نموذج ارتفاع رقمي أو LiDAR','DEM or LiDAR')],['vector',T('طبقات GIS (Shapefile / GDB)','GIS layers (Shapefile / GDB)')],['field',T('بيانات ميدانية أو جداول','Field data or tables')],['none',T('لا توجد بيانات، أحتاج توفيرها','No data yet, please source it')]];
  var OUT=[['maps',T('خرائط PDF للطباعة والعرض','Print-ready PDF maps')],['layers',T('طبقات GIS قابلة للتحرير','Editable GIS layers')],['report',T('تقرير منهجي موثّق','Documented methodology report')],['web',T('خريطة ويب أو لوحة تفاعلية','Web map or dashboard')],['script',T('سكربت أو أداة قابلة لإعادة الاستخدام','Reusable script or tool')],['train',T('تدريب الفريق على النتائج','Team handover training')]];
  var TIME=[['urgent',T('عاجل','Urgent')],['month',T('خلال شهر','Within a month')],['quarter',T('من شهر إلى ثلاثة أشهر','One to three months')],['flex',T('مرن','Flexible')]];
  var CONTACT=[['email',T('البريد الإلكتروني','Email')],['whatsapp',T('واتساب','WhatsApp')],['call',T('مكالمة فيديو','Video call')]];
  var STEPS=[T('نوع المشروع','Project'),T('المنطقة','Area'),T('البيانات والمخرجات','Data & outputs'),T('الهدف والمدة','Goal & timing'),T('بيانات التواصل','Contact')];

  function opts(name,list,type){return '<div class="qo">'+list.map(function(o){return '<label><input type="'+type+'" name="'+name+'" value="'+esc(o[1])+'" data-k="'+o[0]+'"><span class="qk"></span><span class="qt"><b>'+esc(o[1])+'</b>'+(o[2]?'<small>'+esc(o[2])+'</small>':'')+'</span></label>'}).join('')+'</div>'}
  function fld(id,label,input,opt){return '<div class="fld"><label for="'+id+'">'+label+(opt?' <span style="color:var(--ink-faint);font-weight:400">('+T('اختياري','optional')+')</span>':'')+'</label>'+input+'</div>'}

  root.innerHTML='<form novalidate>'+
    '<ol class="qs">'+STEPS.map(function(s,i){return '<li'+(i?'':' class="on"')+'><span>'+(i+1)+'. '+esc(s)+'</span></li>'}).join('')+'</ol>'+
    '<section class="qp on" data-req="type"><h3>'+T('ما نوع المشروع؟','What kind of project is it?')+'</h3><p>'+T('اختر الأقرب، ويمكن توضيح التفاصيل لاحقًا.','Pick the closest match; details come later.')+'</p>'+opts('type',TYPES,'radio')+'</section>'+
    '<section class="qp" data-req="area"><h3>'+T('أين منطقة الدراسة وما حجمها؟','Where is the study area and how large is it?')+'</h3><p>'+T('يكفي اسم المدينة أو المنطقة؛ الحدود الدقيقة نتفق عليها لاحقًا.','A city or region name is enough; exact boundaries come later.')+'</p>'+
      fld('q-area',T('منطقة الدراسة','Study area'),'<input id="q-area" name="area" type="text" placeholder="'+T('مثال: شمال الرياض، حوض وادي الزرقاء','e.g. North Riyadh, Zarqa river basin')+'">')+opts('scale',SCALE,'radio')+'</section>'+
    '<section class="qp"><h3>'+T('ما البيانات المتوفرة، وما المخرجات المطلوبة؟','What data do you have, and what do you need delivered?')+'</h3><p>'+T('اختر كل ما ينطبق. لا بأس إن لم تتوفر بيانات.','Select all that apply. Having no data is fine.')+'</p><h4 style="font-size:14px;margin:0 0 10px">'+T('البيانات المتوفرة','Available data')+'</h4>'+opts('data',DATA,'checkbox')+'<h4 style="font-size:14px;margin:18px 0 10px">'+T('المخرجات المطلوبة','Required deliverables')+'</h4>'+opts('outputs',OUT,'checkbox')+'</section>'+
    '<section class="qp" data-req="goal"><h3>'+T('ما السؤال الذي تريد إجابته، ومتى؟','What question should the work answer, and by when?')+'</h3><p>'+T('سطران أو ثلاثة يكفون لتحديد النطاق.','Two or three lines are enough to scope it.')+'</p>'+
      fld('q-goal',T('الهدف أو السؤال','Goal or question'),'<textarea id="q-goal" name="goal" placeholder="'+T('مثال: نحتاج تحديد أنسب المواقع لمحطة طاقة شمسية مع مراعاة القرب من الشبكة والطرق…','e.g. We need to rank candidate sites for a solar plant, considering grid and road access…')+'"></textarea>')+
      '<h4 style="font-size:14px;margin:4px 0 10px">'+T('المدة المتوقعة','Expected timeline')+'</h4>'+opts('timeline',TIME,'radio')+'</section>'+
    '<section class="qp" data-req="contact"><h3>'+T('كيف أتواصل معك؟','How should I reach you?')+'</h3><p>'+T('أرد عادةً خلال يوم عمل.','I usually reply within one working day.')+'</p>'+
      '<div class="fld-2">'+fld('q-name',T('الاسم','Name'),'<input id="q-name" name="name" type="text" autocomplete="name">')+fld('q-email',T('البريد الإلكتروني','Email'),'<input id="q-email" name="email" type="email" autocomplete="email" dir="ltr">')+'</div>'+
      '<div class="fld-2">'+fld('q-org',T('الجهة أو المؤسسة','Organisation'),'<input id="q-org" name="organisation" type="text" autocomplete="organization">',1)+fld('q-phone',T('الجوال / واتساب','Phone / WhatsApp'),'<input id="q-phone" name="phone" type="tel" autocomplete="tel" dir="ltr">',1)+'</div>'+
      '<h4 style="font-size:14px;margin:4px 0 10px">'+T('وسيلة التواصل المفضلة','Preferred contact')+'</h4>'+opts('contact_pref',CONTACT,'radio')+
      '<div class="qsum" aria-live="polite"></div>'+
      '<div class="sr" aria-hidden="true"><label for="q-gotcha">'+T('اترك هذا الحقل فارغًا','Leave this empty')+'</label><input id="q-gotcha" type="text" name="_gotcha" tabindex="-1" autocomplete="off"></div>'+
      '<p class="qnote">'+T('تُرسل البيانات عبر Formspree إلى بريدي فقط، ولا تُستخدم لأي غرض آخر.','Your answers are sent via Formspree to my inbox only and are not used for anything else.')+'</p></section>'+
    '<div class="qerr" role="alert"></div>'+
    '<div class="qnav"><button type="button" class="btn btn-g" data-prev hidden>'+T('السابق','Back')+'</button><button type="button" class="btn btn-p" data-next>'+T('التالي','Next')+'</button><button type="submit" class="btn btn-p" data-send hidden>'+T('إرسال الطلب','Send request')+'</button></div>'+
  '</form>';

  var form=root.querySelector('form'),pages=[].slice.call(root.querySelectorAll('.qp')),steps=[].slice.call(root.querySelectorAll('.qs li')),err=root.querySelector('.qerr');
  var prev=root.querySelector('[data-prev]'),next=root.querySelector('[data-next]'),send=root.querySelector('[data-send]'),cur=0;
  var re=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  /* preselect from ?type=research */
  var pt=(location.search.match(/[?&]type=([a-z]+)/)||[])[1];
  if(pt){var r=form.querySelector('input[name=type][data-k="'+pt+'"]');if(r)r.checked=true}

  function vals(n){return [].slice.call(form.querySelectorAll('input[name="'+n+'"]:checked')).map(function(i){return i.value})}
  function check(i){
    var req=pages[i].dataset.req,m='';
    if(req==='type'&&!vals('type').length)m=T('اختر نوع المشروع للمتابعة.','Choose a project type to continue.');
    if(req==='area'&&form.area.value.trim().length<2)m=T('اكتب اسم منطقة الدراسة.','Enter the study area.');
    if(req==='goal'&&form.goal.value.trim().length<10)m=T('اكتب الهدف في عشرة أحرف على الأقل.','Describe the goal in at least ten characters.');
    if(req==='contact'){if(form.name.value.trim().length<2)m=T('أدخل اسمك.','Enter your name.');else if(!re.test(form.email.value.trim()))m=T('أدخل بريدًا إلكترونيًا صحيحًا.','Enter a valid email address.')}
    err.textContent=m;err.classList.toggle('on',!!m);return !m;
  }
  function summary(){
    var rows=[[T('النوع','Type'),vals('type').join('')],[T('المنطقة','Area'),[form.area.value.trim()].concat(vals('scale')).filter(Boolean).join(' · ')],[T('البيانات','Data'),vals('data').join('، ')],[T('المخرجات','Deliverables'),vals('outputs').join('، ')],[T('المدة','Timeline'),vals('timeline').join('')],[T('الهدف','Goal'),form.goal.value.trim()]];
    root.querySelector('.qsum').innerHTML='<dl>'+rows.filter(function(r){return r[1]}).map(function(r){return '<dt>'+esc(r[0])+'</dt><dd>'+esc(r[1])+'</dd>'}).join('')+'</dl>';
  }
  function go(i){
    cur=Math.max(0,Math.min(pages.length-1,i));
    pages.forEach(function(p,k){p.classList.toggle('on',k===cur)});
    steps.forEach(function(s,k){s.className=k<cur?'done':(k===cur?'on':'')});
    prev.hidden=cur===0;next.hidden=cur===pages.length-1;send.hidden=cur!==pages.length-1;
    if(cur===pages.length-1)summary();
    err.classList.remove('on');
    var top=root.getBoundingClientRect().top;if(top<0)root.scrollIntoView({behavior:'smooth',block:'start'});
    var f=pages[cur].querySelector('input:not([type=radio]):not([type=checkbox]),textarea');if(f&&cur)setTimeout(function(){f.focus({preventScroll:true})},50);
  }
  next.addEventListener('click',function(){if(check(cur))go(cur+1)});
  prev.addEventListener('click',function(){go(cur-1)});
  form.addEventListener('change',function(e){if(e.target.name==='type'&&cur===0&&check(0))setTimeout(function(){go(1)},180)});
  form.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.tagName==='INPUT'&&cur<pages.length-1){e.preventDefault();next.click()}});
  form.addEventListener('submit',function(e){
    e.preventDefault();
    for(var i=0;i<pages.length;i++){if(!check(i)){go(i);check(i);return}}
    var fd=new FormData();
    fd.append('_subject',T('طلب عرض جديد من الموقع','New quote request from the website')+' — '+vals('type').join(''));
    fd.append('name',form.name.value.trim());fd.append('email',form.email.value.trim());
    fd.append('organisation',form.organisation.value.trim());fd.append('phone',form.phone.value.trim());
    fd.append('project_type',vals('type').join(''));fd.append('study_area',form.area.value.trim());fd.append('scale',vals('scale').join(''));
    fd.append('available_data',vals('data').join(', '));fd.append('deliverables',vals('outputs').join(', '));
    fd.append('timeline',vals('timeline').join(''));fd.append('preferred_contact',vals('contact_pref').join(''));
    fd.append('message',form.goal.value.trim());fd.append('language',EN?'en':'ar');fd.append('_gotcha',form._gotcha.value);
    send.disabled=true;var lbl=send.textContent;send.textContent=T('جارٍ الإرسال…','Sending…');
    if(window.BB_lead)window.BB_lead(fd,'quote');
    fetch(ENDPOINT,{method:'POST',body:fd,headers:{Accept:'application/json'}}).then(function(r){
      if(!r.ok)throw 0;
      var fn=esc(form.name.value.trim().split(' ')[0]);
      root.innerHTML='<div class="qdone" role="status"><div class="qd-ic">✓</div><h3>'+T('شكرًا '+fn+'، وصل طلبك','Thank you '+fn+', your request is in')+'</h3><p style="color:var(--ink-soft);max-width:520px;margin:10px auto 22px">'+T('سأراجع التفاصيل وأرد عليك خلال يوم عمل بأسئلة النطاق أو بمقترح أولي. يمكنك أيضًا حجز مكالمة قصيرة الآن.','I will review the details and reply within one working day with scoping questions or an initial proposal. You can also book a short call now.')+'</p><a href="#" class="btn btn-p" data-booking-link>'+T('احجز مكالمة استشارة','Book a consultation call')+'</a></div>';
    }).catch(function(){
      send.disabled=false;send.textContent=lbl;
      var body=[T('النوع','Type')+': '+vals('type').join(''),T('المنطقة','Area')+': '+form.area.value.trim(),T('الهدف','Goal')+': '+form.goal.value.trim()].join('\n');
      err.innerHTML=T('تعذّر الإرسال. ','Could not send. ')+'<a href="mailto:bahaaldeeneyad@gmail.com?subject='+encodeURIComponent(T('طلب عرض','Quote request'))+'&body='+encodeURIComponent(body)+'" style="text-decoration:underline">'+T('أرسل الطلب بالبريد بدلًا من ذلك','Send it by email instead')+'</a>';err.classList.add('on');
    });
  });
})();

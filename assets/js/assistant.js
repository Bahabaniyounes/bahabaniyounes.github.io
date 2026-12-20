/* =========================================================
   المساعد الذكي — ردود فورية على الاستفسارات الشائعة
   يعمل بالكامل داخل المتصفح (دون خوادم أو مفاتيح API)
   ويحوّل الأسئلة غير المعروفة إلى واتساب أو نموذج التواصل
   ========================================================= */
(function(){
  'use strict';
  if(window.__bbAssistant)return;window.__bbAssistant=1;
  var WA_SA='966562495853',WA_JO='962772778064';
  var F=(window.BB_CONTENT&&window.BB_CONTENT.fields)||{};
  function price(k,d){return F[k]||d}
  var EMAIL=window.BB_EMAIL||F.email||'bahaaldeeneyad@gmail.com';
  var S={get:function(k){try{return sessionStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{sessionStorage.setItem(k,v)}catch(e){}}};

  function norm(s){return String(s||'').toLowerCase().replace(/[ً-ْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^؀-ۿa-z0-9\s-]/g,' ').replace(/\s+/g,' ').trim()}
  function wa(num,text){return 'https://wa.me/'+num+'?text='+encodeURIComponent(text||'مرحبًا م. بهاء، لدي استفسار من الموقع:')}
  function contactLink(q){return 'index.html?msg='+encodeURIComponent(q||'')+'#contact'}

  /* ---------- Knowledge base ---------- */
  var KB=[
    {id:'greet',k:['مرحبا','السلام','سلام','اهلا','هلا','مساء','صباح','hello','hi','hey'],
     a:'أهلًا وسهلًا 👋 أنا المساعد الآلي لموقع م. بهاء الدين بني يونس. أستطيع مساعدتك في معرفة الخدمات والأسعار، أو إرشادك إلى الأبحاث والمقالات، أو إيصال استفسارك مباشرة. بماذا أخدمك؟',
     c:['الخدمات والأسعار','دراسة لمشروعي','استشارة رسالة جامعية','قاعدة الأبحاث','التواصل المباشر']},
    {id:'services',k:['خدمات','الخدمات','تقدم','تقدمون','بتقدم','تعمل','شغل','عمل','services','service'],
     a:'الخدمات الرئيسية:<ul><li><b>دراسات جيومكانية مخصصة</b>: قابلية الانهيارات والفيضانات، رصد التغير العمراني، اختيار المواقع (AHP).</li><li><b>تحليل GIS وخرائط ذكية</b> بـ ArcGIS وGoogle Earth Engine.</li><li><b>أتمتة البيانات</b> بسكربتات بايثون.</li><li><b>أدوات ذكاء اصطناعي</b>: مساعد كتابة محتوى وروبوت محادثة.</li><li><b>تدريب وورش</b> للجامعات والجهات.</li></ul><a href="services.html">التفاصيل الكاملة للخدمات ←</a>',
     c:['الأسعار','مدة التنفيذ','دراسة لمشروعي','ورشة تدريبية']},
    {id:'prices',k:['سعر','اسعار','الاسعار','تكلفه','تكاليف','كم','بكم','قديش','ميزانيه','price','cost'],
     a:'لا توجد أسعار ثابتة؛ كل خدمة تُسعَّر حسب نطاقها: مساحة منطقة الدراسة، وتوفر البيانات، والمخرجات المطلوبة، ودرجة التفصيل. بعد مكالمة قصيرة لتحديد النطاق يصلك عرض مكتوب بالمخرجات والمدة. اكتب لي وصفًا مختصرًا لمشروعك لنبدأ.',
     c:['اطلب عرض سعر','مدة التنفيذ','التواصل المباشر']},
    {id:'time',k:['مده','متى','وقت','كم يوم','اسبوع','تسليم','deadline','موعد'],
     a:'تعتمد مدة التنفيذ على نطاق المشروع: الأدوات الجاهزة تُسلَّم عادة بسرعة بعد تحديد المتطلبات، بينما الدراسات المخصصة (كدراسات القابلية أو اختيار المواقع) تحتاج تحديد منطقة الدراسة والبيانات أولًا ثم يُتفق على جدول زمني واضح. أرسل تفاصيل مشروعك لتحصل على تقدير دقيق.',
     c:['اطلب عرض سعر','التواصل المباشر']},
    {id:'hazard',k:['انهيار','انهيارات','انزلاق','كوارث','مخاطر','فيضان','فيضانات','سيول','قابليه','landslide','flood','hazard'],
     a:'دراسات قابلية المخاطر (الانهيارات الأرضية والفيضانات) هي تخصص م. بهاء الأساسي، وكانت موضوع رسالة الماجستير عن شرق عمّان. تشمل المنهجية: LiDAR وصور الأقمار الصناعية، نماذج RF وXGBoost، التفسير بقيم SHAP، والتحقق بـ ROC-AUC، وتُسلَّم بخرائط وتقرير منهجي.<br><a href="article-ai-disaster-risk-prediction.html">اقرأ المنهجية الكاملة ←</a>',
     c:['اطلب دراسة قابلية','الأسعار','التواصل المباشر']},
    {id:'urban',k:['عمراني','عمران','توسع','تغير','بناء','مخالفات','تعديات','sentinel','urban','change'],
     a:'رصد التغير العمراني يتم بصور Sentinel-2 وLandsat مع التصنيف الآلي ومصفوفة «من–إلى» وتقدير المساحات بفواصل ثقة. مفيد للبلديات ومطابقة رخص البناء ورصد التعديات.<br><a href="article-sentinel2-urban-change.html">الدليل الكامل مع كود Earth Engine ←</a>',
     c:['اطلب دراسة','الأسعار']},
    {id:'site',k:['موقع مشروع','اختيار موقع','اختيار مواقع','طاقه','شمسيه','رياح','ahp','ملاءمه','ملائمه','solar','wind'],
     a:'اختيار المواقع بالتحليل متعدد المعايير (GIS + AHP): قيود استبعادية، عوامل موزونة، فحص نسبة الاتساق، وتحليل حساسية. يناسب محطات الطاقة والمستودعات والفروع التجارية.<br><a href="article-gis-renewable-energy-site-selection.html">شرح المنهجية بمثال محسوب ←</a>',
     c:['اطلب دراسة اختيار موقع','ذكاء الموقع للأعمال']},
    {id:'water',k:['مياه','ماء','سد','سدود','خزان','بحيره','ndwi','water'],
     a:'مراقبة المسطحات المائية والسدود تتم بمؤشرات NDWI وMNDWI وعتبة Otsu، والرادار Sentinel-1 للفيضانات تحت الغيوم.<br><a href="article-remote-sensing-water-monitoring.html">اقرأ الدليل ←</a>',
     c:['اطلب دراسة','التواصل المباشر']},
    {id:'bi',k:['اعمال','تجاري','فرع','فروع','متجر','عقار','عقارات','تقييم','سوق','عملاء','bi','retail'],
     a:'ذكاء الموقع للأعمال: مؤشرات أداء مكانية، تحليل النقاط الساخنة، نموذج Huff لتقدير حصص الفروع، والانحدار الموزون جغرافيًا للتقييم العقاري — مع خبرة م. بهاء الميدانية في التقييم العقاري.<br><a href="article-gis-business-intelligence.html">اقرأ الدليل ←</a>',
     c:['اطلب دراسة','الأسعار']},
    {id:'thesis',k:['رساله','ماجستير','دكتوراه','اطروحه','بحث تخرج','مشروع تخرج','مشرف','منهجيه','thesis'],
     a:'يقدّم م. بهاء استشارات منهجية لطلاب الدراسات العليا: صياغة مشكلة البحث، اختيار البيانات والنماذج، تصميم تقييم الدقة، ومراجعة الأدبيات. ابدأ بـ <a href="research.html">قاعدة الأبحاث</a> لأحدث الدراسات المحكّمة، ثم أرسل فكرة بحثك.',
     c:['اطلب استشارة بحثية','قاعدة الأبحاث','المجلات العلمية']},
    {id:'work',k:['اعمال سابقه','اعمالك','مشاريعك','مشاريع سابقه','نماذج','خبرتك','portfolio','case study','دراسه حاله'],
     a:'صفحة <a href="work.html">الأعمال ودراسات الحالة</a> تعرض دراسة الماجستير المنشورة عن قابلية الانهيارات في شرق عمّان، والخبرة الميدانية في السعودية والأردن، وأدلة منهجية لكل نوع من الدراسات.',c:['اطلب دراسة','الأسعار']},
    {id:'tools',k:['ahp','حاسبه','اوزان','وزن المعايير','نسبه الاتساق','تحليل هرمي','متعدد المعايير','calculator'],
     a:'جرّب <a href="tools.html">حاسبة AHP</a>: تدخل المقارنات الثنائية فتحصل على أوزان المعايير ونسبة الاتساق CR وتعبيرًا جاهزًا لـ Raster Calculator في ArcGIS Pro.',c:['مكتبة الموارد','اطلب دراسة اختيار موقع']},
    {id:'maps',k:['خريطه تفاعليه','خرائط تفاعليه','قبل وبعد','مقارنه صور','صور قديمه','wayback'],
     a:'في <a href="maps.html">معرض الخرائط التفاعلية</a> تقارن أقدم إصدار من أرشيف الصور الفضائية بأحدثه: شمال الرياض، ومجمّع بنبان للطاقة الشمسية، وجنوب البحر الميت، وشرق عمّان.',c:['قاعدة الأبحاث']},
    {id:'learn',k:['تعلم','اتعلم','مبتدئ','كورس','دوره','مسار','ابدا من وين','learn','course'],
     a:'ابدأ من <a href="learn.html">مسارات التعلّم</a>: ثلاثة مسارات مرتبة (أساسيات GIS، الاستشعار عن بعد، GeoAI) تربطك بمحتوى الموقع وبموارد رسمية مجانية.',c:['ورشة تدريبية','موسوعة ArcGIS Pro']},
    {id:'resources',k:['سكربت','كود جاهز','تحميل','تنزيل','script','code','موارد','قالب'],
     a:'في <a href="resources.html">مكتبة الموارد</a> سكربتات جاهزة للتنزيل: مركّب Sentinel-2 مع NDVI في Earth Engine، وNDVI بـ Python، وخريطة ملاءمة بـ ArcPy، وأوزان AHP، وتقييم الدقة، وقائمة تحقق منهجية للرسائل.',c:['مسارات التعلّم']},
    {id:'cv',k:['سيره ذاتيه','cv','resume','سي في'],
     a:'السيرة الذاتية بصيغة PDF متاحة: <a href="assets/cv/Baha-Aldeen-Baniyounes-CV.pdf" download>تنزيل السيرة الذاتية</a>.',c:['التواصل المباشر']},
    {id:'booking',k:['موعد','احجز','حجز','مكالمه','اجتماع','meeting','call'],
     a:'يمكنك <a href="#" data-booking-link>حجز موعد استشارة قصيرة</a> لتحديد نطاق مشروعك، أو إرسال التفاصيل عبر واتساب أو النموذج.',c:['التواصل المباشر']},
    {id:'quote',k:['عرض سعر','طلب عرض','اطلب عرض','مقترح','عرض فني','quote','proposal'],
     a:'استخدم <a href="quote.html">نموذج طلب العرض</a>: خمس خطوات قصيرة عن نوع المشروع والمنطقة والبيانات والمخرجات والمدة، وأرد خلال يوم عمل بمقترح أولي.',c:['التواصل المباشر']},
    {id:'thesis',k:['رساله','ماجستير','دكتوراه','اطروحه','طالب','مشرف','thesis','phd'],
     a:'صفحة <a href="researchers.html">للباحثين وطلاب الدراسات العليا</a> تشرح الإرشاد في كل مرحلة: صياغة السؤال، والبيانات، والمنهجية، وتقييم الدقة، ومراجعة الفصول — إرشاد لا كتابة نيابة عن الطالب. وهذه <a href="case-east-amman.html">رسالة منشورة كدراسة حالة</a>.',c:['قاعدة الأبحاث','التواصل المباشر']},
    {id:'ndvi',k:['ndvi','مؤشر نباتي','غطاء نباتي','vari','مختبر'],
     a:'جرّب <a href="tools.html#ndvi-lab">مختبر NDVI</a>: ارفع نطاقي Red وNIR أو صورة عادية من طائرة مسيّرة، وتُحسب الخريطة والإحصاءات داخل متصفحك دون رفع أي ملف.',c:['الأدوات التفاعلية']},    {id:'research',k:['ابحاث','بحث','دراسات','مراجع','مرجع','اوراق','قاعده','مقالات علميه','papers','research'],
     a:'<a href="research.html">قاعدة الأبحاث</a> تضم أكثر من 100 مرجع محكّم (معظمها 2023–2026 مع مراجع تأسيسية) بملخص عربي ومنهجية وخلاصة لكل دراسة، مع تصفية حسب المجال والتقنية والسنة، إضافة إلى مصادر البيانات المفتوحة وأهم المجلات.',
     c:['مصادر البيانات','المجلات العلمية','المقالات']},
    {id:'data',k:['بيانات','صور فضائيه','صور اقمار','تحميل','landsat','dem','lidar','ارتفاعات','data','dataset'],
     a:'أهم مصادر البيانات المجانية (Sentinel-1/2، Landsat، Copernicus DEM، WorldCover، CHIRPS…) مفهرسة مع الدقة ورابط التحميل في <a href="research.html#datasets">صفحة مصادر البيانات</a>.',
     c:['قاعدة الأبحاث','المقالات']},
    {id:'journals',k:['مجله','مجلات','نشر','انشر','journal','publish'],
     a:'دليل أهم المجلات المحكّمة في المجال ونموذج الوصول لكل منها في <a href="research.html#journals">صفحة المجلات</a>.',c:['اطلب استشارة بحثية']},
    {id:'teach',k:['ورشه','تدريب','دوره','دورات','طلاب','مدرس','معلم','تعليم','محاضر','شرح','training','course'],
     a:'للمدرسين والطلاب: <a href="research.html#learn">موارد تعليمية مجانية</a> (مسارات تعلّم، حاسبة مؤشرات تفاعلية، <a href="glossary.html">مسرد مصطلحات</a>). كما تتوفر ورش تطبيقية للجامعات والجهات في Earth Engine وتعلم الآلة الجيومكاني وتصنيف الصور.',
     c:['اطلب ورشة تدريبية','مسرد المصطلحات']},
    {id:'glossary',k:['مصطلح','مصطلحات','معنى','تعريف','ما هو','ما هي','glossary'],
     a:'ستجد تعريفات أكثر من 30 مصطلحًا (عربي ⇄ إنجليزي) في <a href="glossary.html">مسرد المصطلحات</a>.',c:['قاعدة الأبحاث']},
    {id:'ai',k:['ذكاء اصطناعي','روبوت','شات','chatbot','محتوى','كتابه','اتمته','سكربت','بايثون','python','ai'],
     a:function(){return 'أدوات الذكاء الاصطناعي والأتمتة:<ul><li>روبوت محادثة مدرّب على بيانات منشأتك</li><li>مساعد كتابة المحتوى</li><li>سكربت أتمتة استخراج البيانات</li></ul>'},
     c:['اطلب عرض سعر','الخدمات والأسعار']},
    {id:'about',k:['من انت','من هو','بهاء','خبره','سيره','مؤهل','شهادات','about','cv'],
     a:'م. بهاء الدين بني يونس: ماجستير في علوم المعلومات الجغرافية والذكاء الاصطناعي، متخصص في إدارة الكوارث وتحليل الانهيارات الأرضية والنمذجة ثلاثية الأبعاد وتطبيقات تعلم الآلة المكانية، مع خبرة ميدانية في قيادة فرق المسح والتقييم العقاري في السعودية والأردن.<br><a href="about.html">الملف الكامل ←</a>',
     c:['الخدمات والأسعار','التواصل المباشر']},
    {id:'location',k:['اين','وين','مكان','الرياض','السعوديه','الاردن','عمان','عن بعد','حضوري','location'],
     a:'يعمل م. بهاء على مشاريع في <b>السعودية والأردن</b>، ومعظم الأعمال التحليلية تُنجز <b>عن بُعد</b> لأي مكان، مع إمكانية العمل الميداني حسب المشروع.',c:['التواصل المباشر']},
    {id:'contact',k:['تواصل','رقم','جوال','هاتف','واتس','واتساب','ايميل','بريد','اتصال','كلم','contact','whatsapp','email'],
     a:function(){return 'طرق التواصل المباشر:<ul><li>واتساب السعودية: <a href="'+wa(WA_SA)+'" target="_blank" rel="noopener">+966 56 249 5853</a></li><li>واتساب الأردن: <a href="'+wa(WA_JO)+'" target="_blank" rel="noopener">+962 77 277 8064</a></li><li>البريد: <a href="mailto:'+EMAIL+'">'+EMAIL+'</a></li><li><a href="index.html#contact">نموذج التواصل</a> — الرد خلال 24–48 ساعة</li></ul>'},
     c:['أرسل استفساري']},
    {id:'arcgis',k:['arcgis','ارك','اداه','ادوات','arcpy','modelbuilder','spatial analyst','image analyst','geoprocessing','صندوق ادوات','toolbox'],
     a:'<a href="arcgis-tools.html">موسوعة أدوات ArcGIS Pro</a> تشرح 77 أداة: الوظيفة والمدخلات والمعاملات والمخرجات وخطوات العمل والأخطاء الشائعة وكود ArcPy والترخيص. ابدأ من <a href="arcgis-tools.html">مستكشف المشكلات</a> إن لم تعرف الأداة المناسبة، أو اكتب لي اسم التحليل (مثل: انحدار، بؤر ساخنة، حوض تصريف).',
     c:['مركز GeoAI','اطلب ورشة تدريبية']},
    {id:'geoai',k:['geoai','تعلم عميق','تعلم الي','تعلم الاله','deep learning','machine learning','نموذج اساسي','نماذج اساسيه','النماذج الاساسيه','النموذج الاساسي','نماذج الاساس','تاسيسي','foundation','prithvi','clay','dofa','croma','satmae','georsclip','eo-dino','alphaearth','terramind','تضمين','تضمينات','embedding','unet','u-net','yolo','transformer','mask r-cnn','cnn'],
     a:'<a href="geoai.html">مركز GeoAI</a> يغطي خوارزميات التعلم الآلي والعميق للصور الفضائية، والنماذج الأساسية لرصد الأرض (Prithvi وClay وDOFA وGeoRSCLIP وEO-DINO وغيرها) مع مراجعها، إضافة إلى <a href="geoai.html#spectral">مستكشف المؤشرات الطيفية</a> و<a href="geoai.html#accuracy">حاسبة مصفوفة الالتباس</a>.',
     c:['موسوعة ArcGIS Pro','قاعدة الأبحاث']},
    {id:'thanks',k:['شكرا','شكرًا','مشكور','يعطيك العافيه','thanks','thank'],a:'العفو! 🌿 إن احتجت أي شيء آخر فأنا هنا.',c:['الخدمات والأسعار','التواصل المباشر']}
  ];
  /* مصطلح تحليلي ← بطاقة الأداة في الموسوعة */
  var TOOLMAP=[[['اتجاه الانحدار','aspect'],'aspect','Aspect'],[['انحدار','slope'],'slope','Slope'],[['حوض','احواض','watershed'],'watershed','Watershed'],
    [['تراكم الجريان','جريان','مجاري','flow accumulation'],'flow-accumulation','Flow Accumulation'],[['ملء المنخفضات','fill sinks'],'fill','Fill'],
    [['بؤر','بؤره','البؤر','بؤر ساخنه','الساخنه','hot spot','hotspot'],'optimized-hot-spot-analysis','Optimized Hot Spot Analysis'],[['كثافه النواه','kernel density','خريطه كثافه'],'kernel-density','Kernel Density'],
    [['استيفاء','idw'],'idw','IDW'],[['كريجنغ','kriging','كريجينج'],'empirical-bayesian-kriging','Empirical Bayesian Kriging'],
    [['مصفوفه الالتباس','confusion matrix','تقييم الدقه'],'compute-confusion-matrix','Compute Confusion Matrix'],[['تصنيف الصور','تصنيف صوره','random trees'],'train-random-trees-classifier','Train Random Trees Classifier'],
    [['استخراج المباني','اكتشاف المباني','detect objects'],'detect-objects-using-deep-learning','Detect Objects Using Deep Learning'],[['ndvi'],'ndvi','NDVI'],
    [['تراكب موزون','weighted overlay','ملاءمه مكانيه'],'weighted-overlay','Weighted Overlay'],[['مسار امثل','optimal path','اقل تكلفه'],'optimal-path-as-line','Optimal Path As Line'],
    [['منطقه خدمه','service area','امكانيه الوصول'],'service-area','Service Area'],[['حرم','buffer','نطاق حول'],'buffer','Buffer'],
    [['ليدار','lidar','سحابه نقاط','las'],'classify-las-ground','Classify LAS Ground'],[['مكعب زمكاني','space time cube','زمكاني'],'create-space-time-cube','Create Space Time Cube'],
    [['حقل الرؤيه','viewshed','مدى الرؤيه'],'viewshed-2','Geodesic Viewshed'],[['حفر وردم','cut fill','حجوم'],'cut-fill','Cut Fill'],
    [['gwr','انحدار موزون جغرافيا'],'geographically-weighted-regression','GWR'],[['اكتشاف التغير','change detection'],'detect-change-using-deep-learning','Detect Change Using Deep Learning']];
  TOOLMAP.forEach(function(t){t[3]=t[0].map(norm)});
  function toolHit(q){var n=' '+norm(q)+' ';for(var i=0;i<TOOLMAP.length;i++){for(var j=0;j<TOOLMAP[i][3].length;j++){var k=TOOLMAP[i][3][j];if(k.length<=3?n.indexOf(' '+k+' ')>-1:n.indexOf(k)>-1)return TOOLMAP[i]}}return null}
  var CHIP={ 'الخدمات والأسعار':'services','الأسعار':'prices','مدة التنفيذ':'time','دراسة لمشروعي':'services','استشارة رسالة جامعية':'thesis','قاعدة الأبحاث':'research','مصادر البيانات':'data','المجلات العلمية':'journals','المقالات':'articles','ورشة تدريبية':'teach','مسرد المصطلحات':'glossary','التواصل المباشر':'contact','ذكاء الموقع للأعمال':'bi','موسوعة ArcGIS Pro':'arcgis','مركز GeoAI':'geoai','مكتبة الموارد':'resources','مسارات التعلّم':'learn','الأعمال':'work'};
  var HANDOFF=['اطلب عرض سعر','اطلب دراسة','اطلب دراسة قابلية','اطلب دراسة اختيار موقع','اطلب استشارة بحثية','اطلب ورشة تدريبية','أرسل استفساري'];
  KB.forEach(function(it){it.nk=it.k.map(norm)});

  function match(q){
    var n=' '+norm(q)+' ',best=null,score=0;
    KB.forEach(function(it){var s=0;it.nk.forEach(function(k){if(!k)return;var hit=k.length<=3?n.indexOf(' '+k+' ')>-1:n.indexOf(k)>-1;if(hit)s+=k.length>3?2:1});if(s>score){score=s;best=it}});
    return score?best:null;
  }

  /* ---------- UI ---------- */
  var root=document.createElement('div');root.className='bba';
  root.innerHTML=
    '<div class="bba-tip" id="bba-tip" hidden>هل تبحث عن دراسة أو مرجع؟ اسألني 👋<button aria-label="إغلاق" id="bba-tipx">×</button></div>'+
    '<button class="bba-fab" id="bba-fab" aria-label="افتح المساعد الذكي" aria-expanded="false"><svg viewBox="0 0 24 24" class="ic"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12Z"/><path d="M8 11h.01M12 11h.01M16 11h.01"/></svg><span class="bba-dot"></span></button>'+
    '<section class="bba-panel" id="bba-panel" role="dialog" aria-label="المساعد الذكي" hidden>'+
      '<header class="bba-hd"><div class="bba-av">BB</div><div><b>المساعد الذكي</b><small><i></i>يرد فورًا · الاستفسارات الخاصة تُحوَّل لـ م. بهاء</small></div><button class="bba-x" id="bba-x" aria-label="إغلاق">×</button></header>'+
      '<div class="bba-log" id="bba-log" aria-live="polite"></div>'+
      '<div class="bba-quick"><a class="bba-wa" href="'+wa(WA_SA)+'" target="_blank" rel="noopener">واتساب</a><a href="index.html#contact">نموذج التواصل</a><a href="mailto:'+EMAIL+'">البريد</a></div>'+
      '<form class="bba-in" id="bba-form"><label class="sr" for="bba-q">اكتب سؤالك</label><input id="bba-q" type="text" autocomplete="off" placeholder="اكتب سؤالك هنا…" maxlength="400"><button type="submit" aria-label="إرسال"><svg viewBox="0 0 24 24" class="ic"><path d="M19 12H5M11 18l-6-6 6-6"/></svg></button></form>'+
    '</section>';
  document.body.appendChild(root);
  var $=function(id){return document.getElementById(id)};
  var log=$('bba-log'),panel=$('bba-panel'),fab=$('bba-fab'),lastQ='';

  function add(who,html,chips){
    var m=document.createElement('div');m.className='bba-m '+(who==='u'?'u':'b');
    if(who==='u')m.textContent=html;else m.innerHTML=html;
    log.appendChild(m);
    if(chips&&chips.length){var c=document.createElement('div');c.className='bba-chips';chips.forEach(function(t){var b=document.createElement('button');b.type='button';b.textContent=t;b.addEventListener('click',function(){onChip(t)});c.appendChild(b)});log.appendChild(c)}
    log.scrollTop=log.scrollHeight;
  }
  function typing(cb){var t=document.createElement('div');t.className='bba-m b bba-typing';t.innerHTML='<span></span><span></span><span></span>';log.appendChild(t);log.scrollTop=log.scrollHeight;setTimeout(function(){t.remove();cb()},450+Math.random()*350)}
  function answer(it){var a=typeof it.a==='function'?it.a():it.a;add('b',a,it.c)}
  function handoff(topic){
    topic=topic==='أرسل استفساري'?'استفسار عام':topic.replace(/^اطلب\s+/,'');
    var txt='مرحبًا م. بهاء، أتواصل معك من الموقع بخصوص: '+topic+(lastQ&&lastQ!==topic?'\nسؤالي: '+lastQ:'');
    add('b','ممتاز! اختر الطريقة الأنسب لإرسال طلبك، وسيصل مع تفاصيل سؤالك جاهزًا:<div class="bba-cta"><a class="bba-wa" href="'+wa(WA_SA,txt)+'" target="_blank" rel="noopener">إرسال عبر واتساب</a><a href="'+contactLink(txt)+'">إرسال عبر النموذج</a></div><small class="bba-note">يرد م. بهاء عادة خلال 24–48 ساعة عمل.</small>');
  }
  function onChip(t){
    add('u',t);
    if(HANDOFF.indexOf(t)>-1){typing(function(){handoff(t)});return}
    if(CHIP[t]==='articles'){typing(function(){add('b','المقالات العلمية: <a href="blog.html">تصفّح كل الأدلة</a> — قابلية الانهيارات، التغير العمراني، تصنيف SVM، المياه، اختيار مواقع الطاقة، وذكاء الأعمال المكاني.',['قاعدة الأبحاث','الخدمات والأسعار'])});return}
    var it=KB.filter(function(x){return x.id===CHIP[t]})[0]||match(t);
    typing(function(){it?answer(it):fallback(t)});
  }
  function fallback(q){
    add('b','لم أجد إجابة جاهزة لهذا السؤال، لكن يمكنني إيصاله مباشرة إلى م. بهاء ليرد عليك شخصيًا.',['أرسل استفساري','الخدمات والأسعار','قاعدة الأبحاث']);
  }
  function ask(q){
    q=q.trim();if(!q)return;lastQ=q;add('u',q);
    var it=match(q),th=toolHit(q);
    if(th&&!(it&&['prices','time','contact','services','thesis'].indexOf(it.id)>-1)){
      typing(function(){add('b','الأداة الأنسب في ArcGIS Pro غالبًا: <a href="arcgis-tools.html#tool-'+th[1]+'"><b dir="ltr">'+th[2]+'</b></a>. بطاقتها تشرح المدخلات والمعاملات وخطوات العمل والأخطاء الشائعة وكود ArcPy والترخيص، مع الأدوات المرتبطة بها.<br>وإن أردت تنفيذ التحليل على بيانات مشروعك فأستطيع تحويل طلبك إلى م. بهاء.',['موسوعة ArcGIS Pro','اطلب دراسة'])});return}
    typing(function(){it?answer(it):fallback(q)});
  }
  function open(){panel.hidden=false;fab.setAttribute('aria-expanded','true');root.classList.add('open');$('bba-tip').hidden=true;S.set('bba_seen','1');
    if(!log.children.length)answer(KB[0]);setTimeout(function(){$('bba-q').focus()},80)}
  function close(){panel.hidden=true;fab.setAttribute('aria-expanded','false');root.classList.remove('open');fab.focus()}
  fab.addEventListener('click',function(){panel.hidden?open():close()});
  $('bba-x').addEventListener('click',close);
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!panel.hidden)close()});
  $('bba-form').addEventListener('submit',function(e){e.preventDefault();var i=$('bba-q');ask(i.value);i.value=''});
  $('bba-tipx').addEventListener('click',function(e){e.stopPropagation();$('bba-tip').hidden=true;S.set('bba_seen','1')});
  $('bba-tip').addEventListener('click',open);
  if(!S.get('bba_seen'))setTimeout(function(){if(panel.hidden)$('bba-tip').hidden=false},14000);

  /* Prefill contact form from ?msg= */
  try{var msg=new URLSearchParams(location.search).get('msg');var ta=document.getElementById('f-msg');if(msg&&ta){ta.value=msg;var sel=document.getElementById('f-topic');if(sel&&/دراسة|موقع|قابلية/.test(msg))sel.selectedIndex=0;if(sel&&/استشارة بحثية|رسالة/.test(msg))sel.selectedIndex=1;if(sel&&/ورشة/.test(msg))sel.selectedIndex=3}}catch(e){}
})();

/* GeoAI Lab · quiz.js — self-check quiz in GIS & remote sensing (bilingual, no data leaves the browser) */
(function(){
  'use strict';
  var EN=document.documentElement.lang==='en';function T(a,e){return EN?e:a}
  /* [question, [options], correctIndex, explanation] — AR then EN */
  var Q=[
    [['ما صيغة مؤشر الغطاء النباتي NDVI؟','What is the NDVI formula?'],[['(NIR − Red) / (NIR + Red)','(NIR − Red) / (NIR + Red)'],['(Green − NIR) / (Green + NIR)','(Green − NIR) / (Green + NIR)'],['(SWIR − NIR) / (SWIR + NIR)','(SWIR − NIR) / (SWIR + NIR)'],['NIR / Red','NIR / Red']],0,['النبات السليم يعكس تحت الأحمر القريب بقوة ويمتص الأحمر، لذا تقترب القيمة من +1 في الغطاء الكثيف. الصيغة الثانية هي NDWI والثالثة قريبة من NDBI.','Healthy vegetation reflects NIR strongly and absorbs red, so values approach +1 over dense canopy. Option 2 is NDWI and option 3 is close to NDBI.']],
    [['ما أعلى دقة مكانية لنطاقات القمر Sentinel-2؟','What is the finest spatial resolution of Sentinel-2 bands?'],[['10 م','10 m'],['30 م','30 m'],['60 م','60 m'],['1 م','1 m']],0,['النطاقات B2 وB3 وB4 وB8 بدقة 10 م، وبعض النطاقات 20 م وأخرى 60 م. أما 30 م فهي دقة Landsat للنطاقات متعددة الأطياف.','Bands B2, B3, B4 and B8 are 10 m; others are 20 m or 60 m. 30 m is Landsat’s multispectral resolution.']],
    [['ما رمز EPSG لنظام الإحداثيات الجغرافي WGS84؟','What is the EPSG code of the WGS84 geographic CRS?'],[['4326','4326'],['3857','3857'],['32636','32636'],['2039','2039']],0,['EPSG:4326 هو WGS84 بالدرجات. EPSG:3857 هو Web Mercator لخرائط الويب، وEPSG:32636 هو UTM النطاق 36 شمال.','EPSG:4326 is WGS84 in degrees. EPSG:3857 is Web Mercator used by web maps, and EPSG:32636 is UTM zone 36N.']],
    [['كم يبلغ عرض نطاق UTM الواحد بخطوط الطول؟','How wide is one UTM zone in longitude?'],[['6 درجات','6 degrees'],['3 درجات','3 degrees'],['8 درجات','8 degrees'],['10 درجات','10 degrees']],0,['يقسّم UTM الأرض إلى 60 نطاقًا عرض كل منها 6° (60 × 6 = 360°). الدرجات الثماني هي ارتفاع أحزمة العرض (الحروف).','UTM divides the Earth into 60 zones of 6° each (60 × 6 = 360°). Eight degrees is the height of latitude bands (the letters).']],
    [['أي نموذج بيانات أنسب لتمثيل سطح مستمر مثل الارتفاع؟','Which data model best represents a continuous surface such as elevation?'],[['النموذج الشبكي (Raster)','Raster'],['النقاط (Point)','Point'],['الخطوط (Polyline)','Polyline'],['الجداول فقط','Tables only']],0,['يخزّن Raster قيمة لكل خلية فيمثّل الظواهر المستمرة كنماذج الارتفاع الرقمية DEM والحرارة.','A raster stores a value for every cell, which suits continuous phenomena such as DEMs and temperature.']],
    [['ما الميزة الأساسية للرادار ذي الفتحة التركيبية (SAR)؟','What is the main advantage of Synthetic Aperture Radar (SAR)?'],[['يرصد عبر الغيوم ليلًا ونهارًا','It sees through clouds, day and night'],['يقيس الحرارة السطحية مباشرة','It measures surface temperature directly'],['يعطي صورًا ملوّنة طبيعية','It produces natural-colour images'],['دقته المكانية دائمًا أقل من 1 م','Its resolution is always finer than 1 m']],0,['SAR مستشعر نشط يرسل موجات ميكروية تخترق الغيوم ولا يحتاج ضوء الشمس، لذلك يُعتمد عليه في رصد الفيضانات.','SAR is an active microwave sensor that penetrates clouds and needs no sunlight, which is why it is used for flood mapping.']],
    [['ماذا يقيس معامل كابا (Kappa) في تقييم دقة التصنيف؟','What does the Kappa coefficient measure in accuracy assessment?'],[['مدى التوافق بعد استبعاد أثر الصدفة','Agreement beyond what chance would produce'],['نسبة البكسلات السحابية','The share of cloudy pixels'],['دقة الإحداثيات الأفقية','Horizontal positional accuracy'],['عدد الفئات في التصنيف','The number of classes']],0,['يقارن كابا الدقة المرصودة بالدقة المتوقعة صدفةً. مع ذلك ينصح Pontius وMillones (2011) بالإبلاغ عن اختلاف الكمية والتوزيع بدلًا منه.','Kappa compares observed agreement with chance agreement. Pontius & Millones (2011) recommend reporting quantity and allocation disagreement instead.']],
    [['كيف يقيس الليدار (LiDAR) المسافة؟','How does LiDAR measure distance?'],[['بزمن عودة نبضات الليزر','By the return time of laser pulses'],['بفرق الطور لموجات الراديو','By the phase difference of radio waves'],['بانعكاس ضوء الشمس','By reflected sunlight'],['بقياس الجاذبية','By measuring gravity']],0,['المسافة = (سرعة الضوء × زمن الذهاب والإياب) ÷ 2، ومنها تُبنى سحابة نقاط ثلاثية الأبعاد ونماذج DTM وDSM.','Distance = (speed of light × round-trip time) ÷ 2, from which 3D point clouds, DTMs and DSMs are built.']],
    [['ما الحد المقبول عادةً لنسبة الاتساق CR في طريقة AHP؟','What is the usual acceptable limit for the consistency ratio (CR) in AHP?'],[['أقل من 0.10','Below 0.10'],['أقل من 0.50','Below 0.50'],['أكبر من 0.90','Above 0.90'],['يساوي 1 تمامًا','Exactly 1']],0,['اقترح Saaty أن تكون CR أقل من 0.10، وإلا تُراجع المقارنات الثنائية. جرّبها في حاسبة AHP على الموقع.','Saaty suggested CR below 0.10; otherwise revisit the pairwise comparisons. Try it in the site’s AHP calculator.']],
    [['أي نطاقين يستخدمهما مؤشر NDWI بصيغة McFeeters؟','Which two bands does McFeeters’ NDWI use?'],[['الأخضر وتحت الأحمر القريب','Green and NIR'],['الأحمر والأزرق','Red and blue'],['تحت الأحمر القريب والقصير','NIR and SWIR'],['الحراري والأحمر','Thermal and red']],0,['NDWI = (Green − NIR) / (Green + NIR) يبرز المسطحات المائية. صيغة Gao بنطاقي NIR وSWIR تقيس رطوبة النبات، وMNDWI يستبدل SWIR بـ NIR.','NDWI = (Green − NIR) / (Green + NIR) highlights open water. Gao’s NIR/SWIR version measures vegetation water content, and MNDWI replaces NIR with SWIR.']],
    [['ما الطبقة المشتقة من DEM التي تعبّر عن درجة انحدار السطح؟','Which DEM derivative expresses how steep the surface is?'],[['الانحدار (Slope)','Slope'],['الاتجاه (Aspect)','Aspect'],['الظلال (Hillshade)','Hillshade'],['خطوط الكنتور','Contours']],0,['Slope يعطي معدل التغير في الارتفاع بالدرجات أو النسبة المئوية، وAspect يعطي اتجاه الانحدار. وهو من أهم عوامل قابلية الانهيارات الأرضية.','Slope gives the rate of elevation change in degrees or percent, while aspect gives its direction. It is a key landslide-susceptibility factor.']],
    [['ما فترة إعادة الزيارة لقمر Landsat 8 منفردًا؟','What is the revisit time of a single Landsat 8 satellite?'],[['16 يومًا','16 days'],['5 أيام','5 days'],['يوم واحد','1 day'],['30 يومًا','30 days']],0,['يعود Landsat 8 إلى المسار نفسه كل 16 يومًا، ومع Landsat 9 تصبح 8 أيام. أما Sentinel-2A و2B معًا فكل 5 أيام عند خط الاستواء.','Landsat 8 repeats its path every 16 days, or 8 days combined with Landsat 9. Sentinel-2A and 2B together revisit every 5 days at the equator.']]
  ];
  var L=EN?1:0;
  function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

  document.addEventListener('DOMContentLoaded',function(){
    var box=document.getElementById('quiz');if(!box)return;
    var order,idx,score,answered;
    function start(){order=shuffle(Q.map(function(_,i){return i})).slice(0,10);idx=0;score=0;draw()}
    function draw(){
      var q=Q[order[idx]],opts=shuffle(q[1].map(function(o,i){return {t:o[L],ok:i===q[2]}}));answered=false;
      var h='<div class="qz-top"><span>'+T('السؤال ','Question ')+(idx+1)+' / '+order.length+'</span><span>'+T('النتيجة: ','Score: ')+score+'</span></div>';
      h+='<div class="qz-bar"><i style="width:'+(idx/order.length*100)+'%"></i></div>';
      h+='<h3 class="qz-q">'+esc(q[0][L])+'</h3><div class="qz-opts">';
      opts.forEach(function(o){h+='<button type="button" class="qz-o" data-ok="'+(o.ok?1:0)+'">'+esc(o.t)+'</button>'});
      h+='</div><div class="qz-exp" aria-live="polite"></div><div class="qz-nav"><button type="button" class="btn btn-p btn-sm qz-next" hidden>'+(idx+1<order.length?T('السؤال التالي','Next question'):T('عرض النتيجة','See result'))+'</button></div>';
      box.innerHTML=h;
    }
    function finish(){
      var p=Math.round(score/order.length*100),lvl=p>=90?T('خبير جيومكاني 🛰️','Geospatial expert 🛰️'):p>=70?T('محترف متمكن','Solid professional'):p>=40?T('أساس جيد — تابع التعلّم','Good foundation — keep going'):T('بداية الطريق','Just getting started');
      var share=T('حصلت على '+score+'/'+order.length+' في اختبار GIS والاستشعار عن بعد على GeoAI Lab: ','I scored '+score+'/'+order.length+' on the GIS & remote sensing quiz at GeoAI Lab: ')+location.href.split('#')[0]+'#quiz';
      box.innerHTML='<div class="qz-end"><div class="qz-score">'+score+'<small>/'+order.length+'</small></div><h3>'+lvl+'</h3><p>'+T('راجع المفاهيم التي أخطأت فيها في ','Review the concepts you missed in the ')+'<a href="glossary.html">'+T('مسرد المصطلحات','glossary')+'</a>'+T(' أو ابدأ ',' or start a ')+'<a href="#gis">'+T('مسار تعلّم','learning path')+'</a>.</p>'+
        '<div class="qz-nav"><button type="button" class="btn btn-p btn-sm qz-again">'+T('اختبار جديد','New quiz')+'</button><button type="button" class="btn btn-g btn-sm" data-copy="text" data-text="'+esc(share)+'" data-msg="'+T('تم نسخ النتيجة — شاركها ✓','Result copied — share it ✓')+'">'+T('انسخ نتيجتك للمشاركة','Copy your result to share')+'</button></div></div>';
    }
    box.addEventListener('click',function(e){
      var o=e.target.closest('.qz-o');
      if(o&&!answered){answered=true;var ok=o.getAttribute('data-ok')==='1';if(ok)score++;
        box.querySelectorAll('.qz-o').forEach(function(b){b.disabled=true;if(b.getAttribute('data-ok')==='1')b.classList.add('ok')});
        if(!ok)o.classList.add('no');
        box.querySelector('.qz-exp').innerHTML='<b>'+(ok?T('إجابة صحيحة ✓ ','Correct ✓ '):T('إجابة خاطئة ✗ ','Not quite ✗ '))+'</b>'+esc(Q[order[idx]][3][L]);
        box.querySelector('.qz-top span:last-child').textContent=T('النتيجة: ','Score: ')+score;
        var n=box.querySelector('.qz-next');n.hidden=false;n.focus();return}
      if(e.target.closest('.qz-next')){idx++;if(idx<order.length)draw();else finish();return}
      if(e.target.closest('.qz-again'))start();
    });
    start();
  });
})();

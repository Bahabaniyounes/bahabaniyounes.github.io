/* Interactive map of work: published study, methodology examples, and projects from work-data.js (lat/lng). */
(function(){
  'use strict';
  var root=document.getElementById('wmap');if(!root)return;
  var EN=document.documentElement.lang==='en',P=EN?'../':'';
  function T(a,e){return EN?e:a}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  var LAYERS={
    pub:{c:'#B4532E',t:T('دراسات منشورة','Published studies')},
    guide:{c:'#2E5B4F',t:T('أمثلة منهجية تعليمية','Methodology examples')},
    proj:{c:'#C98A1B',t:T('مشاريع منجزة','Delivered projects')}
  };
  var PTS=[
    {l:'pub',c:[31.955,35.99],t:T('قابلية الانهيارات الأرضية — شرق عمّان','Landslide susceptibility — East Amman'),k:T('رسالة ماجستير · 2023','Master\'s thesis · 2023'),p:T('LiDAR والاستشعار عن بعد ونماذج الذكاء الاصطناعي لإنتاج خرائط قابلية تدعم إدارة الكوارث.','LiDAR, remote sensing and AI models producing susceptibility maps for disaster management.'),a:EN?'case-east-amman.html':'case-east-amman.html'},
    {l:'guide',c:[24.86,46.64],t:T('رصد التوسع العمراني — شمال الرياض','Urban expansion — North Riyadh'),k:T('دليل منهجي · Sentinel-2','Methodology guide · Sentinel-2'),p:T('كشف التغير العمراني من سلاسل Sentinel-2 الزمنية.','Change detection from Sentinel-2 time series.'),a:P+'article-sentinel2-urban-change.html'},
    {l:'guide',c:[24.456,32.739],t:T('اختيار مواقع الطاقة الشمسية — بنبان، مصر','Solar site selection — Benban, Egypt'),k:T('دليل منهجي · GIS وAHP','Methodology guide · GIS & AHP'),p:T('مثال تطبيقي على تحليل الملاءمة متعدد المعايير.','A worked example of multi-criteria suitability analysis.'),a:P+'article-gis-renewable-energy-site-selection.html'},
    {l:'guide',c:[31.2,35.5],t:T('مراقبة المسطحات المائية — جنوب البحر الميت','Water monitoring — Southern Dead Sea'),k:T('دليل منهجي · مؤشرات المياه','Methodology guide · water indices'),p:T('تتبع حدود المياه وأحواض التبخر بالمؤشرات الطيفية.','Tracking shorelines and evaporation ponds with spectral indices.'),a:P+'article-remote-sensing-water-monitoring.html'}
  ];
  var W=(window.BB_WORK||{}).projects||[];
  function addProjects(list){list.forEach(function(p){var la=parseFloat(p.lat),ln=parseFloat(p.lng);if(la>=-90&&la<=90&&ln>=-180&&ln<=180&&!(la===0&&ln===0))PTS.push({l:'proj',c:[la,ln],t:p.title,k:[p.sector,p.year].filter(Boolean).join(' · '),p:p.result||p.problem||'',a:/^https:\/\//.test(p.link||'')?p.link:''})})}
  var side=root.querySelector('.wmap-s'),box=root.querySelector('.wmap-m'),info=root.querySelector('.wmap-i');
  function load(src,css,sri){return new Promise(function(res,rej){var el=document.createElement(css?'link':'script');el.integrity=sri;el.crossOrigin='anonymous';el.referrerPolicy='no-referrer';if(css){el.rel='stylesheet';el.href=src}else{el.src=src}el.onload=res;el.onerror=rej;document.head.appendChild(el)})}
  function boot(){
    load('https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css',true,'sha512-h9FcoyWjHcOcmEVkxOfTLnmZFWIH0iZhZT1H2TbOq55xssQGEJHEaIm+PgoUaZbRvQTNTluNOEfb1ZRy6D3BOw==')
    .then(function(){return load('https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js',false,'sha512-puJW3E/qXDqYp9IfhAI54BJEaWIfloJ7JWs7OeD5i6ruC9JZL1gERT1wjtwXFlh7CjE7ZJ+/vcRZRkIYIb6p4g==')})
    .then(function(){return (window.bbLiveList?window.bbLiveList('projects'):Promise.resolve([])).then(function(live){addProjects(W.concat(live||[]))})})
    .then(function(){
      var L=window.L,map=L.map(box,{scrollWheelZoom:false,worldCopyJump:true}).setView([28.5,38.5],5);
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:18,attribution:'Imagery © Esri, Maxar, Earthstar Geographics'}).addTo(map);
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',{maxZoom:18}).addTo(map);
      L.control.scale({metric:true,imperial:false,position:'bottomleft'}).addTo(map);
      var groups={};
      Object.keys(LAYERS).forEach(function(k){groups[k]=L.layerGroup().addTo(map)});
      PTS.forEach(function(p){
        var m=L.marker(p.c,{icon:L.divIcon({className:'',html:'<span class="wm-pin" style="background:'+LAYERS[p.l].c+'"></span>',iconSize:[18,18],iconAnchor:[9,9]}),title:p.t,keyboard:true}).addTo(groups[p.l]);
        m.on('click',function(){
          info.innerHTML='<small>'+esc(LAYERS[p.l].t)+(p.k?' · '+esc(p.k):'')+'</small><h4>'+esc(p.t)+'</h4><p style="margin:0 0 10px">'+esc(p.p)+'</p>'+(p.a?'<a class="link-arrow" href="'+esc(p.a)+'"'+(/^https:/.test(p.a)?' target="_blank" rel="noopener"':'')+'>'+T('التفاصيل ←','Details →')+'</a>':'');
          map.flyTo(p.c,Math.max(map.getZoom(),9),{duration:.8});
        });
      });
      side.querySelector('.wmap-l').innerHTML=Object.keys(LAYERS).map(function(k){var n=PTS.filter(function(p){return p.l===k}).length;return '<label><input type="checkbox" checked data-l="'+k+'"'+(n?'':' disabled')+'><i style="background:'+LAYERS[k].c+'"></i>'+esc(LAYERS[k].t)+' <span class="mono" style="color:var(--ink-faint)">('+n+')</span></label>'}).join('');
      side.addEventListener('change',function(e){var k=e.target.dataset.l;if(!k)return;if(e.target.checked)groups[k].addTo(map);else map.removeLayer(groups[k])});
      var all=PTS.map(function(p){return p.c});if(all.length>1)map.fitBounds(all,{padding:[40,40],maxZoom:7});
      root.classList.add('on');
    }).catch(function(){box.innerHTML='<div class="gm-fail">'+T('تعذّر تحميل الخريطة التفاعلية. تحقق من الاتصال بالإنترنت.','Could not load the interactive map. Check your connection.')+'</div>'});
  }
  var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){io.disconnect();boot()}},{rootMargin:'300px'});io.observe(root);
})();

/* Before/after imagery gallery — Esri World Imagery Wayback releases with a swipe divider (Leaflet + SRI) */
(function(){
  'use strict';
  var root=document.getElementById('mapx');if(!root)return;
var EN=document.documentElement.lang==='en';function T(a,e){return EN?e:a}
  var WB='https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/';
  var REL={a:{id:10,d:'2014-02-20'},b:{id:63116,d:'2026-09-24'}};
  var SITES=[
    {id:'riyadh',t:T('شمال الرياض','North Riyadh'),k:T('التوسع العمراني','Urban expansion'),c:[24.86,46.64],z:13,p:T('امتداد الأحياء وشبكة الطرق نحو الشمال. قارن الأراضي الفضاء في الإصدار الأقدم بالنسيج العمراني الحالي.','Neighbourhoods and the road network extending north. Compare the open land in the older release with today’s urban fabric.'),a:'article-sentinel2-urban-change.html'},
    {id:'benban',t:T('مجمّع بنبان للطاقة الشمسية — مصر','Benban Solar Park — Egypt'),k:T('الطاقة المتجددة','Renewable energy'),c:[24.456,32.739],z:13,p:T('صحراء مفتوحة في الإصدار الأقدم، ثم أحد أكبر مجمعات الطاقة الشمسية في العالم. مثال مباشر على اختيار المواقع.','Open desert in the older release, then one of the largest solar parks in the world. A direct example of site selection.'),a:'article-gis-renewable-energy-site-selection.html'},
    {id:'deadsea',t:T('جنوب البحر الميت','Southern Dead Sea'),k:T('الموارد المائية','Water resources'),c:[31.20,35.50],z:11,p:T('أحواض التبخر الملحية وخط الشاطئ. لاحظ تغيّر حدود المياه والأحواض بين الإصدارين.','Salt evaporation ponds and the shoreline. Note how the water and pond boundaries change between releases.'),a:'article-remote-sensing-water-monitoring.html'},
    {id:'amman',t:T('شرق عمّان','East Amman'),k:T('منطقة دراسة الماجستير','Master’s thesis study area'),c:[31.95,35.98],z:13,p:T('منطقة دراسة قابلية الانهيارات الأرضية: أودية متقطعة ومنحدرات وتوسع عمراني على الأطراف.','Landslide susceptibility study area: dissected valleys, steep slopes and urban growth on the fringes.'),a:'work.html'}
  ];
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function load(src,css,sri){return new Promise(function(res,rej){var el=document.createElement(css?'link':'script');el.integrity=sri;el.crossOrigin='anonymous';el.referrerPolicy='no-referrer';if(css){el.rel='stylesheet';el.href=src}else{el.src=src}el.onload=res;el.onerror=rej;document.head.appendChild(el)})}
  var list=root.querySelector('.mx4-list'),cap=root.querySelector('.mx4-cap'),box=root.querySelector('.mx4-map'),rng=root.querySelector('input[type=range]'),div=root.querySelector('.mx4-div');
  root.querySelector('[data-da]').textContent=REL.a.d;root.querySelector('[data-db]').textContent=REL.b.d;
  list.innerHTML=SITES.map(function(s,i){return '<button type="button" class="mx4-b'+(i?'':' on')+'" data-s="'+s.id+'"><small>'+esc(s.k)+'</small><b>'+esc(s.t)+'</b></button>'}).join('');
  load('https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css',true,'sha512-h9FcoyWjHcOcmEVkxOfTLnmZFWIH0iZhZT1H2TbOq55xssQGEJHEaIm+PgoUaZbRvQTNTluNOEfb1ZRy6D3BOw==')
  .then(function(){return load('https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js',false,'sha512-puJW3E/qXDqYp9IfhAI54BJEaWIfloJ7JWs7OeD5i6ruC9JZL1gERT1wjtwXFlh7CjE7ZJ+/vcRZRkIYIb6p4g==')})
  .then(function(){
    var L=window.L,s0=SITES[0];
    var map=L.map(box,{scrollWheelZoom:false,zoomControl:true,attributionControl:true}).setView(s0.c,s0.z);
    var opt={maxZoom:18,attribution:'Imagery © Esri World Imagery Wayback, Maxar, Earthstar Geographics'};
    L.tileLayer(WB+REL.b.id+'/{z}/{y}/{x}',opt).addTo(map);
    map.createPane('before');var pane=map.getPane('before');pane.style.zIndex=250;
    L.tileLayer(WB+REL.a.id+'/{z}/{y}/{x}',L.extend({pane:'before'},opt)).addTo(map);
    L.control.scale({metric:true,imperial:false,position:'bottomleft'}).addTo(map);
    var pct=.5;
    function clip(){var nw=map.containerPointToLayerPoint([0,0]),se=map.containerPointToLayerPoint(map.getSize());var x=nw.x+(se.x-nw.x)*pct;pane.style.clip='rect('+nw.y+'px,'+x+'px,'+se.y+'px,'+nw.x+'px)';div.style.left=(pct*100)+'%'}
    rng.addEventListener('input',function(){pct=this.value/100;clip()});
    map.on('move zoom resize',clip);clip();
    function show(id){var s=SITES.filter(function(x){return x.id===id})[0];if(!s)return;
      list.querySelectorAll('.mx4-b').forEach(function(b){b.classList.toggle('on',b.dataset.s===id)});
      map.setView(s.c,s.z,{animate:false});
      cap.innerHTML='<h3>'+esc(s.t)+'</h3><p>'+esc(s.p)+'</p><a class="link-arrow" href="'+s.a+'">'+T('المنهجية المرتبطة ←','Related methodology →')+'</a>';
      if(history.replaceState)history.replaceState(null,'','#'+id)}
    list.addEventListener('click',function(e){var b=e.target.closest('[data-s]');if(b)show(b.dataset.s)});
    var h=location.hash.slice(1);show(SITES.some(function(x){return x.id===h})?h:s0.id);
    root.classList.add('on');
  }).catch(function(){box.innerHTML='<div class="gm-fail">'+T('تعذّر تحميل الخريطة التفاعلية. تحقق من الاتصال بالإنترنت.','Could not load the interactive map. Check your connection.')+'</div>'});
})();

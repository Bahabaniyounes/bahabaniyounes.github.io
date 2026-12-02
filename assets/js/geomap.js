/* =========================================================
   خرائط تفاعلية (Leaflet) — مقارنة الخريطة الطبوغرافية بالصورة الفضائية
   الاستخدام: <div class="geomap" data-lat data-lng data-zoom data-rect="s,w,n,e" data-label></div>
   ========================================================= */
(function(){
  'use strict';
  var maps=document.querySelectorAll('.geomap');if(!maps.length)return;
var EN=document.documentElement.lang==='en';function T(a,e){return EN?e:a}
  /* Subresource Integrity: the browser refuses the file if the CDN copy is ever altered */
  function load(src,css,sri){return new Promise(function(res,rej){var el=document.createElement(css?'link':'script');el.integrity=sri;el.crossOrigin='anonymous';el.referrerPolicy='no-referrer';if(css){el.rel='stylesheet';el.href=src}else{el.src=src}el.onload=res;el.onerror=rej;document.head.appendChild(el)})}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){io.unobserve(e.target);boot(e.target)}})},{rootMargin:'200px'});
  maps.forEach(function(m){io.observe(m)});
  var ready=null;
  function lib(){if(!ready)ready=load('https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css',true,'sha512-h9FcoyWjHcOcmEVkxOfTLnmZFWIH0iZhZT1H2TbOq55xssQGEJHEaIm+PgoUaZbRvQTNTluNOEfb1ZRy6D3BOw==').then(function(){return load('https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js',false,'sha512-puJW3E/qXDqYp9IfhAI54BJEaWIfloJ7JWs7OeD5i6ruC9JZL1gERT1wjtwXFlh7CjE7ZJ+/vcRZRkIYIb6p4g==')});return ready}
  function boot(el){
    el.innerHTML='<div class="gm-wrap"><div class="gm-map"></div><div class="gm-div" aria-hidden="true"><span>'+T('صورة فضائية','Satellite')+'</span><span>'+T('طبوغرافية','Topographic')+'</span></div></div><div class="gm-ui"><label class="gm-sw"><span>'+T('صورة فضائية','Satellite image')+'</span><input type="range" min="0" max="100" value="50" aria-label="'+T('مقارنة الصورة الفضائية بالخريطة الطبوغرافية','Compare satellite image with topographic map')+'"><span>'+T('خريطة طبوغرافية','Topographic map')+'</span></label><div class="gm-note">'+T('اسحب المؤشر للمقارنة · اسحب الخريطة وكبّر للاستكشاف','Drag the slider to compare · pan and zoom to explore')+'</div></div>';
    lib().then(function(){
      var L=window.L,lat=+el.dataset.lat,lng=+el.dataset.lng,z=+(el.dataset.zoom||12);
      var map=L.map(el.querySelector('.gm-map'),{scrollWheelZoom:false,attributionControl:true}).setView([lat,lng],z);
      L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',{maxZoom:17,attribution:'© OpenStreetMap contributors, SRTM · <a href="https://opentopomap.org">OpenTopoMap</a> (CC-BY-SA)'}).addTo(map);
      map.createPane('sat');var pane=map.getPane('sat');pane.style.zIndex=250;
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{pane:'sat',maxZoom:18,attribution:'Imagery © Esri, Maxar, Earthstar Geographics'}).addTo(map);
      L.control.scale({metric:true,imperial:false,position:'bottomleft'}).addTo(map);
      if(el.dataset.rect){var r=el.dataset.rect.split(',').map(Number);L.rectangle([[r[0],r[1]],[r[2],r[3]]],{color:'#E9B48F',weight:2,dashArray:'6 6',fill:true,fillOpacity:.06}).addTo(map).bindTooltip(el.dataset.label||T('منطقة الدراسة','Study area'),{permanent:true,direction:'top',className:'gm-tip'})}
      var range=el.querySelector('input'),div=el.querySelector('.gm-div'),pct=.5;
      function clip(){var nw=map.containerPointToLayerPoint([0,0]),se=map.containerPointToLayerPoint(map.getSize());var x=nw.x+(se.x-nw.x)*pct;pane.style.clip='rect('+nw.y+'px,'+x+'px,'+se.y+'px,'+nw.x+'px)';div.style.left=(pct*100)+'%'}
      range.addEventListener('input',function(){pct=this.value/100;clip()});
      map.on('move zoom resize',clip);clip();
      el.classList.add('on');
    }).catch(function(){el.innerHTML='<div class="gm-fail">'+T('تعذّر تحميل الخريطة التفاعلية. تحقق من الاتصال بالإنترنت.','Could not load the interactive map. Check your connection.')+'</div>'});
  }
})();

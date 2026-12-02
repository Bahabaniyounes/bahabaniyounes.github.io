/* English view of the research database (en/research.html): papers, datasets, journals. Data comes from research-data.js. */
(function(){
  'use strict';
  var P=window.BB_PAPERS||[],D=window.BB_DATASETS||[],J=window.BB_JOURNALS||[];
  var $=function(s){return document.querySelector(s)};
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  var TOP={rs:'Sensors & satellites',gis:'GIS & spatial analysis',env:'Environment & climate',water:'Water & natural resources',agri:'Smart agriculture',urban:'Urban planning & smart cities',geo:'Geology & mining',hazard:'Hazards & disasters',transport:'Transport & logistics',ai:'AI & emerging tech',method:'Methodology & accuracy'};
  var TECH={opt:'Multispectral optical',hyp:'Hyperspectral',sar:'SAR / InSAR',lidar:'LiDAR',thermal:'Thermal',uav:'UAV / drones',gnss:'GNSS / RTK',grace:'GRACE gravity',ml:'Machine learning',dl:'Deep learning',xai:'Explainable AI',ai:'Foundation models / LLM',gee:'Earth Engine / cloud',gis:'GIS',mcda:'MCDA / AHP',stats:'Spatial statistics',bigdata:'Big data',web:'Web GIS'};
  var TYPE={s:'Study',r:'Review',f:'Foundational'};
  var DS={'Sentinel-2 MSI':'Multispectral optical imagery: the basis of most land-cover, urban-change, vegetation and water-index studies.','Landsat 8 / 9 (OLI/TIRS)':'The longest continuous Earth-observation archive (since 1972); ideal for long-term change and land-surface temperature.','Sentinel-1 SAR':'C-band synthetic aperture radar that sees through cloud and at night; first choice for flood mapping and surface deformation (InSAR).','HLS (Harmonized Landsat Sentinel-2)':'Landsat and Sentinel-2 harmonised radiometrically and geometrically for dense time series; used to train the Prithvi model.','ESA WorldCover':'Global 11-class land-cover map; a strong reference for validation or a ready input layer.','Dynamic World':'Near-real-time 9-class land cover with per-pixel probabilities, available directly in Google Earth Engine.','Copernicus DEM GLO-30':'High-quality global digital surface model; a modern alternative to SRTM for slope, curvature and hydrology.','SRTM':'The classic elevation model from the 2000 Shuttle mission; still a common academic reference.','JRC Global Surface Water':'Monthly water occurrence and change since 1984 from the Landsat archive; the basis for dam, lake and desertification studies.','Global Solar Atlas':'Global horizontal (GHI) and direct normal (DNI) irradiation and expected PV output; the core layer for solar site selection.','Global Wind Atlas':'Wind speed and power density at 10–200 m heights for wind-farm siting.','CHIRPS':'Daily rainfall blending satellites and gauges since 1981; a key trigger factor in landslide and flood models.','ERA5 Reanalysis':'Hourly global climate reanalysis of dozens of variables (temperature, wind, soil moisture…) since 1940.','NASA Global Landslide Catalog':'Global record of rainfall-triggered landslides; useful for training samples when local inventories are missing.','OpenStreetMap':'Community-mapped roads, buildings, land use and points of interest; essential for proximity criteria in multi-criteria analysis.','WorldPop':'High-resolution population grids for exposure in risk maps and market analysis.','Sen1Floods11':'Labelled benchmark of Sentinel-1/2 floods for training and testing deep segmentation models.','EuroSAT':'27,000 labelled Sentinel-2 patches in ten classes; excellent for teaching deep-learning image classification.'};
  var VAL={'مجاني':'Free','مجاني (ODbL)':'Free (ODbL)','مفتوح':'Open','هجين':'Hybrid','وصول مفتوح':'Open access','ارتفاعات':'Elevation','بصري':'Optical','بصري + حراري':'Optical + thermal','بصري موحّد':'Harmonised optical','بيانات تدريب':'Training data','جرد أحداث':'Event inventory','راداري':'Radar','سكاني':'Population','متجهي':'Vector','مناخي':'Climate','منتج مشتق':'Derived product','11 حدث فيضان':'11 flood events','5 أيام':'5 days','6–12 يومًا':'6–12 days','8 أيام (قمران)':'8 days (two satellites)','2–3 أيام':'2–3 days','ثابت':'Static','ثابت (2000)':'Static (2000)','ساعي':'Hourly','سنوي':'Annual','شهري':'Monthly','لحظي':'Real time','متوسط طويل المدى':'Long-term average','محدّث دوريًا':'Updated periodically','مع كل مشهد Sentinel-2':'With every Sentinel-2 scene','يومي':'Daily','الاستشعار عن بعد — منبر عربي رائد':'Remote sensing — a leading Arab venue','الاستشعار عن بعد البيئي — منهجيات وتطبيقات':'Environmental remote sensing — methods and applications','الانهيارات الأرضية — رصد ونمذجة وإدارة':'Landslides — monitoring, modelling and management','الجيوماتكس للمخاطر الطبيعية':'Geomatics for natural hazards','المخاطر الطبيعية متعددة التخصصات':'Multidisciplinary natural hazards','المساحة التصويرية والرؤية الحاسوبية والتعلم العميق':'Photogrammetry, computer vision and deep learning','المستشعرات والمعالجة والنماذج التأسيسية':'Sensors, processing and foundation models','المعلوماتية البيئية وتعلم الآلة':'Ecological informatics and machine learning','تطبيقات رصد الأرض':'Earth-observation applications','رصد الأرض وGIS التطبيقي':'Earth observation and applied GIS','علم المعلومات الجغرافية والتحليل المكاني':'GIScience and spatial analysis','علوم الأرض في المنطقة العربية':'Earth sciences in the Arab region','نطاق واسع — نشر سريع':'Broad scope — fast publication'};
  function v(x){return VAL[x]||x}

  var st={topic:'',type:'',year:'',q:'',sort:'new'};
  var counts={};P.forEach(function(p){counts[p.topic]=(counts[p.topic]||0)+1});
  $('#n-papers').textContent=P.length;$('#n-recent').textContent=P.filter(function(p){return p.y>=2023}).length;$('#n-ds').textContent=D.length;$('#n-j').textContent=J.length;
  var tc=$('#topics');
  tc.innerHTML='<button class="fchip on" data-t="">All<span class="n">'+P.length+'</span></button>'+Object.keys(TOP).filter(function(k){return counts[k]}).map(function(k){return '<button class="fchip" data-t="'+k+'">'+TOP[k]+'<span class="n">'+counts[k]+'</span></button>'}).join('');
  tc.addEventListener('click',function(e){var b=e.target.closest('.fchip');if(!b)return;tc.querySelectorAll('.fchip').forEach(function(x){x.classList.toggle('on',x===b)});st.topic=b.dataset.t;render()});
  $('#q').addEventListener('input',function(){st.q=this.value.trim().toLowerCase();render()});
  $('#ftype').addEventListener('change',function(){st.type=this.value;render()});
  $('#fyear').addEventListener('change',function(){st.year=this.value;render()});
  $('#fsort').addEventListener('change',function(){st.sort=this.value;render()});
  function cite(p){return p.a+' ('+p.y+'). '+p.t+'. '+p.j+'. '+p.url}
  function render(){
    var list=P.filter(function(p){
      if(st.topic&&p.topic!==st.topic)return false;if(st.type&&p.type!==st.type)return false;
      if(st.year){if(st.year==='old'){if(p.y>=2023)return false}else if(String(p.y)!==st.year)return false}
      if(st.q){return (p.t+' '+p.a+' '+p.j+' '+(p.kr||'')+' '+(TOP[p.topic]||'')+' '+(p.tg||[]).map(function(k){return TECH[k]||k}).join(' ')).toLowerCase().indexOf(st.q)>-1}
      return true});
    list.sort(function(a,b){if(st.sort==='cite')return(b.c||0)-(a.c||0)||b.y-a.y;if(st.sort==='old')return a.y-b.y;return b.y-a.y||(b.c||0)-(a.c||0)});
    $('#result-line').textContent='Showing '+list.length+' of '+P.length+' references';
    $('#empty').classList.toggle('show',!list.length);
    $('#papers').innerHTML=list.map(function(p){
      var cls=p.type==='f'?'f':p.type==='r'?'r':'';
      return '<article class="paper"><div class="paper-yr"><b>'+p.y+'</b><span class="'+cls+'">'+TYPE[p.type]+'</span></div><div>'+
        '<h3><a href="'+esc(p.url)+'" target="_blank" rel="noopener">'+esc(p.t)+'</a></h3>'+
        '<div class="au">'+esc(p.a)+' · <i>'+esc(p.j)+'</i>'+(p.c!=null?' · '+p.c+' citations':'')+'</div>'+
        (p.kr&&!/[؀-ۿ]/.test(p.kr)?'<div class="kr">Key result: <b>'+esc(p.kr)+'</b></div>':'')+
        '<div class="paper-f"><div class="chips"><span class="chip t">'+esc(TOP[p.topic]||'')+'</span>'+(p.tg||[]).map(function(k){return '<span class="chip">'+esc(TECH[k]||k)+'</span>'}).join('')+'</div><div class="paper-a">'+
        '<button class="mini" data-copy="text" data-text="'+esc(cite(p))+'" data-msg="Reference copied ✓">Copy reference</button>'+
        '<a class="mini" href="'+esc(p.url)+'" target="_blank" rel="noopener">Source</a></div></div></div></article>'}).join('');
  }
  render();
  $('#datasets').innerHTML=D.map(function(d){return '<article class="ds"><div class="ds-h"><div><h4>'+esc(d.n)+'</h4><div class="org">'+esc(d.o)+'</div></div><span class="chip g">'+esc(v(d.cost))+'</span></div><p>'+esc(DS[d.n]||'')+'</p><div class="spec"><div><small>Spatial resolution</small><b>'+esc(d.res)+'</b></div><div><small>Revisit</small><b style="font-family:var(--ff);font-size:12.5px">'+esc(v(d.rev))+'</b></div></div><a class="link-arrow" href="'+esc(d.url)+'" target="_blank" rel="noopener">Access the data →</a></article>'}).join('');
  $('#journals').innerHTML=J.map(function(j){return '<tr><td><b>'+esc(j.n)+'</b></td><td>'+esc(j.p)+'</td><td>'+esc(v(j.f))+'</td><td><span class="chip '+(j.oa==='وصول مفتوح'?'t':'')+'">'+esc(v(j.oa))+'</span></td><td><a class="mini" href="'+esc(j.url)+'" target="_blank" rel="noopener">Website</a></td></tr>'}).join('');
  function show(t){document.querySelectorAll('.tab').forEach(function(x){var on=x.dataset.tab===t;x.classList.toggle('on',on);x.setAttribute('aria-selected',on)});document.querySelectorAll('.panel').forEach(function(p){p.classList.toggle('on',p.id==='p-'+t)})}
  document.querySelectorAll('.tab').forEach(function(b){b.addEventListener('click',function(){show(b.dataset.tab);if(history.replaceState)history.replaceState(null,'','#'+b.dataset.tab)})});
  function fromHash(){var h=location.hash.slice(1);if(['papers','datasets','journals'].indexOf(h)>-1)show(h)}
  fromHash();window.addEventListener('hashchange',fromHash);
})();

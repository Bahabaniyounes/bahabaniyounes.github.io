/* GeoAI Lab · encyclo.js — library (books, open books, learning sites), software directory, university courses */
(function(){
  'use strict';
  var EN=document.documentElement.lang==='en',L=EN?1:0;function T(a,e){return EN?e:a}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function norm(s){return String(s).toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي')}
  var TOP={gis:['نظم المعلومات الجغرافية','GIS'],rs:['الاستشعار عن بعد','Remote sensing'],carto:['الخرائط والمساقط','Cartography & projections'],analysis:['التحليل والإحصاء المكاني','Spatial analysis & statistics'],
    survey:['المساحة والفوتوغرامتري والليدار','Surveying, photogrammetry & LiDAR'],prog:['البرمجة وقواعد البيانات','Programming & databases'],ai:['الذكاء الاصطناعي','AI & machine learning'],mcda:['دعم القرار','Decision support'],web:['GIS الويب','Web GIS']};

  /* ---------- reference books (citations only; not hosted) ---------- */
  var B={
    b1:{t:'Geographic Information Science and Systems',a:'Longley, Goodchild, Maguire & Rhind',p:'Wiley',y:'4th ed., 2015',k:'gis',d:['المرجع الأشهر لعلم المعلومات الجغرافية: المفاهيم والبيانات والتحليل والإدارة، ويُدرَّس في جامعات كثيرة.','The best-known text on GI science: concepts, data, analysis and management, used in many universities.']},
    b2:{t:'Remote Sensing and Image Interpretation',a:'Lillesand, Kiefer & Chipman',p:'Wiley',y:'7th ed., 2015',k:'rs',d:['مرجع كلاسيكي شامل في الاستشعار عن بعد: الفيزياء والمستشعرات والتفسير البصري والرقمي.','A comprehensive classic on remote sensing: physics, sensors, and visual and digital interpretation.']},
    b3:{t:'Introductory Digital Image Processing: A Remote Sensing Perspective',a:'John R. Jensen',p:'Pearson',y:'4th ed., 2015',k:'rs',d:['المرجع الأساسي لمعالجة الصور الرقمية: التصحيح الإشعاعي والهندسي والتحسين والتصنيف وكشف التغير.','The core text on digital image processing: radiometric and geometric correction, enhancement, classification and change detection.']},
    b4:{t:'Remote Sensing of the Environment: An Earth Resource Perspective',a:'John R. Jensen',p:'Pearson Prentice Hall',y:'2nd ed., 2007',k:'rs',d:['تطبيقات الاستشعار عن بعد في النبات والمياه والتربة والعمران والجيولوجيا.','Remote-sensing applications for vegetation, water, soils, urban areas and geology.']},
    b5:{t:'Introduction to Remote Sensing',a:'James B. Campbell & Randolph H. Wynne',p:'Guilford Press',y:'5th ed., 2011',k:'rs',d:['مدخل واضح ومتوازن مناسب لمقررات البكالوريوس.','A clear, balanced introduction suited to undergraduate courses.']},
    b6:{t:'Principles of Geographical Information Systems',a:'Burrough, McDonnell & Lloyd',p:'Oxford University Press',y:'3rd ed., 2015',k:'analysis',d:['أسس نماذج البيانات والتحليل المكاني والاستيفاء وعدم اليقين في GIS.','Foundations of data models, spatial analysis, interpolation and uncertainty in GIS.']},
    b7:{t:'Introduction to Geographic Information Systems',a:'Kang-tsung Chang',p:'McGraw-Hill',y:T('طبعات متعددة','Multiple editions'),k:'gis',d:['كتاب تدريسي منتشر يغطي GIS من الأساسيات إلى التحليل، مع تمارين تطبيقية.','A widely used textbook covering GIS from basics to analysis, with applied exercises.']},
    b8:{t:'GIS Fundamentals: A First Text on Geographic Information Systems',a:'Paul Bolstad',p:'Eider Press / XanEdu',y:T('طبعات متعددة','Multiple editions'),k:'gis',d:['مدخل عملي للمبتدئين: البيانات والإسقاطات وGNSS والتحليل.','A practical first text: data, projections, GNSS and analysis.']},
    b9:{t:'Remote Sensing Digital Image Analysis',a:'John A. Richards',p:'Springer',y:T('طبعات متعددة','Multiple editions'),k:'rs',d:['معالجة الصور وتصنيفها بعمق رياضي، من الطرق الإحصائية إلى تعلم الآلة.','Image analysis and classification with mathematical depth, from statistical methods to machine learning.']},
    b10:{t:'Assessing the Accuracy of Remotely Sensed Data: Principles and Practices',a:'Russell G. Congalton & Kass Green',p:'CRC Press',y:'3rd ed., 2019',k:'rs',d:['المرجع المتخصص في تصميم العينات ومصفوفة الالتباس وتقييم دقة الخرائط.','The specialist reference on sampling design, confusion matrices and map accuracy assessment.']},
    b11:{t:'Multicriteria Decision Analysis in Geographic Information Science',a:'Jacek Malczewski & Claus Rinner',p:'Springer',y:'2015',k:'mcda',d:['أساس منهجي للتحليل متعدد المعايير في GIS، ومنه AHP والتجميع الموزون.','A methodological foundation for GIS multicriteria analysis, including AHP and weighted aggregation.']},
    b12:{t:'Map Projections: A Working Manual',a:'John P. Snyder',p:'USGS Professional Paper 1395',y:'1987',k:'carto',d:['المرجع الرسمي لمعادلات المساقط، ومنها مركاتور المستعرض (UTM). متاح مجانًا من USGS.','The authoritative manual of projection formulas, including Transverse Mercator (UTM). Free from USGS.'],free:'https://pubs.usgs.gov/publication/pp1395'},
    b13:{t:'Introduction to Microwave Remote Sensing',a:'Iain H. Woodhouse',p:'CRC Press',y:'2006',k:'rs',d:['مدخل مفهوم للرادار والموجات الميكروية وSAR.','An accessible introduction to radar, microwaves and SAR.']},
    b14:{t:'The Esri Guide to GIS Analysis',a:'Andy Mitchell',p:'Esri Press',y:T('عدة مجلدات','Several volumes'),k:'analysis',d:['شرح عملي لأسئلة التحليل المكاني الشائعة: الأنماط والقرب والتغير.','A practical guide to common spatial-analysis questions: patterns, proximity and change.']},
    b15:{t:'Deep Learning',a:'Goodfellow, Bengio & Courville',p:'MIT Press',y:'2016',k:'ai',d:['المرجع النظري الأساسي للتعلم العميق، متاح مجانًا على موقع الكتاب.','The core theoretical reference on deep learning, free on the book’s website.'],free:'https://www.deeplearningbook.org/'},
    b16:{t:'Elements of Photogrammetry with Applications in GIS',a:'Wolf, Dewitt & Wilkinson',p:'McGraw-Hill',y:'4th ed., 2014',k:'survey',d:['أسس الفوتوغرامتري: الصور الجوية والتوجيه والمجسمات والتقويم.','Photogrammetry fundamentals: aerial photos, orientation, stereo and orthorectification.']},
    b17:{t:'GNSS — Global Navigation Satellite Systems: GPS, GLONASS, Galileo, and more',a:'Hofmann-Wellenhof, Lichtenegger & Wasle',p:'Springer',y:'2008',k:'survey',d:['مرجع شامل لأنظمة الملاحة بالأقمار الصناعية وطرق القياس والدقة.','A comprehensive reference on satellite navigation systems, observation methods and accuracy.']},
    b18:{t:'Thematic Cartography and Geovisualization',a:'Slocum, McMaster, Kessler & Howard',p:'Pearson Prentice Hall',y:'3rd ed., 2009',k:'carto',d:['تصميم الخرائط الموضوعية والتصنيف اللوني والتمثيل البصري للبيانات.','Thematic map design, classification, colour and data visualisation.']},
    b19:{t:'Spatial Databases: A Tour',a:'Shashi Shekhar & Sanjay Chawla',p:'Prentice Hall',y:'2003',k:'prog',d:['نماذج قواعد البيانات المكانية والفهرسة والاستعلامات.','Spatial database models, indexing and queries.']},
    b20:{t:'PostGIS in Action',a:'Regina O. Obe & Leo S. Hsu',p:'Manning',y:T('طبعات متعددة','Multiple editions'),k:'prog',d:['دليل تطبيقي لإدارة البيانات المكانية وتحليلها بـ PostgreSQL/PostGIS.','A hands-on guide to managing and analysing spatial data with PostgreSQL/PostGIS.']},
    b21:{t:'Learning Geospatial Analysis with Python',a:'Joel Lawhead',p:'Packt',y:T('طبعات متعددة','Multiple editions'),k:'prog',d:['مدخل عملي للتحليل الجيومكاني ببايثون: المتجهات والرسترات والخرائط.','A practical introduction to geospatial analysis in Python: vectors, rasters and maps.']},
    b22:{t:'Terrain Analysis: Principles and Applications',a:'John P. Wilson & John C. Gallant (eds.)',p:'Wiley',y:'2000',k:'analysis',d:['تحليل التضاريس ومشتقات DEM والتطبيقات الهيدرولوجية.','Terrain analysis, DEM derivatives and hydrological applications.']},
    b23:{t:'Geographic Information Analysis',a:'David O’Sullivan & David J. Unwin',p:'Wiley',y:'2nd ed., 2010',k:'analysis',d:['الإحصاء المكاني والأنماط النقطية والارتباط الذاتي والاستيفاء.','Spatial statistics, point patterns, autocorrelation and interpolation.']},
    b24:{t:'Geographically Weighted Regression',a:'Fotheringham, Brunsdon & Charlton',p:'Wiley',y:'2002',k:'analysis',d:['المرجع الأصلي للانحدار الموزون جغرافيًا (GWR).','The original reference on geographically weighted regression (GWR).']},
    b25:{t:'Topographic Laser Ranging and Scanning: Principles and Processing',a:'Jie Shan & Charles K. Toth (eds.)',p:'CRC Press',y:T('طبعات متعددة','Multiple editions'),k:'survey',d:['مبادئ الليدار ومعالجة سحب النقاط واستخراج نماذج التضاريس.','LiDAR principles, point-cloud processing and terrain extraction.']}
  };
  /* ---------- free & open books (legal, official links) ---------- */
  var O={
    o1:{t:'GIS&T Body of Knowledge (UCGIS)',u:'https://gistbok-topics.ucgis.org/',k:'gis',d:['موسوعة أكاديمية محكّمة لموضوعات علم وتقنية المعلومات الجغرافية، من الجمعية الجامعية لعلوم المعلومات الجغرافية.','A peer-reviewed academic encyclopedia of GIScience and technology topics from UCGIS.']},
    o2:{t:'The Nature of Geographic Information (Penn State)',u:'https://www.e-education.psu.edu/natureofgeoinfo/',k:'gis',d:['كتاب مفتوح من جامعة ولاية بنسلفانيا عن طبيعة البيانات الجغرافية والمقاييس والإسقاطات والصور.','An open Penn State text on the nature of geographic data, scale, projections and imagery.']},
    o3:{t:'Essentials of Geographic Information Systems',u:'https://saylordotorg.github.io/text_essentials-of-geographic-information-systems/',k:'gis',d:['كتاب مدخلي مفتوح الترخيص يغطي أساسيات GIS والتحليل والخرائط.','An openly licensed introductory text on GIS basics, analysis and maps.']},
    o4:{t:'Cloud-Based Remote Sensing with Google Earth Engine (EEFA)',u:'https://www.eefabook.org/',k:'rs',d:['كتاب مفتوح الوصول شارك فيه عشرات الباحثين، يشرح Earth Engine من الأساسيات إلى التطبيقات المتقدمة مع أكواد.','An open-access book by dozens of researchers teaching Earth Engine from basics to advanced applications, with code.']},
    o5:{t:'Geocomputation with R',u:'https://r.geocompx.org/',k:'prog',d:['كتاب مفتوح لتحليل البيانات الجغرافية بلغة R (sf وterra).','An open book on geographic data analysis in R (sf, terra).']},
    o6:{t:'Geocomputation with Python',u:'https://py.geocompx.org/',k:'prog',d:['كتاب مفتوح لتحليل البيانات الجغرافية ببايثون (GeoPandas وRasterio).','An open book on geographic data analysis in Python (GeoPandas, Rasterio).']},
    o7:{t:'Geographic Data Science with Python',u:'https://geographicdata.science/book/',k:'analysis',d:['علم البيانات الجغرافية والإحصاء المكاني ببايثون، كتاب مفتوح.','Geographic data science and spatial statistics in Python, an open book.']},
    o8:{t:'Spatial Data Science: With Applications in R',u:'https://r-spatial.org/book/',k:'analysis',d:['كتاب مفتوح لمؤلفي حزم sf وstars عن علم البيانات المكانية والإحصاء الجغرافي.','An open book by the authors of sf and stars on spatial data science and geostatistics.']},
    o9:{t:'Intro to GIS and Spatial Analysis',u:'https://mgimond.github.io/Spatial/',k:'analysis',d:['ملاحظات جامعية مفتوحة واضحة في GIS والتحليل المكاني والإحصاء.','Clear open university notes on GIS, spatial analysis and statistics.']},
    o10:{t:'Map Projections: A Working Manual (PDF)',u:'https://pubs.usgs.gov/pp/1395/report.pdf',k:'carto',d:['النسخة الكاملة المجانية من دليل Snyder للمساقط من موقع USGS.','The complete free copy of Snyder’s projections manual from USGS.']},
    o11:{t:'Fundamentals of Remote Sensing (Natural Resources Canada)',u:'https://natural-resources.canada.ca/maps-tools-and-publications/satellite-imagery-elevation-data-and-air-photos/tutorial-fundamentals-remote-sensing/9309',k:'rs',d:['درس تعليمي رسمي من الحكومة الكندية في أساسيات الاستشعار عن بعد والرادار.','An official Canadian government tutorial on remote-sensing and radar fundamentals.']},
    o12:{t:'QGIS Training Manual',u:'https://docs.qgis.org/latest/en/docs/training_manual/',k:'gis',d:['دليل التدريب الرسمي لبرنامج QGIS مع تمارين وبيانات.','The official QGIS training manual with exercises and data.']},
    o13:{t:'A Gentle Introduction to GIS',u:'https://docs.qgis.org/latest/en/docs/gentle_gis_introduction/',k:'gis',d:['مدخل مبسّط جدًا لمفاهيم GIS من وثائق QGIS، مناسب للمبتدئين تمامًا.','A very gentle introduction to GIS concepts from the QGIS docs, ideal for complete beginners.']},
    o14:{t:'Deep Learning (online edition)',u:'https://www.deeplearningbook.org/',k:'ai',d:['النسخة الإلكترونية المجانية من كتاب التعلم العميق.','The free online edition of the Deep Learning book.']}
  };
  /* ---------- learning websites ---------- */
  var S=[
    {n:'Esri Training',u:'https://www.esri.com/training/',k:'gis',d:['دورات ArcGIS الرسمية، كثير منها مجاني مع حساب Esri.','Official ArcGIS courses, many free with an Esri account.']},
    {n:'Esri MOOCs',u:'https://www.esri.com/training/mooc/',k:'gis',d:['دورات مفتوحة مجانية دورية من Esri في GIS والتحليل والصور.','Free periodic open courses from Esri on GIS, analysis and imagery.']},
    {n:'Learn ArcGIS',u:'https://learn.arcgis.com/',k:'gis',d:['دروس تطبيقية خطوة بخطوة بمشاريع حقيقية.','Step-by-step hands-on lessons with real projects.']},
    {n:'ArcGIS Pro documentation',u:'https://pro.arcgis.com/en/pro-app/latest/help/main/welcome-to-the-arcgis-pro-app-help.htm',k:'gis',d:['الوثائق الرسمية لكل أدوات ArcGIS Pro.','Official documentation for every ArcGIS Pro tool.']},
    {n:'NASA ARSET',u:'https://www.earthdata.nasa.gov/data/projects/arset',k:'rs',d:['تدريب ناسا التطبيقي المجاني على بيانات رصد الأرض للمياه والكوارث والزراعة والمناخ.','NASA’s free applied training on Earth-observation data for water, disasters, agriculture and climate.']},
    {n:'EO College',u:'https://eo-college.org/',k:'rs',d:['منصة تعليمية مفتوحة لرصد الأرض، ومنها دورات الرادار.','An open Earth-observation learning platform, including radar courses.']},
    {n:'Google Earth Engine Tutorials',u:'https://developers.google.com/earth-engine/tutorials',k:'rs',d:['الدروس الرسمية لـ Earth Engine بلغتي JavaScript وPython.','Official Earth Engine tutorials in JavaScript and Python.']},
    {n:'Spatial Thoughts',u:'https://courses.spatialthoughts.com/',k:'rs',d:['مواد دورات مجانية ممتازة في QGIS وEarth Engine وبايثون الجيومكانية.','Excellent free course materials on QGIS, Earth Engine and geospatial Python.']},
    {n:'Earth Lab — Earth Data Science',u:'https://www.earthdatascience.org/',k:'prog',d:['دروس مفتوحة في علم بيانات الأرض ببايثون من جامعة كولورادو.','Open earth-data-science lessons in Python from the University of Colorado.']},
    {n:'Penn State GEOG 160: Mapping our Changing World',u:'https://courses.ems.psu.edu/geog160/',k:'carto',d:['مقرر جامعي مفتوح في الخرائط والبيانات الجغرافية.','An open university course on maps and geographic data.']},
    {n:'Penn State GEOG 489: Advanced Python for GIS',u:'https://www.e-education.psu.edu/geog489/',k:'prog',d:['مقرر جامعي مفتوح في برمجة GIS المتقدمة ببايثون وArcPy.','An open university course on advanced GIS programming with Python and ArcPy.']},
    {n:'Penn State GEOG 585: Open Web Mapping',u:'https://courses.ems.psu.edu/geog585/',k:'web',d:['مقرر جامعي مفتوح في خرائط الويب بالأدوات مفتوحة المصدر.','An open university course on web mapping with open-source tools.']},
    {n:'Coursera — GIS Specialization (UC Davis)',u:'https://www.coursera.org/specializations/gis',k:'gis',d:['سلسلة دورات جامعية من جامعة كاليفورنيا ديفيس، مدفوعة الشهادة ويمكن حضورها مجانًا.','A university course series from UC Davis; the certificate is paid, auditing is free.']},
    {n:'GIS Stack Exchange',u:'https://gis.stackexchange.com/',k:'gis',d:['أكبر مجتمع أسئلة وأجوبة لمشكلات GIS التقنية.','The largest Q&A community for technical GIS problems.']},
    {n:'Copernicus SentiWiki — Sentinel-2',u:'https://sentiwiki.copernicus.eu/web/s2-mission',k:'rs',d:['المرجع الرسمي لمواصفات Sentinel-2 ونطاقاته ومنتجاته.','The official reference for Sentinel-2 specifications, bands and products.']},
    {n:'USGS Landsat Collection 2',u:'https://www.usgs.gov/landsat-missions/landsat-collection-2',k:'rs',d:['وثائق منتجات Landsat الرسمية والمستويات والمعايرة.','Official documentation of Landsat products, levels and calibration.']},
    {n:'OSGeo',u:'https://www.osgeo.org/',k:'gis',d:['مؤسسة البرمجيات الجيومكانية مفتوحة المصدر ومشاريعها.','The Open Source Geospatial Foundation and its projects.']},
    {n:'ISPRS',u:'https://www.isprs.org/',k:'survey',d:['الجمعية الدولية للمساحة التصويرية والاستشعار عن بعد: مؤتمرات ومنشورات مفتوحة.','The International Society for Photogrammetry and Remote Sensing: conferences and open publications.']},
    {n:'ArcGIS API for Python',u:'https://developers.arcgis.com/python/latest/',k:'prog',d:['وثائق وأمثلة مكتبة ArcGIS للبايثون.','Docs and samples for the ArcGIS Python library.']},
    {n:'EUMETSAT',u:'https://www.eumetsat.int/',k:'rs',d:['المنظمة الأوروبية للأقمار الصناعية الجوية: بيانات وتدريب في الأرصاد من الفضاء.','The European meteorological satellite organisation: data and training in satellite meteorology.']}
  ];
  /* ---------- software ---------- */
  var SWC={desk:['برامج GIS مكتبية','Desktop GIS'],rs:['معالجة الصور','Image processing'],lidar:['ليدار وفوتوغرامتري ومسيّرات','LiDAR, photogrammetry & drones'],py:['مكتبات بايثون وR','Python & R libraries'],srv:['قواعد بيانات وخوادم','Databases & servers'],web:['خرائط الويب','Web mapping'],cloud:['منصات سحابية','Cloud platforms']};
  var LIC={open:['مفتوح المصدر','Open source'],free:['مجاني','Free'],com:['تجاري','Commercial'],mix:['مجاني/تجاري','Free & paid']};
  var W=[
    {n:'ArcGIS Pro',c:'desk',l:'com',u:'https://www.esri.com/en-us/arcgis/products/arcgis-pro/overview',d:['برنامج Esri الرئيسي لـ GIS: تحليل ثنائي وثلاثي الأبعاد وصور وخرائط وأتمتة بـ ArcPy.','Esri’s flagship GIS: 2D/3D analysis, imagery, mapping and ArcPy automation.']},
    {n:'QGIS',c:'desk',l:'open',u:'https://www.qgis.org/',d:['أشهر برنامج GIS مفتوح المصدر، مع آلاف الإضافات ودعم GRASS وSAGA.','The best-known open-source GIS, with thousands of plugins and GRASS/SAGA support.']},
    {n:'GRASS GIS',c:'desk',l:'open',u:'https://grass.osgeo.org/',d:['نظام تحليل رستري ومتجهي قوي، ممتاز للهيدرولوجيا والتضاريس.','A powerful raster/vector analysis system, excellent for hydrology and terrain.']},
    {n:'SAGA GIS',c:'desk',l:'open',u:'https://saga-gis.sourceforge.io/',d:['أدوات تحليل تضاريس ومناخ وتربة غنية، تعمل أيضًا من داخل QGIS.','Rich terrain, climate and soil analysis tools, also usable inside QGIS.']},
    {n:'WhiteboxTools',c:'desk',l:'mix',u:'https://www.whiteboxgeo.com/',d:['مئات الأدوات للتحليل الهيدرولوجي والتضاريس والليدار، تعمل من Python وQGIS.','Hundreds of tools for hydrology, terrain and LiDAR, usable from Python and QGIS.']},
    {n:'Google Earth Pro',c:'desk',l:'free',u:'https://www.google.com/earth/about/versions/',d:['عرض الصور التاريخية ورسم نقاط ومضلعات وتصديرها بصيغة KML.','View historical imagery, draw points and polygons, export KML.']},
    {n:'ENVI',c:'rs',l:'com',u:'https://www.nv5geospatialsoftware.com/Products/ENVI',d:['برنامج تجاري متخصص في تحليل الصور الطيفية والفائقة الطيفية والرادار.','Commercial software specialised in multispectral, hyperspectral and radar image analysis.']},
    {n:'ERDAS IMAGINE',c:'rs',l:'com',u:'https://hexagon.com/products/erdas-imagine',d:['برنامج تجاري عريق لمعالجة الصور والتصنيف والفوتوغرامتري.','Long-established commercial software for image processing, classification and photogrammetry.']},
    {n:'ESA SNAP',c:'rs',l:'open',u:'https://step.esa.int/main/download/snap-download/',d:['برنامج وكالة الفضاء الأوروبية لمعالجة صور Sentinel، والأفضل لمعالجة رادار Sentinel-1.','ESA’s toolbox for Sentinel data, the reference for Sentinel-1 radar processing.']},
    {n:'Orfeo ToolBox',c:'rs',l:'open',u:'https://www.orfeo-toolbox.org/',d:['مكتبة مفتوحة لمعالجة الصور عالية الدقة والتجزئة والتصنيف.','An open library for high-resolution image processing, segmentation and classification.']},
    {n:'Google Earth Engine',c:'cloud',l:'mix',u:'https://earthengine.google.com/',d:['تحليل بيتابايتات من صور الأقمار الصناعية سحابيًا. مجاني للبحث والتعليم وغير الربحي.','Cloud analysis of petabytes of satellite imagery; free for research, education and non-profits.']},
    {n:'Microsoft Planetary Computer',c:'cloud',l:'free',u:'https://planetarycomputer.microsoft.com/',d:['فهرس STAC لبيانات رصد الأرض قابل للاستخدام من بايثون.','A STAC catalogue of Earth-observation data usable from Python.']},
    {n:'LAStools',c:'lidar',l:'mix',u:'https://rapidlasso.de/lastools/',d:['أدوات سريعة لمعالجة سحب نقاط الليدار وتصنيفها واستخراج DTM.','Fast tools for LiDAR point-cloud processing, classification and DTM extraction.']},
    {n:'CloudCompare',c:'lidar',l:'open',u:'https://www.cloudcompare.org/',d:['عرض سحب النقاط ومقارنتها وقياسها وتنظيفها.','View, compare, measure and clean point clouds.']},
    {n:'Agisoft Metashape',c:'lidar',l:'com',u:'https://www.agisoft.com/',d:['إنتاج صور متعامدة ونماذج ثلاثية الأبعاد من صور المسيّرات.','Produce orthomosaics and 3D models from drone imagery.']},
    {n:'Pix4D',c:'lidar',l:'com',u:'https://www.pix4d.com/',d:['حلول فوتوغرامتري للمسيّرات والمساحة والإنشاءات.','Photogrammetry solutions for drones, surveying and construction.']},
    {n:'OpenDroneMap',c:'lidar',l:'open',u:'https://www.opendronemap.org/',d:['بديل مفتوح المصدر لمعالجة صور المسيّرات، مع واجهة WebODM.','An open-source alternative for drone image processing, with the WebODM interface.']},
    {n:'GDAL',c:'py',l:'open',u:'https://gdal.org/',d:['المكتبة الأساسية لقراءة وتحويل مئات الصيغ الرسترية والمتجهية، وتعتمد عليها معظم البرامج.','The core library for reading and converting hundreds of raster and vector formats; most software relies on it.']},
    {n:'GeoPandas',c:'py',l:'open',u:'https://geopandas.org/',d:['تحليل البيانات المتجهية ببايثون بأسلوب الجداول.','Vector data analysis in Python with a table-like interface.']},
    {n:'Rasterio',c:'py',l:'open',u:'https://rasterio.readthedocs.io/',d:['قراءة الرسترات وكتابتها ومعالجتها ببايثون.','Read, write and process rasters in Python.']},
    {n:'Shapely',c:'py',l:'open',u:'https://shapely.readthedocs.io/',d:['العمليات الهندسية: التقاطع والحرم والاتحاد.','Geometric operations: intersection, buffer, union.']},
    {n:'Xarray',c:'py',l:'open',u:'https://docs.xarray.dev/',d:['المصفوفات متعددة الأبعاد للسلاسل الزمنية والبيانات المناخية.','Multi-dimensional arrays for time series and climate data.']},
    {n:'PyProj',c:'py',l:'open',u:'https://pyproj4.github.io/pyproj/',d:['تحويل الإحداثيات والمساقط ببايثون (واجهة PROJ).','Coordinate and projection transforms in Python (PROJ interface).']},
    {n:'geemap',c:'py',l:'open',u:'https://geemap.org/',d:['استخدام Earth Engine تفاعليًا من بايثون وJupyter.','Interactive Earth Engine from Python and Jupyter.']},
    {n:'leafmap',c:'py',l:'open',u:'https://leafmap.org/',d:['خرائط تفاعلية سريعة في Jupyter بسطر كود واحد.','Quick interactive maps in Jupyter with a line of code.']},
    {n:'scikit-learn',c:'py',l:'open',u:'https://scikit-learn.org/',d:['تعلم الآلة: الغابات العشوائية وSVM وتقييم النماذج.','Machine learning: random forests, SVM and model evaluation.']},
    {n:'PyTorch',c:'py',l:'open',u:'https://pytorch.org/',d:['إطار التعلم العميق الأكثر استخدامًا في البحث العلمي.','The most widely used deep-learning framework in research.']},
    {n:'TorchGeo',c:'py',l:'open',u:'https://torchgeo.readthedocs.io/',d:['مجموعات بيانات ونماذج جاهزة للتعلم العميق على صور الأقمار الصناعية.','Datasets and pretrained models for deep learning on satellite imagery.']},
    {n:'sf (R)',c:'py',l:'open',u:'https://r-spatial.github.io/sf/',d:['الحزمة القياسية للبيانات المتجهية في R.','The standard vector-data package in R.']},
    {n:'terra (R)',c:'py',l:'open',u:'https://rspatial.github.io/terra/',d:['تحليل الرسترات والمتجهات في R بسرعة عالية.','Fast raster and vector analysis in R.']},
    {n:'PostGIS',c:'srv',l:'open',u:'https://postgis.net/',d:['امتداد مكاني لقاعدة PostgreSQL: تخزين واستعلامات وتحليل مكاني بـ SQL.','The spatial extension of PostgreSQL: storage, queries and spatial analysis in SQL.']},
    {n:'GeoServer',c:'srv',l:'open',u:'https://geoserver.org/',d:['نشر الطبقات خدماتِ ويب قياسية (WMS وWFS).','Publish layers as standard web services (WMS, WFS).']},
    {n:'Leaflet',c:'web',l:'open',u:'https://leafletjs.com/',d:['مكتبة JavaScript خفيفة لخرائط الويب التفاعلية.','A lightweight JavaScript library for interactive web maps.']},
    {n:'OpenLayers',c:'web',l:'open',u:'https://openlayers.org/',d:['مكتبة خرائط ويب متقدمة تدعم المساقط والخدمات القياسية.','An advanced web-mapping library with projection and OGC-service support.']},
    {n:'MapLibre',c:'web',l:'open',u:'https://maplibre.org/',d:['خرائط متجهية سريعة بتقنية WebGL، مفتوحة المصدر.','Fast open-source vector maps with WebGL.']},
    {n:'kepler.gl',c:'web',l:'open',u:'https://kepler.gl/',d:['تصوير البيانات المكانية الكبيرة تفاعليًا في المتصفح دون برمجة.','Interactive visualisation of large spatial datasets in the browser, no code.']},
    {n:'Lizmap',c:'web',l:'open',u:'https://www.lizmap.com/',d:['نشر مشاريع QGIS على الويب مباشرة.','Publish QGIS projects to the web directly.']}
  ];
  /* ---------- university courses (common across GIS/RS programmes) ---------- */
  var C=[
    {n:['مبادئ نظم المعلومات الجغرافية','Principles of GIS'],lv:1,k:'gis',tp:['نماذج البيانات المتجهية والرسترية','الإسناد الجغرافي والترقيم','الاستعلام المكاني والوصفي','الطبقات والرموز وإخراج الخرائط'],tpe:['Vector and raster data models','Georeferencing and digitising','Spatial and attribute queries','Layers, symbology and map layout'],b:['b1','b7','b8'],o:['o2','o3','o13'],pg:[['glossary.html','مسرد المصطلحات','Glossary'],['learn.html','مسارات التعلّم','Learning paths']]},
    {n:['علم الخرائط والتصميم الكارتوغرافي','Cartography & map design'],lv:1,k:'carto',tp:['عناصر الخريطة والمقياس','التصنيف والألوان في الخرائط الموضوعية','التعميم الكارتوغرافي'],tpe:['Map elements and scale','Classification and colour in thematic maps','Cartographic generalisation'],b:['b18'],o:['o2'],s:['Penn State GEOG 160: Mapping our Changing World'],pg:[['maps.html','الخرائط التفاعلية','Interactive maps']]},
    {n:['المساقط ونظم الإحداثيات والجيوديسيا','Projections, coordinate systems & geodesy'],lv:1,k:'carto',tp:['الإهليلج والمرجع الجيوديسي (Datum)','مساقط مركاتور المستعرض وUTM','التحويل بين الأنظمة ورموز EPSG'],tpe:['Ellipsoids and datums','Transverse Mercator and UTM','Transformations and EPSG codes'],b:['b12'],o:['o10'],pg:[['coordinates.html','محوّل الإحداثيات','Coordinate converter']]},
    {n:['المساحة وأنظمة الملاحة بالأقمار الصناعية','Surveying & GNSS'],lv:1,k:'survey',tp:['مبادئ GPS وGNSS ومصادر الخطأ','القياس التفاضلي وRTK','العمل الميداني وجمع البيانات'],tpe:['GPS/GNSS principles and error sources','Differential and RTK positioning','Field data collection'],b:['b17','b8'],o:[],pg:[['coordinates.html','محوّل الإحداثيات','Coordinate converter']]},
    {n:['مبادئ الاستشعار عن بعد','Principles of remote sensing'],lv:1,k:'rs',tp:['الطيف الكهرومغناطيسي والبصمة الطيفية','أنواع الدقة: المكانية والطيفية والزمنية والإشعاعية','الأقمار الصناعية الرئيسية: Landsat وSentinel','التفسير البصري للصور'],tpe:['Electromagnetic spectrum and spectral signatures','Spatial, spectral, temporal and radiometric resolution','Key missions: Landsat and Sentinel','Visual image interpretation'],b:['b2','b5','b4'],o:['o11','o2'],pg:[['geoai.html#spectral','مستكشف المؤشرات الطيفية','Spectral index explorer'],['data-sources.html','مصادر البيانات','Data sources']]},
    {n:['معالجة الصور الرقمية','Digital image processing'],lv:2,k:'rs',tp:['التصحيح الإشعاعي والجوي والهندسي','التحسين والفلاتر والمركبات اللونية','المؤشرات الطيفية','كشف التغير'],tpe:['Radiometric, atmospheric and geometric correction','Enhancement, filters and colour composites','Spectral indices','Change detection'],b:['b3','b9'],o:['o4'],pg:[['tools.html#ndvi-lab','مختبر NDVI','NDVI lab'],['article-sentinel2-urban-change.html','مقال رصد التوسع العمراني','Urban change article']]},
    {n:['التصنيف وتقييم الدقة','Image classification & accuracy assessment'],lv:2,k:'rs',tp:['التصنيف الموجّه وغير الموجّه','SVM والغابات العشوائية','تصميم العينات ومصفوفة الالتباس','كابا واختلاف الكمية والتوزيع'],tpe:['Supervised and unsupervised classification','SVM and random forests','Sampling design and confusion matrices','Kappa, quantity and allocation disagreement'],b:['b10','b9','b3'],o:['o4'],pg:[['geoai.html#accuracy','حاسبة مصفوفة الالتباس','Confusion-matrix calculator'],['article-svm-land-use-change.html','مقال SVM','SVM article']]},
    {n:['التحليل المكاني','Spatial analysis'],lv:2,k:'analysis',tp:['الحرم والتراكب والقرب','تحليل الشبكات','الاستيفاء المكاني','الجبر الرستري'],tpe:['Buffer, overlay and proximity','Network analysis','Spatial interpolation','Map algebra'],b:['b14','b6','b23'],o:['o9'],pg:[['arcgis-tools.html','موسوعة أدوات ArcGIS Pro','ArcGIS Pro library']]},
    {n:['الإحصاء المكاني','Spatial statistics'],lv:2,k:'analysis',tp:['الأنماط النقطية والكثافة','الارتباط الذاتي المكاني (Moran’s I)','النقاط الساخنة','الانحدار الموزون جغرافيًا GWR'],tpe:['Point patterns and density','Spatial autocorrelation (Moran’s I)','Hot-spot analysis','Geographically weighted regression'],b:['b23','b24'],o:['o8','o7'],pg:[['arcgis-tools.html','موسوعة أدوات ArcGIS Pro','ArcGIS Pro library']]},
    {n:['قواعد البيانات المكانية','Spatial databases'],lv:2,k:'prog',tp:['تصميم قواعد البيانات والعلاقات','SQL المكاني','الفهرسة المكانية','PostGIS وGeodatabase'],tpe:['Database design and relationships','Spatial SQL','Spatial indexing','PostGIS and the geodatabase'],b:['b19','b20'],o:[],pg:[['software.html','دليل البرمجيات','Software directory']]},
    {n:['البرمجة لنظم المعلومات الجغرافية','Programming for GIS'],lv:2,k:'prog',tp:['أساسيات بايثون','أتمتة ArcGIS بـ ArcPy','GeoPandas وRasterio','Earth Engine بالبايثون'],tpe:['Python basics','Automating ArcGIS with ArcPy','GeoPandas and Rasterio','Earth Engine in Python'],b:['b21'],o:['o6','o5','o7'],s:['Penn State GEOG 489: Advanced Python for GIS','Spatial Thoughts'],pg:[['resources.html','سكربتات جاهزة','Ready scripts']]},
    {n:['الاستشعار عن بعد بالرادار','Radar remote sensing (SAR)'],lv:3,k:'rs',tp:['مبادئ الرادار والاستقطاب','معالجة Sentinel-1','رصد الفيضانات','التداخل الراداري InSAR'],tpe:['Radar principles and polarisation','Sentinel-1 processing','Flood mapping','Interferometry (InSAR)'],b:['b13'],o:['o11'],s:['EO College','NASA ARSET'],pg:[['article-remote-sensing-water-monitoring.html','مقال رصد المياه والفيضانات','Water & floods article']]},
    {n:['الفوتوغرامتري والليدار والمسيّرات','Photogrammetry, LiDAR & drones'],lv:3,k:'survey',tp:['الصور الجوية والمجسمات','إنتاج الصور المتعامدة','سحب نقاط الليدار وتصنيفها','نماذج DTM وDSM'],tpe:['Aerial photos and stereo','Orthophoto production','LiDAR point clouds and classification','DTM and DSM'],b:['b16','b25'],o:[],pg:[['software.html','دليل البرمجيات','Software directory']]},
    {n:['نماذج الارتفاع والتحليل الهيدرولوجي','Terrain & hydrological analysis'],lv:3,k:'analysis',tp:['الانحدار والاتجاه والانحناء','اتجاه الجريان والتراكم','استخراج الأحواض والأودية','قابلية الانهيارات الأرضية'],tpe:['Slope, aspect and curvature','Flow direction and accumulation','Watershed and stream extraction','Landslide susceptibility'],b:['b22','b6'],o:[],pg:[['article-ai-disaster-risk-prediction.html','مقال قابلية الانهيارات','Landslide article'],['case-east-amman.html','دراسة حالة شرق عمّان','East Amman case study']]},
    {n:['التحليل متعدد المعايير ودعم القرار','Multicriteria analysis & decision support'],lv:3,k:'mcda',tp:['المعايير والقيود والتوحيد','طريقة AHP ونسبة الاتساق','التجميع الموزون واختيار المواقع','تحليل الحساسية'],tpe:['Criteria, constraints and standardisation','AHP and the consistency ratio','Weighted overlay and site selection','Sensitivity analysis'],b:['b11'],o:[],pg:[['tools.html','حاسبة AHP','AHP calculator'],['article-gis-renewable-energy-site-selection.html','مقال اختيار مواقع الطاقة','Energy siting article']]},
    {n:['نظم المعلومات الجغرافية على الويب','Web GIS'],lv:3,k:'web',tp:['خدمات OGC (WMS وWFS)','Leaflet وOpenLayers','لوحات المؤشرات','نشر الخرائط'],tpe:['OGC services (WMS, WFS)','Leaflet and OpenLayers','Dashboards','Publishing maps'],b:[],o:[],s:['Penn State GEOG 585: Open Web Mapping'],pg:[['software.html','دليل البرمجيات','Software directory']]},
    {n:['الذكاء الاصطناعي الجيومكاني (GeoAI)','Geospatial AI (GeoAI)'],lv:3,k:'ai',tp:['تعلم الآلة للبيانات المكانية','الشبكات العصبية الالتفافية وU-Net','النماذج الأساسية لرصد الأرض','القابلية للتفسير (SHAP)'],tpe:['Machine learning for spatial data','CNNs and U-Net','Earth-observation foundation models','Explainability (SHAP)'],b:['b15'],o:['o14'],pg:[['geoai.html','مركز GeoAI','GeoAI hub'],['research.html','قاعدة الأبحاث','Research database']]},
    {n:['منهجية البحث ومشروع التخرج','Research methods & capstone project'],lv:3,k:'gis',tp:['صياغة سؤال البحث','مراجعة الأدبيات','تصميم المنهجية والبيانات','كتابة النتائج ومناقشتها'],tpe:['Framing the research question','Literature review','Methodology and data design','Writing up and discussing results'],b:[],o:['o1'],pg:[['researchers.html','للباحثين وطلاب الدراسات العليا','For researchers'],['research.html','قاعدة الأبحاث','Research database']]}
  ];
  var LV={1:['أساسي','Foundation'],2:['متوسط','Intermediate'],3:['متقدم','Advanced']};
  function worldcat(t){return 'https://search.worldcat.org/search?q='+encodeURIComponent(t)}
  function chips(el,map,st,key,allLabel,counts){
    el.innerHTML='<button type="button" class="chip'+(st[key]==='all'?' on':'')+'" data-'+key+'="all">'+allLabel+'</button>'+Object.keys(map).filter(function(k){return !counts||counts[k]}).map(function(k){return '<button type="button" class="chip'+(st[key]===k?' on':'')+'" data-'+key+'="'+k+'">'+map[k][L]+(counts?' ('+counts[k]+')':'')+'</button>'}).join('');
  }

  document.addEventListener('DOMContentLoaded',function(){
    /* ===== Library page ===== */
    var lib=document.getElementById('lib');
    if(lib){
      var st={k:'all',q:''},q=lib.querySelector('#lib-q'),bar=lib.querySelector('#lib-k');
      function draw(){
        var nq=norm(q.value.trim());
        function hit(x,extra){if(st.k!=='all'&&x.k!==st.k)return false;return !nq||norm([x.t||x.n,x.a||'',x.p||'',x.d[0],x.d[1],TOP[x.k][0],TOP[x.k][1],extra||''].join(' ')).indexOf(nq)>-1}
        var bs=Object.keys(B).map(function(k){return B[k]}).filter(function(x){return hit(x)});
        var os=Object.keys(O).map(function(k){return O[k]}).filter(function(x){return hit(x)});
        var ss=S.filter(function(x){return hit(x)});
        lib.querySelector('#lib-books').innerHTML=bs.map(function(x){return '<article class="bk"><div class="bk-top"><span class="ds-cat">'+TOP[x.k][L]+'</span>'+(x.free?'<span class="bk-free">'+T('متاح مجانًا','Free')+'</span>':'')+'</div><h3 dir="ltr">'+esc(x.t)+'</h3><p class="bk-a" dir="ltr">'+esc(x.a)+' · '+esc(x.p)+' · '+esc(x.y)+'</p><p>'+esc(x.d[L])+'</p><div class="bk-l">'+(x.free?'<a href="'+esc(x.free)+'" target="_blank" rel="noopener">'+T('اقرأه مجانًا ↗','Read free ↗')+'</a>':'')+'<a href="'+worldcat(x.t)+'" target="_blank" rel="noopener">'+T('ابحث عنه في المكتبات (WorldCat) ↗','Find in libraries (WorldCat) ↗')+'</a></div></article>'}).join('')||'<p class="ds-none">'+T('لا توجد نتائج.','No results.')+'</p>';
        lib.querySelector('#lib-open').innerHTML=os.map(function(x){return '<a class="ds-c" href="'+esc(x.u)+'" target="_blank" rel="noopener"><div class="ds-top"><span class="ds-cat">'+TOP[x.k][L]+'</span><span class="bk-free">'+T('مفتوح','Open')+'</span></div><h3 dir="ltr">'+esc(x.t)+'</h3><p>'+esc(x.d[L])+'</p><span class="ds-host" dir="ltr">'+esc(x.u.replace(/^https?:\/\//,'').split('/')[0].replace(/^www\./,''))+' ↗</span></a>'}).join('')||'<p class="ds-none">'+T('لا توجد نتائج.','No results.')+'</p>';
        lib.querySelector('#lib-sites').innerHTML=ss.map(function(x){return '<a class="ds-c" href="'+esc(x.u)+'" target="_blank" rel="noopener"><div class="ds-top"><span class="ds-cat">'+TOP[x.k][L]+'</span></div><h3 dir="ltr">'+esc(x.n)+'</h3><p>'+esc(x.d[L])+'</p><span class="ds-host" dir="ltr">'+esc(x.u.replace(/^https?:\/\//,'').split('/')[0].replace(/^www\./,''))+' ↗</span></a>'}).join('')||'<p class="ds-none">'+T('لا توجد نتائج.','No results.')+'</p>';
        lib.querySelector('#lib-count').textContent=T('النتائج: ','Results: ')+bs.length+T(' كتابًا مرجعيًا · ',' reference books · ')+os.length+T(' كتابًا مفتوحًا · ',' open books · ')+ss.length+T(' موقعًا تعليميًا',' learning sites');
      }
      function bars(){chips(bar,TOP,st,'k',T('كل المجالات','All fields'))}
      lib.addEventListener('click',function(e){var b=e.target.closest('[data-k]');if(!b)return;st.k=b.getAttribute('data-k');bars();draw()});
      q.addEventListener('input',draw);bars();draw();
    }
    /* ===== Software page ===== */
    var sw=document.getElementById('sw');
    if(sw){
      var s2={c:'all',l:'all'},sq=sw.querySelector('#sw-q');
      function swDraw(){
        var nq=norm(sq.value.trim()),cc={},lc={};W.forEach(function(x){cc[x.c]=(cc[x.c]||0)+1;lc[x.l]=(lc[x.l]||0)+1});
        chips(sw.querySelector('#sw-c'),SWC,s2,'c',T('كل الفئات','All categories'),cc);chips(sw.querySelector('#sw-l'),LIC,s2,'l',T('كل التراخيص','All licences'),lc);
        var list=W.filter(function(x){return (s2.c==='all'||x.c===s2.c)&&(s2.l==='all'||x.l===s2.l)&&(!nq||norm([x.n,x.d[0],x.d[1],SWC[x.c][0],SWC[x.c][1],LIC[x.l][0],LIC[x.l][1]].join(' ')).indexOf(nq)>-1)});
        sw.querySelector('#sw-count').textContent=T('عدد البرامج: ','Tools: ')+list.length;
        sw.querySelector('#sw-grid').innerHTML=list.map(function(x){return '<a class="ds-c" href="'+esc(x.u)+'" target="_blank" rel="noopener"><div class="ds-top"><span class="ds-cat">'+SWC[x.c][L]+'</span><span class="sw-l sw-'+x.l+'">'+LIC[x.l][L]+'</span></div><h3 dir="ltr">'+esc(x.n)+'</h3><p>'+esc(x.d[L])+'</p><span class="ds-host" dir="ltr">'+esc(x.u.replace(/^https?:\/\//,'').split('/')[0].replace(/^www\./,''))+' ↗</span></a>'}).join('')||'<p class="ds-none">'+T('لا توجد نتائج.','No results.')+'</p>';
      }
      sw.addEventListener('click',function(e){var b=e.target.closest('[data-c],[data-l]');if(!b)return;if(b.hasAttribute('data-c'))s2.c=b.getAttribute('data-c');else s2.l=b.getAttribute('data-l');swDraw()});
      sq.addEventListener('input',swDraw);swDraw();
    }
    /* ===== Courses page ===== */
    var cs=document.getElementById('cs');
    if(cs){
      var s3={v:'all'},cq=cs.querySelector('#cs-q');
      function siteByName(n){for(var i=0;i<S.length;i++)if(S[i].n===n)return S[i];return null}
      function csDraw(){
        chips(cs.querySelector('#cs-v'),LV,s3,'v',T('كل المستويات','All levels'));
        var nq=norm(cq.value.trim());
        var list=C.filter(function(x){return (s3.v==='all'||String(x.lv)===s3.v)&&(!nq||norm([x.n[0],x.n[1],x.tp.join(' '),x.tpe.join(' ')].join(' ')).indexOf(nq)>-1)});
        cs.querySelector('#cs-count').textContent=T('عدد المواد: ','Courses: ')+list.length;
        cs.querySelector('#cs-list').innerHTML=list.map(function(x,i){
          var refs=x.b.map(function(k){var b=B[k];return '<li><bdi dir="ltr"><b>'+esc(b.t)+'</b> — '+esc(b.a)+'</bdi> (<bdi>'+esc(b.y)+'</bdi>)'+(b.free?' · <a href="'+esc(b.free)+'" target="_blank" rel="noopener">'+T('مجاني','free')+'</a>':'')+'</li>'}).join('');
          var opens=x.o.map(function(k){var o=O[k];return '<li><a href="'+esc(o.u)+'" target="_blank" rel="noopener" dir="ltr">'+esc(o.t)+'</a></li>'}).join('')+(x.s||[]).map(function(n){var s=siteByName(n);return s?'<li><a href="'+esc(s.u)+'" target="_blank" rel="noopener" dir="ltr">'+esc(s.n)+'</a></li>':''}).join('');
          var pgs=x.pg.map(function(p){return '<a href="'+p[0]+'">'+esc(p[EN?2:1])+'</a>'}).join('');
          return '<details class="cs-c"'+(i===0&&!nq?' open':'')+'><summary><span class="cs-lv cs-lv'+x.lv+'">'+LV[x.lv][L]+'</span><b>'+esc(x.n[L])+'</b><small dir="ltr">'+esc(EN?'':x.n[1])+'</small></summary><div class="cs-b">'+
            '<div><h4>'+T('أهم الموضوعات','Key topics')+'</h4><ul>'+(EN?x.tpe:x.tp).map(function(t){return '<li>'+esc(t)+'</li>'}).join('')+'</ul></div>'+
            (refs?'<div><h4>'+T('المراجع المقترحة','Suggested textbooks')+'</h4><ul class="cs-refs">'+refs+'</ul></div>':'')+
            (opens?'<div><h4>'+T('مصادر مجانية للمذاكرة','Free study resources')+'</h4><ul>'+opens+'</ul></div>':'')+
            '<div><h4>'+T('من هذا الموقع','On this site')+'</h4><div class="cs-pg">'+pgs+'</div></div></div></details>'}).join('');
      }
      cs.addEventListener('click',function(e){var b=e.target.closest('[data-v]');if(!b)return;s3.v=b.getAttribute('data-v');csDraw()});
      cq.addEventListener('input',csDraw);csDraw();
    }
  });
})();

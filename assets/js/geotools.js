/* GeoAI Lab · geotools.js — coordinate converter (DD/DMS/UTM, WGS84), batch, distance & bearing, map scale. Runs fully in the browser. */
(function(){
  'use strict';
  var EN=document.documentElement.lang==='en';function T(a,e){return EN?e:a}
  var a=6378137,f=1/298.257223563,k0=0.9996,e2=f*(2-f),ep2=e2/(1-e2),D2R=Math.PI/180;

  /* ---------- core math ---------- */
  function zoneOf(lat,lon){
    var z=Math.floor((lon+180)/6)+1;if(z>60)z=60;
    if(lat>=56&&lat<64&&lon>=3&&lon<12)z=32;
    if(lat>=72&&lat<84){if(lon>=0&&lon<9)z=31;else if(lon>=9&&lon<21)z=33;else if(lon>=21&&lon<33)z=35;else if(lon>=33&&lon<42)z=37}
    return z;
  }
  function band(lat){return 'CDEFGHJKLMNPQRSTUVWXX'.charAt(Math.max(0,Math.min(20,Math.floor((lat+80)/8))))}
  function toUTM(lat,lon,force){
    var z=force||zoneOf(lat,lon),l0=((z-1)*6-180+3)*D2R,p=lat*D2R,l=lon*D2R;
    var s=Math.sin(p),c=Math.cos(p),t=Math.tan(p);
    var N=a/Math.sqrt(1-e2*s*s),TT=t*t,C=ep2*c*c,A=c*(l-l0),e4=e2*e2,e6=e4*e2;
    var M=a*((1-e2/4-3*e4/64-5*e6/256)*p-(3*e2/8+3*e4/32+45*e6/1024)*Math.sin(2*p)+(15*e4/256+45*e6/1024)*Math.sin(4*p)-(35*e6/3072)*Math.sin(6*p));
    var E=k0*N*(A+(1-TT+C)*Math.pow(A,3)/6+(5-18*TT+TT*TT+72*C-58*ep2)*Math.pow(A,5)/120)+500000;
    var Nn=k0*(M+N*t*(A*A/2+(5-TT+9*C+4*C*C)*Math.pow(A,4)/24+(61-58*TT+TT*TT+600*C-330*ep2)*Math.pow(A,6)/720));
    if(lat<0)Nn+=10000000;
    return {zone:z,hemi:lat<0?'S':'N',band:band(lat),E:E,N:Nn};
  }
  function fromUTM(E,Nn,z,hemi){
    var x=E-500000,y=hemi==='S'?Nn-10000000:Nn,l0=((z-1)*6-180+3)*D2R,e4=e2*e2,e6=e4*e2;
    var e1=(1-Math.sqrt(1-e2))/(1+Math.sqrt(1-e2));
    var mu=(y/k0)/(a*(1-e2/4-3*e4/64-5*e6/256));
    var p1=mu+(3*e1/2-27*Math.pow(e1,3)/32)*Math.sin(2*mu)+(21*e1*e1/16-55*Math.pow(e1,4)/32)*Math.sin(4*mu)+(151*Math.pow(e1,3)/96)*Math.sin(6*mu)+(1097*Math.pow(e1,4)/512)*Math.sin(8*mu);
    var s=Math.sin(p1),c=Math.cos(p1),t=Math.tan(p1);
    var N1=a/Math.sqrt(1-e2*s*s),T1=t*t,C1=ep2*c*c,R1=a*(1-e2)/Math.pow(1-e2*s*s,1.5),D=x/(N1*k0);
    var lat=p1-(N1*t/R1)*(D*D/2-(5+3*T1+10*C1-4*C1*C1-9*ep2)*Math.pow(D,4)/24+(61+90*T1+298*C1+45*T1*T1-252*ep2-3*C1*C1)*Math.pow(D,6)/720);
    var lon=l0+(D-(1+2*T1+C1)*Math.pow(D,3)/6+(5-2*C1+28*T1-3*C1*C1+8*ep2+24*T1*T1)*Math.pow(D,5)/120)/c;
    return {lat:lat/D2R,lon:lon/D2R};
  }
  /* Vincenty inverse on WGS84, haversine fallback */
  function inverse(lat1,lon1,lat2,lon2){
    var b=a*(1-f),L=(lon2-lon1)*D2R,U1=Math.atan((1-f)*Math.tan(lat1*D2R)),U2=Math.atan((1-f)*Math.tan(lat2*D2R));
    var sU1=Math.sin(U1),cU1=Math.cos(U1),sU2=Math.sin(U2),cU2=Math.cos(U2),lam=L,it=0,sS,cS,sig,sA,c2A,c2Sm,lp;
    do{var sl=Math.sin(lam),cl=Math.cos(lam);
      sS=Math.sqrt(Math.pow(cU2*sl,2)+Math.pow(cU1*sU2-sU1*cU2*cl,2));if(sS===0)return {d:0,az:0,m:'v'};
      cS=sU1*sU2+cU1*cU2*cl;sig=Math.atan2(sS,cS);sA=cU1*cU2*sl/sS;c2A=1-sA*sA;c2Sm=c2A?cS-2*sU1*sU2/c2A:0;
      var C=f/16*c2A*(4+f*(4-3*c2A));lp=lam;lam=L+(1-C)*f*sA*(sig+C*sS*(c2Sm+C*cS*(-1+2*c2Sm*c2Sm)));
    }while(Math.abs(lam-lp)>1e-12&&++it<200);
    if(it>=200){var R=6371008.8,dp=(lat2-lat1)*D2R,dl=L,h=Math.pow(Math.sin(dp/2),2)+Math.cos(lat1*D2R)*Math.cos(lat2*D2R)*Math.pow(Math.sin(dl/2),2);
      var y0=Math.sin(dl)*Math.cos(lat2*D2R),x0=Math.cos(lat1*D2R)*Math.sin(lat2*D2R)-Math.sin(lat1*D2R)*Math.cos(lat2*D2R)*Math.cos(dl);
      return {d:2*R*Math.asin(Math.sqrt(h)),az:(Math.atan2(y0,x0)/D2R+360)%360,m:'h'}}
    var u2=c2A*(a*a-b*b)/(b*b),A=1+u2/16384*(4096+u2*(-768+u2*(320-175*u2))),B=u2/1024*(256+u2*(-128+u2*(74-47*u2)));
    var dS=B*sS*(c2Sm+B/4*(cS*(-1+2*c2Sm*c2Sm)-B/6*c2Sm*(-3+4*sS*sS)*(-3+4*c2Sm*c2Sm)));
    var sl2=Math.sin(lam),cl2=Math.cos(lam),az=Math.atan2(cU2*sl2,cU1*sU2-sU1*cU2*cl2);
    return {d:b*A*(sig-dS),az:(az/D2R+360)%360,m:'v'};
  }
  window.bbGeo={toUTM:toUTM,fromUTM:fromUTM,inverse:inverse,parseAngle:parseAngle};

  /* ---------- parsing / formatting ---------- */
  function normDigits(s){return String(s).replace(/[٠-٩]/g,function(d){return d.charCodeAt(0)-1632}).replace(/[۰-۹]/g,function(d){return d.charCodeAt(0)-1776}).replace(/٫/g,'.').replace(/٬/g,'')}
  /* accepts 31.95 | -31.95 | 31°57'14.2"N | 31 57 14.2 N | 31d57m14s | N31 57.2 */
  function parseAngle(s){
    s=normDigits(s).trim().toUpperCase();if(!s)return NaN;
    var neg=/^-/.test(s)||/[SW]|جنوب|غرب/.test(s);
    var nums=s.replace(/,/g,'.').match(/\d+(?:\.\d+)?/g);if(!nums)return NaN;
    var v=parseFloat(nums[0])+(nums[1]?parseFloat(nums[1])/60:0)+(nums[2]?parseFloat(nums[2])/3600:0);
    if(nums.length>3)return NaN;if(nums[1]&&parseFloat(nums[1])>=60)return NaN;if(nums[2]&&parseFloat(nums[2])>=60)return NaN;
    return neg?-v:v;
  }
  function dms(v,pos,negc){
    var h=v<0?negc:pos;v=Math.abs(v);var d=Math.floor(v),mf=(v-d)*60,m=Math.floor(mf),s=(mf-m)*60;
    if(s>=59.995){s=0;m++}if(m>=60){m=0;d++}
    return d+'° '+(m<10?'0':'')+m+'′ '+(s<10?'0':'')+s.toFixed(2)+'″ '+h;
  }
  function ddm(v,pos,negc){var h=v<0?negc:pos;v=Math.abs(v);var d=Math.floor(v),m=(v-d)*60;if(m>=59.99995){m=0;d++}return d+'° '+m.toFixed(4)+'′ '+h}
  function fx(n,d){return Number(n).toFixed(d)}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function fmtDist(m){return m>=1000?fx(m/1000,3)+' km':fx(m,2)+' m'}
  function compass(az){var ar=['شمال','شمال شرق','شرق','جنوب شرق','جنوب','جنوب غرب','غرب','شمال غرب'],en=['N','NE','E','SE','S','SW','W','NW'];var i=Math.round(az/45)%8;return EN?en[i]:ar[i]}
  function $(s,r){return (r||document).querySelector(s)}
  function copyBtn(txt){return '<button type="button" class="gt-cp" data-copy="text" data-text="'+esc(txt)+'" aria-label="'+T('نسخ','Copy')+'">'+T('نسخ','Copy')+'</button>'}
  function row(k,v){return '<div class="gt-row"><span>'+k+'</span><b dir="ltr">'+esc(v)+'</b>'+copyBtn(v)+'</div>'}
  function err(msg){return '<p class="gt-err">'+msg+'</p>'}

  function renderPoint(lat,lon,out){
    if(!(lat>=-90&&lat<=90)||!(lon>=-180&&lon<=180)){out.innerHTML=err(T('خط العرض يجب أن يكون بين −90 و90، وخط الطول بين −180 و180.','Latitude must be between −90 and 90 and longitude between −180 and 180.'));return}
    var h='';
    h+=row(T('درجات عشرية (DD)','Decimal degrees (DD)'),fx(lat,6)+', '+fx(lon,6));
    h+=row(T('درجات ودقائق وثوانٍ (DMS)','Degrees minutes seconds (DMS)'),dms(lat,'N','S')+'  '+dms(lon,'E','W'));
    h+=row(T('درجات ودقائق عشرية (DDM)','Degrees decimal minutes (DDM)'),ddm(lat,'N','S')+'  '+ddm(lon,'E','W'));
    if(lat>=-80&&lat<=84){var u=toUTM(lat,lon);
      h+=row('UTM (WGS84)',u.zone+u.band+' '+fx(u.E,2)+' E  '+fx(u.N,2)+' N');
      h+=row(T('رمز EPSG للنطاق','Zone EPSG code'),'EPSG:'+((u.hemi==='N'?32600:32700)+u.zone));
    }else h+='<p class="gt-note">'+T('UTM غير معرّف خارج نطاق 80° جنوبًا إلى 84° شمالًا (يُستخدم UPS للمناطق القطبية).','UTM is undefined beyond 80°S–84°N (polar regions use UPS).')+'</p>';
    var g='https://www.google.com/maps?q='+fx(lat,6)+','+fx(lon,6),o='https://www.openstreetmap.org/?mlat='+fx(lat,6)+'&mlon='+fx(lon,6)+'#map=15/'+fx(lat,5)+'/'+fx(lon,5);
    h+='<div class="gt-links"><a href="'+g+'" target="_blank" rel="noopener">Google Maps ↗</a><a href="'+o+'" target="_blank" rel="noopener">OpenStreetMap ↗</a></div>';
    out.innerHTML=h;
  }

  document.addEventListener('DOMContentLoaded',function(){
    var root=$('#gt');if(!root)return;

    /* tabs */
    var tabs=root.querySelectorAll('.gt-tabs button');
    function show(id){tabs.forEach(function(b){var on=b.getAttribute('data-t')===id;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
      root.querySelectorAll('.gt-p').forEach(function(p){p.hidden=p.getAttribute('data-t')!==id})}
    tabs.forEach(function(b){b.addEventListener('click',function(){show(b.getAttribute('data-t'));try{history.replaceState(null,'','#'+b.getAttribute('data-t'))}catch(e){}})});
    var h0=(location.hash||'').slice(1);if(h0&&root.querySelector('.gt-p[data-t="'+h0+'"]'))show(h0);

    /* 1. geographic → all */
    var gLat=$('#gt-lat'),gLon=$('#gt-lon'),gOut=$('#gt-geo-out');
    function runGeo(){var la=parseAngle(gLat.value),lo=parseAngle(gLon.value);
      if(isNaN(la)||isNaN(lo)){gOut.innerHTML=err(T('صيغة غير مفهومة. أمثلة صحيحة: 31.9539 أو 31°57′14″N أو 31 57 14 N','Could not read that. Valid examples: 31.9539, 31°57′14″N or 31 57 14 N'));return}
      renderPoint(la,lo,gOut)}
    [gLat,gLon].forEach(function(i){i.addEventListener('input',runGeo)});runGeo();

    /* 2. UTM → all */
    var uE=$('#gt-ue'),uN=$('#gt-un'),uZ=$('#gt-uz'),uH=$('#gt-uh'),uOut=$('#gt-utm-out');
    function runUtm(){var E=parseFloat(normDigits(uE.value)),N=parseFloat(normDigits(uN.value)),z=parseInt(uZ.value,10),hm=uH.value;
      if(isNaN(E)||isNaN(N)||!(z>=1&&z<=60)){uOut.innerHTML=err(T('أدخل Easting وNorthing بالأمتار ورقم نطاق بين 1 و60.','Enter Easting and Northing in metres and a zone between 1 and 60.'));return}
      if(E<100000||E>900000||N<0||N>10000000){uOut.innerHTML=err(T('القيم خارج المدى المعتاد لـ UTM (Easting بين 100,000 و900,000 تقريبًا، وNorthing بين 0 و10,000,000).','Values are outside the usual UTM range (Easting roughly 100,000–900,000; Northing 0–10,000,000).'));return}
      var g=fromUTM(E,N,z,hm);renderPoint(g.lat,g.lon,uOut)}
    [uE,uN,uZ,uH].forEach(function(i){i.addEventListener('input',runUtm);i.addEventListener('change',runUtm)});runUtm();

    /* my location (permission-based; Permissions-Policy may block it) */
    var me=$('#gt-me');
    if(me)me.addEventListener('click',function(){
      if(!navigator.geolocation){window.bbToast&&bbToast(T('المتصفح لا يدعم تحديد الموقع','Geolocation is not supported'));return}
      navigator.geolocation.getCurrentPosition(function(p){gLat.value=fx(p.coords.latitude,6);gLon.value=fx(p.coords.longitude,6);runGeo()},
        function(){window.bbToast&&bbToast(T('تعذّر الحصول على موقعك. أدخل الإحداثيات يدويًا.','Could not get your location. Enter coordinates manually.'))},{enableHighAccuracy:true,timeout:10000});
    });

    /* 3. batch */
    var bIn=$('#gt-bin'),bMode=$('#gt-bmode'),bZ=$('#gt-bz'),bH=$('#gt-bh'),bOut=$('#gt-bout'),bDl=$('#gt-bdl'),csv='';
    function syncB(){var u=bMode.value==='utm';bZ.closest('.fld').hidden=!u;bH.closest('.fld').hidden=!u}
    bMode.addEventListener('change',function(){syncB();bIn.placeholder=bMode.value==='utm'?'772340.5, 3539210.8\n771000 3540500':'31.9539, 35.9106\n32 33 10 N, 35 51 00 E'});syncB();
    $('#gt-brun').addEventListener('click',function(){
      var lines=bIn.value.split(/\r?\n/).map(function(s){return s.trim()}).filter(Boolean).slice(0,2000),rows=[],bad=0,u=bMode.value==='utm';
      csv=u?'easting,northing,zone,lat,lon\n':'lat,lon,utm_zone,easting,northing,dms_lat,dms_lon\n';
      lines.forEach(function(L,i){
        var parts=normDigits(L).split(/[;,\t]|\s{2,}/).map(function(x){return x.trim()}).filter(Boolean);
        if(parts.length<2)parts=L.split(/\s+/);
        if(u){var E=parseFloat(parts[0]),N=parseFloat(parts[1]),z=parseInt(bZ.value,10);
          if(isNaN(E)||isNaN(N)||!(z>=1&&z<=60)){bad++;rows.push('<tr class="bad"><td>'+(i+1)+'</td><td colspan="4">'+esc(L)+'</td></tr>');return}
          var g=fromUTM(E,N,z,bH.value);csv+=[E,N,z+bH.value,fx(g.lat,7),fx(g.lon,7)].join(',')+'\n';
          rows.push('<tr><td>'+(i+1)+'</td><td>'+fx(E,2)+'</td><td>'+fx(N,2)+'</td><td>'+fx(g.lat,6)+'</td><td>'+fx(g.lon,6)+'</td></tr>');
        }else{var la=parseAngle(parts[0]),lo=parseAngle(parts[1]);
          if(isNaN(la)||isNaN(lo)||Math.abs(la)>84||Math.abs(lo)>180){bad++;rows.push('<tr class="bad"><td>'+(i+1)+'</td><td colspan="4">'+esc(L)+'</td></tr>');return}
          var t=toUTM(la,lo);csv+=[fx(la,7),fx(lo,7),t.zone+t.band,fx(t.E,2),fx(t.N,2),'"'+dms(la,'N','S')+'"','"'+dms(lo,'E','W')+'"'].join(',')+'\n';
          rows.push('<tr><td>'+(i+1)+'</td><td>'+fx(la,6)+', '+fx(lo,6)+'</td><td>'+t.zone+t.band+'</td><td>'+fx(t.E,2)+'</td><td>'+fx(t.N,2)+'</td></tr>');
        }
      });
      if(!lines.length){bOut.innerHTML=err(T('الصق نقطة واحدة على الأقل، كل نقطة في سطر.','Paste at least one point, one per line.'));bDl.hidden=true;return}
      var head=u?'<th>#</th><th>E</th><th>N</th><th>Lat</th><th>Lon</th>':'<th>#</th><th>Lat, Lon</th><th>Zone</th><th>E</th><th>N</th>';
      bOut.innerHTML='<p class="gt-note">'+T('تم تحويل ','Converted ')+(lines.length-bad)+T(' من ',' of ')+lines.length+(bad?T(' — الأسطر الحمراء لم تُفهم.',' — red rows could not be read.'):'')+'</p><div class="gt-tbl"><table dir="ltr"><thead><tr>'+head+'</tr></thead><tbody>'+rows.join('')+'</tbody></table></div>';
      bDl.hidden=lines.length===bad;
    });
    bDl.addEventListener('click',function(){var bl=new Blob(['﻿'+csv],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(bl),x=document.createElement('a');x.href=url;x.download='coordinates-converted.csv';document.body.appendChild(x);x.click();x.remove();setTimeout(function(){URL.revokeObjectURL(url)},1500)});

    /* 4. distance & bearing */
    var d1a=$('#gt-d1a'),d1o=$('#gt-d1o'),d2a=$('#gt-d2a'),d2o=$('#gt-d2o'),dOut=$('#gt-dout');
    function runD(){var A=parseAngle(d1a.value),B=parseAngle(d1o.value),C=parseAngle(d2a.value),D=parseAngle(d2o.value);
      if([A,B,C,D].some(isNaN)||Math.abs(A)>90||Math.abs(C)>90||Math.abs(B)>180||Math.abs(D)>180){dOut.innerHTML=err(T('أدخل إحداثيات صحيحة للنقطتين.','Enter valid coordinates for both points.'));return}
      var r=inverse(A,B,C,D),back=inverse(C,D,A,B);
      dOut.innerHTML=row(T('المسافة الجيوديسية','Geodesic distance'),fmtDist(r.d))+row(T('بالأميال البحرية','Nautical miles'),fx(r.d/1852,3)+' NM')+
        row(T('الاتجاه الابتدائي (Azimuth)','Initial bearing (azimuth)'),fx(r.az,2)+'° ('+compass(r.az)+')')+row(T('الاتجاه العكسي','Back bearing'),fx(back.az,2)+'°')+
        '<p class="gt-note">'+(r.m==='v'?T('محسوبة بطريقة Vincenty على إهليلج WGS84 (دقة ملّيمترية تقريبًا).','Computed with Vincenty’s formula on the WGS84 ellipsoid (≈ millimetre accuracy).'):T('نقطتان شبه متقابلتين: استُخدمت صيغة Haversine الكروية (خطأ حتى 0.5%).','Near-antipodal points: spherical haversine used (up to 0.5% error).'))+'</p>'}
    [d1a,d1o,d2a,d2o].forEach(function(i){i.addEventListener('input',runD)});runD();

    /* 5. map scale */
    var sS=$('#gt-ss'),sM=$('#gt-sm'),sMu=$('#gt-smu'),sOut=$('#gt-sout'),sG=$('#gt-sg'),sGu=$('#gt-sgu'),sM2=$('#gt-sm2'),sOut2=$('#gt-sout2');
    var U={mm:0.001,cm:0.01,m:1,km:1000,in:0.0254};
    function runS(){var S=parseFloat(normDigits(sS.value)),m=parseFloat(normDigits(sM.value));
      if(!(S>0)||!(m>=0)){sOut.innerHTML=err(T('أدخل مقياسًا ومسافة موجبين.','Enter a positive scale and distance.'));return}
      var g=m*U[sMu.value]*S;sOut.innerHTML=row(T('المسافة على الأرض','Ground distance'),fmtDist(g))+
        row(T('1 سم على الخريطة يساوي','1 cm on the map equals'),fmtDist(0.01*S))+
        row(T('أصغر معلم يظهر (0.25 مم على الورق)','Smallest mappable feature (0.25 mm)'),fmtDist(0.00025*S))}
    function runS2(){var g=parseFloat(normDigits(sG.value)),m=parseFloat(normDigits(sM2.value));
      if(!(g>0)||!(m>0)){sOut2.innerHTML=err(T('أدخل قيمتين موجبتين.','Enter two positive values.'));return}
      var S=g*U[sGu.value]/(m*0.01);sOut2.innerHTML=row(T('المقياس','Scale'),'1 : '+Math.round(S).toLocaleString('en-US'))}
    [sS,sM,sMu].forEach(function(i){i.addEventListener('input',runS);i.addEventListener('change',runS)});runS();
    [sG,sGu,sM2].forEach(function(i){i.addEventListener('input',runS2);i.addEventListener('change',runS2)});runS2();
  });
})();

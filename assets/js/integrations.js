/* Booking links, newsletter provider, privacy-friendly analytics, and live (Firebase) content reader */
(function(){
  'use strict';
  var C=window.BB_CONFIG||{};
  var WA='https://wa.me/966562495853?text='+encodeURIComponent(document.documentElement.lang==='en'?'Hello Eng. Baha, I would like to book a short consultation call about a project.':'مرحبًا م. بهاء، أرغب بحجز موعد استشارة قصيرة لمناقشة مشروع.');
  function okUrl(u,re){return typeof u==='string'&&re.test(u)}

  /* Booking */
  var booking=okUrl(C.booking,/^https:\/\/(calendly\.com|cal\.com|app\.cal\.com)\/[^\s"'<>]+$/)?C.booking:WA;
  function wireBooking(){document.querySelectorAll('[data-booking]').forEach(function(a){a.href=booking;a.target='_blank';a.rel='noopener'})}
  /* links added later (e.g. by the assistant) */
  document.addEventListener('click',function(e){var a=e.target.closest('[data-booking-link]');if(!a)return;e.preventDefault();window.open(booking,'_blank','noopener')});

  /* Newsletter */
  function wireNewsletter(){
    if(!okUrl(C.newsletter,/^https:\/\/(buttondown\.com|buttondown\.email|assets\.mailerlite\.com)\/[^\s"'<>]+$/))return;
    document.querySelectorAll('form.nl').forEach(function(f){
      f.action=C.newsletter;f.method='post';f.target='_blank';f.setAttribute('data-live','1');
      var i=f.querySelector('input[type=email]');if(i){i.name='email';i.required=true}
    });
  }

  /* Analytics (GoatCounter) */
  if(okUrl(C.analytics,/^https:\/\/[a-z0-9-]+\.goatcounter\.com\/count$/)){
    var s=document.createElement('script');s.async=true;s.src='https://gc.zgo.at/count.js';s.setAttribute('data-goatcounter',C.analytics);document.head.appendChild(s);
  }

  /* Lead capture: adds context to a form submission, counts it in GoatCounter, and,
     when BB_CONFIG.leads holds a Google Apps Script web-app URL, sends a copy there
     (it writes the lead to a Google Sheet and sends the notifications). */
  var LEADS=okUrl(C.leads,/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/)?C.leads:'';
  try{
    if(!sessionStorage.getItem('bb_landing'))sessionStorage.setItem('bb_landing',location.pathname+location.search);
    if(!sessionStorage.getItem('bb_ref')&&document.referrer&&document.referrer.indexOf(location.host)<0)sessionStorage.setItem('bb_ref',document.referrer);
  }catch(e){}
  window.BB_lead=function(fd,kind){
    var q=new URLSearchParams(location.search),ss={};
    try{ss={landing:sessionStorage.getItem('bb_landing')||'',ref:sessionStorage.getItem('bb_ref')||''}}catch(e){}
    fd.set('lead_type',kind);
    fd.set('page',location.pathname);
    fd.set('landing_page',ss.landing||'');
    fd.set('referrer',ss.ref||document.referrer||'');
    ['utm_source','utm_medium','utm_campaign'].forEach(function(k){if(q.get(k))fd.set(k,q.get(k))});
    if(!fd.get('language'))fd.set('language',document.documentElement.lang||'ar');
    if(window.goatcounter&&window.goatcounter.count){try{window.goatcounter.count({path:'lead-'+kind,title:'Lead: '+kind,event:true})}catch(e){}}
    if(LEADS&&!fd.get('_gotcha')){
      var body=new URLSearchParams();fd.forEach(function(v,k){if(typeof v==='string')body.append(k,v)});
      fetch(LEADS,{method:'POST',mode:'no-cors',body:body}).catch(function(){});
    }
    return fd;
  };

  /* Live content from Firebase (public read). Returns a Promise of an array/object or null. */
  var FB=((window.BB_CONTENT||{})._fbUrl||'').trim();
  window.bbLive=function(path){
    if(!/^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.(firebaseio\.com|firebasedatabase\.app)\/?$/.test(FB))return Promise.resolve(null);
    return fetch(FB.replace(/\/+$/,'')+'/content/'+path+'.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).catch(function(){return null});
  };
  window.bbLiveList=function(path){return window.bbLive(path).then(function(d){if(!d)return [];return Object.keys(d).map(function(k){var o=d[k];if(o&&typeof o==='object')o._key=k;return o}).filter(Boolean)})};

  /* CV: when a CV was uploaded from the admin panel (Firebase content/cv), every CV button downloads it;
     otherwise the static file in assets/cv/ is used. */
  var CV_NAME='Baha-Aldeen-Baniyounes-CV.pdf';
  function cvLinks(){return document.querySelectorAll('a[href*="assets/cv/"]')}
  function wireCv(){
    if(!cvLinks().length)return;
    window.bbLive('cv/meta').then(function(m){
      if(!m||!m.v)return;
      window.BB_CV_LIVE=String(m.v);
      cvLinks().forEach(function(a){a.setAttribute('data-cv-live','1')});
    });
  }
  function saveBlob(blob,name){
    var url=URL.createObjectURL(blob),d=document.createElement('a');
    d.href=url;d.download=name;document.body.appendChild(d);d.click();d.remove();
    setTimeout(function(){URL.revokeObjectURL(url)},4000);
  }
  document.addEventListener('click',function(e){
    var a=e.target.closest('a[href*="assets/cv/"]');
    if(!a||!window.BB_CV_LIVE)return;
    e.preventDefault();
    window.bbLive('cv/file').then(function(f){
      var b64=f&&typeof f.data==='string'?f.data:'';
      if(b64.indexOf('JVBER')!==0){window.BB_CV_LIVE='';a.click();return}   /* not a PDF: fall back to the static file */
      var bin=atob(b64),u=new Uint8Array(bin.length);
      for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
      saveBlob(new Blob([u],{type:'application/pdf'}),CV_NAME);
    });
  });

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){wireBooking();wireNewsletter();wireCv()});else{wireBooking();wireNewsletter();wireCv()}
})();

/* Baha Bani Younes — GeoAI Lab · site.js */
(function(){
  'use strict';
  var root=document.documentElement;
  var EN=root.lang==='en';function T(ar,en){return EN?en:ar}
  var store={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

  /* Theme */
  var saved=store.get('bb-theme');
  if(saved==='dark'||saved==='light')root.setAttribute('data-theme',saved);
  function isDark(){var t=root.getAttribute('data-theme');if(t)return t==='dark';return window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches}
  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-theme-toggle]');if(!b)return;
    var next=isDark()?'light':'dark';root.setAttribute('data-theme',next);store.set('bb-theme',next);
  });

  /* Toast */
  var toastEl;
  function toast(msg){
    if(!toastEl){toastEl=document.createElement('div');toastEl.className='toast';toastEl.setAttribute('role','status');document.body.appendChild(toastEl)}
    toastEl.textContent=msg;toastEl.classList.add('show');clearTimeout(toastEl._t);toastEl._t=setTimeout(function(){toastEl.classList.remove('show')},2200);
  }
  window.bbToast=toast;
  function copyText(t){
    if(navigator.clipboard&&window.isSecureContext){return navigator.clipboard.writeText(t)}
    return new Promise(function(res){var ta=document.createElement('textarea');ta.value=t;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(e){}document.body.removeChild(ta);res()});
  }
  window.bbCopy=copyText;

  document.addEventListener('DOMContentLoaded',function(){
    /* Header */
    var hdr=document.querySelector('.hdr');
    function onScroll(){
      var y=window.scrollY;
      if(hdr&&!hdr.classList.contains('always'))hdr.classList.toggle('solid',y>30);
      var tt=document.querySelector('.to-top');if(tt)tt.classList.toggle('show',y>900);
      var pg=document.querySelector('.progress i');
      if(pg){var art=document.querySelector('.prose');if(art){var r=art.getBoundingClientRect();var tot=art.offsetHeight-window.innerHeight;var p=Math.min(Math.max(-r.top/(tot||1),0),1);pg.style.width=(p*100)+'%'}}
    }
    window.addEventListener('scroll',onScroll,{passive:true});onScroll();

    /* Mobile nav */
    var mb=document.querySelector('[data-menu]'),nav=document.querySelector('.nav');
    if(mb&&nav){
      mb.addEventListener('click',function(){var o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o)});
      nav.addEventListener('click',function(e){if(e.target.closest('a')){nav.classList.remove('open');mb.setAttribute('aria-expanded','false')}});
    }

    /* Knowledge dropdown (click/keyboard; hover handled in CSS on desktop) */
    document.querySelectorAll('.nav-dd').forEach(function(dd){
      var bt=dd.querySelector('.nav-dt');
      function set(o){dd.classList.toggle('open',o);bt.setAttribute('aria-expanded',o?'true':'false')}
      bt.addEventListener('click',function(e){e.stopPropagation();set(!dd.classList.contains('open'))});
      dd.addEventListener('keydown',function(e){if(e.key==='Escape'){set(false);bt.focus()}});
      document.addEventListener('click',function(e){if(!dd.contains(e.target))set(false)});
    });

    /* Reveal */
    var rvs=document.querySelectorAll('.rv');
    if('IntersectionObserver' in window){
      var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.08,rootMargin:'0px 0px -40px 0px'});
      rvs.forEach(function(el){var sib=el.parentElement?Array.prototype.indexOf.call(el.parentElement.children,el):0;el.style.transitionDelay=Math.min(sib%4,3)*80+'ms';io.observe(el)});
      var so=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');so.unobserve(x.target)}})},{threshold:.3});
      document.querySelectorAll('.skill').forEach(function(s){so.observe(s)});
      var co=new IntersectionObserver(function(es){es.forEach(function(x){if(!x.isIntersecting)return;var el=x.target,to=parseFloat(el.dataset.count),d=1600,s=performance.now();
        (function st(n){var p=Math.min((n-s)/d,1),e=1-Math.pow(1-p,3);el.textContent=Math.round(e*to);if(p<1)requestAnimationFrame(st)})(s);co.unobserve(el)})},{threshold:.5});
      document.querySelectorAll('[data-count]').forEach(function(c){co.observe(c)});
    }else{rvs.forEach(function(el){el.classList.add('in')});document.querySelectorAll('.skill').forEach(function(s){s.classList.add('in')})}

    /* Auto TOC + scrollspy */
    var heads=document.querySelectorAll('.prose h2[id]');
    var tocs=document.querySelectorAll('[data-toc]');
    if(heads.length&&tocs.length){
      tocs.forEach(function(t){
        heads.forEach(function(h){var li=document.createElement('li');var a=document.createElement('a');a.href='#'+h.id;var c=h.cloneNode(true);var n=c.querySelector('.num');if(n)n.remove();a.textContent=c.textContent.trim();li.appendChild(a);t.appendChild(li)});
      });
      var links=document.querySelectorAll('[data-toc] a');
      var spy=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){links.forEach(function(l){l.classList.toggle('on',l.getAttribute('href')==='#'+x.target.id)})}})},{rootMargin:'-20% 0px -70% 0px'});
      heads.forEach(function(h){spy.observe(h)});
    }

    /* Copy buttons */
    document.addEventListener('click',function(e){
      var b=e.target.closest('[data-copy]');if(!b)return;
      var sel=b.getAttribute('data-copy'),txt;
      if(sel==='url')txt=location.href;else if(sel==='text')txt=b.getAttribute('data-text');else{var el=document.querySelector(sel);txt=el?el.innerText:''}
      copyText(txt).then(function(){toast(b.getAttribute('data-msg')||T('تم النسخ ✓','Copied ✓'))});
    });
    document.querySelectorAll('.code').forEach(function(c){
      var btn=c.querySelector('.code-h button'),pre=c.querySelector('pre');
      if(btn&&pre)btn.addEventListener('click',function(){copyText(pre.innerText).then(function(){btn.textContent='Copied ✓';setTimeout(function(){btn.textContent='Copy'},1600)})});
    });

    /* Native share */
    document.querySelectorAll('[data-share]').forEach(function(b){
      b.addEventListener('click',function(){
        if(navigator.share){navigator.share({title:document.title,url:location.href}).catch(function(){})}
        else copyText(location.href).then(function(){toast(T('تم نسخ رابط الصفحة ✓','Page link copied ✓'))});
      });
    });

    /* Print buttons (no inline handlers — CSP) */
    document.querySelectorAll('[data-print]').forEach(function(b){b.addEventListener('click',function(){window.print()})});

    /* To top */
    var tt=document.querySelector('.to-top');if(tt)tt.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'})});

    /* Pipeline infographic: cycle active stage */
    var pipe=document.getElementById('pipe');
    if(pipe){var pst=pipe.querySelectorAll('.ps'),pi=0,ph=false;
      pipe.addEventListener('mouseenter',function(){ph=true});pipe.addEventListener('mouseleave',function(){ph=false});
      setInterval(function(){if(ph||document.hidden)return;pst.forEach(function(s,i){s.classList.toggle('on',i===pi)});pi=(pi+1)%pst.length},1500);}

    /* Year */
    document.querySelectorAll('[data-year]').forEach(function(y){y.textContent=new Date().getFullYear()});

    /* Newsletter → mailto (no fake success) */
    document.querySelectorAll('form.nl').forEach(function(f){
      f.addEventListener('submit',function(e){var em=f.querySelector('input').value.trim();
        if(f.getAttribute('data-live')&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){setTimeout(function(){toast(T('تم فتح صفحة تأكيد الاشتراك ✓','Subscription confirmation opened ✓'))},300);return}
        e.preventDefault();
        if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){toast(T('أدخل بريدًا إلكترونيًا صحيحًا','Please enter a valid email address'));return}
        location.href='mailto:'+(window.BB_EMAIL||'bahaaldeeneyad@gmail.com')+'?subject='+encodeURIComponent('طلب اشتراك في النشرة العلمية')+'&body='+encodeURIComponent('أرغب بالاشتراك في نشرة المقالات والأبحاث.\nبريدي: '+em);
      });
    });

    /* Contact form */
    var form=document.getElementById('cform');
    if(form){
      var st=document.getElementById('f-status'),btn=form.querySelector('button[type=submit]');
      var re=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      function chk(name,ok){var f=form.querySelector('[name='+name+']').closest('.fld');f.classList.toggle('bad',!ok);return ok}
      form.querySelectorAll('input,textarea').forEach(function(i){i.addEventListener('input',function(){var f=i.closest('.fld');if(f)f.classList.remove('bad')})});
      function mailto(){var n=form.name.value.trim(),m=form.email.value.trim(),t=form.message.value.trim(),s=form.topic?form.topic.value:'';
        return 'mailto:'+(window.BB_EMAIL||'bahaaldeeneyad@gmail.com')+'?subject='+encodeURIComponent('استفسار من الموقع — '+(s||'')+' — '+(n||'زائر'))+'&body='+encodeURIComponent('الاسم: '+n+'\nالبريد: '+m+'\n\n'+t)}
      form.addEventListener('submit',function(e){
        e.preventDefault();st.className='f-status';
        var a=chk('name',form.name.value.trim().length>=2),b=chk('email',re.test(form.email.value.trim())),c=chk('message',form.message.value.trim().length>=10);
        if(!(a&&b&&c)){var first=form.querySelector('.fld.bad input,.fld.bad textarea');if(first)first.focus();return}
        btn.disabled=true;var lbl=btn.innerHTML;btn.textContent=T('جارٍ الإرسال…','Sending…');
        var fd=new FormData(form);if(window.BB_lead)window.BB_lead(fd,'contact');
        fetch(form.action,{method:'POST',body:fd,headers:{Accept:'application/json'}}).then(function(r){
          if(r.ok){st.className='f-status ok';var fn=form.name.value.trim().split(' ')[0].replace(/[<>&"]/g,'');st.innerHTML=T('✓ وصلت رسالتك بنجاح، شكرًا '+fn+'! سأرد عليك خلال 24–48 ساعة عمل. للأمور العاجلة: <a href="https://wa.me/966562495853" target="_blank" rel="noopener">راسلني على واتساب</a>.','✓ Message received — thank you, '+fn+'! I usually reply within 24–48 working hours. For anything urgent: <a href="https://wa.me/966562495853" target="_blank" rel="noopener">WhatsApp</a>.');form.reset()}
          else{st.className='f-status no';st.innerHTML=T('تعذّر الإرسال عبر النموذج (خطأ '+r.status+'). <a href="'+mailto()+'">أرسلها عبر البريد مباشرة ←</a>','The form could not be sent (error '+r.status+'). <a href="'+mailto()+'">Send it by email instead →</a>')}
        }).catch(function(){st.className='f-status no';st.innerHTML=T('تعذّر الاتصال بخادم الاستقبال. <a href="'+mailto()+'">أرسلها عبر البريد مباشرة ←</a>','Could not reach the form server. <a href="'+mailto()+'">Send it by email instead →</a>')})
        .finally(function(){btn.disabled=false;btn.innerHTML=lbl});
      });
    }
  });
})();

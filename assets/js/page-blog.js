/* Page script for blog.html (moved out of inline <script> for CSP) */
(function(){
  var cards=[].slice.call(document.querySelectorAll('#blist .card')),cat='',q='';
  function f(){var n=0;cards.forEach(function(c){var ok=(!cat||c.dataset.c===cat)&&(!q||c.textContent.toLowerCase().indexOf(q)>-1);c.style.display=ok?'':'none';if(ok)n++});document.getElementById('bempty').classList.toggle('show',!n)}
  document.getElementById('bcats').addEventListener('click',function(e){var b=e.target.closest('.fchip');if(!b)return;this.querySelectorAll('.fchip').forEach(function(x){x.classList.remove('on')});b.classList.add('on');cat=b.dataset.c;f()});
  document.getElementById('bq').addEventListener('input',function(){q=this.value.trim().toLowerCase();f()});
})();

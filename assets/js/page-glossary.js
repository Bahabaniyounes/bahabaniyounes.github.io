/* Page script for glossary.html (moved out of inline <script> for CSP) */
(function(){var EN=document.documentElement.lang==='en';function T(a,e){return EN?e:a}
var items=[].slice.call(document.querySelectorAll('#glist .gl-i')),c=document.getElementById('gcount');
function f(q){var n=0;items.forEach(function(i){var ok=!q||i.textContent.toLowerCase().indexOf(q)>-1;i.style.display=ok?'':'none';if(ok)n++});c.textContent=T('عرض '+n+' من '+items.length+' مصطلحًا','Showing '+n+' of '+items.length+' terms');document.getElementById('gempty').classList.toggle('show',!n)}
document.getElementById('gq').addEventListener('input',function(){f(this.value.trim().toLowerCase())});f('');})();

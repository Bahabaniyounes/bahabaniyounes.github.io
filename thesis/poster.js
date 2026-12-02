(function(){
  const lo=.75,hi=1,x0=40,y0=168,h=150,y=v=>y0-(v-lo)/(hi-lo)*h;let s="";
  [.75,.8,.85,.9,.95,1].forEach(v=>{s+=`<line x1="${x0}" x2="296" y1="${y(v)}" y2="${y(v)}" stroke="#cdd4ce"/><text x="${x0-6}" y="${y(v)+4}" text-anchor="end">${v.toFixed(2)}</text>`});
  [["10 m",[["SVM",.836,"#15211d"],["RF",.845,"#17616a"]]],["3 m",[["SVM",.936,"#15211d"],["RF",.926,"#17616a"]]]].forEach(([g,b],gi)=>{const gx=x0+14+gi*124;b.forEach(([n,v,c],bi)=>{const bx=gx+bi*52,by=y(v);s+=`<rect x="${bx}" y="${by}" width="44" height="${y0-by}" fill="${c}"/><text class="lbl" x="${bx+22}" y="${by-5}" text-anchor="middle">${v.toFixed(3)}</text><text x="${bx+22}" y="${y0+14}" text-anchor="middle">${n}</text>`});s+=`<text class="lbl" x="${gx+48}" y="${y0+30}" text-anchor="middle">${g}</text>`});
  s+=`<line x1="${x0}" x2="296" y1="${y0}" y2="${y0}" stroke="#15211d"/>`;document.getElementById("auc").innerHTML=s;
  const cols=["var(--vl)","var(--l)","var(--m)","var(--h)","var(--vh)"];
  const D=[["SVM 3 m",[57.02,19.57,14.11,7.35,1.89]],["RF 3 m",[67.69,7.73,15.87,6.66,2.00]],["SVM 10 m",[62.14,14.92,14.49,6.67,1.75]],["RF 10 m",[66.35,12.27,12.96,6.42,1.95]]];
  document.getElementById("stacks").innerHTML=D.map(([n,d])=>`<div class="stackrow"><span>${n}</span><div class="s">${d.map((v,i)=>`<i style="flex-basis:${v}%;background:${cols[i]}"></i>`).join("")}</div><span class="c">${(d[2]+d[3]+d[4]).toFixed(1)}%</span></div>`).join("");
  const sc=document.getElementById("scaler"),fr=document.getElementById("frame");
  function fit(){if(matchMedia("print").matches)return;const k=Math.min(1,fr.clientWidth/1682);sc.style.transform=`scale(${k})`;fr.style.height=(2378*k)+"px"}
  addEventListener("resize",fit);fit();
})();

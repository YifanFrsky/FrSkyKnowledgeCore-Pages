'use strict';
const $=s=>document.querySelector(s);
const chapters=Array.from(document.querySelectorAll('section'));
const search=$('#filter'),hits=$('#hits'),dialog=$('dialog');
const norm=t=>t.toLowerCase().normalize('NFKC').replace(/[-−–]/g,'-').replace(/\s+/g,' ').trim();
function find(){
  const term=norm(search.value);
  hits.replaceChildren();
  chapters.forEach((s,i)=>{
    if(!norm(s.textContent).includes(term))return;
    const a=document.createElement('a');
    a.href='#'+s.id;
    a.textContent=String(i+1).padStart(2,'0')+' · '+s.querySelector('h1,h2').textContent;
    a.onclick=()=>{hits.hidden=true;search.blur()};
    hits.append(a);
  });
  if(!hits.childElementCount) hits.textContent='No matching topic. Try Aileron or 09:05.';
  hits.hidden=false;
}
search.addEventListener('input',find);
search.addEventListener('focus',find);
search.onkeydown=e=>{
  if(e.key==='Enter')hits.querySelector('a')?.click();
  if(e.key==='Escape'){hits.hidden=true;search.blur()}
};
document.addEventListener('click',e=>{if(!e.target.closest('.search'))hits.hidden=true});
$('#print').onclick=()=>window.print();
document.querySelectorAll('figure a').forEach(a=>a.onclick=e=>{
  if(e.ctrlKey||e.shiftKey||e.metaKey||!dialog.showModal)return;
  e.preventDefault();
  const src=a.firstElementChild;
  dialog.querySelector('img').src=src.src;
  dialog.querySelector('img').alt=dialog.querySelector('p').textContent=src.alt;
  dialog.showModal();
});
dialog.querySelector('button').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
const points=[[1, "21:39:18.030", 0, "7.50", "0", "-1", "1", "0", "0"], [2, "21:39:18.290", 260, "7.50", "0", "1", "1", "0", "0"], [3, "21:39:18.550", 520, "7.50", "0", "1", "1", "0", "0"], [4, "21:39:18.810", 780, "7.50", "0", "1", "1", "0", "0"], [5, "21:39:19.070", 1040, "7.50", "0", "1", "1", "0", "0"], [6, "21:39:19.330", 1300, "7.50", "0", "1", "1", "0", "0"], [7, "21:39:19.590", 1560, "7.50", "0", "1", "1", "0", "0"], [8, "21:39:19.850", 1820, "7.50", "0", "1", "1", "0", "0"], [9, "21:39:20.110", 2080, "7.50", "0", "1", "1", "0", "0"], [10, "21:39:20.380", 2350, "7.50", "0", "1", "1", "0", "0"], [11, "21:39:20.640", 2610, "7.50", "0", "1", "1", "0", "0"], [12, "21:39:20.910", 2880, "7.50", "0", "1", "1", "0", "0"], [13, "21:39:21.170", 3140, "7.50", "0", "1", "1", "0", "0"], [14, "21:39:21.430", 3400, "7.50", "0", "1", "1", "0", "0"], [15, "21:39:21.690", 3660, "7.50", "0", "1", "1", "0", "0"], [16, "21:39:21.950", 3920, "7.50", "0", "1", "1", "0", "0"], [17, "21:39:22.210", 4180, "7.50", "0", "1", "1", "0", "0"], [18, "21:39:22.470", 4440, "7.50", "-1024", "0", "1", "0", "1024"], [19, "21:39:22.740", 4710, "7.50", "0", "0", "1", "0", "0"], [20, "21:39:23.010", 4980, "7.50", "0", "-1", "1", "0", "0"], [21, "21:39:23.280", 5250, "7.50", "0", "-1", "1", "0", "0"], [22, "21:39:23.540", 5510, "7.50", "0", "-1", "1", "0", "0"], [23, "21:39:23.800", 5770, "7.50", "0", "-1", "1", "0", "0"], [24, "21:39:24.060", 6030, "7.50", "0", "-1", "1", "0", "0"], [25, "21:39:24.320", 6290, "7.50", "0", "-1", "1", "0", "0"], [26, "21:39:24.580", 6550, "7.50", "0", "-1", "1", "0", "0"], [27, "21:39:24.850", 6820, "7.50", "0", "-1", "1", "0", "0"], [28, "21:39:25.110", 7080, "7.50", "0", "-1", "1", "0", "0"], [29, "21:39:25.370", 7340, "7.50", "0", "-1", "1", "0", "0"], [30, "21:39:25.640", 7610, "7.50", "0", "-1", "1", "0", "0"], [31, "21:39:25.900", 7870, "7.50", "0", "-1", "1", "0", "0"], [32, "21:39:26.170", 8140, "7.50", "0", "-1", "1", "0", "0"], [33, "21:39:26.430", 8400, "7.50", "0", "-1", "1", "0", "0"], [34, "21:39:26.690", 8660, "7.50", "0", "1", "1", "0", "0"]];
const slider=$('#sample');
function showSample(){
 const [n,time,ms,v,ail,sa,sb,pot,ch]=points[Number(slider.value)-1];
 $('#result').textContent='Sample '+n+' · '+time+' · '+(ms/1000).toFixed(2)+' s · Aileron '+ail+' · CH1 '+ch+' · SA '+sa;
}
slider.addEventListener('input',showSample);
$('#reset').onclick=()=>{slider.value='18';showSample()};
showSample();

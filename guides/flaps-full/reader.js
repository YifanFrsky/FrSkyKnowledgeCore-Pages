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
  if(!hits.childElementCount) hits.textContent='No matching topic. Try a mode name or 08:58.';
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
const fields = [...document.querySelectorAll('#lab input')];
function calculate() {
  const [base, half, full] = fields.map(input => {
    input.nextElementSibling.value = input.value;
    return Number(input.value);
  });
  $('#result').textContent = 'Effective trim · ' + [base,base+half,base+half+full].join(' → ');
}
fields.forEach(input => input.addEventListener('input', calculate));
$('#reset').onclick = () => {
  fields.forEach(input => { input.value = input.defaultValue; });
  calculate();
};
calculate();

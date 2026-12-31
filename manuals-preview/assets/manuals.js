'use strict';
(()=>{
const by=id=>document.getElementById(id),all=(sel,el=document)=>[...el.querySelectorAll(sel)];
const home=by("library"), notes=by("notes"), field=by("find"), results=by("results"), drawer=by("drawer"), viewer=by("viewer");
const readers=all("article.reader"),single=document.body.dataset.single, initialTitle=document.title;
let active=null,term="",stamp=0;
const normalize=t=>t.toLowerCase().normalize("NFKC").replace(/[^\p{L}\p{N}]+/gu,"");
const spans=s=>s.split(/\s+/u).map(normalize).filter(Boolean);
const records=readers.flatMap(article=>all(".chapter,.related",article).map(ch=>{
 const title=ch.dataset.title;
 const a=article.dataset;
 const tags=normalize(a.name+" "+a.code+" "+title);
 const textParts=all(".reading h3,.scope p,.scope tbody tr,.reading li,.body p,.note p,.warning p,.tbl caption,.tbl tr,figcaption,.review,.scopebar,.layer pre,.rk-topic,.rk-group>h3,.rk-group>p,.rk-history,.rk-prods,.rk-manuals",ch).map(el=>{
  const topic=el.matches(".rk-topic"), group=el.matches(".rk-prods,.rk-history");
  const label=topic?el.querySelector("h4").textContent:"";
  const fields=topic?all(".rk-source,.rk-actions a",el)
              :group?all("b,strong,span,a",el)
              :el.matches("tr,.review,.rk-manuals")?[...el.children]:[el];
  const text=fields.map(v=>v.textContent.trim()).filter(Boolean).join(" · ").replace(/\s+/g," ");
  return {el,text,label,key:normalize(label+" "+text)};
 });
 return {ch,article,title,tags,related:ch.matches(".related"),name:a.name,code:a.code,number:ch.dataset.page,parts:textParts,key:tags+" "+textParts.map(p=>p.key).join(" ")};
}));
function el(tag,msg,cl=""){const a=document.createElement(tag);a.className=cl;a.textContent=msg;return a}
function pick(str,needles){
 const lower=str.toLowerCase();
 const pos=needles.map(k=>lower.indexOf(k)).filter(n=>n>=0).sort((a,b)=>a-b)[0]||0;
 const off=Math.max(0,pos-64);
 return (off?"…":"")+str.slice(off,off+195)+(str.length>off+195?"…":"");
}
function highlight(root,q){
 const query=q.trim().split(/\s+/).filter(k=>k.length>1).sort((a,b)=>b.length-a.length).slice(0,8);
 if(!query.length)return;
 const regex=new RegExp(query.map(v=>v.replace(/[.*+?^$@"{}()|[\]\\]/g,"\\$&")).join("|"),"ig");
 const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[];
 while(walk.nextNode())nodes.push(walk.currentNode);
 for(const n of nodes){
  const str=n.data;
  if(n.parentElement.closest("button,mark")||!str.trim())continue;
  const list=[...str.matchAll(regex)];
  if(!list.length)continue;
  let cursor=0;const f=document.createDocumentFragment();
  for(const m of list){f.append(str.slice(cursor,m.index),el("mark",m[0]));cursor=m.index+m[0].length}
  f.append(str.slice(cursor));n.replaceWith(f);
 }
}
function clearMarks(){all(".reader mark").forEach(m=>{const p=m.parentNode;m.replaceWith(document.createTextNode(m.textContent));p.normalize()})}
function find(){
 const q=field.value.trim().slice(0,180),terms=spans(q),whole=normalize(q);
 term=q;
 by("starting").hidden=!!terms.length;results.hidden=!terms.length;
 results.textContent="";
 if(!terms.length)return;
 const matches=[];
 for(const x of records){
  if(!terms.every(t=>x.key.includes(t))&&!x.key.includes(whole))continue;
  let score=0,best=null;
  if(x.related&&terms.every(t=>normalize(x.name+x.code).includes(t)))continue;
  const focus=terms.filter(t=>!normalize(x.name+x.code).includes(t));
  for(const p of x.parts){
   const n=focus.filter(t=>p.key.includes(t)).length;
   const rank=(p.key.includes(whole)?90:0)+n*15+(n&&p.el.tagName!=="PRE"?30:0)+(n&&p.el.tagName==="H3"?20:0);
   if(rank>score){best=p;score=rank}
  }
  if(x.tags.includes(whole))score+=60;
  if(x.number==="1")score+=3;
  if(x.related)score-=8;
  matches.push({x,best,score});
 }
 matches.sort((a,b)=>b.score-a.score);
 const line=el("div","","line");
 line.append(el("small",matches.length+" matching "+(matches.length===1?"page":"pages")));
 const clear=el("button","Clear search");clear.onclick=()=>{field.value="";find();field.focus()};
 line.append(clear);results.append(line);
 if(!matches.length){results.append(el("p","No matches. Try a shorter term, a different spelling or a model name.","hint"));return}
 for(const {x,best} of matches){
  const a=el("a","","hit"), target=best?.el.closest("[id]");
  a.href="#"+((best?.el.tagName==="PRE"?x.ch:target)?.id||x.ch.id);
  a.dataset.match=x.ch.id;
  const short=el("small",x.name+(x.related?"   /   Related Knowledge":"   /   p. "+x.number)+(best?.el.tagName==="PRE"?"   /   PDF text layer":""));
  const body=el("p",pick(best?.text||(x.ch.querySelector(".reading")||x.ch).textContent,q.toLowerCase().split(/\s+/)));
  a.append(short,el("b",best?.label||(x.related?"Related resources":x.title)),body);
  if(best?.el.tagName==="PRE")a.dataset.raw="true";
  a.addEventListener('click',()=>{if(a.dataset.raw)x.ch.querySelector("details.layer").open=true});
  highlight(a,q);results.append(a);
 }
}
function resize(){
 const img=by("photo"),canvas=by("canvas");
 if(!img.naturalWidth)return;
 const scale=Math.min((canvas.clientWidth-20)/img.naturalWidth,(canvas.clientHeight-18)/img.naturalHeight,1);
 const z=Number(img.dataset.zoom)||1;
 img.style.width=Math.floor(img.naturalWidth*Math.min(scale*z,3))+"px";
 img.style.height="auto";
}
function openPic(btn){
 const p=btn.closest(".chapter"),book=btn.closest("article"),img=by("photo");
 by("imlabel").textContent=book.dataset.name+"   /   p. "+p.dataset.page;
 img.alt=btn.querySelector('img')?.alt||by("imlabel").textContent;
 img.dataset.zoom="1";
 img.onload=resize;
 img.src=typeof source==='function'?source(btn.dataset.pic):btn.dataset.pic;
 viewer.showModal();resize();
 by("canvas").scrollTo(0,0);
}
function changeZoom(v){const img=by("photo");img.dataset.zoom=v?String(Math.max(1,Math.min(10,Number(img.dataset.zoom)*v))):"1";resize()}
by("close").onclick=()=>viewer.close();
by("plus").onclick=()=>changeZoom(1.5);by("minus").onclick=()=>changeZoom(2/3);by("zoom").onclick=()=>changeZoom(0);
by("photo").onclick=()=>changeZoom(Number(by("photo").dataset.zoom)===1?2:0);
by("contents").onclick=()=>{if(!active)return;by("mobnav").innerHTML=active.querySelector('.side').innerHTML;drawer.showModal()};
by("dismiss").onclick=()=>drawer.close();
for(const dlg of [viewer,drawer])dlg.addEventListener("click",ev=>{if(ev.target===dlg)dlg.close()});
function locate(){
 if(!active)return;
 const page=all(".chapter,.end",active).filter(p=>p.getBoundingClientRect().top<155).pop()||active.querySelector(".chapter");
 const toc=active.querySelector("a.toc[href='#"+page.id+"']");
 if(toc&&!toc.classList.contains("here")){
  all("a.here",active).forEach(v=>{v.classList.remove("here");v.removeAttribute("aria-current")});
  toc.classList.add("here");toc.setAttribute("aria-current","location");
  const nav=toc.closest(".side"),r=toc.getBoundingClientRect();
  if(r.bottom>window.innerHeight-15||r.top<75)nav.scrollTop+=r.top-window.innerHeight/2;
 }
}
function route(){
 const id=location.hash.slice(1)||(single?single+"-p1":"library");
 const target=by(id);
 active=target?.closest(".reader")||null;
 document.body.classList.toggle("readingNow",!!active);
 notes.hidden=target!==notes;home.hidden=!!active||target===notes;
 for(const a of readers)a.hidden=a!==active;
 document.title=active?active.dataset.name+" · Digital manuals":target===notes?"Source notes · FrSky":initialTitle;
 if(drawer.open)drawer.close();
 if(viewer.open)viewer.close();
 clearMarks();
 const ch=target?.closest('.chapter,.related');
 if(term&&ch)highlight(ch.querySelector(".reading")||ch,term);
 if(!home.hidden)find();
 const dest=target||home;
 const serial=++stamp;
 requestAnimationFrame(()=>{
  if(serial!==stamp)return;
  if(dest===notes||!home.hidden)window.scrollTo(0,0);
  else{
   const raw=ch?.querySelector('details[open].layer');
   (term&&raw&&target===ch?raw:dest).scrollIntoView({block:'start'});
   locate();
  }
 });
}
function start(){
 if(home.hidden){ location.hash="library";route() }
 requestAnimationFrame(()=>{field.focus();field.select();field.scrollIntoView({block:"center"})});
}
by('searchBtn').onclick=start;
document.addEventListener("click",evt=>{
 const pic=evt.target.closest("[data-pic]");if(pic){openPic(pic);return}
 const a=evt.target.closest("a[href^='#']");
 if(!a||evt.ctrlKey||evt.metaKey)return;
 if(drawer.open)drawer.close();
 if(a.hash===location.hash){evt.preventDefault();route()}
});
document.addEventListener("keydown",evt=>{
 if(viewer.open||drawer.open)return;
 if(evt.key==="/"&&evt.target!==field){evt.preventDefault();start()}
 if(evt.key==="Escape"&&evt.target===field){field.value="";find();field.blur()}
 if(evt.key==="Enter"&&evt.target===field){results.querySelector(".hit")?.click()}
});
field.oninput=find;
window.addEventListener("hashchange",route);
window.addEventListener("resize",()=>{if(viewer.open)resize();locate()});
let scrolling=false;
window.addEventListener("scroll",()=>{if(!scrolling){scrolling=true;requestAnimationFrame(()=>{scrolling=false;locate()})}},{passive:true});
if("scrollRestoration"in history)history.scrollRestoration="manual";
route();
})();

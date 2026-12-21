/* Loaded in the head of every topic page: saved progress, quiz, phone table labels, keyboard focus. */
{
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||"{}")||{}}catch(e){return {}}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
window.SAVE={read,write};
const here=location.pathname.split("/").pop();

/* remember the last topic page opened, for "Continue" on the home page */
addEventListener("DOMContentLoaded",()=>{const f=window.PAGE?.file||here;if(window.PAGE?.home||!f||f=="index.html")return;write("cs-last",{file:f})});

/* On phones each table row becomes a stack, so every cell needs its column's name */
const label=()=>{for(const c of document.querySelectorAll(".stack td:not([data-l])")){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest("table").rows[0].cells[i]?.textContent||""}};
new MutationObserver(label).observe(document,{childList:true,subtree:true});

/* Diagram labels shrink with the picture on narrow screens. Bring any that fall under 11px back up. */
let fitting=0;
const fit=()=>{fitting=0;for(const v of document.querySelectorAll("svg[viewBox]")){const vb=v.viewBox.baseVal,w=v.getBoundingClientRect().width;if(!w||!vb.width)continue;const k=w/vb.width;
 for(const t of v.querySelectorAll("text")){if(!t.dataset.fs)t.dataset.fs=parseFloat(getComputedStyle(t).fontSize);const f=+t.dataset.fs,need=11.2/k;t.style.fontSize=f*k<11?Math.min(need,f*1.35)+"px":""}}};
const askFit=()=>{if(!fitting)fitting=requestAnimationFrame(fit)};
addEventListener("resize",askFit);addEventListener("load",askFit);
new MutationObserver(askFit).observe(document,{childList:true,subtree:true});

/* Many demos redraw themselves after a click, which drops keyboard focus. Put it back on the same control. */
document.addEventListener("click",e=>{
 const b=e.target.closest?.("button");if(!b)return;
 const box=b.parentElement?.closest("[id]"),sel=b.id?"#"+CSS.escape(b.id):null;
 const data=Object.entries(b.dataset).map(([k,v])=>`[data-${k.replace(/[A-Z]/g,c=>"-"+c.toLowerCase())}="${CSS.escape(v)}"]`).join("");
 const n=box?[...box.querySelectorAll("button")].indexOf(b):-1,boxId=box?.id;
 setTimeout(()=>{
  const a=document.activeElement;if(a&&a!==document.body&&a.isConnected&&!a.disabled)return;
  const root=boxId?document.getElementById(boxId):null,all=root?[...root.querySelectorAll("button")]:[];
  let t=(sel&&document.querySelector(sel))||(b.isConnected?b:null)||(data&&root?.querySelector("button"+data))||all[n];
  if(t?.disabled)t=[...(t.parentElement?.querySelectorAll("button")||[])].find(x=>!x.disabled)||all.find(x=>!x.disabled);
  t?.focus({preventScroll:true});
 },0);
},true);

/* Quiz. Q = [question, options, index of the right option, reason]. get() returns the page's state object. */
window.mountQuiz=(Q,get,file)=>{
 const $=id=>document.getElementById(id);if(file&&!window.PAGE?.home)write("cs-last",{file});
 const print=String(Q.reduce((h,q)=>{for(const c of q[0]+q[1].join("|"))h=(h*31+c.charCodeAt(0))|0;return h},7));
 let order,loaded=false;
 const mix=()=>{order=Q.map(q=>{const o=q[1].map((_,j)=>j);for(let j=o.length-1;j>0;j--){const r=Math.floor(Math.random()*(j+1));[o[j],o[r]]=[o[r],o[j]]}return o})};
 mix();
 const save=()=>{const all=read("cs-quiz"),old=all[file]||{},a=get().quiz,n=Object.keys(a).length,r=Q.filter((q,i)=>a[i]===q[2]).length;
  const rec={print,a,of:Q.length};
  if(old.best!=null){rec.best=old.best;rec.bestOf=old.bestOf}
  if(n==Q.length&&(rec.best==null||r/Q.length>=rec.best/rec.bestOf)){rec.best=r;rec.bestOf=Q.length}
  all[file]=rec;write("cs-quiz",all)};
 const score=()=>{const a=get().quiz,n=Object.keys(a).length,r=Q.filter((q,i)=>a[i]===q[2]).length,left=Q.length-n;
  $("score").textContent=`${r} of ${Q.length}`;
  $("scoreMsg").textContent=left?`${left} question${left==1?"":"s"} left.`:r==Q.length?"Perfect score. You're ready for the next topic.":r>=Q.length*.75?"Good job. Look back at any you missed, then move on.":"Worth another look at the examples above, then try again."};
 const mark=(i,a)=>{const box=$("quiz").children[i],q=Q[i];
  box.querySelectorAll(".opts button").forEach(b=>{const j=+b.dataset.o;b.setAttribute("aria-disabled","true");if(j==q[2])b.classList.add("right");else if(j==a)b.classList.add("wrong")});
  box.querySelector(".why").innerHTML=`<b>${a==q[2]?"Correct.":"Not quite."}</b> ${q[3]}`};
 const paint=()=>{
  if(!$("quiz"))return;
  if(!loaded){loaded=true;const s=read("cs-quiz")[file];if(s&&s.print==print&&s.a&&!Object.keys(get().quiz||{}).length)get().quiz=s.a}
  $("quiz").innerHTML=Q.map((q,i)=>`<div class="q" role="group" aria-labelledby="qt${i}"><h3 id="qt${i}">${i+1}. ${q[0]}</h3><div class="opts">${order[i].map(j=>`<button type="button" data-q="${i}" data-o="${j}">${q[1][j]}</button>`).join("")}</div><div class="why" role="status"></div></div>`).join("");
  for(const [i,a] of Object.entries(get().quiz))if(Q[i])mark(+i,a);
  score()};
 $("quiz")?.addEventListener("click",e=>{const b=e.target.closest(".opts button");if(!b)return;const i=+b.dataset.q,s=get();if(s.quiz[i]!==undefined)return;s.quiz[i]=+b.dataset.o;mark(i,s.quiz[i]);score();save()});
 $("qReset")?.addEventListener("click",()=>{get().quiz={};save();mix();paint();$("quiz").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})});
 return paint;
};
}

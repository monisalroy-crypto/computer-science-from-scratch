/* Shared code for every page: site bar, glossary, quiz, stepper, saved state. */
{
const TOPICS=COURSE.TOPICS;
const $=id=>document.getElementById(id);
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const P=window.PAGE||{};
const st={g:null,quiz:{},p:{}};
const file=location.pathname.split("/").pop()||"index.html";

/* glossary */
const GL=P.gl||[];
function showG(id){
 if(!GL.length)return;
 const g=GL.find(x=>x[0]==id)||GL[0];st.g=g[0];
 document.querySelectorAll("#terms button").forEach(b=>{const on=b.dataset.g==g[0];b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)});
 $("gcard").innerHTML=`<h3>${g[1]}</h3><div><b>What it means</b>${g[2]}</div><div><b>Everyday comparison</b>${g[3]}</div><div><b>Examples</b>${g[4]}</div>`;
}
if($("terms")){
 $("terms").innerHTML=GL.map(g=>`<button data-g="${g[0]}">${g[1]}</button>`).join("");
 document.querySelectorAll("#terms button").forEach(b=>b.addEventListener("click",()=>showG(b.dataset.g)));
}
document.addEventListener("click",e=>{const a=e.target.closest("a.term");if(!a||!$("words"))return;e.preventDefault();showG(a.dataset.g);$("words").scrollIntoView({behavior:RM?"auto":"smooth"})});

/* quiz */
const Q=P.quiz||[];
const paintQuiz=window.mountQuiz?mountQuiz(Q,()=>st,P.file||file):()=>{};

/* stepper: steps = array of objects with .t (text); draw(step, i) paints the picture */
const steppers={};
function stepper(id,steps,draw,opt={}){
 const root=$(id);
 root.innerHTML=`<div class="stepno"></div><div class="steptext" aria-live="polite"></div><div class="row"><button data-a="p">Back</button><button class="primary" data-a="n">Next step</button><button data-a="r">Start over</button>${opt.auto?'<button data-a="a">Play</button>':""}</div>`;
 const s={i:0,timer:null};steppers[id]=s;
 const paint=()=>{const k=steps[s.i];root.querySelector(".stepno").textContent=`Step ${s.i+1} of ${steps.length}`;root.querySelector(".steptext").innerHTML=k.t;root.querySelector('[data-a="p"]').disabled=s.i==0;root.querySelector('[data-a="n"]').disabled=s.i==steps.length-1;draw(k,s.i);st.p["step_"+id]=s.i};
 const stop=()=>{clearInterval(s.timer);s.timer=null;const b=root.querySelector('[data-a="a"]');if(b)b.textContent="Play"};
 root.addEventListener("click",e=>{const a=e.target.closest("button")?.dataset.a;if(!a)return;
  if(a=="n"&&s.i<steps.length-1)s.i++;if(a=="p"&&s.i>0)s.i--;if(a=="r"){s.i=0;stop()}
  if(a=="a"){if(s.timer)stop();else{if(s.i==steps.length-1)s.i=0;e.target.textContent="Pause";s.timer=setInterval(()=>{if(s.i<steps.length-1){s.i++;paint()}else stop()},1800)}}
  if(a!="a"&&a!="r")stop();paint()});
 s.paint=paint;s.set=i=>{s.i=Math.max(0,Math.min(steps.length-1,i|0));paint()};
 return s;
}

window.SITE={$,RM,esc,st,stepper,TOPICS,showG,
 boot(pageStart){
  const go=d=>{d=d||{};
   if(d.quiz)st.quiz=d.quiz;if(d.p)st.p=d.p;
   showG(d.g||(GL[0]&&GL[0][0]));
   for(const k in steppers){const v=st.p["step_"+k];steppers[k].set(v||0)}
   pageStart&&pageStart(st.p);paintQuiz();
  };
  window.claude?.hot?.snapshot?.(()=>st);
  window.claude?.hot?.ready?window.claude.hot.ready(go):go(window.claude?.hot?.data??{});
 }};
}

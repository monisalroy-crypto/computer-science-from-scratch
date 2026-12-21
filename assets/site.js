/* Shared code for every page: site bar, glossary, quiz, stepper, saved state. */
{
const TOPICS=[
 ["01-what-is-a-computer.html", "What a computer is", "The big picture: input, processing, memory, output.", "Foundations"],
 ["02-04-math-to-machine.html", "From maths to machine", "Binary, electricity, transistors, logic gates and the CPU, step by step.", "Foundations"],
 ["05-media.html", "Pixels, sound and compression", "How text, pictures and sound become numbers, and how files shrink.", "Foundations"],
 ["06-operating-systems.html", "Operating systems", "How Windows, macOS, Android and Linux run everything else.", "Foundations"],
 ["looking-after.html", "Looking after your computer", "Spec sheets, backups and a calm way to fix things.", "Foundations"],
 ["07-algorithms.html", "Algorithms", "Step-by-step recipes for sorting and searching, and why speed matters.", "Thinking and programming"],
 ["08-programming.html", "Programming basics", "Variables, decisions, loops and functions, with code you can run.", "Thinking and programming"],
 ["10-programming-2.html", "Programming, part 2", "Objects, errors, files, scope and randomness.", "Thinking and programming"],
 ["09-data-structures.html", "Data structures", "Lists, stacks, queues, trees and maps: ways to organise data.", "Thinking and programming"],
 ["12-networks.html", "Networks and the internet", "How a message gets from your phone to a server and back.", "Connected world"],
 ["13-web.html", "How a web page is built", "HTML, CSS and JavaScript: what your browser does with a page.", "Connected world"],
 ["11-json.html", "JSON and data formats", "How programs write data down so other programs can read it.", "Connected world"],
 ["14-databases.html", "Databases", "Where apps keep their data, and how they ask for it with SQL.", "Connected world"],
 ["15-cloud.html", "Cloud computing", "Renting other people's computers: servers, storage and services.", "Connected world"],
 ["16-security.html", "Security", "Passwords, encryption, scams and how to stay safe.", "Connected world"],
 ["apps-talk.html", "How apps talk to each other", "APIs, webhooks, queues and Kafka: how programs pass messages.", "Connected world"],
 ["17-software-dev.html", "Building software", "How teams plan, write, test and ship apps, with Git.", "Building and the bigger picture"],
 ["18-data-analysis.html", "Data analysis", "Turning raw data into answers: cleaning, summarising, charts and honest conclusions.", "Building and the bigger picture"],
 ["19-ai-ml.html", "AI and machine learning", "How computers learn from examples, and how chatbots work.", "Building and the bigger picture"],
 ["tap-pay.html", "What happens when you tap Pay", "One tap, followed from your finger to the bank and back.", "Building and the bigger picture"],
 ["tech-at-work.html", "Technology at work", "The systems almost every organisation runs on, from sensors to sign-in.", "Building and the bigger picture"],
 ["20-big-ideas.html", "Big ideas and history", "The people who invented computing, and what computers can never do.", "Building and the bigger picture"],
 ["21-society.html", "Computers and society", "Privacy, bias, copyright, accessibility and the planet.", "Building and the bigger picture"]
];
try{const M={"18-ai-ml.html":"19-ai-ml.html","19-big-ideas.html":"20-big-ideas.html","20-society.html":"21-society.html","05-operating-systems.html":"06-operating-systems.html","06-algorithms.html":"07-algorithms.html","07-programming.html":"08-programming.html","08-data-structures.html":"09-data-structures.html","09-json.html":"11-json.html","10-networks.html":"12-networks.html","11-databases.html":"14-databases.html","12-cloud.html":"15-cloud.html","13-security.html":"16-security.html","14-software-dev.html":"17-software-dev.html","15-ai-ml.html":"19-ai-ml.html","16-media.html":"05-media.html","17-programming-2.html":"10-programming-2.html","18-web.html":"13-web.html","19-society.html":"21-society.html","20-big-ideas.html":"20-big-ideas.html"};const v=JSON.parse(localStorage.getItem("cs-visited")||"{}");if(!v._v3){const n={_v3:1};for(const k in v){if(k==="_v2"||k==="_v3")continue;const good=TOPICS.some(t=>t[0]===k)&&!M[k];n[good?k:(M[k]||k)]=1}localStorage.setItem("cs-visited",JSON.stringify(n))}}catch(e){}
const $=id=>document.getElementById(id);
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const P=window.PAGE||{};
const st={g:null,quiz:{},p:{}};
const file=location.pathname.split("/").pop()||"index.html";
const idx=TOPICS.findIndex(t=>t[0]==(P.file||file));

/* site bar on every page */
try{const v=JSON.parse(localStorage.getItem("cs-visited")||"{}");if(idx>=0){v[TOPICS[idx][0]]=1;localStorage.setItem("cs-visited",JSON.stringify(v))}}catch(e){}
if(!P.home&&!document.querySelector(".sitebar")){
 const prev=TOPICS[idx-1],next=TOPICS[idx+1];
 const bar=document.createElement("nav");bar.className="sitebar";bar.setAttribute("aria-label","Site");
 bar.innerHTML=`<div class="in"><a class="home" href="index.html">All topics<span class="lg"> (home)</span></a><span class="pn">${prev?`<a href="${prev[0]}">Back<span class="lg">: ${esc(prev[1])}</span></a>`:""}${next?`<a href="${next[0]}">Next<span class="lg">: ${esc(next[1])}</span></a>`:""}</span></div>`;
 document.body.prepend(bar);
}
/* footer */
const ft=$("siteFooter");
if(ft){const next=TOPICS[idx+1];
 ft.innerHTML=`<div class="in"><h2>${next?"Next: "+esc(next[1]):"You reached the end of the path"}</h2><p>${next?esc(next[2]):"You've covered every topic. Go back to any page to review, or retake the quizzes."}</p><div class="row">${next?`<a href="${next[0]}">Go to the next topic</a>`:""}<a href="index.html">Back to all topics</a></div></div>`;}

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

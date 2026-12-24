/* Projects: one program that grows step by step. PROJECT.build(element, {key, lang, steps}) draws it.
   A step: n name, t task, add [[name, starting code]], k [[what to run, what it should give]], h hints, a [[name, answer code]].
   A name is a function's or variable's name (Python), or any text that marks the piece (SQL). A later piece with the same name replaces the earlier one.
   The learner's own code is kept on this device in "cs-proj": done = steps finished at some time, now = those that passed with the code as it is.
   r counts changes to the checks. Give it a higher number when a check becomes stricter: finished steps then wait for a new check.
   v is the version of a project's steps. Give it a higher number when steps move, and old marks are dropped while the code stays. */
{
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const norm=s=>s.replace(/[ \t]+$/gm,"").trim(),CUT="----- check -----";
const LANG={
 py:{same:(a,b,k)=>PY.same(a,b,k),has:(c,n)=>new RegExp(`^(?:def|class) ${n}\\b|^${n} *=`,"m").test(c),
  one:(code,call)=>{const r=PY.run(call?`${code}\nprint("${CUT}")\n${call}`:code,{input:"",echo:false}),last=t=>{const i=t.lastIndexOf(CUT);return norm(call?i<0?"":t.slice(i+CUT.length):t)};return{got:last(r.out),key:last(r.key),err:r.err&&(r.err.type=="Unsupported"?"it uses something this small Python doesn't have":`${r.err.type}${r.err.msg?": "+r.err.msg:""}`)+(r.err.line<=code.split("\n").length&&r.err.type!="Unsupported"?`, line ${r.err.line}`:"")}},
  ed:(el,o)=>PY.mount(el,{...o,label:"Your program",resetLabel:"Undo my changes to this step"})},
 sql:{same:(a,b)=>a===b,has:(c,n)=>c.includes(n),
  one:(code,call)=>{const d=SQL.open(),r=d.run(code);if(r.err)return{got:"",err:`line ${r.err.line}: ${r.err.msg}`};const q=call?d.run(call):r,x=q.results.filter(x=>!x.note).at(-1);return{got:q.err?"refused":x?SQL.text(x):"",none:!call&&!x,tip:r.results.concat(q.results).find(x=>x.tip)?.tip}},
  ed:(el,o)=>{const id="sq"+Math.random().toString(36).slice(2,8);el.classList.add("pyed");el.innerHTML=`<label for="${id}">Your SQL</label><textarea id="${id}" spellcheck="false" autocapitalize="off" autocomplete="off" rows="${o.rows}"></textarea><div class="row"><button type="button" data-a="run">Run</button><button type="button" data-a="undo">Undo my changes to this step</button></div><div class="sqlout" role="status"></div>`;
   const ta=el.querySelector("textarea"),out=el.querySelector(".sqlout");let first=o.code;ta.value=first;const go=()=>{out.innerHTML=SQL.html(SQL.open().run(ta.value))||'<p class="muted">Nothing to run yet.</p>'};
   el.addEventListener("click",e=>{const a=e.target.closest("[data-a]")?.dataset.a;if(a=="run")go();if(a=="undo"){ta.value=first;out.innerHTML="";o.onEdit(first)}});ta.addEventListener("input",()=>o.onEdit(ta.value));ta.addEventListener("keydown",e=>{if(e.key=="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();go()}});
   return{get:()=>ta.value,load:c=>{ta.value=c},run:go}}}};
/* the whole program as it stands after step i, built from the answers */
const answer=(P,i)=>{const m=new Map(P.start||[]);for(const s of P.steps.slice(0,i+1))for(const [n,c] of s.a)m.set(n,c);return[...m.values()].join(P.lang=="sql"?"\n\n":"\n\n\n")+"\n"};
/* does step j still pass, in a program that has reached step top? A later step may replace an earlier one's tests (drops). */
const holds=(P,j,top,code)=>{const L=LANG[P.lang||"py"];return P.steps.slice(j+1,top+1).some(s=>s.drops?.includes(j))||P.steps[j].k.every(([c,w])=>{if(!c)return true;const r=L.one(code,c);return!r.err&&L.same(r.got,w,r.key)})};
const check=(P,i,code)=>{const L=LANG[P.lang||"py"],rows=[];let ok=true;
 for(const [call,want] of P.steps[i].k){const r=L.one(code,call),good=!r.err&&!r.none&&L.same(r.got,want,r.key);ok=ok&&good;rows.push({call,want,good,...r})}
 const old=[];if(ok)for(let j=0;j<i;j++)if(!holds(P,j,i,code))old.push(j+1);
 return{ok:ok&&!old.length,rows,old}};
function build(el,P){const L=LANG[P.lang||"py"],all=()=>SAVE.read("cs-proj"),me=()=>{const x=all()[P.key];if(!x||typeof x.code!="string"||!Array.isArray(x.done))return{code:"",done:[],now:[],at:0};if((x.v||1)!=(P.v||1))return{code:x.code,done:[],now:[],at:0};return{...x,now:Array.isArray(x.now)&&(x.r||1)==(P.r||1)?x.now:[]}};
 const keep=x=>{const a=all();a[P.key]={...me(),...x,v:P.v||1,r:P.r||1};SAVE.write("cs-proj",a)};
 const startOf=i=>{let c=me().code;if(!c.trim())c=(P.start||[]).map(x=>x[1]).join("\n\n\n");for(const [n,x] of P.steps[i].add||[])if(!L.has(c,n))c=c.replace(/\s*$/,"")+(c.trim()?P.lang=="sql"?"\n\n":"\n\n\n":"")+x+"\n";return c};
 let cur=0,ed=null,hint=0,sure=false;
 el.innerHTML=`<p class="muted prN" role="status"></p><div class="ex prB"></div><div class="panel prP"></div>`;const B=el.querySelector(".prB"),N=el.querySelector(".prN"),A=el.querySelector(".prP");
 const count=()=>{const {done:d,now}=me(),stale=d.filter(i=>!now.includes(i));N.textContent=`${now.length} of ${P.steps.length} steps done. `+(stale.length?`Step${stale.length>1?"s":""} ${stale.map(i=>i+1).join(", ")} worked before, but ${stale.length>1?"haven't":"hasn't"} passed since the program or its checks changed. "Check this step" tests all of them again.`:"Your program is saved on this device.");[...B.children].forEach((b,i)=>{b.classList.toggle("on",i==cur);b.classList.toggle("done",now.includes(i));b.classList.toggle("again",stale.includes(i));b.setAttribute("aria-pressed",i==cur)})};
 function open(i){cur=i;hint=0;sure=false;const s=P.steps[i],code=startOf(i);keep({code,at:i});
  A.innerHTML=`<h3>Step ${i+1}. ${s.n}</h3><div class="task">${s.t}</div><div class="edt"></div><div class="row" style="margin-top:14px"><button type="button" class="primary" data-p="check">Check this step</button><button type="button" data-p="hint">Give me a hint</button><button type="button" data-p="ans">Show an answer</button></div><div class="chk" aria-live="polite"></div><div class="hin" aria-live="polite"></div><div class="ans"></div><p style="margin:18px 0 0"><button type="button" data-p="reset">Start the whole project again</button></p>`;
  ed=L.ed(A.querySelector(".edt"),{code,rows:Math.min(26,Math.max(10,code.split("\n").length+2)),quiet:true,onEdit:c=>{const m=me();if(c!=m.code){keep({code:c,now:[]});if(m.now.length)count()}}});count()}
 B.innerHTML=P.steps.map((s,i)=>`<button type="button" data-i="${i}">${i+1}. ${s.n}</button>`).join("");
 B.addEventListener("click",e=>{const b=e.target.closest("button");if(b)open(+b.dataset.i)});
 A.addEventListener("click",e=>{const b=e.target.closest("[data-p]"),a=b?.dataset.p,s=P.steps[cur],q=c=>A.querySelector(c);if(!a)return;
  if(a!="reset"&&sure){sure=false;q('[data-p="reset"]').textContent="Start the whole project again"}
  if(a=="check"){const code=ed.get(),r=check(P,cur,code),had=me().done,d=r.ok&&!had.includes(cur)?[...had,cur].sort((a,b)=>a-b):had,top=Math.max(cur,...d),now=d.filter(j=>j==cur?r.rows.every(x=>x.good):holds(P,j,top,code)),broken=[...new Set([...r.old,...d.filter(j=>j!=cur&&!now.includes(j)).map(j=>j+1)])].sort((a,b)=>a-b);const list=t=>esc(t).replace(/\n/g,"<br>");
   q(".chk").innerHTML=r.rows.map(x=>`<div><b class="${x.good?"ok":"no"}">${x.good?"Pass":"Not yet"}</b> · ${x.call?`<code>${esc(x.call.replace(/^print\((.*)\)$/,"$1"))}</code>`:"The last answer from your SQL"}<br>should give <code>${list(x.want)||"nothing"}</code>${x.good?"":x.err?`<br>but it stopped with <code>${esc(x.err)}</code>`:`<br>but gave <code>${list(x.got.slice(0,400))||"nothing"}</code>${x.tip?`<br>${esc(x.tip)}`:""}`}</div>`).join("")+(broken.length?`<p class="msg"><b class="no">${r.rows.every(x=>x.good)?"This step works, but step":"Step"} ${broken.join(" and ")} ${broken.length>1?"don't":"doesn't"} work any more.</b> Changing one thing and breaking another is normal. It's why programmers keep their old tests.</p>`:"")+(r.ok?`<p class="msg"><span class="ok">Step ${cur+1} works.</span> ${s.w||""} ${cur<P.steps.length-1?`<button type="button" data-p="next">Go to step ${cur+2}</button>`:now.length==P.steps.length?"That was the last step. You built the whole thing. Passing these checks shows that your program works for these examples, not that it's right for every input. What could you try that nobody has checked?":"That was the last step. Some other steps still need a check."}</p>`:"");
   keep({done:d,now});count()}
  if(a=="next"){open(cur+1);B.children[cur].focus()}
  if(a=="hint"){hint=Math.min(hint+1,s.h.length);q(".hin").innerHTML=s.h.slice(0,hint).map((t,i)=>`<p style="margin:6px 0"><b>Hint ${i+1}:</b> ${esc(t)}</p>`).join("")+(hint==s.h.length?'<p class="muted">No more hints.</p>':"")}
  if(a=="ans")q(".ans").innerHTML=`<p><b>One answer for this step.</b> Yours can look different and still be right.</p><pre tabindex="0">${esc(s.a.map(x=>x[1]).join("\n\n"))}</pre><p><button type="button" data-p="use">Replace my program with a working one up to this step</button></p>`;
  if(a=="use"){const c=answer(P,cur);ed.load(c);keep({code:c,now:[]});count();q(".ans").innerHTML='<p class="muted">Your program was replaced. Read it through before you go on.</p>'}
  if(a=="reset"){if(!sure){sure=true;b.textContent="Press again to delete my program and start over"}else{const z=all();delete z[P.key];SAVE.write("cs-proj",z);open(0)}}});
 const at=me().at;open(P.steps[at]?at:0)}

/* "Which would you choose?" L = [question, [[option, 1 good | 0 weaker, what follows from it], ...]] */
function decide(el,L){el.innerHTML=L.map(([q,o],i)=>`<div class="card" style="margin-bottom:14px"><p><b>${i+1}. ${q}</b></p><div class="row">${o.map(([n],j)=>`<button type="button" data-q="${i}" data-o="${j}" aria-pressed="false">${n}</button>`).join("")}</div><div role="status"></div></div>`).join("");
 el.addEventListener("click",e=>{const b=e.target.closest("button[data-q]");if(!b)return;const c=b.closest(".card"),[,good,why]=L[b.dataset.q][1][b.dataset.o];
  for(const x of c.querySelectorAll("button")){x.classList.toggle("on",x==b);x.setAttribute("aria-pressed",x==b)}
  c.querySelector("[role=status]").innerHTML=`<p style="margin:10px 0 0"><span class="${good?"ok":"no"}">${good?"A good fit.":"It has a cost."}</span> ${why}</p>`})}
/* write your own answer, then compare */
function explain(el,q,model){const id="xp"+Math.random().toString(36).slice(2,8);el.innerHTML=`<label for="${id}" style="font-weight:600">${q}</label><textarea id="${id}" rows="4" style="width:100%;margin:8px 0 10px"></textarea><button type="button">Compare with one good answer</button><div role="status"></div>`;
 el.querySelector("button").addEventListener("click",()=>{const n=el.querySelector("textarea").value.trim().split(/\s+/).filter(Boolean).length;el.querySelector("[role=status]").innerHTML=n<8?"<p>Write a sentence or two first. Putting it in your own words is what makes it stick.</p>":`<p style="margin-top:12px"><b>One good answer:</b> ${model}</p><p class="muted">Does yours make the same points? Nobody marks this. What you write isn't saved.</p>`})}
/* a checklist for a version without checks */
function rubric(el,key,L){const a=SAVE.read("cs-proj"),had=a[key+"-list"]||{};el.innerHTML=`<ul class="rub">${L.map((t,i)=>`<li><label><input type="checkbox" data-i="${i}"${had[i]?" checked":""}> <span>${t}</span></label></li>`).join("")}</ul>`;
 el.addEventListener("change",e=>{const a=SAVE.read("cs-proj"),h=a[key+"-list"]||{};h[e.target.dataset.i]=e.target.checked;a[key+"-list"]=h;SAVE.write("cs-proj",a)})}
window.PROJECT={build,decide,explain,rubric,answer,check};
}

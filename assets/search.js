/* Search over every lesson. The list of texts (search-index.js) is loaded only when somebody opens the search,
   and everything happens on the reader's device, so it works offline and nothing is sent anywhere. */
(()=>{
const esc=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const plain=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/['’\-‑]/g,"").replace(/(?<![a-z0-9])a ?\*/g,"astar");
const SKIP=new Set("a an the is are was what whats how do does of to in on for and or with why when who i my me it its can about mean means".split(" "));
const SAME={maths:"math",colour:"color",colours:"color",centre:"center",behaviour:"behavior",programme:"program",mobile:"phone",cellphone:"phone",authorisation:"authorization",organisation:"organization",optimisation:"optimization",virtualisation:"virtualization",normalisation:"normalization"};
/* everyday words and short forms, with what the lessons call them */
const ALSO={virus:["malware"],viruses:["malware"],chatgpt:["chatbot"],llm:["language model"],"2fa":["twostep","mfa","multifactor"],mfa:["twostep"],os:["operating system"],db:["database"],vm:["virtual machine"],ml:["machine learning"],iot:["internet of things"],hacker:["attacker"],hacking:["attack"],excel:["spreadsheet"],login:["sign in","log in"],coding:["code","programming"],website:["web page"],healthcare:["health care"]};
/* For broad words that many lessons mention: the lesson where a beginner should start. It is shown first. */
const START={};
for(const [file,words] of Object.entries({"programs-that-reason.html":"prolog|logic programming","deciding-with-doubt.html":"game theory|hidden markov model|uncertainty","language-design.html":"language design|macro","chip-security.html":"secure boot|tpm|spectre|enclave","virtual-reality.html":"vr|ar|virtual reality|augmented reality|headset","git-together.html":"merge conflict|pull request","decision-trees.html":"decision tree|random forest","under-load.html":"load test|load testing","file-systems.html":"raid|file system|deleted file","pick-a-language.html":"which language|choose a language","01-what-is-a-computer.html":"computer|pc|laptop|cpu|ram|storage","08-programming.html":"python|coding|code|program|programming|programmer","maths-you-use.html":"math","06-operating-systems.html":"windows|mac|macos|os|operating system","12-networks.html":"internet|network|networking|wifi","13-web.html":"web|website|web page|html|css|javascript","14-databases.html":"database|sql","16-security.html":"security|cybersecurity|hacker|hacking|virus|password","18-data-analysis.html":"data|excel|spreadsheet","19-ai-ml.html":"ai|artificial intelligence|machine learning|ml","language-models.html":"chatgpt|chatbot|llm","health.html":"healthcare|health care|health|medicine|hospital","plan-and-play.html":"astar|astar search|astar algorithm","mobile-apps.html":"phone|app|android|iphone","07-algorithms.html":"algorithm","apps-talk.html":"api|kafka","17-software-dev.html":"software|git"}))for(const w of words.split("|"))START[w]=file;
const startFor=ts=>{const q=ts.filter(t=>!/^(learn|start|beginner|beginners|basic|basics|lesson)$/.test(t)).join(" ");return START[q]||START[q.replace(/s$/,"")]};
const rx=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
const B="(?<![a-z0-9])",E="(?![a-z0-9])";
let list=null,vocab=null;

function prepare(){
 list=[];COURSE.TOPICS.forEach((t,i)=>{const d=SEARCH_INDEX[t[0]];if(!d)return;const base={file:t[0],lesson:t[1],no:i+1,part:t[4],pl:plain(t[1])};
  list.push({...base,kind:"lesson",head:t[1],text:t[2]+" "+d.intro,href:t[0],extra:plain(d.more)});
  for(const [id,h,x] of d.parts)list.push({...base,kind:"part",head:h,text:x,href:`${t[0]}#${id}`});
  for(const [k,w,x] of d.words)list.push({...base,kind:"word",head:w,text:x,href:`${t[0]}#word-${k}`})});
 for(const e of list){e.ph=plain(e.head);e.pt=plain(e.text)}
}
/* one searched word: the whole word (or its plural) counts most, the start of a longer word counts less */
function tokens(q){let w=plain(q).replace(/\ba star\b/g,"astar").replace(/\b(two|2)( ?factor| ?step)\b( authentication| login)?/g,"2fa").split(/[^a-z0-9+#]+/).filter(Boolean).map(x=>SAME[x]||x);const c=w.filter(x=>!SKIP.has(x));return[...new Set(c.length?c:w)].slice(0,8)}
function matcher(t){const st=t.length>4&&/ies$/.test(t)?rx(t.slice(0,-3))+"(?:y|ies)":t.length>3&&/[^sui]s$/.test(t)?rx(t.slice(0,-1))+"s?":t.length>2?rx(t)+"(?:s|es)?":rx(t);
 return{t,full:new RegExp(B+(ALSO[t]?`(?:${st}|(?:${ALSO[t].join("|")})s?)`:st)+E,"g"),start:t.length>1?new RegExp(B+rx(t.length>3&&/[^sui]s$/.test(t)?t.slice(0,-1):t)):null}}
const hits=(r,s)=>{r.lastIndex=0;let n=0;while(n<4&&r.exec(s))n++;r.lastIndex=0;return n};
function points(e,ms,q){let sum=0,got=0;
 for(const m of ms){let p=0;
  if(hits(m.full,e.ph))p+=40;else if(m.start?.test(e.ph))p+=18;
  const n=hits(m.full,e.pt);if(n)p+=4+2*n;else if(m.t.length>3&&m.start.test(e.pt))p+=2;
  if(e.kind!="word"&&hits(m.full,e.pl))p+=p?8:0;
  if(!p&&e.extra&&hits(m.full,e.extra))p=1.5;
  if(p)got++;sum+=p}
 if(e.kind=="word"&&sum){const h=e.ph.replace(/s$/,""),w=q.replace(/s$/,"");if(h==w)sum+=120}
 if(e.kind=="lesson"&&e.ph==q)sum+=100;else if(e.kind=="lesson"&&sum>=18*ms.length)sum+=14;
 if(ms.length>1&&(e.ph.includes(q)||e.pt.includes(q)))sum+=25;
 return[sum,got]}
function run(ts,all){const ms=ts.map(matcher),q=ts.join(" ");let r=[];
 for(const e of list){const [s,g]=points(e,ms,q);if(all?g==ms.length:g)r.push({e,s:s+(all?0:g*60)})}
 r.sort((a,b)=>b.s-a.s||a.e.no-b.e.no);
 /* the same word is explained in several lessons: show it once */
 const go=startFor(ts);if(go){const i=r.findIndex(x=>x.e.kind=="lesson"&&x.e.file==go),x=i<0?{e:list.find(e=>e.kind=="lesson"&&e.file==go),s:0}:r.splice(i,1)[0];r.unshift({...x,first:true})}
 const seen=new Set();return r.filter(({e})=>{if(e.kind!="word")return true;if(seen.has(e.ph))return false;seen.add(e.ph);return true})}
function near(t){if(t.length<4)return null;
 if(!vocab){vocab=new Map();for(const e of list)for(const w of (e.ph+" "+e.pt).split(/[^a-z0-9]+/))if(w.length>3)vocab.set(w,(vocab.get(w)||0)+1)}
 const max=t.length>6?2:1;let best=null,score=0;
 for(const [w,n] of vocab){if(Math.abs(w.length-t.length)>max)continue;const d=dist(t,w,max);if(d>max)continue;const s=(d==1?1000:0)+(w[0]==t[0]?200:0)+Math.min(n,150);if(s>score){score=s;best=w}}
 return best}
function dist(a,b,max){let p2,p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];let lo=i;for(let j=1;j<=b.length;j++){let v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]==b[j-1]?0:1));if(i>1&&j>1&&a[i-1]==b[j-2]&&a[i-2]==b[j-1])v=Math.min(v,p2[j-2]+1);c[j]=v;if(v<lo)lo=v}if(lo>max)return 99;p2=p;p=c}return p[b.length]}
function find(q){const ts=tokens(q);if(!ts.length)return{r:[],ts,note:""};
 let r=run(ts,true);if(r.length)return{r,ts,note:""};
 const fixed=ts.map(t=>run([t],true).length?t:near(t)||t);
 if(fixed.join()!=ts.join()){r=run(fixed,true);if(!r.length)r=run(fixed,false);if(r.length)return{r,ts:fixed,note:`Nothing found for "${q.trim()}". Showing "${fixed.join(" ")}" instead.`}}
 if(ts.length>1){r=run(ts,false);if(r.length)return{r,ts,note:"No place has all of these words. These have some of them."}}
 return{r:[],ts,note:""}}

/* the line under a result: the words around the first match, with the matches marked */
function snippet(e,ts){const any=ts.flatMap(t=>[t,...(ALSO[t]||[]).map(x=>x.replace("twostep","two-step")),...(t=="astar"?["a*"]:[])]).map(t=>[...(/[^sui]s$/.test(t)&&t.length>3?t.slice(0,-1):t)].map(rx).join("['’\\-‑]?")).join("|"),r=new RegExp(`(?<![A-Za-z0-9])(?:${any})[a-z]*`,"gi"),s=e.text;
 const m=r.exec(s);r.lastIndex=0;let a=0;if(m&&m.index>70){a=s.lastIndexOf(". ",m.index);a=a>=0&&m.index-a<90?a+2:s.indexOf(" ",m.index-60)+1}
 let c=s.slice(a,a+170);if(a+170<s.length)c=c.slice(0,c.lastIndexOf(" "))+"…";if(a&&s[a-2]!=".")c="…"+c;
 let out="",i=0;for(const x of c.matchAll(r)){out+=esc(c.slice(i,x.index))+`<mark>${esc(x[0])}</mark>`;i=x.index+x[0].length}
 return out+esc(c.slice(i))}

let dlg,inp,res,msg,more,shown=10,last=null,timer=0;
const KIND={word:"Word",part:"Section",lesson:"Lesson"};
function draw(){const q=inp.value;if(!list)return;if(!q.trim()){res.innerHTML="";more.hidden=true;msg.textContent="Type a word, such as kernel, password or Python.";last=null;return}
 last=find(q);const n=last.r.length;
 msg.textContent=n?(last.note?last.note+" ":"")+`${n} result${n==1?"":"s"}.`:`Nothing found for "${q.trim()}". Try one word, or a simpler one.`;
 res.innerHTML=last.r.slice(0,shown).map(({e,first})=>`<li><a href="${esc(e.href)}" data-group="${e.part}"><span class="sk">${first?"Start here":KIND[e.kind]}</span><b>${esc(e.head)}</b><span class="sx">${snippet(e,last.ts)}</span>${e.kind=="lesson"?`<span class="sw">Lesson ${e.no}${COURSE.MINUTES[e.file]?`, about ${COURSE.MINUTES[e.file]} minutes`:""}</span>`:`<span class="sw">Lesson ${e.no}: ${esc(e.lesson)}</span>`}</a></li>`).join("");
 more.hidden=n<=shown}
function build(){
 dlg=document.createElement("dialog");dlg.className="sdlg";dlg.setAttribute("aria-label","Search all lessons");
 dlg.innerHTML=`<form class="sform"><label for="siteQ">Search all lessons</label><div><input type="search" id="siteQ" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search" maxlength="80"><button type="button" class="sclose">Close</button></div></form><div class="sres"><p role="status" class="smsg"></p><ol></ol><button type="button" class="smore" hidden>Show more</button></div>`;
 document.body.append(dlg);inp=dlg.querySelector("input");res=dlg.querySelector("ol");msg=dlg.querySelector(".smsg");more=dlg.querySelector(".smore");
 inp.addEventListener("input",()=>{shown=10;clearTimeout(timer);timer=setTimeout(draw,120)});
 dlg.querySelector("form").addEventListener("submit",e=>{e.preventDefault();clearTimeout(timer);draw();res.querySelector("a")?.focus()});
 more.addEventListener("click",()=>{const k=shown;shown+=20;draw();res.querySelectorAll("a")[k]?.focus()});
 dlg.querySelector(".sclose").addEventListener("click",()=>dlg.close());
 dlg.addEventListener("click",e=>{if(e.target==dlg)dlg.close();else if(e.target.closest("ol a"))setTimeout(()=>dlg.close(),0)});
 dlg.addEventListener("keydown",e=>{if(e.key=="Escape"){e.preventDefault();dlg.close();return}if(e.key!="ArrowDown"&&e.key!="ArrowUp")return;const L=[inp,...res.querySelectorAll("a")],i=L.indexOf(document.activeElement);if(i<0)return;e.preventDefault();L[Math.max(0,Math.min(L.length-1,i+(e.key=="ArrowDown"?1:-1)))].focus()});
}
window.openSearch=()=>{if(!dlg)build();if(dlg.open)return;dlg.showModal();inp.focus();inp.select();
 if(list)return draw();msg.textContent="Loading…";
 const s=document.createElement("script");s.src="assets/search-index.js";s.onload=()=>{prepare();draw()};s.onerror=()=>{s.remove();msg.textContent="The search couldn't be loaded. Check your connection, close this and try again."};document.head.append(s)};
window.SEARCHING={find,ready:()=>!!list};
})();

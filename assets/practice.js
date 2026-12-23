/* Math practice, used by the practice-*.html pages: step-by-step problems with new numbers, and a test.
   Each entry of SKILLS makes one kind of problem. gen(R) returns
   {t: the story, fig: a picture (text, or a function of how many steps are done), s: [steps], f: the test question if it isn't the last step, d: the numbers, for checking}.
   A step is {q, a, hint, why} plus one of: nothing (type a number), f:[names] (type several), o:[options] (choose; a is the index,
   and an option may be [text, what to say if it's chosen]). p:1 accepts 1/4, 0.25 and 25%. pc:1 is a number of percent. tol is how far off still counts. */
(()=>{
const {$,esc}=SITE;
/* the same seed always gives the same problem */
function rng(seed){let q=(seed*48271)%2147483647||1;const n=()=>(q=(q*48271)%2147483647)/2147483647;for(let i=0;i<5;i++)n();
 const R={i:(a,b)=>a+Math.floor(n()*(b-a+1)),pick:a=>a[Math.floor(n()*a.length)],sh:a=>{const r=[...a];for(let i=r.length-1;i>0;i--){const j=Math.floor(n()*(i+1));[r[i],r[j]]=[r[j],r[i]]}return r},yes:()=>n()<.5,nz:(a,b)=>{let x=0;while(!x)x=R.i(a,b);return x}};return R}
const num=(x,k=6)=>{const v=+(+x).toFixed(k)||0;return(v<0?"−":"")+Math.abs(v).toLocaleString("en-US",{maximumFractionDigits:k})};
const par=x=>x<0?`(${num(x)})`:num(x),pct=(x,k=2)=>num(x*100,k)+"%",code=t=>`<code>${esc(t)}</code>`,s1=(n,w)=>`${num(n)} ${w}${n==1?"":"s"}`;
const vec=(a,b)=>`<span class="nw">[${num(a)}, ${num(b)}]</span>`;
const mat=(m,q)=>`<span class="mx" role="img" aria-label="Matrix. First row: ${num(m[0])}, ${num(m[1])}. Second row: ${num(m[2])}, ${num(m[3])}."><span>${num(m[0])}</span><span>${num(m[1])}</span><span>${num(m[2])}</span><span>${num(m[3])}</span></span>`;
const table=(h,rows,cap)=>`<div class="scroll"><table class="mt"><caption>${cap}</caption><thead><tr>${h.map(x=>`<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr><th scope="row">${r[0]}</th>${r.slice(1).map(x=>`<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const plane=(vs,label)=>{const m=Math.max(5,...vs.flatMap(v=>[Math.abs(v[0]),Math.abs(v[1])]))+1,z=130/m,X=x=>150+x*z,Y=y=>150-y*z;let g="";for(let i=-m+1;i<m;i++)g+=`M${X(i)} 20V280M20 ${Y(i)}H280`;
 return `<svg class="pl" viewBox="0 0 300 300" role="img" aria-label="${label}"><path d="${g}" stroke="var(--line)" fill="none"/><path d="M20 150H280M150 20V280" stroke="var(--edge)" stroke-width="2" fill="none"/>${vs.map(([x,y,n],i)=>{const a=Math.atan2(-y,x),ex=X(x),ey=Y(y),c=i?"var(--good)":"var(--blue)";const h=k=>`${ex-11*Math.cos(a+k)} ${ey-11*Math.sin(a+k)}`;return `<path d="M150 150L${ex} ${ey}M${h(.45)}L${ex} ${ey}L${h(-.45)}" stroke="${c}" stroke-width="3" fill="none"${i?' stroke-dasharray="7 4"':""}/><text x="${Math.max(16,Math.min(284,ex+14*Math.cos(a)+(i?9:-9)*Math.abs(Math.sin(a))))}" y="${Math.max(16,Math.min(290,ey+14*Math.sin(a)+5))}" text-anchor="middle" font-size="16" font-weight="700" fill="currentColor">${n}</text>`}).join("")}</svg>`};
const dots=(v,label)=>{const a=Math.min(...v),b=Math.max(...v),X=x=>24+(x-a)/(b-a||1)*252,seen={};return `<svg class="dt" viewBox="0 0 300 74" role="img" aria-label="${label}"><path d="M14 48H286" stroke="var(--edge)" stroke-width="2"/>${v.map(x=>{seen[x]=(seen[x]||0)+1;return `<circle cx="${X(x)}" cy="${50-seen[x]*13}" r="6" fill="var(--blue)"/>`}).join("")}<text x="24" y="68" text-anchor="middle" font-size="14" fill="currentColor">${num(a)}</text><text x="276" y="68" text-anchor="middle" font-size="14" fill="currentColor">${num(b)}</text></svg>`};
const YN=["Yes","No"],TF=["True","False"],fact=n=>n<2?1:n*fact(n-1),W=["zero","one","two","three","four","five"];
const SKILLS=[];const add=(sub,id,name,gen)=>SKILLS.push({sub,id,name,gen});

/* ---------- logic and proof ---------- */
add("logic","rules","Rules with and, or, not",R=>{
 const [A,B,C]=R.pick([["badge","alarm","guard"],["paid","blocked","admin"],["member","late","staff"]]);
 const [xa,xb,op]=R.pick([[0,0,"and"],[0,0,"or"],[0,1,"and"],[1,0,"and"],[0,1,"or"]]),nc=R.yes(),con=R.pick(["and","or"]);
 const la=(xa?"not ":"")+A,lb=(xb?"not ":"")+B,lc=(nc?"not ":"")+C,X=`${la} ${op} ${lb}`,rule=`(${X}) ${con} ${lc}`;
 const m=op=="and"?1:3,tot=con=="or"?4+m:m;
 const v=[R.yes(),R.yes(),R.yes()],va=v[0]!=!!xa,vb=v[1]!=!!xb,vc=v[2]!=nc,vx=op=="and"?va&&vb:va||vb,r=con=="and"?vx&&vc:vx||vc,tf=x=>x?"true":"false";
 return{d:{rule,A,B,C,v,r,tot},t:`<p>A program lets somebody in when this rule is true:</p><p>${code(rule)}</p>`,s:[
  {q:`Try one case: ${code(A)} is ${tf(v[0])}, ${code(B)} is ${tf(v[1])} and ${code(C)} is ${tf(v[2])}. Is the rule true?`,o:TF,a:r?0:1,hint:`Start inside the parentheses. A "not" turns true into false, and false into true.`,why:`${code(X)} is ${tf(vx)}, and ${code(lc)} is ${tf(vc)}. "${con=="and"?"And":"Or"}" needs ${con=="and"?"both parts":"at least one part"} to be true.`},
  {q:"Now all cases. There are three inputs, and each is true or false. How many combinations are there?",a:8,hint:"Each new input doubles the number: 2 × 2 × 2.",why:"2 × 2 × 2 = 8."},
  {q:`Look only at the part in parentheses: ${code(X)}. Its two inputs have 4 combinations. How many of them make it true?`,a:m,hint:op=="and"?`"And" needs both sides to be true at once.`:`"Or" fails only when both sides are false.`,why:op=="and"?"Only the one combination where both sides are true.":"All but the one where both sides are false: 4 − 1 = 3."},
  {q:`${code(lc)} is true in half of the 8 cases. How many of those 4 cases make the whole rule true?`,a:con=="or"?4:m,hint:con=="or"?`With "or", one true part is enough.`:`With "and", the part in parentheses must be true too.`,why:con=="or"?`One true part is enough, so all 4 count.`:`The other part must be true too. That happens in ${m} of them.`},
  {q:`And in the other 4 cases, where ${code(lc)} is false?`,a:con=="or"?m:0,hint:con=="or"?"Now it all depends on the part in parentheses.":`"And" with a false part can't be true.`,why:con=="or"?`Now the part in parentheses decides, and it's true in ${m} of 4.`:`One false part is enough to make "and" false.`},
  {q:"So in how many of the 8 cases is the rule true?",a:tot,hint:"Add up your last two answers.",why:`${con=="or"?`4 + ${m}`:`${m} + 0`} = ${tot}.`}],
  f:{q:"The three inputs have 8 combinations. How many of them make the rule true?",a:tot}}});
const OPP={">":["<=","<",">="],"<":[">=",">","<="],">=":["<","<=",">"],"<=":[">",">=","<"],"==":["!=",">","<"]};
add("logic","opposite","The opposite of a rule",R=>{
 const [n1,n2,lo,hi]=R.pick([["age","visits",12,65],["battery","open_apps",10,50],["price","in_stock",20,90]]),a=R.i(lo,hi),b=R.i(1,9),o1=R.pick([">","<",">=","<="]),o2=R.pick(["==",">","<"]),con=R.pick(["and","or"]),oth=con=="and"?"or":"and";
 const c1=`${n1} ${o1} ${a}`,c2=`${n2} ${o2} ${b}`,r1=`${n1} ${OPP[o1][0]} ${a}`,r2=`${n2} ${OPP[o2][0]} ${b}`,op1=OPP[o1].map(o=>code(`${n1} ${o} ${a}`)),op2=OPP[o2].map(o=>code(`${n2} ${o} ${b}`)),rule=`${c1} ${con} ${c2}`;
 const all=[[code(`${r1} ${oth} ${r2}`)],[code(`${r1} ${con} ${r2}`),`Both parts are turned round, but the "${con}" must change too.`],[code(`${n1} ${OPP[o1][1]} ${a} ${oth} ${r2}`),`Check the first part again: what about exactly ${a}?`],[code(`${c1} ${oth} ${c2}`),`The parts themselves must be turned round too.`]];
 return{d:{rule,ans:`${r1} ${oth} ${r2}`,n1,n2,a,b},t:`<p>An app does something when this rule is true:</p><p>${code(rule)}</p><p>You want to say exactly when it <b>doesn't</b>, without using the word "not".</p>`,s:[
  {q:`First part: what's the opposite of ${code(c1)}?`,o:op1,a:0,hint:`Which numbers are left over? Don't forget ${a} itself.`,why:`Together, the two must cover every number once. The number ${a} belongs to exactly one side.`},
  {q:`Second part: what's the opposite of ${code(c2)}?`,o:op2,a:0,hint:o2=="=="?`Anything other than ${b} counts, bigger or smaller.`:`Don't forget ${b} itself.`,why:o2=="=="?`${code("!=")} means "is not equal to". Both bigger and smaller numbers count.`:`Again, ${b} itself belongs to exactly one side.`},
  {q:`The two parts are joined by "${con}". When is the whole rule false?`,o:["As soon as one part is false","Only when both parts are false"],a:con=="and"?0:1,hint:`Picture a door that needs ${con=="and"?"a key and a code":"a key or a code"}. When does it stay shut?`,why:con=="and"?`"And" needs both. One missing part is enough to spoil it.`:`"Or" needs only one. Both must be missing to spoil it.`},
  {q:"So what is the opposite of the whole rule?",o:all,a:0,hint:`Turn both parts round, and change "${con}" to "${oth}".`,why:`Each part turns round, and "${con}" becomes "${oth}". That's De Morgan's law.`}],
  f:{q:"Which rule is true exactly when this one is false?",o:all,a:0}}});
add("logic","ifthen","If this, then that",R=>{
 const [N,it,P,nP,Q,nQ]=R.pick([["a file","it","is a photo","isn't a photo","is backed up","isn't backed up"],["a user","that user","is an admin","isn't an admin","can see the log","can't see the log"],["a message","it","contains a virus","doesn't contain a virus","is blocked","isn't blocked"],["an order","it","is over $50","isn't over $50","ships for free","doesn't ship for free"]]);
 const cap=t=>t[0].toUpperCase()+t.slice(1),k=R.i(0,2),con=(a,b)=>`If ${N} ${a}, then ${it} ${b}.`,go=[["You find "+N.replace(/^an? /,"one ")+` that ${P}. What follows?`,0],["You find "+N.replace(/^an? /,"one ")+` that ${nQ}. What follows?`,1],["You find "+N.replace(/^an? /,"one ")+` that ${Q}. What follows?`,2]][k];
 const o4=[cap(it)+" "+Q+".",cap(it)+" "+nP+".","Nothing certain.",cap(it)+" "+P+"."];
 const pick=[[0,1,2],[1,3,2],[2,3,1]][k],opts=pick.map(i=>o4[i]);
 const last={q:go[0],o:opts,a:0,hint:k==2?"Does the rule say that this can happen in no other way?":"Ask yourself what would break the rule.",why:k==0?"That's exactly what the rule promises.":k==1?`Suppose ${it} ${P}. Then the rule would be broken. So ${it} ${nP}.`:"The rule doesn't say that there's no other reason. It only works in one direction."};
 return{d:{k,right:o4[pick[0]]},t:`<p>This rule always holds:</p><p><b>${con(P,Q)}</b></p>`,s:[
  {q:"Which one of these would break the rule?",o:[`${cap(N)} that ${P} and ${nQ}`,`${cap(N)} that ${nP} and ${Q}`,`${cap(N)} that ${nP} and ${nQ}`],a:0,hint:`The rule promises something only when ${N} ${P}.`,why:"The first part is true, and the promise isn't kept. Nothing else can break an if-then rule."},
  {q:`${cap(N)} ${nP}. Can ${it} break the rule?`,o:["No, the rule promises nothing about it","Yes, if "+it+" "+Q,"Yes, if "+it+" "+nQ],a:0,hint:"What does the rule say when the first part is false?",why:"When the first part is false, the rule counts as kept, whatever happens."},
  {q:"Which sentence says exactly the same as the rule?",o:[con(nQ,nP),[con(Q,P),"That's the rule turned round. There may be another reason."],[con(nP,nQ),"That adds a promise that the rule doesn't make."]],a:0,hint:"Turn it round and put \"not\" in both parts.",why:"Turned round, with \"not\" in both parts, it's broken by exactly the same cases. It's called the contrapositive."},last],f:last}});
add("logic","every","Every and some",R=>{
 const nm=R.sh(["Ada","Ben","Cleo","Dan","Eva","Finn","Gus","Hana"]).slice(0,6),bad=R.i(0,1)?R.i(1,2):0,old=R.i(Math.max(2,bad),4);
 const rows=R.sh(nm.map((n,i)=>[i<old,i<old?i>=bad:R.yes()])).map((x,i)=>[nm[i],...x]),br=rows.filter(r=>r[1]&&!r[2]),fine=rows.filter(r=>!(r[1]&&!r[2]));
 const Y=x=>x?"yes":"no",opt=br.length?[`False. ${br[0][0]}'s laptop shows it.`,"True",...R.sh(fine).slice(0,2).map(r=>`False. ${r[0]}'s laptop shows it.`)]:["True",...R.sh(fine).slice(0,3).map(r=>`False. ${r[0]}'s laptop shows it.`)];
 const why=br.length?`${br.map(r=>r[0]).join(" and ")} ${br.length==1?"has an old laptop that isn't":"have old laptops that aren't"} updated. One such case is enough to make "every" false.`:"No old laptop is missing its update. Laptops that aren't old don't matter here.";
 return{d:{rows,bad:br.length,old},t:`<p>Six people, six laptops. The claim: <b>every old laptop is updated.</b></p>`,fig:table(["Laptop of","Old?","Updated?"],rows.map(r=>[r[0],Y(r[1]),Y(r[2])]),"The six laptops"),s:[
  {q:"The claim is only about old laptops. How many are there?",a:old,hint:"Count the \"yes\" in the middle column.",why:`${old} of the 6 are old. The others can't break the claim.`},
  {q:"How many old laptops are not updated?",a:br.length,hint:"Look for \"yes\" in the middle and \"no\" on the right.",why:br.length?`${br.map(r=>r[0]).join(" and ")}.`:"None. Every old one has a \"yes\" on the right too."},
  {q:"Is the claim true?",o:opt,a:0,hint:"One old laptop without the update is enough to make it false.",why},
  {q:"What is the exact opposite of \"every old laptop is updated\"?",o:["At least one old laptop isn't updated.",["No old laptop is updated.","That says far too much. One missing update is enough."],["Every new laptop is updated.","The claim says nothing about new laptops."]],a:0,hint:"What's the least that must happen for the claim to be false?",why:"The opposite of \"every\" is \"at least one isn't\"."}],
  f:{q:"Is the claim true? If not, which laptop shows it?",o:opt,a:0,why}}});
add("logic","keys","Which comes first: every or some?",R=>{
 const kind=R.i(0,2);let g,cov,best;do{g=[0,1,2].map(()=>[0,1,2,3].map(()=>R.i(0,9)<5));if(!kind)g[R.i(0,2)]=[true,true,true,true];cov=[0,1,2,3].filter(r=>g.some(k=>k[r])).length;best=Math.max(...g.map(k=>k.filter(Boolean).length))}while(kind==0?best<4:kind==1?cov<4||best==4:cov==4);
 const o=[["Both are true.",0],["Only the first is true.",1],["Neither is true.",2]].sort((a,b)=>(a[1]!=kind)-(b[1]!=kind)).map(x=>x[0]);
 const why=kind==0?"One key opens everything. Then every room automatically has a key too.":kind==1?"Every room has some key, but they're different keys. No single one opens them all.":"A room without any key makes both sentences false.";
 return{d:{g,kind},t:`<p>Three keys, four rooms. Two sentences sound alike:</p><p>1. <b>For every room, there is a key that opens it.</b><br>2. <b>There is a key that opens every room.</b></p>`,fig:table(["Key","Room 1","Room 2","Room 3","Room 4"],g.map((k,i)=>["ABC"[i],...k.map(x=>x?"opens":"no")]),"Which key opens which room"),s:[
  {q:"First sentence: go through the rooms one by one. How many rooms have at least one key?",a:cov,hint:"Look down each column for an \"opens\".",why:cov==4?"All 4. So the first sentence is true.":`Only ${cov} of 4. So the first sentence is false.`},
  {q:"Second sentence: go through the keys. How many rooms does the best key open?",a:best,hint:"Count the \"opens\" in each row, and take the biggest number.",why:best==4?"One key opens all 4. So the second sentence is true.":`${best} at most. So the second sentence is false.`},
  {q:"So which of the two sentences are true?",o,a:0,hint:"The first needs all four columns covered. The second needs one full row.",why},
  {q:"Could the second ever be true while the first is false?",o:["No, never","Yes, with other keys"],a:0,hint:"If one key opens every room, does any room lack a key?",why:"A key for every room is, in particular, a key for each room. The other way round doesn't work."}],
  f:{q:"Which of the two sentences are true?",o,a:0,why}}});
const PROOFS=[
 ["An even number plus an even number is always even.",
  ["How do you start, so that it covers all even numbers?","The first number is 2 × a and the second is 2 × b. Here a and b can be any whole numbers.","Even means \"2 times some whole number\".",["Take 4 and 6. The sum is 10, which is even.","That proves it for 4 and 6 only."],["Call both numbers 2 × a.","Then both would be the same number. The claim is about any two."]],
  ["Now add them.","2 × a + 2 × b = 2 × (a + b)","Both parts contain a 2, so it can be pulled out in front.",["2 × a + 2 × b = 4 × a × b","That would be a kind of multiplying. Try a = 1 and b = 2: 6 isn't 8."],["2 × a + 2 × b = 2 × (a + b) + 1","Where would the extra 1 come from?"]],
  ["How do you finish?","a + b is a whole number, so the sum is 2 times a whole number. That's what even means.","You end with the meaning of the word you wanted to prove.",["The sum is bigger than 2, so it's even.","7 is bigger than 2 as well."],["It worked for 4 and 6, so it always works.","Examples never cover all numbers."]]],
 ["An odd number times an odd number is always odd.",
  ["How do you write down any two odd numbers?","2 × a + 1 and 2 × b + 1, for whole numbers a and b","Odd means \"one more than an even number\".",["2 × a and 2 × b","Those are even."],["2 × a + 1 and 2 × a + 1","Those two would always be the same number."]],
  ["Multiply them. What do you get?","4ab + 2a + 2b + 1","Every part of the first times every part of the second. (4ab is short for 4 × a × b.)",["4ab + 1","The two middle parts are missing. Try a = b = 1: 3 × 3 = 9, not 5."],["2a + 2b + 2","That's the sum, not the product."]],
  ["How do you finish?","It equals 2 × (2ab + a + b) + 1, which is one more than an even number. So it's odd.","You end with the meaning of the word odd.",["It ends in + 1, so it's odd.","Only if the rest is even. 3 + 1 ends in + 1 too."],["3 × 5 = 15 is odd, so it's true.","One example isn't all numbers."]]],
 ["If n × n is even, then n is even.",
  ["Going from n × n back to n is hard. Which other sentence says exactly the same?","If n is odd, then n × n is odd.","It's the contrapositive: turned round, with \"not\" in both parts. For whole numbers, \"not even\" is \"odd\".",["If n is even, then n × n is even.","That's true, but it's the claim turned round. It isn't the same."],["If n × n is odd, then n is odd.","That has the \"not\", but it isn't turned round."]],
  ["So take any odd number, n = 2 × k + 1. What's n × n?","4k² + 4k + 1","(2k + 1) × (2k + 1) has a middle part too.",["4k² + 1","The middle part is missing. Try k = 1: 3 × 3 = 9, not 5."],["2k² + 1","Try k = 1: 3 × 3 = 9, not 3."]],
  ["How do you finish?","That's 2 × (2k² + 2k) + 1, so n × n is odd. The contrapositive holds, and so does the claim.","Both sentences are true or false together.",["That's 2 × (2k² + 2k) + 1, so n is even.","You started with an odd n."],["So the claim holds for odd numbers only.","The contrapositive says the same as the whole claim."]]],
 ["There is no biggest even number.",
  ["You want a proof by contradiction. How does it start?","Suppose there is a biggest even number. Call it E.","You pretend that the opposite is true, and look for trouble.",["Suppose there is no biggest even number.","That's what you want to prove. You can't start with it."],["Take the even number 1,000,000.","That shows only that this one isn't the biggest."]],
  ["What do you look at next?","E + 2","It's also even, and it's bigger than E.",["E + 1","That's bigger, but it's odd. So it doesn't clash with the claim about even numbers."],["E ÷ 2","That's not bigger than E, so there's no clash."]],
  ["How do you finish?","E + 2 is even and bigger than E, so E wasn't the biggest. The starting idea must be wrong.","The idea defeats itself. So its opposite is true.",["So E + 2 is the biggest even number.","Then E + 4 would be bigger again."],["So we need a bigger E.","The same step works against every E."]]],
 ["Three whole numbers in a row always add up to a multiple of 3.",
  ["How do you write down any three numbers in a row?","n, n + 1 and n + 2","Each is one more than the one before.",["n, 2n and 3n","Try n = 5: 5, 10 and 15 aren't in a row."],["1, 2 and 3","That's only one example."]],
  ["Add them up. What do you get?","3n + 3","Three times n, and 1 + 2 = 3.",["3n","The 1 and the 2 are missing."],["n + 3","There are three n's."]],
  ["How do you finish?","3n + 3 = 3 × (n + 1), which is 3 times a whole number.","That's what \"multiple of 3\" means.",["It contains a 3, so it's a multiple of 3.","n + 3 contains a 3 as well, and 4 + 3 = 7 isn't a multiple."],["It's true for 1 + 2 + 3 = 6, so it's always true.","One example isn't all numbers."]]]];
add("logic","build","Build a proof",R=>{const k=R.i(0,PROOFS.length-1),[claim,...L]=PROOFS[k];
 return{d:{k},t:`<p>The claim: <b>${claim}</b></p><p>Choose the line that belongs in the proof.</p>`,s:L.map(([q,right,why,w1,w2])=>({q,o:[right,w1,w2],a:0,hint:"The line must be true for all numbers in the claim, and bring you closer to it.",why})),
  f:{q:`The proof starts like this: "${L[0][1].replace(/\.$/,"")}." ${L[1][0]}`,o:[L[1][1],L[1][3],L[1][4]],a:0,why:L[1][2]}}});
add("logic","induct","Falling dominoes",R=>{const c=R.i(2,7),m=R.i(4,9),T=n=>c*n*(n+1)/2;
 const o=[`${c} × (k + 1) × (k + 2) ÷ 2`,[`${c} × k × (k + 2) ÷ 2`,"Try k = 1. After week 2 you have "+num(T(2))+" dollars. Does this give the same?"],[`${c} × (k + 1) × (k + 1) ÷ 2`,"Try k = 1. After week 2 you have "+num(T(2))+" dollars. Does this give the same?"]];
 const why=`The rule for k + 1 is the old rule with k + 1 in place of k. And it's what you get: k + 1 is in both parts, so ${c} × k × (k + 1) ÷ 2 + ${c} × (k + 1) = ${c} × (k + 1) × (k + 2) ÷ 2.`;
 return{d:{c,m,T:T(m),N:T(m+1)},t:`<p>You save $${c} in week 1, $${2*c} in week 2, $${3*c} in week 3, and so on. Somebody claims that after n weeks you have</p><p><b>${c} × n × (n + 1) ÷ 2</b> dollars.</p>`,s:[
  {q:"First domino: what does the rule give for n = 1?",a:c,hint:`${c} × 1 × 2 ÷ 2`,why:`$${c}, and that's what you saved in week 1. The first domino falls.`},
  {q:`Now see how one domino knocks over the next. Suppose the rule is right for week ${m}. How many dollars is that?`,a:T(m),hint:`${c} × ${m} × ${m+1} ÷ 2`,why:`${c} × ${m} × ${m+1} ÷ 2 = ${num(T(m))}.`},
  {q:`How many dollars do you add in week ${m+1}?`,a:c*(m+1),hint:`Week 1 brings $${c}, week 2 brings 2 × $${c}...`,why:`${c} × ${m+1} = ${c*(m+1)}. Together that makes ${num(T(m))} + ${c*(m+1)} = ${num(T(m+1))}.`},
  {q:`And what does the rule itself give for n = ${m+1}?`,a:T(m+1),hint:`${c} × ${m+1} × ${m+2} ÷ 2`,why:`${num(T(m+1))}, the same as you got by adding. So week ${m} knocks over week ${m+1}.`},
  {q:`One example isn't a proof, so do the same with a letter. After k weeks you have ${c} × k × (k + 1) ÷ 2. In the next week you add ${c} × (k + 1). What's the new total?`,o,a:0,hint:"What should the rule say with k + 1 in place of n?",why}],
  f:{q:`You want to prove it by induction. Suppose it's right after k weeks. Then you add ${c} × (k + 1). What must the new total come to?`,o,a:0,why}}});
add("logic","recur","Rules that call themselves",R=>{const kind=R.i(0,2),c=R.i(2,5),t1=kind==2?1:R.i(1,4),ns=kind==2?[1,2,3,4,5]:[1,2,4,8,16];
 const f=n=>n==1?t1:kind==0?2*f(n/2)+c*n:kind==1?f(n/2)+c:2*f(n-1)+1;
 const say=["A program cuts a list in two halves, treats each half the same way, and then goes through the whole list to join them.","A program throws away half of a list, again and again, until one item is left.","A puzzle of n disks can only be solved by solving the puzzle with one disk less, twice, plus one move in between."][kind];
 const rule=[`T(n) = 2 × T(n ÷ 2) + ${c} × n`,`T(n) = T(n ÷ 2) + ${c}`,"T(n) = 2 × T(n − 1) + 1"][kind];
 const line=n=>{const b=kind==2?n-1:n/2;return kind==0?`2 × ${num(f(b))} + ${c} × ${n}`:kind==1?`${num(f(b))} + ${c}`:`2 × ${num(f(b))} + 1`};
 const g=["Each doubling of n a bit more than doubles the work (about n × log n).","Each doubling of n adds the same small amount (log n).","Each single extra item doubles the work, plus one (2 to the power n)."];
 return{d:{kind,c,t1,v:ns.map(f)},t:`<p>${say} The number of steps is</p><p><b>${rule}</b>, and <b>T(1) = ${t1}</b>.</p>`,s:[...ns.slice(1).map((n,i)=>({q:`What is T(${n})?`,a:f(n),hint:`Put in what you have: ${line(n)}`,why:`${line(n)} = ${num(f(n))}.`})),
  {q:"How does the work grow?",o:[g[kind],...g.filter((_,i)=>i!=kind)],a:0,hint:`Look at your results: ${ns.map(n=>num(f(n))).join(", ")}.`,why:`The results were ${ns.map(n=>num(f(n))).join(", ")}.`}],
  f:{q:`What is T(${ns[4]})?`,a:f(ns[4]),why:`Start at T(1) = ${t1} and work upward: ${ns.slice(1).map(n=>`T(${n}) = ${line(n)} = ${num(f(n))}`).join("; ")}.`}}});

/* ---------- probability ---------- */
add("probability","choose","Counting the choices",R=>{const ord=R.yes(),n=R.i(5,9),k=R.i(2,3),P=k==2?n*(n-1):n*(n-1)*(n-2),line=[n,n-1,n-2].slice(0,k).join(" × "),ans=ord?P:P/fact(k);
 const t=ord?R.pick([`From ${n} songs, you choose a ${k==2?"first and a second":"first, a second and a third"} one to play.`,`${n} runners race. You guess who comes ${k==2?"first and second":"first, second and third"}.`]):R.pick([`From ${n} toppings, you choose ${W[k]} different ones for a pizza.`,`From ${n} friends, you invite ${W[k]} to a concert.`]);
 const a={q:"Does the order matter?",o:YN,a:ord?0:1,hint:"Swap two of the chosen ones. Is it a different result?",why:ord?"Swapping two gives a different result, so the order matters.":"Swapping two gives the same group, so the order doesn't matter."};
 const b={q:`Choose one after the other. In how many ways can you do that?`,a:P,hint:`There are ${n} for the first place, then ${n-1} for the second${k==3?`, then ${n-2} for the third`:""}. Multiply.`,why:`${line} = ${P}.`};
 return{d:{ord,n,k,ans},t:`<p>${t} How many possibilities are there?</p>`,s:ord?[a,{q:`How many choices are there for the first place, and how many are left for the second?`,f:["First","Second"],a:[n,n-1],hint:"One is taken after the first choice.",why:`${n}, and then one fewer: ${n-1}.`},b]:[a,b,{q:`That counts each group several times. In how many orders can the same ${W[k]} be chosen?`,a:fact(k),hint:k==2?"A then B, or B then A.":"3 for the first place, 2 for the second, 1 for the last.",why:`${k==2?"2 × 1 = 2":"3 × 2 × 1 = 6"}.`},{q:"So how many different groups are there?",a:ans,hint:"Divide the first number by the second.",why:`${P} ÷ ${fact(k)} = ${ans}.`}],
  f:{q:"What's the number?",a:ans,why:ord?`The order matters: ${line} = ${P}.`:`The order doesn't matter: ${line} = ${P}, divided by the ${fact(k)} orders of each group, is ${ans}.`}}});
add("probability","dice","Count the squares",R=>{const big=R.yes(),s=big?R.i(8,11):R.i(3,11),hit=x=>big?x>=s:x==s;let c=0;for(let i=1;i<7;i++)for(let j=1;j<7;j++)c+=hit(i+j);
 const w=big?`at least ${s}`:`exactly ${s}`;
 return{d:{big,s,c},t:`<p>You roll two dice and add them up. What's the chance that the total is <b>${w}</b>?</p>`,fig:table(["+",1,2,3,4,5,6],[1,2,3,4,5,6].map(i=>[i,...[1,2,3,4,5,6].map(j=>i+j)]),"First die down the side, second die across the top"),s:[
  {q:"Every square of the table is equally likely. How many squares are there?",a:36,hint:"6 rows with 6 squares each.",why:"6 × 6 = 36."},
  {q:`In how many squares is the total ${w}?`,a:c,hint:"They lie on slanted lines from bottom left to top right.",why:`${c} of the 36.`},
  {q:"So what's the chance?",a:c/36,p:1,tol:.0051,hint:"The squares that count, divided by all squares.",why:`${c}/36, which is about ${pct(c/36,1)}.`}],
  f:{q:"What's the chance?",a:c/36,p:1,tol:.0051,why:`${c} of the 36 equally likely squares: ${c}/36, which is about ${pct(c/36,1)}.`}}});
add("probability","atleast","At least one",R=>{const p=R.pick([.1,.2,.3,.5]),n=R.i(2,3),q=1-p,all=q**n,ans=1-all,[one,many,bad,good]=R.pick([["server","servers","fails today","keeps running"],["message","messages","gets lost","arrives"],["sensor","sensors","gives a wrong reading","reads correctly"]]);
 const mul=Array(n).fill(num(q)).join(" × ");
 return{d:{p,n,ans},t:`<p>You have ${W[n]} ${many}. Each one ${bad} with a chance of ${pct(p)}. One has no influence on another. What's the chance that this happens to <b>at least one</b> of them?</p>`,s:[
  {q:`"At least one" is hard to count directly. What's its opposite?`,o:["It happens to none of them",["It happens to all of them",n==2?"Then what about just one? It belongs to neither.":"Then what about one, or two? They belong to neither."],["It happens to exactly one","That's part of \"at least one\"."]],a:0,hint:"What's left when \"at least one\" is wrong?",why:`"None" is a single, simple case.`},
  {q:`What's the chance that one ${one} ${good}?`,a:q,p:1,hint:`Take ${pct(p)} away from 100%.`,why:`1 − ${num(p)} = ${num(q)}.`},
  {q:`And that ${n==2?"both":"all three"} do?`,a:all,p:1,tol:.0051,hint:"They don't influence each other, so multiply.",why:`${mul} = ${num(all)}.`},
  {q:"So what's the chance of at least one?",a:ans,p:1,tol:.0051,hint:"Take your last answer away from 1.",why:`1 − ${num(all)} = ${num(ans)}, or ${pct(ans)}.`}],
  f:{q:"What's the chance?",a:ans,p:1,tol:.0051,why:`None: ${mul} = ${num(all)}. At least one: 1 − ${num(all)} = ${num(ans)}, or ${pct(ans)}.`}}});
add("probability","given","When you know a little more",R=>{const ph=R.pick([80,100,120]),la=200-ph,r1=R.i(1,6)/10;let r2=R.i(0,3)?R.i(1,6)/10:r1;const a=Math.round(ph*r1),b=Math.round(la*r2),ind=a*200==(a+b)*ph;
 const w=a/ph,why4=`Overall it's ${pct((a+b)/200)}, and among phone visitors ${pct(w)}.`;
 return{d:{ph,la,a,b},t:`<p>A shop looks at 200 visits to its website.</p>`,fig:table(["Device","Bought","Didn't buy","Total"],[["Phone",a,ph-a,ph],["Laptop",b,la-b,la],["Total",a+b,200-a-b,200]],"200 visits"),s:[
  {q:"Pick any visit. What's the chance that this visitor bought something?",a:(a+b)/200,p:1,tol:.0051,hint:"All buyers, divided by all visits.",why:`${a+b} ÷ 200 = ${pct((a+b)/200)}.`},
  {q:"What's the chance that a visitor came by phone <b>or</b> bought something (or both)?",a:(ph+b)/200,p:1,tol:.0051,hint:"Take all phone visits, and add only the buyers that you haven't counted yet.",why:`${ph} phone visits, plus ${b} laptop buyers: ${ph+b} ÷ 200 = ${pct((ph+b)/200)}. Adding all buyers would count the phone buyers twice.`},
  {q:"Now you hear that the visitor came by phone. How many of the visits can it still be?",a:ph,hint:"Only one row is left.",why:`Only the row "Phone" is left: ${ph} visits.`},
  {q:"So what's the chance of buying, <b>given</b> that it was a phone?",a:w,p:1,tol:.0051,hint:"Buyers in that row, divided by the total of that row.",why:`${a} ÷ ${ph} = ${pct(w,1)}.`},
  {q:"In this table, are \"phone\" and \"bought\" independent?",o:["Yes, knowing the device changes nothing","No, knowing the device changes the chance"],a:ind?0:1,hint:"Compare the first chance with the last one.",why:why4+(ind?" The same.":" Not the same.")}],
  f:{q:"What's the chance that somebody bought something, given that they came by phone?",a:w,p:1,tol:.0051,why:`Only the ${ph} phone visits count: ${a} ÷ ${ph} = ${pct(w,1)}.`}}});
add("probability","alarm","When the alarm goes off",R=>{const N=10000,r=R.pick([1,2,5,10]),h=R.pick([80,90,95]),f=R.pick([2,5,10]),bad=N*r/100,hit=bad*h/100,ok=N-bad,fa=ok*f/100,ans=hit/(hit+fa)*100;
 const box=(t,n,c="")=>`<div class="${c}"><b>${n}</b>${t}</div>`;
 return{d:{r,h,f,ans},t:`<p>A scanner checks 10,000 files. <b>${r}%</b> of them are harmful. It raises an alarm for <b>${h}%</b> of the harmful files, and by mistake also for <b>${f}%</b> of the harmless ones. The alarm goes off. How likely is it that the file is really harmful?</p>`,
  fig:k=>`<div class="tree2">${box("harmful",k>0?num(bad):"?")}${box("harmless",k>2?num(ok):"?")}${box("harmful, with alarm",k>1?num(hit):"?","al")}${box("harmless, with alarm",k>3?num(fa):"?","al")}</div>`,s:[
  {q:"How many of the 10,000 files are harmful?",a:bad,hint:`${r}% of 10,000.`,why:`10,000 × ${num(r/100)} = ${num(bad)}.`},
  {q:"For how many of those does the alarm go off?",a:hit,hint:`${h}% of ${num(bad)}.`,why:`${num(bad)} × ${num(h/100)} = ${num(hit)}.`},
  {q:"How many files are harmless?",a:ok,hint:"All the others.",why:`10,000 − ${num(bad)} = ${num(ok)}.`},
  {q:"For how many of those does the alarm go off by mistake?",a:fa,hint:`${f}% of ${num(ok)}.`,why:`${num(ok)} × ${num(f/100)} = ${num(fa)}.`},
  {q:"So of all alarms, what percentage is about a harmful file? Round to a whole percent.",a:ans,pc:1,tol:.55,hint:`Real alarms divided by all alarms: ${num(hit)} ÷ (${num(hit)} + ${num(fa)}).`,why:`${num(hit)} ÷ ${num(hit+fa)} is about ${num(ans,1)}%.`}],
  f:{q:"The alarm goes off. What's the chance, in percent, that the file is harmful? Round to a whole percent.",a:ans,pc:1,tol:.55,why:`Of 10,000 files, ${num(bad)} are harmful, and ${num(hit)} of them raise an alarm. Of the ${num(ok)} harmless ones, ${num(fa)} do. So it's ${num(hit)} ÷ ${num(hit+fa)}, about ${num(ans,1)}%.`}}});
add("probability","average","What to expect on average",R=>{let x,p,ev;do{x=[0,R.i(1,5),R.i(6,12)];p=R.pick([[5,3,2],[6,3,1],[4,4,2],[2,5,3],[7,2,1],[3,5,2]]);ev=(x[1]*p[1]+x[2]*p[2])/10}while(ev%1);
 const v=x.reduce((s,y,i)=>s+(y-ev)**2*p[i]/10,0),sd=Math.sqrt(v),P=p.map(i=>num(i/10));
 return{d:{x,p,ev,v},t:`<p>A help desk counts how many urgent calls come in during an hour. One chance is missing in the table.</p>`,fig:k=>table(["Calls",...x],[["Chance",P[0],P[1],k>0?P[2]:"?"]],"Calls in an hour, and how likely each number is"),s:[
  {q:`What's the missing chance, for ${x[2]} calls?`,a:p[2]/10,p:1,hint:"Something must happen, so all chances add up to 1.",why:`1 − ${P[0]} − ${P[1]} = ${P[2]}.`},
  {q:"How many calls come in on average (the expected value)?",a:ev,tol:.001,hint:"Multiply each number of calls by its chance, and add up.",why:`${x.map((y,i)=>`${y} × ${P[i]}`).join(" + ")} = ${num(ev)}.`},
  {q:"How far do the hours spread around that? Square each distance from the average, multiply it by its chance, and add up. (That's the variance.)",a:v,tol:.011,hint:`The first part is (0 − ${num(ev)})² × ${P[0]} = ${num(ev*ev*p[0]/10)}.`,why:`${x.map((y,i)=>`${num((y-ev)**2)} × ${P[i]}`).join(" + ")} = ${num(v)}.`},
  {q:"Take the square root to get back to calls. What's the standard deviation? One decimal is enough.",a:sd,tol:.051,hint:`Which number times itself gives ${num(v)}?`,why:`√${num(v)} is about ${num(sd,1)}. So a typical hour is about ${num(sd,1)} calls away from ${num(ev)}.`}],
  f:{q:"How many calls come in during an hour on average?",a:ev,tol:.001,why:`The missing chance is ${P[2]}, because all of them add up to 1. Then ${x.map((y,i)=>`${y} × ${P[i]}`).join(" + ")} = ${num(ev)}.`}}});
add("probability","exactly","Exactly this many",R=>{const p=R.pick([.1,.2,.5]),n=R.i(3,4),k=R.i(1,2),q=1-p,C=fact(n)/fact(k)/fact(n-k),one=p**k*q**(n-k),ans=C*one;
 const L=[...Array(k).fill(num(p)),...Array(n-k).fill(num(q))].join(" × ");
 return{d:{p,n,k,ans},t:`<p>You send ${W[n]} messages. Each one gets lost with a chance of ${pct(p)}, whatever happens to the others. What's the chance that <b>exactly ${W[k]}</b> of them ${k==1?"gets":"get"} lost?</p>`,s:[
  {q:`Take one particular case: the first ${k==1?"one gets":"two get"} lost, and the other${n-k==1?" one arrives":` ${W[n-k]} arrive`}. What's the chance of just that? Keep all the decimals.`,a:one,p:1,tol:.00006,hint:`Lost has the chance ${num(p)}, and arrived ${num(q)}. Multiply all ${W[n]}.`,why:`${L} = ${num(one)}.`},
  {q:`But it could be ${k==1?"any other message":"any other pair"}. In how many ways can you choose which ${W[k]} of the ${W[n]} ${k==1?"gets":"get"} lost?`,a:C,hint:k==1?"One for each message.":`Count them: 1 and 2, 1 and 3, 2 and 3${n==4?", and so on":""}.`,why:k==1?`One way for each message: ${C}.`:`${n} × ${n-1} ÷ 2 = ${C}.`},
  {q:"All those cases are equally likely. So what's the chance altogether?",a:ans,p:1,tol:.0051,hint:"Multiply your two answers.",why:`${C} × ${num(one)} = ${num(ans)}, or about ${pct(ans,1)}.`}],
  f:{q:"What's the chance?",a:ans,p:1,tol:.0051,why:`One particular case: ${L} = ${num(one)}. There are ${C} such cases, so it's ${C} × ${num(one)} = ${num(ans)}, or about ${pct(ans,1)}.`}}});

/* ---------- statistics ---------- */
add("statistics","middle","Average and middle",R=>{let v,s;do{v=[...Array(4)].map(()=>R.i(10,30));v.push(R.i(90,190));s=v.reduce((a,b)=>a+b)}while(s%5||new Set(v).size<5);const srt=[...v].sort((a,b)=>a-b),sh=R.sh(v),m=s/5;
 return{d:{v:sh,m,med:srt[2]},t:`<p>Five visitors waited this long for a page, in tenths of a second:</p><p><b>${sh.join(", ")}</b></p>`,fig:dots(sh,`Dots on a line: ${srt.join(", ")}`),s:[
  {q:"Add them up. What's the total?",a:s,hint:"One after the other.",why:`${sh.join(" + ")} = ${s}.`},{q:"What's the average (the mean)?",a:m,hint:"Divide the total by 5.",why:`${s} ÷ 5 = ${m}.`},
  {q:"Now line them up from small to big. Which one is in the middle (the median)?",a:srt[2],hint:"Two are smaller, and two are bigger.",why:`${srt.join(", ")}: the third one is ${srt[2]}.`},
  {q:"Which of the two describes a typical visitor better here?",o:["The median","The mean"],a:0,hint:"Look at the dots. How many visitors waited about as long as the mean says?",why:`One very slow visit (${srt[4]}) pulls the mean up to ${m}, more than four of the five waited. The median hardly notices it.`}],
  f:{q:"What are the average (mean) and the middle value (median)?",f:["Mean","Median"],a:[m,srt[2]],why:`The total is ${s}, and ${s} ÷ 5 = ${m}. In order: ${srt.join(", ")}, so the middle one is ${srt[2]}.`}}});
add("statistics","spread","How far apart?",R=>{let d,q;do{d=[...Array(4)].map(()=>R.i(-6,6));d.push(-d.reduce((a,b)=>a+b));q=d.reduce((a,b)=>a+b*b,0)}while(q%5||![4,9,16,25].includes(q/5)||new Set(d).size<4);const m=R.i(20,40),v=d.map(x=>x+m),sd=Math.sqrt(q/5),far=d.reduce((a,b)=>Math.abs(b)>Math.abs(a)?b:a);
 return{d:{v,m,sd},t:`<p>Five trips on the same bus took this many minutes:</p><p><b>${v.join(", ")}</b></p>`,fig:dots(v,`Dots on a line: ${[...v].sort((a,b)=>a-b).join(", ")}`),s:[
  {q:"What's the average?",a:m,hint:"Add them up, and divide by 5.",why:`${v.reduce((a,b)=>a+b)} ÷ 5 = ${m}.`},
  {q:`How far is the trip of ${m+far} minutes from the average? Square that distance.`,a:far*far,hint:`${m+far} − ${m} = ${num(far)}. Multiply that by itself.`,why:`${num(far)} × ${num(far)} = ${far*far}. Squaring makes every distance positive.`.replace(/(−\d+) × (−\d+)/,"($1) × ($2)")},
  {q:"Do that for all five, and add up the squares. What do you get?",a:q,hint:`The distances are ${d.map(x=>num(x)).join(", ")}.`,why:`${d.map(x=>x*x).join(" + ")} = ${q}.`},
  {q:"What's the average of the five squares (the variance)?",a:q/5,hint:"Divide by 5.",why:`${q} ÷ 5 = ${q/5}.`},
  {q:"And its square root (the standard deviation)?",a:sd,hint:`Which number times itself gives ${q/5}?`,why:`${sd} × ${sd} = ${q/5}. A typical trip is about ${sd} minutes away from ${m}.`}],
  f:{q:"What's the standard deviation? (Divide by 5, the number of trips.)",a:sd,tol:.051,why:`The average is ${m}. The squared distances add up to ${q}. ${q} ÷ 5 = ${q/5}, and its square root is ${sd}.`}}});
const bell=(m,s,u)=>{const X=z=>150+z*38,Y=z=>96-80*Math.exp(-z*z/2);let p="";for(let z=-3.6;z<=3.61;z+=.1)p+=`${p?"L":"M"}${X(z).toFixed(1)} ${Y(z).toFixed(1)}`;return `<svg class="bl" viewBox="0 0 300 126" role="img" aria-label="A bell curve with its middle at ${m} ${u}. The marks are ${s} apart: ${[-3,-2,-1,0,1,2,3].map(z=>m+z*s).join(", ")}."><path d="${p}" fill="none" stroke="var(--blue)" stroke-width="3"/><path d="M10 98H290" stroke="var(--edge)" stroke-width="2"/>${[-3,-2,-1,0,1,2,3].map(z=>`<path d="M${X(z)} ${Y(z)}V103" stroke="var(--edge)"/><text x="${X(z)}" y="120" text-anchor="middle" font-size="13" fill="currentColor">${m+z*s}</text>`).join("")}</svg>`};
add("statistics","bell","Reading a bell curve",R=>{const z=R.pick([1,2,2,3]),up=R.yes(),s=R.pick([2,5,10]),m=s*R.i(7,15),x=up?m+z*s:m-z*s,inn=[0,68,95,99.7][z],out=+(100-inn).toFixed(1),one=+(out/2).toFixed(2),[what,u]=R.pick([["The battery of a phone model lasts","hours"],["A delivery takes","minutes"],["An app needs","seconds for a report"]]),U=u.split(" ")[0];
 return{d:{m,s,x,one},t:`<p>${what} <b>${m} ${u}</b> on average, with a standard deviation of <b>${s} ${U}</b>. The results follow a bell curve. How often is it ${up?"more":"less"} than <b>${x} ${U}</b>?</p>`,fig:bell(m,s,U),s:[
  {q:`How many standard deviations is ${x} away from the average?`,a:z,hint:`The distance is ${z*s}. How many times does ${s} fit in?`,why:`${z*s} ÷ ${s} = ${z}.`},
  {q:`About what percentage of results is within ${z} standard deviation${z==1?"":"s"} of the average?`,o:["About 68%","About 95%","About 99.7%"],a:z-1,hint:"The three numbers to remember: 68, 95 and 99.7, for 1, 2 and 3.",why:`68% within 1, 95% within 2, and 99.7% within 3.`},
  {q:"So how many percent are outside, on both sides together?",a:out,pc:1,tol:.051,hint:`100 − ${inn}`,why:`100 − ${inn} = ${out}.`},
  {q:`The curve looks the same on both sides. How many percent are ${up?"above":"below"} ${x}?`,a:one,pc:1,tol:Math.min(.51,one*.1),hint:"Half of what's outside.",why:`${out} ÷ 2 = ${num(one)}. So it's about ${num(one)}%.`}],
  f:{q:`About how many percent of results are ${up?"above":"below"} ${x}?`,a:one,pc:1,tol:Math.min(.51,one*.1),why:`${x} is ${s1(z,"standard deviation")} from the average. About ${inn}% are within that distance, so ${out}% are outside, half of them on each side: ${num(one)}%.`}}});
add("statistics","range","How sure can you be?",R=>{const r=R.pick([8,10,20]),n=r*r,se=R.pick([.5,1,2]),s=r*se,m=R.i(60,120),lo=m-2*se,hi=m+2*se;
 return{d:{n,s,m,lo,hi},t:`<p>You ask <b>${n}</b> people, picked at random, how many minutes they used an app today. The average is <b>${m}</b> minutes, with a standard deviation of <b>${s}</b>. How close is that to the average of <b>all</b> users?</p>`,s:[
  {q:`What's the square root of ${n}?`,a:r,hint:"Which number times itself gives it?",why:`${r} × ${r} = ${n}.`},
  {q:"Divide the standard deviation by it. What do you get? (This is the standard error: how far such an average is typically off.)",a:se,hint:`${s} ÷ ${r}`,why:`${s} ÷ ${r} = ${se}. One person can be far off. The average of ${n} is much steadier.`},
  {q:"For a range that catches the truth about 95% of the time, go 2 standard errors down and up. What's the range?",f:["From","To"],a:[lo,hi],tol:.011,hint:`2 × ${se} = ${2*se}. Take that from ${m}, and add it to ${m}.`,why:`${m} − ${2*se} = ${lo}, and ${m} + ${2*se} = ${hi}.`},
  {q:"What does the 95% mean?",o:["If you did this survey again and again, about 95 of 100 such ranges would contain the true average.",["95% of all users use the app for a time in this range.","The range is about the average, not about single people."],["The average was calculated 95% correctly.","The sum is exact. What's uncertain is whom you happened to ask."]],a:0,hint:"Picture many surveys, each with its own range.",why:"The method works about 95 times in 100."},
  {q:"You want a range half as wide. How many people do you need?",a:4*n,hint:"The square root must be twice as big.",why:`4 × ${n} = ${num(4*n)}. Its square root is ${2*r}, twice as big as ${r}.`}],
  f:{q:"Give the range that catches the true average about 95% of the time (2 standard errors each way).",f:["From","To"],a:[lo,hi],tol:.11,why:`√${n} = ${r}, so the standard error is ${s} ÷ ${r} = ${se}. ${m} − ${2*se} = ${lo}, and ${m} + ${2*se} = ${hi}.`}}});
add("statistics","gap","A real difference, or luck?",R=>{const k=R.pick([1,2]),[a,b,c]=R.pick([[3,4,5],[4,3,5]]).map(x=>x*k),z=R.pick([.5,1,1.5,3]),gap=c*z,A=R.i(200,300),B=A-gap,P={.5:"62%",1:"32%",1.5:"13%",3:"0.3%"}[z],big=z>2;
 return{d:{A,B,a,b,z},t:`<p>Two versions of a page were each shown to many random visitors. The average loading time was</p><p>old version: <b>${num(A)} ms</b>, standard error ${a}<br>new version: <b>${num(B)} ms</b>, standard error ${b}</p><p>Is the new one really faster? (ms is short for milliseconds.)</p>`,s:[
  {q:"How big is the gap, in milliseconds?",a:gap,hint:"Old minus new.",why:`${num(A)} − ${num(B)} = ${num(gap)}.`},
  {q:"Both averages wobble, so the gap wobbles too. Square both standard errors, add them, and take the square root. What's the standard error of the gap?",a:c,hint:`${a} × ${a} + ${b} × ${b} = ${c*c}`,why:`√(${a*a} + ${b*b}) = √${c*c} = ${c}.`},
  {q:"How many standard errors big is the gap?",a:z,tol:.011,hint:"Divide the gap by its standard error.",why:`${num(gap)} ÷ ${c} = ${z}.`},
  {q:"Many people draw the line at about 2. What do you conclude?",o:big?["Luck alone would rarely make such a gap",["It could easily be luck",`${z} is well above 2.`],["It's proven for certain","Rare isn't impossible."]]:["It could easily be luck",["Luck alone would rarely make such a gap",`${z} is below 2.`],["It's proven that both are equally fast","You haven't found a difference. That doesn't prove that there is none."]],a:0,hint:"Is your number above or below 2?",why:big?`${z} is well above 2.`:`${z} is below 2. You'd need more visitors to know.`},
  {q:`A computer gives the p-value: about ${P}. What does that mean?`,o:[`If both versions were equally fast, a gap this big or bigger, either way, would turn up in about ${P} of such tests.`,[`The chance that it was luck is ${P}.`,"That sounds alike, but it's a different question. The p-value starts from \"no difference\"."],[`The new version is ${P} faster.`,"It says nothing about how big the difference is."]],a:0,hint:"The p-value starts with \"suppose there's no difference\".",why:"It tells you how surprising your result would be if there were no difference."}],
  f:{q:"How many standard errors big is the gap between the two?",a:z,tol:.051,why:`The gap is ${num(gap)}. Its standard error is √(${a*a} + ${b*b}) = ${c}. ${num(gap)} ÷ ${c} = ${z}${big?", well above 2, so luck alone would rarely do that.":", below 2, so it could easily be luck."}`}}});
const scat=(y,l)=>{const M=Math.max(...y)+2,X=x=>40+x*72,Y=v=>150-v/M*130;return `<svg class="pl" viewBox="0 0 300 180" role="img" aria-label="${l}"><path d="M40 12V150H290" fill="none" stroke="var(--edge)" stroke-width="2"/>${[0,1,2,3].map(x=>`<text x="${X(x)}" y="170" text-anchor="middle" font-size="14" fill="currentColor">${x}</text>`).join("")}${y.map((v,i)=>`<circle cx="${X(i+1)}" cy="${Y(v)}" r="6" fill="var(--blue)"/><text x="${X(i+1)+12}" y="${Y(v)+5}" font-size="14" fill="currentColor">${v}</text>`).join("")}</svg>`};
add("statistics","line","The best line",R=>{const g=R.i(2,6),d=R.pick([-1,1,2]),y1=R.i(3,12)+(d<0?1:0),y=[y1,y1+g+3*d,y1+2*g],my=y1+g+d,b=my-2*g,S=2*g;
 return{d:{y,g,b},t:`<p>A small shop wrote down how much it sold on days with 1, 2 and 3 hours of sunshine: <b>${y.join(", ")}</b> ice creams. Find the line that fits best.</p>`,fig:scat(y,`Three dots. 1 hour: ${y[0]}. 2 hours: ${y[1]}. 3 hours: ${y[2]}.`),s:[
  {q:"What are the two averages?",f:["Hours","Ice creams"],a:[2,my],hint:"Add up three numbers, and divide by 3. Do it twice.",why:`6 ÷ 3 = 2, and ${y.reduce((a,b)=>a+b)} ÷ 3 = ${my}. The best line always goes through this point.`},
  {q:"For each day, multiply its distance from the average hours by its distance from the average sales. What do the three results add up to?",a:S,hint:`(1 − 2) × (${y[0]} − ${my}) + (2 − 2) × (${y[1]} − ${my}) + (3 − 2) × (${y[2]} − ${my})`,why:`${num(-(y[0]-my))} + 0 + ${par(y[2]-my)} = ${S}.`},
  {q:"Now square the distances of the hours only, and add them up: (−1)² + 0² + 1². What do you get?",a:2,hint:"1 + 0 + 1",why:"1 + 0 + 1 = 2."},
  {q:"Divide the first result by the second. That's how steep the line is: extra ice creams for each hour of sunshine.",a:g,hint:`${S} ÷ 2`,why:`${S} ÷ 2 = ${g}.`},
  {q:"Where does the line start, at 0 hours?",a:b,hint:`At 2 hours it's at ${my}. Go back 2 hours, with ${g} for each.`,why:`${my} − 2 × ${g} = ${num(b)}. So the line is: sales = ${num(b)} + ${g} × hours.`},
  {q:`By how much did the line miss on the day with 2 hours? (Real sales minus the line.)`,a:2*d,hint:`The line says ${my}. Really it was ${y[1]}.`,why:`${y[1]} − ${my} = ${num(2*d)}. No other straight line has a smaller total of squared misses.`}],
  f:{q:"The best line goes through the point of both averages. Its steepness is the sum of (hours − average) × (sales − average), divided by the sum of (hours − average)². Give both numbers of the line.",f:["Steepness","Start at 0 hours"],a:[g,b],why:`The averages are 2 and ${my}. The steepness is ${S} ÷ 2 = ${g}. The start is ${my} − 2 × ${g} = ${num(b)}.`}}});
add("statistics","many","Try often enough",R=>{const n=R.pick([10,20,40]),e=n*.05,none=.95**n,ans=1-none;
 return{d:{n,ans},t:`<p>A team tries <b>${n}</b> changes to a website. None of them does anything. Each one is tested separately, and luck makes a useless change look like a winner <b>5%</b> of the time.</p>`,s:[
  {q:"How many false winners do you expect on average?",a:e,hint:`5% of ${n}.`,why:`${n} × 0.05 = ${num(e)}.`},
  {q:"What's the chance that one useless change does <b>not</b> look like a winner?",a:.95,p:1,hint:"100% − 5%",why:"1 − 0.05 = 0.95."},
  {q:`And that none of the ${n} does? You'll need a calculator. Two decimals are enough.`,a:none,p:1,tol:.0051,hint:`Multiply 0.95 by itself, ${n} times: 0.95^${n}.`,why:`0.95^${n} is about ${num(none,2)}.`},
  {q:"So what's the chance of at least one false winner?",a:ans,p:1,tol:.0101,hint:"Take your last answer away from 1.",why:`1 − ${num(none,2)} is about ${num(ans,2)}, or ${pct(ans,0)}.`},
  {q:`One way to be more careful is to divide the 5% by the number of tests. What's the new cut-off for each test, in percent?`,a:5/n,pc:1,tol:.0006,hint:`5 ÷ ${n}`,why:`5% ÷ ${n} = ${num(5/n)}%. This is called the Bonferroni correction.`}],
  f:{q:"What's the chance that at least one of them looks like a winner? You'll need a calculator.",a:ans,p:1,tol:.0101,why:`None of them: 0.95^${n}, about ${num(none,2)}. At least one: 1 − ${num(none,2)}, about ${num(ans,2)}, or ${pct(ans,0)}.`}}});

/* ---------- matrices ---------- */
const TRI=[[3,4,5],[4,3,5],[6,8,10],[8,6,10]];
add("matrices","arrows","Adding arrows",R=>{const T=R.pick(TRI),w=[T[0]*R.pick([1,-1]),T[1]*R.pick([1,-1])],c=R.i(2,3);let u,v;do{u=[R.nz(-3,3),R.nz(-3,3)];v=[w[0]-c*u[0],w[1]-c*u[1]]}while(!v[0]&&!v[1]||Math.max(...v.map(Math.abs))>9||u[0]*v[1]==u[1]*v[0]);
 return{d:{u,v,c,len:T[2]},t:`<p>A drone flies along the arrow <b>u = ${vec(...u)}</b> ${W[c]=="two"?"twice":"three times"}, and then once along <b>v = ${vec(...v)}</b>. The first number means steps to the right, the second one steps up. How far is it from the start?</p>`,fig:plane([[...u,"u"],[...v,"v"]],`Two arrows from the middle: u to ${num(u[0])}, ${num(u[1])} and v to ${num(v[0])}, ${num(v[1])}.`),s:[
  {q:`What is ${c} × u?`,f:["Right","Up"],a:[c*u[0],c*u[1]],hint:`Multiply both numbers by ${c}. A minus means left, or down.`,why:`${vec(c*u[0],c*u[1])}. The arrow gets ${c} times as long, in the same direction.`},
  {q:"Now add v. Where does the drone end up?",f:["Right","Up"],a:w,hint:"First number plus first number, second plus second.",why:`[${num(c*u[0])} + ${par(v[0])}, ${num(c*u[1])} + ${par(v[1])}] = ${vec(...w)}.`},
  {q:"How far is that from the start, in a straight line?",a:T[2],tol:.051,hint:`Square both numbers, add them, and take the square root: √(${w[0]**2} + ${w[1]**2}).`,why:`√(${w[0]**2} + ${w[1]**2}) = √${T[2]**2} = ${T[2]}. That's Pythagoras.`}],
  f:{q:"How far is it from the start, in a straight line?",a:T[2],tol:.051,why:`It ends at ${c} × ${vec(...u)} + ${vec(...v)} = ${vec(...w)}. The distance is √(${w[0]**2} + ${w[1]**2}) = ${T[2]}.`}}});
add("matrices","alike","How alike?",R=>{const L=[[3,4,5],[4,3,5],[6,8,10],[8,6,10],[5,12,13],[12,5,13]],A=R.pick(L);let B;do B=R.pick(L);while(B[0]*A[1]==B[1]*A[0]);const a=A.slice(0,2);let b=B.slice(0,2);const m=R.i(0,3);if(m==1)b=[-b[0],-b[1]];if(m==2)b=[A[1]*(B[2]>9?2:1),-A[0]*(B[2]>9?2:1)];const lb=Math.hypot(...b),dot=a[0]*b[0]+a[1]*b[1],cos=dot/A[2]/lb,k=cos>.001?0:cos<-.001?2:1;
 const o=["Their tastes point much the same way","Their tastes have nothing to do with each other","Their tastes are nearly opposite"];
 return{d:{a,b,cos},t:`<p>Two people rate action films and comedies. Plus means they like it, minus means they don't.</p><p>Kim: <b>${vec(...a)}</b><br>Lee: <b>${vec(...b)}</b></p>`,fig:plane([[...a,"Kim"],[...b,"Lee"]],`Two arrows from the middle: Kim to ${a.map(x=>num(x)).join(", ")} and Lee to ${b.map(x=>num(x)).join(", ")}.`),s:[
  {q:"What's the dot product?",a:dot,hint:"Multiply the two first numbers. Multiply the two second numbers. Add up.",why:`${num(a[0])} × ${par(b[0])} + ${num(a[1])} × ${par(b[1])} = ${num(dot)}.`},
  {q:"How long is each arrow?",f:["Kim","Lee"],a:[A[2],lb],tol:.051,hint:"Square both numbers, add them, and take the square root.",why:`√(${a[0]**2} + ${a[1]**2}) = ${A[2]}, and √(${b[0]**2} + ${b[1]**2}) = ${lb}.`},
  {q:"Divide the dot product by both lengths. What do you get? (That's the cosine similarity.)",a:cos,tol:.0051,hint:`${num(dot)} ÷ (${A[2]} × ${lb})`,why:`${num(dot)} ÷ ${A[2]*lb} is ${cos==+cos.toFixed(2)?"":"about "}${num(cos,2)}.`},
  {q:"What does that tell you?",o:[o[k],...o.filter((_,i)=>i!=k)],a:0,hint:"It's always between −1 (opposite) and 1 (the same direction). 0 is a right angle.",why:`1 would be exactly the same direction, 0 a right angle, and −1 exactly opposite. Here it's ${num(cos,2)}.`}],
  f:{q:"What's the cosine similarity? (The dot product, divided by both lengths.) Two decimals are enough.",a:cos,tol:.0051,why:`The dot product is ${num(dot)}, and the lengths are ${A[2]} and ${lb}. ${num(dot)} ÷ (${A[2]} × ${lb}) is ${cos==+cos.toFixed(2)?"":"about "}${num(cos,2)}.`}}});
const mv=(m,x,y)=>[m[0]*x+m[1]*y,m[2]*x+m[3]*y],mm=(p,q)=>[p[0]*q[0]+p[1]*q[2],p[0]*q[1]+p[1]*q[3],p[2]*q[0]+p[3]*q[2],p[2]*q[1]+p[3]*q[3]],det=m=>m[0]*m[3]-m[1]*m[2];
const sum=(a,b,c,d)=>`${num(a)} × ${par(b)} + ${par(c)} × ${par(d)}`;
add("matrices","move","Move a point",R=>{let m;do m=[R.i(-3,3),R.i(-3,3),R.i(-3,3),R.i(-3,3)];while(!det(m));const x=R.i(2,5),y=R.nz(-3,4),p=mv(m,x,y);
 return{d:{m,x,y,p},t:`<p>A game moves every point of a drawing with the matrix</p><p>${mat(m)}</p><p>Where does the point <b>${vec(x,y)}</b> go?</p>`,s:[
  {q:"Read the first column, from top to bottom. That's where [1, 0] goes, the arrow one step to the right.",f:["Right","Up"],a:[m[0],m[2]],hint:"The first column is the left one.",why:`[1, 0] goes to ${vec(m[0],m[2])}.`},
  {q:"And the second column? That's where [0, 1] goes, the arrow one step up.",f:["Right","Up"],a:[m[1],m[3]],hint:"The second column is the right one.",why:`[0, 1] goes to ${vec(m[1],m[3])}.`},
  {q:`The point ${vec(x,y)} is ${x} steps along the first arrow and ${num(y)} along the second. So take ${x} × the first column plus ${par(y)} × the second. Where does it go?`,f:["Right","Up"],a:p,hint:`Right: ${sum(x,m[0],y,m[1])}. Up: ${sum(x,m[2],y,m[3])}.`,why:`[${sum(x,m[0],y,m[1])}, ${sum(x,m[2],y,m[3])}] = ${vec(...p)}.`}],
  f:{q:"Where does it go?",f:["Right","Up"],a:p,why:`${x} × ${vec(m[0],m[2])} + ${par(y)} × ${vec(m[1],m[3])} = ${vec(...p)}.`}}});
add("matrices","two","One move after another",R=>{let a,b,p,r;do{a=[R.i(-2,3),R.i(-2,3),R.i(-2,3),R.i(-2,3)];b=[R.i(-2,3),R.i(-2,3),R.i(-2,3),R.i(-2,3)];p=mm(b,a);r=mm(a,b)}while(!det(a)||!det(b)||p.join()==r.join());
 const F=["Top left","Top right","Bottom left","Bottom right"];
 return{d:{a,b,p},t:`<p>First comes move A, then move B:</p><p class="mxs"><span>A = ${mat(a)}</span><span>B = ${mat(b)}</span></p><p>Which single matrix does both?</p>`,s:[
  {q:"The move that comes first stands on the right, next to the point. So which product is it?",o:["B × A",["A × B","That would do B first, and then A."]],a:0,hint:"Read it like B(A(point)): the inner one happens first.",why:"B × A means: do A first, and then B."},
  {q:"Top left: the first row of B with the first column of A.",a:p[0],hint:sum(b[0],a[0],b[1],a[2]),why:`${sum(b[0],a[0],b[1],a[2])} = ${num(p[0])}.`},
  {q:"Top right: the first row of B with the second column of A.",a:p[1],hint:sum(b[0],a[1],b[1],a[3]),why:`${sum(b[0],a[1],b[1],a[3])} = ${num(p[1])}.`},
  {q:"Now the bottom row, with the second row of B.",f:["Bottom left","Bottom right"],a:[p[2],p[3]],hint:`${sum(b[2],a[0],b[3],a[2])}, and ${sum(b[2],a[1],b[3],a[3])}`,why:`${sum(b[2],a[0],b[3],a[2])} = ${num(p[2])}, and ${sum(b[2],a[1],b[3],a[3])} = ${num(p[3])}. So B × A = ${mat(p)}`},
  {q:`The other way round, A × B is ${mat(r)}. What does that show?`,o:["The order of the two moves matters",["One of the two must be wrong","Both are right. They answer different questions."]],a:0,hint:"Compare the two results.",why:"With matrices, the order usually matters. Turning and then stretching isn't the same as stretching and then turning."}],
  f:{q:"Give the matrix B × A, which does A first and then B.",f:F,a:p,why:`Each number is a row of B with a column of A: ${sum(b[0],a[0],b[1],a[2])} = ${num(p[0])}; ${sum(b[0],a[1],b[1],a[3])} = ${num(p[1])}; ${sum(b[2],a[0],b[3],a[2])} = ${num(p[2])}; ${sum(b[2],a[1],b[3],a[3])} = ${num(p[3])}.`}}});
add("matrices","undo","Can you undo it?",R=>{const flat=R.i(0,2)==0;let m;do{m=[R.nz(-4,4),R.nz(-4,4),R.nz(-4,4),R.nz(-4,4)]}while(flat?det(m)!=0:![1,-1,2,-2].includes(det(m)));const D=det(m),v=[m[3],-m[1],-m[2],m[0]].map(x=>x||0);
 return{d:{m,D},t:`<p>A matrix moves every point of a picture:</p><p>${mat(m)}</p><p>Can another matrix bring all points back?</p>`,s:[
  {q:"Work out the determinant: top left × bottom right, minus top right × bottom left.",a:D,hint:`${num(m[0])} × ${par(m[3])} − ${par(m[1])} × ${par(m[2])}`,why:`${num(m[0]*m[3])} − ${par(m[1]*m[2])} = ${num(D)}.`},
  {q:"A square with an area of 1 is moved by this matrix. What's its area afterwards?",a:Math.abs(D),hint:"It's the determinant without its sign.",why:D?`The size of the determinant: ${Math.abs(D)}.${D<0?" The minus says that the picture was also flipped over, like in a mirror.":""}`:"0: the square is squashed flat onto a line."},
  {q:"So can the move be undone?",o:D?["Yes, no two points land on the same place",["No, some points land on the same place","That happens only when the determinant is 0."]]:["No, some points land on the same place",["Yes, no two points land on the same place","The determinant is 0, so everything is squashed onto a line."]],a:0,hint:"It works unless the determinant is 0.",why:D?"The determinant isn't 0, so there's an inverse.":"The determinant is 0, so there's no inverse."},
  D?{q:"Build the inverse. Swap top left and bottom right, and change the sign of the other two. What do you have so far?",f:["Top left","Top right","Bottom left","Bottom right"],a:v,hint:`${num(m[0])} and ${num(m[3])} change places. ${num(m[1])} and ${num(m[2])} change their sign.`,why:`${mat(v)} Now divide every number by the determinant, ${num(D)}. That gives the inverse: ${mat(v.map(x=>x/D))}`}
   :{q:`See it happen. Where does the point ${vec(m[1],-m[0])} go?`,f:["Right","Up"],a:[0,0],hint:`${sum(m[0],m[1],m[1],-m[0])}, and ${sum(m[2],m[1],m[3],-m[0])}`,why:"It lands on [0, 0]. So does the point [0, 0] itself. Afterwards nobody can tell which of the two it was."}],
  f:{q:"What's its determinant?",a:D,why:`${num(m[0])} × ${par(m[3])} − ${par(m[1])} × ${par(m[2])} = ${num(D)}. ${D?"It isn't 0, so the move can be undone.":"It's 0, so the move can't be undone."}`}}});
add("matrices","solve","Two unknown numbers",R=>{let a1,b1,k,b2;do{a1=R.i(1,3);b1=R.i(2,4);k=R.i(2,3);b2=R.i(1,5)}while(k*b1<=b2);const x=R.i(2,6),y=R.i(2,7),a2=k*a1,c1=a1*x+b1*y,c2=a2*x+b2*y,dy=k*b1-b2;
 const l=(a,b)=>`${s1(a,"coffee")} and ${s1(b,"cake")}`;
 return{d:{a1,b1,c1,a2,b2,c2,x,y},t:`<p>Two bills from the same café:</p><p>${l(a1,b1)}: <b>$${c1}</b><br>${l(a2,b2)}: <b>$${c2}</b></p><p>What does each cost? As equations: ${a1==1?"":a1}x + ${b1}y = ${c1} and ${a2}x + ${b2==1?"":b2}y = ${c2}.</p>`,s:[
  {q:`Make the coffees match. Order everything on the first bill ${k==2?"twice":"three times"}. How many cakes is that, and what does it cost?`,f:["Cakes","Dollars"],a:[k*b1,k*c1],hint:`Multiply everything by ${k}.`,why:`${l(a2,k*b1)} cost $${k*c1}.`},
  {q:"Compare that with the second bill. Both now have the same number of coffees. How many more cakes, and how many more dollars?",f:["Cakes","Dollars"],a:[dy,k*c1-c2],hint:`${k*b1} − ${b2} cakes, and ${k*c1} − ${c2} dollars.`,why:`${s1(dy,"cake")} more, for $${k*c1-c2} more. The coffees are gone.`},
  {q:"So what does one cake cost?",a:y,hint:`${k*c1-c2} ÷ ${dy}`,why:`${k*c1-c2} ÷ ${dy} = ${y}.`},
  {q:"Go back to the first bill. What does one coffee cost?",a:x,hint:`${s1(b1,"cake")} cost ${b1} × ${y} = ${b1*y}. What's left of $${c1}, for ${s1(a1,"coffee")}?`,why:`(${c1} − ${b1*y}) ÷ ${a1} = ${x}. Check it with the second bill: ${a2} × ${x} + ${b2} × ${y} = ${c2}.`}],
  f:{q:"What does each cost, in dollars?",f:["Coffee","Cake"],a:[x,y],why:`Take the first bill ${k==2?"twice":"three times"}: ${l(a2,k*b1)} for $${k*c1}. Compared with the second bill, ${s1(dy,"cake")} more for $${k*c1-c2}, so a cake costs $${y}. Then a coffee costs (${c1} − ${b1*y}) ÷ ${a1} = $${x}.`}}});
add("matrices","reach","How far can two arrows take you?",R=>{const k=R.pick([-2,-1,2,3]),u=[R.nz(-2,2),R.nz(-3,3)],dep=R.yes();const v=[k*u[0],k*u[1]];if(!dep){let e;do e=R.nz(-3,3);while(v[1]+e==0);v[1]+=e}const D=u[0]*v[1]-u[1]*v[0];
 const o=dep?["Only the points on one line",["Every point","Both arrows point along the same line, so you never leave it."],["Only the start","You can still go up and down the line."]]:["Every point",["Only the points on one line","That happens only if one arrow is a multiple of the other."],["Only the two arrow tips","You may also stretch the arrows and add them."]];
 const why=dep?`v is ${num(k)} × u, so it brings nothing new.`:"The arrows point along different lines. Together they reach everything on the flat surface.";
 return{d:{u,v,dep},t:`<p>You may walk only along two arrows, as far as you like, forward or backward:</p><p><b>u = ${vec(...u)}</b> and <b>v = ${vec(...v)}</b></p><p>Which points can you reach from the start?</p>`,fig:plane([[...v,"v"],[...u,"u"]],`Two arrows from the middle: u to ${num(u[0])}, ${num(u[1])} and v to ${num(v[0])}, ${num(v[1])}.`),s:[
  {q:"Is v just a stretched u? Look at the first numbers: what must you multiply the first number of u by, to get the first number of v?",a:k,hint:`${num(u[0])} times what is ${num(v[0])}?`,why:`${num(u[0])} × ${par(k)} = ${num(v[0])}.`},
  {q:`Multiply the second number of u by ${num(k)} too. What do you get?`,a:k*u[1],hint:`${num(u[1])} × ${par(k)}`,why:`${num(u[1])} × ${par(k)} = ${num(k*u[1])}. The second number of v is ${num(v[1])}, ${dep?"the same":"something else"}.`},
  {q:"So which points can you reach?",o,a:0,hint:"If v is a stretched u, both arrows lie on the same line.",why},
  {q:"Check it with the determinant of the matrix that has u and v as its columns.",a:D,hint:`${num(u[0])} × ${par(v[1])} − ${par(v[0])} × ${par(u[1])}`,why:`${num(u[0]*v[1])} − ${par(v[0]*u[1])} = ${num(D)}. ${dep?"It's 0, as always when one arrow is a multiple of the other.":"It isn't 0, so the arrows are independent."}`}],
  f:{q:"Which points can you reach?",o,a:0,why}}});

/* ---------- reading what people type ---------- */
/* a number, with an optional minus, thousands commas, a fraction such as 3/4, or a percent sign. null if it isn't one */
function read(t){t=String(t).trim().replace(/[−–]/g,"-").replace(/^\$\s*/,"").replace(/\s+/g,"");const pc=t.endsWith("%");if(pc)t=t.slice(0,-1);
 const N="-?(?:\\d{1,3}(?:,\\d{3})+|\\d+)?(?:\\.\\d+)?",m=new RegExp(`^(${N})(?:/(${N}))?$`).exec(t);if(!m||!/\d/.test(m[1])||m[2]!==undefined&&!/\d/.test(m[2]))return null;
 const g=x=>parseFloat(x.replace(/,/g,"")),v=m[2]===undefined?g(m[1]):g(m[1])/g(m[2]);return Number.isFinite(v)?{v,pc}:null}
/* "ok", "no", or a sentence that says what to fix */
function judge(st,vals){const A=st.f?st.a:[st.a];let ok=true;for(let i=0;i<A.length;i++){const where=st.f?` in "${st.f[i]}"`:"";if(!String(vals[i]??"").trim())return st.f?`Something is missing${where}.`:"Type a number first.";const r=read(vals[i]);if(!r)return `That isn't a number I can read${where}. Type something like 12, −3, 0.25 or 1/4.`;
  let v=r.v;if(r.pc&&!st.pc){if(!st.p)return `This isn't a percentage${where}. Leave out the % sign.`;v/=100}
  const tol=(st.tol??.0005)+1e-9;if(st.p&&!r.pc&&v>1&&Math.abs(v/100-A[i])<=tol)return `A chance is never more than 1. Did you mean ${num(v)}%? Then type the % sign too.`;
  if(st.pc&&!r.pc&&v<1&&Math.abs(v*100-A[i])<=tol&&Math.abs(v-A[i])>tol)return `The question asks for percent. Your number would be ${num(v*100)}%.`;
  if(Math.abs(v-A[i])>tol)ok=false}return ok?"ok":"no"}
const optT=o=>Array.isArray(o)?o[0]:o;
const show=st=>st.o?optT(st.o[st.a]):st.f?st.f.map((n,i)=>`${n}: ${num(st.a[i])}`).join(", "):st.p?(Math.abs(st.a-+st.a.toFixed(4))<1e-9?`${num(st.a)}, or ${pct(st.a)}`:`about ${num(st.a,3)}, or ${pct(st.a,1)}`):st.pc?`${num(st.a,st.tol>.5?0:3)}%`:num(st.a,Math.abs(st.a-+st.a.toFixed(3))<1e-9?3:st.tol>.05?1:2);
const figOf=(p,k)=>typeof p.fig=="function"?p.fig(k):p.fig||"";
const note=st=>st.p?"As 1/4, 0.25 or 25%.":st.pc?"In percent.":"";
const inputs=(st,id,lab)=>`<div class="mi">${(st.f||[""]).map((n,i)=>st.f?`<label>${n}<input type="text" autocomplete="off" spellcheck="false" data-k="${i}" aria-describedby="${lab}"></label>`:`<input type="text" autocomplete="off" spellcheck="false" data-k="0" aria-labelledby="${lab}">`).join("")}</div>${note(st)?`<p class="muted mn">${note(st)}</p>`:""}`;
const KEY="cs-mathprac",saved=()=>SAVE.read(KEY),save=o=>SAVE.write(KEY,{...saved(),...o});
const byId=id=>SKILLS.find(s=>s.id==id),fresh=()=>1+Math.floor(Math.random()*2e9);

/* ---------- a worked example ---------- */
function worked(box,sk,seed){const p=sk.gen(rng(seed));box.innerHTML=`<div class="mp">${p.t}${figOf(p,p.s.length)}</div><ol class="ws">${p.s.map(s=>`<li>${s.q}<div class="wa"><b>${show(s)}</b><span>${s.why}</span></div></li>`).join("")}</ol>`}

/* ---------- one step at a time ---------- */
function drill(box,sk,seed){let p,i,order,tries;const id="d-"+sk.id;
 box.innerHTML=`<div class="mp"></div><ol class="ws"></ol><form novalidate><p class="mq" id="${id}-q" tabindex="-1"></p><div class="ma"></div><div class="row mb"></div></form><div class="mm" role="status"></div>`;
 const [mp,ol,form]=box.children,q=form.children[0],ma=form.children[1],mb=form.children[2],mm=box.children[3];
 const start=s=>{p=sk.gen(rng(s));i=0;order=null;ol.innerHTML="";mm.innerHTML="";step()};
 function step(f){tries=0;mp.innerHTML=p.t+figOf(p,i);const st=p.s[i];
  if(!st){const n=(saved()[sk.id]|0)+1;save({[sk.id]:n});q.innerHTML=`<b>Solved.</b> ${n==1?"Do one more, to see whether it sticks.":n<4?`That's ${n} of this kind.`:`That's ${n} of this kind. You're ready for the test.`}`;ma.innerHTML="";mb.innerHTML=`<button type="button" class="primary" data-a="new">${sk.id=="build"?"Another proof":"Again, with new numbers"}</button>`;if(f)mb.firstChild.focus({preventScroll:true});return}
  q.innerHTML=`<span class="stepno">Step ${i+1} of ${p.s.length}</span>${st.q}`;
  if(st.o){order=rng(p.seed||(p.seed=fresh())).sh(st.o.map((_,k)=>k));if(st.o.length==2&&/^(Yes|True)$/.test(st.o[0]))order=[0,1];ma.innerHTML=`<div class="mo" role="group" aria-labelledby="${id}-q">${order.map(k=>`<button type="button" data-o="${k}">${optT(st.o[k])}</button>`).join("")}</div>`}
  else ma.innerHTML=inputs(st,id,id+"-q");
  mb.innerHTML=(st.o?"":'<button type="submit" class="primary">Check</button>')+'<button type="button" data-a="hint">Hint</button><button type="button" data-a="show">Show me</button>';
  if(f)(ma.querySelector("input")||q).focus({preventScroll:true})}
 const next=(st,how)=>{ol.insertAdjacentHTML("beforeend",`<li>${st.q}<div class="wa"><b>${show(st)}</b><span>${st.why}</span></div></li>`);mm.innerHTML=how+" "+st.why;i++;step(1)};
 const wrong=t=>{tries++;mm.innerHTML=`<span class="no">Not quite.</span> ${t}`};
 form.addEventListener("submit",e=>{e.preventDefault();const st=p.s[i];if(!st||st.o)return;const I=[...ma.querySelectorAll("input")],r=judge(st,I.map(x=>x.value));
  I.forEach(x=>x.setAttribute("aria-invalid",r=="ok"?"false":"true"));if(r=="ok")next(st,'<span class="ok">Right.</span>');else{if(r=="no")wrong(tries?st.hint:"Try again, or ask for a hint.");else mm.textContent=r;(I.find(x=>!read(x.value))||I[0]).focus({preventScroll:true})}});
 box.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const st=p.s[i];
  if(b.dataset.a=="new"){start(fresh());(ma.querySelector("input")||q).focus({preventScroll:true});box.scrollIntoView({block:"nearest"})}
  else if(b.dataset.a=="hint")mm.innerHTML="<b>Hint:</b> "+st.hint;
  else if(b.dataset.a=="show")next(st,`<b>The answer is ${show(st)}.</b>`);
  else if(b.dataset.o){const k=+b.dataset.o;if(k==st.a)next(st,'<span class="ok">Right.</span>');else wrong(Array.isArray(st.o[k])?st.o[k][1]:st.hint)}});
 start(seed)}

/* ---------- the test ---------- */
const SUBS={logic:["Logic and proof","practice-logic.html"],probability:["Probability","practice-probability.html"],statistics:["Statistics","practice-statistics.html"],matrices:["Vectors and matrices","practice-matrices.html"]};
function test(box,sub){let T=null,warned=false;
 const own=SKILLS.filter(s=>s.sub==sub),last=()=>{const s=saved(),a=[[sub,SUBS[sub][0]],["all","All four subjects"]].filter(x=>s["test-"+x[0]]).map(x=>`${x[1]}: ${esc(s["test-"+x[0]])}`);return a.length?`Your last test in this browser. ${a.join(". ")}.`:""};
 box.innerHTML=`<div class="row"><button type="button" class="primary" data-go="own">Test me on ${SUBS[sub][0].toLowerCase()} (${own.length} questions)</button><button type="button" data-go="all">Mix all four subjects (12 questions)</button></div><p class="muted" id="tLast" style="margin-top:12px">${last()}</p><div id="tRes" role="status"></div><form id="tForm2" novalidate></form>`;
 const res=$("tRes"),form=$("tForm2");
 function go(all){const R=rng(fresh()),L=all?Object.keys(SUBS).flatMap(k=>R.sh(SKILLS.filter(s=>s.sub==k)).slice(0,3)):own;warned=false;res.innerHTML="";
  T={all,q:L.map(sk=>{const p=sk.gen(rng(fresh())),l=p.s.at(-1),f=p.f===l||!p.f?l:{...p.f,why:p.f.why||l.why};return{sk,p,f,order:f.o&&R.sh(f.o.map((_,k)=>k))}})};
  form.innerHTML=T.q.map(({sk,p,f,order},n)=>`<div class="q mt1" data-n="${n}" role="group" aria-labelledby="t${n}h"><h3 id="t${n}h" tabindex="-1">Question ${n+1}: ${sk.name}</h3><div class="mp">${p.t}${figOf(p,0)}</div><p class="mq" id="t${n}q">${f.q}</p>${f.o?`<div class="mr" role="radiogroup" aria-labelledby="t${n}q">${order.map(k=>`<label><input type="radio" name="t${n}" value="${k}"><span>${optT(f.o[k])}</span></label>`).join("")}</div>`:inputs(f,"t"+n,`t${n}q`)}<div class="tr"></div></div>`).join("")+'<div class="row"><button type="submit" class="primary">Check my answers</button></div><p class="msg" id="tMsg" role="status" style="margin-top:12px"></p>';
  $("t0h").focus({preventScroll:true});$("t0h").scrollIntoView({block:"start"})}
 const answer=(f,el)=>f.o?(x=>x?+x.value:null)(el.querySelector("input:checked")):[...el.querySelectorAll(".mi input")].map(x=>x.value);
 form.addEventListener("submit",e=>{e.preventDefault();if(!T||T.done)return;const els=[...form.querySelectorAll(".mt1")],J=T.q.map(({f},n)=>{const a=answer(f,els[n]);if(f.o)return a==null?"Choose an answer.":a==f.a?"ok":"no";return judge(f,a)});
  const open=J.map((r,n)=>r=="ok"||r=="no"?0:n+1).filter(Boolean);
  if(open.length&&!warned){warned=true;els.forEach((el,n)=>{const bad=open.includes(n+1);el.querySelectorAll(".mi input").forEach(x=>x.setAttribute("aria-invalid",bad));el.querySelector(".tr").innerHTML=bad?`<p class="no">${J[n]}</p>`:""});$("tMsg").innerHTML=`Please look at question ${open.join(", ").replace(/, (\d+)$/," and $1")} again. Or press the button once more, and they count as not solved.`;return}
  T.done=true;const right=J.filter(r=>r=="ok").length,miss=T.q.filter((_,n)=>J[n]!="ok");
  els.forEach((el,n)=>{const{f,p,sk}=T.q[n],ok=J[n]=="ok";el.querySelectorAll("input").forEach(x=>{x.type=="radio"?x.disabled=true:x.readOnly=true;x.removeAttribute("aria-invalid")});
   el.querySelector(".tr").innerHTML=`<p>${ok?'<span class="ok">Right.</span>':`<span class="no">Not solved.</span> The answer is <b>${show(f)}</b>.`} ${f.why}</p><details><summary>See every step</summary><ol class="ws">${p.s.map(s=>`<li>${s.q}<div class="wa"><b>${show(s)}</b><span>${s.why}</span></div></li>`).join("")}</ol></details>`});
  save({["test-"+(T.all?"all":sub)]:`${right} of ${T.q.length}`});$("tLast").textContent=last();form.lastElementChild.previousElementSibling.remove();$("tMsg").textContent="";
  res.innerHTML=`<div class="panel tres"><h3 tabindex="-1" id="tHead">${right} of ${T.q.length} solved</h3><p>${!miss.length?"All of them. You can do this on your own.":right>=T.q.length*.7?"Good work. Look at what's left:":"That shows you where to practice. Start with these:"}</p>${miss.length?`<ul>${miss.map(({sk})=>`<li><a href="${sk.sub==sub?"":SUBS[sk.sub][1]}#${sk.id}">${sk.name}</a>${T.all?` (${SUBS[sk.sub][0].toLowerCase()})`:""}</li>`).join("")}</ul>`:""}<p>Below, each question now shows its solution. A new test always has new numbers.</p></div>`;$("tHead").focus({preventScroll:true});box.scrollIntoView({block:"start"})});
 box.addEventListener("click",e=>{const b=e.target.closest("[data-go]");if(b)go(b.dataset.go=="all")})}

window.PRACTICE={SKILLS,rng,judge,read,show,
 mount(sub,seeds){document.querySelectorAll("[data-worked]").forEach(b=>worked(b,byId(b.dataset.worked),seeds[b.dataset.worked][0]));
  document.querySelectorAll("[data-drill]").forEach(b=>drill(b,byId(b.dataset.drill),seeds[b.dataset.drill][1]));test($("test-box"),sub)}};
})();

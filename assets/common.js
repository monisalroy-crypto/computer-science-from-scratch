/* Loaded in the head of every page: the course order, site bar, saved progress, quiz, phone table labels, keyboard focus.
   To add a lesson, put it in TOPICS below. Numbers, Back and Next links and the home page follow from the order here. */
window.COURSE=(()=>{
const PARTS=[
 ["foundations","Foundations","What a computer is, and how to think a problem through."],
 ["physical","The physical computer","What the machine is made of, from switches up."],
 ["system","System software","The software that runs everything else."],
 ["thinking","Programming and algorithms","How to tell a computer what to do."],
 ["connected","Connected computing","What happens when computers talk to each other."],
 ["data","Data systems","Where data is kept, and how it turns into answers."],
 ["building","Building software","How real apps are made and kept running."],
 ["trust","Trust and security","How systems and people stay safe."],
 ["smart","Intelligent computing","How computers learn from examples."],
 ["advanced","Advanced computer science","The big questions, and what computers can never do."],
 ["world","Technology in the real world","How it all gets used, and what it means for people."]];
/* file, title, one-line summary, what you do there, part */
const TOPICS=[
 ["01-what-is-a-computer.html","What a computer is","The big picture: input, processing, memory, output.","Sort everyday things into input, processing, memory and output.","foundations"],
 ["computational-thinking.html","Computational thinking","How to turn a messy problem into steps that a computer could follow.","Plan a party in pieces, guide a robot, trace a flowchart.","foundations"],
 ["binary-and-logic.html","Binary and logic","How computers count with 0 and 1, and how true-or-false rules become wiring and code.","Light bulbs to make numbers, and see one rule as a circuit, a gate and an if.","foundations"],
 ["maths-you-use.html","Math you actually use","Clock math, doubling, groups and one-way sums, all in pictures.","Turn a clock, sort friends into groups, and share a secret in public.","foundations"],
 ["counting-and-chance.html","Counting and chance","How to count choices without listing them, and put a number on luck.","Flip coins, meet the birthday surprise, and see what a positive test really means.","foundations"],
 ["proof.html","Proof and discrete math","How to be certain that something is always true, not just usually.","Break a pattern, solve the four-card puzzle, and sieve out the primes.","foundations"],
 ["linear-algebra.html","Linear algebra","Vectors and matrices: the math behind 3D games, recommendations and AI.","Drag arrows, compare film tastes, and turn a house with four numbers.","foundations"],
 ["graph-theory.html","Graph theory","The math of connections: roads, friends, web links and networks.","Try to cross seven bridges, wire up villages cheaply, and fit exams into three days.","foundations"],
 ["electricity.html","Electricity and switches","How electricity carries a 0 or a 1, and how a transistor works.","Save an LED from burning out, and add noise until the bits fail.","physical"],
 ["electronics.html","Electronics in the real world","How a small computer senses things and controls lights, locks and motors.","Connect a lock safely, turn heat into a number, and tune a thermostat.","physical"],
 ["gates-to-cpu.html","Gates to CPU","How logic gates stack up into a working computer.","Build an adder and step a tiny CPU through a program.","physical"],
 ["inside-the-box.html","Inside the box","What's on a motherboard, and how the parts talk.","Explore a board, race a film down different roads, and cool a hot chip.","physical"],
 ["processors.html","Kinds of processor","CPU, GPU, TPU and NPU, Arm and x86, and who is good at what.","Give out jobs, add cores, and watch a chip guess.","physical"],
 ["assembly.html","Assembly language and floating point","The language closest to the machine, and how it stores decimals.","Run tiny programs line by line, and flip the bits of a number.","physical"],
 ["05-media.html","Pixels, sound and compression","How text, pictures and sound become numbers, and how files shrink.","See emoji as bytes, paint pixels, sample a sound wave, squeeze files.","physical"],
 ["06-operating-systems.html","Operating systems","How Windows, macOS, Android and Linux run everything else.","Juggle apps on a CPU, manage memory and files, try the command line.","system"],
 ["terminal.html","The terminal, scripts, SSH and cron","Control a computer by typing, even one that's far away, and set jobs on a timer.","Practice in a safe terminal, run a script, and build a cron schedule.","system"],
 ["linux.html","Linux fundamentals","The system behind most servers: folders, rights, packages and services.","Set file permissions, keep a service alive, and find out why a server is down.","system"],
 ["looking-after.html","Looking after your computer","Spec sheets, backups and a calm way to fix things.","Solve mystery faults, read a spec sheet, test a backup plan against a fire.","system"],
 ["program-memory.html","How programs use memory","Where values live while a program runs, and who tidies up.","Follow shared lists, stack up function calls, and read past the end of a box.","system"],
 ["threads-and-locks.html","Threads and locks","What happens when a computer does several things at once, and how it goes wrong.","Make a bank account lose money, fix it with a lock, and get two robots stuck.","system"],
 ["07-algorithms.html","Algorithms","Step-by-step recipes for sorting and searching, and why speed matters.","Race five sorting methods, play guess-my-number, fill hash drawers.","thinking"],
 ["08-programming.html","Programming basics","Variables, decisions, loops and functions, with Python you can run.","Watch variables change line by line, and run Python in a playground.","thinking"],
 ["programming-practice.html","Programming practice","Write your own programs, from one line to a small project, and fix broken ones.","Solve 12 checked exercises, repair 6 broken programs, build a quiz game.","thinking"],
 ["debugging.html","Debugging and error messages","A calm routine for finding out why code went wrong.","Read a crash report, step through a bug, and cut a problem in half.","thinking"],
 ["coding-setup.html","Setting up to code","VS Code, the terminal, folders and packages: running code on your own computer.","Practice the terminal safely, read error messages, build a project folder.","thinking"],
 ["10-programming-2.html","Programming, part 2","Objects, errors, files, scope and randomness.","Make pet objects, roll 10,000 dice, catch errors, save a pretend file.","thinking"],
 ["ways-to-program.html","Ways to program","Step by step, with objects or with functions, and how to choose a language.","Write one order in three styles, and catch a bug early.","thinking"],
 ["libraries.html","Libraries, frameworks and packages","How to use other people's code, and stay safe.","Read version numbers, settle a quarrel between packages, and judge a license.","thinking"],
 ["09-data-structures.html","Data structures","Lists, stacks, queues, trees and maps: ways to organize data.","Push and pop a stack, run a queue, grow a tree, explore a friend graph.","thinking"],
 ["data-structures-2.html","Advanced data structures","Heaps, tries, balanced trees and a filter that says maybe.","Run a hospital queue, finish words, and fool a Bloom filter.","thinking"],
 ["problem-patterns.html","Problem-solving patterns","Seven ideas that crack a great many problems.","Find a heavy coin, explore a maze two ways, and place six queens.","thinking"],
 ["regex.html","Finding text with patterns","Regular expressions: describe a pattern, and find every match.","Light up matches as you type, and solve six challenges.","thinking"],
 ["12-networks.html","Networks and the internet","How a message gets from your phone to a server and back.","Follow a web request hop by hop, split messages into packets, decode a URL.","connected"],
 ["networks-in-depth.html","Networks in depth","What happens between your computer and a website, one layer at a time.","Split a network, teach a switch, lose a packet, and choose a route.","connected"],
 ["wireless.html","Wireless, fiber and satellites","How data flies through walls, glass and space.","Find a free Wi-Fi channel, trap light in glass, and race to a satellite.","connected"],
 ["vpn-and-proxies.html","Private networks and proxies","VPNs, proxies and gateways, without the advertising.","See who can watch your traffic, and send visitors through a front door.","connected"],
 ["13-web.html","How a web page is built","HTML, CSS and JavaScript: what your browser does with a page.","Edit HTML and CSS live, watch the DOM tree, test color contrast.","connected"],
 ["11-json.html","JSON and data formats","How programs write data down so other programs can read it.","Validate JSON live, fix broken snippets, compare JSON, CSV, XML and YAML.","connected"],
 ["apps-talk.html","How apps talk to each other","APIs, webhooks, queues and Kafka: how programs pass messages.","Switch services off mid-order, replay a Kafka log, retry a payment safely.","connected"],
 ["email-live.html","Email, messaging and live apps","How a message reaches someone, how to seal it with PGP, and how chats update.","Follow an email, catch a fake sender, and pick the right PGP keys.","connected"],
 ["search-engines.html","How search engines work","How pages are found, noted down and put in order.","Send out a crawler, search a tiny index, and let links vote.","connected"],
 ["14-databases.html","Databases","Where apps keep their data, and how they ask for it with SQL.","Build SQL queries, join tables, and crash a bank transfer safely.","data"],
 ["database-design.html","Database design","How to split data into tables so that each fact lives in one place.","Break a big table, repair it in three steps, and test the rules.","data"],
 ["advanced-sql.html","Advanced SQL","Subqueries, WITH, window functions and every kind of join.","Rank people, compare joins, and climb a company tree.","data"],
 ["databases-at-scale.html","Databases at scale","What happens with thousands of users, a power outage, or too much data for one machine.","Pull the plug on a bank transfer, read from a late copy, and split the data.","data"],
 ["kinds-of-database.html","Kinds of database","Documents, memory stores, graphs, time series and vectors.","Walk through friends of friends, and search by meaning.","data"],
 ["18-data-analysis.html","Data analysis","Turning raw data into answers: cleaning, summarizing, charts and honest conclusions.","Clean a messy table, group sales into charts, spot misleading graphs, test correlation.","data"],
 ["statistics.html","Statistics for computing","How to tell a real pattern from plain luck.","Compare two buses, run pretend polls, and shuffle an A/B test.","data"],
 ["data-engineering.html","Data engineering and big data","How raw data becomes a chart you can trust, even when there's far too much of it.","Clean messy orders, break a nightly pipeline, and count words on three computers.","data"],
 ["17-software-dev.html","Building software","How teams plan, write, test and ship apps, with Git.","Use a Git simulator, run unit tests, push code through a CI/CD pipeline.","building"],
 ["designing-for-people.html","Designing for people","How to make things that people can actually use, whoever they are.","Repair a bad form, time your taps, and see a chart through other eyes.","building"],
 ["backend.html","Backend development","The part of an app you never see: receiving requests, checking them and answering.","Send requests to a working API, break its checks, log in, read a server log.","building"],
 ["mobile-apps.html","Mobile apps","How phone apps are built, kept apart, checked and updated.","Choose how to build one, decide its permissions, and roll out an update safely.","building"],
 ["15-cloud.html","Cloud computing","Renting other people's computers: servers, storage and services.","Compare IaaS, PaaS and SaaS, autoscale servers, see a CDN cut delay.","building"],
 ["containers.html","Virtual machines and containers","How one computer holds many, and how programs travel in boxes.","Pack apps on a server, build an image, and pull the plug on a machine.","building"],
 ["distributed-systems.html","Distributed systems","How many computers act as one, even when some of them fail.","Cut a network in two, hold a vote among servers, and stop a double payment.","building"],
 ["software-architecture.html","Software architecture","How to arrange a program so that people can still change it in five years.","See a change ripple, try design patterns, and watch technical debt grow.","building"],
 ["system-design.html","System design","How to plan a service that a million people can use.","Estimate traffic, size a cache, share out work and design a link shortener.","building"],
 ["working-in-tech.html","Working in a tech company","Environments, releases, people and routines: what to expect in a first job.","Tour the environments, follow one change to customers, and handle a bad release.","building"],
 ["running-well.html","Running software well","Keeping software quick, healthy and ready for a disaster.","Read a dashboard, find the slow part, and plan for the worst day.","building"],
 ["16-security.html","Security","Passwords, encryption, scams and how to stay safe.","Test password strength, break a Caesar cipher, spot a phishing email.","trust"],
 ["cryptography.html","Cryptography","How two strangers can share a secret while everybody listens.","Agree on a secret number, sign a message, and break a chain of certificates.","trust"],
 ["who-can-do-what.html","Who can do what","Signing in, and what you may do afterwards.","Forge a token, let an app fetch your photos, and find the door nobody checked.","trust"],
 ["secure-code.html","Writing secure code","How small mistakes in programs let attackers in, and how to avoid them.","Check names in Python, hunt for weak lines, and read a neighbor's memory.","trust"],
 ["attacks.html","Attacks and weak spots","How holes are found, named, used and repaired.","Rate a hole, choose what to repair tonight, and let a worm loose.","trust"],
 ["defending.html","Defending an organization","What a company protects, how it notices an attack, and what it does then.","Find a shop's weak spots, sort alarms, and handle the first bad hour.","trust"],
 ["privacy.html","Privacy and data protection","Handling other people's data fairly, and by the rules.","Trim a form, unmask an \"anonymous\" list, and ask a secret question safely.","trust"],
 ["19-ai-ml.html","AI and machine learning","How computers learn from examples, and how chatbots work.","Train a model to tell apples from lemons, tune a neuron, predict the next word.","smart"],
 ["training-models.html","Training and testing models","How a model learns from its mistakes, and how to tell if it's any good.","Roll downhill, group customers, tune a spam filter, and catch a cheating model.","smart"],
 ["neural-networks.html","Neural networks, vision and language","What many simple sums can do together, from photos to sentences.","Train a real network, slide a filter over your drawing, and fool a word counter.","smart"],
 ["language-models.html","How chatbots work","What happens inside ChatGPT, Claude and other language models.","Pick next words, walk a map of meanings, and clear a picture out of noise.","smart"],
 ["building-with-ai.html","Building with AI","How to turn a model into something useful, tested and safe.","Give a bot a handbook, follow an agent, and stop a hidden instruction.","smart"],
 ["running-ai.html","Running AI","What happens after the training: hardware, speed, cost and care.","See whether a model fits on your computer, and watch one grow old.","smart"],
 ["20-big-ideas.html","Big ideas and history","The people who invented computing, and what computers can never do.","Run a Turing machine, unpick the halting problem, race a rule of thumb.","advanced"],
 ["how-languages-work.html","How programming languages work","How the text you type becomes something a computer can do.","Type a sum and watch it become pieces, a tree and tiny instructions.","advanced"],
 ["machines-and-languages.html","Machines and languages","The simplest machines, and the questions that no machine can answer.","Run a ticket gate, read words letter by letter, and match brackets.","advanced"],
 ["hard-problems.html","Hard problems","Why some problems beat every computer, and what people do instead.","Hunt for the right weights, watch time explode, and test giant primes.","advanced"],
 ["information-theory.html","Information theory","How to measure information, squeeze it and protect it.","Guess letters, squeeze a text, and break a message that heals itself.","advanced"],
 ["graphics.html","Computer graphics","How a flat screen shows a solid, moving world.","Turn a ball of triangles, move a lamp, and bounce rays off mirrors.","advanced"],
 ["games.html","Game development","The loop, the jump, the collision, and playing together online.","Play a small game, then change its rules and break its physics.","advanced"],
 ["signals.html","Signal processing","How computers clean up sound, pictures and measurements.","Build a wave, take it apart, and remove a hum.","advanced"],
 ["simulation.html","Simulation and scientific computing","Trying out the world inside a computer.","Cool a cup of tea, spread a cold, and find pi with raindrops.","advanced"],
 ["supercomputers.html","Supercomputers","How thousands of computers work on one problem.","Cut a weather map into pieces, and see when more helpers don't help.","advanced"],
 ["quantum.html","Quantum computing","What a quantum computer is, and what it isn't.","Build a small quantum circuit, and sort facts from hype.","advanced"],
 ["proving.html","Proving software correct","How to be certain that a program is right.","Find a bug that hides from a million tests, and check every possible state.","advanced"],
 ["tap-pay.html","What happens when you tap Pay","One tap, followed from your finger to the bank and back.","Follow one payment for twelve steps, then break it and compare two apps.","world"],
 ["tech-at-work.html","Technology at work","The systems almost every organization runs on, from sensors to sign-in.","Visit six workplaces, tune a sensor alarm, decide who may see what.","world"],
 ["arduino.html","Arduino and Raspberry Pi","How a small board senses the real world and acts on it.","Program an oven with a thermocouple, then make it safe when a wire breaks.","world"],
 ["robots.html","Robots and drones","How a chip controls motors and servos, and how a drone stays level.","Aim a robot arm, balance a drone in the wind, and program an inspection flight.","world"],
 ["health.html","Computers in health care","What computers do in a hospital and in biology.","Look inside a body with a slider, and put DNA back together.","world"],
 ["money.html","Computers in money","How banks, stock markets and blockchains work.","Keep the books, and try to falsify a blockchain.","world"],
 ["maps.html","Maps and location","How your phone knows where you are, and how digital maps work.","Find yourself with satellites, and shrink Greenland.","world"],
 ["21-society.html","Computers and society","Privacy, bias, copyright, accessibility and the planet.","Follow a day's data trail, pick cookie settings, see bias in a hiring model.","world"]
];
return {PARTS,TOPICS}})();
{
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||"{}")||{}}catch(e){return {}}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
/* a quiz counts as finished at 7 out of 10 or better */
const PASS=.7,passed=q=>q?.best!=null&&q.best/q.bestOf>=PASS;
window.SAVE={read,write,passed,PASS};
const here=location.pathname.split("/").pop();

/* remember the last lesson opened, for "Continue" on the home page */
addEventListener("DOMContentLoaded",()=>{const f=window.PAGE?.file||here;if(window.PAGE?.home||!f||f=="index.html")return;write("cs-last",{file:f})});

/* site bar, lesson tag and next links, all from the order in COURSE */
addEventListener("DOMContentLoaded",()=>{
 if(window.PAGE?.home)return;const T=COURSE.TOPICS,i=T.findIndex(t=>t[0]==(window.PAGE?.file||here));if(i<0)return;
 const seen=read("cs-visited");seen[T[i][0]]=1;write("cs-visited",seen);
 const esc=s=>s.replace(/&/g,"&amp;"),prev=T[i-1],next=T[i+1],part=COURSE.PARTS.find(p=>p[0]==T[i][4]);
 const tag=document.getElementById("lessonTag");if(tag)tag.textContent=`Lesson ${i+1} of ${T.length} · ${part[1]}`;
 const bar=document.createElement("nav");bar.className="sitebar";bar.setAttribute("aria-label","Site");
 bar.innerHTML=`<div class="in"><a class="home" href="index.html">All lessons<span class="lg"> (home)</span></a><span class="pn">${prev?`<a href="${prev[0]}">Back<span class="lg">: ${esc(prev[1])}</span></a>`:""}${next?`<a href="${next[0]}">Next<span class="lg">: ${esc(next[1])}</span></a>`:""}</span></div>`;
 document.body.prepend(bar);
 const links=(next?`<a href="${next[0]}">Go to the next lesson: ${esc(next[1])}</a>`:"")+'<a href="index.html">Back to all lessons</a>';
 const sn=document.querySelector(".sitenext"),ft=document.getElementById("siteFooter");if(sn)sn.innerHTML=links;
 if(ft)ft.innerHTML=`<div class="in"><h2>${next?"Next: "+esc(next[1]):"You reached the end of the path"}</h2><p>${next?esc(next[2]):"You've covered every lesson. Go back to any page to review, or retake the quizzes."}</p><div class="row">${links}</div></div>`;
});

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
 const b=e.target.closest?.("button");if(!b||!e.isTrusted)return;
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
  const rec={print,a,of:Q.length};if(old.earlier&&old.best==null)rec.earlier=old.earlier;
  if(old.best!=null){rec.best=old.best;rec.bestOf=old.bestOf}
  if(n==Q.length&&(rec.best==null||r/Q.length>=rec.best/rec.bestOf)){rec.best=r;rec.bestOf=Q.length}
  all[file]=rec;write("cs-quiz",all)};
 const score=()=>{const a=get().quiz,n=Object.keys(a).length,r=Q.filter((q,i)=>a[i]===q[2]).length,left=Q.length-n;
  $("score").textContent=`${r} of ${Q.length}`;
  $("scoreMsg").textContent=left?`${left} question${left==1?"":"s"} left.`:r==Q.length?"Perfect score. You're ready for the next lesson.":r>=Q.length*PASS?"Good job. Look back at any you missed, then move on.":`You need ${Math.ceil(Q.length*PASS)} to finish this quiz. Look at the examples above, then try again.`};
 const mark=(i,a)=>{const box=$("quiz").children[i],q=Q[i];
  box.querySelectorAll(".opts button").forEach(b=>{const j=+b.dataset.o;b.setAttribute("aria-disabled","true");if(j==q[2])b.classList.add("right");else if(j==a)b.classList.add("wrong")});
  box.querySelector(".why").innerHTML=`<b>${a==q[2]?"Correct.":"Not quite."}</b> ${q[3]}`};
 const paint=()=>{
  if(!$("quiz"))return;
  if(!loaded){loaded=true;const all=read("cs-quiz");let s=all[file];
   /* the questions have changed since this score was saved, so it no longer counts */
   if(s&&s.print!=print){const earlier=s.best!=null?{best:s.best,of:s.bestOf}:s.earlier;s=all[file]={print,a:{},of:Q.length,earlier};write("cs-quiz",all)}
   if(s&&s.print==print&&s.a&&!Object.keys(get().quiz||{}).length)get().quiz=s.a}
  $("quiz").innerHTML=Q.map((q,i)=>`<div class="q" role="group" aria-labelledby="qt${i}"><h3 id="qt${i}">${i+1}. ${q[0]}</h3><div class="opts">${order[i].map(j=>`<button type="button" data-q="${i}" data-o="${j}">${q[1][j]}</button>`).join("")}</div><div class="why" role="status"></div></div>`).join("");
  for(const [i,a] of Object.entries(get().quiz))if(Q[i])mark(+i,a);
  score()};
 $("quiz")?.addEventListener("click",e=>{const b=e.target.closest(".opts button");if(!b)return;const i=+b.dataset.q,s=get();if(s.quiz[i]!==undefined)return;s.quiz[i]=+b.dataset.o;mark(i,s.quiz[i]);score();save()});
 $("qReset")?.addEventListener("click",()=>{get().quiz={};save();mix();paint();$("quiz").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})});
 return paint;
};
}

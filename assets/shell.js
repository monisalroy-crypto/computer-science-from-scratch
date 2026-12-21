/* A small practice terminal that runs inside the page, for lessons. Nothing here touches the reader's real files.
   SHELL.make(files) gives {run(line) -> text, cwd(), fs}. Files are {"path/from/home": "text"}; a path ending in "/" is an empty folder. */
(()=>{
const HOME="/home/you";
class Oops extends Error{}
const no=t=>{throw new Oops(t)};
function make(files){
 const fs=new Map([["/",null],["/home",null],[HOME,null]]),env={HOME,USER:"you",PATH:"/usr/local/bin:/usr/bin:/bin"},hist=[];let cwd=HOME,depth=0;
 const parent=p=>p.replace(/\/[^/]*$/,"")||"/",base=p=>p.replace(/.*\//,"");
 const mk=p=>{if(!fs.has(p)){mk(parent(p));fs.set(p,null)}};
 for(const k in files){const p=HOME+"/"+k.replace(/\/$/,"");if(k.endsWith("/"))mk(p);else{mk(parent(p));fs.set(p,files[k])}}
 const abs=p=>{if(p=="~"||p.startsWith("~/"))p=HOME+p.slice(1);if(p[0]!="/")p=cwd+"/"+p;const o=[];for(const s of p.split("/"))if(s==".."){o.pop()}else if(s&&s!=".")o.push(s);return "/"+o.join("/")};
 const isDir=p=>fs.has(p)&&fs.get(p)===null;
 const kids=d=>[...fs.keys()].filter(k=>k!="/"&&parent(k)==d).map(base).sort();
 const read=(c,n)=>{const p=abs(n);if(!fs.has(p))no(`${c}: ${n}: No such file or directory`);if(isDir(p))no(`${c}: ${n}: Is a directory`);return fs.get(p)};
 const write=(n,t)=>{const p=abs(n);if(isDir(p))no(`bash: ${n}: Is a directory`);if(!isDir(parent(p)))no(`bash: ${n}: No such file or directory`);fs.set(p,t)};
 const L=t=>{const a=t.split("\n");if(a.at(-1)==="")a.pop();return a},J=a=>a.length?a.join("\n")+"\n":"";
 /* split a line into words and symbols, minding quotes and $names */
 function lex(s,args){const out=[];let i=0;
  const vari=()=>{const m=/^\$(\{(\w+)\}|\w+|#)/.exec(s.slice(i));if(!m){i++;return "$"}i+=m[0].length;const n=m[2]||m[1];return /^\d$/.test(n)?args[n]??"":n=="#"?String(args.length-1):env[n]??""};
  while(i<s.length){if(/\s/.test(s[i])){i++;continue}if(s[i]=="#")break;
   const op=/^(\|\||&&|>>|2>|[|<>;&])/.exec(s.slice(i));if(op){if(["||","2>","&","<"].includes(op[0]))no(`This practice terminal doesn't know "${op[0]}".`);out.push({op:op[0]});i+=op[0].length;continue}
   let w="",q=0,g=0;while(i<s.length&&!/[\s|<>;&]/.test(s[i])){const c=s[i];if(c=="'"){q=1;const e=s.indexOf("'",i+1);if(e<0)no("A quote was opened but never closed.");w+=s.slice(i+1,e);i=e+1}else if(c=='"'){q=1;i++;while(s[i]!='"'){if(i>=s.length)no("A quote was opened but never closed.");if(s[i]=="$")w+=vari();else w+=s[i++]}i++}else if(c=="$")w+=vari();else if(c=="\\"){w+=s[i+1]||"";i+=2}else{if(c=="*"){g=1}w+=c;i++}}
   if(g&&!q){const dir=w.includes("/")?w.replace(/\/[^/]*$/,"/"):"",re=new RegExp("^"+w.slice(dir.length).replace(/[.+?^${}()|[\]\\]/g,"\\$&").replace(/\*/g,".*")+"$"),m=kids(abs(dir||".")).filter(k=>re.test(k)&&k[0]!=".");if(m.length){m.forEach(k=>out.push({w:dir+k}));continue}}
   if(w||q)out.push({w})}return out}
 const flags=(c,a,ok)=>{const f={},r=[];for(let i=0;i<a.length;i++){if(/^-\d+$/.test(a[i])&&ok.includes("n:"))f.n=+a[i].slice(1);else if(a[i][0]=="-"&&a[i].length>1){for(let k=1;k<a[i].length;k++){const x=a[i][k];if(ok.includes(x+":")){f[x]=a[i].slice(k+1)||a[++i]||"";break}if(!ok.includes(x))no(`${c}: this practice terminal doesn't know the option -${x}`);f[x]=1}}else r.push(a[i])}return[f,r]};
 const text=(c,r,inp)=>r.length?r.map(n=>read(c,n)).join(""):inp??no(`${c}: give it a file name, or send it text with |`);
 const cmp=(a,b)=>a<b?-1:a>b?1:0;
 const C={
  pwd:()=>cwd+"\n",whoami:()=>"you\n",
  ls:a=>{const[f,r]=flags("ls",a,"la");const p=r[0]?abs(r[0]):cwd;if(!fs.has(p))no(`ls: cannot access '${r[0]}': No such file or directory`);if(r.length>1)return J(r.map(x=>{if(!fs.has(abs(x)))no(`ls: cannot access '${x}': No such file or directory`);return x}));if(!isDir(p))return r[0]+"\n";const k=kids(p).filter(x=>f.a||x[0]!=".");return f.l?J(k.map(x=>{const q=(p=="/"?"":p)+"/"+x;return isDir(q)?"folder        "+x:"file  "+String(fs.get(q).length).padStart(6)+"  "+x})):J(k)},
  cd:a=>{const p=abs(a[0]||"~");if(!fs.has(p))no(`bash: cd: ${a[0]}: No such file or directory`);if(!isDir(p))no(`bash: cd: ${a[0]}: Not a directory`);cwd=p;return ""},
  cat:(a,i)=>text("cat",a,i),echo:a=>a.join(" ")+"\n",
  head:(a,i)=>{const[f,r]=flags("head",a,"n:");return J(L(text("head",r,i)).slice(0,+(f.n??10)))},
  tail:(a,i)=>{const[f,r]=flags("tail",a,"n:");return J(L(text("tail",r,i)).slice(-(f.n??10)))},
  grep:(a,i)=>{const[f,r]=flags("grep",a,"ivcn");if(!r.length)no("grep: say what to look for, such as: grep ERROR log.txt");const p=f.i?r[0].toLowerCase():r[0];let re;try{re=new RegExp(p)}catch{no("grep: that pattern isn't finished")}const many=r.length>2,o=[];const src=r.length>1?r.slice(1).map(n=>[n,read("grep",n)]):[["",text("grep",[],i)]];for(const[n,t]of src){const h=L(t).map((l,k)=>[l,k+1]).filter(([l])=>re.test(f.i?l.toLowerCase():l)!=!!f.v);if(f.c)o.push((many?n+":":"")+h.length);else h.forEach(([l,k])=>o.push((many?n+":":"")+(f.n?k+":":"")+l))}return J(o)},
  wc:(a,i)=>{const[f,r]=flags("wc",a,"lwc"),t=text("wc",r,i),n=[];const all=!f.l&&!f.w&&!f.c;if(f.l||all)n.push(t.split("\n").length-1);if(f.w||all)n.push((t.match(/\S+/g)||[]).length);if(f.c||all)n.push(t.length);return n.join(" ")+(r[0]?" "+r[0]:"")+"\n"},
  sort:(a,i)=>{const[f,r]=flags("sort",a,"rnu");let l=L(text("sort",r,i)).sort((x,y)=>f.n?(parseFloat(x)||0)-(parseFloat(y)||0)||cmp(x,y):cmp(x,y));if(f.r)l.reverse();if(f.u)l=l.filter((x,k)=>x!==l[k-1]);return J(l)},
  uniq:(a,i)=>{const[f,r]=flags("uniq",a,"c"),o=[];for(const l of L(text("uniq",r,i)))if(o.length&&o.at(-1)[0]===l)o.at(-1)[1]++;else o.push([l,1]);return J(o.map(([l,n])=>f.c?String(n).padStart(7)+" "+l:l))},
  cut:(a,i)=>{const[f,r]=flags("cut",a,"d:f:");if(!/^\d+$/.test(f.f||""))no("cut: say which column, such as: cut -d , -f 2");const d=f.d||"\t";return J(L(text("cut",r,i)).map(l=>l.includes(d)?l.split(d)[f.f-1]??"":l))},
  mkdir:a=>{const[f,r]=flags("mkdir",a,"p");if(!r.length)no("mkdir: missing operand");for(const n of r){const p=abs(n);if(f.p){mk(p);continue}if(fs.has(p))no(`mkdir: cannot create directory '${n}': File exists`);if(!isDir(parent(p)))no(`mkdir: cannot create directory '${n}': No such file or directory`);fs.set(p,null)}return ""},
  touch:a=>{for(const n of a)if(!fs.has(abs(n)))write(n,"");return ""},
  cp:a=>{if(a.length<2)no("cp: give it a file and a place to copy it to");const to=a.at(-1);for(const n of a.slice(0,-1)){const t=read("cp",n),d=abs(to);write(isDir(d)?to+"/"+base(abs(n)):to,t)}return ""},
  mv:a=>{if(a.length<2)no("mv: give it a file and a new name or place");const to=a.at(-1);for(const n of a.slice(0,-1)){const t=read("mv",n),d=isDir(abs(to))?to+"/"+base(abs(n)):to;if(abs(d)!=abs(n)){write(d,t);fs.delete(abs(n))}}return ""},
  rm:a=>{const[f,r]=flags("rm",a,"rf");if(!r.length)no("rm: missing operand");const bad=[];for(const n of r){const p=abs(n);if(!fs.has(p)){if(!f.f)bad.push(`rm: cannot remove '${n}': No such file or directory`);continue}if(isDir(p)){if(!f.r)no(`rm: cannot remove '${n}': Is a directory`);if(cwd==p||cwd.startsWith(p+"/")||HOME.startsWith(p))no(`rm: this practice terminal won't remove '${n}', because you're standing in it`);for(const k of [...fs.keys()])if(k==p||k.startsWith(p+"/"))fs.delete(k)}else fs.delete(p)}if(bad.length)no(bad.join("\n"));return ""},
  env:()=>J(Object.entries(env).map(([k,v])=>k+"="+v)),export:a=>{for(const x of a){const m=/^(\w+)=(.*)$/s.exec(x);if(m)env[m[1]]=m[2]}return ""},
  history:()=>J(hist.map((h,i)=>String(i+1).padStart(4)+"  "+h)),
  which:a=>C[a[0]]?`/usr/bin/${a[0]}\n`:"",
  bash:a=>{if(!a[0])no("bash: give it a script, such as: bash report.sh");if(depth>3)no("bash: that script keeps starting itself");depth++;try{const s=read("bash",a[0]);let o="";const keep={...env},was=cwd;for(const l of s.split("\n")){try{o+=exec(l,a)}catch(e){if(!(e instanceof Oops))throw e;o+=e.message+"\n"}}for(const k in env)delete env[k];Object.assign(env,keep);cwd=was;return o}finally{depth--}},
  ssh:()=>no("This practice terminal can't reach other computers. The SSH section shows what you'd see."),crontab:()=>no("This practice terminal has no timetable. Try the cron section further down."),
 help:()=>"Commands here: pwd ls cd cat head tail grep wc sort uniq cut echo mkdir touch cp mv rm env export history bash\nJoin them with |   Save with >   Add to the end with >>\n"};
 function exec(line,args=["bash"]){const t=lex(line,args);let out="",stage=[],inp,first=true;if(!t.length)return "";
  const assign=t.length==1&&/^(\w+)=/.exec(line.trim());if(assign&&t[0].w!=null&&/^[A-Za-z_]/.test(assign[1])){env[assign[1]]=t[0].w.slice(assign[1].length+1);return ""}
  let cur=[],to=null;
  const flush=last=>{if(!cur.length){no("bash: a command is missing next to a symbol")}const[c,...a]=cur;if(!Object.hasOwn(C,c))no(`${c}: command not found`);const r=C[c](a,first?undefined:inp);first=false;inp=r;if(to){const[n,ap]=to,p=abs(n);write(n,(ap&&fs.has(p)?fs.get(p)||"":"")+r);inp=""}cur=[];to=null;if(last){out+=inp;first=true;inp=undefined}};
  for(let i=0;i<t.length;i++){const x=t[i];if(x.w!=null)cur.push(x.w);else if(x.op=="|")flush(false);else if(x.op==";"||x.op=="&&")flush(true);else{const n=t[++i];if(!n||n.w==null)no("bash: say which file to save to, after the >");if(x.op==">"&&cur[0]=="cat"&&cur.includes(n.w))no(`cat: ${n.w}: input file is output file`);to=[n.w,x.op==">>"]}}
  if(cur.length||!first)flush(true);return out}
 return{fs,read:n=>fs.get(abs(n)),cwd:()=>cwd.replace(HOME,"~"),run(l){if(l.trim())hist.push(l.trim());try{return exec(l)}catch(e){if(e instanceof Oops)return e.message+"\n";throw e}}}}
window.SHELL={make,HOME};
})();

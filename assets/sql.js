/* A small SQL database that runs inside the page, for lessons. SQL.open() gives an empty database; db.run(text) carries out
   the statements and returns {results:[{cols,rows}|{note}], err:{msg,line,hint}|null}. It keeps the rules (keys, NOT NULL, UNIQUE,
   CHECK, REFERENCES) and says clearly when it meets something that it doesn't have. site-tools/sqldiff.js compares it with SQLite. */
{
class SqlErr extends Error{constructor(m,line,hint){super(m);this.line=line;this.hint=hint||""}}
const KW=new Set("select distinct from where group by having order limit offset as on join inner left outer cross and or not in is null like between exists case when then else end insert into values update set delete create table index unique primary key references foreign check default asc desc begin commit rollback transaction true false union all with drop alter view if constraint right full over partition except intersect".split(" "));
const NOPE={with:"WITH",union:"UNION",except:"EXCEPT",intersect:"INTERSECT",right:"RIGHT JOIN",full:"FULL JOIN",over:"window functions (OVER)",alter:"ALTER TABLE",view:"views",drop:"DROP",cross:"CROSS JOIN"};
function lex(s){const out=[];let i=0,line=1;const re=/(\s+)|(--[^\n]*)|(\/\*[^]*?\*\/)|('(?:[^']|'')*')|("(?:[^"])*")|(\d+\.\d+|\.\d+|\d+)|([A-Za-z_]\w*)|(<=|>=|<>|!=|\|\||[-+*\/%=<>(),.;])/y;
 while(i<s.length){re.lastIndex=i;const m=re.exec(s);if(!m){if(s[i]=="'")throw new SqlErr("This text has no closing quote",line,"Text goes between two single quotes, such as 'Ana'.");throw new SqlErr(`Unexpected ${s[i]}`,line)}
  if(m[4])out.push({k:"str",v:m[4].slice(1,-1).replace(/''/g,"'"),line});else if(m[5])out.push({k:"name",v:m[5].slice(1,-1),q:1,line});else if(m[6])out.push({k:"num",v:/\./.test(m[6])?+m[6]:whole(+m[6],line),real:/\./.test(m[6]),line});
  else if(m[7]){const l=m[7].toLowerCase();out.push(KW.has(l)?{k:"kw",v:l,raw:m[7],line}:{k:"name",v:m[7],line})}else if(m[8])out.push({k:"op",v:m[8]=="!="?"<>":m[8],line});
  line+=(m[0].match(/\n/g)||[]).length;i=re.lastIndex}
 out.push({k:"end",v:"the end",line});return out}
/* whole and decimal numbers behave differently in SQL (7 / 2 is 3), so decimals are kept in a small box */
class Real{constructor(n){this.n=n}valueOf(){return this.n}}
const num=v=>v instanceof Real?v.n:v,isN=v=>typeof v=="number"||v instanceof Real,low=s=>s.toLowerCase();
/* whole numbers are added exactly, with no rounding on the way. For decimals, the part lost at each step is kept and added at the end, as SQLite does */
const total=(N,dec)=>{if(!dec)return Number(N.reduce((a,n)=>a+BigInt(n),0n));let s=0,c=0;for(const n of N){const t=s+n;c+=Math.abs(s)>Math.abs(n)?s-t+n:n-t+s;s=t}return Number.isFinite(c)?s+c:s};
/* above this size, JavaScript numbers skip some whole numbers, so refuse instead of giving a wrong answer */
const whole=(n,line)=>{if(!Number.isSafeInteger(n))throw new SqlErr("This whole number is too big for this small database",line,"It works with whole numbers up to 9,007,199,254,740,991. A full database goes further.");return n};
const show=v=>v===null?"NULL":v instanceof Real?(Number.isInteger(v.n)?v.n.toFixed(1):String(+v.n.toPrecision(15)).replace(/^-?\d+$/,"$&.0")):String(v);
const cmp=(a,b)=>{if(isN(a)!=isN(b))return isN(a)?-1:1;a=num(a);b=num(b);return a<b?-1:a>b?1:0};
const truth=v=>v===null?null:isN(v)?num(v)!=0:false;
const AGG=new Set(["count","sum","avg","min","max"]);

function parser(T){let p=0,tip=0;const t=()=>T[p],is=v=>(t().k=="kw"||t().k=="op")&&t().v==v,eat=v=>is(v)?(p++,true):false;
 const bad=(m,h)=>{const x=t();if(x.k=="kw"&&NOPE[x.v])throw new SqlErr(`Not available here: ${NOPE[x.v]}. A full database has it`,x.line);throw new SqlErr(m||`Didn't expect ${x.k=="str"?"'"+x.v+"'":x.raw||x.v} here`,x.line,h)};
 const need=(v,h)=>{if(!eat(v))bad(`Expected ${/[a-z]/.test(v)?v.toUpperCase():v}, but found ${t().k=="str"?"'"+t().v+"'":t().raw||t().v}`,h)};
 const name=w=>{if(t().k!="name")bad(`Expected ${w||"a name"}, but found ${t().k=="str"?"'"+t().v+"'":t().raw||t().v}`);return T[p++].v};
 const list=f=>{const o=[f()];while(eat(","))o.push(f());return o};
 const expr=()=>{let a=and();while(eat("or"))a={k:"or",a,b:and()};return a};
 const and=()=>{let a=not();while(eat("and"))a={k:"and",a,b:not()};return a};
 const not=()=>eat("not")?{k:"not",a:not()}:rel();
 const rel=()=>{let a=add();for(;;){if(eat("is")){const n=eat("not");need("null");a={k:"isnull",a,n};continue}
  const n=is("not")&&["in","like","between"].includes(T[p+1].v)?(p++,true):false;
  if(eat("in")){need("(");const q=is("select")?{q:select()}:{l:list(expr)};need(")");a={k:"in",a,...q,n};continue}
  if(eat("like")){a={k:"like",a,b:add(),n};continue}if(eat("between")){const lo=add();need("and");a={k:"between",a,lo,hi:add(),n};continue}
  const o=t();if(o.k=="op"&&["=","<>","<",">","<=",">="].includes(o.v)){p++;const b=add();if([a,b].some(x=>x.k=="lit"&&x.v===null))tip=1;a={k:"cmp",o:o.v,a,b};continue}return a}};
 const add=()=>{let a=mul();while(is("+")||is("-")||is("||")){const o=T[p++].v;a={k:"ar",o,a,b:mul(),line:T[p-1].line}}return a};
 const mul=()=>{let a=un();while(is("*")||is("/")||is("%")){const o=T[p++].v;a={k:"ar",o,a,b:un(),line:T[p-1].line}}return a};
 const un=()=>eat("-")?{k:"neg",a:un()}:eat("+")?un():atom();
 const atom=()=>{const x=t();if(x.k=="num"){p++;return{k:"lit",v:x.real?new Real(x.v):x.v}}if(x.k=="str"){p++;return{k:"lit",v:x.v}}
  if(eat("null"))return{k:"lit",v:null};if(eat("true"))return{k:"lit",v:1};if(eat("false"))return{k:"lit",v:0};
  if(eat("(")){if(is("select")){const q=select();need(")");return{k:"sub",q,line:x.line}}const e=expr();need(")","Every opening parenthesis needs a closing one.");return e}
  if(eat("exists")){need("(");const q=select();need(")");return{k:"exists",q}}
  if(eat("case")){const w=[];let el=null,s=is("when")?null:expr();while(eat("when")){const c=expr();need("then");w.push([s?{k:"cmp",o:"=",a:s,b:c}:c,expr()])}if(eat("else"))el=expr();need("end");return{k:"case",w,el}}
  if(x.k=="name"){p++;if(is("(")&&!x.q){p++;const f=low(x.v);let r;if(eat("*")){r={k:"fn",f,star:true,a:[],line:x.line}}else{const d=eat("distinct");r={k:"fn",f,d,a:is(")")?[]:list(expr),line:x.line}}need(")");if(is("over"))bad();r.agg=AGG.has(f)&&(r.star||r.a.length==1);return r}
   if(eat(".")){if(eat("*"))return{k:"star",t:x.v};return{k:"col",t:x.v,c:name("a column"),line:x.line}}return{k:"col",c:x.v,line:x.line}}
  bad()};
 const text=(a,b)=>T.slice(a,b).map(x=>x.k=="str"?`'${x.v}'`:x.raw||x.v).reduce((s,x)=>s+(s&&!/[(.]$/.test(s)&&!/^[),.(]$/.test(x)?" ":"")+x,"");
 function select(){const line=t().line;need("select");const q={k:"select",line,distinct:eat("distinct"),cols:[]};
  q.cols=list(()=>{if(eat("*"))return{e:{k:"star"}};const a=p,e=expr(),b=p;let as=null;if(eat("as"))as=name("a name after AS");else if(t().k=="name")as=name();return{e,as:as||(e.k=="col"?e.c:text(a,b))}});
  const src=()=>{if(is("(")){p++;const s=select();need(")");eat("as");return{q:s,as:name("a name for the inner query")}}const line=t().line,n=name("a table name");let as=n;if(eat("as"))as=name();else if(t().k=="name")as=name();return{t:n,as,line}};
  if(eat("from")){q.from=[{...src(),j:"first"}];for(;;){if(eat(",")){q.from.push({...src(),j:"inner"});continue}let j=null;if(eat("join"))j="inner";else if(eat("inner")){need("join");j="inner"}else if(eat("left")){eat("outer");need("join");j="left"}if(!j)break;const s=src();need("on","JOIN needs ON, which says how the rows match.");q.from.push({...s,j,on:expr()})}}
  if(eat("where"))q.where=expr();if(eat("group")){need("by");q.group=list(expr)}if(eat("having"))q.having=expr();
  if(eat("order")){need("by");q.order=list(()=>{const e=expr();const d=eat("desc");if(!d)eat("asc");return{e,d}})}
  if(eat("limit")){q.limit=expr();if(eat("offset"))q.offset=expr()}return q}
 function coldef(){const c={line:t().line,name:name("a column name"),type:null};if(t().k=="name")c.type=low(name());if(eat("(")){while(!eat(")"))p++}
  for(;;){if(eat("constraint")){name();continue}if(eat("primary")){need("key");c.pk=1}else if(eat("not")){need("null");c.nn=1}else if(eat("null")){}else if(eat("unique"))c.uq=1;else if(eat("default")){c.def=un()}else if(eat("check")){need("(");const a=p;c.ck=expr();c.ckt=text(a,p);need(")")}else if(eat("references")){c.ref={t:name("a table"),c:null};if(eat("(")){c.ref.c=name("a column");need(")")}}else return c}}
 function stmt(){const x=t(),line=x.line;if(is("select"))return select();
  if(eat("create")){const uq=eat("unique");if(eat("index")){const n=name("a name for the index");need("on");const tb=name("a table");need("(");const cs=list(()=>name("a column"));need(")");return{k:"index",uq,n,tb,cs,line}}need("table");const n=name("a name for the table");need("(");const cols=[],cons=[];
   do{if(is("constraint")){p++;name()}if(eat("primary")){need("key");need("(");cons.push({uq:list(()=>name()),pk:1});need(")")}else if(eat("unique")){need("(");cons.push({uq:list(()=>name())});need(")")}else if(eat("check")){need("(");const a=p;const e=expr();cons.push({ck:e,ckt:text(a,p)});need(")")}
    else if(eat("foreign")){need("key");need("(");const c=name();need(")");need("references");const r={t:name(),c:null};if(eat("(")){r.c=name();need(")")}cons.push({fk:c,ref:r})}else cols.push(coldef())}while(eat(","));need(")","Put a comma between two columns, and none after the last one.");return{k:"create",n,cols,cons,line}}
  if(eat("insert")){need("into");const n=name("a table name");let cs=null;if(eat("(")){cs=list(()=>name("a column"));need(")")}if(is("select"))return{k:"insert",n,cs,q:select(),line};need("values");return{k:"insert",n,cs,rows:list(()=>{need("(");const r=list(expr);need(")");return r}),line}}
  if(eat("update")){const n=name("a table name");need("set");const set=list(()=>{const c=name("a column");need("=");return[c,expr()]});return{k:"update",n,set,where:eat("where")?expr():null,line}}
  if(eat("delete")){need("from");const n=name("a table name");return{k:"delete",n,where:eat("where")?expr():null,line}}
  if(t().k=="name"&&low(t().v)=="pragma"){const a=T.slice(p+1,p+4).map(x=>low(String(x.v)));if(a[0]=="foreign_keys"&&a[1]=="="&&/^(on|1|true|yes)$/.test(a[2])){p+=4;return{k:"fkon",line}}throw new SqlErr("Not available here: this PRAGMA",line,"The one it knows is PRAGMA foreign_keys = ON.")}
  if(t().k=="name"&&low(t().v)=="start"&&low(String(T[p+1]?.v))=="transaction"){p+=2;return{k:"begin",line}}
  for(const w of ["begin","commit","end","rollback"])if(eat(w)){eat("transaction");return{k:w=="end"?"commit":w,line}}
  bad(`A statement can't start with ${x.raw||x.v}`,"Start with SELECT, INSERT, UPDATE, DELETE or CREATE TABLE.")}
 return{all(){const o=[];while(t().k!="end"){if(eat(";"))continue;tip=0;const s=stmt();if(tip)s.tip="WHERE keeps a row only when the whole condition is true. Comparing a value with NULL using signs such as = or < gives NULL, which means \"unknown\". To test for a missing value, write IS NULL or IS NOT NULL.";o.push(s);if(t().k!="end"&&!is(";"))bad(`Didn't expect ${t().k=="str"?"'"+t().v+"'":t().raw||t().v} here`,"Is a comma or a semicolon missing just before it?")}return o}}}

const hasAgg=e=>!!e&&typeof e=="object"&&(e.agg||["a","b","lo","hi","el"].some(k=>Array.isArray(e[k])?e[k].some(hasAgg):hasAgg(e[k]))||(e.w||[]).some(([c,v])=>hasAgg(c)||hasAgg(v))||(e.l||[]).some(hasAgg));
const same=(x,y)=>JSON.stringify(x,(k,v)=>k=="line"?undefined:k=="c"||k=="t"?low(String(v)):v)==JSON.stringify(y,(k,v)=>k=="line"?undefined:k=="c"||k=="t"?low(String(v)):v);
class DB{constructor(){this.t=new Map();this.back=null;this.work=0}
 table(n,line){const t=this.t.get(low(n));if(!t)throw new SqlErr(`There's no table called ${n}`,line,this.t.size?`The tables are: ${[...this.t.values()].map(x=>x.name).join(", ")}.`:"Make it first, with CREATE TABLE.");return t}
 /* a scope is a list of {as, cols, row}; up is the query around this one */
 col(e,s){for(let q=s;q;q=q.up){const f=[];for(const x of q.src){if(e.t&&low(x.as)!=low(e.t))continue;const i=x.cols.findIndex(c=>low(c)==low(e.c));if(i>=0)f.push([x,i])}if(f.length>1)throw new SqlErr(`${e.c} is in more than one table`,e.line,`Say which one, such as ${f[0][0].as}.${e.c}.`);if(f.length)return[q,...f[0]]}
  const all=s?s.src.flatMap(x=>x.cols):[];throw new SqlErr(`There's no column called ${e.t?e.t+".":""}${e.c}`,e.line,all.length?`The columns here are: ${[...new Set(all)].join(", ")}. Text needs single quotes.`:"Text needs single quotes.")}
 ev(e,s){if(++this.work>4e6)throw new SqlErr("This query does too much work for a web page",e.line,"Is the ON part of a JOIN missing or wrong?");const E=x=>this.ev(x,s);
  if(s&&s.grp&&s.keys){const i=s.keys.findIndex(k=>same(k,e));if(i>=0)return s.kv[i]}
  switch(e.k){case"lit":return e.v;
  case"col":{const[q,x,i]=this.col(e,s);if(q.grp){const k=q.keys.findIndex(k=>k.k=="col"&&(()=>{const[,y,j]=this.col(k,q);return y===x&&j===i})());if(k>=0)return q.kv[k];if(!q.inAgg)throw new SqlErr(`${e.c} has many values in each group`,e.line,`Add ${e.c} to GROUP BY, or wrap it in COUNT, SUM, AVG, MIN or MAX.`)}return x.row?x.row[i]:null}
  case"star":throw new SqlErr("* can't be used here");
  case"and":{const a=truth(E(e.a));if(a===false)return 0;const b=truth(E(e.b));return b===false?0:a===null||b===null?null:1}
  case"or":{const a=truth(E(e.a));if(a)return 1;const b=truth(E(e.b));return b?1:a===null||b===null?null:0}
  case"not":{const a=truth(E(e.a));return a===null?null:a?0:1}
  case"isnull":return(E(e.a)===null)!=e.n?1:0;
  case"cmp":{const a=E(e.a),b=E(e.b);if(a===null||b===null)return null;const c=cmp(a,b);return{"=":c==0,"<>":c!=0,"<":c<0,">":c>0,"<=":c<=0,">=":c>=0}[e.o]?1:0}
  case"between":{const a=E(e.a),l=E(e.lo),h=E(e.hi);const x=a===null||l===null?null:cmp(a,l)>=0,y=a===null||h===null?null:cmp(a,h)<=0;const r=x===false||y===false?false:x===null||y===null?null:true;return r===null?null:r!=e.n?1:0}
  case"like":{const a=E(e.a),b=E(e.b);if(a===null||b===null)return null;const r=new RegExp("^"+String(b).replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/%/g,"[^]*").replace(/_/g,"[^]")+"$","i").test(show(a));return r!=e.n?1:0}
  case"in":{const a=E(e.a);const L=e.q?this.sel(e.q,s,1).rows.map(r=>r[0]):e.l.map(E);if(!L.length)return e.n?1:0;if(a===null)return null;if(L.some(v=>v!==null&&cmp(a,v)==0))return e.n?0:1;return L.includes(null)?null:e.n?1:0}
  case"exists":return this.sel(e.q,s).rows.length?1:0;
  case"sub":{const r=this.sel(e.q,s,1).rows;if(r.length>1)throw new SqlErr("The inner query gave more than one row",e.line,"Use IN instead of =, or make the inner query give one value.");return r.length?r[0][0]:null}
  case"case":{for(const[c,v]of e.w)if(truth(E(c)))return E(v);return e.el?E(e.el):null}
  case"neg":{const a=E(e.a);return a===null?null:a instanceof Real?new Real(-a.n):-this.n(a,e)}
  case"ar":{const a=E(e.a),b=E(e.b);if(a===null||b===null)return null;if(e.o=="||")return show(a)+show(b);const x=this.n(a,e),y=this.n(b,e),r=a instanceof Real||b instanceof Real;if((e.o=="/"||e.o=="%")&&y==0)return null;let v=e.o=="+"?x+y:e.o=="-"?x-y:e.o=="*"?x*y:e.o=="/"?x/y:x%y;return r?new Real(v):whole(Math.trunc(v),e.line)}
  case"fn":return this.fn(e,s)}}
 n(v,e){if(!isN(v))throw new SqlErr(`'${v}' is text, not a number`,e.line);return num(v)}
 fn(e,s){if(e.agg){if(!s||!s.grp)throw new SqlErr(`${e.f.toUpperCase()} can't be used here`,e.line,"WHERE looks at one row at a time. To test a total, use HAVING after GROUP BY.");
   if(e.star)return s.rows.length;const sv=s.src.map(x=>x.row);s.inAgg=true;let V=[];for(const r of s.rows){s.src.forEach((x,i)=>x.row=r[i]);const v=this.ev(e.a[0],s);if(v!==null)V.push(v)}s.inAgg=false;s.src.forEach((x,i)=>x.row=sv[i]);
   if(e.d){const k=new Set();V=V.filter(v=>{const j=(isN(v)?"n":"s")+num(v);return!k.has(j)&&k.add(j)})}if(e.f=="count")return V.length;if(!V.length)return null;
   if(e.f=="min"||e.f=="max")return V.reduce((a,b)=>(cmp(b,a)<0)==(e.f=="min")&&cmp(a,b)!=0?b:a);const t=total(V.map(v=>this.n(v,e)),V.some(v=>v instanceof Real));return e.f=="avg"?new Real(t/V.length):V.some(v=>v instanceof Real)?new Real(t):whole(t,e.line)}
  const A=e.a.map(x=>this.ev(x,s)),a=A[0];switch(e.f){case"lower":return a===null?null:show(a).toLowerCase();case"upper":return a===null?null:show(a).toUpperCase();case"length":return a===null?null:[...show(a)].length;case"abs":return a===null?null:a instanceof Real?new Real(Math.abs(a.n)):Math.abs(this.n(a,e));
   case"round":{if(a===null)return null;const d=A[1]||0,x=this.n(a,e);return new Real(+(Math.sign(x)*+(Math.round(+(Math.abs(x)+"e"+num(d)))+"e-"+num(d))))}case"coalesce":return A.find(v=>v!==null)??null;case"substr":case"substring":return a===null?null:show(a).slice(num(A[1])-1,A[2]===undefined?undefined:num(A[1])-1+num(A[2]))}
  throw new SqlErr(`Not available here: the function ${e.f.toUpperCase()}`,e.line,"This small database has COUNT, SUM, AVG, MIN, MAX, LOWER, UPPER, LENGTH, ROUND, ABS, SUBSTR and COALESCE.")}
 sel(q,up,one){let rows=[[]],src=[];const sc={src,up,grp:false};
  for(const f of q.from||[]){const d=f.q?(()=>{const r=this.sel(f.q,up);return{cols:r.cols,rows:r.rows}})():(()=>{const t=this.table(f.t,f.line);return{cols:t.cols.map(c=>c.name),rows:t.rows}})();
   if(src.some(x=>low(x.as)==low(f.as)))throw new SqlErr(`${f.as} is used twice`,f.line,"Give each one its own short name with AS.");const x={as:f.as,cols:d.cols,row:null};src.push(x);const next=[];
   for(const r of rows){src.forEach((y,i)=>y.row=r[i]||null);let hit=false;for(const c of d.rows){x.row=c;if(!f.on||truth(this.ev(f.on,sc))){hit=true;next.push([...r,c])}else this.work++}if(!hit&&f.j=="left")next.push([...r,null]);if(next.length>2e5)throw new SqlErr("This join makes too many rows",f.line,"Check the ON part.")}rows=next}
  const put=r=>src.forEach((x,i)=>x.row=r[i]);
  if(q.where){if(hasAgg(q.where))this.ev({k:"fn",agg:true,f:"count",line:q.line},{src,up});rows=rows.filter(r=>{put(r);return truth(this.ev(q.where,sc))})}
  const cols=[],ex=[];for(const c of q.cols){if(c.e.k=="star"){if(!src.length)throw new SqlErr("SELECT * needs a FROM",q.line);const S=c.e.t?src.filter(x=>low(x.as)==low(c.e.t)):src;if(!S.length)throw new SqlErr(`There's no table called ${c.e.t} in this query`,q.line);for(const x of S)for(const n of x.cols){cols.push(n);ex.push({k:"col",t:x.as,c:n,line:q.line})}}else{cols.push(c.as);ex.push(c.e)}}
  if(one&&ex.length!=1)throw new SqlErr("The inner query must give one column",q.line);
  const al=e=>{if(e.k=="lit"&&typeof e.v=="number"&&Number.isInteger(e.v)){if(e.v<1||e.v>ex.length)throw new SqlErr(`There's no column number ${e.v}`,q.line);return ex[e.v-1]}if(e.k=="col"&&!e.t){const i=q.cols.findIndex(c=>c.as&&low(c.as)==low(e.c)&&c.e.k!="star");if(i>=0){const j=q.cols.slice(0,i).reduce((a,c)=>a+(c.e.k=="star"?NaN:1),0);if(!isNaN(j))return ex[j]}}return e};
  const G=(q.group||[]).map(e=>{if(e.k=="col"&&src.some(x=>x.cols.some(c=>low(c)==low(e.c))))return e;return al(e)}),ord=(q.order||[]).map(o=>({e:al(o.e),d:o.d})),agg=q.group||q.having||ex.some(hasAgg)||ord.some(o=>hasAgg(o.e));
  let out=[];const emit=()=>{const r=ex.map(e=>this.ev(e,sc));out.push([r,ord.map(o=>this.ev(o.e,sc))])};
  if(agg){const M=new Map();if(!q.group)M.set("",{kv:[],rows});else for(const r of rows){put(r);const kv=G.map(e=>this.ev(e,sc)),k=JSON.stringify(kv.map(v=>v instanceof Real?v.n:v));if(!M.has(k))M.set(k,{kv,rows:[]});M.get(k).rows.push(r)}
   sc.grp=true;sc.keys=G;for(const g of M.values()){sc.kv=g.kv;sc.rows=g.rows;put(g.rows[0]||src.map(()=>null));if(q.having&&!truth(this.ev(q.having,sc)))continue;emit()}
   if(!M.size){sc.grp=false}}
  else for(const r of rows){put(r);emit()}
  if(!rows.length&&!agg){src.forEach(x=>x.row=null);ex.forEach(e=>this.ev(e,sc))}
  if(q.distinct){const k=new Set();out=out.filter(([r])=>{const j=JSON.stringify(r.map(v=>v instanceof Real?v.n:v));return!k.has(j)&&k.add(j)})}
  if(ord.length)out=out.map((x,i)=>[x,i]).sort(([a,i],[b,j])=>{for(let k=0;k<ord.length;k++){const x=a[1][k],y=b[1][k];const c=x===null||y===null?(x===null?0:1)-(y===null?0:1):cmp(x,y);if(c)return ord[k].d?-c:c}return i-j}).map(x=>x[0]);
  let R=out.map(x=>x[0]);if(q.limit){const o=q.offset?num(this.ev(q.offset,null)):0;R=R.slice(o,o+num(this.ev(q.limit,null)))}return{cols,rows:R,ordered:ord.length>0}}
 fit(t,c,v,line){if(v===null)return v;const T=c.type||"",int=/int|serial/.test(T),dec=/real|float|double|numeric|decimal/.test(T);if(int||dec){if(!isN(v))throw new SqlErr(`${c.name} holds numbers, but got '${v}'`,line,"SQLite would let this through. Most databases refuse it.");if(int&&!Number.isInteger(num(v)))throw new SqlErr(`${c.name} holds whole numbers, but got ${show(v)}`,line);return int?whole(num(v),line):new Real(num(v))}if(/text|char|date|time/.test(T)&&isN(v))return show(v);return v}
 /* every rule is checked against the table as it would be afterwards */
 keep(t,rows,changed,line){const at=n=>{const i=t.cols.findIndex(c=>low(c.name)==low(n));if(i<0)throw new SqlErr(`There's no column called ${n} in ${t.name}`,line);return i};
  for(const r of changed){t.cols.forEach((c,i)=>{if(r[i]===null&&(c.nn||c.pk))throw new SqlErr(`${c.name} can't be empty`,line,c.pk?"It's the primary key.":"The table says NOT NULL.");});
   const s={src:[{as:t.name,cols:t.cols.map(c=>c.name),row:r}]};for(const k of t.checks)if(truth(this.ev(k.e,s))===false)throw new SqlErr(`This row breaks the rule CHECK (${k.t})`,line);
   for(const f of t.fks){const v=r[at(f.c)];if(v===null)continue;const o=f.t===low(t.name)?{...t,rows}:this.t.get(f.t),i=o.cols.findIndex(c=>low(c.name)==low(f.rc));if(!o.rows.some(x=>x[i]!==null&&cmp(x[i],v)==0))throw new SqlErr(`${f.c} is ${isN(v)?show(v):`'${v}'`}, but no row in ${o.name} has that ${f.rc}`,line,"This is the foreign key doing its job.")}}
  for(const u of t.uqs){const ix=u.map(at),k=new Set();for(const r of rows){const v=ix.map(i=>r[i]);if(v.includes(null))continue;const j=JSON.stringify(v.map(x=>x instanceof Real?x.n:x));if(k.has(j))throw new SqlErr(`${t.name} already has a row with ${u.map((c,i)=>`${c} ${isN(v[i])?show(v[i]):`'${v[i]}'`}`).join(" and ")}`,line,"These values must be unique.");k.add(j)}}}
 still(t,rows,line){for(const o of this.t.values())for(const f of o.fks)if(f.t==low(t.name)){const i=t.cols.findIndex(c=>low(c.name)==low(f.rc)),j=o.cols.findIndex(c=>low(c.name)==low(f.c));const O=o===t?rows:o.rows;for(const r of O)if(r[j]!==null&&!rows.some(x=>x[i]!==null&&cmp(x[i],r[j])==0))throw new SqlErr(`${o.name} still has a row that points to ${t.name} ${show(r[j])}`,line,`Change or delete the row in ${o.name} first.`)}}
 snap(){return new Map([...this.t].map(([k,t])=>[k,{...t,rows:t.rows.map(r=>r.slice()),uqs:t.uqs.slice()}]))}
 do(s){const line=s.line;switch(s.k){case"select":return this.sel(s,null);
  case"create":{if(this.t.has(low(s.n)))throw new SqlErr(`There's already a table called ${s.n}`,line);const t={name:s.n,cols:s.cols,rows:[],checks:[],fks:[],uqs:[]};const seen=new Set();for(const c of s.cols){if(seen.has(low(c.name)))throw new SqlErr(`Two columns are called ${c.name}`,c.line);seen.add(low(c.name));if(c.ck)t.checks.push({e:c.ck,t:c.ckt});if(c.pk||c.uq)t.uqs.push([c.name]);if(c.ref)t.fks.push({c:c.name,t:c.ref.t,rc:c.ref.c})}
   if(s.cols.filter(c=>c.pk).length>1)throw new SqlErr("A table has one primary key",line,"For a key made of two columns, write PRIMARY KEY (a, b) on its own line.");
   for(const k of s.cons){if(k.ck)t.checks.push({e:k.ck,t:k.ckt});if(k.uq){t.uqs.push(k.uq);if(k.pk)for(const n of k.uq){const c=s.cols.find(c=>low(c.name)==low(n));if(!c)throw new SqlErr(`There's no column called ${n}`,line);c.nn=1}}if(k.fk)t.fks.push({c:k.fk,t:k.ref.t,rc:k.ref.c})}
   for(const f of t.fks){const o=low(f.t)==low(s.n)?t:this.table(f.t,line);f.rc=f.rc||o.cols.find(c=>c.pk)?.name;f.t=low(f.t);if(!f.rc||!o.uqs.some(u=>u.length==1&&low(u[0])==low(f.rc)))throw new SqlErr(`${o.name}.${f.rc||"?"} isn't a primary key or unique`,line,"A foreign key must point to a column where each value appears once.")}
   this.t.set(low(s.n),t);return{note:`Table ${s.n} made, with ${s.cols.length} columns.`}}
  case"index":{const t=this.table(s.tb,line);for(const c of s.cs)if(!t.cols.some(x=>low(x.name)==low(c)))throw new SqlErr(`There's no column called ${c} in ${t.name}`,line);if(s.uq){const u=t.uqs.concat([s.cs]);this.keep({...t,uqs:u},t.rows,[],line);t.uqs=u}return{note:`Index ${s.n} made. Answers stay the same. In a big table, finding rows gets faster.`}}
  case"insert":{const t=this.table(s.n,line),cs=s.cs||t.cols.map(c=>c.name),ix=cs.map(n=>{const i=t.cols.findIndex(c=>low(c.name)==low(n));if(i<0)throw new SqlErr(`There's no column called ${n} in ${t.name}`,line,`The columns are: ${t.cols.map(c=>c.name).join(", ")}.`);return i});const R=s.q?this.sel(s.q,null).rows:s.rows.map(r=>r.map(e=>this.ev(e,null)));let rows=t.rows.slice();const add=[];
   for(const r of R){if(r.length!=cs.length)throw new SqlErr(`${cs.length} columns, but ${r.length} values`,line);const row=t.cols.map((c,i)=>{const j=ix.indexOf(i);let v=j>=0?r[j]:c.def?this.ev(c.def,null):null;if(v===null&&c.pk&&/int/.test(c.type||""))v=whole(rows.reduce((m,x)=>Math.max(m,x[i]),0)+1,line);return this.fit(t,c,v,line)});rows.push(row);add.push(row)}
   this.keep(t,rows,add,line);t.rows=rows;return{note:`${add.length} row${add.length==1?"":"s"} added to ${t.name}.`}}
  case"update":case"delete":{const t=this.table(s.n,line),x={as:t.name,cols:t.cols.map(c=>c.name),row:null},sc={src:[x]},hit=t.rows.map(r=>{x.row=r;return!s.where||!!truth(this.ev(s.where,sc))}),n=hit.filter(Boolean).length;
   if(s.k=="delete"){const rows=t.rows.filter((_,i)=>!hit[i]);this.still(t,rows,line);t.rows=rows;return{note:`${n} row${n==1?"":"s"} deleted from ${t.name}.`}}
   const ix=s.set.map(([c])=>{const i=t.cols.findIndex(k=>low(k.name)==low(c));if(i<0)throw new SqlErr(`There's no column called ${c} in ${t.name}`,line);return i}),ch=[];const rows=t.rows.map((r,i)=>{if(!hit[i])return r;x.row=r;const w=r.slice();s.set.forEach(([,e],j)=>w[ix[j]]=this.fit(t,t.cols[ix[j]],this.ev(e,sc),line));ch.push(w);return w});this.keep(t,rows,ch,line);this.still(t,rows,line);t.rows=rows;return{note:`${n} row${n==1?"":"s"} changed in ${t.name}.`}}
  case"fkon":return{note:"Foreign keys are always checked here. SQLite needs this line each time you connect."};
  case"begin":if(this.back)throw new SqlErr("A transaction is already open",line);this.back=this.snap();return{note:"Transaction started. Nothing is final until COMMIT."};
  case"commit":if(!this.back)throw new SqlErr("There's no transaction to commit",line,"Start one with BEGIN.");this.back=null;return{note:"Committed. The changes are saved."};
  case"rollback":if(!this.back)throw new SqlErr("There's no transaction to undo",line,"Start one with BEGIN.");this.t=this.back;this.back=null;return{note:"Rolled back. Everything since BEGIN is undone."}}}
 /* stop: do only so many statements. again: the last query once more, for example after new rows. crash: the power fails, and everything that wasn't committed is lost */
 again(){if(!this.q)return{results:[],err:null};this.work=0;try{return{results:[this.do(this.q)],err:null}}catch(x){return fail(x,[],1)}}
 crash(){if(this.back){this.t=this.back;this.back=null}}
 run(text,stop=Infinity){const results=[];this.work=0;let S;try{S=parser(lex(text)).all()}catch(x){return fail(x,results)}this.count=S.length;for(const s of S.slice(0,stop)){try{if(s.k=="select")this.q=s;const r=this.do(s);results.push(s.tip?{...r,tip:s.tip}:r)}catch(x){return fail(x,results,s.line)}}return{results,err:null}}}
function fail(x,results,line){if(x instanceof RangeError)x=new SqlErr("This query is nested too deeply",line);if(!(x instanceof SqlErr))x=new SqlErr("This small database can't run that. A full one may",line);return{results,err:{msg:x.message,line:x.line||line||1,hint:x.hint||""}}}
const h=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
/* results as HTML tables, and as plain text for checks */
const html=r=>r.results.map(x=>(x.note?`<p class="muted">${h(x.note)}</p>`:`<div class="scroll"><table><thead><tr>${x.cols.map(c=>`<th>${h(c)}</th>`).join("")}</tr></thead><tbody>${x.rows.slice(0,50).map(w=>`<tr>${w.map(v=>v===null?'<td class="muted">NULL</td>':`<td>${h(show(v))}</td>`).join("")}</tr>`).join("")}</tbody></table></div><p class="muted">${x.rows.length} row${x.rows.length==1?"":"s"}${x.rows.length>50?", the first 50 shown":""}.</p>`)+(x.tip?`<p><b>Careful:</b> ${h(x.tip)}</p>`:"")).join("")+(r.err?`<p><b class="no">Line ${r.err.line}:</b> ${h(r.err.msg)}.${r.err.hint?" "+h(r.err.hint):""}</p>`:"");
const text=x=>x.note?"":x.rows.map(r=>r.map(show).join(" | ")).join("\n");
window.SQL={open:()=>new DB(),html,text};
}

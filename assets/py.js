/* A small Python that runs inside the page, for lessons. It covers the parts of Python that beginners use,
   works offline and never sends code anywhere. PY.run(source) runs it, PY.tokens and PY.parse show how it
   reads code, and PY.mount(element, options) draws an editor with Run and Step buttons. */
{
class PyErr extends Error{constructor(type,msg,line){super(msg);this.type=type;this.line=line}}
const err=(t,m,l)=>{throw new PyErr(t,m,l)};
const KW=new Set("False None True and as assert break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" "));
const OPS=["**=","//=",">>=","<<=","...","**","//","==","!=","<=",">=","+=","-=","*=","/=","%=","->","<<",">>","|=","&=","^=",":=","+","-","*","/","%","<",">","=","(",")","[","]","{","}",",",":",".",";","|","&","^","~","@"];

/* ---------- reading the text: tokens ---------- */
function tokens(src){
 src=src.replace(/\r\n?/g,"\n").replace(/\t/g,"    ");const T=[],ind=[0];let i=0,line=1,depth=0,start=true;const n=src.length;const open=[];
 const push=(k,v,x)=>T.push({k,v,line,...x});
 while(i<n){
  if(start&&!depth){let c=0;while(src[i]==" "){i++;c++}
   if(src[i]=="\n"){i++;line++;continue}if(src[i]=="#"){while(i<n&&src[i]!="\n")i++;continue}if(i>=n)break;
   if(c>ind.at(-1)){ind.push(c);push("INDENT","")}
   else{while(c<ind.at(-1)){ind.pop();push("DEDENT","")}if(c!=ind.at(-1))err("IndentationError","unindent does not match any outer indentation level",line)}
   start=false}
  const c=src[i];
  if(c==" "){i++;continue}
  if(c=="#"){while(i<n&&src[i]!="\n")i++;continue}
  if(c=="\\"&&src[i+1]=="\n"){i+=2;line++;continue}
  if(c=="\n"){if(!depth){push("NL","");start=true}i++;line++;continue}
  let m=/^(?:0[xX][\da-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|(?:\d[\d_]*\.?[\d_]*|\.\d[\d_]*)(?:[eE][+-]?\d+)?)/.exec(src.slice(i,i+400));
  if(m&&/[\d.]/.test(c)&&m[0]!="."){const s=m[0].replace(/_/g,"");if(/[A-Za-z_]/.test(src[i+m[0].length]||""))err("SyntaxError","invalid decimal literal",line);push("NUM",/^0[xXbBoO]/.test(s)||!/[.eE]/.test(s)?BigInt(s.replace(/^0+(?=\d)/,"")):parseFloat(s),{s:m[0]});i+=m[0].length;continue}
  m=/^([rRbBfFuU]{0,2})("""|'''|"|')/.exec(src.slice(i,i+5));
  if(m){const raw=/r/i.test(m[1]),f=/f/i.test(m[1]),q=m[2];let j=i+m[0].length,s="";const l0=line;
   for(;;){if(j>=n||(q.length==1&&src[j]=="\n"))err("SyntaxError",q.length==3?"unterminated triple-quoted string literal":"unterminated string literal",l0);
    if(src.startsWith(q,j)){j+=q.length;break}
    if(src[j]=="\\"&&!raw){const e=src[j+1];j+=2;if(e=="\n"){line++;continue}
     if(e=="x"){s+=String.fromCharCode(parseInt(src.slice(j,j+2),16));j+=2}else if(e=="u"){s+=String.fromCharCode(parseInt(src.slice(j,j+4),16));j+=4}
     else s+=({n:"\n",t:"\t",r:"\r","\\":"\\","'":"'",'"':'"',0:"\0"})[e]??"\\"+e;continue}
    if(src[j]=="\n")line++;s+=src[j++]}
   T.push({k:f?"FSTR":"STR",v:s,line:l0,s:src.slice(i,j)});i=j;continue}
  m=/^[\p{L}_][\p{L}\p{N}_]*/u.exec(src.slice(i,i+200));
  if(m){push(KW.has(m[0])?"KW":"NAME",m[0]);i+=m[0].length;continue}
  const op=OPS.find(o=>src.startsWith(o,i));
  if(!op)err("SyntaxError",/[“”‘’]/.test(c)?`invalid character '${c}'. Use straight quotes`:`invalid character '${c}'`,line);
  if("([{".includes(op)){depth++;open.push([op,line])}
  if(")]}".includes(op)){const o=open.pop();if(!o)err("SyntaxError",`unmatched '${op}'`,line);if("([{".indexOf(o[0])!=")]}".indexOf(op))err("SyntaxError",`closing parenthesis '${op}' does not match opening parenthesis '${o[0]}'`,line);depth--}
  push("OP",op);i+=op.length}
 if(open.length)err("SyntaxError",`'${open.at(-1)[0]}' was never closed`,open.at(-1)[1]);
 if(T.length&&T.at(-1).k!="NL")push("NL","");while(ind.length>1){ind.pop();push("DEDENT","")}push("END","");return T}

/* ---------- understanding it: a tree ---------- */
function parse(src,exprOnly,line0){
 const T=typeof src=="string"?tokens(src):src;if(line0)T.forEach(t=>t.line=line0);let p=0;
 const t=()=>T[p],is=(v,k)=>t().v===v&&(k?t().k==k:t().k=="OP"||t().k=="KW"),eat=v=>is(v)?(p++,true):false;
 const bad=m=>err("SyntaxError",m||"invalid syntax",t().line);
 const need=(v,m)=>{if(!eat(v))bad(m||`expected '${v}'`)};
 const name=()=>{if(t().k!="NAME")bad();return T[p++].v};
 const N=(k,o,l)=>({k,line:l??t().line,...o});
 /* expressions */
 function test(){const l=t().line;if(eat("lambda")){const a=params(":");need(":");return N("lambda",{a,body:test()},l)}
  const x=or();if(is("if")){p++;const c=or();need("else","expected 'else' after 'if' expression");return N("tern",{c,x,y:test()},l)}return x}
 function or(){let x=and();while(is("or")){const l=t().line;p++;x=N("or",{x,y:and()},l)}return x}
 function and(){let x=not();while(is("and")){const l=t().line;p++;x=N("and",{x,y:not()},l)}return x}
 function not(){if(is("not")){const l=t().line;p++;return N("not",{x:not()},l)}return cmp()}
 function cmp(){const x=bin(0),ops=[],l=t().line;for(;;){let o=null;if(t().k=="OP"&&["==","!=","<",">","<=",">="].includes(t().v))o=T[p++].v;else if(is("in")){p++;o="in"}else if(is("not")&&T[p+1].v=="in"){p+=2;o="not in"}else if(is("is")){p++;o=eat("not")?"is not":"is"}else break;ops.push([o,bin(0)])}
  return ops.length?N("cmp",{x,ops},l):x}
 const LV=[["|"],["^"],["&"],["<<",">>"],["+","-"],["*","/","//","%"]];
 function bin(i){if(i==LV.length)return un();let x=bin(i+1);while(t().k=="OP"&&LV[i].includes(t().v)){const l=t().line,o=T[p++].v;x=N("bin",{o,x,y:bin(i+1)},l)}return x}
 function un(){if(t().k=="OP"&&["-","+","~"].includes(t().v)){const l=t().line,o=T[p++].v;return N("un",{o,x:un()},l)}return pow()}
 function pow(){const x=post();if(is("**")){const l=t().line;p++;return N("bin",{o:"**",x,y:un()},l)}return x}
 function post(){let x=atom();for(;;){const l=t().line;
  if(eat("(")){const a=[],kw=[];while(!is(")")){if(eat("*"))a.push(N("star",{x:test()}));else if(eat("**"))kw.push([null,test()]);else if(t().k=="NAME"&&T[p+1].v==="="&&T[p+1].k=="OP"){const n=name();p++;kw.push([n,test()])}else{if(kw.length)bad("positional argument follows keyword argument");let e=test();if(is("for"))e=comp("gen",e);a.push(e)}if(!eat(","))break}need(")","invalid syntax. Perhaps you forgot a comma?");x=N("call",{f:x,a,kw},l)}
  else if(eat("[")){const i=sub();need("]");x=N("idx",{x,i},l)}
  else if(eat("."))x=N("attr",{x,n:name()},l);else return x}}
 function sub(){const l=t().line,one=()=>{let a=null,b=null,c=null;if(!is(":"))a=test();if(!is(":"))return a;p++;if(!is(":")&&!is("]")&&!is(","))b=test();if(eat(":")&&!is("]"))c=test();return N("slice",{a,b,c},l)};const f=one();if(!is(","))return f;const e=[f];while(eat(","))if(!is("]"))e.push(one());return N("tuple",{e},l)}
 function comp(kind,e,v){const g=[],l=t().line;while(eat("for")){const tg=targets();need("in");const it=or(),ifs=[];while(eat("if"))ifs.push(or());g.push({tg,it,ifs})}return N("comp",{kind,e,v,g},l)}
 function atom(){const a=t(),l=a.line;
  if(a.k=="NUM"){p++;return N("num",{v:a.v},l)}
  if(a.k=="STR"||a.k=="FSTR"){const parts=[];while(t().k=="STR"||t().k=="FSTR"){const s=T[p++];if(s.k=="STR")parts.push(s.v);else parts.push(...fstr(s.v,l))}return parts.every(x=>typeof x=="string")?N("str",{v:parts.join("")},l):N("fstr",{parts},l)}
  if(a.k=="NAME"){p++;return N("name",{n:a.v},l)}
  if(eat("True"))return N("const",{v:true},l);if(eat("False"))return N("const",{v:false},l);if(eat("None"))return N("const",{v:null},l);
  if(eat("(")){if(eat(")"))return N("tuple",{e:[]},l);const e=test();if(is("for")){const c=comp("gen",e);need(")");return c}if(is(",")){const x=[e];while(eat(","))if(!is(")"))x.push(test());need(")","invalid syntax. Perhaps you forgot a comma?");return N("tuple",{e:x},l)}need(")","invalid syntax. Perhaps you forgot a comma?");return e}
  if(eat("[")){const x=[];while(!is("]")){const e=eat("*")?N("star",{x:or()}):test();if(is("for")){const c=comp("list",e);need("]");return c}x.push(e);if(!eat(","))break}need("]","invalid syntax. Perhaps you forgot a comma?");return N("list",{e:x},l)}
  if(eat("{")){if(eat("}"))return N("dict",{e:[]},l);const k=test();
   if(eat(":")){const v=test();if(is("for")){const c=comp("dict",k,v);need("}");return c}const e=[[k,v]];while(eat(","))if(!is("}")){const a=test();need(":");e.push([a,test()])}need("}","invalid syntax. Perhaps you forgot a comma?");return N("dict",{e},l)}
   if(is("for")){const c=comp("set",k);need("}");return c}const e=[k];while(eat(","))if(!is("}"))e.push(test());need("}");return N("set",{e},l)}
  if(a.k=="NL"||a.k=="END")bad("invalid syntax. The line ends too soon");if(a.k=="INDENT")err("IndentationError","unexpected indent",l);bad()}
 function fstr(s,l){const out=[];let b="",i=0;while(i<s.length){const c=s[i];if((c=="{"||c=="}")&&s[i+1]==c){b+=c;i+=2;continue}
   if(c=="}")err("SyntaxError","f-string: single '}' is not allowed",l);
   if(c=="{"){let d=0,j=i+1,q=null,col=-1;for(;j<s.length;j++){const x=s[j];if(q){if(x==q)q=null;continue}if(x=="'"||x=='"')q=x;else if("([{".includes(x))d++;else if(x=="}"&&!d)break;else if(")]}".includes(x))d--;else if(x==":"&&!d&&col<0)col=j}
    if(j>=s.length)err("SyntaxError","f-string: expecting '}'",l);let e=s.slice(i+1,col<0?j:col),r=false,eq="";if(/!r$/.test(e)){r=true;e=e.slice(0,-2)}if(/[^=!<>]=\s*$/.test(e)){eq=e;e=e.replace(/=\s*$/,"");r=true}
    if(!e.trim())err("SyntaxError","f-string: empty expression not allowed",l);if(b||eq){out.push(b+eq);b=""}out.push({e:parse(e.trim(),true,l),r,spec:col<0?null:fstr(s.slice(col+1,j),l)});i=j+1;continue}
   b+=c;i++}if(b)out.push(b);return out}
 function list(end){const l=t().line,e=[eat("*")?N("star",{x:or()}):test()];if(!is(","))return e[0];while(eat(",")){if(t().k=="NL"||is("=")||(end&&is(end)))break;e.push(eat("*")?N("star",{x:or()}):test())}return N("tuple",{e},l)}
 function targets(){const l=t().line,e=[post()];if(!is(","))return e[0];while(eat(",")){if(is("in"))break;e.push(post())}return N("tuple",{e},l)}
 function params(end){const a=[];while(!is(end)){let star="";if(eat("**"))star="**";else if(eat("*"))star="*";const n=name();if(end!=":"&&eat(":"))test();const d=eat("=")?test():null;a.push({n,d,star});if(!eat(","))break}return a}
 const okT=x=>{if(x.k=="tuple"||x.k=="list")x.e.forEach(okT);else if(x.k=="star")okT(x.x);else if(!["name","idx","attr"].includes(x.k))err("SyntaxError",x.k=="call"?"cannot assign to function call here. Maybe you meant '==' instead of '='?":["num","str","const"].includes(x.k)?"cannot assign to literal here. Maybe you meant '==' instead of '='?":"cannot assign to expression here. Maybe you meant '==' instead of '='?",x.line)};
 /* statements */
 function block(what){if(is("="))bad("invalid syntax. Maybe you meant '==' or ':=' instead of '='?");need(":","expected ':'");if(t().k!="NL")return simple();p++;if(t().k!="INDENT")err("IndentationError",`expected an indented block after ${what}`,t().line);p++;const b=[];while(t().k!="DEDENT"&&t().k!="END")b.push(...stmt());if(t().k=="DEDENT")p++;return b}
 function simple(){const o=[one()];while(eat(";"))if(t().k!="NL")o.push(one());if(t().k!="NL"&&t().k!="END")bad(is("=")?"invalid syntax. Maybe you meant '==' instead of '='?":"invalid syntax");if(t().k=="NL")p++;return o}
 function one(){const l=t().line;
  if(eat("pass"))return N("pass",{},l);if(eat("break"))return N("break",{},l);if(eat("continue"))return N("continue",{},l);
  if(eat("return"))return N("return",{x:t().k=="NL"?null:list()},l);
  if(eat("raise")){const x=t().k=="NL"?null:test();if(eat("from"))test();return N("raise",{x},l)}
  if(is("global")||is("nonlocal")){const k=T[p++].v,n=[name()];while(eat(","))n.push(name());return N(k,{n},l)}
  if(eat("assert")){const x=test();return N("assert",{x,m:eat(",")?test():null},l)}
  if(eat("del")){const x=targets();return N("del",{x},l)}
  if(eat("import")){const m=[];do{const n=name();m.push([n,eat("as")?name():n])}while(eat(","));return N("import",{m},l)}
  if(eat("from")){const f=name();need("import");const m=[];if(eat("*"))err("SyntaxError","this small Python needs the names, such as: from math import sqrt",l);do{const n=name();m.push([n,eat("as")?name():n])}while(eat(","));return N("from",{f,m},l)}
  if(t().k=="NAME"&&t().v=="print"&&["STR","FSTR","NUM","NAME"].includes(T[p+1].k))err("SyntaxError","Missing parentheses in call to 'print'. Did you mean print(...)?",l);
  const x=list();
  if(t().k=="OP"&&/^(\+|-|\*|\/|\/\/|%|\*\*|\||&|\^|<<|>>)=$/.test(t().v)){okT(x);const o=T[p++].v.slice(0,-1);return N("aug",{x,o,y:list()},l)}
  if(is(":")&&x.k=="name"){p++;test();if(eat("="))return N("assign",{t:[x],v:list()},l);return N("pass",{},l)}
  if(is("=")){const ts=[x];let v;while(eat("=")){v=list();ts.push(v)}ts.pop();ts.forEach(okT);return N("assign",{t:ts,v},l)}
  return N("expr",{x},l)}
 function stmt(){const l=t().line;if(t().k=="INDENT")err("IndentationError","unexpected indent",l);
  if(t().k=="NL"){p++;return []}
  if(eat("if")){const c=[[test(),block(`'if' statement on line ${l}`)]];let e=null;while(is("elif")){const m=t().line;p++;const q=test();c.push([q,block(`'elif' statement on line ${m}`),m])}if(is("else")){const m=t().line;p++;e=block(`'else' statement on line ${m}`)}return [N("if",{c,e},l)]}
  if(is("else")||is("elif")||is("except")||is("finally"))bad();
  if(eat("while")){const c=test(),b=block(`'while' statement on line ${l}`);let e=null;if(eat("else"))e=block("'else'");return [N("while",{c,b,e},l)]}
  if(eat("for")){const tg=targets();okT(tg);need("in");const it=list(":"),b=block(`'for' statement on line ${l}`);let e=null;if(eat("else"))e=block("'else'");return [N("for",{tg,it,b,e},l)]}
  if(eat("def")){const n=name();need("(","expected '('");const a=params(")");need(")");if(eat("->"))test();return [N("def",{n,a,b:block(`function definition on line ${l}`)},l)]}
  if(eat("class")){const n=name();let base=null;if(eat("(")){if(!is(")"))base=test();need(")")}return [N("class",{n,base,b:block(`class definition on line ${l}`)},l)]}
  if(eat("try")){const b=block(`'try' statement on line ${l}`),h=[];let e=null,f=null;while(is("except")){const m=t().line;p++;let x=null,as=null;if(!is(":")){x=test();if(eat("as"))as=name()}h.push({x,as,b:block(`'except' statement on line ${m}`)})}if(eat("else"))e=block("'else'");if(eat("finally"))f=block("'finally'");if(!h.length&&!f)bad("expected 'except' or 'finally' block");return [N("try",{b,h,e,f},l)]}
  if(is("with")||is("yield")||is("@"))err("SyntaxError",`this small Python doesn't have '${t().v}'. It works in the Python you install on a computer`,l);
  return simple()}
 if(exprOnly){const x=test();if(t().k!="NL"&&t().k!="END")bad();return x}
 const out=[];while(t().k!="END")out.push(...stmt());return out}

/* ---------- values: int is BigInt, float is number, str is string, None is null ---------- */
class List{constructor(a){this.a=a}}class Tup{constructor(a){this.a=a}}
class Dict{constructor(e){this.m=new Map();if(e)for(const [k,v] of e)this.set(k,v)}set(k,v){const h=hash(k),o=this.m.get(h);if(o)o[1]=v;else this.m.set(h,[k,v])}get(k){return this.m.get(hash(k))}has(k){return this.m.has(hash(k))}del(k){return this.m.delete(hash(k))}keys(){return [...this.m.values()].map(e=>e[0])}get size(){return this.m.size}}
class PSet{constructor(a){this.m=new Map();for(const x of a||[])this.add(x)}add(x){const h=hash(x);if(!this.m.has(h))this.m.set(h,x)}has(x){return this.m.has(hash(x))}vals(){return [...this.m.values()]}}
class Range{constructor(a,b,s){this.a=a;this.b=b;this.s=s}get len(){const n=this.s>0n?(this.b-this.a+this.s-1n)/this.s:(this.a-this.b-this.s-1n)/-this.s;return n>0n?n:0n}}
class Fn{constructor(n,a,b,env,ex){Object.assign(this,{n,a,b,env,ex})}}class Cls{constructor(n,base,d){this.n=n;this.base=base;this.d=d}find(k){for(let c=this;c;c=c.base)if(c.d.has(k))return c.d.get(k)}isA(o){for(let c=this;c;c=c.base)if(c==o)return true;return false}}
class Obj{constructor(c){this.c=c;this.d=new Map()}}class Bound{constructor(s,f){this.s=s;this.f=f}}class Nat{constructor(n,f){this.n=n;this.f=f}}class Mod{constructor(n,d){this.n=n;this.d=d}}class Iter{constructor(it,n){this.it=it;this.n=n}[Symbol.iterator](){return this}next(){return this.it.next()}}
const EXC={};const mkE=(n,b)=>EXC[n]=new Cls(n,b?EXC[b]:null,new Map());
mkE("BaseException");mkE("Exception","BaseException");[["ArithmeticError"],["ZeroDivisionError","ArithmeticError"],["OverflowError","ArithmeticError"],["LookupError"],["IndexError","LookupError"],["KeyError","LookupError"],["NameError"],["UnboundLocalError","NameError"],["TypeError"],["ValueError"],["AttributeError"],["RuntimeError"],["RecursionError","RuntimeError"],["AssertionError"],["ImportError"],["ModuleNotFoundError","ImportError"],["EOFError"],["StopIteration"],["PermissionError"],["FileNotFoundError"],["SyntaxError"],["IndentationError","SyntaxError"],["TimeoutError"],["NotImplementedError","RuntimeError"]].forEach(([n,b])=>mkE(n,b||"Exception"));
const isInt=x=>typeof x=="bigint"||typeof x=="boolean",isNum=x=>isInt(x)||typeof x=="number",big=x=>typeof x=="boolean"?BigInt(x):x;
const typ=x=>x===null?"NoneType":typeof x=="bigint"?"int":typeof x=="number"?"float":typeof x=="string"?"str":typeof x=="boolean"?"bool":x instanceof List?"list":x instanceof Tup?"tuple":x instanceof Dict?"dict":x instanceof PSet?"set":x instanceof Range?"range":x instanceof Obj?x.c.n:x instanceof Cls||x instanceof Nat&&x.t?"type":x instanceof Fn?"function":x instanceof Bound?"method":x instanceof Mod?"module":x instanceof Iter?x.n||"generator":"builtin_function_or_method";
function hash(x){if(isInt(x))return "n"+big(x);if(typeof x=="number")return Number.isInteger(x)?"n"+BigInt(x):"f"+x;if(typeof x=="string")return "s"+x;if(x===null)return "N";if(x instanceof Tup)return "t("+x.a.map(hash).join(",")+")";if(x instanceof List||x instanceof Dict||x instanceof PSet)err("TypeError",`unhashable type: '${typ(x)}'`);if(!x.__id)Object.defineProperty(x,"__id",{value:"o"+(++ID)});return x.__id}
let ID=0;
const fl=x=>{if(Number.isNaN(x))return "nan";if(!Number.isFinite(x))return x>0?"inf":"-inf";const a=Math.abs(x);if(a&&(a>=1e16||a<1e-4)){let [m,e]=x.toExponential().split("e");const n=Math.abs(+e);return m+"e"+(e[0]=="-"?"-":"+")+(n<10?"0"+n:n)}const s=String(x);return Object.is(x,-0)?"-0.0":/\./.test(s)?s:s+".0"};
function repr(x){if(typeof x=="string"){const q=x.includes("'")&&!x.includes('"')?'"':"'";return q+x.replace(/\\/g,"\\\\").replace(/\n/g,"\\n").replace(/\t/g,"\\t").replace(q=="'"?/'/g:/$^/g,"\\'")+q}return str(x)}
function str(x){if(typeof x=="string")return x;if(x===null)return "None";if(x===true)return "True";if(x===false)return "False";if(typeof x=="bigint")return x.toString();if(typeof x=="number")return fl(x);
 if(x instanceof List)return "["+x.a.map(repr).join(", ")+"]";if(x instanceof Tup)return "("+x.a.map(repr).join(", ")+(x.a.length==1?",":"")+")";
 if(x instanceof Dict)return "{"+[...x.m.values()].map(([k,v])=>repr(k)+": "+repr(v)).join(", ")+"}";if(x instanceof PSet)return x.m.size?"{"+x.vals().map(repr).join(", ")+"}":"set()";
 if(x instanceof Range)return `range(${x.a}, ${x.b}${x.s!=1n?", "+x.s:""})`;if(x instanceof Obj){const f=x.c.find("__str__")||x.c.find("__repr__");if(f)return cur.call(f,[x]);if(x.c.isA(EXC.BaseException)){const a=x.args||[];return a.length==0?"":a.length==1?(x.c.isA(EXC.KeyError)?repr(a[0]):str(a[0])):str(new Tup(a))}return `<${x.c.n} object>`}
 if(x instanceof Cls)return `<class '${x.n}'>`;if(x instanceof Nat)return x.t?`<class '${x.n}'>`:`<built-in function ${x.n}>`;if(x instanceof Fn)return `<function ${x.n}>`;if(x instanceof Mod)return `<module '${x.n}'>`;return `<${typ(x)} object>`}
const truth=x=>x===null||x===false||x===0||x===0n||x===""?false:x instanceof List||x instanceof Tup?x.a.length>0:x instanceof Dict||x instanceof PSet?x.m.size>0:x instanceof Range?x.len>0n:true;
function eq(a,b){if(isNum(a)&&isNum(b))return isInt(a)&&isInt(b)?big(a)===big(b):Number(a)===Number(b);if(typeof a!=typeof b||a===null||b===null||typeof a=="string")return a===b;
 if((a instanceof List&&b instanceof List)||(a instanceof Tup&&b instanceof Tup))return a.a.length==b.a.length&&a.a.every((x,i)=>eq(x,b.a[i]));
 if(a instanceof Dict&&b instanceof Dict)return a.size==b.size&&a.keys().every(k=>b.has(k)&&eq(a.get(k)[1],b.get(k)[1]));if(a instanceof PSet&&b instanceof PSet)return a.m.size==b.m.size&&a.vals().every(x=>b.has(x));
 if(a instanceof Obj&&a.c.find("__eq__"))return truth(cur.call(a.c.find("__eq__"),[a,b]));return a===b}
function lt(a,b,o="<"){if(isNum(a)&&isNum(b))return isInt(a)&&isInt(b)?big(a)<big(b):Number(a)<Number(b);if(typeof a=="string"&&typeof b=="string")return a<b;
 if((a instanceof List&&b instanceof List)||(a instanceof Tup&&b instanceof Tup)){for(let i=0;i<Math.min(a.a.length,b.a.length);i++)if(!eq(a.a[i],b.a[i]))return lt(a.a[i],b.a[i],o);return a.a.length<b.a.length}
 if(a instanceof Obj&&a.c.find("__lt__"))return truth(cur.call(a.c.find("__lt__"),[a,b]));
 err("TypeError",`'${o}' not supported between instances of '${typ(a)}' and '${typ(b)}'`)}
const sub=(a,b)=>a.vals().every(x=>b.has(x));
function compare(o,a,b){switch(o){case"==":return eq(a,b);case"!=":return !eq(a,b);case"is":return a===b;case"is not":return a!==b;case"in":return has(b,a);case"not in":return !has(b,a)}
 if(a instanceof PSet&&b instanceof PSet)return o=="<="?sub(a,b):o==">="?sub(b,a):o=="<"?sub(a,b)&&a.m.size<b.m.size:sub(b,a)&&b.m.size<a.m.size;
 return o=="<"?lt(a,b,o):o==">"?(()=>{try{return lt(b,a,o)}catch(e){if(e.type=="TypeError")err("TypeError",`'>' not supported between instances of '${typ(a)}' and '${typ(b)}'`);throw e}})():o=="<="?eq(a,b)||lt(a,b,o):eq(a,b)||compare(">",a,b)}
function has(c,x){if(typeof c=="string"){if(typeof x!="string")err("TypeError",`'in <string>' requires string as left operand, not ${typ(x)}`);return c.includes(x)}if(c instanceof Dict||c instanceof PSet)return c.has(x);for(const y of iter(c))if(eq(x,y))return true;return false}
function* rng(r){for(let i=r.a;r.s>0n?i<r.b:i>r.b;i+=r.s)yield i}
function iter(x){if(typeof x=="string")return [...x][Symbol.iterator]();if(x instanceof List)return (function*(){for(let i=0;i<x.a.length;i++)yield x.a[i]})();if(x instanceof Tup)return x.a[Symbol.iterator]();if(x instanceof Dict)return x.keys()[Symbol.iterator]();if(x instanceof PSet)return x.vals()[Symbol.iterator]();if(x instanceof Range)return rng(x);if(x instanceof Iter)return x;err("TypeError",`'${typ(x)}' object is not iterable`)}
const arr=x=>{const o=[];for(const y of iter(x)){o.push(y);if(o.length>1e6)err("RuntimeError","that list is too long for this page")}return o};
const fdiv=(a,b)=>{const q=a/b;return a%b!=0n&&(a<0n)!=(b<0n)?q-1n:q},mod=(a,b)=>{const r=a%b;return r!=0n&&(r<0n)!=(b<0n)?r+b:r};
const small=n=>{if(n>1000000n)err("RuntimeError","that is too long for this page");return Number(n)};
const DUN={"+":"__add__","-":"__sub__","*":"__mul__","/":"__truediv__"};
function bin(o,a,b){
 if(isNum(a)&&isNum(b)){if(isInt(a)&&isInt(b)&&o!="/"){a=big(a);b=big(b);switch(o){case"+":return a+b;case"-":return a-b;case"*":return a*b;case"//":if(!b)err("ZeroDivisionError","integer division or modulo by zero");return fdiv(a,b);case"%":if(!b)err("ZeroDivisionError","integer modulo by zero");return mod(a,b);case"**":if(b<0n)return Number(a)**Number(b);if(b>20000n)err("RuntimeError","that power is too large for this page");return a**b;case"&":return a&b;case"|":return a|b;case"^":return a^b;case"<<":return a<<BigInt(small(b));case">>":return a>>b}}
  const x=Number(a),y=Number(b);switch(o){case"+":return x+y;case"-":return x-y;case"*":return x*y;case"/":if(!y)err("ZeroDivisionError",typeof a=="number"||typeof b=="number"?"float division by zero":"division by zero");return x/y;case"//":if(!y)err("ZeroDivisionError","float floor division by zero");return Math.floor(x/y);case"%":if(!y)err("ZeroDivisionError","float modulo");{const r=x%y;return r&&(r<0)!=(y<0)?r+y:r}case"**":return x**y}}
 if(o=="+"){if(typeof a=="string"&&typeof b=="string")return a+b;if(a instanceof List&&b instanceof List)return new List(a.a.concat(b.a));if(a instanceof Tup&&b instanceof Tup)return new Tup(a.a.concat(b.a));
  if(typeof a=="string")err("TypeError",`can only concatenate str (not "${typ(b)}") to str`)}
 if(o=="*"){if(isInt(a)&&!isInt(b))[a,b]=[b,a];if(isInt(b)){const n=Math.max(0,small(big(b)));if(typeof a=="string"){if(a.length*n>2e6)err("RuntimeError","that text is too long for this page");return a.repeat(n)}if(a instanceof List||a instanceof Tup){if(a.a.length*n>1e6)err("RuntimeError","that list is too long for this page");const r=[];for(let i=0;i<n;i++)r.push(...a.a);return new a.constructor(r)}}}
 if(o=="%"&&typeof a=="string")err("TypeError","this small Python uses f-strings, such as f\"{name}\", in place of %");
 if(a instanceof PSet&&b instanceof PSet){const A=a.vals(),B=b.vals();if(o=="|")return new PSet(A.concat(B));if(o=="&")return new PSet(A.filter(x=>b.has(x)));if(o=="-")return new PSet(A.filter(x=>!b.has(x)));if(o=="^")return new PSet(A.filter(x=>!b.has(x)).concat(B.filter(x=>!a.has(x))))}
 if(a instanceof Obj&&DUN[o]&&a.c.find(DUN[o]))return cur.call(a.c.find(DUN[o]),[a,b]);
 err("TypeError",`unsupported operand type(s) for ${o}: '${typ(a)}' and '${typ(b)}'`)}
const round=(x,d)=>{/* banker's rounding on the exact value */const s=x.toFixed(Math.min(100,d)),k=10**d,f=Math.floor(x*k),df=x*k-f;if(d<16&&df===0.5&&(f/k+0.5/k)===x&&d<=0)return (f%2?f+1:f)/k;return +s};
function fmt(v,sp){if(!sp)return str(v);const m=/^(?:(.)?([<>^=]))?([+ ])?(#)?(0)?(\d+)?([,_])?(?:\.(\d+))?([a-zA-Z%])?$/.exec(sp);if(!m)err("ValueError",`Invalid format specifier '${sp}'`);
 let [,fill,al,sg,,z,w,com,pr,ty]=m,s;const num=isNum(v);
 if(num&&(ty||com||pr!=null)&&ty!="s"){const x=v;if(ty=="b"||ty=="x"||ty=="X"||ty=="o"){s=big(x).toString({b:2,x:16,X:16,o:8}[ty]);if(ty=="X")s=s.toUpperCase()}
  else if(ty=="f"||ty=="F"||ty=="%"||(!ty&&typeof x=="number"&&pr==null&&com))s=ty?(Number(x)*(ty=="%"?100:1)).toFixed(pr??6):fl(x);else if(ty=="e")s=Number(x).toExponential(+(pr??6)).replace(/e([+-])(\d)$/,"e$10$2");else if(ty=="d"||(!ty&&isInt(x))){if(typeof x=="number")err("ValueError","Unknown format code 'd' for object of type 'float'");s=big(x).toString()}else if(ty=="g"||pr!=null)s=String(+Number(x).toPrecision(+(pr??6)||1));else s=str(x);
  if(com){const [a,b]=s.split(".");s=a.replace(/\B(?=(\d{3})+(?!\d))/g,com)+(b!=null?"."+b:"")}if(ty=="%")s+="%";if(sg&&s[0]!="-")s=sg+s}
 else{if(ty&&ty!="s")err("ValueError",`Unknown format code '${ty}' for object of type '${typ(v)}'`);s=str(v);if(pr!=null&&!num)s=s.slice(0,+pr)}
 w=+(w||0);if(z&&!al){fill="0";al="="}al=al||(num?">":"<");fill=fill||" ";const g=Math.max(0,w-[...s].length);if(!g)return s;
 if(al=="=")return /^[+-]/.test(s)?s[0]+fill.repeat(g)+s.slice(1):fill.repeat(g)+s;return al=="<"?s+fill.repeat(g):al==">"?fill.repeat(g)+s:fill.repeat(g>>1)+s+fill.repeat(g-(g>>1))}

/* ---------- ready-made functions ---------- */
const nat=(n,f)=>new Nat(n,f);const nArg=(n,a,lo,hi=lo)=>{if(a.length<lo||a.length>hi)err("TypeError",`${n}() takes ${lo==hi?`exactly ${lo} argument${lo==1?"":"s"}`:`from ${lo} to ${hi} arguments`} (${a.length} given)`)};
const idxOf=(i,n,what)=>{if(!isInt(i))err("TypeError",`${what} indices must be integers or slices, not ${typ(i)}`);let k=Number(big(i));if(k<0)k+=n;if(k<0||k>=n)err("IndexError",`${what} index out of range`);return k};
function sorted(a,kw){const key=kw?.key;const d=a.map(x=>[key?cur.call(key,[x]):x,x]);const rev=kw?.reverse&&truth(kw.reverse);d.sort((x,y)=>lt(x[0],y[0])?-1:lt(y[0],x[0])?1:0);if(rev){const o=[];let i=d.length;while(i>0){let j=i-1;while(j>0&&!lt(d[j-1][0],d[j][0]))j--;o.push(...d.slice(j,i));i=j}return o.map(x=>x[1])}return d.map(x=>x[1])}
const pick=(n,s)=>nat(n,(a,kw)=>{const l=a.length>1?a:arr(a[0]);if(!l.length){if("default"in kw)return kw.default;err("ValueError",`${n}() arg is an empty sequence`)}let b=l[0],bk=kw.key?cur.call(kw.key,[b]):b;for(const x of l.slice(1)){const k=kw.key?cur.call(kw.key,[x]):x;if(s>0?lt(bk,k):lt(k,bk)){b=x;bk=k}}return b});
const toInt=(x,b)=>{if(typeof x=="string"){const s=x.trim().replace(/_/g,"");if(b){const v=parseInt(s.replace(/^0[xbo]/i,""),b);if(Number.isNaN(v))err("ValueError",`invalid literal for int() with base ${b}: ${repr(x)}`);return BigInt(v)}if(!/^[+-]?\d+$/.test(s))err("ValueError",`invalid literal for int() with base 10: ${repr(x)}`);return s[0]=="-"?-BigInt(s.slice(1)):BigInt(s.replace("+",""))}if(isInt(x))return big(x);if(typeof x=="number"){if(!Number.isFinite(x))err("ValueError","cannot convert float NaN or infinity to integer");return BigInt(Math.trunc(x))}err("TypeError",`int() argument must be a string or a real number, not '${typ(x)}'`)};
const toFloat=x=>{if(typeof x=="string"){const s=x.trim();if(!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)){if(/^[+-]?inf(inity)?$/i.test(s))return s[0]=="-"?-Infinity:Infinity;err("ValueError",`could not convert string to float: ${repr(x)}`)}return parseFloat(s)}if(isNum(x))return Number(x);err("TypeError",`float() argument must be a string or a real number, not '${typ(x)}'`)};
const len=x=>typeof x=="string"?[...x].length:x instanceof List||x instanceof Tup?x.a.length:x instanceof Dict||x instanceof PSet?x.m.size:x instanceof Range?Number(x.len):x instanceof Obj&&x.c.find("__len__")?Number(cur.call(x.c.find("__len__"),[x])):err("TypeError",`object of type '${typ(x)}' has no len()`);
const T_=(n,f)=>{const x=nat(n,f);x.t=true;return x};
const TYPES={int:T_("int",a=>a.length?toInt(a[0],a[1]!=null?Number(a[1]):0):0n),float:T_("float",a=>a.length?toFloat(a[0]):0),str:T_("str",a=>a.length?str(a[0]):""),bool:T_("bool",a=>a.length?truth(a[0]):false),list:T_("list",a=>new List(a.length?arr(a[0]):[])),tuple:T_("tuple",a=>new Tup(a.length?arr(a[0]):[])),set:T_("set",a=>new PSet(a.length?arr(a[0]):[])),
 dict:T_("dict",(a,kw)=>{const d=new Dict();if(a.length){if(a[0]instanceof Dict)for(const [k,v] of a[0].m.values())d.set(k,v);else for(const e of iter(a[0])){const p=arr(e);d.set(p[0],p[1])}}for(const k in kw)d.set(k,kw[k]);return d})};
const isinst=(x,c)=>c instanceof Tup?c.a.some(y=>isinst(x,y)):c instanceof Cls?x instanceof Obj&&x.c.isA(c):c instanceof Nat&&c.t?typ(x)==c.n||(c.n=="int"&&typeof x=="boolean"):err("TypeError","isinstance() arg 2 must be a type or tuple of types");
const BI={...TYPES,
 print:nat("print",(a,kw)=>{const s=a.map(str).join(kw.sep!=null?kw.sep:" ")+(kw.end!=null?kw.end:"\n");cur.write(s);return null}),
 input:nat("input",a=>{const q=a.length?str(a[0]):"";if(!cur.inp.length)err("EOFError","input() had nothing to read. Type an answer in the Input box, one per line");const v=cur.inp.shift();cur.write(cur.echo===false?q:q+v+"\n");return v}),
 len:nat("len",a=>{nArg("len",a,1);return BigInt(len(a[0]))}),range:nat("range",a=>{nArg("range",a,1,3);a.forEach(x=>{if(!isInt(x))err("TypeError",`'${typ(x)}' object cannot be interpreted as an integer`)});const [x,y,s]=a.map(big);if(s===0n)err("ValueError","range() arg 3 must not be zero");return a.length==1?new Range(0n,x,1n):new Range(x,y,s??1n)}),
 abs:nat("abs",a=>isNum(a[0])?isInt(a[0])?(big(a[0])<0n?-big(a[0]):big(a[0])):Math.abs(a[0]):err("TypeError",`bad operand type for abs(): '${typ(a[0])}'`)),round:nat("round",a=>{const [x,d]=a;if(!isNum(x))err("TypeError",`type ${typ(x)} doesn't define __round__ method`);if(isInt(x))return big(x);if(d==null){const f=Math.floor(x),r=x-f;return BigInt(r<.5?f:r>.5?f+1:f%2?f+1:f)}return round(x,Number(d))}),
 sum:nat("sum",a=>{let s=a[1]??0n;for(const x of iter(a[0]))s=bin("+",s,x);return s}),min:pick("min",-1),max:pick("max",1),sorted:nat("sorted",(a,kw)=>new List(sorted(arr(a[0]),kw))),reversed:nat("reversed",a=>new Iter(arr(a[0]).reverse()[Symbol.iterator](),"reversed")),
 enumerate:nat("enumerate",(a,kw)=>new Iter((function*(){let i=big(a[1]??kw.start??0n);for(const x of iter(a[0]))yield new Tup([i++,x])})(),"enumerate")),zip:nat("zip",a=>new Iter((function*(){const I=a.map(iter);if(!I.length)return;for(;;){const o=[];for(const i of I){const r=i.next();if(r.done)return;o.push(r.value)}yield new Tup(o)}})(),"zip")),
 map:nat("map",a=>new Iter((function*(){const I=a.slice(1).map(iter);for(;;){const o=[];for(const i of I){const r=i.next();if(r.done)return;o.push(r.value)}yield cur.call(a[0],o)}})(),"map")),filter:nat("filter",a=>new Iter((function*(){for(const x of iter(a[1]))if(truth(a[0]===null?x:cur.call(a[0],[x])))yield x})(),"filter")),
 any:nat("any",a=>{for(const x of iter(a[0]))if(truth(x))return true;return false}),all:nat("all",a=>{for(const x of iter(a[0]))if(!truth(x))return false;return true}),
 type:nat("type",a=>a[0]instanceof Obj?a[0].c:TYPES[typ(a[0])]||new Cls(typ(a[0]),null,new Map())),isinstance:nat("isinstance",a=>isinst(a[0],a[1])),repr:nat("repr",a=>repr(a[0])),ord:nat("ord",a=>BigInt(a[0].codePointAt(0))),chr:nat("chr",a=>String.fromCodePoint(Number(a[0]))),bin:nat("bin",a=>(big(a[0])<0n?"-":"")+"0b"+(big(a[0])<0n?-big(a[0]):big(a[0])).toString(2)),hex:nat("hex",a=>"0x"+big(a[0]).toString(16)),pow:nat("pow",a=>bin("**",a[0],a[1])),divmod:nat("divmod",a=>new Tup([bin("//",a[0],a[1]),bin("%",a[0],a[1])])),id:nat("id",a=>BigInt(hash(a[0]).length)),
 next:nat("next",a=>{const r=iter(a[0]).next();if(r.done){if(a.length>1)return a[1];err("StopIteration","")}return r.value}),iter:nat("iter",a=>new Iter(iter(a[0]))),callable:nat("callable",a=>a[0]instanceof Fn||a[0]instanceof Nat||a[0]instanceof Cls||a[0]instanceof Bound),
 hasattr:nat("hasattr",a=>{try{getA(a[0],a[1]);return true}catch(e){if(e.type=="AttributeError")return false;throw e}}),getattr:nat("getattr",a=>{try{return getA(a[0],a[1])}catch(e){if(e.type=="AttributeError"&&a.length>2)return a[2];throw e}}),setattr:nat("setattr",a=>{a[0].d.set(a[1],a[2]);return null}),
 open:nat("open",()=>err("PermissionError","this page can't open files. It works in the Python you install on a computer"))};
const need1=(m,x)=>{if(typeof x!="string")err("TypeError",`${m}() argument must be str, not ${typ(x)}`);return x};
const cnt=(s,x)=>x?s.split(x).length-1:s.length+1;
const trim=(s,c,w)=>{c=c==null?" \t\n\r":c;let a=0,b=s.length;if(w!="r")while(a<b&&c.includes(s[a]))a++;if(w!="l")while(b>a&&c.includes(s[b-1]))b--;return s.slice(a,b)};
const SM={upper:s=>s.toUpperCase(),lower:s=>s.toLowerCase(),title:s=>s.toLowerCase().replace(/(^|[^\p{L}])(\p{L})/gu,(m,a,b)=>a+b.toUpperCase()),capitalize:s=>s.charAt(0).toUpperCase()+s.slice(1).toLowerCase(),swapcase:s=>[...s].map(c=>c==c.toUpperCase()?c.toLowerCase():c.toUpperCase()).join(""),strip:(s,c)=>trim(s,c),lstrip:(s,c)=>trim(s,c,"l"),rstrip:(s,c)=>trim(s,c,"r"),
 split:(s,q,n)=>{if(q==null){const t=s.trim();return new List(t?t.split(/\s+/):[])}if(q==="")err("ValueError","empty separator");let p=s.split(q);if(n!=null&&n>=0n&&p.length>Number(n)+1){const k=Number(n);p=[...p.slice(0,k),p.slice(k).join(q)]}return new List(p)},splitlines:s=>new List(s.replace(/\n$/,"").split("\n")),
 join:(s,l)=>arr(l).map((x,i)=>typeof x=="string"?x:err("TypeError",`sequence item ${i}: expected str instance, ${typ(x)} found`)).join(s),replace:(s,a,b,n)=>{if(n==null)return s.split(need1("replace",a)).join(need1("replace",b));let k=Number(n);while(k-->0)s=s.replace(a,()=>b);return s},
 startswith:(s,a)=>a instanceof Tup?a.a.some(x=>s.startsWith(x)):s.startsWith(need1("startswith",a)),endswith:(s,a)=>a instanceof Tup?a.a.some(x=>s.endsWith(x)):s.endsWith(need1("endswith",a)),find:(s,a)=>BigInt(s.indexOf(a)),index:(s,a)=>{const i=s.indexOf(a);if(i<0)err("ValueError","substring not found");return BigInt(i)},count:(s,a)=>BigInt(cnt(s,a)),
 isdigit:s=>/^\d+$/.test(s),isnumeric:s=>/^\p{N}+$/u.test(s),isalpha:s=>/^\p{L}+$/u.test(s),isalnum:s=>/^[\p{L}\p{N}]+$/u.test(s),isupper:s=>s!=s.toLowerCase()&&s==s.toUpperCase(),islower:s=>s!=s.toUpperCase()&&s==s.toLowerCase(),isspace:s=>/^\s+$/.test(s),
 center:(s,w,c)=>{const g=Math.max(0,Number(w)-s.length),l=(g>>1)+(g&Number(w)&1);return (c||" ").repeat(l)+s+(c||" ").repeat(g-l)},ljust:(s,w,c)=>s.padEnd(Number(w),c||" "),rjust:(s,w,c)=>s.padStart(Number(w),c||" "),zfill:(s,w)=>/^[+-]/.test(s)?s[0]+s.slice(1).padStart(Number(w)-1,"0"):s.padStart(Number(w),"0"),
 format:(s,...a)=>{let i=0;return s.replace(/\{(\d*)(?::([^}]*))?\}/g,(m,n,f)=>fmt(a[n===""?i++:+n],f))}};
const LM={append:(l,x)=>{l.a.push(x);return null},extend:(l,x)=>{l.a.push(...arr(x));return null},insert:(l,i,x)=>{let k=Number(i);if(k<0)k=Math.max(0,k+l.a.length);l.a.splice(k,0,x);return null},pop:(l,i)=>{if(!l.a.length)err("IndexError","pop from empty list");if(i==null)return l.a.pop();let k=Number(i);if(k<0)k+=l.a.length;if(k<0||k>=l.a.length)err("IndexError","pop index out of range");return l.a.splice(k,1)[0]},
 remove:(l,x)=>{const i=l.a.findIndex(y=>eq(x,y));if(i<0)err("ValueError","list.remove(x): x not in list");l.a.splice(i,1);return null},clear:l=>{l.a.length=0;return null},index:(l,x)=>{const i=l.a.findIndex(y=>eq(x,y));if(i<0)err("ValueError",`${repr(x)} is not in list`);return BigInt(i)},count:(l,x)=>BigInt(l.a.filter(y=>eq(x,y)).length),reverse:l=>{l.a.reverse();return null},copy:l=>new List([...l.a])};
const DM={keys:d=>new Iter(d.keys()[Symbol.iterator](),"dict_keys"),values:d=>new Iter([...d.m.values()].map(e=>e[1])[Symbol.iterator](),"dict_values"),items:d=>new Iter([...d.m.values()].map(e=>new Tup([e[0],e[1]]))[Symbol.iterator](),"dict_items"),get:(d,k,x)=>d.get(k)?.[1]??(d.has(k)?null:x??null),
 pop:(d,k,x)=>{const e=d.get(k);if(!e){if(x!==undefined)return x;kErr(k)}d.del(k);return e[1]},setdefault:(d,k,x)=>{if(!d.has(k))d.set(k,x??null);return d.get(k)[1]},update:(d,o)=>{for(const [k,v] of o.m.values())d.set(k,v);return null},clear:d=>{d.m.clear();return null},copy:d=>new Dict(d.m.values())};
const kErr=k=>{const e=new PyErr("KeyError",repr(k));e.arg=k;throw e};
const S2=x=>x instanceof PSet?x:new PSet(arr(x));
const EM={add:(s,x)=>{s.add(x);return null},remove:(s,x)=>{if(!s.has(x))kErr(x);s.m.delete(hash(x));return null},discard:(s,x)=>{s.m.delete(hash(x));return null},union:(s,o)=>bin("|",s,S2(o)),intersection:(s,o)=>bin("&",s,S2(o)),difference:(s,o)=>bin("-",s,S2(o)),symmetric_difference:(s,o)=>bin("^",s,S2(o)),issubset:(s,o)=>sub(s,S2(o)),issuperset:(s,o)=>sub(S2(o),s),isdisjoint:(s,o)=>!s.vals().some(x=>S2(o).has(x)),update:(s,o)=>{for(const x of iter(o))s.add(x);return null},copy:s=>new PSet(s.vals()),clear:s=>{s.m.clear();return null},pop:s=>{const x=s.vals()[0];if(x===undefined)err("KeyError","'pop from an empty set'");s.m.delete(hash(x));return x}};
const fnum=(n,f)=>nat(n,a=>{a.forEach(x=>{if(!isNum(x))err("TypeError",`must be real number, not ${typ(x)}`)});return f(...a.map(Number))});
const fact=n=>{if(n<0n)err("ValueError","factorial() not defined for negative values");if(n>2000n)err("RuntimeError","that factorial is too large for this page");let r=1n;for(let i=2n;i<=n;i++)r*=i;return r};
let seed=null;const rnd=()=>{if(seed===null)return Math.random();seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
const toJ=x=>x===null?null:typeof x=="bigint"?Number(x):x instanceof List||x instanceof Tup?x.a.map(toJ):x instanceof Dict?Object.fromEntries([...x.m.values()].map(([k,v])=>[str(k),toJ(v)])):["string","number","boolean"].includes(typeof x)?x:err("TypeError",`Object of type ${typ(x)} is not JSON serializable`);
const dumps=(x,ind,l=0)=>{const nl=ind?"\n"+" ".repeat(ind*(l+1)):"",e=ind?"\n"+" ".repeat(ind*l):"",c=ind?",":", ";if(x instanceof List||x instanceof Tup)return x.a.length?"["+nl+x.a.map(y=>dumps(y,ind,l+1)).join(c+nl)+e+"]":"[]";if(x instanceof Dict)return x.size?"{"+nl+[...x.m.values()].map(([k,v])=>JSON.stringify(str(k))+": "+dumps(v,ind,l+1)).join(c+nl)+e+"}":"{}";if(typeof x=="number")return fl(x);return JSON.stringify(toJ(x))};
const MODS={math:()=>({pi:Math.PI,e:Math.E,inf:Infinity,sqrt:fnum("sqrt",x=>x<0?err("ValueError","math domain error"):Math.sqrt(x)),floor:nat("floor",a=>BigInt(Math.floor(Number(a[0])))),ceil:nat("ceil",a=>BigInt(Math.ceil(Number(a[0])))),log:fnum("log",(x,b)=>x<=0?err("ValueError","math domain error"):b?Math.log(x)/Math.log(b):Math.log(x)),log2:fnum("log2",Math.log2),log10:fnum("log10",Math.log10),sin:fnum("sin",Math.sin),tan:fnum("tan",Math.tan),asin:fnum("asin",x=>Math.abs(x)>1?err("ValueError","math domain error"):Math.asin(x)),acos:fnum("acos",x=>Math.abs(x)>1?err("ValueError","math domain error"):Math.acos(x)),atan:fnum("atan",Math.atan),atan2:fnum("atan2",Math.atan2),radians:fnum("radians",x=>x*Math.PI/180),degrees:fnum("degrees",x=>x*180/Math.PI),cos:fnum("cos",Math.cos),hypot:fnum("hypot",Math.hypot),factorial:nat("factorial",a=>fact(big(a[0]))),comb:nat("comb",a=>{const [n,k]=a.map(big);return k>n?0n:fact(n)/(fact(k)*fact(n-k))}),perm:nat("perm",a=>{const n=big(a[0]),k=big(a[1]??a[0]);return k>n?0n:fact(n)/fact(n-k)}),gcd:nat("gcd",a=>{let [x,y]=a.map(big);while(y)[x,y]=[y,x%y];return x<0n?-x:x})}),
 random:()=>({random:nat("random",rnd),randint:nat("randint",a=>{const [x,y]=a.map(big);if(y<x)err("ValueError","empty range for randint()");return x+BigInt(Math.floor(rnd()*Number(y-x+1n)))}),choice:nat("choice",a=>{const l=arr(a[0]);if(!l.length)err("IndexError","Cannot choose from an empty sequence");return l[Math.floor(rnd()*l.length)]}),shuffle:nat("shuffle",a=>{const l=a[0].a;for(let i=l.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return null}),sample:nat("sample",a=>{const l=arr(a[0]);for(let i=l.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return new List(l.slice(0,Number(a[1])))}),uniform:nat("uniform",a=>Number(a[0])+rnd()*(Number(a[1])-Number(a[0]))),seed:nat("seed",a=>{seed=a.length?Number(BigInt.asIntN(32,BigInt([...str(a[0])].reduce((h,c)=>(h*31+c.charCodeAt(0))|0,7)))):null;return null})}),
 heapq:()=>{const up=(h,i)=>{while(i){const p=(i-1)>>1;if(!lt(h[i],h[p]))break;[h[i],h[p]]=[h[p],h[i]];i=p}},down=(h,i)=>{for(;;){let c=2*i+1;if(c>=h.length)break;if(c+1<h.length&&lt(h[c+1],h[c]))c++;if(!lt(h[c],h[i]))break;[h[i],h[c]]=[h[c],h[i]];i=c}};return {heappush:nat("heappush",a=>{a[0].a.push(a[1]);up(a[0].a,a[0].a.length-1);return null}),heappop:nat("heappop",a=>{const h=a[0].a;if(!h.length)err("IndexError","index out of range");const r=h[0],l=h.pop();if(h.length){h[0]=l;down(h,0)}return r}),heapify:nat("heapify",a=>{const h=a[0].a;for(let i=h.length>>1;i>=0;i--)down(h,i);return null})}},
 json:()=>({dumps:nat("dumps",(a,kw)=>dumps(a[0],kw.indent!=null?Number(kw.indent):0)),loads:nat("loads",a=>{try{const f=x=>x===null?null:Array.isArray(x)?new List(x.map(f)):typeof x=="object"?("$n"in x?/[.eE]/.test(x.$n)?+x.$n:BigInt(x.$n):new Dict(Object.entries(x).map(([k,v])=>[k,f(v)]))):x;JSON.parse(a[0]);return f(JSON.parse(a[0].replace(/"(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g,m=>m[0]=='"'?m:`{"$n":"${m}"}`)))}catch(e){if(e instanceof PyErr)throw e;err("ValueError","that text isn't valid JSON")}})})};
function getA(x,n){
 if(x instanceof Obj){if(x.d.has(n))return x.d.get(n);const f=x.c.find(n);if(f!==undefined)return f instanceof Fn?new Bound(x,f):f;if(n=="args"&&x.args)return new Tup(x.args);err("AttributeError",`'${x.c.n}' object has no attribute '${n}'`)}
 if(x instanceof Mod){if(n in x.d)return x.d[n];err("AttributeError",`module '${x.n}' has no attribute '${n}' (or this small Python doesn't have it)`)}
 if(x instanceof Cls){const f=x.find(n);if(f!==undefined)return f;if(n=="__name__")return x.n;err("AttributeError",`type object '${x.n}' has no attribute '${n}'`)}
 if(n=="__name__"&&(x instanceof Fn||x instanceof Nat))return x.n;
 if(n=="sort"&&x instanceof List)return nat("sort",(a,kw)=>{x.a=sorted(x.a,kw);return null});
 const M=typeof x=="string"?SM:x instanceof List?LM:x instanceof Dict?DM:x instanceof PSet?EM:x instanceof Tup?{index:LM.index,count:LM.count}:{};
 if(Object.hasOwn(M,n))return nat(n,(a)=>M[n](x,...a));err("AttributeError",`'${typ(x)}' object has no attribute '${n}'`)}
function slice(x,s){const q=typeof x=="string"?[...x]:x instanceof Range?arr(x):x.a,n=q.length,g=v=>v===null?null:isInt(v)?Number(big(v)):err("TypeError","slice indices must be integers or None");const st=g(s[2])??1;if(!st)err("ValueError","slice step cannot be zero");let a=g(s[0]),b=g(s[1]);const cl=(v,lo,hi)=>v<0?Math.max(v+n,lo):Math.min(v,hi);a=a===null?(st>0?0:n-1):cl(a,st>0?0:-1,st>0?n:n-1);b=b===null?(st>0?n:-1):cl(b,st>0?0:-1,st>0?n:n-1);const o=[];for(let i=a;st>0?i<b:i>b;i+=st)o.push(q[i]);return typeof x=="string"?o.join(""):x instanceof Tup?new Tup(o):new List(o)}
function getI(x,i){
 if(Array.isArray(i)){if(typeof x=="string"||x instanceof List||x instanceof Tup||x instanceof Range)return slice(x,i);err("TypeError",`'${typ(x)}' object can't be sliced`)}
 if(typeof x=="string"){const c=[...x];return c[idxOf(i,c.length,"string")]}if(x instanceof List)return x.a[idxOf(i,x.a.length,"list")];if(x instanceof Tup)return x.a[idxOf(i,x.a.length,"tuple")];if(x instanceof Range)return x.a+x.s*BigInt(idxOf(i,Number(x.len),"range object"));
 if(x instanceof Dict){const e=x.get(i);if(!e)kErr(i);return e[1]}if(x instanceof Obj&&x.c.find("__getitem__"))return cur.call(x.c.find("__getitem__"),[x,i]);err("TypeError",`'${typ(x)}' object is not subscriptable`)}

/* ---------- running the tree ---------- */
let cur=null;const BRK={},CON={};class Ret{constructor(v){this.v=v}}
class Env{constructor(up,fn){this.v=new Map();this.up=up;this.fn=fn;this.g=new Set();this.nl=new Set()}}
function assigned(b,s=new Set()){const tg=x=>{if(x.k=="name")s.add(x.n);else if(x.e&&Array.isArray(x.e))x.e.forEach(tg);else if(x.k=="star")tg(x.x)};for(const n of b){if(n.k=="assign")n.t.forEach(tg);if(n.k=="aug")tg(n.x);if(n.k=="for")tg(n.tg);if(n.k=="def"||n.k=="class")s.add(n.n);else if(n.k=="import"||n.k=="from")n.m.forEach(m=>s.add(m[1]));else{if(n.b)assigned(n.b,s);if(n.e&&Array.isArray(n.e)&&n.k!="expr")assigned(n.e,s);if(n.c&&n.k=="if")n.c.forEach(c=>assigned(c[1],s));if(n.h)n.h.forEach(h=>{if(h.as)s.add(h.as);assigned(h.b,s)});if(n.f&&Array.isArray(n.f))assigned(n.f,s)}}return s}
class Run{
 constructor(o){this.out="";this.mods=o.mods;this.inp=(o.input||"").split("\n");if(this.inp.at(-1)==="")this.inp.pop();this.echo=o.echo;this.steps=0;this.max=o.max||400000;this.depth=0;this.t0=Date.now();this.trace=o.trace?[]:null;this.line=0;this.glob=new Env(null);this.stack=[]}
 write(s){if(this.out.length>60000)err("RuntimeError","too much was printed, so the program was stopped");this.out+=s}
 tick(l){if(l)this.line=l;if(++this.steps>this.max||(this.steps%2000==0&&Date.now()-this.t0>3000))throw Object.assign(new PyErr("Stopped","this ran for too long, so it was stopped. Is there a loop that never ends?"),{hard:true})}
 snap(l){if(this.trace&&this.trace.length<600){const f=[["Main program",this.glob],...this.stack.map(e=>[e.fn+"()",e])].map(([n,e])=>[n,[...e.v].filter(([,v])=>!(v instanceof Fn||v instanceof Mod||v instanceof Cls||v instanceof Nat)).map(([k,v])=>[k,repr(v)])]);this.trace.push({line:l,out:this.out,f})}}
 look(n,e){for(let x=e;x;x=x.up){if(x.v.has(n))return x.v.get(n);if(x.cls)continue;if(x.loc?.has(n)&&!x.g.has(n)&&!x.nl.has(n))err("UnboundLocalError",`cannot access local variable '${n}' where it is not associated with a value`)}if(Object.hasOwn(BI,n))return BI[n];if(EXC[n])return EXC[n];
  const near=[...this.names(e)].find(k=>k!=n&&(k.toLowerCase()==n.toLowerCase()||dist(k,n)==1&&n.length>2));err("NameError",`name '${n}' is not defined${near?`. Did you mean: '${near}'?`:""}`)}
 names(e){const s=new Set();for(let x=e;x;x=x.up)for(const k of x.v.keys())s.add(k);Object.keys(BI).forEach(k=>s.add(k));["True","False","None"].forEach(k=>s.add(k));return s}
 store(n,v,e){if(e.g.has(n))this.glob.v.set(n,v);else if(e.nl.has(n)){for(let x=e.up;x;x=x.up)if(x.v.has(n)){x.v.set(n,v);return}}else e.v.set(n,v)}
 put(t,v,e){if(t.k=="name")this.store(t.n,v,e);else if(t.k=="tuple"||t.k=="list"){const a=arr(v),st=t.e.findIndex(x=>x.k=="star");if(st>=0){const r=t.e.length-st-1;if(a.length<t.e.length-1)err("ValueError",`not enough values to unpack (expected at least ${t.e.length-1}, got ${a.length})`);t.e.forEach((x,i)=>i==st?this.put(x.x,new List(a.slice(st,a.length-r)),e):this.put(x,a[i<st?i:a.length-(t.e.length-i)],e))}else{if(a.length<t.e.length)err("ValueError",`not enough values to unpack (expected ${t.e.length}, got ${a.length})`);if(a.length>t.e.length)err("ValueError",`too many values to unpack (expected ${t.e.length})`);t.e.forEach((x,i)=>this.put(x,a[i],e))}}
  else if(t.k=="attr"){const o=this.ev(t.x,e);if(o instanceof Obj||o instanceof Cls)o.d.set(t.n,v);else err("AttributeError",`'${typ(o)}' object has no attribute '${t.n}'`)}
  else{const o=this.ev(t.x,e),i=this.ev(t.i,e);if(o instanceof List){if(Array.isArray(i)){const n=o.a.length,a=i[0]===null?0:Number(i[0]),b=i[1]===null?n:Number(i[1]);const s=a<0?Math.max(0,a+n):Math.min(a,n),f=b<0?b+n:Math.min(b,n);o.a.splice(s,Math.max(0,f-s),...arr(v))}else{if(isInt(i)){const k=Number(big(i));if(k>=o.a.length||k<-o.a.length)err("IndexError","list assignment index out of range")}o.a[idxOf(i,o.a.length,"list")]=v}}else if(o instanceof Dict)o.set(i,v);else if(o instanceof Obj&&o.c.find("__setitem__"))this.call(o.c.find("__setitem__"),[o,i,v]);else err("TypeError",`'${typ(o)}' object does not support item assignment`)}}
 call(f,a,kw={}){
  if(f instanceof Bound)return this.call(f.f,[f.s,...a],kw);if(f instanceof Nat){this.tick();return f.f(a,kw)}
  if(f instanceof Cls){const o=new Obj(f);if(f.isA(EXC.BaseException))o.args=a;const i=f.find("__init__");if(i)this.call(i,[o,...a],kw);else if(!f.isA(EXC.BaseException)&&(a.length||Object.keys(kw).length))err("TypeError",`${f.n}() takes no arguments`);return o}
  if(f instanceof Obj&&f.c.find("__call__"))return this.call(f.c.find("__call__"),[f,...a],kw);
  if(!(f instanceof Fn))err("TypeError",`'${typ(f)}' object is not callable`);
  if(this.depth>220)err("RecursionError","maximum recursion depth exceeded");
  const e=new Env(f.env,f.n);const P=f.a,left={...kw},pos=P.filter(p=>!p.star),miss=[];
  pos.forEach((p,i)=>{if(i<a.length){if(p.n in left)err("TypeError",`${f.n}() got multiple values for argument '${p.n}'`);e.v.set(p.n,a[i])}else if(Object.hasOwn(left,p.n)){e.v.set(p.n,left[p.n]);delete left[p.n]}else if(p.d)e.v.set(p.n,p.dv);else miss.push(p.n)});
  if(miss.length)err("TypeError",`${f.n}() missing ${miss.length} required positional argument${miss.length>1?"s":""}: ${miss.map(m=>`'${m}'`).join(miss.length>2?", ":" and ")}`);
  const st=P.find(p=>p.star=="*"),ks=P.find(p=>p.star=="**");if(st)e.v.set(st.n,new Tup(a.slice(pos.length)));else if(a.length>pos.length)err("TypeError",`${f.n}() takes ${pos.length} positional argument${pos.length==1?"":"s"} but ${a.length} ${a.length==1?"was":"were"} given`);
  if(ks)e.v.set(ks.n,new Dict(Object.entries(left)));else if(Object.keys(left).length)err("TypeError",`${f.n}() got an unexpected keyword argument '${Object.keys(left)[0]}'`);
  this.tick();this.depth++;this.stack.push(e);const back=this.line;try{if(f.ex)return this.ev(f.b,e);e.loc=f.loc;const r=this.block(f.b,e);this.line=back;return r instanceof Ret?r.v:null}finally{this.depth--;this.stack.pop()}}
 ev(n,e){switch(n.k){
  case"num":case"str":case"const":return n.v;case"name":return this.look(n.n,e);
  case"fstr":return n.parts.map(p=>typeof p=="string"?p:(()=>{const v=this.ev(p.e,e),s=p.spec?p.spec.map(q=>typeof q=="string"?q:str(this.ev(q.e,e))).join(""):"";return s?fmt(v,s):p.r?repr(v):str(v)})()).join("");
  case"list":return new List(this.items(n.e,e));case"tuple":return new Tup(this.items(n.e,e));case"set":return new PSet(this.items(n.e,e));case"dict":return new Dict(n.e.map(([k,v])=>[this.ev(k,e),this.ev(v,e)]));
  case"or":{const x=this.ev(n.x,e);return truth(x)?x:this.ev(n.y,e)}case"and":{const x=this.ev(n.x,e);return truth(x)?this.ev(n.y,e):x}case"not":return !truth(this.ev(n.x,e));
  case"cmp":{let a=this.ev(n.x,e);for(const [o,y] of n.ops){const b=this.ev(y,e);if(!compare(o,a,b))return false;a=b}return true}
  case"bin":return bin(n.o,this.ev(n.x,e),this.ev(n.y,e));case"un":{const x=this.ev(n.x,e);if(!isNum(x))err("TypeError",`bad operand type for unary ${n.o}: '${typ(x)}'`);return n.o=="-"?(isInt(x)?-big(x):-x):n.o=="~"?~big(x):isInt(x)?big(x):x}
  case"tern":return truth(this.ev(n.c,e))?this.ev(n.x,e):this.ev(n.y,e);
  case"call":{if(n.f.k=="name"&&n.f.n=="super"&&!n.a.length){const m=this.stack.at(-1),s=m?.v.values().next().value;const c=e.up?.owner||e.owner;return new Super(s,c?.base)}
   const f=n.f.k=="attr"?this.attr(this.ev(n.f.x,e),n.f.n):this.ev(n.f,e),a=this.items(n.a,e),kw={};for(const [k,v] of n.kw)if(k===null)for(const [q,w] of this.ev(v,e).m.values())kw[q]=w;else kw[k]=this.ev(v,e);this.line=n.line;return this.call(f,a,kw)}
  case"attr":return this.attr(this.ev(n.x,e),n.n);case"idx":return getI(this.ev(n.x,e),this.ev(n.i,e));case"slice":return [n.a,n.b,n.c].map(x=>x?this.ev(x,e):null);
  case"lambda":{const f=new Fn("<lambda>",n.a.map(p=>({...p,dv:p.d?this.ev(p.d,e):undefined})),n.body,e,true);return f}
  case"comp":{const c=new Env(e),o=[],go=i=>{if(i==n.g.length){this.tick();o.push(n.kind=="dict"?[this.ev(n.e,c),this.ev(n.v,c)]:this.ev(n.e,c));return}const g=n.g[i];for(const x of iter(this.ev(g.it,i?c:e))){this.tick();this.put(g.tg,x,c);if(g.ifs.every(q=>truth(this.ev(q,c))))go(i+1)}};go(0);return n.kind=="list"?new List(o):n.kind=="set"?new PSet(o):n.kind=="dict"?new Dict(o):new Iter(o[Symbol.iterator]())}
  case"star":err("SyntaxError","can't use starred expression here")}}
 attr(x,n){if(x instanceof Super){const f=x.c?.find(n);if(f!==undefined)return f instanceof Fn?new Bound(x.s,f):f;if(n=="__init__")return nat("__init__",a=>{if(x.s instanceof Obj&&x.s.c.isA(EXC.BaseException))x.s.args=a;return null});err("AttributeError",`'super' object has no attribute '${n}'`)}return getA(x,n)}
 items(l,e){const o=[];for(const x of l)if(x.k=="star")o.push(...arr(this.ev(x.x,e)));else o.push(this.ev(x,e));return o}
 block(b,e){for(const s of b){const r=this.st(s,e);if(r)return r}}
 st(s,e){this.tick(s.line);if(s.k!="def"&&s.k!="class")this.snap(s.line);switch(s.k){
  case"expr":this.ev(s.x,e);return;case"assign":{const v=this.ev(s.v,e);for(const t of s.t)this.put(t,v,e);return}
  case"aug":{const t=s.x;if(t.k=="name"){const o=this.look(t.n,e),y=this.ev(s.y,e);if(o instanceof List&&s.o=="+")o.a.push(...arr(y));else this.put(t,bin(s.o,o,y),e)}else{const o=this.ev(t.x,e);if(t.k=="attr")o.d?o.d.set(t.n,bin(s.o,this.attr(o,t.n),this.ev(s.y,e))):this.put(t,null,e);else{const i=this.ev(t.i,e),v=bin(s.o,getI(o,i),this.ev(s.y,e));this.put({k:"idx",x:{k:"const",v:o},i:{k:"const",v:i}},v,e)}}return}
  case"if":for(const [c,b,l] of s.c){if(l){this.tick(l);this.snap(l)}if(truth(this.ev(c,e)))return this.block(b,e)}if(s.e)return this.block(s.e,e);return;
  case"while":for(let first=true;;first=false){this.tick(s.line);if(!first)this.snap(s.line);if(!truth(this.ev(s.c,e)))break;const r=this.block(s.b,e);if(r===BRK)return;if(r&&r!==CON)return r}if(s.e)return this.block(s.e,e);return;
  case"for":{const it=iter(this.ev(s.it,e));let first=true;for(const x of it){this.tick(s.line);if(!first)this.snap(s.line);first=false;this.put(s.tg,x,e);const r=this.block(s.b,e);if(r===BRK)return;if(r&&r!==CON)return r}if(s.e)return this.block(s.e,e);return}
  case"break":return BRK;case"continue":return CON;case"pass":return;case"return":return new Ret(s.x?this.ev(s.x,e):null);
  case"def":{const f=new Fn(s.n,s.a.map(p=>({...p,dv:p.d?this.ev(p.d,e):undefined})),s.b,e);const d=assigned(s.b);s.b.forEach(function g(x){if(x.k=="global"||x.k=="nonlocal")x.n.forEach(n=>d.delete(n))});f.loc=d;this.store(s.n,f,e);return}
  case"class":{const base=s.base?this.ev(s.base,e):null,c=new Env(e);c.cls=true;const k=new Cls(s.n,base instanceof Cls?base:null,c.v);c.owner=k;this.block(s.b,c);this.store(s.n,k,e);return}
  case"global":s.n.forEach(n=>e.g.add(n));return;case"nonlocal":s.n.forEach(n=>e.nl.add(n));return;
  case"import":for(const [n,as] of s.m)this.store(as,this.mod(n),e);return;case"from":{const m=this.mod(s.f);for(const [n,as] of s.m){if(!(n in m.d))err("ImportError",`cannot import name '${n}' from '${s.f}'`);this.store(as,m.d[n],e)}return}
  case"del":for(const t of s.x.k=="tuple"?s.x.e:[s.x]){if(t.k=="name"){if(!e.v.delete(t.n))this.look(t.n,e)}else if(t.k=="idx"){const o=this.ev(t.x,e),i=this.ev(t.i,e);if(o instanceof Dict){if(!o.del(i))kErr(i)}else o.a.splice(idxOf(i,o.a.length,"list"),1)}}return;
  case"assert":if(!truth(this.ev(s.x,e)))err("AssertionError",s.m?str(this.ev(s.m,e)):"");return;
  case"raise":{if(!s.x){if(this.now)throw this.now;err("RuntimeError","No active exception to re-raise")}let x=this.ev(s.x,e);if(x instanceof Cls)x=this.call(x,[]);if(!(x instanceof Obj&&x.c.isA(EXC.BaseException)))err("TypeError","exceptions must derive from BaseException");const E=new PyErr(x.c.n,str(x),s.line);E.obj=x;throw E}
  case"try":{let r;try{try{r=this.block(s.b,e);if(!r&&s.e)r=this.block(s.e,e)}catch(x){if(x instanceof RangeError)x=new PyErr("RecursionError","maximum recursion depth exceeded");if(!(x instanceof PyErr)||x.hard)throw x;const c=x.obj?x.obj.c:EXC[x.type]||EXC.Exception;const h=s.h.find(h=>{if(!h.x)return true;const t=this.ev(h.x,e);return (t instanceof Tup?t.a:[t]).some(k=>c.isA(k))});if(!h)throw x;if(h.as){let o=x.obj;if(!o){o=new Obj(c);o.args=[x.arg!==undefined?x.arg:x.message]}this.store(h.as,o,e)}const was=this.now;this.now=x;r=this.block(h.b,e);this.now=was}}finally{if(s.f){const f=this.block(s.f,e);if(f)r=f}}return r}}}
 mod(n){const x=this.mods&&this.mods[n];if(x)return new Mod(n,Object.fromEntries(Object.entries(x).map(([k,f])=>[k,nat(k,a=>{const v=f(...a.map(y=>typeof y=="bigint"?Number(y):y));return v===undefined?null:v})])));if(!MODS[n])err("ModuleNotFoundError",`No module named '${n}' in this small Python. It has math, random, json and heapq`);return new Mod(n,MODS[n]())}
}
class Super{constructor(s,c){this.s=s;this.c=c}}
function dist(a,b){if(Math.abs(a.length-b.length)>1)return 9;const d=[...Array(a.length+1).keys()];for(let j=1;j<=b.length;j++){let p=d[0];d[0]=j;for(let i=1;i<=a.length;i++){const t=d[i];d[i]=Math.min(d[i]+1,d[i-1]+1,p+(a[i-1]!=b[j-1]));p=t}}return d[a.length]}
const HINT={NameError:"Python doesn't know this name. Check the spelling, and that the line that makes it runs first. Text needs quotes.",SyntaxError:"Python couldn't read this line. Look for a missing colon, bracket or quote, here or on the line above.",IndentationError:"Check the spaces at the start of the line. Lines in the same block need the same number, usually 4.",TypeError:"Two kinds of value don't fit together here. str() turns a value into text, and int() turns text into a number.",ValueError:"The kind of value is right, but this one can't be used.",IndexError:"That position doesn't exist. The first item is at 0, so the last is at length minus 1.",KeyError:"The dictionary has no such key. Check with 'in', or use .get().",ZeroDivisionError:"Something was divided by zero. Check the number first.",AttributeError:"This kind of value doesn't have that. Check the spelling after the dot.",RecursionError:"A function keeps calling itself. Does it have a case where it stops?",Stopped:"Check that something in the loop changes its condition."};
function run(src,o={}){const r=new Run(o),was=cur;cur=r;seed=null;let e=null;try{const tree=parse(src);r.block(tree,r.glob)}catch(x){if(x instanceof RangeError)x=new PyErr("RecursionError","maximum recursion depth exceeded");if(x.end)return {out:r.out,err:null,trace:r.trace,get:()=>undefined};if(!(x instanceof PyErr))x=new PyErr("Error","this small Python can't run that. "+x.message);e={type:x.type,msg:x.message,line:x.line||r.line,hint:x.obj&&!EXC[x.type]?"":HINT[x.type]||""}}finally{cur=was}
 return {out:r.out,err:e,trace:r.trace,get:n=>{const v=r.glob.v.get(n);return v===undefined?undefined:repr(v)}}}

/* ---------- the editor ---------- */
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const errText=e=>e.type=="Stopped"?`Stopped at line ${e.line}: ${e.msg}`:`Line ${e.line}\n${e.type}${e.msg?": "+e.msg:""}`;
let uid=0;
function mount(el,o={}){const id="py"+(++uid);
 el.classList.add("pyed");el.innerHTML=`<label for="${id}">${esc(o.label||"Your code")}</label><textarea id="${id}" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" rows="${o.rows||8}"></textarea>${o.input!=null?`<label for="${id}i">Input: what you'd type when the program asks, one answer per line</label><textarea id="${id}i" class="pyin" rows="2"></textarea>`:""}<div class="row"><button type="button" ${o.quiet?"":'class="primary" '}data-a="run">Run</button>${o.run?"":'<button type="button" data-a="step">Run step by step</button>'}<button type="button" data-a="reset">Put the example back</button></div><div class="pytr" hidden></div><pre class="pyout" aria-live="polite"></pre><div class="pyhint" aria-live="polite"></div>`;
 const ta=el.querySelector("textarea"),inp=el.querySelector(".pyin"),out=el.querySelector(".pyout"),hint=el.querySelector(".pyhint"),tr=el.querySelector(".pytr");let first=o.code||"",firstIn=o.input||"";
 const show=(t,cls)=>{out.textContent=t;out.className="pyout"+(cls?" "+cls:"")};
 const clear=()=>{show("Press Run to see what happens.");hint.innerHTML="";tr.hidden=true;tr.innerHTML=""};
 const go=()=>{tr.hidden=true;const r=(o.run||run)(ta.value,{input:inp?inp.value:""});show((r.out||(r.err?"":"(It ran, but printed nothing. Use print(...) to see a value.)"))+(r.err?(r.out&&!r.out.endsWith("\n")?"\n":"")+errText(r.err):""),r.err?"bad":"");hint.innerHTML=r.err&&r.err.hint?`<b>Hint:</b> ${esc(r.err.hint)}`:"";o.onRun&&o.onRun(r,ta.value,hint);return r};
 const step=()=>{const src=ta.value,r=run(src,{input:inp?inp.value:"",trace:true}),L=src.split("\n"),S=r.trace||[];if(!S.length){go();return}let i=0;hint.innerHTML="";tr.hidden=false;
  tr.innerHTML=`<div class="pyln" tabindex="0" role="group" aria-label="The program, with the next line marked"></div><p class="pymsg" aria-live="polite"></p><div class="pyvars"></div><div class="row"><button type="button" data-s="-1">Back</button><button type="button" class="primary" data-s="1">Next line</button><button type="button" data-s="x">Close</button></div>`;
  const paint=()=>{const end=i>=S.length,s=S[Math.min(i,S.length-1)],ln=end?(r.err?r.err.line:0):s.line;tr.querySelector(".pyln").innerHTML=L.map((l,k)=>`<div class="${k+1==ln?"now":""}"><i>${k+1}</i>${esc(l)||" "}</div>`).join("");
   const last=end?(i==S.length?S.at(-1):s):s;tr.querySelector(".pymsg").innerHTML=end?(r.err?`<b class="no">It stopped here.</b>`:`<b class="ok">Finished.</b>`):`Step ${i+1} of ${S.length}${S.length>=600?" (first 600)":""}. Line ${s.line} is about to run.`;
   tr.querySelector(".pyvars").innerHTML=last.f.map(([n,v])=>`<div><b>${esc(n)}</b>${v.length?v.map(([a,b])=>`<span><code>${esc(a)}</code> = ${esc(b)}</span>`).join(""):'<span class="muted">No variables yet</span>'}</div>`).join("");
   show(end?r.out+(r.err?errText(r.err):"")||"(Nothing printed)":s.out||"(Nothing printed yet)",end&&r.err?"bad":"");tr.querySelector('[data-s="-1"]').disabled=!i;tr.querySelector('[data-s="1"]').disabled=end;const now=tr.querySelector(".now"),bx=tr.querySelector(".pyln");if(now)bx.scrollTop=now.offsetTop-bx.offsetTop-60};
  tr.onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.s=="x"){clear();ta.focus();return}i=Math.max(0,Math.min(S.length,i+ +b.dataset.s));paint()};paint()};
 el.addEventListener("click",e=>{const a=e.target.closest("[data-a]")?.dataset.a;if(a=="run")go();if(a=="step")step();if(a=="reset"){ta.value=first;if(inp)inp.value=firstIn;clear();o.onEdit&&o.onEdit(first)}});
 ta.addEventListener("input",()=>o.onEdit&&o.onEdit(ta.value));
 /* Enter keeps the indent, and adds one after a colon. Tab is left alone so the keyboard can still leave the box. */
 ta.addEventListener("keydown",e=>{if(e.key=="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();go();return}if(e.key!="Enter"||e.shiftKey||e.isComposing)return;const s=ta.selectionStart,l=ta.value.slice(ta.value.lastIndexOf("\n",s-1)+1,s),pad=/^ */.exec(l)[0]+(/:\s*(#.*)?$/.test(l)?"    ":"");if(pad){e.preventDefault();ta.setRangeText("\n"+pad,s,ta.selectionEnd,"end");ta.dispatchEvent(new Event("input"))}});
 const api={set(c,i){first=c;ta.value=c;if(inp&&i!=null){firstIn=i;inp.value=i}clear()},load(c){ta.value=c},get:()=>ta.value,run:go,first(c){first=c}};api.set(first,firstIn);return api}
window.PY={run,tokens,parse,mount,KW};
}

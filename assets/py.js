/* A small Python that runs inside the page, for lessons. It covers the parts of Python that beginners use,
   works offline and never sends code anywhere. PY.run(source) runs it, PY.tokens and PY.parse show how it
   reads code, and PY.mount(element, options) draws an editor with Run and Step buttons. */
{
class PyErr extends Error{constructor(type,msg,line){super(msg);this.type=type;this.line=line}}
const err=(t,m,l)=>{throw new PyErr(t,m,l)};
/* limits of this page, not of Python: these always stop the program too */
const stop=m=>{throw Object.assign(new PyErr("Stopped",m),{hard:true})};
/* for real Python that this small one leaves out. It always stops the program, so a wrong answer never slips through */
const uns=(what,l)=>{throw Object.assign(new PyErr("Unsupported",`this small Python doesn't have ${what}. It works in the Python you install on a computer`,l),{hard:true})};
const KW=new Set("False None True and as assert break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" "));
const OPS=["**=","//=",">>=","<<=","...","**","//","==","!=","<=",">=","+=","-=","*=","/=","%=","->","<<",">>","|=","&=","^=",":=","+","-","*","/","%","<",">","=","(",")","[","]","{","}",",",":",".",";","|","&","^","~","@"];

/* ---------- reading the text: tokens ---------- */
function tokens(src){
 src=src.replace(/\r\n?/g,"\n");const T=[],ind=[0];let i=0,line=1,depth=0,start=true;const n=src.length;const open=[];
 const push=(k,v,x)=>T.push({k,v,line,...x});
 while(i<n){
  if(start&&!depth){let c=0;while(src[i]==" "||src[i]=="\t"){c+=src[i]=="\t"?4:1;i++}
   if(src[i]=="\n"){i++;line++;continue}if(src[i]=="#"){while(i<n&&src[i]!="\n")i++;continue}if(i>=n)break;
   if(c>ind.at(-1)){ind.push(c);push("INDENT","")}
   else{while(c<ind.at(-1)){ind.pop();push("DEDENT","")}if(c!=ind.at(-1))err("IndentationError","unindent does not match any outer indentation level",line)}
   start=false}
  const c=src[i];
  if(c==" "||c=="\t"||c=="\f"){i++;continue}
  if(c=="#"){while(i<n&&src[i]!="\n")i++;continue}
  if(c=="\\"&&src[i+1]=="\n"){i+=2;line++;continue}
  if(c=="\n"){if(!depth){push("NL","");start=true}i++;line++;continue}
  let m=/^(?:0[xX][\da-fA-F_]*|0[bB][\d_]*|0[oO][\d_]*|(?:\d[\d_]*(?:\.[\d_]*)?|\.\d[\d_]*)(?:[eE][+-]?\d[\d_]*)?)/.exec(src.slice(i,i+400));
  if(m&&/[\d.]/.test(c)&&m[0]!="."){const s=m[0].replace(/_/g,""),B={x:["hexadecimal","\\da-f"],b:["binary","01"],o:["octal","0-7"]}[/^0[xbo]/i.test(s)?s[1].toLowerCase():""];
   /* an underscore may only stand between two digits, or right after 0x, 0b and 0o */
   if(B){const w=B[0]!="hexadecimal"&&new RegExp(`^0.(?:_?[${B[1]}])*_?([${B[0]=="octal"?"89":"2-9"}])`).exec(m[0]);if(w)err("SyntaxError",`invalid digit '${w[1]}' in ${B[0]} literal`,line);if(!new RegExp(`^0.(?:_?[${B[1]}])+$`,"i").test(m[0])||/[A-Za-z_]/.test(src[i+m[0].length]||""))err("SyntaxError",`invalid ${B[0]} literal`,line)}
   else if(/__|_$|_[.eE]|[.eE+-]_/.test(m[0]))err("SyntaxError","invalid decimal literal",line);
   if(/^[jJ](?!\w)/.test(src.slice(i+m[0].length,i+m[0].length+2)))uns("complex numbers",line);if(/^0\d*[1-9]\d*$/.test(s))err("SyntaxError","leading zeros in decimal integer literals are not permitted; use an 0o prefix for octal integers",line);if(/[A-Za-z_]/.test(src[i+m[0].length]||""))err("SyntaxError","invalid decimal literal",line);push("NUM",/^0[xXbBoO]/.test(s)||!/[.eE]/.test(s)?BigInt(s.replace(/^0+(?=\d)/,"")):parseFloat(s),{s:m[0]});i+=m[0].length;continue}
  m=/^([rRbBfFuU]{0,2})("""|'''|"|')/.exec(src.slice(i,i+5));
  if(m){if(/b/i.test(m[1]))uns("bytes",line);const raw=/r/i.test(m[1]),f=/f/i.test(m[1]),q=m[2];let j=i+m[0].length,s="";const l0=line;
   for(;;){if(j>=n||(q.length==1&&src[j]=="\n"))err("SyntaxError",q.length==3?`unterminated triple-quoted string literal (detected at line ${src.split("\n").length})`:`unterminated string literal (detected at line ${l0})`,l0);
    if(src.startsWith(q,j)){j+=q.length;break}
    if(f&&src[j]=="{"){if(src[j+1]=="{"){s+="{{";j+=2;continue}/* an f-string part: copy it whole, quotes and all */let d=0,w=null,k=j;for(;k<n;k++){const x=src[k];if(w){if(x=="\\")k++;else if(src.startsWith(w,k)){k+=w.length-1;w=null}continue}if(x=='"'||x=="'"){if(d==1&&src.startsWith(q,k)&&!src.slice(k+q.length).split("\n")[0].includes("}"))break;w=src.startsWith(x.repeat(3),k)?x.repeat(3):x;k+=w.length-1}else if(x=="{")d++;else if(x=="}"&&!--d)break;else if(x=="\n"&&q.length==1)break}
     if(src[k]!="}")err("SyntaxError","f-string: expecting '}'",line);const part=src.slice(j,k+1);line+=part.split("\n").length-1;s+=part;j=k+1;continue}
    if(raw&&src[j]=="\\"&&src[j+1]!=null){if(src[j+1]=="\n")line++;s+=src.slice(j,j+2);j+=2;continue}
    if(src[j]=="\\"&&!raw){const e=src[j+1];j+=2;if(e=="\n"){line++;continue}
     if(e=="x"){s+=String.fromCharCode(parseInt(src.slice(j,j+2),16));j+=2}else if(e=="u"){s+=String.fromCharCode(parseInt(src.slice(j,j+4),16));j+=4}else if(e=="U"){s+=String.fromCodePoint(parseInt(src.slice(j,j+8),16)||0);j+=8}else if(e=="N"&&src[j]=="{")uns("characters by name, \\N{...}",line);else if(/[0-7]/.test(e)){const o=/^[0-7]{1,3}/.exec(src.slice(j-1,j+2))[0];s+=String.fromCharCode(parseInt(o,8));j+=o.length-1}
     else s+=({n:"\n",t:"\t",r:"\r","\\":"\\","'":"'",'"':'"',a:"\x07",b:"\b",f:"\f",v:"\v"})[e]??"\\"+e;continue}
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
 const T=typeof src=="string"?tokens(src):src;if(line0)T.forEach(t=>t.line=line0);let p=0,inCls=null,fns=0,loops=0;
 const t=()=>T[p],is=(v,k)=>t().v===v&&(k?t().k==k:t().k=="OP"||t().k=="KW"),eat=v=>is(v)?(p++,true):false;
 const bad=m=>err("SyntaxError",m||"invalid syntax",t().line);
 const need=(v,m)=>{if(!eat(v))bad(m||`expected '${v}'`)};
 const name=()=>{if(t().k!="NAME")bad();return T[p++].v};
 const secret=n=>inCls&&/^__/.test(n)&&!/__$/.test(n)?"_"+inCls.replace(/^_+/,"")+n:n;
 const N=(k,o,l)=>({k,line:l??t().line,...o});
 /* expressions */
 function wtest(){/* a test that may name its result: n := 5 */if(t().k=="NAME"&&T[p+1].v===":="){const l=t().line,n=name();p++;return N("walrus",{n,x:test()},l)}return test()}
 function test(){const l=t().line;if(is("yield"))uns("yield, which makes generators",l);if(is("await"))uns("await",l);if(eat("lambda")){const a=params(":");need(":");return N("lambda",{a,body:test()},l)}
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
  if(eat("(")){const a=[],kw=[];while(!is(")")){if(eat("*"))a.push(N("star",{x:test()}));else if(eat("**"))kw.push([null,test()]);else if(t().k=="NAME"&&T[p+1].v==="="&&T[p+1].k=="OP"){const n=name();p++;kw.push([n,test()])}else{if(kw.some(k=>k[0]!==null))bad("positional argument follows keyword argument");if(kw.length)bad("positional argument follows keyword argument unpacking");let e=wtest();if(is("for"))e=comp("gen",e);a.push(e)}if(!eat(","))break}need(")","invalid syntax. Perhaps you forgot a comma?");x=N("call",{f:x,a,kw},l)}
  else if(eat("[")){const i=sub();need("]");x=N("idx",{x,i},l)}
  else if(eat("."))x=N("attr",{x,n:secret(name())},l);else return x}}
 function sub(){const l=t().line,one=()=>{let a=null,b=null,c=null;if(!is(":"))a=test();if(!is(":"))return a;p++;if(!is(":")&&!is("]")&&!is(","))b=test();if(eat(":")&&!is("]")&&!is(","))c=test();return N("slice",{a,b,c},l)};const f=one();if(!is(","))return f;const e=[f];while(eat(","))if(!is("]"))e.push(one());return N("tuple",{e},l)}
 function wnot(){return t().k=="NAME"&&T[p+1].v===":="?wtest():or()}
 function comp(kind,e,v){const g=[],l=t().line;while(eat("for")){const tg=targets();need("in");const it=or(),ifs=[];while(eat("if"))ifs.push(wnot());g.push({tg,it,ifs})}return N("comp",{kind,e,v,g},l)}
 function atom(){const a=t(),l=a.line;
  if(a.k=="NUM"){p++;return N("num",{v:a.v},l)}
  if(a.k=="STR"||a.k=="FSTR"){const parts=[];while(t().k=="STR"||t().k=="FSTR"){const s=T[p++];if(s.k=="STR")parts.push(s.v);else parts.push(...fstr(s.v,l))}return parts.every(x=>typeof x=="string")?N("str",{v:parts.join("")},l):N("fstr",{parts},l)}
  if(a.k=="NAME"){p++;return N("name",{n:a.v},l)}
  if(eat("..."))return N("const",{v:ELL},l);if(eat("True"))return N("const",{v:true},l);if(eat("False"))return N("const",{v:false},l);if(eat("None"))return N("const",{v:null},l);
  if(eat("(")){if(eat(")"))return N("tuple",{e:[]},l);const e=eat("*")?N("star",{x:or()}):wtest();if(is("for")){const c=comp("gen",e);need(")");return c}if(is(",")){const x=[e];while(eat(","))if(!is(")"))x.push(eat("*")?N("star",{x:or()}):wtest());need(")","invalid syntax. Perhaps you forgot a comma?");return N("tuple",{e:x},l)}need(")","invalid syntax. Perhaps you forgot a comma?");if(e.k=="star")bad("cannot use starred expression here");return {...e,par:1}}
  if(eat("[")){const x=[];while(!is("]")){const e=eat("*")?N("star",{x:or()}):wtest();if(is("for")){const c=comp("list",e);need("]");return c}x.push(e);if(!eat(","))break}need("]","invalid syntax. Perhaps you forgot a comma?");return N("list",{e:x},l)}
  if(eat("{")){if(eat("}"))return N("dict",{e:[]},l);const pair=()=>{if(eat("**"))return [null,or()];const a=test();need(":","':' expected after dictionary key");return [a,test()]};const kk=is("**")?null:eat("*")?N("star",{x:or()}):test(),k=kk;
   if(k===null||is(":")){let v;if(k){p++;v=test();if(is("for")){const c=comp("dict",k,v);need("}");return c}}const e=[k?[k,v]:pair()];while(eat(","))if(!is("}"))e.push(pair());need("}","invalid syntax. Perhaps you forgot a comma?");return N("dict",{e},l)}
   if(is("for")){const c=comp("set",k);need("}");return c}const e=[k];while(eat(","))if(!is("}"))e.push(eat("*")?N("star",{x:or()}):test());need("}");return N("set",{e},l)}
  if(a.k=="NL"||a.k=="END")bad("invalid syntax. The line ends too soon");if(a.k=="INDENT")err("IndentationError","unexpected indent",l);bad()}
 function fstr(s,l){const out=[];let b="",i=0;while(i<s.length){const c=s[i];if((c=="{"||c=="}")&&s[i+1]==c){b+=c;i+=2;continue}
   if(c=="}")err("SyntaxError","f-string: single '}' is not allowed",l);
   if(c=="{"){let d=0,j=i+1,q=null,col=-1;for(;j<s.length;j++){const x=s[j];if(q){if(x==q)q=null;continue}if(x=="'"||x=='"')q=x;else if("([{".includes(x))d++;else if(x=="}"&&!d)break;else if(")]}".includes(x))d--;else if(x==":"&&!d&&col<0)col=j}
    if(j>=s.length)err("SyntaxError","f-string: expecting '}'",l);let e=s.slice(i+1,col<0?j:col),r=false,eq="";const cv=/!([a-z]+)\s*$/.exec(e);if(cv){if(!/^[rsa]$/.test(cv[1]))err("SyntaxError",`f-string: invalid conversion character '${cv[1]}': expected 's', 'r', or 'a'`,l);r=cv[1];e=e.slice(0,cv.index)}if(/[^=!<>]=\s*$/.test(e)){eq=e;e=e.replace(/=\s*$/,"");if(!r&&col<0)r="r"}
    if(!e.trim())err("SyntaxError","f-string: empty expression not allowed",l);if(b||eq){out.push(b+eq);b=""}out.push({e:parse(e.trim(),true,l),r,spec:col<0?null:fstr(s.slice(col+1,j),l)});i=j+1;continue}
   b+=c;i++}if(b)out.push(b);return out}
 function list(end){const l=t().line,e=[eat("*")?N("star",{x:or()}):test()];if(!is(","))return e[0];while(eat(",")){if(t().k=="NL"||is("=")||(end&&is(end)))break;e.push(eat("*")?N("star",{x:or()}):test())}return N("tuple",{e},l)}
 function targets(){const l=t().line,e=[post()];if(!is(","))return e[0];while(eat(",")){if(is("in"))break;e.push(post())}return N("tuple",{e},l)}
 function params(end){const a=[],seen=new Set();let ko=false,dflt=false;while(!is(end)){let star="";if(eat("/")){if(!a.length||ko)bad();a.forEach(x=>x.po=true);if(!eat(","))break;continue}if(eat("**"))star="**";else if(eat("*")){if(ko)bad();ko=true;if(eat(",")){if(is(end))bad("named arguments must follow bare *");continue}star="*"}const n=secret(name());if(seen.has(n))bad(`duplicate argument '${n}' in function definition`);seen.add(n);if(end!=":"&&eat(":"))test();const d=eat("=")?test():null;if(!star&&!ko){if(d)dflt=true;else if(dflt)bad("parameter without a default follows parameter with a default")}a.push({n,d,star,ko:ko&&!star});if(star=="**"){eat(",");if(!is(end))bad("arguments cannot follow var-keyword argument");break}if(!eat(","))break}return a}
 const okT=x=>{if(x.k=="tuple"||x.k=="list")x.e.forEach(okT);else if(x.k=="star")okT(x.x);else if(!["name","idx","attr"].includes(x.k))err("SyntaxError",x.k=="call"?"cannot assign to function call here. Maybe you meant '==' instead of '='?":["num","str","const"].includes(x.k)?"cannot assign to literal here. Maybe you meant '==' instead of '='?":"cannot assign to expression here. Maybe you meant '==' instead of '='?",x.line)};
 /* statements */
 function block(what){if(is("="))bad("invalid syntax. Maybe you meant '==' or ':=' instead of '='?");need(":","expected ':'");if(t().k!="NL")return simple();p++;if(t().k!="INDENT")err("IndentationError",`expected an indented block after ${what}`,t().line);p++;const b=[];while(t().k!="DEDENT"&&t().k!="END")b.push(...stmt());if(t().k=="DEDENT")p++;return b}
 function simple(){const o=[one()];while(eat(";"))if(t().k!="NL")o.push(one());if(t().k!="NL"&&t().k!="END")bad(is("=")?"invalid syntax. Maybe you meant '==' instead of '='?":"invalid syntax");if(t().k=="NL")p++;return o}
 function one(){const l=t().line;
  if(eat("pass"))return N("pass",{},l);if(eat("break"))return loops?N("break",{},l):err("SyntaxError","'break' outside loop",l);if(eat("continue"))return loops?N("continue",{},l):err("SyntaxError","'continue' not properly in loop",l);
  if(is("return")&&!fns)err("SyntaxError","'return' outside function",l);
  if(t().k=="NAME"&&["match","async","type"].includes(t().v)&&(["NAME","NUM","STR","FSTR"].includes(T[p+1].k)||T[p+1].k=="KW"&&!["in","is","and","or","not","if"].includes(T[p+1].v)))uns(`'${t().v}'`,l);
  if(eat("return"))return N("return",{x:t().k=="NL"?null:list()},l);
  if(eat("raise")){const x=t().k=="NL"?null:test();const from=eat("from")?test():null;return N("raise",{x,from},l)}
  if(is("global")||is("nonlocal")){const k=T[p++].v,n=[name()];while(eat(","))n.push(name());return N(k,{n},l)}
  if(eat("assert")){const x=test();return N("assert",{x,m:eat(",")?test():null},l)}
  if(eat("del")){const x=targets();return N("del",{x},l)}
  if(eat("import")){const m=[];do{let n=name(),dot=false;while(eat(".")){dot=true;n+="."+name()}m.push([n,eat("as")?name():n])}while(eat(","));return N("import",{m},l)}
  if(eat("from")){let f=is(".")?uns("imports that start with a dot",l):name();while(eat("."))f+="."+name();need("import");const m=[];if(is("*"))uns("import *. Name what you need, such as: from math import sqrt",l);const br=eat("(");do{if(br&&is(")"))break;const n=name();m.push([n,eat("as")?name():n])}while(eat(","));if(br)need(")");return N("from",{f,m},l)}
  if(t().k=="NAME"&&t().v=="print"&&["STR","FSTR","NUM","NAME"].includes(T[p+1].k))err("SyntaxError","Missing parentheses in call to 'print'. Did you mean print(...)?",l);
  const x=list();if(is(":=")&&!x.par)bad();
  if(t().k=="OP"&&/^(\+|-|\*|\/|\/\/|%|\*\*|\||&|\^|<<|>>)=$/.test(t().v)){if(x.k=="tuple"||x.k=="list")bad(`'${x.k}' is an illegal expression for augmented assignment`);okT(x);const o=T[p++].v.slice(0,-1);return N("aug",{x,o,y:list()},l)}
  if(is(":")&&["name","attr","idx"].includes(x.k)){p++;test();if(eat("="))return N("assign",{t:[x],v:list()},l);return N("pass",{},l)}
  if(is("=")){const ts=[x];let v;while(eat("=")){v=list();ts.push(v)}ts.pop();ts.forEach(okT);return N("assign",{t:ts,v},l)}
  return N("expr",{x},l)}
 function stmt(){const l=t().line;if(t().k=="INDENT")err("IndentationError","unexpected indent",l);
  if(t().k=="NL"){p++;return []}
  if(eat("if")){const c=[[wtest(),block(`'if' statement on line ${l}`)]];let e=null;while(is("elif")){const m=t().line;p++;const q=wtest();c.push([q,block(`'elif' statement on line ${m}`),m])}if(is("else")){const m=t().line;p++;e=block(`'else' statement on line ${m}`)}return [N("if",{c,e},l)]}
  if(is("else")||is("elif")||is("except")||is("finally"))bad();
  if(eat("while")){const c=wtest();loops++;const b=block(`'while' statement on line ${l}`);loops--;let e=null;if(eat("else"))e=block("'else'");return [N("while",{c,b,e},l)]}
  if(eat("for")){const tg=targets();okT(tg);need("in");const it=list(":");loops++;const b=block(`'for' statement on line ${l}`);loops--;let e=null;if(eat("else"))e=block("'else'");return [N("for",{tg,it,b,e},l)]}
  if(eat("def")){const n=secret(name());need("(","expected '('");const a=params(")");need(")");if(eat("->"))test();const was=loops;loops=0;fns++;const b=block(`function definition on line ${l}`);fns--;loops=was;return [N("def",{n,a,b},l)]}
  if(eat("class")){const n=name();let base=null;if(eat("(")){if(!is(")")){if(t().k=="NAME"&&T[p+1].v==="=")uns("metaclass",l);base=test();if(is(","))uns("classes with more than one parent",l)}need(")")}const was=[inCls,loops,fns];inCls=n;loops=0;fns=0;const b=block(`class definition on line ${l}`);[inCls,loops,fns]=was;return [N("class",{n,base,b},l)]}
  if(eat("try")){const b=block(`'try' statement on line ${l}`),h=[];let e=null,f=null;while(is("except")){const m=t().line;p++;let x=null,as=null;if(is("*"))uns("except*",m);if(h.some(q=>!q.x))err("SyntaxError","default 'except:' must be last",m);if(!is(":")){x=test();if(eat("as"))as=name()}h.push({x,as,b:block(`'except' statement on line ${m}`)})}if(eat("else"))e=block("'else'");if(eat("finally"))f=block("'finally'");if(!h.length&&!f)bad("expected 'except' or 'finally' block");return [N("try",{b,h,e,f},l)]}
  if(is("with")||is("@"))uns(is("@")?"decorators, the lines that start with @":"'with'",l);
  return simple()}
 if(exprOnly){const x=list();if(t().k!="NL"&&t().k!="END")bad();return x}
 const out=[];while(t().k!="END")out.push(...stmt());return out}

/* ---------- values: int is BigInt, float is number, str is string, None is null ---------- */
class List{constructor(a){this.a=a}}
/* A list that counts how often an item is looked at. A copy or a slice isn't counted, but looks at its items are. */
const watched=(a,w)=>{const l=new List(new Proxy(a,{get:(t,k)=>{if(typeof k=="string"&&k>="0"&&k<=":")w.n++;return t[k]}}));l.raw=a;l.w=w;return l};
class Tup{constructor(a){this.a=a}}
class Dict{constructor(e){this.m=new Map();if(e)for(const [k,v] of e)this.set(k,v)}set(k,v){const h=hash(k),o=this.m.get(h);if(o)o[1]=v;else this.m.set(h,[k,v])}get(k){return this.m.get(hash(k))}has(k){return this.m.has(hash(k))}del(k){return this.m.delete(hash(k))}keys(){return [...this.m.values()].map(e=>e[0])}get size(){return this.m.size}}
/* what .keys(), .values() and .items() give: a live window on the dictionary */
class View{constructor(d,k){this.d=d;this.k=k}of(e){return this.k=="keys"?e[0]:this.k=="values"?e[1]:new Tup([e[0],e[1]])}all(){return [...this.d.m.values()].map(e=>this.of(e))}}
class PSet{constructor(a){this.m=new Map();for(const x of a||[])this.add(x)}add(x){const h=hash(x);if(!this.m.has(h))this.m.set(h,x)}has(x){return this.m.has(hash(x))}vals(){return [...this.m.values()]}}
class Range{constructor(a,b,s){this.a=a;this.b=b;this.s=s}get len(){const n=this.s>0n?(this.b-this.a+this.s-1n)/this.s:(this.a-this.b-this.s-1n)/-this.s;return n>0n?n:0n}}
class Fn{constructor(n,a,b,env,ex){Object.assign(this,{n,a,b,env,ex})}}class Cls{constructor(n,base,d){this.n=n;this.base=base;this.d=d}find(k){for(let c=this;c;c=c.base)if(c.d.has(k))return c.d.get(k)}isA(o){for(let c=this;c;c=c.base)if(c==o)return true;return false}}
class Obj{constructor(c){this.c=c;this.d=new Map()}}class Bound{constructor(s,f){this.s=s;this.f=f}}class Nat{constructor(n,f){this.n=n;this.f=f}}class Mod{constructor(n,d){this.n=n;this.d=d}}class Iter{constructor(it,n){this.it=it;this.n=n}[Symbol.iterator](){return this}next(){return this.it.next()}}
const EXC={};const mkE=(n,b)=>EXC[n]=new Cls(n,b?EXC[b]:null,new Map());
mkE("BaseException");mkE("Exception","BaseException");mkE("SystemExit","BaseException");mkE("KeyboardInterrupt","BaseException");[["ArithmeticError"],["ZeroDivisionError","ArithmeticError"],["OverflowError","ArithmeticError"],["FloatingPointError","ArithmeticError"],["LookupError"],["IndexError","LookupError"],["KeyError","LookupError"],["NameError"],["UnboundLocalError","NameError"],["TypeError"],["ValueError"],["UnicodeError","ValueError"],["AttributeError"],["RuntimeError"],["RecursionError","RuntimeError"],["AssertionError"],["ImportError"],["ModuleNotFoundError","ImportError"],["EOFError"],["MemoryError"],["StopIteration"],["OSError"],["PermissionError","OSError"],["FileNotFoundError","OSError"],["FileExistsError","OSError"],["ConnectionError","OSError"],["TimeoutError","OSError"],["SyntaxError"],["IndentationError","SyntaxError"],["NotImplementedError","RuntimeError"],["Warning"],["UserWarning","Warning"],["DeprecationWarning","Warning"]].forEach(([n,b])=>mkE(n,b||"Exception"));
EXC.IOError=EXC.OSError;const JSONErr=new Cls("JSONDecodeError",EXC.ValueError,new Map());
const OBJECT=new Cls("object",null,new Map()),NI=new Obj(new Cls("NotImplementedType",null,new Map())),ELL=new Obj(new Cls("ellipsis",null,new Map()));
const isInt=x=>typeof x=="bigint"||typeof x=="boolean",isNum=x=>isInt(x)||typeof x=="number",big=x=>typeof x=="boolean"?BigInt(x):x;
const typ=x=>x===null?"NoneType":typeof x=="bigint"?"int":typeof x=="number"?"float":typeof x=="string"?"str":typeof x=="boolean"?"bool":x instanceof List?"list":x instanceof Tup?"tuple":x instanceof Dict?"dict":x instanceof View?"dict_"+x.k:x instanceof PSet?"set":x instanceof Range?"range":x instanceof Obj?x.c.n:x instanceof Cls||x instanceof Nat&&x.t?"type":x instanceof Fn?"function":x instanceof Bound?"method":x instanceof Mod?"module":x instanceof Iter?x.n||"generator":"builtin_function_or_method";
let ID=0;const idOf=x=>{if(!x.__id)Object.defineProperty(x,"__id",{value:++ID});return x.__id};
/* a text key that is the same for two values exactly when Python counts them as the same key */
function hash(x){if(isInt(x))return "n"+big(x);if(typeof x=="number")return Number.isInteger(x)?"n"+BigInt(x):"f"+x;if(typeof x=="string")return "s"+x;if(x===null)return "N";if(x instanceof Tup)return "t"+JSON.stringify(x.a.map(hash));if(x instanceof List||x instanceof Dict||x instanceof PSet||x instanceof View&&x.k!="values")err("TypeError",`unhashable type: '${typ(x)}'`);
 if(x instanceof Obj){const h=x.c.find("__hash__");if(h)return "h"+cur.call(h,[x]);if(x.c.find("__eq__"))err("TypeError",`unhashable type: '${typ(x)}'`)}return "o"+idOf(x)}

/* ---------- numbers as text, rounded the way Python rounds: from the exact value, ties to even ---------- */
const rat=x=>{if(typeof x=="bigint")return [x<0n?-x:x,1n];const v=new DataView(new ArrayBuffer(8));v.setFloat64(0,x);const hi=v.getUint32(0),e0=(hi>>>20)&2047,m=(BigInt(hi&0xfffff)<<32n|BigInt(v.getUint32(4)))|(e0?1n<<52n:0n),e=(e0||1)-1075;return e>=0?[m<<BigInt(e),1n]:[m,1n<<BigInt(-e)]};
const near=(n,d)=>{const q=n/d,r=n%d*2n;return r>d||r==d&&q&1n?q+1n:q};
const minus=x=>x<0||Object.is(x,-0);
const special=x=>typeof x=="number"&&!Number.isFinite(x)?Number.isNaN(x)?"nan":"inf":null;
const fixed=(x,p)=>{const s=special(x);if(s)return s;if(p>5000)err("ValueError","precision too big for this page");const [n,d]=rat(x),t=near(n*10n**BigInt(p),d).toString().padStart(p+1,"0");return p?t.slice(0,-p)+"."+t.slice(-p):t};
const digits=(x,p)=>{const [n,d]=rat(x);if(!n)return ["0".repeat(p+1),0];let e=typeof x=="bigint"?n.toString().length-1:+Math.abs(x).toExponential().split("e")[1];for(let i=0;i<3;i++){const k=p-e,q=near(k>=0?n*10n**BigInt(k):n,k>=0?d:d*10n**BigInt(-k)).toString();if(q.length==p+1)return [q,e];e+=q.length>p+1?1:-1}};
const eTxt=e=>"e"+(e<0?"-":"+")+String(Math.abs(e)).padStart(2,"0");
const expo=(x,p)=>{const s=special(x);if(s)return s;const [q,e]=digits(x,p);return q[0]+(p?"."+q.slice(1):"")+eTxt(e)};
const gen=(x,p,dot)=>{const s=special(x);if(s)return s;p=p||1;const [q0,e]=digits(x,p-1),q=q0.replace(/0+$/,"")||"0";if(e+1<=-4||e+1>(dot?p-1:p))return q[0]+(q.length>1?"."+q.slice(1):"")+eTxt(e);
 const r=e<0?"0."+"0".repeat(-e-1)+q:q.length>e+1?q.slice(0,e+1)+"."+q.slice(e+1):q.padEnd(e+1,"0");return dot&&!r.includes(".")?r+".0":r};
const fl=x=>{if(Number.isNaN(x))return "nan";if(!Number.isFinite(x))return x>0?"inf":"-inf";const a=Math.abs(x);if(a&&(a>=1e16||a<1e-4)){const [m,e]=x.toExponential().split("e");return m+eTxt(+e)}const s=String(x);return Object.is(x,-0)?"-0.0":/\./.test(s)?s:s+".0"};
const itxt=x=>{const s=x.toString();if(s.length>4301||s.length==4301&&x>0n)err("ValueError","Exceeds the limit (4300 digits) for integer string conversion; use sys.set_int_max_str_digits() to increase the limit");return s};
const toF=x=>{if(typeof x=="number")return x;const v=Number(x);if(!Number.isFinite(v))err("OverflowError","int too large to convert to float");return v};

const qt=x=>{const q=x.includes("'")&&!x.includes('"')?'"':"'";let o="";for(const c of x)o+=c=="\\"||c==q?"\\"+c:c=="\n"?"\\n":c=="\t"?"\\t":c=="\r"?"\\r":c==" "||!/[\p{C}\p{Z}]/u.test(c)?c:(n=>n<256?"\\x"+n.toString(16).padStart(2,"0"):n<65536?"\\u"+n.toString(16).padStart(4,"0"):"\\U"+n.toString(16).padStart(8,"0"))(c.codePointAt(0));return q+o+q};
const open_=[];/* the lists being printed now, so one that holds itself prints as [...] */
const inside=(x,again,f)=>{if(open_.includes(x))return again;open_.push(x);try{return f()}finally{open_.pop()}};
const strRet=(m,v)=>typeof v=="string"?v:err("TypeError",`${m} returned non-string (type ${typ(v)})`);
const isE=x=>x.c.isA(EXC.BaseException);
/* While print() works, dictionaries and sets are wrapped in two marks, so that a check can tell a real one from text with curly brackets. */
let marking=0;const M1="\uFDD0",M2="\uFDD1",unmark=t=>t.replace(/[\uFDD0\uFDD1]/g,"");
const marked=f=>{const m=marking;marking=1;try{return f()}finally{marking=m}},plain=f=>{const m=marking;marking=0;try{return f()}finally{marking=m}};
const wrapped=f=>{if(!marking)return f();return M1+plain(f)+M2};
function repr(x){if(typeof x=="string")return qt(x);if(x instanceof Obj){const f=x.c.find("__repr__");if(f)return strRet("__repr__",plain(()=>cur.call(f,[x])));if(isE(x)){const a=x.args||[];return x.c.n+"("+a.map(repr).join(", ")+")"}if(x===NI)return "NotImplemented";if(x===ELL)return "Ellipsis";return `<${x.c.n} object>`}return str(x)}
function str(x){if(typeof x=="string")return x;if(x===null)return "None";if(x===true)return "True";if(x===false)return "False";if(typeof x=="bigint")return itxt(x);if(typeof x=="number")return fl(x);
 if(x instanceof List)return inside(x,"[...]",()=>"["+x.a.map(repr).join(", ")+"]");if(x instanceof Tup)return inside(x,"(...)",()=>"("+x.a.map(repr).join(", ")+(x.a.length==1?",":"")+")");
 if(x instanceof Dict)return wrapped(()=>inside(x,"{...}",()=>"{"+[...x.m.values()].map(([k,v])=>repr(k)+": "+repr(v)).join(", ")+"}"));if(x instanceof View)return inside(x,"...",()=>`dict_${x.k}([${x.all().map(repr).join(", ")}])`);if(x instanceof PSet)return x.m.size?wrapped(()=>"{"+x.vals().map(repr).join(", ")+"}"):"set()";
 if(x instanceof Range)return `range(${x.a}, ${x.b}${x.s!=1n?", "+x.s:""})`;if(x instanceof Obj){const f=x.c.find("__str__");if(f)return strRet("__str__",plain(()=>cur.call(f,[x])));if(isE(x)&&!x.c.find("__repr__")){const a=x.args||[];return a.length==0?"":a.length==1?(x.c.isA(EXC.KeyError)?repr(a[0]):str(a[0])):str(new Tup(a))}return repr(x)}
 if(x instanceof Cls)return `<class '${x.user?"__main__.":""}${x.n}'>`;if(x instanceof Nat)return x.t?`<class '${x.n}'>`:x.of?`<built-in method ${x.n} of ${x.of} object>`:`<built-in function ${x.n}>`;if(x instanceof Fn)return `<function ${x.n}>`;if(x instanceof Mod)return `<module '${x.n}'>`;return `<${typ(x)} object>`}
const truth=x=>{if(x===null||x===false||x===0||x===0n||x==="")return false;if(x instanceof List||x instanceof Tup)return x.a.length>0;if(x instanceof Dict||x instanceof PSet)return x.m.size>0;if(x instanceof View)return x.d.size>0;if(x instanceof Range)return x.len>0n;
 if(x instanceof Obj){const f=x.c.find("__bool__");if(f){const r=cur.call(f,[x]);if(typeof r!="boolean")err("TypeError",`__bool__ should return bool, returned ${typ(r)}`);return r}if(x.c.find("__len__"))return len(x)>0}return true};

/* ---------- comparing ---------- */
const CMP={"<":["__lt__","__gt__"],">":["__gt__","__lt__"],"<=":["__le__","__ge__"],">=":["__ge__","__le__"],"==":["__eq__","__eq__"],"!=":["__ne__","__ne__"]};
const ask=(o,a,b)=>{for(const [x,m,y] of [[a,CMP[o][0],b],[b,CMP[o][1],a]])if(x instanceof Obj&&x.c.find(m)){const r=cur.call(x.c.find(m),[x,y]);if(r!==NI)return r}};
const seq2=(a,b)=>a instanceof List&&b instanceof List||a instanceof Tup&&b instanceof Tup;
const setLike=x=>x instanceof PSet||x instanceof View&&x.k!="values";const asSet=x=>x instanceof PSet?x:new PSet(x.all());
function eq(a,b){if(isNum(a)&&isNum(b))return big(a)==big(b);if(a===b)return true;if(a===null||b===null||typeof a=="string"&&typeof b=="string")return false;
 if(seq2(a,b))return a.a.length==b.a.length&&a.a.every((x,i)=>x===b.a[i]||eq(x,b.a[i]));
 if(a instanceof Dict&&b instanceof Dict)return a.size==b.size&&a.keys().every(k=>b.has(k)&&eq(a.get(k)[1],b.get(k)[1]));if(setLike(a)&&setLike(b)){a=asSet(a);b=asSet(b);return a.m.size==b.m.size&&sub(a,b)}
 if(a instanceof Range&&b instanceof Range)return a.len==b.len&&(!a.len||a.a==b.a&&(a.len==1n||a.s==b.s));
 if(a instanceof Obj||b instanceof Obj){const r=ask("==",a,b);if(r!==undefined)return truth(r)}return false}
const strLt=(a,b)=>{if(!/[\ud800-\udfff]/.test(a+b))return a<b;const x=[...a],y=[...b];for(let i=0;i<Math.min(x.length,y.length);i++)if(x[i]!=y[i])return x[i].codePointAt(0)<y[i].codePointAt(0);return x.length<y.length};
function ord(o,a,b){
 if(isNum(a)&&isNum(b)){a=big(a);b=big(b);return o=="<"?a<b:o==">"?a>b:o=="<="?a<=b:a>=b}
 if(typeof a=="string"&&typeof b=="string")return o=="<"?strLt(a,b):o==">"?strLt(b,a):o=="<="?!strLt(b,a):!strLt(a,b);
 if(seq2(a,b)){for(let i=0;i<Math.min(a.a.length,b.a.length);i++)if(a.a[i]!==b.a[i]&&!eq(a.a[i],b.a[i]))return ord(o,a.a[i],b.a[i]);return ord(o,BigInt(a.a.length),BigInt(b.a.length))}
 if(setLike(a)&&setLike(b)){a=asSet(a);b=asSet(b);return o=="<="?sub(a,b):o==">="?sub(b,a):o=="<"?sub(a,b)&&a.m.size<b.m.size:sub(b,a)&&b.m.size<a.m.size}
 const r=ask(o,a,b);if(r!==undefined)return r;
 err("TypeError",`'${o}' not supported between instances of '${typ(a)}' and '${typ(b)}'`)}
const lt=(a,b)=>truth(ord("<",a,b));
const sub=(a,b)=>a.vals().every(x=>b.has(x));
function compare(o,a,b){switch(o){case"==":{if(a instanceof Obj||b instanceof Obj){const r=ask("==",a,b);return r===undefined?a===b:r}return eq(a,b)}case"!=":{if(a instanceof Obj||b instanceof Obj){const r=ask("!=",a,b);if(r!==undefined)return r}return typeof a=="number"&&Number.isNaN(a)||!eq(a,b)}case"is":return a===b||a!==a&&b!==b;case"is not":return !(a===b||a!==a&&b!==b);case"in":return has(b,a);case"not in":return !has(b,a)}return ord(o,a,b)}
function has(c,x){if(typeof c=="string"){if(typeof x!="string")err("TypeError",`'in <string>' requires string as left operand, not ${typ(x)}`);return c.includes(x)}if(c instanceof Dict||c instanceof PSet)return c.has(x);if(c instanceof View&&c.k=="keys")return c.d.has(x);if(c instanceof Obj&&c.c.find("__contains__"))return truth(cur.call(c.c.find("__contains__"),[c,x]));
 if(c instanceof Range&&isInt(x)){x=big(x);return (c.s>0n?x>=c.a&&x<c.b:x<=c.a&&x>c.b)&&(x-c.a)%c.s==0n}for(const y of iter(c,"argument of type '"+typ(c)+"' is not iterable"))if(x===y||eq(x,y))return true;return false}

/* ---------- going through things one at a time ---------- */
function* rng(r){for(let i=r.a;r.s>0n?i<r.b:i>r.b;i+=r.s)yield i}
function* live(m,what,f){const n=m.size;for(const e of m.values()){yield f(e);if(m.size!=n)err("RuntimeError",`${what} changed size during iteration`)}}
const step=x=>{try{return {value:cur.call(x.c.find("__next__"),[x]),done:false}}catch(e){if(e instanceof PyErr&&e.type=="StopIteration")return {value:undefined,done:true};throw e}};
function iter(x,msg){if(typeof x=="string")return [...x][Symbol.iterator]();if(x instanceof List)return (function*(){for(let i=0;i<x.a.length;i++)yield x.a[i]})();if(x instanceof Tup)return x.a[Symbol.iterator]();if(x instanceof Dict)return live(x.m,"dictionary",e=>e[0]);if(x instanceof View)return live(x.d.m,"dictionary",e=>x.of(e));if(x instanceof PSet)return live(x.m,"Set",e=>e);if(x instanceof Range)return rng(x);if(x instanceof Iter)return x;
 if(x instanceof Obj){const f=x.c.find("__iter__");if(f){const r=cur.call(f,[x]);if(!(r instanceof Obj))return r instanceof Iter?r:err("TypeError",`iter() returned non-iterator of type '${typ(r)}'`);if(!r.c.find("__next__"))err("TypeError",`iter() returned non-iterator of type '${typ(r)}'`);return new Iter({next:()=>step(r)},r.c.n)}
  if(x.c.find("__getitem__"))return (function*(){for(let i=0n;;i++){let v;try{v=cur.call(x.c.find("__getitem__"),[x,i])}catch(e){if(e instanceof PyErr&&e.type=="IndexError")return;throw e}yield v}})()}
 err("TypeError",msg||`'${typ(x)}' object is not iterable`)}
const arr=x=>{const o=[];for(const y of iter(x)){o.push(y);if(o.length>1e6)stop("that list is too long for this page")}return o};

/* ---------- arithmetic ---------- */
const fdiv=(a,b)=>{const q=a/b;return a%b!=0n&&(a<0n)!=(b<0n)?q-1n:q},mod=(a,b)=>{const r=a%b;return r!=0n&&(r<0n)!=(b<0n)?r+b:r};
const small=n=>{if(n>=2n**63n)err("OverflowError","cannot fit 'int' into an index-sized integer");if(n>1000000n)stop("that is too long for this page");return Number(n)};
const bits=n=>n?(n<0n?-n:n).toString(2).length:0;
const tdiv=(a,b)=>{const x=Number(a),y=Number(b);if(Number.isSafeInteger(x)&&Number.isSafeInteger(y))return x/y;const neg=a<0n!=b<0n;if(a<0n)a=-a;if(b<0n)b=-b;const s=Math.max(0,66-bits(a)+bits(b));const n=a<<BigInt(s);let q=n/b;if(n%b)q|=1n;let r=Number(q);if(s>1000)r=r/2**1000/2**(s-1000);else r/=2**s;if(!Number.isFinite(r))err("OverflowError","integer division result too large for a float");return neg?-r:r};
const fdm=(x,y)=>{let m=x%y,d=(x-m)/y;if(m){if((y<0)!=(m<0)){m+=y;d-=1}}else m=y<0?-0:0;let f;if(d){f=Math.floor(d);if(d-f>.5)f+=1}else f=x/y<0||Object.is(x/y,-0)?-0:0;return [f,m]};
/* browsers can be one digit out on powers, so whole-number powers are worked out exactly and rounded once */
const raise_=(x,y)=>{if(y===2)return x*x;if(y===.5&&x>0)return Math.sqrt(x);const near1=x**y;if(!Number.isInteger(y)||Math.abs(y)>1100||!x||!Number.isFinite(near1)||Math.abs(near1)<1e-290)return near1;const [n,d]=rat(x),e=BigInt(Math.abs(y)),a=n**e,b=d**e,v=y<0?tdiv(b,a):tdiv(a,b);return x<0&&y%2?-v:v};
const powf=(x,y)=>{if(x===0&&y<0)err("ZeroDivisionError","0.0 cannot be raised to a negative power");if(x<0&&Number.isFinite(x)&&Number.isFinite(y)&&!Number.isInteger(y))uns("complex numbers, which this power needs");if(x===1||y===0)return 1;if(x===-1&&!Number.isFinite(y)&&!Number.isNaN(y))return 1;const r=raise_(x,y);if(!Number.isFinite(r)&&Number.isFinite(x)&&Number.isFinite(y))err("OverflowError","(34, 'Numerical result out of range')");return r};
const powmod=(a,b,m)=>{if(!m)err("ValueError","pow() 3rd argument cannot be 0");const M=m<0n?-m:m;a=mod(a,M);if(b<0n){let [r,s,x,y]=[a,M,1n,0n];while(s){const q=r/s;[r,s,x,y]=[s,r-q*s,y,x-q*y]}if(r!=1n&&M!=1n)err("ValueError","base is not invertible for the given modulus");a=mod(x,M);b=-b}let r=1n%M;while(b){if(b&1n)r=r*a%M;a=a*a%M;b>>=1n}return mod(r,m)};
const DUN={"+":"add","-":"sub","*":"mul","/":"truediv","//":"floordiv","%":"mod","**":"pow","&":"and","|":"or","^":"xor","<<":"lshift",">>":"rshift"};
const isT=x=>x===null||x instanceof Nat&&x.t||x instanceof Cls||x instanceof Tup&&x.union;
function bin(o,a,b,aug){
 if(isNum(a)&&isNum(b)){if(isInt(a)&&isInt(b)&&o!="/"){if("&|^".includes(o)&&typeof a=="boolean"&&typeof b=="boolean")return o=="&"?a&&b:o=="|"?a||b:a!=b;a=big(a);b=big(b);switch(o){case"+":return a+b;case"-":return a-b;case"*":if(bits(a)+bits(b)>4e6)stop("that number is too large for this page");return a*b;case"//":if(!b)err("ZeroDivisionError","integer division or modulo by zero");return fdiv(a,b);case"%":if(!b)err("ZeroDivisionError","integer modulo by zero");return mod(a,b);case"**":if(b<0n)return powf(toF(a),toF(b));if(a==0n||a==1n||a==-1n)return b?a==-1n&&b%2n==0n?1n:a:1n;if(b>2000000n||BigInt(bits(a))*b>4000000n)stop("that power is too large for this page");return a**b;case"&":return a&b;case"|":return a|b;case"^":return a^b;case"<<":if(b<0n)err("ValueError","negative shift count");return a<<BigInt(small(b));case">>":if(b<0n)err("ValueError","negative shift count");return a>>b}}
  if(o=="/"&&isInt(a)&&isInt(b)){if(!big(b))err("ZeroDivisionError","division by zero");return tdiv(big(a),big(b))}
  if(o in{"+":1,"-":1,"*":1,"/":1,"//":1,"%":1,"**":1}){const x=toF(big(a)),y=toF(big(b));switch(o){case"+":return x+y;case"-":return x-y;case"*":return x*y;case"/":if(!y)err("ZeroDivisionError","float division by zero");return x/y;case"//":if(!y)err("ZeroDivisionError","float floor division by zero");return fdm(x,y)[0];case"%":if(!y)err("ZeroDivisionError","float modulo");return fdm(x,y)[1];case"**":return powf(x,y)}}}
 if(a instanceof Obj||b instanceof Obj){for(const [x,m,y] of [...(aug?[[a,"__i"+DUN[o]+"__",b]]:[]),[a,"__"+DUN[o]+"__",b],[b,"__r"+DUN[o]+"__",a]])if(x instanceof Obj&&x.c.find(m)){const r=cur.call(x.c.find(m),[x,y]);if(r!==NI)return r}}
 if(o=="+"){if(typeof a=="string"&&typeof b=="string"){if(a.length+b.length>4e6)stop("that text is too long for this page");return a+b}if(seq2(a,b)){const w=a.w||b.w,r=(a.raw||a.a).concat(b.raw||b.a);return w?watched(r,w):new a.constructor(r)}
  if(typeof a=="string"||a instanceof List||a instanceof Tup)err("TypeError",`can only concatenate ${typ(a)} (not "${typ(b)}") to ${typ(a)}`)}
 const sq=x=>typeof x=="string"||x instanceof List||x instanceof Tup;
 if(o=="*"){if(sq(b)&&!sq(a))[a,b]=[b,a];if(sq(a)){if(!isInt(b))err("TypeError",`can't multiply sequence by non-int of type '${typ(b)}'`);const n=Math.max(0,small(big(b)));if(typeof a=="string"){if(a.length*n>2e6)stop("that text is too long for this page");return a.repeat(n)}if(a.a.length*n>1e6)stop("that list is too long for this page");const r=[];for(let i=0;i<n;i++)for(const y of a.a)r.push(y);return new a.constructor(r)}}
 if(o=="%"&&typeof a=="string")return pct(a,b);
 if(setLike(a)&&setLike(b)&&"|&-^".includes(o)){a=asSet(a);b=asSet(b);const A=a.vals(),B=b.vals();return new PSet(o=="|"?A.concat(B):o=="&"?A.filter(x=>b.has(x)):o=="-"?A.filter(x=>!b.has(x)):A.filter(x=>!b.has(x)).concat(B.filter(x=>!a.has(x))))}
 if(o=="|"&&a instanceof Dict&&b instanceof Dict)return new Dict([...a.m.values(),...b.m.values()]);
 if(o=="|"&&isT(a)&&isT(b)){const t=new Tup([a,b].flatMap(x=>x===null?[TYPES.none]:x instanceof Tup?x.a:[x]));t.union=true;return t}
 err("TypeError",`unsupported operand type(s) for ${o=="**"?"** or pow()":o}${aug&&o!="**"?"=":""}: '${typ(a)}' and '${typ(b)}'`)}
const rint=x=>{if(!Number.isFinite(x))err(Number.isNaN(x)?"ValueError":"OverflowError",`cannot convert float ${Number.isNaN(x)?"NaN":"infinity"} to integer`);const [n,d]=rat(x),q=near(n,d);return x<0?-q:q};
const round=(x,d)=>{if(isInt(x)){x=big(x);if(d==null||d>=0n)return x;if(-d>5000n)return 0n;const k=10n**-d,q=near(x<0n?-x:x,k)*k;return x<0n?-q:q}if(d==null)return rint(x);if(!Number.isFinite(x)||d>330n)return x;if(d<-330n)return minus(x)?-0:0;const D=Number(d);let r;if(D>=0)r=+fixed(x,D);else{const [n,q]=rat(x),k=10n**BigInt(-D);r=Number(near(n,q*k)*k)}return minus(x)?-r:r};

/* ---------- formatting ---------- */
const group=(s,c,k)=>s.replace(new RegExp(`\\B(?=(?:[\\da-fA-F]{${k}})+$)`,"g"),c);
const padTo=(s,w,al,fill)=>{const g=Math.max(0,w-[...s].length);if(!g)return s;const l=al=="<"?0:al=="^"?g>>1:g;return fill.repeat(l)+s+fill.repeat(g-l)};
const numTxt=(x,ty,pr)=>{const u=/[EFGX]/.test(ty);const t=ty.toLowerCase();const s=t=="f"?fixed(x,pr??6):t=="e"?expo(x,pr??6):gen(x,pr??6);return u?s.toUpperCase():s};
function fmt(v,sp){if(v instanceof Obj&&v.c.find("__format__"))return strRet("__format__",cur.call(v.c.find("__format__"),[v,sp||""]));if(!sp)return str(v);const isS=typeof v=="string";if(!isS&&!isNum(v))err("TypeError",`unsupported format string passed to ${typ(v)}.__format__`);
 const m=/^(?:([^])?([<>=^]))?([+\- ])?(z)?(#)?(0)?(\d+)?([,_])?(?:\.(\d+))?([^])?$/u.exec(sp);if(!m)err("ValueError",`Invalid format specifier '${sp}' for object of type '${typ(v)}'`);
 let [,fill,al,sg,zz,alt,z,w,com,pr,ty]=m;w=+(w||0);pr=pr==null?null:+pr;if(zz){if(isInt(v)||isS||!/^[eEfFgGn%]?$/.test(ty||""))err("ValueError",`Invalid format specifier '${sp}' for object of type '${typ(v)}'`);uns("the z format option")}if(w>1e5)err("ValueError","that is too wide for this page");
 const code=()=>err("ValueError",`Unknown format code '${ty}' for object of type '${typ(v)}'`);
 if(isS){if(ty&&ty!="s")code();if(sg)err("ValueError",sg==" "?"Space not allowed in string format specifier":"Sign not allowed in string format specifier");if(alt)err("ValueError","Alternate form (#) not allowed in string format specifier");if(com)err("ValueError",`Cannot specify '${com}' with 's'.`);if(al=="=")err("ValueError","'=' alignment not allowed in string format specifier");let s=v;if(pr!=null)s=[...s].slice(0,pr).join("");return padTo(s,w,al||"<",fill||(z?"0":" "))}
 let s,neg,pre="",suf="";
 if(isInt(v)&&(!ty||"bcdnoxX".includes(ty))){const x=big(v),a=x<0n?-x:x;if(pr!=null)err("ValueError","Precision not allowed in integer format specifier");if(com&&(ty=="c"||ty=="n"||com==","&&ty&&ty!="d"))err("ValueError",`Cannot specify '${com}' with '${ty}'.`);neg=x<0n;
  if(ty=="c"){if(sg)err("ValueError","Sign not allowed with integer format specifier 'c'");return padTo(chr(x),w,al||"<",fill||(z?"0":" "))}
  s=!ty||ty=="d"||ty=="n"?itxt(a):a.toString({b:2,o:8,x:16,X:16}[ty]);if(ty=="X")s=s.toUpperCase();if(alt&&ty&&"boxX".includes(ty))pre="0"+ty}
 else{if(ty&&!"eEfFgGn%".includes(ty))code();if(com&&ty=="n")err("ValueError",`Cannot specify '${com}' with 'n'.`);if(alt)uns("the # option for numbers with a decimal point");const x=toF(big(v));neg=minus(x);const a=Math.abs(x);
  if(ty=="%"){s=fixed(a*100,pr??6);suf="%"}else if(!ty)s=pr==null?fl(a):gen(a,pr,true);else s=numTxt(a,ty=="n"?"g":ty,pr)}
 if(z){fill=fill||"0";al=al||"="}al=al||">";fill=fill||" ";const sign=neg?"-":sg&&sg!="-"?sg:"";const k=ty&&"boxX".includes(ty)?4:3;
 const cut=/^([\da-fA-F]+)([^]*)$/.exec(k==4?s:s.replace(/e/i,m=>m=="e"?"\u0001":"\u0002"));let whole=cut?cut[1]:s,rest=cut?cut[2].replace("\u0001","e").replace("\u0002","E"):"";if(special(v))[whole,rest]=[s,""];
 if(com&&!special(v)){const plain=whole;whole=group(plain,com,k);if(al=="="&&fill=="0"){let p=plain;const extra=sign.length+pre.length+rest.length+suf.length;while(group(p,com,k).length+extra<w)p="0"+p;whole=group(p,com,k)}}
 s=whole+rest+suf;if(al=="=")return sign+pre+fill.repeat(Math.max(0,w-sign.length-pre.length-s.length))+s;return padTo(sign+pre+s,w,al,fill)}
/* the older style: "%d apples" % 3 */
function pct(f,v){const A=v instanceof Tup?v.a:[v];let i=0;const nxt=()=>i<A.length?A[i++]:err("TypeError","not enough arguments for format string");let named=false;
 const out=f.replace(/%(?:\(([^)]*)\))?([-+ #0]*)(\*|\d+)?(?:\.(\*|\d*))?[hlL]?([^]|$)/gu,(m,key,fg,w,p,c)=>{if(c=="%")return "%";if(!c)err("ValueError","incomplete format");
  if(w=="*"){w=Number(nxt());if(w<0){fg+="-";w=-w}}w=+(w||0);p=p==null?null:p=="*"?Number(nxt()):+p;let x;if(key!=null){named=true;if(!(v instanceof Dict))err("TypeError","format requires a mapping");x=getI(v,key)}else x=nxt();
  const L=fg.includes("-"),Z=fg.includes("0")&&!L;let s,neg=false,pre="";
  if("sra".includes(c)){s=c=="s"?str(x):repr(x);if(c=="a")s=ascii(s);if(p!=null)s=[...s].slice(0,p).join("");return padTo(s,w,L?"<":">"," ")}
  if(c=="c"){s=typeof x=="string"&&[...x].length==1?x:isInt(x)?chr(big(x)):err("TypeError","%c requires int or char");return padTo(s,w,L?"<":">"," ")}
  if("diuoxX".includes(c)){if(!isNum(x)||typeof x=="number"&&"oxX".includes(c))err("TypeError",`%${c} format: ${"oxX".includes(c)?"an integer":"a real number"} is required, not ${typ(x)}`);let n=isInt(x)?big(x):TYPES.int.f([x]);neg=n<0n;if(neg)n=-n;s=c=="o"?n.toString(8):c=="x"?n.toString(16):c=="X"?n.toString(16).toUpperCase():itxt(n);if(p!=null)s=s.padStart(p,"0");if(fg.includes("#")&&"oxX".includes(c))pre="0"+c}
  else if("eEfFgG".includes(c)){if(!isNum(x))err("TypeError",`must be real number, not ${typ(x)}`);if(fg.includes("#"))uns("the # option for numbers with a decimal point");x=toF(big(x));neg=minus(x);s=numTxt(Math.abs(x),c,p)}
  else err("ValueError",`unsupported format character '${c}' (0x${c.codePointAt(0).toString(16)}) at index ${f.indexOf(m)+m.length-1}`);
  const sg=(neg?"-":fg.includes("+")?"+":fg.includes(" ")?" ":"")+pre;return Z?sg+s.padStart(w-sg.length,"0"):padTo(sg+s,w,L?"<":">"," ")});
 if(i<A.length&&!named&&!(v instanceof Dict||v instanceof List||v instanceof Range))err("TypeError","not all arguments converted during string formatting");return out}
const ascii=s=>[...s].map(c=>{const n=c.codePointAt(0);return n<128?c:n<256?"\\x"+n.toString(16).padStart(2,"0"):n<65536?"\\u"+n.toString(16).padStart(4,"0"):"\\U"+n.toString(16).padStart(8,"0")}).join("");
const chr=n=>{if(!isInt(n))err("TypeError",`'${typ(n)}' object cannot be interpreted as an integer`);n=big(n);if(n<0n||n>0x10ffffn)err("ValueError","chr() arg not in range(0x110000)");return String.fromCodePoint(Number(n))};

/* ---------- ready-made functions. Each one lists the arguments it takes:
   "x/" by position only, "y?" may be left out, "*k?" by name only, "..." any number ---------- */
const nat=(n,f)=>new Nat(n,f);const SPECS={};
const spec=s=>SPECS[s]??=(()=>{const L=s.split(" ").filter(Boolean),any=L.includes("..."),P=L.filter(x=>x!="...").map(x=>({n:x.replace(/[*/?]/g,""),pos:x.includes("/"),kw:x[0]=="*",opt:x.includes("?")}));return {any,P,np:P.filter(p=>!p.kw).length,min:P.filter(p=>!p.kw&&!p.opt).length}})();
const bind=(n,s,a,kw={})=>{const {any,P,np,min}=spec(s),v=[];if(!any&&a.length>np)err("TypeError",np?`${n}() takes ${min==np?"exactly":"at most"} ${np==1?"one argument":np+" arguments"} (${a.length} given)`:`${n}() takes no arguments (${a.length} given)`);
 const used=new Set();P.forEach((p,i)=>{if(!p.kw&&i<a.length&&!any){if(!p.pos&&p.n in kw)err("TypeError",`argument for ${n}() given by name ('${p.n}') and position (${i+1})`);v.push(a[i])}else if(!p.pos&&p.n in kw){used.add(p.n);v.push(kw[p.n])}else if(p.opt||any)v.push(undefined);else err("TypeError",min==np?`${n}() takes exactly ${np==1?"one argument":np+" arguments"} (${a.length} given)`:`${n} expected at least ${min} argument${min==1?"":"s"}, got ${a.length}`)});
 for(const k in kw)if(!used.has(k))err("TypeError",P.every(p=>p.pos)&&!any?`${n}() takes no keyword arguments`:`${n}() got an unexpected keyword argument '${k}'`);return any?[a,...v]:v};
const fn=(n,s,f)=>nat(n,(a,kw)=>f(...bind(n,s,a,kw)));
const int=(x,m)=>isInt(x)?big(x):err("TypeError",m||`'${typ(x)}' object cannot be interpreted as an integer`);
const idxOf=(i,n,what)=>{if(!isInt(i))err("TypeError",what=="string"?`string indices must be integers, not '${typ(i)}'`:`${what} indices must be integers or slices, not ${typ(i)}`);let k=Number(big(i));if(k<0)k+=n;if(k<0||k>=n)err("IndexError",`${what} index out of range`);return k};
function sorted(a,key,rev){const d=a.map(x=>[key!=null?cur.call(key,[x]):x,x]);rev=rev!=null&&truth(rev);if(rev)d.reverse();d.sort((x,y)=>lt(x[0],y[0])?-1:lt(y[0],x[0])?1:0);if(rev)d.reverse();return d.map(x=>x[1])}
const pick=(n,s)=>fn(n,"... *key? *default?",(a,key,dflt)=>{if(!a.length)err("TypeError",`${n} expected at least 1 argument, got 0`);if(a.length>1&&dflt!==undefined)err("TypeError",`Cannot specify a default for ${n}() with multiple positional arguments`);const l=a.length>1?a:arr(a[0]);if(!l.length){if(dflt!==undefined)return dflt;err("ValueError",`${n}() iterable argument is empty`)}const K=x=>key!=null?cur.call(key,[x]):x;let b=l[0],bk=K(b);for(const x of l.slice(1)){const k=K(x);if(truth(ord(s>0?">":"<",k,bk))){b=x;bk=k}}return b});
const toInt=(x,b)=>{if(b!==undefined&&typeof x!="string")err("TypeError","int() can't convert non-string with explicit base");
 if(typeof x=="string"){let B=b===undefined?10:Number(int(b));if(B&&(B<2||B>36))err("ValueError","int() base must be >= 2 and <= 36, or 0");const bad=()=>err("ValueError",`invalid literal for int() with base ${B}: ${repr(x)}`);let s=x.trim().toLowerCase().replace(/[^\x00-\x7f]/gu,c=>{if(!/\p{Nd}/u.test(c))return c;const p=c.codePointAt(0);let q=p;while(/\p{Nd}/u.test(String.fromCodePoint(q-1)))q--;return (p-q)%10}),neg=false;if(/^[+-]/.test(s)){neg=s[0]=="-";s=s.slice(1)}const p={"0x":16,"0o":8,"0b":2}[s.slice(0,2)];if(p&&(B==p||!B)){s=s.slice(2).replace(/^_/,"");if(!B)B=p}else if(!B){if(/^0[\d_]*[1-9]/.test(s))bad();B=10}
  if(!/^[\da-z]+(_[\da-z]+)*$/.test(s))bad();s=s.replace(/_/g,"");if(B==10&&s.length>4300)err("ValueError",`Exceeds the limit (4300 digits) for integer string conversion: value has ${s.length} digits; use sys.set_int_max_str_digits() to increase the limit`);const D=[...s].map(c=>parseInt(c,36));if(D.some(d=>d>=B))bad();const v=B==10?BigInt(s):D.reduce((r,d)=>r*BigInt(B)+BigInt(d),0n);return neg?-v:v}
 if(isInt(x))return big(x);if(typeof x=="number"){if(!Number.isFinite(x))err(Number.isNaN(x)?"ValueError":"OverflowError",`cannot convert float ${Number.isNaN(x)?"NaN":"infinity"} to integer`);return BigInt(Math.trunc(x))}if(x instanceof Obj&&x.c.find("__int__"))return cur.call(x.c.find("__int__"),[x]);err("TypeError",`int() argument must be a string, a bytes-like object or a real number, not '${typ(x)}'`)};
const toFloat=x=>{if(typeof x=="string"){const s=x.trim();if(!/^[+-]?(\d+(_\d+)*\.?(\d+(_\d+)*)?|\.\d+(_\d+)*)(e[+-]?\d+(_\d+)*)?$/i.test(s)){if(/^[+-]?inf(inity)?$/i.test(s))return s[0]=="-"?-Infinity:Infinity;if(/^[+-]?nan$/i.test(s))return NaN;err("ValueError",`could not convert string to float: ${repr(x)}`)}return parseFloat(s.replace(/_/g,""))}if(isNum(x))return toF(big(x));if(x instanceof Obj&&x.c.find("__float__"))return cur.call(x.c.find("__float__"),[x]);err("TypeError",`float() argument must be a string or a real number, not '${typ(x)}'`)};
const len=x=>typeof x=="string"?[...x].length:x instanceof List||x instanceof Tup?x.a.length:x instanceof Dict||x instanceof PSet?x.m.size:x instanceof View?x.d.size:x instanceof Range?Number(x.len):x instanceof Obj&&x.c.find("__len__")?(r=>r<0n?err("ValueError","__len__() should return >= 0"):Number(r))(int(cur.call(x.c.find("__len__"),[x]))):err("TypeError",`object of type '${typ(x)}' has no len()`);
const T_=(n,s,f)=>{const x=fn(n,s,f);x.t=true;return x};
const fill=(d,o,kw,what)=>{if(o instanceof Dict)for(const [k,v] of [...o.m.values()])d.set(k,v);else if(o!==undefined){let i=0;for(const e of iter(o)){let p;try{p=arr(e)}catch(x){if(x.type=="TypeError")err("TypeError",`cannot convert dictionary update sequence element #${i} to a sequence`);throw x}if(p.length!=2)err("ValueError",`dictionary update sequence element #${i} has length ${p.length}; 2 is required`);d.set(p[0],p[1]);i++}}for(const k in kw)d.set(k,kw[k]);return d};
const TYPES={int:T_("int","x/? base?",(x,b)=>x===undefined?0n:toInt(x,b)),float:T_("float","x/?",x=>x===undefined?0:toFloat(x)),str:T_("str","object? encoding? errors?",(x,e)=>e!==undefined?uns("bytes"):x===undefined?"":str(x)),bool:T_("bool","x/?",x=>x===undefined?false:truth(x)),list:T_("list","x/?",x=>x instanceof List&&x.w?watched([...x.raw],x.w):new List(x===undefined?[]:arr(x))),tuple:T_("tuple","x/?",x=>x instanceof Tup?x:new Tup(x===undefined?[]:arr(x))),set:T_("set","x/?",x=>new PSet(x===undefined?[]:arr(x))),
 dict:nat("dict",(a,kw={})=>{if(a.length>1)err("TypeError",`dict expected at most 1 argument, got ${a.length}`);return fill(new Dict(),a[0],kw)}),range:T_("range","a/ b/? c/?",(...a)=>{const [x,y,s]=a.map(v=>v===undefined?v:int(v));if(s===0n)err("ValueError","range() arg 3 must not be zero");return y===undefined?new Range(0n,x,1n):new Range(x,y,s??1n)}),none:T_("NoneType","",()=>null)};TYPES.dict.t=true;
const isinst=(x,c)=>c instanceof Tup?c.a.some(y=>isinst(x,y)):c===OBJECT?true:c instanceof Cls?x instanceof Obj&&x.c.isA(c):c instanceof Nat&&c.t?typ(x)==c.n||(c.n=="int"&&typeof x=="boolean"):err("TypeError","isinstance() arg 2 must be a type, a tuple of types, or a union");
const typeOf=x=>x instanceof Obj?x.c:x===null?TYPES.none:TYPES[typ(x)]||(OTHER[typ(x)]??=new Cls(typ(x),null,new Map()));const OTHER={};
const radix=(n,p,b)=>fn(n,"x/",x=>{x=int(x);return (x<0n?"-":"")+p+(x<0n?-x:x).toString(b)});
/* adding floats the way Python 3.12 and later does, keeping track of what rounding loses */
const total=(it,s)=>{if(typeof s=="string")err("TypeError","sum() can't sum strings [use ''.join(seq) instead]");let c=0,f=false;const end=()=>f?c&&Number.isFinite(c)?s+c:s:s;for(const x of it){if(f){if(isNum(x)){const y=toF(big(x));if(typeof x=="number"){const t=s+y;c+=Math.abs(s)>=Math.abs(y)?s-t+y:y-t+s;s=t}else s+=y;continue}s=end();f=false;c=0}s=bin("+",s,x);f=typeof s=="number"}return end()};
const {none:_n,...NAMED}=TYPES,BI={...NAMED,
 print:fn("print","... *sep? *end? *file? *flush?",(a,sep,end,file)=>{a=a.map(x=>x instanceof List&&x.w?new List([...x.raw]):x);if(file!=null)uns("printing to a file");if(cur.vals&&cur.vals.length<5000)cur.vals.push([...plain(()=>a.map(x=>kind(x))),...(sep??" ")!=" "&&a.length>1||(end??"\n")!="\n"?["sep "+JSON.stringify([sep??" ",end??"\n"])]:[]]);for(const [k,v] of [["sep",sep],["end",end]])if(v!=null&&typeof v!="string")err("TypeError",`${k} must be None or a string, not ${typ(v)}`);cur.write(marked(()=>a.map(str)).join(sep??" ")+(end??"\n"));return null}),
 input:fn("input","q/?",x=>{const q=x===undefined?"":str(x);if(!cur.inp.length)err("EOFError","input() had nothing to read. Type an answer in the Input box, one per line");const v=cur.inp.shift();cur.write(cur.echo===false?q:q+v+"\n");return v}),
 len:fn("len","x/",x=>BigInt(len(x))),
 abs:fn("abs","x/",x=>isInt(x)?(big(x)<0n?-big(x):big(x)):typeof x=="number"?Math.abs(x):x instanceof Obj&&x.c.find("__abs__")?cur.call(x.c.find("__abs__"),[x]):err("TypeError",`bad operand type for abs(): '${typ(x)}'`)),
 round:fn("round","number ndigits?",(x,d)=>{if(x instanceof Obj&&x.c.find("__round__"))return cur.call(x.c.find("__round__"),d===undefined?[x]:[x,d]);if(!isNum(x))err("TypeError",`type ${typ(x)} doesn't define __round__ method`);return round(x,d==null?null:int(d))}),
 sum:fn("sum","x/ start?",(x,s)=>total(iter(x),s??0n)),min:pick("min",-1),max:pick("max",1),sorted:fn("sorted","x/ *key? *reverse?",(x,k,r)=>new List(sorted(arr(x),k,r))),
 reversed:fn("reversed","x/",x=>{if(x instanceof Obj&&x.c.find("__reversed__"))return cur.call(x.c.find("__reversed__"),[x]);if(x instanceof PSet||x instanceof Iter||x===null||isNum(x)||x instanceof Obj&&!(x.c.find("__len__")&&x.c.find("__getitem__")))err("TypeError",`'${typ(x)}' object is not reversible`);return new Iter(arr(x).reverse()[Symbol.iterator](),{list:"list_reverseiterator",range:"range_iterator",dict:"dict_reversekeyiterator"}[typ(x)]||"reversed")}),
 enumerate:fn("enumerate","iterable start?",(x,s)=>{const it=iter(x);let i=s===undefined?0n:int(s);return new Iter((function*(){for(const y of it)yield new Tup([i++,y])})(),"enumerate")}),
 zip:fn("zip","... *strict?",(a,strict)=>{const I=a.map(x=>iter(x));return new Iter((function*(){if(!I.length)return;for(;;){const o=[];for(let k=0;k<I.length;k++){const r=I[k].next();if(r.done){if(strict!=null&&truth(strict)){if(k)err("ValueError",`zip() argument ${k+1} is shorter than argument${k>1?"s 1-"+k:" 1"}`);for(let j=1;j<I.length;j++)if(!I[j].next().done)err("ValueError",`zip() argument ${j+1} is longer than argument${j>1?"s 1-"+j:" 1"}`)}return}o.push(r.value)}yield new Tup(o)}})(),"zip")}),
 map:fn("map","...",a=>{if(a.length<2)err("TypeError","map() must have at least two arguments.");const I=a.slice(1).map(x=>iter(x));return new Iter((function*(){for(;;){const o=[];for(const i of I){const r=i.next();if(r.done)return;o.push(r.value)}yield cur.call(a[0],o)}})(),"map")}),
 filter:fn("filter","f/ x/",(f,x)=>{const it=iter(x);return new Iter((function*(){for(const y of it)if(truth(f===null?y:cur.call(f,[y])))yield y})(),"filter")}),
 any:fn("any","x/",x=>{for(const y of iter(x))if(truth(y))return true;return false}),all:fn("all","x/",x=>{for(const y of iter(x))if(!truth(y))return false;return true}),
 type:nat("type",a=>a.length==1?typeOf(a[0]):uns("type() with three arguments")),isinstance:fn("isinstance","x/ t/",isinst),issubclass:fn("issubclass","x/ t/",(x,c)=>{const one=c=>c===OBJECT||x===c||x instanceof Cls&&c instanceof Cls&&x.isA(c)||x===TYPES.bool&&c===TYPES.int;if(!(x instanceof Cls||x instanceof Nat&&x.t))err("TypeError","issubclass() arg 1 must be a class");return c instanceof Tup?c.a.some(one):one(c)}),
 repr:fn("repr","x/",repr),ascii:fn("ascii","x/",x=>ascii(repr(x))),format:fn("format","x/ s/?",(x,s)=>fmt(x,s??"")),
 ord:fn("ord","x/",x=>typeof x!="string"?err("TypeError",`ord() expected string of length 1, but ${typ(x)} found`):[...x].length!=1?err("TypeError",`ord() expected a character, but string of length ${[...x].length} found`):BigInt(x.codePointAt(0))),chr:fn("chr","x/",chr),bin:radix("bin","0b",2),oct:radix("oct","0o",8),hex:radix("hex","0x",16),
 pow:fn("pow","base exp mod?",(a,b,m)=>{if(m==null)return bin("**",a,b);if(!isInt(a)||!isInt(b)||!isInt(m))err("TypeError","pow() 3rd argument not allowed unless all arguments are integers");return powmod(big(a),big(b),big(m))}),
 divmod:fn("divmod","a/ b/",(a,b)=>{if(isNum(a)&&isNum(b)&&!(isInt(a)&&isInt(b))){if(!Number(b))err("ZeroDivisionError","float divmod()");return new Tup(fdm(toF(big(a)),toF(big(b))))}return new Tup([bin("//",a,b),bin("%",a,b)])}),
 id:fn("id","x/",x=>typeof x=="object"&&x!==null?140000000000000n+BigInt(idOf(x))*48n:9000000n+[...hash(x)].reduce((h,c)=>(h*31n+BigInt(c.codePointAt(0)))%1000000007n,7n)*32n),
 next:fn("next","x/ d/?",(x,d)=>{if(x instanceof Obj&&x.c.find("__next__")){const r=step(x);if(!r.done)return r.value}else{if(!(x instanceof Iter))err("TypeError",`'${typ(x)}' object is not an iterator`);const r=x.next();if(!r.done)return r.value}if(d!==undefined)return d;err("StopIteration","")}),
 iter:fn("iter","x/ s/?",(x,s)=>{if(s!==undefined)uns("iter() with two arguments");if(x instanceof Obj&&x.c.find("__iter__"))return cur.call(x.c.find("__iter__"),[x]);const i=iter(x);return i instanceof Iter?i:new Iter(i,typeof x=="string"?"str_iterator":typ(x)+"_iterator")}),
 callable:fn("callable","x/",x=>x instanceof Fn||x instanceof Nat||x instanceof Cls||x instanceof Bound||x instanceof Obj&&!!x.c.find("__call__")),
 hasattr:fn("hasattr","x/ n/",(x,n)=>{try{getA(x,n);return true}catch(e){if(e.type=="AttributeError")return false;throw e}}),getattr:fn("getattr","x/ n/ d/?",(x,n,d)=>{try{return getA(x,n)}catch(e){if(e.type=="AttributeError"&&d!==undefined)return d;throw e}}),setattr:fn("setattr","x/ n/ v/",(x,n,v)=>{if(!(x instanceof Obj||x instanceof Cls))err("AttributeError",`'${typ(x)}' object has no attribute '${n}'`);x.d.set(n,v);return null}),
 hash:fn("hash","x/",x=>{const h=hash(x);return isInt(x)&&big(x)<2n**60n&&big(x)>=0n?big(x):uns("hash() for this kind of value")}),
 object:OBJECT,NotImplemented:NI,Ellipsis:ELL,__name__:"__main__",
 open:nat("open",()=>err("PermissionError","this page can't open files. It works in the Python you install on a computer"))};
/* real Python names that this small one leaves out, so it can say so in place of "not defined" */
const NOTHERE=new Set("bytes bytearray memoryview complex frozenset compile eval exec globals locals vars dir help breakpoint classmethod staticmethod property delattr slice exit quit aiter anext ExceptionGroup BaseExceptionGroup UnicodeDecodeError UnicodeEncodeError GeneratorExit StopAsyncIteration BufferError ReferenceError SystemError TabError __file__ __import__ __builtins__ __doc__".split(" "));

/* ---------- text ---------- */
const need1=(m,x,k=1)=>{if(typeof x!="string")err("TypeError",`${m}() argument ${k} must be str, not ${typ(x)}`);return x};
const span=(s,a,b)=>{const c=[...s],n=c.length,f=(v,d)=>{if(v==null)return d;v=Number(int(v,"slice indices must be integers or None or have an __index__ method"));return v<0?Math.max(0,v+n):v};const i=f(a,0),j=Math.min(n,f(b,n));return i>n||i>j?null:[c.slice(i,j).join(""),i,j]};
const find=(m,last)=>(s,x,a,b)=>{need1(m,x);const p=span(s,a,b);if(!p)return -1n;const k=last?p[0].lastIndexOf(x):p[0].indexOf(x);return k<0?-1n:BigInt([...p[0].slice(0,k)].length+p[1])};
const orErr=f=>(...a)=>{const r=f(...a);return r<0n?err("ValueError","substring not found"):r};
const ends=(m,f)=>(s,x,a,b)=>{const L=x instanceof Tup?x.a:[x];for(const y of L)if(typeof y!="string")err("TypeError",x instanceof Tup?`tuple for ${m} must only contain str, not ${typ(y)}`:`${m} first arg must be str or a tuple of str, not ${typ(y)}`);const p=span(s,a,b);return !!p&&L.some(y=>p[0][f](y))};
const WS=" \t\n\r\v\f\x1c\x1d\x1e\x1f\x85\xa0\u1680\u2000\u2001\u2002\u2003\u2004\u2005\u2006\u2007\u2008\u2009\u200a\u2028\u2029\u202f\u205f\u3000";
const trim=(m,w)=>(s,c)=>{if(c!=null&&typeof c!="string")err("TypeError",`${m} arg must be None or str`);const k=new Set(c==null?WS:c),t=[...s];let a=0,b=t.length;if(w!="r")while(a<b&&k.has(t[a]))a++;if(w!="l")while(b>a&&k.has(t[b-1]))b--;return t.slice(a,b).join("")};
const lim=n=>n===undefined?Infinity:(n=Number(int(n)))<0?Infinity:n;
const flip=s=>[...s].reverse().join("");
const splitL=(s,q,n)=>{n=lim(n);if(q==null){const o=[];let t=trim("split","l")(s);while(t){if(o.length>=n){o.push(t);break}const c=[...t];let k=0;while(k<c.length&&!WS.includes(c[k]))k++;o.push(c.slice(0,k).join(""));t=trim("split","l")(c.slice(k).join(""))}return o}if(typeof q!="string")err("TypeError",`must be str or None, not ${typ(q)}`);if(q==="")err("ValueError","empty separator");const p=s.split(q);return p.length>n+1?[...p.slice(0,n),p.slice(n).join(q)]:p};
const widthOf=(w,c,m)=>{if(c!==undefined&&(typeof c!="string"||[...c].length!=1))err("TypeError",typeof c!="string"?`The fill character must be a unicode character, not ${typ(c)}`:"The fill character must be exactly one character long");w=Number(int(w));if(w>1e6)stop("that is too wide for this page");return w};
const re=(r)=>s=>r.test(s);
const lines=(s,k)=>{const o=[];const r=/([^\n\r\v\f\x1c-\x1e\x85\u2028\u2029]*)(\r\n|[\n\r\v\f\x1c-\x1e\x85\u2028\u2029]|$)/g;let m;while(r.lastIndex<s.length&&(m=r.exec(s))){o.push(k?m[0]:m[1])}return o};
function strFormat(s,A,kw){let auto=0,mode=null;const go=(s,deep)=>{let o="";for(let i=0;i<s.length;i++){const c=s[i];if(c=="{"&&s[i+1]=="{"){o+="{";i++;continue}if(c=="}"){if(s[i+1]=="}"){o+="}";i++;continue}err("ValueError","Single '}' encountered in format string")}if(c!="{"){o+=c;continue}
  let d=1,j=i+1;for(;j<s.length;j++){if(s[j]=="{")d++;else if(s[j]=="}"&&!--d)break}if(j>=s.length)err("ValueError",i+1>=s.length?"Single '{' encountered in format string":"expected '}' before end of string");
  const m=/^([^!:.[]*)((?:\.[^.[!:]+|\[[^\]]+\])*)(?:!(.))?(?::([^]*))?$/.exec(s.slice(i+1,j));if(!m)err("ValueError","that format string isn't valid");let v;
  if(m[1]===""||/^\d+$/.test(m[1])){const md=m[1]===""?"automatic field numbering":"manual field specification";if(mode&&mode!=md)err("ValueError",`cannot switch from ${mode} to ${md}`);mode=md;const k=m[1]===""?auto++:+m[1];if(k>=A.length)err("IndexError",`Replacement index ${k} out of range for positional args tuple`);v=A[k]}else{if(!(m[1] in kw))kErr(m[1]);v=kw[m[1]]}
  for(const q of m[2].match(/\.[^.[]+|\[[^\]]+\]/g)||[])v=q[0]=="."?getA(v,q.slice(1)):getI(v,/^\[\d+\]$/.test(q)?BigInt(q.slice(1,-1)):q.slice(1,-1));
  if(m[3]=="r")v=repr(v);else if(m[3]=="s")v=str(v);else if(m[3]=="a")v=ascii(repr(v));else if(m[3])err("ValueError",`Unknown conversion specifier '${m[3]}'`);o+=fmt(v,m[4]?go(m[4],1):"");i=j}return o};return go(s)}
const DIG="\\p{Nd}\u00b2\u00b3\u00b9\u2070\u2074-\u2079\u2080-\u2089\u2460-\u2468";
const SM={upper:["",s=>s.toUpperCase()],lower:["",s=>s.toLowerCase()],casefold:["",s=>s.toLowerCase().replace(/ß/g,"ss")],title:["",s=>s.toLowerCase().replace(/(^|[^\p{L}])(\p{L})/gu,(m,a,b)=>a+b.toUpperCase())],capitalize:["",s=>{const c=[...s];return c.length?c[0].toUpperCase()+c.slice(1).join("").toLowerCase():""}],swapcase:["",s=>[...s].map(c=>c==c.toUpperCase()?c.toLowerCase():c.toUpperCase()).join("")],strip:["c/?",trim("strip")],lstrip:["c/?",trim("lstrip","l")],rstrip:["c/?",trim("rstrip","r")],
 split:["sep? maxsplit?",(s,q,n)=>new List(splitL(s,q,n))],rsplit:["sep? maxsplit?",(s,q,n)=>new List(splitL(flip(s),typeof q=="string"?flip(q):q,n).map(flip).reverse())],splitlines:["keepends?",(s,k)=>new List(lines(s,k!==undefined&&truth(k)))],
 partition:["x/",(s,q)=>{if(need1("partition",q)==="")err("ValueError","empty separator");const i=s.indexOf(q);return new Tup(i<0?[s,"",""]:[s.slice(0,i),q,s.slice(i+q.length)])}],rpartition:["x/",(s,q)=>{if(need1("rpartition",q)==="")err("ValueError","empty separator");const i=s.lastIndexOf(q);return new Tup(i<0?["","",s]:[s.slice(0,i),q,s.slice(i+q.length)])}],
 join:["x/",(s,l)=>arr(l).map((x,i)=>typeof x=="string"?x:err("TypeError",`sequence item ${i}: expected str instance, ${typ(x)} found`)).join(s)],
 replace:["old/ new/ count?",(s,a,b,n)=>{need1("replace",a);need1("replace",b,2);let k=lim(n),o="";if(a===""){for(const c of s){if(k-->0)o+=b;o+=c}return k>0?o+b:o}let i=0;while(k-->0){const j=s.indexOf(a,i);if(j<0)break;o+=s.slice(i,j)+b;i=j+a.length}return o+s.slice(i)}],
 removeprefix:["x/",(s,x)=>x&&s.startsWith(need1("removeprefix",x))?s.slice(x.length):s],removesuffix:["x/",(s,x)=>x&&s.endsWith(need1("removesuffix",x))?s.slice(0,-x.length):s],
 startswith:["x/ a/? b/?",ends("startswith","startsWith")],endswith:["x/ a/? b/?",ends("endswith","endsWith")],find:["x/ a/? b/?",find("find")],rfind:["x/ a/? b/?",find("rfind",true)],index:["x/ a/? b/?",orErr(find("index"))],rindex:["x/ a/? b/?",orErr(find("rindex",true))],
 count:["x/ a/? b/?",(s,x,a,b)=>{need1("count",x);const p=span(s,a,b);return !p?0n:BigInt(x?p[0].split(x).length-1:p[2]-p[1]+1)}],
 isdigit:["",re(new RegExp(`^[${DIG}]+$`,"u"))],isdecimal:["",re(/^\p{Nd}+$/u)],isnumeric:["",re(/^\p{N}+$/u)],isalpha:["",re(/^\p{L}+$/u)],isalnum:["",re(/^[\p{L}\p{N}]+$/u)],isupper:["",s=>s!=s.toLowerCase()&&s==s.toUpperCase()],islower:["",s=>s!=s.toUpperCase()&&s==s.toLowerCase()],isspace:["",s=>s!==""&&[...s].every(c=>WS.includes(c))],isascii:["",re(/^[\0-\x7f]*$/)],isidentifier:["",re(/^[\p{L}_][\p{L}\p{N}_]*$/u)],isprintable:["",s=>[...s].every(c=>c==" "||!/[\p{C}\p{Z}]/u.test(c))],istitle:["",s=>/\p{L}/u.test(s)&&s==SM.title[1](s)],
 center:["w/ c/?",(s,w,c)=>{w=widthOf(w,c);const g=Math.max(0,w-[...s].length),l=(g>>1)+(g&w&1);return (c||" ").repeat(l)+s+(c||" ").repeat(g-l)}],ljust:["w/ c/?",(s,w,c)=>padTo(s,widthOf(w,c),"<",c||" ")],rjust:["w/ c/?",(s,w,c)=>padTo(s,widthOf(w,c),">",c||" ")],zfill:["w/",(s,w)=>{w=widthOf(w);return /^[+-]/.test(s)?s[0]+padTo(s.slice(1),w-1,">","0"):padTo(s,w,">","0")}],
 expandtabs:["tabsize?",(s,n)=>{n=n===undefined?8:Number(int(n));let o="",k=0;for(const c of s){if(c=="\t"){const g=n>0?n-k%n:0;o+=" ".repeat(g);k+=g}else{o+=c;k=c=="\n"||c=="\r"?0:k+1}}return o}],
 translate:["t/",(s,t)=>[...s].map(c=>{let v;const k=BigInt(c.codePointAt(0));if(t instanceof Dict){const e=t.get(k);if(!e)return c;v=e[1]}else v=getI(t,k);return v===null?"":typeof v=="string"?v:chr(v)}).join("")]};
const maketrans=(x,y,z)=>{const d=new Dict();if(y===undefined){if(!(x instanceof Dict))err("TypeError","if you give only one argument to maketrans it must be a dict");for(const [k,v] of x.m.values())d.set(typeof k=="string"?BI.ord.f([k]):k,v);return d}const a=[...need1("maketrans",x)],b=[...need1("maketrans",y,2)];if(a.length!=b.length)err("ValueError","the first two maketrans arguments must have equal length");a.forEach((c,i)=>d.set(BigInt(c.codePointAt(0)),BigInt(b[i].codePointAt(0))));for(const c of z||"")d.set(BigInt(c.codePointAt(0)),null);return d};

/* ---------- lists, dictionaries, sets, numbers ---------- */
const where=(l,x,a,b,what)=>{const n=l.length,f=(v,d)=>{if(v===undefined)return d;v=Number(int(v,"slice indices must be integers or have an __index__ method"));return v<0?Math.max(0,v+n):v};for(let i=f(a,0);i<Math.min(n,f(b,n));i++)if(l[i]===x||eq(l[i],x))return BigInt(i);err("ValueError",what)};
const LM={append:["x/",(l,x)=>{l.a.push(x);return null}],extend:["x/",(l,x)=>{for(const y of arr(x))l.a.push(y);return null}],insert:["i/ x/",(l,i,x)=>{let k=Number(int(i));if(k<0)k=Math.max(0,k+l.a.length);l.a.splice(k,0,x);return null}],pop:["i/?",(l,i)=>{let k=i===undefined?-1:Number(int(i));if(!l.a.length)err("IndexError","pop from empty list");if(k<0)k+=l.a.length;if(k<0||k>=l.a.length)err("IndexError","pop index out of range");return l.a.splice(k,1)[0]}],
 remove:["x/",(l,x)=>{const i=l.a.findIndex(y=>x===y||eq(y,x));if(i<0)err("ValueError","list.remove(x): x not in list");l.a.splice(i,1);return null}],clear:["",l=>{l.a.length=0;return null}],index:["x/ a/? b/?",(l,x,a,b)=>where(l.a,x,a,b,l instanceof Tup?"tuple.index(x): x not in tuple":`${repr(x)} is not in list`)],count:["x/",(l,x)=>BigInt(l.a.filter(y=>x===y||eq(y,x)).length)],reverse:["",l=>{l.a.reverse();return null}],copy:["",l=>l.w?watched([...l.raw],l.w):new List([...l.a])],
 sort:["*key? *reverse?",(l,k,r)=>{const s=sorted([...l.a],k,r);l.a.length=0;for(const x of s)l.a.push(x);return null}]};
const kErr=k=>{const e=new PyErr("KeyError",repr(k));e.arg=k;throw e};
const DM={keys:["",d=>new View(d,"keys")],values:["",d=>new View(d,"values")],items:["",d=>new View(d,"items")],get:["k/ d/?",(d,k,x)=>{const e=d.get(k);return e?e[1]:x??null}],
 pop:["k/ d/?",(d,k,x)=>{const e=d.get(k);if(!e){if(x!==undefined)return x;kErr(k)}d.del(k);return e[1]}],popitem:["",d=>{if(!d.size){const e=new PyErr("KeyError","'popitem(): dictionary is empty'");e.arg="popitem(): dictionary is empty";throw e}const e=[...d.m.values()].at(-1);d.del(e[0]);return new Tup([e[0],e[1]])}],setdefault:["k/ d/?",(d,k,x)=>{if(!d.has(k))d.set(k,x??null);return d.get(k)[1]}],clear:["",d=>{d.m.clear();return null}],copy:["",d=>new Dict(d.m.values())]};
const S2=x=>x instanceof PSet?x:new PSet(arr(x));const into=(s,r)=>{const v=r.vals();s.m.clear();v.forEach(x=>s.add(x));return null};
const many=o=>["...",(s,a)=>a.reduce((r,x)=>bin(o,r,S2(x)),new PSet(s.vals()))];
const EM={add:["x/",(s,x)=>{s.add(x);return null}],remove:["x/",(s,x)=>{if(!s.has(x))kErr(x);s.m.delete(hash(x));return null}],discard:["x/",(s,x)=>{s.m.delete(hash(x));return null}],union:many("|"),intersection:many("&"),difference:many("-"),symmetric_difference:["x/",(s,o)=>bin("^",s,S2(o))],issubset:["x/",(s,o)=>sub(s,S2(o))],issuperset:["x/",(s,o)=>sub(S2(o),s)],isdisjoint:["x/",(s,o)=>{o=S2(o);return !s.vals().some(x=>o.has(x))}],update:["...",(s,a)=>{for(const o of a)for(const x of arr(o))s.add(x);return null}],
 intersection_update:["...",(s,a)=>into(s,many("&")[1](s,a))],difference_update:["...",(s,a)=>into(s,many("-")[1](s,a))],symmetric_difference_update:["x/",(s,o)=>into(s,bin("^",s,S2(o)))],copy:["",s=>new PSet(s.vals())],clear:["",s=>{s.m.clear();return null}],pop:["",s=>{if(!s.m.size){const e=new PyErr("KeyError","'pop from an empty set'");e.arg="pop from an empty set";throw e}const x=s.vals()[0];s.m.delete(hash(x));return x}]};
const IM={bit_length:["",x=>BigInt(bits(big(x)))],bit_count:["",x=>BigInt((big(x)<0n?-big(x):big(x)).toString(2).replace(/0/g,"").length)],conjugate:["",x=>big(x)],is_integer:["",()=>true],as_integer_ratio:["",x=>new Tup([big(x),1n])]};
const FM={is_integer:["",x=>Number.isInteger(x)],conjugate:["",x=>x],as_integer_ratio:["",x=>{if(!Number.isFinite(x))err(Number.isNaN(x)?"ValueError":"OverflowError",`cannot convert ${Number.isNaN(x)?"NaN":"Infinity"} to integer ratio`);let [n,d]=rat(x);while(d>1n&&!(n&1n)){n>>=1n;d>>=1n}return new Tup([x<0?-n:n,d])}]};
const TM={index:LM.index,count:LM.count},RM_={index:["x/",(r,x)=>has(r,x)?(BigInt(big(x))-r.a)/r.s:err("ValueError",`${str(x)} is not in range`)],count:["x/",(r,x)=>has(r,x)?1n:0n]},VM={isdisjoint:["x/",(v,o)=>EM.isdisjoint[1](asSet(v),o)]};
const METH={str:SM,list:LM,dict:DM,set:EM,int:IM,bool:IM,float:FM,tuple:TM,range:RM_,dict_keys:VM,dict_items:VM};
/* real methods this small Python leaves out */
const MISS={str:["encode","format_map"],int:["to_bytes","from_bytes"],bool:["to_bytes"],float:["hex","fromhex"]};

/* ---------- modules ---------- */
const num=x=>isNum(x)?toF(big(x)):x instanceof Obj&&x.c.find("__float__")?toFloat(x):err("TypeError",`must be real number, not ${typ(x)}`);
const dom=()=>err("ValueError","math domain error");
const f1=(n,f)=>fn(n,"x/",x=>{x=num(x);const r=f(x);if(Number.isNaN(r)&&!Number.isNaN(x))dom();if(!Number.isFinite(r)&&Number.isFinite(x))err("OverflowError","math range error");return r});
const whole=(n,f)=>fn(n,"x/",x=>{if(isInt(x))return big(x);if(x instanceof Obj&&x.c.find("__"+n+"__"))return cur.call(x.c.find("__"+n+"__"),[x]);x=num(x);if(!Number.isFinite(x))rint(x);return BigInt(f(x))});
const logB=(x,f,k)=>{if(isInt(x)){x=big(x);if(x<=0n)dom();const b=bits(x);if(b>1000){const s=BigInt(b-64);return f(Number(x>>s))+(b-64)*k}return f(Number(x))}x=num(x);if(x<=0)dom();return f(x)};
const fact=n=>{if(!isInt(n))err("TypeError",`'${typ(n)}' object cannot be interpreted as an integer`);n=big(n);if(n<0n)err("ValueError","factorial() not defined for negative values");if(n>5000n)stop("that factorial is too large for this page");let r=1n;for(let i=2n;i<=n;i++)r*=i;return r};
const perm=(n,k)=>{n=int(n);k=int(k);if(n<0n)err("ValueError","n must be a non-negative integer");if(k<0n)err("ValueError","k must be a non-negative integer");if(k>n)return 0n;if(k>20000n)stop("that is too large for this page");let r=1n;for(let i=0n;i<k;i++)r*=n-i;return r};
const gcd=(x,y)=>{while(y)[x,y]=[y,x%y];return x<0n?-x:x};
const fsum=l=>{/* exact: add the fractions, then round once */let n=0n,d=1n;for(const x of l){if(!Number.isFinite(x))return l.reduce((a,b)=>a+b,0);const [p,q]=rat(x),s=x<0?-p:p;if(q>d){n=n*(q/d)+s;d=q}else n+=s*(d/q)}return n?tdiv(n,d):0};
const isqrt=n=>{n=int(n);if(n<0n)err("ValueError","isqrt() argument must be nonnegative");if(n<2n)return n;let x=1n<<BigInt((bits(n)+1)>>1);for(;;){const y=(x+n/x)>>1n;if(y>=x)return x;x=y}};
/* the same random numbers as Python's own: the Mersenne Twister, so a seed gives the same results as on a computer */
class Rng{constructor(){const w=new Uint32Array(8);for(let i=0;i<8;i++)w[i]=Math.random()*2**32;this.init([...w])}
 init(key){const m=this.m=new Uint32Array(624);m[0]=19650218;for(let i=1;i<624;i++)m[i]=Math.imul(1812433253,m[i-1]^m[i-1]>>>30)+i;let i=1,j=0;for(let k=Math.max(624,key.length);k;k--){m[i]=(m[i]^Math.imul(m[i-1]^m[i-1]>>>30,1664525))+key[j]+j;i++;j++;if(i>623){m[0]=m[623];i=1}if(j>=key.length)j=0}for(let k=623;k;k--){m[i]=(m[i]^Math.imul(m[i-1]^m[i-1]>>>30,1566083941))-i;i++;if(i>623){m[0]=m[623];i=1}}m[0]=0x80000000;this.i=624;this.g=null}
 seed(n){if(n<0n)n=-n;const k=[];do{k.push(Number(n&0xffffffffn));n>>=32n}while(n);this.init(k)}
 word(){const m=this.m;if(this.i>623){for(let k=0;k<624;k++){const y=m[k]&0x80000000|m[(k+1)%624]&0x7fffffff;m[k]=m[(k+397)%624]^y>>>1^(y&1?0x9908b0df:0)}this.i=0}let y=m[this.i++];y^=y>>>11;y^=y<<7&0x9d2c5680;y^=y<<15&0xefc60000;y^=y>>>18;return y>>>0}
 random(){const a=this.word()>>>5,b=this.word()>>>6;return (a*67108864+b)/9007199254740992}
 bits(k){let r=0n,s=0n;for(;k>0;k-=32){let w=this.word();if(k<32)w>>>=32-k;r|=BigInt(w)<<s;s+=32n}return r}
 below(n){const k=bits(n);let r;do r=this.bits(k);while(r>=n);return r}}
const R=()=>cur.rng??=new Rng();const below=n=>Number(R().below(BigInt(n)));
const seqA=(x,m)=>x instanceof List||x instanceof Tup||x instanceof Range||typeof x=="string"?arr(x):err("TypeError",m||`'${typ(x)}' object is not subscriptable`);
const randrange=(a,b,s)=>{a=int(a);if(b===undefined){if(a<=0n)err("ValueError","empty range for randrange()");return R().below(a)}b=int(b);s=s===undefined?1n:int(s);if(!s)err("ValueError","zero step for randrange()");const n=new Range(a,b,s).len;if(!n)err("ValueError",`empty range in randrange(${a}, ${b}${s!=1n?", "+s:""})`);return a+s*R().below(n)};
/* heaps, moved in the same order as Python's own so the list looks the same too */
const down=(h,s,p)=>{const x=h[p];while(p>s){const q=(p-1)>>1;if(!lt(x,h[q]))break;h[p]=h[q];p=q}h[p]=x},up=(h,p)=>{const n=h.length,s=p,x=h[p];let c=2*p+1;while(c<n){if(c+1<n&&!lt(h[c],h[c+1]))c++;h[p]=h[c];p=c;c=2*p+1}h[p]=x;down(h,s,p)};
const heap=x=>x instanceof List?x.a:err("TypeError",`heap argument must be a list, not ${typ(x)}`);
const jq=(s,esc)=>{const t=JSON.stringify(s).replace(/\x7f/g,esc?"\\u007f":"\x7f");return esc?t.replace(/[\u0080-\uffff]/g,c=>"\\u"+c.charCodeAt(0).toString(16).padStart(4,"0")):t};
function dumps(x,o,l=0){if(x===null)return "null";if(typeof x=="boolean")return String(x);if(typeof x=="bigint")return itxt(x);if(typeof x=="number")return Number.isFinite(x)?fl(x):Number.isNaN(x)?"NaN":x>0?"Infinity":"-Infinity";if(typeof x=="string")return jq(x,o.esc);
 const nl=o.ind!=null?"\n"+o.ind.repeat(l+1):"",e=o.ind!=null?"\n"+o.ind.repeat(l):"",wrap=(a,b,L)=>L.length?a+nl+L.join(o.item+nl)+e+b:a+b;
 if(open_.includes(x))err("ValueError","Circular reference detected");open_.push(x);try{
 if(x instanceof List||x instanceof Tup)return wrap("[","]",x.a.map(y=>dumps(y,o,l+1)));
 if(x instanceof Dict){let E=[...x.m.values()];if(o.sort)E=sorted(E.map(([k,v])=>new Tup([k,v])),fn("k","x/",t=>t.a[0])).map(t=>t.a);return wrap("{","}",E.map(([k,v])=>{if(!(k===null||isNum(k)||typeof k=="string"))err("TypeError",`keys must be str, int, float, bool or None, not ${typ(k)}`);return jq(typeof k=="string"?k:dumps(k,o),o.esc)+o.key+dumps(v,o,l+1)}))}
 if(o.def!=null)return dumps(cur.call(o.def,[x]),o,l)}finally{open_.pop()}err("TypeError",`Object of type ${typ(x)} is not JSON serializable`)}
function loads(s,hook,konst){if(typeof s!="string")err("TypeError",`the JSON object must be str, bytes or bytearray, not ${typ(s)}`);let i=0;const ws=()=>{while(" \t\n\r".includes(s[i])&&i<s.length)i++};
 const bad=(m,p=i)=>{const b=s.slice(0,p),e=new PyErr("JSONDecodeError",`${m}: line ${b.split("\n").length} column ${p-b.lastIndexOf("\n")} (char ${p})`);e.obj=new Obj(JSONErr);e.obj.args=[e.message];throw e};
 const text=()=>{const st=i++;let o="";for(;;){if(i>=s.length)bad("Unterminated string starting at",st);const c=s[i];if(c=='"'){i++;return o}if(c<" ")bad("Invalid control character at");if(c=="\\"){const e=s[i+1];if(e===undefined)bad("Unterminated string starting at",st);if(e=="u"){const h=s.slice(i+2,i+6);if(!/^[\da-fA-F]{4}$/.test(h))bad("Invalid \\uXXXX escape",i+1);o+=String.fromCharCode(parseInt(h,16));i+=6;continue}const v={'"':'"',"\\":"\\","/":"/",b:"\b",f:"\f",n:"\n",r:"\r",t:"\t"}[e];if(v===undefined)bad("Invalid \\escape",i);o+=v;i+=2;continue}o+=c;i++}};
 const end=(d,P)=>hook==null?d:cur.call(hook,[new List(P)]);
 const val=()=>{const c=s[i];if(c=='"')return text();if(c=="{"){const d=new Dict(),P=[];i++;ws();if(s[i]=="}"){i++;return end(d,P)}for(;;){if(s[i]!='"')bad("Expecting property name enclosed in double quotes");const k=text();ws();if(s[i]!=":")bad("Expecting ':' delimiter");i++;ws();const v=val();d.set(k,v);P.push(new Tup([k,v]));ws();if(s[i]=="}"){i++;return end(d,P)}if(s[i]!=",")bad("Expecting ',' delimiter");const at=i++;ws();if(s[i]=="}")bad("Illegal trailing comma before end of object",at)}}
  if(c=="["){const l=[];i++;ws();if(s[i]=="]"){i++;return new List(l)}for(;;){l.push(val());ws();if(s[i]=="]"){i++;return new List(l)}if(s[i]!=",")bad("Expecting ',' delimiter");const at=i++;ws();if(s[i]=="]")bad("Illegal trailing comma before end of array",at)}}
  for(const [w,v] of [["true",true],["false",false],["null",null],["NaN",NaN],["Infinity",Infinity],["-Infinity",-Infinity]])if(s.startsWith(w,i)){i+=w.length;return typeof v=="number"&&konst!=null?cur.call(konst,[w]):v}
  const m=/^-?(?:0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/.exec(s.slice(i));if(!m)bad("Expecting value");i+=m[0].length;if(!(m[1]||m[2])&&m[0].replace("-","").length>4300)err("ValueError",`Exceeds the limit (4300 digits) for integer string conversion: value has ${m[0].replace("-","").length} digits; use sys.set_int_max_str_digits() to increase the limit`);return m[1]||m[2]?+m[0]:BigInt(m[0])};
 ws();const v=val();ws();if(i<s.length)bad("Extra data");return v}
const MODS={math:()=>({pi:Math.PI,e:Math.E,tau:2*Math.PI,inf:Infinity,nan:NaN,sqrt:f1("sqrt",Math.sqrt),cbrt:f1("cbrt",Math.cbrt),exp:f1("exp",Math.exp),expm1:f1("expm1",Math.expm1),log1p:f1("log1p",x=>x<=-1?dom():Math.log1p(x)),fabs:f1("fabs",Math.abs),sin:f1("sin",Math.sin),cos:f1("cos",Math.cos),tan:f1("tan",Math.tan),asin:f1("asin",Math.asin),acos:f1("acos",Math.acos),atan:f1("atan",Math.atan),sinh:f1("sinh",Math.sinh),cosh:f1("cosh",Math.cosh),tanh:f1("tanh",Math.tanh),radians:f1("radians",x=>x*(Math.PI/180)),degrees:f1("degrees",x=>x*(180/Math.PI)),
  floor:whole("floor",Math.floor),ceil:whole("ceil",Math.ceil),trunc:whole("trunc",Math.trunc),log:fn("log","x/ b/?",(x,b)=>{const v=logB(x,Math.log,Math.LN2);if(b===undefined)return v;const d=logB(b,Math.log,Math.LN2);if(!d)err("ZeroDivisionError","division by zero");return v/d}),log2:fn("log2","x/",x=>logB(x,Math.log2,1)),log10:fn("log10","x/",x=>logB(x,Math.log10,Math.log10(2))),
  atan2:fn("atan2","y/ x/",(y,x)=>Math.atan2(num(y),num(x))),hypot:fn("hypot","...",a=>Math.hypot(...a.map(num))),dist:fn("dist","p/ q/",(p,q)=>{p=arr(p);q=arr(q);if(p.length!=q.length)err("ValueError","both points must have the same number of dimensions");return Math.hypot(...p.map((x,i)=>num(x)-num(q[i])))}),pow:fn("pow","x/ y/",(x,y)=>{x=num(x);y=num(y);if(!x&&y<0||x<0&&!Number.isInteger(y)&&Number.isFinite(y)&&Number.isFinite(x))dom();const r=x===1?1:raise_(x,y);if(!Number.isFinite(r)&&Number.isFinite(x)&&Number.isFinite(y))err("OverflowError","math range error");return r}),
  fmod:fn("fmod","x/ y/",(x,y)=>{x=num(x);y=num(y);if(!y||!Number.isFinite(x)&&!Number.isNaN(x))dom();return x%y}),copysign:fn("copysign","x/ y/",(x,y)=>minus(num(x))==minus(num(y))?num(x):-num(x)),modf:fn("modf","x/",x=>{x=num(x);const w=Math.trunc(x);return new Tup([Number.isFinite(x)?minus(x)?-Math.abs(x-w):x-w:0,w])}),
  isnan:fn("isnan","x/",x=>Number.isNaN(num(x))),isinf:fn("isinf","x/",x=>Math.abs(num(x))==Infinity),isfinite:fn("isfinite","x/",x=>Number.isFinite(num(x))),isclose:fn("isclose","a b *rel_tol? *abs_tol?",(a,b,r,t)=>{a=num(a);b=num(b);r=r===undefined?1e-9:num(r);t=t===undefined?0:num(t);if(r<0||t<0)err("ValueError","tolerances must be non-negative");if(a==b)return true;if(!Number.isFinite(a)||!Number.isFinite(b))return false;const d=Math.abs(b-a);return d<=Math.abs(r*b)||d<=Math.abs(r*a)||d<=t}),
  factorial:fn("factorial","x/",fact),comb:fn("comb","n/ k/",(n,k)=>{n=int(n);k=int(k);if(n>=0n&&k>=0n&&k<=n&&n-k<k)k=n-k;return perm(n,k)/fact(k)}),perm:fn("perm","n/ k/?",(n,k)=>k==null?fact(n):perm(n,k)),gcd:fn("gcd","...",a=>a.map(x=>int(x)).reduce(gcd,0n)),lcm:fn("lcm","...",a=>a.map(x=>int(x)).reduce((x,y)=>{const r=x&&y?x/gcd(x,y)*y:0n;return r<0n?-r:r},1n)),isqrt:fn("isqrt","n/",isqrt),
  prod:fn("prod","x/ *start?",(x,s)=>{s=s??1n;for(const y of iter(x))s=bin("*",s,y);return s}),fsum:fn("fsum","x/",x=>fsum(arr(x).map(num))),sumprod:fn("sumprod","p/ q/",()=>uns("math.sumprod()"))}),
 random:()=>({random:fn("random","",()=>R().random()),seed:fn("seed","a?",x=>{if(x==null)cur.rng=new Rng();else if(isInt(x))R().seed(big(x));else uns("random.seed() with a value that isn't a whole number");return null}),getrandbits:fn("getrandbits","k/",k=>R().bits(Number(int(k)))),randint:fn("randint","a b",(a,b)=>{a=int(a);b=int(b);if(b<a)err("ValueError",`empty range in randrange(${a}, ${b+1n})`);return randrange(a,b+1n)}),randrange:fn("randrange","start stop? step?",randrange),
  choice:fn("choice","seq",x=>{const l=seqA(x);if(!l.length)err("IndexError","Cannot choose from an empty sequence");return l[below(l.length)]}),shuffle:fn("shuffle","x",x=>{if(!(x instanceof List))err("TypeError",`'${typ(x)}' object does not support item assignment`);const l=x.a;for(let i=l.length-1;i>0;i--){const j=below(i+1);[l[i],l[j]]=[l[j],l[i]]}return null}),
  sample:fn("sample","population k *counts?",(x,k,c)=>{if(c!==undefined)uns("random.sample() with counts");const l=[...seqA(x,"Population must be a sequence.  For dicts or sets, use sorted(d).")],n=l.length;k=Number(int(k));if(k<0||k>n)err("ValueError","Sample larger than population or is negative");let s=21;if(k>5)s+=4**Math.ceil(Math.log(k*3)/Math.log(4));const o=[];if(n<=s)for(let i=0;i<k;i++){const j=below(n-i);o.push(l[j]);l[j]=l[n-i-1]}else{const u=new Set();for(let i=0;i<k;i++){let j=below(n);while(u.has(j))j=below(n);u.add(j);o.push(l[j])}}return new List(o)}),
  choices:fn("choices","population weights? *cum_weights? *k?",(x,w,c,k)=>{const l=seqA(x),n=l.length;k=k===undefined?1:small(int(k));let cum=null;if(w!=null&&c!=null)err("TypeError","Cannot specify both weights and cumulative weights");if(w!=null){let t=0;const W=arr(w).map(num);cum=W.map(y=>t+=y)}else if(c!=null)cum=arr(c).map(num);if(!n)err("IndexError","list index out of range");if(cum){if(cum.length!=n)err("ValueError","The number of weights does not match the population");if(!(cum[n-1]>0))err("ValueError","Total of weights must be greater than zero")}return new List(Array.from({length:k},()=>{if(!cum)return l[Math.floor(R().random()*n)];const v=R().random()*cum[n-1];let i=0;while(i<n-1&&v>=cum[i])i++;return l[i]}))}),
  uniform:fn("uniform","a b",(a,b)=>num(a)+(num(b)-num(a))*R().random()),gauss:fn("gauss","mu? sigma?",(m,s)=>{const r=R();let z=r.g;r.g=null;if(z===null){const t=r.random()*2*Math.PI,g=Math.sqrt(-2*Math.log(1-r.random()));z=Math.cos(t)*g;r.g=Math.sin(t)*g}return (m===undefined?0:num(m))+z*(s===undefined?1:num(s))}),normalvariate:fn("normalvariate","mu? sigma?",(m,s)=>{const K=4*Math.exp(-.5)/Math.sqrt(2);let z;for(;;){const a=R().random(),b=1-R().random();z=K*(a-.5)/b;if(z*z/4<=-Math.log(b))break}return (m===undefined?0:num(m))+z*(s===undefined?1:num(s))})}),
 heapq:()=>({heappush:fn("heappush","h/ x/",(h,x)=>{h=heap(h);h.push(x);down(h,0,h.length-1);return null}),heappop:fn("heappop","h/",h=>{h=heap(h);if(!h.length)err("IndexError","index out of range");const l=h.pop();if(!h.length)return l;const r=h[0];h[0]=l;up(h,0);return r}),heapify:fn("heapify","h/",h=>{h=heap(h);for(let i=(h.length>>1)-1;i>=0;i--)up(h,i);return null}),heappushpop:fn("heappushpop","h/ x/",(h,x)=>{h=heap(h);if(h.length&&lt(h[0],x)){[x,h[0]]=[h[0],x];up(h,0)}return x}),heapreplace:fn("heapreplace","h/ x/",(h,x)=>{h=heap(h);if(!h.length)err("IndexError","index out of range");const r=h[0];h[0]=x;up(h,0);return r}),
  nlargest:fn("nlargest","n iterable key?",(n,x,k)=>new List(sorted(arr(x),k,true).slice(0,Math.max(0,Number(int(n)))))),nsmallest:fn("nsmallest","n iterable key?",(n,x,k)=>new List(sorted(arr(x),k).slice(0,Math.max(0,Number(int(n))))))}),
 json:()=>({dumps:fn("dumps","obj *skipkeys? *ensure_ascii? *check_circular? *allow_nan? *cls? *indent? *separators? *default? *sort_keys?",(x,sk,ea,cc,an,cl,ind,sep,def,so)=>{for(const [n,v] of [["skipkeys",sk],["allow_nan",an],["cls",cl]])if(v!==undefined)uns(`json.dumps() with ${n}`);const s=sep!=null?arr(sep):[ind!=null?",":", ",": "];return dumps(x,{esc:ea===undefined||truth(ea),ind:ind==null?null:typeof ind=="string"?ind:" ".repeat(Math.max(0,Number(int(ind)))),item:s[0],key:s[1],def,sort:so!==undefined&&truth(so)})}),loads:fn("loads","s *object_pairs_hook? *parse_constant?",loads),JSONDecodeError:JSONErr})};
const STD=new Set("abc argparse array ast asyncio base64 bisect calendar cmath collections concurrent configparser contextlib copy csv ctypes dataclasses datetime decimal difflib dis email enum errno fractions functools getpass glob graphlib gzip hashlib hmac html http importlib inspect io ipaddress itertools locale logging multiprocessing numbers operator os pathlib pickle platform pprint queue re secrets shutil signal socket sqlite3 ssl statistics string struct subprocess sys tempfile textwrap threading time timeit tkinter tokenize traceback turtle types typing unicodedata unittest urllib uuid warnings weakref webbrowser xml zipfile zlib zoneinfo numpy pandas matplotlib requests flask django scipy sklearn torch tensorflow pygame pytest".split(" "));

function getA(x,n){
 if(x instanceof Obj){if(x.d.has(n))return x.d.get(n);const f=x.c.find(n);if(f!==undefined)return f instanceof Fn?new Bound(x,f):f;if(n=="args"&&isE(x))return new Tup(x.args||[]);if(n=="__class__")return x.c;if(/^__\w+__$/.test(n))uns(`the attribute ${n}`);err("AttributeError",`'${x.c.n}' object has no attribute '${n}'`)}
 if(x instanceof Mod){if(Object.hasOwn(x.d,n))return x.d[n];if((MORE[x.n]||"").split(" ").includes(n))uns(`${x.n}.${n}`);err("AttributeError",`module '${x.n}' has no attribute '${n}'`)}
 if(x instanceof Cls){const f=x.find(n);if(f!==undefined)return f;if(n=="__name__")return x.n;if(/^__\w+__$/.test(n))uns(`the attribute ${n}`);err("AttributeError",`type object '${x.n}' has no attribute '${n}'`)}
 if(n=="__name__"&&(x instanceof Fn||x instanceof Nat))return x.n;if(n=="__doc__"&&x instanceof Fn)return x.doc??null;
 if(x instanceof Nat&&x.t){if(x.n=="dict"&&n=="fromkeys")return fn(n,"x/ v/?",(k,v)=>new Dict(arr(k).map(y=>[y,v??null])));if(x.n=="str"&&n=="maketrans")return fn(n,"x/ y/? z/?",maketrans);const M=METH[x.n];if(M&&Object.hasOwn(M,n)||x.n=="str"&&n=="format"||x.n=="dict"&&n=="update")return nat(n,(a,kw)=>{if(!a.length)err("TypeError",`unbound method ${x.n}.${n}() needs an argument`);if(!isinst(a[0],x))err("TypeError",`descriptor '${n}' for '${x.n}' objects doesn't apply to a '${typ(a[0])}' object`);return cur.call(getA(a[0],n),a.slice(1),kw)});if(/^__\w+__$/.test(n)||(MISS[x.n]||[]).includes(n))uns(`${x.n}.${n}`);err("AttributeError",`type object '${x.n}' has no attribute '${n}'`)}
 const t=typ(x),M=METH[t];
 if(M&&Object.hasOwn(M,n)){const [s,f]=M[n];const g=nat(n,(a,kw)=>f(x,...bind(t+"."+n,s,a,kw)));g.of=t;return g}
 if(t=="str"&&n=="format")return nat(n,(a,kw={})=>strFormat(x,a,kw));if(t=="dict"&&n=="update")return nat(n,(a,kw={})=>{if(a.length>1)err("TypeError",`update expected at most 1 argument, got ${a.length}`);fill(x,a[0],kw);return null});
 if(isNum(x)&&{real:1,imag:1}[n])return n=="real"?big(x):isInt(x)?0n:0;if(isInt(x)&&{numerator:1,denominator:1}[n])return n=="numerator"?big(x):1n;if(x instanceof Range&&{start:1,stop:1,step:1}[n])return n=="start"?x.a:n=="stop"?x.b:x.s;
 if(n=="__class__")return typeOf(x);if(/^__\w+__$/.test(n)||(MISS[t]||[]).includes(n))uns(`${t}.${n}`);
 err("AttributeError",`'${t}' object has no attribute '${n}'`)}
const MORE={math:"acosh asinh atanh erf erfc exp2 fma frexp gamma ldexp lgamma nextafter remainder sumprod ulp",random:"Random SystemRandom betavariate binomialvariate expovariate gammavariate getstate lognormvariate paretovariate randbytes setstate triangular vonmisesvariate weibullvariate",heapq:"merge",json:"dump load JSONEncoder JSONDecoder"};
/* the positions a slice covers */
const cover=(s,n)=>{const g=v=>v===null?null:isInt(v)?Number(big(v)):err("TypeError","slice indices must be integers or None or have an __index__ method");const st=g(s[2])??1;if(!st)err("ValueError","slice step cannot be zero");let a=g(s[0]),b=g(s[1]);const cl=(v,lo,hi)=>v<0?Math.max(v+n,lo):Math.min(v,hi);a=a===null?(st>0?0:n-1):cl(a,st>0?0:-1,st>0?n:n-1);b=b===null?(st>0?n:-1):cl(b,st>0?0:-1,st>0?n:n-1);const o=[];for(let i=a;st>0?i<b:i>b;i+=st)o.push(i);return {o,a,b,st}};
function slice(x,s){if(x instanceof Range){const n=Number(x.len),{a,b,st}=cover(s,n);return new Range(x.a+x.s*BigInt(a),x.a+x.s*BigInt(b),x.s*BigInt(st))}const q=typeof x=="string"?[...x]:x.raw||x.a,o=cover(s,q.length).o.map(i=>q[i]);return typeof x=="string"?o.join(""):x.w?watched(o,x.w):new x.constructor(o)}
function getI(x,i){
 if(Array.isArray(i)){if(typeof x=="string"||x instanceof List||x instanceof Tup||x instanceof Range)return slice(x,i);if(x instanceof Obj&&x.c.find("__getitem__"))uns("slices of your own classes");if(x instanceof Dict)err("KeyError","slice(...)");err("TypeError",`'${typ(x)}' object is not subscriptable`)}
 if(typeof x=="string"){const c=[...x];return c[idxOf(i,c.length,"string")]}if(x instanceof List)return x.a[idxOf(i,x.a.length,"list")];if(x instanceof Tup)return x.a[idxOf(i,x.a.length,"tuple")];if(x instanceof Range)return x.a+x.s*BigInt(idxOf(i,Number(x.len),"range object"));
 if(x instanceof Dict){const e=x.get(i);if(!e)kErr(i);return e[1]}if(x instanceof Obj&&x.c.find("__getitem__"))return cur.call(x.c.find("__getitem__"),[x,i]);if(x instanceof Nat&&x.t)return x;err("TypeError",`'${typ(x)}' object is not subscriptable`)}
function setI(o,i,v){
 if(o instanceof List){if(!Array.isArray(i)){if(isInt(i)){const k=Number(big(i));if(k>=o.a.length||k<-o.a.length)err("IndexError","list assignment index out of range")}o.a[idxOf(i,o.a.length,"list")]=v;return}
  const w=arr(v),c=cover(i,o.a.length);if(c.st==1){const t=o.a.splice(0);o.a.push(...t.slice(0,c.a),...w,...t.slice(Math.max(c.a,c.b)));return}if(w.length!=c.o.length)err("ValueError",`attempt to assign sequence of size ${w.length} to extended slice of size ${c.o.length}`);c.o.forEach((k,j)=>o.a[k]=w[j]);return}
 if(o instanceof Dict&&!Array.isArray(i)){o.set(i,v);return}if(o instanceof Obj&&o.c.find("__setitem__")){cur.call(o.c.find("__setitem__"),[o,i,v]);return}err("TypeError",`'${typ(o)}' object does not support item assignment`)}
function delI(o,i){
 if(o instanceof Dict){if(!o.del(i))kErr(i);return}if(o instanceof List){if(Array.isArray(i)){const d=new Set(cover(i,o.a.length).o),k=(o.raw||o.a).filter((_,j)=>!d.has(j));o.a.length=0;k.forEach(x=>o.a.push(x));return}if(isInt(i)){const k=Number(big(i));if(k>=o.a.length||k<-o.a.length)err("IndexError","list assignment index out of range")}o.a.splice(idxOf(i,o.a.length,"list"),1);return}
 if(o instanceof Obj&&o.c.find("__delitem__")){cur.call(o.c.find("__delitem__"),[o,i]);return}err("TypeError",`'${typ(o)}' object doesn't support item deletion`)}
/* x += y changes a list, set or dictionary in place. Anything else makes a new value */
function augment(o,x,y){if(x instanceof List&&o=="+"){for(const v of arr(y))x.a.push(v);return x}if(x instanceof List&&o=="*"){const r=bin("*",x,y).a;x.a.length=0;r.forEach(v=>x.a.push(v));return x}if(x instanceof PSet&&y instanceof PSet&&"|&-^".includes(o)){into(x,bin(o,x,y));return x}if(x instanceof Dict&&o=="|"){fill(x,y);return x}return bin(o,x,y,true)}

/* ---------- running the tree ---------- */
const DEEP=960;let cur=null;const BRK={},CON={};class Ret{constructor(v){this.v=v}}
class Env{constructor(up,fn){this.v=new Map();this.up=up;this.fn=fn;this.g=new Set();this.nl=new Set()}}
function assigned(b,s=new Set()){const tg=x=>{if(x.k=="name")s.add(x.n);else if(x.e&&Array.isArray(x.e))x.e.forEach(tg);else if(x.k=="star")tg(x.x)};for(const n of b){if(n.k=="assign")n.t.forEach(tg);if(n.k=="aug")tg(n.x);if(n.k=="for")tg(n.tg);if(n.k=="def"||n.k=="class")s.add(n.n);else if(n.k=="import"||n.k=="from")n.m.forEach(m=>s.add(m[1]));else{if(n.b)assigned(n.b,s);if(n.e&&Array.isArray(n.e)&&n.k!="expr")assigned(n.e,s);if(n.c&&n.k=="if")n.c.forEach(c=>assigned(c[1],s));if(n.h)n.h.forEach(h=>{if(h.as)s.add(h.as);assigned(h.b,s)});if(n.f&&Array.isArray(n.f))assigned(n.f,s)}}return s}
class Run{
 constructor(o){this.out=this.key="";this.mods=o.mods;this.inp=(o.input||"").split("\n");if(this.inp.at(-1)==="")this.inp.pop();this.echo=o.echo;this.steps=0;this.max=o.max||400000;this.depth=0;this.t0=Date.now();this.trace=o.trace?[]:null;this.line=0;this.glob=new Env(null);this.stack=[];this.rng=null;this.vals=o.vals?[]:null;this.trips=0;this.pin=o.pin?{...o.pin}:null}
 write(s){if(this.out.length>60000)stop("too much was printed, so the program was stopped");this.key+=s;this.out+=unmark(s)}
 tick(l){if(l)this.line=l;if(++this.steps>this.max||(this.steps%2000==0&&Date.now()-this.t0>3000))throw Object.assign(new PyErr("Stopped","this ran for too long, so it was stopped. Is there a loop that never ends?"),{hard:true})}
 snap(l){if(this.trace&&this.trace.length<600){const f=[["Main program",this.glob],...this.stack.map(e=>[e.fn+"()",e])].map(([n,e])=>[n,[...e.v].filter(([,v])=>!(v instanceof Fn||v instanceof Mod||v instanceof Cls||v instanceof Nat)).map(([k,v])=>[k,repr(v)])]);this.trace.push({line:l,out:this.out,f})}}
 look(n,e){for(let x=e;x;x=x.up){if(x.v.has(n))return x.v.get(n);if(x.cls)continue;if(x.loc?.has(n)&&!x.g.has(n)&&!x.nl.has(n))err("UnboundLocalError",`cannot access local variable '${n}' where it is not associated with a value`)}if(Object.hasOwn(BI,n))return BI[n];if(Object.hasOwn(EXC,n))return EXC[n];if(NOTHERE.has(n))uns(n);
  const near=[...this.names(e)].find(k=>k!=n&&(k.toLowerCase()==n.toLowerCase()||dist(k,n)==1&&n.length>2));err("NameError",`name '${n}' is not defined${near?`. Did you mean: '${near}'?`:""}`)}
 names(e){const s=new Set();for(let x=e;x;x=x.up)for(const k of x.v.keys())s.add(k);Object.keys(BI).forEach(k=>s.add(k));["True","False","None"].forEach(k=>s.add(k));return s}
 store(n,v,e){if(e.g.has(n))this.glob.v.set(n,v);else if(e.nl.has(n)){for(let x=e.up;x;x=x.up)if(x.up&&(x.v.has(n)||x.loc?.has(n))){x.v.set(n,v);return}err("SyntaxError",`no binding for nonlocal '${n}' found`)}else e.v.set(n,v)}
 put(t,v,e){if(t.k=="name")this.store(t.n,v,e);else if(t.k=="tuple"||t.k=="list"){const a=v instanceof Iter||v instanceof Obj?(()=>{const o=[],it=iter(v,`cannot unpack non-iterable ${typ(v)} object`),m=t.e.some(x=>x.k=="star")?1e6:t.e.length;for(let r;o.length<=m&&!(r=it.next()).done;)o.push(r.value);return o})():[...iter(v,`cannot unpack non-iterable ${typ(v)} object`)],st=t.e.findIndex(x=>x.k=="star");if(st>=0){const r=t.e.length-st-1;if(a.length<t.e.length-1)err("ValueError",`not enough values to unpack (expected at least ${t.e.length-1}, got ${a.length})`);t.e.forEach((x,i)=>i==st?this.put(x.x,new List(a.slice(st,a.length-r)),e):this.put(x,a[i<st?i:a.length-(t.e.length-i)],e))}else{if(a.length<t.e.length)err("ValueError",`not enough values to unpack (expected ${t.e.length}, got ${a.length})`);if(a.length>t.e.length)err("ValueError",`too many values to unpack (expected ${t.e.length})`);t.e.forEach((x,i)=>this.put(x,a[i],e))}}
  else if(t.k=="attr"){const o=this.ev(t.x,e);if(o instanceof Obj||o instanceof Cls)o.d.set(t.n,v);else err("AttributeError",`'${typ(o)}' object has no attribute '${t.n}'`)}
  else setI(this.ev(t.x,e),this.ev(t.i,e),v)}
 call(f,a,kw={}){
  if(f instanceof Bound)return this.call(f.f,[f.s,...a],kw);if(f instanceof Nat){this.tick();return f.f(a,kw)}
  if(f instanceof Cls){const o=new Obj(f);if(f.isA(EXC.BaseException))o.args=a;for(const m of ["__new__","__getattr__","__getattribute__","__setattr__","__slots__"])if(f.find(m)!==undefined)uns(`${m} in a class`);const i=f.find("__init__");if(i){const r=this.call(i,[o,...a],kw);if(r!==null)err("TypeError",`__init__() should return None, not '${typ(r)}'`)}else if(!f.isA(EXC.BaseException)&&(a.length||Object.keys(kw).length))err("TypeError",`${f.n}() takes no arguments`);return o}
  if(f instanceof Obj&&f.c.find("__call__"))return this.call(f.c.find("__call__"),[f,...a],kw);
  if(!(f instanceof Fn))err("TypeError",`'${typ(f)}' object is not callable`);
  if(this.depth>DEEP)err("RecursionError","maximum recursion depth exceeded");
  const e=new Env(f.env,f.n),P=f.a,left=Object.assign(Object.create(null),kw),pos=P.filter(p=>!p.star&&!p.ko),ks=P.find(p=>p.star=="**"),st=P.find(p=>p.star=="*"),miss=[],missK=[];
  pos.forEach((p,i)=>{const named=p.n in left&&!(p.po&&ks);if(i<a.length){if(named)err("TypeError",p.po?`${f.n}() got some positional-only arguments passed as keyword arguments: '${p.n}'`:`${f.n}() got multiple values for argument '${p.n}'`);e.v.set(p.n,a[i])}else if(named&&!p.po){e.v.set(p.n,left[p.n]);delete left[p.n]}else if(p.d)e.v.set(p.n,p.dv);else miss.push(p.n)});
  const and=l=>l.map((m,i)=>(i?i==l.length-1?l.length>2?", and ":" and ":", ":"")+`'${m}'`).join("");
  if(!st&&a.length>pos.length){const min=pos.filter(p=>!p.d).length;err("TypeError",`${f.n}() takes ${min<pos.length?`from ${min} to ${pos.length}`:pos.length} positional argument${pos.length==1&&min==pos.length?"":"s"} but ${a.length} ${a.length==1?"was":"were"} given`)}
  for(const p of P)if(p.ko){if(p.n in left){e.v.set(p.n,left[p.n]);delete left[p.n]}else if(p.d)e.v.set(p.n,p.dv);else missK.push(p.n)}
  const po=P.filter(p=>p.po&&p.n in left).map(p=>p.n);if(po.length&&!ks)err("TypeError",`${f.n}() got some positional-only arguments passed as keyword arguments: '${po.join(", ")}'`);
  if(!ks&&Object.keys(left).length)err("TypeError",`${f.n}() got an unexpected keyword argument '${Object.keys(left)[0]}'`);
  if(miss.length)err("TypeError",`${f.n}() missing ${miss.length} required positional argument${miss.length>1?"s":""}: ${and(miss)}`);if(missK.length)err("TypeError",`${f.n}() missing ${missK.length} required keyword-only argument${missK.length>1?"s":""}: ${and(missK)}`);
  if(st)e.v.set(st.n,new Tup(a.slice(pos.length)));if(ks)e.v.set(ks.n,new Dict(Object.entries(left)));
  this.tick();this.depth++;this.stack.push(e);const back=this.line;try{if(f.ex)return this.ev(f.b,e);e.loc=f.loc;const r=this.block(f.b,e);this.line=back;return r instanceof Ret?r.v:null}finally{this.depth--;this.stack.pop()}}
 ev(n,e){switch(n.k){
  case"num":case"str":case"const":return n.v;case"name":return this.look(n.n,e);
  case"fstr":return n.parts.map(p=>typeof p=="string"?p:(()=>{const v=this.ev(p.e,e),s=p.spec?p.spec.map(q=>typeof q=="string"?q:str(this.ev(q.e,e))).join(""):"";const w=p.r=="r"?repr(v):p.r=="a"?ascii(repr(v)):p.r=="s"?str(v):v;return fmt(w,s)})()).join("");
  case"list":return new List(this.items(n.e,e));case"tuple":return new Tup(this.items(n.e,e));case"set":return new PSet(this.items(n.e,e));case"dict":{const d=new Dict();for(const [k,v] of n.e)if(k===null){const m=this.ev(v,e);if(!(m instanceof Dict))err("TypeError",`'${typ(m)}' object is not a mapping`);fill(d,m)}else d.set(this.ev(k,e),this.ev(v,e));return d}case"walrus":{const v=this.ev(n.x,e);let q=e;while(q.comp)q=q.up;this.store(n.n,v,q);return v}
  case"or":{const x=this.ev(n.x,e);return truth(x)?x:this.ev(n.y,e)}case"and":{const x=this.ev(n.x,e);return truth(x)?this.ev(n.y,e):x}case"not":return !truth(this.ev(n.x,e));
  case"cmp":{let a=this.ev(n.x,e),r;for(const [o,y] of n.ops){const b=this.ev(y,e);r=compare(o,a,b);if(!truth(r))return r;a=b}return r}
  case"bin":return bin(n.o,this.ev(n.x,e),this.ev(n.y,e));case"un":{const x=this.ev(n.x,e),m={"-":"__neg__","+":"__pos__","~":"__invert__"}[n.o];if(x instanceof Obj&&x.c.find(m))return this.call(x.c.find(m),[x]);if(!isNum(x)||n.o=="~"&&!isInt(x))err("TypeError",`bad operand type for unary ${n.o}: '${typ(x)}'`);return n.o=="-"?(isInt(x)?-big(x):-x):n.o=="~"?~big(x):isInt(x)?big(x):x}
  case"tern":return truth(this.ev(n.c,e))?this.ev(n.x,e):this.ev(n.y,e);
  case"call":{if(n.f.k=="name"&&n.f.n=="super"&&!n.a.length){const m=this.stack.at(-1),s=m?.v.values().next().value;const c=e.up?.owner||e.owner;return new Super(s,c?.base)}
   const f=n.f.k=="attr"?this.attr(this.ev(n.f.x,e),n.f.n):this.ev(n.f,e),a=this.items(n.a,e),kw=Object.create(null),put=(k,v)=>{if(k in kw)err("TypeError",`${f instanceof Fn?"__main__.":""}${f.n||"function"}() got multiple values for keyword argument '${k}'`);kw[k]=v};for(const [k,v] of n.kw)if(k===null){const m=this.ev(v,e);if(!(m instanceof Dict))err("TypeError",`argument after ** must be a mapping, not ${typ(m)}`);for(const [q,w] of m.m.values()){if(typeof q!="string")err("TypeError","keywords must be strings");put(q,w)}}else{if(n.kw.some(z=>z[0]===k&&z[1]!==v))err("SyntaxError",`keyword argument repeated: ${k}`);put(k,this.ev(v,e))}this.line=n.line;return this.call(f,a,kw)}
  case"attr":return this.attr(this.ev(n.x,e),n.n);case"idx":return getI(this.ev(n.x,e),this.ev(n.i,e));case"slice":return [n.a,n.b,n.c].map(x=>x?this.ev(x,e):null);
  case"lambda":{const f=new Fn("<lambda>",n.a.map(p=>({...p,dv:p.d?this.ev(p.d,e):undefined})),n.body,e,true);return f}
  case"comp":{const c=new Env(e);c.comp=true;const first=iter(this.ev(n.g[0].it,e)),self=this;/* one value at a time, so a generator expression only does the work that is asked for */
   const go=function*(i){if(i==n.g.length){self.tick();yield n.kind=="dict"?[self.ev(n.e,c),self.ev(n.v,c)]:self.ev(n.e,c);return}const g=n.g[i];for(const x of i?iter(self.ev(g.it,c)):first){self.tick();self.trips++;self.put(g.tg,x,c);if(g.ifs.every(q=>truth(self.ev(q,c))))yield* go(i+1)}};
   const o=go(0);return n.kind=="list"?new List([...o]):n.kind=="set"?new PSet(o):n.kind=="dict"?new Dict(o):new Iter(o)}
  case"star":err("SyntaxError","can't use starred expression here")}}
 attr(x,n){if(x instanceof Super){const f=x.c?.find(n);if(f!==undefined)return f instanceof Fn?new Bound(x.s,f):f;if(n=="__init__")return nat("__init__",a=>{if(x.s instanceof Obj&&x.s.c.isA(EXC.BaseException))x.s.args=a;return null});err("AttributeError",`'super' object has no attribute '${n}'`)}return getA(x,n)}
 items(l,e){const o=[];for(const x of l)if(x.k=="star"){for(const y of arr(this.ev(x.x,e)))o.push(y)}else o.push(this.ev(x,e));return o}
 block(b,e){for(const s of b){const r=this.st(s,e);if(r)return r}}
 st(s,e){this.tick(s.line);if(s.k!="def"&&s.k!="class")this.snap(s.line);switch(s.k){
  case"expr":this.ev(s.x,e);return;case"assign":{const v=this.ev(s.v,e);const pin=this.pin;for(const t of s.t)this.put(t,v,e);if(pin)for(const n of assigned([s]))if(Object.hasOwn(pin,n)&&e.v.has(n)){const w=pin[n];e.v.set(n,Array.isArray(w)?new List(w.slice()):typeof e.v.get(n)=="string"?String(w):typeof w=="number"?BigInt(w):w);delete pin[n]}return}
  case"aug":{const t=s.x;if(t.k=="name")this.store(t.n,augment(s.o,this.look(t.n,e),this.ev(s.y,e)),e);else{const o=this.ev(t.x,e);if(t.k=="attr"){const v=augment(s.o,this.attr(o,t.n),this.ev(s.y,e));this.put({k:"attr",x:{k:"const",v:o},n:t.n},v,e)}else{const i=this.ev(t.i,e);setI(o,i,augment(s.o,getI(o,i),this.ev(s.y,e)))}}return}
  case"if":for(const [c,b,l] of s.c){if(l){this.tick(l);this.snap(l)}if(truth(this.ev(c,e)))return this.block(b,e)}if(s.e)return this.block(s.e,e);return;
  case"while":for(let first=true;;first=false){this.tick(s.line);if(!first)this.snap(s.line);if(!truth(this.ev(s.c,e)))break;this.trips++;const r=this.block(s.b,e);if(r===BRK)return;if(r&&r!==CON)return r}if(s.e)return this.block(s.e,e);return;
  case"for":{const it=iter(this.ev(s.it,e));let first=true;for(const x of it){this.tick(s.line);if(!first)this.snap(s.line);first=false;this.trips++;this.put(s.tg,x,e);const r=this.block(s.b,e);if(r===BRK)return;if(r&&r!==CON)return r}if(s.e)return this.block(s.e,e);return}
  case"break":return BRK;case"continue":return CON;case"pass":return;case"return":return new Ret(s.x?this.ev(s.x,e):null);
  case"def":{const f=new Fn(s.n,s.a.map(p=>({...p,dv:p.d?this.ev(p.d,e):undefined})),s.b,e);const d=assigned(s.b);s.b.forEach(function g(x){if(x.k=="global"||x.k=="nonlocal")x.n.forEach(n=>d.delete(n))});f.loc=d;const d0=s.b[0];f.doc=d0?.k=="expr"&&d0.x.k=="str"?d0.x.v:null;this.store(s.n,f,e);return}
  case"class":{let base=s.base?this.ev(s.base,e):null;if(base===OBJECT)base=null;if(base instanceof Nat&&base.t)uns(`classes built on ${base.n}`);if(base&&!(base instanceof Cls))err("TypeError","a class can only be built on another class");const c=new Env(e);c.cls=true;const k=new Cls(s.n,base,c.v);k.user=true;c.owner=k;this.block(s.b,c);this.store(s.n,k,e);return}
  case"global":s.n.forEach(n=>e.g.add(n));return;case"nonlocal":s.n.forEach(n=>e.nl.add(n));return;
  case"import":for(const [n,as] of s.m)this.store(as,this.mod(n),e);return;case"from":{const m=this.mod(s.f);for(const [n,as] of s.m){if(!Object.hasOwn(m.d,n)){if((MORE[s.f]||"").split(" ").includes(n))uns(`${s.f}.${n}`);err("ImportError",`cannot import name '${n}' from '${s.f}'`)};this.store(as,m.d[n],e)}return}
  case"del":{const go=t=>{if(t.k=="tuple"||t.k=="list")t.e.forEach(go);else if(t.k=="name"){const E=e.g.has(t.n)?this.glob:e;if(!E.v.delete(t.n)){if(E.fn)err("UnboundLocalError",`cannot access local variable '${t.n}' where it is not associated with a value`);err("NameError",`name '${t.n}' is not defined`)}}else if(t.k=="idx")delI(this.ev(t.x,e),this.ev(t.i,e));else if(t.k=="attr"){const o=this.ev(t.x,e);if(!(o instanceof Obj||o instanceof Cls)||!o.d.delete(t.n))err("AttributeError",`'${typ(o)}' object has no attribute '${t.n}'`)}else err("SyntaxError","cannot delete that",s.line)};go(s.x);return}
  case"assert":if(!truth(this.ev(s.x,e)))err("AssertionError",s.m?str(this.ev(s.m,e)):"");return;
  case"raise":{if(!s.x){if(this.now){this.now.line=this.now.line||s.line;throw this.now}err("RuntimeError","No active exception to reraise")}let x=this.ev(s.x,e);if(x instanceof Cls)x=this.call(x,[]);if(!(x instanceof Obj&&x.c.isA(EXC.BaseException)))err("TypeError","exceptions must derive from BaseException");const E=new PyErr(x.c.n,str(x),s.line);E.obj=x;if(s.from)this.ev(s.from,e);throw E}
  case"try":{let r,fail=null,ok=false;const was=this.now;
   try{try{r=this.block(s.b,e);ok=true}catch(x){if(x instanceof RangeError&&!/BigInt/.test(x.message))x=new PyErr("RecursionError","maximum recursion depth exceeded");if(!(x instanceof PyErr)||x.hard)throw x;x.line=x.line||this.line;const c=x.obj?x.obj.c:EXC[x.type]||EXC.Exception;
     const h=s.h.find(h=>{if(!h.x)return true;const t=this.ev(h.x,e);return (t instanceof Tup?t.a:[t]).some(k=>k instanceof Cls&&k.isA(EXC.BaseException)?c.isA(k):err("TypeError","catching classes that do not inherit from BaseException is not allowed"))});if(!h)throw x;
     if(!x.obj){x.obj=new Obj(c);x.obj.args=x.arg!==undefined?[x.arg]:x.message?[x.message]:[]}if(h.as)this.store(h.as,x.obj,e);this.now=x;try{r=this.block(h.b,e)}finally{this.now=was;if(h.as)e.v.delete(h.as)}}
    if(ok&&!r&&s.e)r=this.block(s.e,e)}catch(x){if(x instanceof PyErr&&!x.hard)x.line=x.line||this.line;fail=x}
   if(s.f&&!fail?.hard){const f=this.block(s.f,e);if(f)return f}if(fail)throw fail;return r}}}
 mod(n){const x=this.mods&&this.mods[n];if(x)return new Mod(n,Object.fromEntries(Object.entries(x).map(([k,f])=>[k,nat(k,a=>{const v=f(...a.map(y=>typeof y=="bigint"?Number(y):y));return v===undefined?null:v})])));if(!Object.hasOwn(MODS,n)){if(STD.has(n.split(".")[0]))uns(`the module ${n}. It has math, random, json and heapq`);err("ModuleNotFoundError",`No module named '${n}'`)}return new Mod(n,MODS[n]())}
}
class Super{constructor(s,c){this.s=s;this.c=c}}
function dist(a,b){if(Math.abs(a.length-b.length)>1)return 9;const d=[...Array(a.length+1).keys()];for(let j=1;j<=b.length;j++){let p=d[0];d[0]=j;for(let i=1;i<=a.length;i++){const t=d[i];d[i]=Math.min(d[i]+1,d[i-1]+1,p+(a[i-1]!=b[j-1]));p=t}}return d[a.length]}
const HINT={NameError:"Python doesn't know this name. Check the spelling, and that the line that makes it runs first. Text needs quotes.",SyntaxError:"Python couldn't read this line. Look for a missing colon, bracket or quote, here or on the line above.",IndentationError:"Check the spaces at the start of the line. Lines in the same block need the same number, usually 4.",TypeError:"Two kinds of value don't fit together here. str() turns a value into text, and int() turns text into a number.",ValueError:"The kind of value is right, but this one can't be used.",IndexError:"That position doesn't exist. The first item is at 0, so the last is at length minus 1.",KeyError:"The dictionary has no such key. Check with 'in', or use .get().",ZeroDivisionError:"Something was divided by zero. Check the number first.",AttributeError:"This kind of value doesn't have that. Check the spelling after the dot.",RecursionError:"A function keeps calling itself. Does it have a case where it stops? This page can also stop sooner than Python on a computer, which allows about 1,000 calls inside each other.",Unsupported:"Your code may be right. This page has only the parts of Python that the lessons use.",JSONDecodeError:"The text isn't valid JSON. The message says where reading stopped.",Stopped:"Check that something in the loop changes its condition."};
/* o.watch: names with ready lists whose looks are counted, in looks */
function run(src,o={}){const r=new Run(o),was=cur,w={n:0};for(const k in o.watch||{})r.glob.v.set(k,watched(o.watch[k],w));cur=r;open_.length=0;let e=null;try{const tree=parse(src);r.block(tree,r.glob)}catch(x){if(x instanceof RangeError&&!/BigInt/.test(x.message))x=new PyErr("RecursionError","maximum recursion depth exceeded");if(x.end)return {out:r.out,key:r.key,err:null,trace:r.trace,get:()=>undefined};if(!(x instanceof PyErr))x=Object.assign(new PyErr("Unsupported","this small Python can't run that line. It may work in the Python you install on a computer"),{hard:true});e={type:x.type,msg:x.message,line:x.line||r.line,hint:x.obj&&!EXC[x.type]&&!HINT[x.type]||x.type=="Stopped"&&!/loop/.test(x.message)?"":HINT[x.type]||""}}finally{cur=was}
 return {out:r.out,key:r.key,vals:r.vals,trips:r.trips,looks:w.n,err:e,trace:r.trace,get:(n,k)=>{const v=r.glob.v.get(n);return v===undefined?undefined:k?marked(()=>repr(v)):repr(v)}}}

/* ---------- the editor ---------- */
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const errText=e=>e.type=="Stopped"?`Stopped at line ${e.line}: ${e.msg}`:e.type=="Unsupported"?`Line ${e.line}\nNot available here: ${e.msg}`:`Line ${e.line}\n${e.type}${e.msg?": "+e.msg:""}`;
let uid=0;
function mount(el,o={}){const id="py"+(++uid);
 el.classList.add("pyed");el.innerHTML=`<label for="${id}">${esc(o.label||"Your code")}</label><textarea id="${id}" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" rows="${o.rows||8}"></textarea>${o.input!=null?`<label for="${id}i">Input: what you'd type when the program asks, one answer per line</label><textarea id="${id}i" class="pyin" rows="2"></textarea>`:""}<div class="row"><button type="button" ${o.quiet?"":'class="primary" '}data-a="run">Run</button>${o.run?"":'<button type="button" data-a="step">Run step by step</button>'}<button type="button" data-a="reset">${esc(o.resetLabel||"Put the example back")}</button></div><div class="pytr" hidden></div><pre class="pyout" aria-live="polite"></pre><div class="pyhint" aria-live="polite"></div>`;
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
/* Is a result the one a check wants? key is the same result with marks around real dictionaries and sets. Their order inside {...} is free; everything else, also text with curly brackets, must match exactly. */
const braces=(t,i)=>{const L=[];let o="";const close={"[":"]","(":")"},st=[];
 for(;i<t.length;i++){const c=t[i];
  if(c=="'"||c=='"'){let j=i+1;while(j<t.length&&t[j]!=c)j+=t[j]=="\\"?2:1;if(j>=t.length)return null;o+=t.slice(i,j+1);i=j}
  else if(c=="{"){const g=braces(t,i+1);if(!g)return null;o+=g[0];i=g[1]}
  else if(c=="}"){if(st.length)return null;if(o.trim()||L.length)L.push(o.trim());return["{"+L.sort().join(", ")+"}",i]}
  else if(c==","&&!st.length){L.push(o.trim());o=""}
  else{if(close[c])st.push(close[c]);else if(c==st.at(-1))st.pop();o+=c}}
 return null};
const same=(got,want,key)=>{if(got===want)return true;if(!key||!key.includes(M1))return false;let i=0;
 for(const p of key.split(M1)){const [a,b]=p.includes(M2)?p.split(M2):["",p];
  if(a&&want.startsWith(a,i))i+=a.length;
  else if(a){const w=want[i]=="{"&&braces(want,i+1),g=a[0]=="{"&&braces(a,1);if(!w||!g||g[0]!==w[0])return false;i=w[1]+1}
  if(!want.startsWith(b,i))return false;i+=b.length}
 return i==want.length};
/* For checks. kind describes a printed value: what it is, and what's in it. 99 and 99.0 count as the same number, but the text "99" and True don't. The order inside dictionaries and sets is free. */
function kind(x,up=[]){if(up.length>40||up.includes(x))return "...";const k=y=>kind(y,[...up,x]);if(typeof x=="boolean")return x?"True":"False";if(typeof x=="bigint")return "n"+x;if(typeof x=="number")return "n"+(Number.isInteger(x)?BigInt(x):x);if(typeof x=="string")return "s"+JSON.stringify(x);if(x instanceof List)return "["+x.a.map(k).join()+"]";if(x instanceof Tup)return "("+x.a.map(k).join()+")";
 if(x instanceof Dict)return "{"+[...x.m.values()].map(([a,b])=>k(a)+":"+k(b)).sort().join()+"}";if(x instanceof PSet)return "<"+x.vals().map(k).sort().join()+">";return typ(x)+" "+unmark(str(x))}
/* did two runs print the same values? */
const alike=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const WHAT={s:"text",n:"a number",T:"True or False",F:"True or False","[":"a list","(":"a tuple","{":"a dictionary","<":"a set"};
/* why a result that looks right isn't: the first value of another kind */
const kinds=(a,b)=>{for(let i=0;i<b.length;i++)for(let j=0;j<b[i].length;j++){const x=a?.[i]?.[j],y=b[i][j];if(x!==y){const p=WHAT[x?.[0]],q=WHAT[y[0]];return p&&q&&p!=q?`It looks the same, but it's ${p} and not ${q}.`:"It looks the same, but a value inside it is of another kind, for example text and not a number."}}return ""};
/* new values for the exercise checks, so that a ready-made list of answers doesn't pass */
const rnd=(()=>{const int=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[int(0,a.length-1)],many=(n,f)=>Array.from({length:n},(_,i)=>f(i)),mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=int(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};return{int,pick,many,mix}})();
window.PY={same,alike,kinds,rnd,run,tokens,parse,mount,KW};
}

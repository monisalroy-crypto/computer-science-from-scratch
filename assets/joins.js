/* A picture of a database join: two tables with their matching columns facing each other, and one line for each row of the result.
   JOINS.draw(element, {left, right, lines, label}). A table is {name, cols:[[title,width]...], rows:[[...]...], ghost}.
   The matching column is the last one on the left and the first one on the right. ghost adds a row of NULLs, for rows with no partner.
   A line is [left row, right row, number]. at says how far along the line the number stands, from 0 (left) to 1 (right). Rows that no line touches are crossed out, unless off is false. */
window.JOINS=(()=>{
const W=320,H=32,TOP=52,GROUP=["foundations","connected","thinking","system","building"],esc=SITE.esc;
const colour=v=>v==null?"":GROUP[(v-1)%GROUP.length];
const draw=(el,{left,right,lines,label,off=true,at=.84})=>{
 const wide=t=>t.cols.reduce((a,c)=>a+c[1],0),lw=wide(left),rx=W-wide(right);
 const y=i=>TOP+i*H+H/2,tall=Math.max(...[left,right].map(t=>t.rows.length+(t.ghost?1:0)));
 const table=(t,x0,side)=>{
  const key=side?0:t.cols.length-1,used=i=>lines.some(l=>l[side]==i);let x=x0,o=`<text class="h" x="${x0}" y="16">${esc(t.name)}</text>`;
  const xs=t.cols.map(([c,w])=>{const a=x;x+=w;o+=`<text class="c" x="${a+w/2}" y="42">${esc(c)}</text>`;return[a,w]});
  [...t.rows,...(t.ghost?[t.cols.map(()=>null)]:[])].forEach((r,i)=>{const ghost=i==t.rows.length,out=off&&!ghost&&!used(i);
   xs.forEach(([a,w],j)=>{const v=r[j],k=j==key&&v!=null;
    o+=`<g class="${ghost?"ghost":""}${k?" key":""}${out?" out":""}"${k?` data-group="${colour(v)}"`:""}><rect x="${a}" y="${TOP+i*H}" width="${w}" height="${H}"/><text x="${a+w/2}" y="${y(i)+5}">${v==null?"NULL":esc(String(v))}</text></g>`})});
  return o};
 const a=lw,b=rx;
 el.innerHTML=`<svg class="jp" viewBox="0 0 ${W} ${TOP+tall*H+4}" role="img" aria-label="${esc(label)}">${table(left,0,0)}${table(right,rx,1)}${lines.map(([l,r])=>`<line x1="${a}" y1="${y(l)}" x2="${b}" y2="${y(r)}"/>`).join("")}${lines.map(([l,r,n])=>{if(n==null)return"";const f=at,x=a+(b-a)*f,yy=y(l)+(y(r)-y(l))*f;return `<circle cx="${x}" cy="${yy}" r="10"/><text class="n" x="${x}" y="${yy+5}">${n}</text>`}).join("")}</svg>`};
return{draw,colour}})();

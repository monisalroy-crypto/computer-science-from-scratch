/* Floating "All lessons" button that stays on screen while scrolling */
(function(){
if(document.getElementById("homeFab"))return;
const css=document.createElement("style");
css.textContent=`#homeFab{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));z-index:60;display:flex;gap:8px;transition:opacity .2s,transform .2s}
#homeFab.hide:not(:focus-within){opacity:0;transform:translateY(12px);pointer-events:none}
#homeFab a,#homeFab button{display:inline-flex;align-items:center;gap:6px;min-height:48px;padding:0 16px;border-radius:999px;font:600 15px Inter,system-ui,sans-serif;text-decoration:none;box-shadow:0 4px 14px rgba(0,0,0,.25);cursor:pointer}
#homeFab a{background:#1240e0;color:#fff;border:2px solid #fff}
#homeFab button{background:#fff;color:#0b0d14;border:2px solid #1240e0;padding:0 14px}
#homeFab a:hover{background:#0d32b8}#homeFab a:focus-visible,#homeFab button:focus-visible{outline:3px solid #0b0d14;outline-offset:2px}
#homeFab svg{width:20px;height:20px;flex:none}
@media print{#homeFab{display:none}}`;
document.head.appendChild(css);
const w=document.createElement("div");w.id="homeFab";w.setAttribute("role","navigation");w.setAttribute("aria-label","Page shortcuts");w.className="hide";
w.innerHTML='<button type="button" aria-label="Back to top of page">↑<span style="position:absolute;left:-9999px">Top</span></button><button type="button" data-find aria-label="Search all lessons"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg></button><a href="index.html" aria-label="All lessons (home page)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/></svg>All lessons</a>';
document.body.appendChild(w);
w.querySelector("button").addEventListener("click",()=>{window.scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})});
const els=[...document.body.children].filter(e=>!/^(SCRIPT|STYLE)$/.test(e.tagName)&&e!==w);const last=els[els.length-1];if(last){const pb=parseFloat(getComputedStyle(last).paddingBottom)||0;last.style.paddingBottom=(pb+72)+"px"}
const upd=()=>w.classList.toggle("hide",window.scrollY<250);
addEventListener("scroll",upd,{passive:true});upd();
})();

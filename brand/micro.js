/* Small touches shared by the layout apps: hold to delete, gliding switches, checks that pop,
   sheets and pop-ups that open from where you tapped, plan pages that fade in, a refresh bar.
   Load it last, with one script tag. It only adds to the page: if it fails, every button works as before.
   Rule: never animate a tape number, a map or anything someone reads a measurement from. */
(function(){
'use strict';
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const still=()=>calm.matches||!Element.prototype.animate;
const ES=()=>{ try{ return LANG==='es'; }catch(e){ return false; } };
const OUT='cubic-bezier(.2,.8,.2,1)';
const css=document.createElement('style'); css.id='microcss'; css.textContent=`
.holdb{position:relative!important;overflow:hidden!important;isolation:isolate;touch-action:manipulation;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.holdb::before{content:"";position:absolute;inset:0;z-index:-1;background:#d9483b;opacity:.38;transform:scaleX(0);transform-origin:0 50%;transition:transform .22s ease-out;pointer-events:none}
.holdb.holding::before{transform:scaleX(1);transition:transform .7s linear}
.mglide{position:relative}
nav.tabs.mglide{position:fixed}
@media (min-width:721px){nav.tabs.mglide{position:relative}}
.mglide>button,.mglide>a{position:relative;z-index:1}
.mglide>button[aria-pressed="true"]{background:transparent!important;box-shadow:none!important}
nav.tabs.mglide>a[aria-current="page"] svg{background:transparent!important}
.mpill{position:absolute;z-index:0;pointer-events:none}
.seg button,nav.tabs a svg{transition:transform .12s ease,color .2s!important}
img.mskel{background:linear-gradient(100deg,#e9eee6 35%,#f8faf6 50%,#e9eee6 65%) 0 0/220% 100%!important;animation:mshim 1.3s linear infinite}
@keyframes mshim{from{background-position:120% 0}to{background-position:-100% 0}}
.mbusy{position:relative!important;overflow:hidden!important}
.mbusy::after{content:"";position:absolute;left:0;bottom:0;height:4px;width:40%;border-radius:4px;background:var(--brand,#86C53F);animation:mbusy .9s ease-in-out infinite alternate}
@keyframes mbusy{from{left:0}to{left:60%}}
@media (prefers-reduced-motion:reduce){img.mskel{animation:none}.mbusy::after{animation:none;width:100%}.seg button,nav.tabs a svg{transition:none!important}}
`; document.head.appendChild(css);

/* ---------- 1. Hold to delete ----------
   n = how many taps the button's own code wants before it acts (2 = it asks "Sure?" first).
   ask = its own code deletes on the first tap, so a keyboard press gets a yes/no question. */
const HOLD=[
  ['#clearDone,#remClear,#grRm,#moaRm,[data-rdel],[data-ndel]',2],
  ['#scClear,#scPDel',1],
  ['#vReset,#offClear,#sDel,[data-clr],[data-ddel],#cpList [data-del]',1,'ask']];
const ALL=HOLD.map(h=>h[0]).join(','), MS_HOLD=700;
const rule=b=>HOLD.find(h=>b.matches(h[0]));
let cur=null, pass=false;
const hint=()=>{ if(window.appToast) appToast(ES()?'Mantén presionado para borrar':'Press and hold to delete'); };
function letGo(){ if(!cur) return; clearTimeout(cur.t); cur.b.classList.remove('holding'); cur=null; }
function fire(b){ const [,n]=rule(b), ask=window.confirm; pass=true; window.confirm=()=>true;   // the hold was the yes
  try{ for(let i=0;i<n;i++) if(b.isConnected) b.click(); } finally{ window.confirm=ask; pass=false; }
  try{ navigator.vibrate&&navigator.vibrate([12,40,18]); }catch(e){} }
document.addEventListener('pointerdown',e=>{ const b=e.target.closest&&e.target.closest(ALL); letGo(); if(!b||b.disabled||!e.isPrimary||e.button>0) return;
  b.classList.add('holdb'); void b.offsetWidth; b.classList.add('holding');
  cur={b,x:e.clientX,y:e.clientY,id:e.pointerId,t:setTimeout(()=>{ const c=cur; letGo(); if(c&&c.b.isConnected) fire(c.b); },MS_HOLD)}; },true);
document.addEventListener('pointermove',e=>{ if(cur&&e.pointerId===cur.id&&Math.hypot(e.clientX-cur.x,e.clientY-cur.y)>16) letGo(); },true);
document.addEventListener('pointerup',e=>{ if(cur&&e.pointerId===cur.id){ letGo(); hint(); } },true);
document.addEventListener('pointercancel',letGo,true);
addEventListener('blur',letGo);   // a real scroll sends pointercancel
document.addEventListener('contextmenu',e=>{ if(e.target.closest&&e.target.closest(ALL)) e.preventDefault(); },true);
document.addEventListener('click',e=>{ if(pass||!e.isTrusted) return; const b=e.target.closest&&e.target.closest(ALL); if(!b) return;
  if(e.detail>0){ e.preventDefault(); e.stopImmediatePropagation(); return; }              // a finger or mouse has to hold
  if(rule(b)[2]&&!confirm(b.textContent.trim()+'?')){ e.preventDefault(); e.stopImmediatePropagation(); } },true); // keyboard

/* ---------- 2. Switches glide: the front edge goes first, the back catches up ---------- */
const boxIn=(el,p)=>{ const a=el.getBoundingClientRect(), b=p.getBoundingClientRect(); return {l:a.left-b.left-p.clientLeft+p.scrollLeft,t:a.top-b.top-p.clientTop+p.scrollTop,w:a.width,h:a.height}; };
function glide(p,from,el){ const to=boxIn(el,p); if(!from.w||!to.w||Math.abs(from.l-to.l)<2||Math.abs(from.t-to.t)>4) return;
  const s=getComputedStyle(el), i=document.createElement('i'); if(p._pill){ p._pill.remove(); }
  i.className='mpill'; i.style.cssText=`top:${to.t}px;height:${to.h}px;left:${to.l}px;width:${to.w}px;background:${s.backgroundColor};border-radius:${s.borderRadius}`;
  p._pill=i; p.classList.add('mglide'); p.appendChild(i);
  const l=Math.min(from.l,to.l), r=Math.max(from.l+from.w,to.l+to.w);
  const a=i.animate([{left:from.l+'px',width:from.w+'px',easing:'ease-out'},{left:l+'px',width:(r-l)+'px',offset:.45,easing:OUT},{left:to.l+'px',width:to.w+'px'}],{duration:260});
  const end=()=>{ i.remove(); if(p._pill===i){ p._pill=null; p.classList.remove('mglide'); } }; a.onfinish=a.oncancel=end; }
let navFrom=null;
document.addEventListener('click',e=>{ if(still()||!e.target.closest) return;
  const b=e.target.closest('.seg button,.hpv3 button'); if(b){ const p=b.parentElement, was=p.querySelector(':scope>button[aria-pressed="true"]'); if(!was||was===b) return; const f=boxIn(was,p);
    requestAnimationFrame(()=>{ const now=p.isConnected&&p.querySelector(':scope>button[aria-pressed="true"]'); if(now) glide(p,f,now); }); return; }
  const a=e.target.closest('nav.tabs a'); if(a){ const p=a.closest('nav.tabs'), was=p.querySelector('a[aria-current="page"] svg'); navFrom=was&&!a.contains(was)?{p,f:boxIn(was,p)}:null; } },true);
addEventListener('hashchange',()=>{ const n=navFrom; navFrom=null; if(!n||still()) return; const now=n.p.querySelector('a[aria-current="page"] svg'); if(now) glide(n.p,n.f,now); });

/* ---------- 3. Checks pop and draw themselves ---------- */
function pop(el){ if(!el||still()) return; el.animate([{scale:.72},{scale:1.16,offset:.55},{scale:1}],{duration:260,easing:'ease-out'});
  const p=el.querySelector&&el.querySelector('svg path'); if(p&&p.getTotalLength){ const n=p.getTotalLength(); p.animate([{strokeDasharray:n,strokeDashoffset:n},{strokeDasharray:n,strokeDashoffset:0}],{duration:240,easing:'ease-out'}); } }
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-done],[data-cyc]'); if(!b) return;
  const k=b.hasAttribute('data-done')?'data-done':'data-cyc', v=b.getAttribute(k), box=b.closest('section,.card')||document;
  requestAnimationFrame(()=>{ const n=[...box.querySelectorAll('['+k+']')].find(x=>x.getAttribute(k)===v); if(n&&(k==='data-cyc'||n.getAttribute('aria-pressed')==='true')) pop(n); }); },true);
document.addEventListener('change',e=>{ const k=e.target.dataset&&e.target.dataset.vk; if(k&&e.target.checked) requestAnimationFrame(()=>pop([...document.querySelectorAll('input[data-vk]')].find(x=>x.dataset.vk===k))); },true);

/* ---------- 4. Things open from where you tapped ---------- */
let tap={x:0,y:0,t:0};
document.addEventListener('pointerdown',e=>{ tap={x:e.clientX,y:e.clientY,t:Date.now()}; },true);
function openUp(el){ if(still()) return;
  if(el.matches('.bubble')&&getComputedStyle(el).position==='fixed'||el.matches('.bdpick')){ el.animate([{translate:'0 36px',opacity:.3},{translate:'0 0',opacity:1}],{duration:220,easing:OUT}); return; } // sheet from the bottom
  const r=el.getBoundingClientRect(), near=Date.now()-tap.t<1500, o=near?`${tap.x-r.left}px ${tap.y-r.top}px`:'50% 50%';
  el.animate([{transformOrigin:o,scale:.9,opacity:0},{transformOrigin:o,scale:1,opacity:1}],{duration:220,easing:OUT}); }
const mo=new MutationObserver(rs=>{ const seen=new Set(); rs.forEach(r=>{ if(seen.has(r.target)) return; seen.add(r.target); if(r.oldValue!==null&&!r.target.hidden) openUp(r.target); }); });
document.querySelectorAll('.bubble,.viewer,.bdpick').forEach(el=>mo.observe(el,{attributes:true,attributeFilter:['hidden'],attributeOldValue:true}));
new MutationObserver(rs=>rs.forEach(r=>r.addedNodes.forEach(n=>{ if(n.classList&&n.classList.contains('scview')) openUp(n); }))).observe(document.body,{childList:true});
let sum=null;
document.addEventListener('click',e=>{ const s=e.target.closest&&e.target.closest('summary'); sum=s?s.parentElement:null; },true);
document.addEventListener('toggle',e=>{ const d=e.target; if(d!==sum) return; sum=null; if(!d.open||still()) return;
  [...d.children].forEach(c=>{ if(c.tagName!=='SUMMARY') c.animate([{opacity:0,translate:'0 -8px'},{opacity:1,translate:'0 0'}],{duration:200,easing:OUT}); }); },true);

/* ---------- 5. Plan pages: shimmer while loading, then fade in ---------- */
const body=document.getElementById('vBody');
if(body){ const mark=im=>{ if(im.complete) return; setTimeout(()=>{ if(!im.complete&&im.isConnected) im.classList.add('mskel'); },120); };
  new MutationObserver(rs=>rs.forEach(r=>r.addedNodes.forEach(n=>{ if(n.nodeType===1){ if(n.tagName==='IMG') mark(n); n.querySelectorAll('img').forEach(mark); } }))).observe(body,{childList:true});
  const done=e=>{ const im=e.target; if(im.tagName!=='IMG'||!im.classList.contains('mskel')) return; im.classList.remove('mskel'); if(e.type==='load'&&!still()) im.animate([{opacity:.2},{}],{duration:260,easing:'ease-out'}); };
  body.addEventListener('load',done,true); body.addEventListener('error',done,true); }

/* ---------- 6. Weather refresh shows it is working ---------- */
const wx=document.getElementById('wxRef');
if(wx){ const s=()=>wx.classList.toggle('mbusy',wx.disabled); new MutationObserver(s).observe(wx,{attributes:true,attributeFilter:['disabled']}); s(); }
})();

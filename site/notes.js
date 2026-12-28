// Page notes: Comment and Draw on any part of a page. See README.md beside this file.
(()=>{if(document.querySelector('page-notes'))return;
const me=document.currentScript,phoneSrc=me?.dataset.phone,lift=me?.dataset.lift||0;
const I={note:'<path d="M17.74,30,16,29l4-7h6a2,2,0,0,0,2-2V8a2,2,0,0,0-2-2H6A2,2,0,0,0,4,8V20a2,2,0,0,0,2,2h9v2H6a4,4,0,0,1-4-4V8A4,4,0,0,1,6,4H26a4,4,0,0,1,4,4V20a4,4,0,0,1-4,4H21.16Z"/><path d="M17 9 15 9 15 13 11 13 11 15 15 15 15 19 17 19 17 15 21 15 21 13 17 13 17 9z"/>',
pen:'<path d="M27.3069,6.1069,30,3.4141,28.5859,2,25.8931,4.6929,24.8,3.6a1.9328,1.9328,0,0,0-2.8,0L4,21.6V28h6.4l18-18a1.9329,1.9329,0,0,0,0-2.8ZM9.6,26H6V22.4L23.4,5,27,8.6Z"/><path d="M8.136 7.5H18.864V9.5H8.136z" transform="rotate(-45 13.5 8.5)"/>',
mobile:'<path d="M22,4H10A2.002,2.002,0,0,0,8,6V28a2.0023,2.0023,0,0,0,2,2H22a2.0027,2.0027,0,0,0,2-2V6A2.0023,2.0023,0,0,0,22,4Zm0,2,0,2H10V6ZM10,28V10H22l0,18Z"/>',
undo:'<path d="M20,10H7.8149l3.5874-3.5859L10,5,4,11,10,17l1.4023-1.4146L7.8179,12H20a6,6,0,0,1,0,12H12v2h8a8,8,0,0,0,0-16Z"/>',
close:'<path d="M17.4141 16 24 9.4141 22.5859 8 16 14.5859 9.4143 8 8 9.4141 14.5859 16 8 22.5859 9.4143 24 16 17.4141 22.5859 24 24 22.5859 17.4141 16z"/>'};
const b=(k,i,t)=>`<button data-k="${k}">${i?`<svg width="20" height="20" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">${I[i]}</svg>`:''}<span>${t}</span></button>`;
const host=document.createElement('page-notes');host.setAttribute('popover','manual');host.setAttribute('data-uncommentable','');host.style.cssText='all:initial;position:fixed;inset:0;width:100%;height:100%;margin:0;padding:0;border:0;background:none;overflow:visible;pointer-events:none;color-scheme:light';
const r=host.attachShadow({mode:'open'});r.innerHTML=`<style>
*{box-sizing:border-box}[hidden]{display:none!important}
.ink,.hit,.phone{position:fixed;inset:0;width:100%;height:100%}.ink{overflow:visible;pointer-events:none}.hit{pointer-events:auto;touch-action:none;cursor:crosshair}
.ink path{fill:none;stroke-linecap:round;stroke-linejoin:round;stroke:#fff;stroke-width:8}.ink path+path{stroke:#0024E6;stroke-width:4}
.phone{pointer-events:auto;background:#F4F9FF;display:grid;place-items:center;padding-bottom:80px}iframe{width:390px;height:min(844px,calc(100vh - 104px));border:0;border-radius:24px;background:#fff;box-shadow:0 12px 32px rgb(0 18 107/.12)}
.bar{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:calc(16px + env(safe-area-inset-bottom));display:flex;gap:4px;padding:4px;border-radius:28px;background:#0A0F1E;color:#fff;font:700 16px/24px "Helvetica Neue",Helvetica,Arial,sans-serif;pointer-events:auto;box-shadow:0 8px 24px rgb(0 18 107/.16)}
button{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:8px;min-width:48px;height:48px;padding:0 14px;border-radius:24px;cursor:pointer;white-space:nowrap}button:hover{background:#56607A}button:focus-visible{outline:2px solid #8FC1FF;outline-offset:-4px}button[data-k=save]{background:#fff;color:#0A0F1E}button:disabled{opacity:.4;cursor:default}button:disabled:not([data-k=save]){background:none}
.say{align-self:center;padding:0 14px;font-weight:400}
@media(max-width:700px){.bar{bottom:calc(16px + ${+lift}px + env(safe-area-inset-bottom))}.idle span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}[data-k=phone]{display:none}.say{padding:0 8px 0 12px}button{padding:0 14px}}
</style><svg class="ink" aria-hidden="true"></svg><div class="phone" hidden></div><div class="hit" hidden></div>
<div class="bar" role="toolbar" aria-label="Notes on this page"></div>`;
document.body.append(host);const $=q=>r.querySelector(q),ink=$('.ink'),hit=$('.hit'),bar=$('.bar'),ph=$('.phone');
let mode='idle';const up=()=>{if(!host.showPopover)return;try{host.hidePopover()}catch{}host.showPopover()};up();
// Menus open in the top layer too, and close on any press outside them. So sit inside the open one, and above it.
document.addEventListener('toggle',()=>{const o=[...document.querySelectorAll('[popover]:popover-open')].filter(p=>p!==host&&p.popover==='auto').pop()||document.body;if(host.parentElement!==o&&mode!=='phone'){o.append(host);up()}},true);
let strokes=[],now=null,saved=[],store=null,talk=null,wait,show=true;
const spot=(x,y)=>{host.style.display='none';const e=document.elementFromPoint(x,y);host.style.display='';up();return e&&e!==document.documentElement?e:document.body};
// a drawing belongs to the block under it, so it stays in place when the page scrolls or changes width
const home=e=>e.closest('[data-note],[popover],li,section,header,footer,main')||document.body;
const path=e=>{const p=[];for(;e&&e!==document.body;e=e.parentElement){if(e.id&&document.querySelectorAll('#'+CSS.escape(e.id)).length===1){p.unshift('#'+CSS.escape(e.id));break}p.unshift(e.localName+':nth-of-type('+([...e.parentElement.children].filter(c=>c.localName===e.localName).indexOf(e)+1)+')')}return p.join('>')||'body'};
const name=e=>(e.getAttribute('aria-label')||e.querySelector('h1,h2,h3,h4')?.textContent||e.textContent||'Page').trim().replace(/\s+/g,' ').slice(0,80);
const line=p=>{const d='M'+p.map(q=>q.map(n=>n.toFixed(1)).join(' ')).join('L')+(p.length<2?'l.1 0':'');return[0,1].map(()=>{const n=document.createElementNS('http://www.w3.org/2000/svg','path');n.setAttribute('d',d);return n})};
let tick=0;const paint=()=>{if(tick)return;tick=requestAnimationFrame(()=>{tick=0;const out=[];
 if(show)for(const s of saved){let e;try{e=document.querySelector(s.path)}catch{}const q=e?.getBoundingClientRect();if(q?.width&&q.height&&Array.isArray(s.lines))for(const l of s.lines)out.push(...line(l.p.map((v,i)=>[q.x+v*q.width,q.y+l.q[i]*q.height])))}
 for(const s of now?[...strokes,now]:strokes)out.push(...line(s.map(([x,y])=>[x-scrollX,y-scrollY])));ink.replaceChildren(...out)})};
addEventListener('scroll',paint,{passive:true,capture:true});addEventListener('resize',paint);
const say=(t,ms=6000)=>{clearTimeout(wait);mode='say';hit.hidden=true;bar.className='bar';bar.innerHTML='<p class="say" role="status" style="margin:0 14px"></p>';bar.firstChild.textContent=t;wait=setTimeout(idle,ms)};
function idle(){clearTimeout(wait);mode='idle';hit.hidden=true;strokes=[];now=null;const ok=talk||store;bar.className='bar idle';bar.innerHTML=(talk?b('note','note','Comment'):'')+(store?b('draw','pen','Draw'):'')+(saved.length?b('eye','',show?'Hide drawings':'Show drawings').replace('<span>',`<b aria-hidden="true">${saved.length}</b><span>`):'')+(phoneSrc?b('phone','mobile','Phone'):'');bar.hidden=!bar.innerHTML;paint()}
const tool=(t,h)=>{clearTimeout(wait);hit.hidden=false;bar.className='bar';bar.innerHTML=h;up()};
const act={note(){mode='note';tool(0,'<span class="say">Tap the part to comment on</span>'+b('x','close','').replace('<button','<button aria-label="Cancel"'))},
 draw(){mode='draw';strokes=[];tool(0,'<span class="say">Draw on the page</span>'+b('undo','undo','').replace('<button','<button disabled aria-label="Undo"')+b('save','','Save').replace('<button','<button disabled')+b('x','close','').replace('<button','<button aria-label="Cancel"'))},
 x:()=>idle(),eye(){show=!show;idle()},undo(){strokes.pop();ready()},
 phone(){ph.innerHTML='<iframe title="Phone size"></iframe>';ph.firstChild.src=phoneSrc;ph.hidden=false;mode='phone';bar.className='bar';bar.innerHTML='<span class="say">Phone size</span>'+b('back','','Back to notes')},
 back(){ph.hidden=true;ph.replaceChildren();idle()},
 async save(){if(!strokes.length)return;const all=strokes,[x,y]=all[0][0],e=home(spot(x-scrollX,y-scrollY)),q=e.getBoundingClientRect(),
  // thin out points so one drawing stays small
  lines=all.map(s=>{const k=Math.ceil(s.length/200),t=s.filter((_,i)=>i%k===0||i===s.length-1);return{p:t.map(v=>+((v[0]-scrollX-q.x)/q.width).toFixed(4)),q:t.map(v=>+((v[1]-scrollY-q.y)/q.height).toFixed(4))}}),
  d={path:path(e),part:name(e),lines,width:innerWidth,at:new Date().toISOString()},id=Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  bar.querySelectorAll('button').forEach(k=>k.disabled=true);
  const open=talk?talk.openComposer({element:e}).then(o=>o.opened,()=>false):false; // asked now, while the tap still counts
  try{await store.doc('drawings/'+id).set(d)}catch(err){bar.innerHTML='<span class="say">Not saved. Try again.</span>'+b('save','','Save')+b('x','close','').replace('<button','<button aria-label="Cancel"');return}
  if(!saved.some(s=>s.id===id))saved.push({id,...d});strokes=[];show=true;say(await open?'Drawing saved. Add a few words.':'Drawing saved.');paint()}};
const ready=()=>{bar.querySelector('[data-k=undo]').disabled=bar.querySelector('[data-k=save]').disabled=!strokes.length;paint()};
bar.addEventListener('click',e=>{const k=e.target.closest('button');if(k&&!k.disabled)act[k.dataset.k]()});
r.addEventListener('keydown',e=>{if(e.key==='Escape'&&mode!=='idle'){e.stopPropagation();mode==='phone'?act.back():idle()}});
// taken at the window, so a page that closes its menu on any outside press never sees these
addEventListener('pointerdown',e=>{if(!e.composedPath().includes(host))return;e.stopImmediatePropagation();if(mode!=='draw'||e.composedPath()[0]!==hit||now||e.button)return;now=[[e.pageX,e.pageY]];hit.setPointerCapture(e.pointerId);paint()},true);
hit.addEventListener('pointermove',e=>{if(now){for(const c of e.getCoalescedEvents?.()||[e])now.push([c.clientX+scrollX,c.clientY+scrollY]);paint()}});
const end=()=>{if(now){strokes.push(now);now=null;ready()}};hit.addEventListener('pointerup',end);hit.addEventListener('pointercancel',()=>{now=null;paint()});
hit.addEventListener('click',async e=>{if(mode!=='note')return;const el=spot(e.clientX,e.clientY);hit.hidden=true;try{const o=await talk.openComposer({element:el});o.opened?idle():say('Tap Comment again to try once more.')}catch{say('Comments aren’t available in this view.')}});
bar.hidden=true;if(phoneSrc)idle();
(async()=>{const c=window.claude;if(!c)return;
 c.use('comments').then(v=>{talk=v;if(mode==='idle')idle()});
 const d=await c.use('db');if(!d)return;store=d;if(mode==='idle')idle();
 d.collection('drawings').onSnapshot(s=>{saved=s.docs.map(x=>({id:x.id,...x.data()}));if(mode==='idle')idle();else paint()},()=>{})})();
})();

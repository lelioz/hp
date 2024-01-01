/* 紙張動態：各頁共用 */
{
const app=document.getElementById('app'),EASE='cubic-bezier(.2,.7,.2,1)';
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
document.documentElement.classList.add('paper');
const $$=(s,r=app)=>[...r.querySelectorAll(s)],clamp=(v,a,b)=>Math.min(b,Math.max(a,v));

/* 過場紙掀開後才開始算 */
const gate=window.COVER?COVER.opened:Promise.resolve();
/* 進畫面才播；先停在第一格，不會閃 */
const wait=new Map();
const see=th=>new IntersectionObserver((es,io)=>{let n=0;for(const e of es){const w=wait.get(e.target);if(!w)continue;
  if(e.isIntersecting&&e.intersectionRatio>=th){wait.delete(e.target);io.unobserve(e.target);const d=Math.min(n++,5)*70;w.forEach(f=>f(th?0:d))}
  else if(!e.isIntersecting&&e.boundingClientRect.bottom<0){wait.delete(e.target);io.unobserve(e.target);w.forEach(f=>f(-1))}}},{threshold:th?[0,th]:0});
const ios={0:see(0),.25:see(.25),.9:see(.9)};
const on=(el,fn,th=0)=>{if(!wait.has(el)){wait.set(el,[]);gate.then(()=>wait.has(el)&&ios[th].observe(el))}wait.get(el).push(fn)};
function put(el,{y=12,x=0,r=0,s=1,ms=600,delay=0,by=el,th=0,then}={}){if(!el)return;
  const a=el.animate([{opacity:0,translate:`${x}px ${y}px`,rotate:r+'deg',scale:s},{opacity:1,offset:.55},{opacity:1,translate:'0 0',rotate:'0deg',scale:1}],{duration:ms,easing:EASE,fill:'backwards'});a.pause();
  on(by,d=>{if(d<0){a.finish();then&&then(true);return}a.effect.updateTiming({delay:d+delay});a.play();if(then)a.finished.then(()=>then(false)).catch(()=>{})},th)}

/* 夾著迴紋針的照片：捲動時微微晃 */
const sw=new Map();const top=()=>{const h=innerWidth>=900&&app.querySelector('.hright');return h?h.scrollTop:scrollY};let py=top(),vel=0,pv=0,last=0;
const tick=t=>{const dt=Math.min(.04,(t-last)/1000||.016);last=t;const y=top(),v=(y-py)/dt;py=y;vel+=(v-vel)*.25;const acc=vel-pv;pv=vel;
  for(const [el,s] of sw){if(!el.isConnected){sw.delete(el);continue}s.v+=clamp(acc*.008,-3.2,3.2);s.v+=(-60*s.a-6*s.v)*dt;s.a=clamp(s.a+s.v*dt,-1.8,1.8);
    const still=Math.abs(s.a)<.02&&Math.abs(s.v)<.05;if(!still||s.on){el.style.rotate=still?'':s.a.toFixed(2)+'deg';s.on=!still}}requestAnimationFrame(tick)};requestAnimationFrame(tick);
const clip=el=>{el.classList.add('noclip');sw.set(el,{a:0,v:0});return skip=>{el.classList.remove('noclip');if(!skip){el.classList.add('clipin');setTimeout(()=>{const s=sw.get(el);if(s)s.v+=6},260)}}};

/* 證件照可以拿起來，放手回原位 */
document.addEventListener('dragstart',e=>{if(e.target.closest?.('.wfcs .cf,.idc'))e.preventDefault()});
function grab(el){if(el.dataset.grab)return;el.dataset.grab=1;let p=null;
  if(el.matches('.idc'))for(const k of ['touchstart','touchend'])el.addEventListener(k,e=>e.stopPropagation(),{passive:true});
  el.addEventListener('pointerdown',e=>{if(e.button)return;p={x:e.clientX,y:e.clientY,l:e.clientX,r:0};el.setPointerCapture(e.pointerId)});
  el.addEventListener('pointermove',e=>{if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;if(!p.go&&Math.hypot(dx,dy)>6){p.go=1;el.classList.add('held')}if(!p.go)return;p.r+=(clamp((e.clientX-p.l)*.5,-4,4)-p.r)*.15;p.l=e.clientX;el.style.translate=`${dx}px ${dy}px`;el.style.rotate=p.r+'deg'});
  const up=e=>{if(!p)return;const go=p.go;p=null;el.classList.remove('held');if(!go)return;if(e.type==='pointerup'){el.dataset.drag=1;setTimeout(()=>delete el.dataset.drag,60)}
    const f={translate:el.style.translate,rotate:el.style.rotate};el.style.translate=el.style.rotate='';el.animate([f,{translate:'0 0',rotate:'0deg'}],{duration:420,easing:EASE})};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('click',e=>{if(el.dataset.drag){e.preventDefault();e.stopPropagation()}},true)}

/* 首頁：作品的證件照 */
const cards=now=>{const C=$$('.idc');C.forEach((c,i)=>{grab(c);const then=clip(c.querySelector('.photo')),o={y:-16,r:i?2.5:-2,ms:640,delay:i*120};
  if(now)c.animate([{opacity:0,translate:`0 ${o.y}px`,rotate:o.r+'deg'},{opacity:1,offset:.55},{opacity:1,translate:'0 0',rotate:'0deg'}],{duration:o.ms,delay:o.delay,easing:EASE,fill:'backwards'}).finished.then(()=>then(false)).catch(()=>{});
  else put(c,{...o,by:C[0],th:.25,then})})};
const toss=d=>Promise.all($$('.idc').map((c,i)=>c.animate([{translate:'0 0',rotate:'0deg'},{translate:-d*28+'px 0',rotate:-d*2+'deg',opacity:0}],{duration:240,delay:i*40,easing:'ease-in',fill:'forwards'}).finished.catch(()=>{})));
window.PAPER={cards,toss};
function home(){cards();
  const cv=app.querySelector('.bkcov'),au=app.querySelector('.author .photo'),tx=app.querySelector('.bktx');
  if(cv)put(cv,{y:16,r:-1.5,ms:640,by:cv.parentNode,th:.25,then:clip(cv)});
  if(tx)[...tx.children].forEach((e,i)=>put(e,{y:6,ms:380,delay:120+i*70,by:tx,th:.25}));
  if(au)put(au,{y:-10,r:-2,ms:640,by:au.parentNode,th:.25,then:clip(au)});
  put(app.querySelector('.nwi>div'),{y:8,ms:520,th:.25});$$('.ext').forEach(e=>put(e,{y:8,ms:520,th:.25}));
  $$('.oblk .big,.bkall b').forEach((e,i)=>{e.classList.add('nou');on(e,()=>setTimeout(()=>e.classList.remove('nou'),150+i%2*140),.9)})}
/* 重畫之後也要能拖 */
const bind=()=>$$('.wfcs .cf,.idc').forEach(grab);

/* 每一頁打開時 */
function dress(){
  if(app.querySelector('.hgrid')){home();return}
  put(app.querySelector('.ihead h1'),{y:6,ms:460});put(app.querySelector('#q'),{y:6,ms:460,delay:60});
  /* 刊物清單 */
  $$('.binfo>.sheet').forEach(e=>put(e,{y:10}));
  $$('.bgrid .bk').forEach((e,i)=>put(e,{y:14,r:i%2?.8:-.8}));
  $$('.evd .evone').forEach(e=>put(e,{y:10}));
  /* 刊物內頁：紙從資料夾裡抽出來 */
  $$('.bsheet').forEach(e=>{put(e,{y:20});const c=e.querySelector('.cov');put(c,{y:-12,r:-1.5,delay:160,by:e});[...e.querySelectorAll('.bmeta>*')].forEach((m,i)=>put(m,{y:6,ms:420,delay:220+i*60,by:e}))});
  /* 原創作品清單 */
  $$('.wf').forEach(w=>{const q=s=>w.querySelector(s);const b=q('.wfb');
    [...w.querySelectorAll('.wftx>*,.wflk a,.wfic')].forEach((e,i)=>put(e,{y:6,ms:420,delay:i*60,by:b}));
    const v=q('.wfph');put(v,{y:-14,r:1.2,delay:80});put(q('.wfclip'),{y:-8,ms:400,delay:480,by:v});
    w.querySelectorAll('.wfcs .cf').forEach((c,i)=>{put(c,{y:-16,r:i?2.5:-2,delay:i*120+120,ms:640})});
    w.querySelectorAll('.wflk a').forEach((a,i)=>{a.classList.add('nou');on(a,()=>setTimeout(()=>a.classList.remove('nou'),260+i*120))})});
  /* 角色頁 */
  $$('.hcard').forEach(e=>{put(e,{y:16});const ph=e.querySelector('.photo');put(ph,{y:-14,r:-2,delay:180,by:e,then:clip(ph)});[...e.querySelectorAll('.hero>div:last-child>*,.intro,.afflogo')].forEach((m,i)=>put(m,{y:6,ms:420,delay:200+i*70,by:e}))});
  $$('.vcolw>.sheet,.txt>.sheet').forEach(e=>put(e,{y:14}));
  /* 相關創作 */
  $$('#gfbar>.sheet,#gfv>.sheet').forEach(e=>put(e,{y:12}));
  $$('.gthumbs .thumbs button').forEach((b,i)=>put(b,{y:6,ms:380,delay:Math.min(i,10)*40,by:b.closest('.gthumbs')}));
  /* 人際關係圖：釘照片、拉線、貼標籤 */
  $$('#relmap').forEach(m=>{const C=[...m.querySelectorAll('.ccard')],n=C.length;m.querySelectorAll('.orgh,.unitp').forEach((e,i)=>put(e,{y:6,ms:420,delay:i*60,by:m}));
    C.forEach((c,i)=>put(c,{y:-12,r:i%2?1.6:-1.6,delay:160+i*110,by:m}));
    m.querySelectorAll('line[data-rl]').forEach((l,i)=>{const L=Math.hypot(l.x2.baseVal.value-l.x1.baseVal.value,l.y2.baseVal.value-l.y1.baseVal.value);l.style.strokeDasharray=L;const a=l.animate([{strokeDashoffset:L},{strokeDashoffset:0}],{duration:520,easing:'ease-in-out',fill:'backwards'});a.pause();a.finished.then(()=>l.style.strokeDasharray='').catch(()=>{});on(m,()=>{a.effect.updateTiming({delay:260+n*110+i*110});a.play()})});
    m.querySelectorAll('.rlabel').forEach((e,i)=>put(e,{y:0,s:.94,ms:360,delay:520+n*110+i*110,by:m}))});
  $$('.gcard').forEach(e=>put(e,{y:12}));
}
/* 同一頁裡的重畫（搜尋、篩選、切語言）和按返回，都不重播 */
let done=null,back=false;
addEventListener('click',e=>{if(e.target.closest?.('a.back'))back=true},true);
const go=()=>{if(document.body.classList.contains('editing')||!app.querySelector('.ihead,.navrow,.hgrid'))return;bind();if(done===location.hash)return;
  done=location.hash;wait.clear();Object.values(ios).forEach(o=>o.disconnect());if(back){back=false;return}dress()};
new MutationObserver(go).observe(app,{childList:true});go();

/* 場次紀錄展開（篩選器每點一次會重畫，不加動態） */
document.addEventListener('toggle',e=>{const d=e.target;if(!d.open||!d.matches?.('.evd'))return;[...d.querySelectorAll('.evy')].forEach((x,i)=>x.animate([{opacity:0,translate:'0 -6px'},{opacity:1,translate:'0 0'}],{duration:320,delay:Math.min(i,8)*40,easing:EASE,fill:'backwards'}))},true);
}}

(()=>{
  const me=document.currentScript||document.querySelector('script[data-menu]');
  const ROOT=new URL('../',me.src);
  const isHome=me.dataset.home!==undefined;
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const wide=()=>matchMedia('(min-width:900px)').matches;
  const here=location.pathname.replace(/index\.html$/,'');
  const st=document.createElement('style');st.textContent=`:root{--navw:0px}
.sidenav{display:none}
@media(min-width:900px){
  body.hasnav{--navw:var(--navw0,clamp(210px,18.9vw,294px));padding-left:var(--navw)}
  body.hasnav .top{display:none}
  .sidenav{display:flex;flex-direction:column;position:fixed;left:0;top:0;bottom:0;z-index:5;width:var(--navw);padding:22px 16px 24px 22px;border-right:1px solid var(--line);background:var(--bg);overflow-y:auto;scrollbar-width:none}
  .sidenav::-webkit-scrollbar{display:none}
  .sidenav .nlogo{display:block;width:max-content;margin:0 0 28px}
  .sidenav .nlogo img{display:block;height:105px;width:auto}
  .nlist{display:grid;gap:2px}
  .ni{display:block;padding:10px 12px 10px 14px;border-left:3px solid transparent;border-radius:0 8px 8px 0;text-decoration:none;color:var(--ink)}
  .ni b{display:block;font:700 18px/1.4 "Noto Serif TC",serif}
  .ni b i{font-style:normal;color:var(--acc);margin-left:6px;font-size:15px}
  .ni small{display:block;font-size:12px;color:var(--mute);line-height:1.5}
  .ni:hover,.ni:focus-visible{background:var(--folder)}
  .ni.on{border-left-color:var(--acc);background:var(--folder)}
  body.hasnav .savebar{left:var(--navw)}
  body.hasnav .relmap{margin-left:calc(50% - 50vw + var(--navw)/2);margin-right:calc(50% - 50vw + var(--navw)/2)}
}
.hamb{position:fixed;top:43px;right:8px;z-index:40;width:48px;height:48px;border:0;border-radius:0;background:none;cursor:pointer;display:grid;place-content:center;gap:5px;padding:0}
.hamb i{display:block;width:20px;height:2px;border-radius:2px;background:var(--ink);transition:transform .2s,opacity .2s}
.hamb.x i:nth-child(1){transform:translateY(7px) rotate(45deg)}
.hamb.x i:nth-child(2){opacity:0}
.hamb.x i:nth-child(3){transform:translateY(-7px) rotate(-45deg)}
@media(min-width:900px){.hamb,.mnav{display:none!important}}
body.editing .hamb{display:none}
.mnav{position:fixed;inset:0;z-index:39;display:none;overflow-y:auto;background:var(--bg);padding:0 16px calc(32px + env(safe-area-inset-bottom))}
.mnav.on{display:block;animation:mnIn .2s ease-out}
.mnav{overscroll-behavior:contain;scrollbar-width:none}
.mnav::-webkit-scrollbar{display:none}
.mtop{display:flex;padding:14px 72px 4px 0;margin-bottom:28px}
.mtop .nlogo img{display:block;height:105px;width:auto}
.mnav.compact .mtop{align-items:center;height:64px;padding:8px 72px 8px 0}
.mnav.compact .mtop .nlogo img{height:48px}
.mlist{display:grid;gap:0;padding-top:8px}
.mi{position:relative;display:flex;flex-direction:column;justify-content:center;height:96px;margin-top:-6px;padding:0 20px 4px;background:var(--folder);border:1px solid var(--line);border-radius:4px 14px 14px 14px;box-shadow:0 10px 18px -14px rgba(0,0,0,.35);text-decoration:none;color:var(--ink);animation:miIn .28s ease-out backwards}
.mi::before{content:"";position:absolute;left:-1px;top:-14px;width:76px;height:16px;background:inherit;border:1px solid var(--line);border-bottom:0;border-radius:8px 12px 0 0}
.mi:nth-child(odd){transform:rotate(-.8deg)}.mi:nth-child(even){transform:rotate(.7deg);background:var(--folder2)}
.mi+.mi{margin-top:6px}
.mi b{display:block;font:900 26px/1.3 "Noto Serif TC",serif}
.mi b i{font-style:normal;color:var(--acc);margin-left:8px;font-size:20px}
.mi small{display:block;margin-top:2px;font-size:13px;color:var(--mute);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mi.on{background:var(--acc-soft)}
.mi.on b::after{content:"●";color:var(--acc);font-size:12px;margin-left:8px;vertical-align:4px}
.mi:nth-child(2){animation-delay:.03s}.mi:nth-child(3){animation-delay:.06s}.mi:nth-child(4){animation-delay:.09s}.mi:nth-child(5){animation-delay:.12s}.mi:nth-child(n+6){animation-delay:.15s}
@keyframes mnIn{from{opacity:0}to{opacity:1}}
@keyframes miIn{from{opacity:0;translate:0 14px}to{opacity:1;translate:0 0}}
.top{padding-right:72px}
.mbar{display:none}
@media(max-width:899px){
  .mbar{display:flex;align-items:center;position:fixed;top:0;left:0;right:0;z-index:30;height:64px;padding:8px 72px 8px 16px;background:transparent;transform:translateY(-105%);transition:transform .2s ease-out}
  html.compact .mbar{transform:none}
  .mbar{pointer-events:none}.mbar a{pointer-events:auto}
  html.nobar .mbar,html.nobar .hamb:not(.x){opacity:0;pointer-events:none!important}
  .mbar,.hamb{transition:opacity .15s,transform .2s ease-out}
  .mbar img{display:block;height:48px;width:auto}
}
body.editing .mbar{display:none}
html.onkv body:not(.editing) .hamb:not(.x) i{background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.55)}
html.onkv .mbar img{filter:invert(1) drop-shadow(0 1px 3px rgba(0,0,0,.55))}
.mbar img{transition:filter .15s}
.totop{display:grid;place-items:center;width:52px;height:52px;margin:24px 8px calc(20px + env(safe-area-inset-bottom)) auto;padding:0;border:0;border-radius:50%;background:none;color:var(--acc);font:700 34px/1 "Noto Sans TC","PingFang TC",sans-serif;cursor:pointer}
.totop:hover,.totop:focus-visible{background:var(--folder)}
@media(min-width:900px){.totop{display:none!important}}
.totop[hidden]{display:none}
#pv{position:fixed;right:12px;left:auto;bottom:calc(12px + env(safe-area-inset-bottom));z-index:20;display:none;justify-content:center;align-items:center;width:40px;height:40px;padding:0;border:0;border-radius:50%;background:var(--acc);color:var(--acc-ink);font:700 18px/1 sans-serif;box-shadow:0 2px 10px var(--shadow);cursor:pointer;opacity:.85}
#pv:hover{opacity:1}`;document.head.appendChild(st);

  let items=[{title:'首頁',href:ROOT.href,home:true}];
  const isCur=it=>{if(it.ext)return false;const p=new URL(it.href).pathname;return it.home?here===p:here.startsWith(p)};
  const link=(it,cls)=>`<a class="${cls}${isCur(it)?' on':''}" href="${esc(it.href)}"${it.ext?' target="_blank" rel="noopener"':''}${isCur(it)?' aria-current="page"':''}><b>${esc(it.title)}${it.ext?'<i><svg viewBox="0 0 16 16" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12 12 4M5.5 4H12v6.5"/></svg></i>':''}</b>${it.desc?`<small>${esc(it.desc)}</small>`:''}</a>`;

  let side=null;
  const setW=()=>document.documentElement.style.setProperty('--navw0',Math.round(Math.min(294,Math.max(210,document.documentElement.clientWidth*.189)))+'px');
  setW();addEventListener('resize',setW);
  if(!isHome){
    document.body.classList.add('hasnav');
    side=document.createElement('nav');side.className='sidenav';side.setAttribute('aria-label','網站選單');
    document.body.prepend(side);
  }
  const btn=document.createElement('button');btn.type='button';btn.className='hamb';btn.setAttribute('aria-label','開啟選單');btn.setAttribute('aria-expanded','false');btn.innerHTML='<i></i><i></i><i></i>';
  const sheet=document.createElement('div');sheet.className='mnav';sheet.id='mnav';sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');sheet.setAttribute('aria-label','網站選單');
  const bar=document.createElement('div');bar.className='mbar';
  document.body.append(bar,btn,sheet);
  const compact=()=>{const t=document.querySelector('.top');const lim=t?t.offsetTop+t.offsetHeight:120;return scrollY>lim-8};
  const onKv=()=>{if(wide()||!document.body.classList.contains('haskv')||document.body.classList.contains('kvdark'))return false;const k=document.querySelector('.kv-m');if(!k)return false;
    const r=k.getBoundingClientRect(),c=document.documentElement.classList.contains('compact');return r.top<(c?32:66)&&r.bottom>(c?32:66)};
  const onScroll=()=>{if(sheet.classList.contains('on'))return;document.documentElement.classList.toggle('compact',!wide()&&compact());document.documentElement.classList.toggle('onkv',onKv());
    document.documentElement.classList.toggle('nobar',!wide()&&[...document.querySelectorAll('[data-nobar]')].some(el=>{const r=el.getBoundingClientRect();return r.top<64&&r.bottom>0}));btn.style.top=Math.max(8,43-scrollY)+'px'};
  addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);
  const paint=()=>{
    const logo=`<a class="nlogo" href="${esc(ROOT.href)}"><img src="${esc(new URL('img/logo.png',ROOT).href)}" alt="腦迴迷走"></a>`;
    if(side)side.innerHTML=`${logo}<div class="nlist">${items.map(it=>link(it,'ni')).join('')}</div>`;
    bar.innerHTML=logo;
    sheet.innerHTML=`<div class="mtop">${logo}</div><div class="mlist">${items.map(it=>link(it,'mi')).join('')}</div>`;
  };
  const open=on=>{
    if(on){const r=btn.getBoundingClientRect(),c=document.documentElement.classList.contains('compact');
sheet.classList.toggle('compact',c);
      const mt=sheet.querySelector('.mtop');if(mt)mt.style.marginTop=c?'':(-scrollY)+'px'}
    sheet.classList.toggle('on',on);btn.classList.toggle('x',on);btn.setAttribute('aria-expanded',on);btn.setAttribute('aria-label',on?'關閉選單':'開啟選單');
    if(!on){sheet.scrollTop=0;onScroll()}
    if(on)setTimeout(()=>sheet.querySelector('.mi')?.focus(),60);else btn.focus({preventScroll:true})};
  btn.onclick=()=>open(!sheet.classList.contains('on'));
  const canScroll=()=>sheet.scrollHeight>sheet.clientHeight+1;
  addEventListener('wheel',e=>{if(sheet.classList.contains('on')&&(!canScroll()||!sheet.contains(e.target)))e.preventDefault()},{passive:false});
  addEventListener('touchmove',e=>{if(sheet.classList.contains('on')&&(!canScroll()||!sheet.contains(e.target)))e.preventDefault()},{passive:false});
  sheet.addEventListener('click',e=>{if(e.target.closest('a'))open(false)});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&sheet.classList.contains('on'))open(false)});
  paint();onScroll();
  fetch(new URL('site.json',ROOT).href+'?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():null).then(s=>{
    if(!s)return;
    for(const u of s.units||[]){if(u.draft||!u.title||!u.href)continue;const ext=/^https?:/i.test(u.href);items.push({title:u.title,desc:u.desc||'',href:ext?u.href:new URL(u.href,ROOT).href,ext})}
    items=[...items.filter(i=>!i.ext),...items.filter(i=>i.ext)];
    paint()}).catch(()=>{});

  const top=document.createElement('button');top.type='button';top.className='totop';top.textContent='↑';top.setAttribute('aria-label','回到最上面');
  let scroller=window;
  function place(){
    onScroll();
    const hr=document.querySelector('.hright');
    const inCol=hr&&wide()&&getComputedStyle(hr).overflowY==='auto';
    scroller=inCol?hr:window;
    const host=inCol?hr:document.body;
    if(top.parentElement!==host){if(inCol)hr.appendChild(top);else{const a=document.getElementById('app');(a?a.parentElement:document.body).insertBefore(top,a?a.nextSibling:null)}}
    const can=inCol?hr.scrollHeight>hr.clientHeight+40:document.documentElement.scrollHeight>innerHeight+40;
    top.hidden=!can||wide()||document.body.classList.contains('editing');
  }
  top.onclick=()=>{(scroller===window?window:scroller).scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
    setTimeout(()=>(document.querySelector('.top a, .nlogo')||document.body).focus?.({preventScroll:true}),400)};
  let t;const soon=()=>{clearTimeout(t);t=setTimeout(place,120)};
  addEventListener('resize',soon);addEventListener('load',soon);
  const app=document.getElementById('app');
  new MutationObserver(soon).observe(app||document.body,{childList:true,subtree:true});
  new MutationObserver(soon).observe(document.body,{attributes:true,attributeFilter:['class']});
  if(window.ResizeObserver)new ResizeObserver(soon).observe(app||document.body);
  soon();
})();

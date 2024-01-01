/* 首頁的 LOGO：點了四個字往四周彈飛，像彈珠一樣碰撞到停；再點字可以彈它，按復原回到原位 */
{
const st=document.createElement('style');
st.textContent=`
.lgrun{position:relative;z-index:1}.lgrun>img{visibility:hidden}
.lgch{position:absolute;cursor:pointer;will-change:translate}
.lgch,.lgback{touch-action:manipulation}.lgch::after{content:'';position:absolute;inset:-6px}
.lgch i{position:absolute;inset:0;overflow:hidden}.lgch img{position:absolute!important;display:block;max-width:none;height:auto!important}
.lgback{position:absolute;z-index:3;min-height:44px;padding:0 14px;border:1px solid #E3DFD5;border-radius:22px;background:#FBFAF6;color:#595959;font:700 15px/1 "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif;cursor:pointer;white-space:nowrap}
.lgback:hover{border-color:#F7A44A}.lgback:focus-visible{outline:3px solid #F7A44A;outline-offset:2px}`;
document.head.append(st);
/* 四個字在圖裡的範圍（左、上、寬、高）與沿斜縫切開的形狀，圖是 480×480 */
const G=[[31,33,227,188,'0 0,269 0,214 240,0 240'],[221,33,227,188,'269 0,480 0,480 240,214 240'],[29,252,227,188,'0 240,264 240,210 480,0 480'],[220,252,227,188,'264 240,480 240,480 480,210 480']];
const pc=v=>(v/4.8).toFixed(3)+'%',SEL='body.home:not(.editing) .top .brand,body.home:not(.editing) .hlogo',S=.92,DEG=Math.PI/180,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.min(Math.max(a,b),Math.max(a,v));
let R=null;
/* 能彈的範圍：電腦是左欄作者卡片以上，手機是主視覺。座標以 LOGO 左上角為原點 */
function room(a){
  const b=a.querySelector(':scope>img').getBoundingClientRect();let r;
  if(a.matches('.hlogo')){const h=a.parentNode.getBoundingClientRect(),c=document.querySelector('.hleft .credit')?.getBoundingClientRect();r={l:h.left,t:h.top-a.parentNode.scrollTop,r:h.right,b:c?c.top:h.bottom}}
  else r=(k=>k&&{l:k.left,t:k.top,r:k.right,b:k.bottom})(document.querySelector('.kv-m')?.getBoundingClientRect());
  if(!b.width||!r||r.r-r.l<120||r.b-r.t<120)return null;
  return {l:r.l-b.left+3,t:r.t-b.top+3,r:r.r-b.left-3,b:r.b-b.top-3,k:b.width/480,ox:b.left,oy:b.top}}
const btnBox=()=>{const q=R.btn.getBoundingClientRect(),o=R.box;R.bb={l:q.left-o.ox,t:q.top-o.oy,r:q.right-o.ox,b:q.bottom-o.oy}};
/* 給一個字外力：往 (dx,dy) 方向彈出去 */
function kick(c,dx,dy,v){const d=Math.hypot(dx,dy)||1;c.vx=dx/d*v;c.vy=dy/d*v;c.w=rnd(160,420)*(Math.random()<.5?-1:1)}
function burst(){const m=240*R.box.k;for(const c of R.C){const a=Math.atan2(c.y-m,c.x-m)+rnd(-.45,.45);kick(c,Math.cos(a),Math.sin(a),rnd(720,900))}wake()}
function wake(){if(R&&!R.id){R.last=performance.now();R.id=requestAnimationFrame(step)}}
function start(a){
  const img=a.querySelector('img'),box=img&&room(a);if(!box)return false;
  const C=G.map(([x,y,w,h,p])=>{const el=document.createElement('span');el.className='lgch';el.setAttribute('aria-hidden','true');el.style.cssText=`left:${pc(x)};top:${pc(y)};width:${pc(w)};height:${pc(h)}`;
    el.innerHTML=`<i><img class="${img.className}" alt="" decoding="sync" draggable="false" style="width:${48000/w}%;left:${-x/w*100}%;top:${-y/h*100}%;clip-path:polygon(${p.split(',').map(q=>q.split(' ').map(pc).join(' ')).join(',')})"></i>`;el.querySelector('img').src=img.src;
    const hx=(x+w/2)*box.k,hy=(y+h/2)*box.k;return {el,hx,hy,x:hx,y:hy,vx:0,vy:0,rot:0,w:0,s:1,hw:w*box.k*S/2,hh:h*box.k*S/2,free:false,age:0}});
  a.classList.add('lgrun');a.append(...C.map(c=>c.el));
  const btn=document.createElement('button');btn.type='button';btn.className='lgback';btn.textContent='↺ 復原';btn.setAttribute('aria-label','讓 LOGO 回到原位');a.after(btn);
  R={a,img,btn,C,box,t0:performance.now(),id:0};btnBox();
  btn.onclick=()=>{if(performance.now()-R.t0>400)stop(true)};btn.focus({preventScroll:true});burst();return true}
function walls(c){
  const o=R.box,s=Math.abs(Math.sin(c.rot*DEG)),k=Math.abs(Math.cos(c.rot*DEG)),w=c.hw*k+c.hh*s,h=c.hw*s+c.hh*k;
  if(c.x<o.l+w){c.x=o.l+w;if(c.vx<0){c.vx*=-.84;c.w=c.w*.6-c.vy*.4}}else if(c.x>o.r-w){c.x=o.r-w;if(c.vx>0){c.vx*=-.84;c.w=c.w*.6+c.vy*.4}}
  if(c.y<o.t+h){c.y=o.t+h;if(c.vy<0){c.vy*=-.84;c.w=c.w*.6+c.vx*.4}}else if(c.y>o.b-h){c.y=o.b-h;if(c.vy>0){c.vy*=-.84;c.w=c.w*.6-c.vx*.4}}}
function sim(dt){
  const C=R.C,D=205*R.box.k,b=R.bb;
  for(const c of C){c.x+=c.vx*dt;c.y+=c.vy*dt;c.rot+=c.w*dt;c.s+=(S-c.s)*Math.min(1,dt*12);c.age+=dt;
    /* 復原鈕是障礙物；一開始疊在它底下的字，先離開才算數 */
    let dx=c.x-clamp(c.x,b.l,b.r),dy=c.y-clamp(c.y,b.t,b.b),d=Math.hypot(dx,dy);const r=D/2;
    if(d>=r||c.age>2.5)c.free=true;
    if(c.free&&d<r){if(!d){const right=b.r-c.x<b.b-c.y;dx=right?1:0;dy=right?0:1;d=1;if(right)c.x=b.r+r;else c.y=b.b+r}else{c.x+=dx/d*(r-d);c.y+=dy/d*(r-d)}
      const n=(c.vx*dx+c.vy*dy)/d;if(n<0){c.vx-=1.8*n*dx/d;c.vy-=1.8*n*dy/d}}
    if(c.free){const v=Math.hypot(c.vx,c.vy),q=v-(v*.6+95)*dt;if(q<=0)c.vx=c.vy=0;else{c.vx*=q/v;c.vy*=q/v}
      const u=Math.abs(c.w)-(Math.abs(c.w)*.9+60)*dt;c.w=u<=0||!c.vx&&!c.vy&&u<25?0:Math.sign(c.w)*u}}
  /* 字和字互撞：交換撞擊方向的速度 */
  for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){const p=C[i],q=C[j],dx=q.x-p.x||.01,dy=q.y-p.y,d=Math.hypot(dx,dy);if(d>=D)continue;
    const nx=dx/d,ny=dy/d,n=(q.vx-p.vx)*nx+(q.vy-p.vy)*ny,e=(D-d)/2;p.x-=nx*e;p.y-=ny*e;q.x+=nx*e;q.y+=ny*e;
    if(n<0){const g=n*.96,s=((q.vx-p.vx)*-ny+(q.vy-p.vy)*nx)*.5;p.vx+=g*nx;p.vy+=g*ny;q.vx-=g*nx;q.vy-=g*ny;p.w+=s;q.w+=s}}
  C.forEach(walls)}
const paint=()=>{for(const c of R.C){c.el.style.translate=`${(c.x-c.hx).toFixed(1)}px ${(c.y-c.hy).toFixed(1)}px`;c.el.style.rotate=c.rot.toFixed(1)+'deg';c.el.style.scale=c.s.toFixed(3)}};
function step(t){
  if(!R)return;if(!R.a.isConnected||!R.a.getClientRects().length||document.body.classList.contains('editing')){stop();return}
  const dt=clamp((t-R.last)/1000,0,.04);R.last=t;const n=Math.ceil(dt/.006);for(let i=0;i<n;i++)sim(dt/n);paint();
  /* 全部停了就不再更新，等下一次外力 */
  R.id=R.C.some(c=>c.vx||c.vy||c.w||!c.free||c.s-S>.002)?requestAnimationFrame(step):0}
function stop(run){
  if(!R)return;const {a,btn,C,id}=R,had=document.activeElement===btn;R=null;cancelAnimationFrame(id);btn.remove();
  const end=()=>{C.forEach(c=>c.el.remove());if(!R)a.classList.remove('lgrun')};if(!run){end();return}
  a.dataset.back=1;if(had)a.focus({preventScroll:true});
  Promise.all(C.map((c,i)=>c.el.animate([{translate:c.el.style.translate||'0 0',rotate:(c.rot-Math.round(c.rot/360)*360).toFixed(1)+'deg',scale:c.el.style.scale||'1'},{translate:'0 0',rotate:'0deg',scale:'1'}],{duration:480,delay:i*70,easing:'cubic-bezier(.2,.7,.2,1)',fill:'both'}).finished.catch(()=>{}))).then(()=>{delete a.dataset.back;end()})}
document.addEventListener('click',e=>{
  const a=e.target.closest?.(SEL);if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;
  if(a.dataset.back){e.preventDefault();return}
  if(R&&!R.a.isConnected)stop();
  if(R){e.preventDefault();const c=R.C.find(c=>c.el.contains(e.target));
    if(c){const b=c.el.getBoundingClientRect(),dx=b.left+b.width/2-e.clientX,dy=b.top+b.height/2-e.clientY,g=Math.hypot(dx,dy)<4?rnd(0,6.28):Math.atan2(dy,dx);kick(c,Math.cos(g),Math.sin(g),rnd(680,820));wake()}
    else if(!e.detail)burst();return}
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  if(start(a))e.preventDefault()});
document.addEventListener('dragstart',e=>{if(e.target.closest?.(SEL))e.preventDefault()});
new MutationObserver(()=>{if(R&&document.body.classList.contains('editing'))stop()}).observe(document.body,{attributes:true,attributeFilter:['class']});
addEventListener('resize',()=>{if(!R)return;const B=R.a.isConnected&&R.a.getClientRects().length&&room(R.a);if(!B){stop();return}R.box=B;btnBox();R.C.forEach(walls);paint()});
}

/* 首頁的 LOGO：點了會在空白處亂跑，按復原回到原位 */
{
const st=document.createElement('style');
st.textContent=`
.lgrun{position:relative;z-index:1}.lgrun img{cursor:pointer;will-change:translate}
.top .lgrun img{filter:none!important;background:#FBFAF6;border-radius:2px;box-shadow:0 0 0 12px #FBFAF6,0 0 0 13px #E3DFD5,0 16px 20px -2px rgba(60,50,30,.35)}
.lgback{position:absolute;z-index:3;min-height:44px;padding:0 14px;border:1px solid #E3DFD5;border-radius:22px;background:#FBFAF6;color:#595959;font:700 15px/1 "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif;cursor:pointer;white-space:nowrap}
.lgback:hover{border-color:#F7A44A}.lgback:focus-visible{outline:3px solid #F7A44A;outline-offset:2px}`;
document.head.append(st);
const SEL='body.home:not(.editing) .top .brand,body.home:not(.editing) .hlogo',S=.7,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.min(Math.max(a,b),Math.max(a,v));
let R=null;
/* 能跑的範圍：電腦是左欄作者卡片以上，手機是主視覺 */
function room(a,img){
  const old=img.style.cssText;img.style.translate=img.style.rotate=img.style.scale='none';const b=img.getBoundingClientRect();img.style.cssText=old;
  let r;if(a.matches('.hlogo')){const h=a.parentNode.getBoundingClientRect(),c=document.querySelector('.hleft .credit')?.getBoundingClientRect();r={l:h.left,t:h.top-a.parentNode.scrollTop,r:h.right,b:c?c.top:h.bottom}}
  else r=(k=>k&&{l:k.left,t:k.top,r:k.right,b:k.bottom})(document.querySelector('.kv-m')?.getBoundingClientRect());
  if(!r||r.r-r.l<120||r.b-r.t<120)return null;
  const mx=b.left+b.width/2,my=b.top+b.height/2,p=a.matches('.hlogo')?0:10,w=b.width*S/2+10+p,h=b.height*S/2+14+p;
  return {x0:r.l+w-mx,x1:r.r-w-mx,y0:r.t+h-my,y1:r.b-h-my}}
function aim(from){let n=0,x,y;do{x=rnd(R.box.x0,R.box.x1);y=rnd(R.box.y0,R.box.y1)}while(++n<8&&Math.hypot(x-R.x,y-R.y)<70||n<8&&from&&Math.hypot(x-from.x,y-from.y)<90);R.tx=x;R.ty=y;R.v=from?rnd(420,520):rnd(150,290);R.rest=0}
function start(a){
  const img=a.querySelector('img'),box=img&&room(a,img);if(!box)return false;
  a.classList.add('lgrun');const btn=document.createElement('button');btn.type='button';btn.className='lgback';btn.textContent='↺ 復原';btn.setAttribute('aria-label','讓 LOGO 回到原位');a.after(btn);
  R={a,img,btn,box,x:0,y:0,s:1,ph:0,lean:0,rest:0,last:0,t0:performance.now()};
  btn.onclick=()=>{if(performance.now()-R.t0>400)stop(true)};
  aim();btn.focus({preventScroll:true});R.id=requestAnimationFrame(step);return true}
function step(t){
  if(!R)return;if(!R.img.isConnected||!R.img.getClientRects().length||document.body.classList.contains('editing')){stop();return}
  R.id=requestAnimationFrame(step);const dt=Math.min(.04,(t-R.last)/1000||.016);R.last=t;
  R.s+=(S-R.s)*Math.min(1,dt*7);let hop=0,tilt=0;
  if(R.rest>0){R.rest-=dt;R.lean*=.85;tilt=Math.sin(t/170)*3;if(R.rest<=0)aim()}
  else{const dx=R.tx-R.x,dy=R.ty-R.y,d=Math.hypot(dx,dy),m=R.v*dt;
    if(d<=m||d<1){R.x=R.tx;R.y=R.ty;if(Math.random()<.45)R.rest=rnd(.3,1);else aim()}
    else{R.x+=dx/d*m;R.y+=dy/d*m;R.lean+=((dx/d)*9-R.lean)*Math.min(1,dt*8)}
    R.ph+=dt*(8+R.v/34);hop=Math.abs(Math.sin(R.ph))*8;tilt=Math.sin(R.ph)*6}
  R.img.style.translate=`${R.x.toFixed(1)}px ${(R.y-hop).toFixed(1)}px`;R.img.style.rotate=(R.lean+tilt).toFixed(1)+'deg';R.img.style.scale=R.s.toFixed(3)}
function stop(run){
  if(!R)return;const {a,img,btn,id}=R,f={translate:img.style.translate||'0 0',rotate:img.style.rotate||'0deg',scale:img.style.scale||'1'},had=document.activeElement===btn;R=null;cancelAnimationFrame(id);btn.remove();
  img.style.translate=img.style.rotate=img.style.scale='';
  if(!run){a.classList.remove('lgrun');return}
  if(had)a.focus({preventScroll:true});
  img.animate([f,{translate:'0 0',rotate:'0deg',scale:'1'}],{duration:520,easing:'cubic-bezier(.2,.7,.2,1)'}).finished.catch(()=>{}).then(()=>{if(!R)a.classList.remove('lgrun')})}
document.addEventListener('click',e=>{
  const a=e.target.closest?.(SEL);if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;
  if(R){e.preventDefault();const b=R.img.getBoundingClientRect();if(e.target===R.img)aim({x:R.x+(e.clientX-b.left-b.width/2)*2,y:R.y+(e.clientY-b.top-b.height/2)*2});return}
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  if(start(a))e.preventDefault()});
document.addEventListener('dragstart',e=>{if(e.target.closest?.(SEL))e.preventDefault()});
addEventListener('resize',()=>{if(!R)return;const b=R.img.getClientRects().length&&room(R.a,R.img);if(!b){stop();return}R.box=b;R.x=clamp(R.x,b.x0,b.x1);R.y=clamp(R.y,b.y0,b.y1);aim()});
}

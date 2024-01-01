/* 首頁的 LOGO：點了四個字會在空白處各自亂跑，按復原回到原位 */
{
const st=document.createElement('style');
st.textContent=`
.lgrun{position:relative;z-index:1}.lgrun>img{visibility:hidden}
.lgch{position:absolute;cursor:pointer;will-change:translate}
.lgch i{position:absolute;inset:0;overflow:hidden}.lgch img{position:absolute!important;display:block;max-width:none;height:auto!important}
.lgback{position:absolute;z-index:3;min-height:44px;padding:0 14px;border:1px solid #E3DFD5;border-radius:22px;background:#FBFAF6;color:#595959;font:700 15px/1 "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif;cursor:pointer;white-space:nowrap}
.lgback:hover{border-color:#F7A44A}.lgback:focus-visible{outline:3px solid #F7A44A;outline-offset:2px}`;
document.head.append(st);
/* 四個字在圖裡的範圍（左、上、寬、高）與沿斜縫切開的形狀，圖是 480×480 */
const G=[[31,33,227,188,'0 0,269 0,214 240,0 240'],[221,33,227,188,'269 0,480 0,480 240,214 240'],[29,252,227,188,'0 240,264 240,210 480,0 480'],[220,252,227,188,'264 240,480 240,480 480,210 480']];
const pc=v=>(v/4.8).toFixed(3)+'%',SEL='body.home:not(.editing) .top .brand,body.home:not(.editing) .hlogo',S=.92,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.min(Math.max(a,b),Math.max(a,v));
let R=null;
/* 能跑的範圍：電腦是左欄作者卡片以上，手機是主視覺。每個字各算自己能移動多遠 */
function rooms(a){
  const b=a.querySelector(':scope>img').getBoundingClientRect(),card=!a.matches('.hlogo');let r;
  if(!card){const h=a.parentNode.getBoundingClientRect(),c=document.querySelector('.hleft .credit')?.getBoundingClientRect();r={l:h.left,t:h.top-a.parentNode.scrollTop,r:h.right,b:c?c.top:h.bottom}}
  else r=(k=>k&&{l:k.left,t:k.top,r:k.right,b:k.bottom})(document.querySelector('.kv-m')?.getBoundingClientRect());
  if(!b.width||!r||r.r-r.l<120||r.b-r.t<120)return null;
  const k=b.width/480;return G.map(([x,y,w,h])=>{const mx=b.left+(x+w/2)*k,my=b.top+(y+h/2)*k,hw=w*k*S/2+8,hh=h*k*S/2+12;return {mx:(x+w/2)*k,my:(y+h/2)*k,x0:r.l+hw-mx,x1:r.r-hw-mx,y0:r.t+hh-my,y1:r.b-hh-my}})}
/* 挑下一個目的地；有 from 就是要逃離那一點 */
function aim(c,from){let n=0,x,y;const b=c.box;do{x=rnd(b.x0,b.x1);y=rnd(b.y0,b.y1)}while(++n<10&&(Math.hypot(x-c.x,y-c.y)<60||from&&(x-c.x)*(c.x-from.x)+(y-c.y)*(c.y-from.y)<0));c.tx=x;c.ty=y;c.v=from?rnd(from.v||420,(from.v||420)+90):rnd(120,280);c.rest=0}
function start(a){
  const img=a.querySelector('img'),box=img&&rooms(a);if(!box)return false;
  const C=G.map(([x,y,w,h,p],i)=>{const el=document.createElement('span');el.className='lgch';el.setAttribute('aria-hidden','true');el.style.cssText=`left:${pc(x)};top:${pc(y)};width:${pc(w)};height:${pc(h)}`;
    el.innerHTML=`<i><img class="${img.className}" alt="" decoding="sync" draggable="false" style="width:${48000/w}%;left:${-x/w*100}%;top:${-y/h*100}%;clip-path:polygon(${p.split(',').map(q=>q.split(' ').map(pc).join(' ')).join(',')})"></i>`;el.querySelector('img').src=img.src;
    return {el,box:box[i],x:0,y:0,s:1,ph:rnd(0,6),lean:0,rest:0,cool:0,wait:i*.09}});
  a.classList.add('lgrun');a.append(...C.map(c=>c.el));
  const btn=document.createElement('button');btn.type='button';btn.className='lgback';btn.textContent='↺ 復原';btn.setAttribute('aria-label','讓 LOGO 回到原位');a.after(btn);
  R={a,img,btn,C,last:0,t0:performance.now()};C.forEach(c=>aim(c));
  btn.onclick=()=>{if(performance.now()-R.t0>400)stop(true)};btn.focus({preventScroll:true});R.id=requestAnimationFrame(step);return true}
function step(t){
  if(!R)return;if(!R.a.isConnected||!R.a.getClientRects().length||document.body.classList.contains('editing')){stop();return}
  R.id=requestAnimationFrame(step);const dt=Math.min(.04,(t-R.last)/1000||.016);R.last=t;
  /* 撞到就各自彈開 */
  const C=R.C;for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){const p=C[i],q=C[j];if(p.cool>0||q.cool>0||t-R.t0<900)continue;
    const px=p.box.mx+p.x,py=p.box.my+p.y,qx=q.box.mx+q.x,qy=q.box.my+q.y;if(Math.abs(px-qx)<44&&Math.abs(py-qy)<38){aim(p,{x:p.x+qx-px,y:p.y+qy-py,v:260});aim(q,{x:q.x+px-qx,y:q.y+py-qy,v:260});p.cool=q.cool=.4}}
  for(const c of C){if(c.wait>0){c.wait-=dt;continue}c.cool-=dt;c.s+=(S-c.s)*Math.min(1,dt*7);let hop=0,tilt=0;
    if(c.rest>0){c.rest-=dt;c.lean*=.85;tilt=Math.sin(t/170+c.ph)*4;if(c.rest<=0)aim(c)}
    else{const dx=c.tx-c.x,dy=c.ty-c.y,d=Math.hypot(dx,dy),m=c.v*dt;
      if(d<=m||d<1){c.x=c.tx;c.y=c.ty;if(Math.random()<.45)c.rest=rnd(.3,1.1);else aim(c)}
      else{c.x+=dx/d*m;c.y+=dy/d*m;c.lean+=((dx/d)*9-c.lean)*Math.min(1,dt*8)}
      c.ph+=dt*(8+c.v/32);hop=Math.abs(Math.sin(c.ph))*7;tilt=Math.sin(c.ph)*7}
    c.el.style.translate=`${c.x.toFixed(1)}px ${(c.y-hop).toFixed(1)}px`;c.el.style.rotate=(c.lean+tilt).toFixed(1)+'deg';c.el.style.scale=c.s.toFixed(3)}}
function stop(run){
  if(!R)return;const {a,btn,C,id}=R,had=document.activeElement===btn;R=null;cancelAnimationFrame(id);btn.remove();
  const end=()=>{C.forEach(c=>c.el.remove());if(!R)a.classList.remove('lgrun')};if(!run){end();return}
  a.dataset.back=1;if(had)a.focus({preventScroll:true});
  Promise.all(C.map((c,i)=>c.el.animate([{translate:c.el.style.translate||'0 0',rotate:c.el.style.rotate||'0deg',scale:c.el.style.scale||'1'},{translate:'0 0',rotate:'0deg',scale:'1'}],{duration:480,delay:i*70,easing:'cubic-bezier(.2,.7,.2,1)',fill:'both'}).finished.catch(()=>{}))).then(()=>{delete a.dataset.back;end()})}
document.addEventListener('click',e=>{
  const a=e.target.closest?.(SEL);if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return;
  if(a.dataset.back){e.preventDefault();return}
  if(R){e.preventDefault();const c=R.C.find(c=>c.el.contains(e.target));if(c){const b=c.el.getBoundingClientRect();aim(c,{x:c.x+e.clientX-b.left-b.width/2,y:c.y+e.clientY-b.top-b.height/2});c.cool=.7}return}
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  if(start(a))e.preventDefault()});
document.addEventListener('dragstart',e=>{if(e.target.closest?.(SEL))e.preventDefault()});
addEventListener('resize',()=>{if(!R)return;const B=R.a.getClientRects().length&&rooms(R.a);if(!B){stop();return}R.C.forEach((c,i)=>{const b=c.box=B[i];c.x=clamp(c.x,b.x0,b.x1);c.y=clamp(c.y,b.y0,b.y1);aim(c)})});
}

/* 首頁的 LOGO：點了四個字往四周彈飛，像彈珠一樣碰撞到停，之後偶爾各自亂晃一小段；再點字可以彈它，按哨子叫回原位 */
{
const st=document.createElement('style');
st.textContent=`
.lgrun{position:relative;z-index:1}.lgrun>img{visibility:hidden}
.lgch{position:absolute;cursor:pointer;will-change:translate}
.lgch,.lgback{touch-action:manipulation}.lgch::after{content:'';position:absolute;inset:-6px}
.lgch i{position:absolute;inset:0;overflow:hidden}.lgch img{position:absolute!important;display:block;max-width:none;height:auto!important}
.lgback{position:absolute;z-index:3;width:44px;height:44px;margin:0 0 0 -6px;padding:12px;border:0;background:none;color:#000;cursor:pointer}
@media(max-width:899px){.lgback{color:#595959}body.haskv:not(.kvdark) .lgback{color:#FBFAF6;filter:drop-shadow(0 1px 3px rgba(0,0,0,.55))}}
.lgback svg{display:block;width:20px;height:20px}
.lgart{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none}.lgart,.lgart span{overflow:visible!important}
.lgart>*{z-index:2;position:absolute;left:0;top:0;opacity:0;line-height:1;white-space:nowrap;font-family:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif}
.lgart .pp{width:38px;height:44px;margin:-22px 0 0 -19px;background:#FBFAF6;border-radius:2px;box-shadow:0 0 5px rgba(60,50,30,.2),0 5px 9px -3px rgba(60,50,30,.4)}
.lgart .pp svg{position:absolute;inset:0;width:100%;height:100%;visibility:hidden}
.lgart .pp b{position:absolute;inset:0;display:grid;place-items:center;font-size:25px;font-weight:400;opacity:0}
.lgart .dr{width:42px;height:38px;margin:-19px 0 0 -21px;display:grid;place-items:center;font-size:23px;background:#E3DFD5;border-radius:50%}
.lgart .dr::before,.lgart .dr::after{content:'';position:absolute;background:#E3DFD5;border-radius:50%}
.lgart .dr::before{width:8px;height:8px;left:calc(50% - 4px);bottom:-9px}.lgart .dr::after{width:4px;height:4px;left:calc(50% - 2px);bottom:-16px}
.lgart .em{font-size:20px;margin:-10px 0 0 -10px}.lgart .br{font-size:23px;margin:-21px 0 0 -2px;transform-origin:10% 90%}.lgart .bin{font-size:26px;margin:-13px 0 0 -13px}
.lgart .sm{z-index:-1;width:15px;height:15px;margin:-7px 0 0 -7px;border-radius:50%;background:#595959;filter:blur(2px)}
.lgart .dots{font:900 20px/1 sans-serif;color:#595959;background:#E3DFD5;border-radius:11px;padding:0 7px 7px;margin:-12px 0 0 -16px}
.lgback:focus-visible{outline:3px solid #F7A44A;outline-offset:2px}`;
document.head.append(st);
/* 四個字在圖裡的範圍（左、上、寬、高）與沿斜縫切開的形狀，圖是 480×480 */
const G=[[31,33,227,188,'0 0,269 0,214 240,0 240'],[221,33,227,188,'269 0,480 0,480 240,214 240'],[29,252,227,188,'0 240,264 240,210 480,0 480'],[220,252,227,188,'264 240,480 240,480 480,210 480']];
const pc=v=>(v/4.8).toFixed(3)+'%',SEL='body.home:not(.editing) .top .brand,body.home:not(.editing) .hlogo',S=.92,DEG=Math.PI/180,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.min(Math.max(a,b),Math.max(a,v));
const WH='<svg aria-hidden="true" fill="currentColor" viewBox="0 0 512 512"><path fill-rule="evenodd" d="M40 510C38 510 35 510 34 509C30 508 26 507 25 506C24 505 22 505 22 504C12 499 4 487 1 476C1 475 1 473 0 472C-0 470 -0 462 0 460C1 459 1 457 2 455C2 454 2 452 3 452C3 452 3 451 3 451C3 447 9 438 17 431C25 423 25 423 22 419C21 417 14 403 14 402C14 402 14 401 13 400C4 379 -2 342 0 321C1 319 1 315 2 312C3 297 8 279 13 267C14 266 14 265 15 264C15 262 21 252 22 249C25 243 33 232 33 231C34 231 35 229 36 228C44 217 57 204 67 196C76 190 80 187 87 183C88 182 89 182 90 181C91 180 94 179 96 178C99 176 102 174 104 173C107 172 111 170 114 169C116 167 121 165 123 164C125 162 130 160 132 159C135 157 139 155 141 154C149 150 171 138 177 135C183 132 193 135 196 141C197 142 198 144 199 147C202 152 206 159 210 167C211 169 212 172 213 172C213 171 215 170 227 164C230 163 235 160 238 159C240 157 245 155 247 154C252 151 261 146 263 145C265 144 265 143 264 141C264 140 262 137 261 134C259 132 257 127 255 124C254 121 252 117 251 116C245 105 248 98 261 91C265 89 269 87 271 86C273 85 277 82 280 81C284 79 288 77 290 76C292 75 296 73 299 71C302 69 306 67 308 66C310 65 314 63 316 62C319 60 324 58 326 57C328 55 333 53 336 52C338 50 343 48 345 47C347 45 351 43 354 42C357 40 361 38 363 37C365 36 369 34 373 32C376 30 380 28 382 27C384 26 388 24 390 23C393 21 398 19 400 18C402 16 406 14 409 13C411 12 415 10 418 8C420 7 423 5 426 4C436 -2 444 1 450 12C452 17 457 25 460 31C461 33 463 38 464 40C466 43 468 47 469 50C471 52 473 56 474 58C475 61 477 65 479 67C480 69 482 74 484 76C485 79 487 83 488 86C490 88 492 92 493 94C494 96 496 100 498 104C506 120 507 121 512 130C512 131 512 137 512 138C511 138 511 140 510 141C508 144 506 146 500 149C498 150 493 153 490 154C488 156 482 159 478 161C474 163 469 165 466 167C464 168 459 171 456 172C453 174 448 177 445 178C442 180 437 182 434 184C431 185 426 188 424 189C421 191 416 193 412 195C409 197 405 199 402 201C400 202 395 204 392 206C366 219 362 222 355 230C342 245 338 265 342 283C343 285 344 288 345 290C353 322 352 357 341 388C339 396 338 398 335 406C317 446 280 481 238 497C237 498 235 498 234 499C231 500 219 503 214 504C212 505 210 505 209 506C208 506 205 506 197 507C190 509 180 509 171 509C156 508 148 507 134 504C127 502 118 500 109 496C104 494 92 488 90 487L88 486L81 493C75 500 67 506 65 506C65 506 64 506 63 507C59 509 54 510 50 510C45 511 45 511 40 510zM48 480C53 479 64 469 63 468C61 467 52 458 47 453L42 448L38 452C31 459 29 463 30 469C32 477 40 482 48 480zM183 433C190 432 194 432 196 431C197 431 199 430 200 430C222 424 243 409 257 389C260 383 265 375 267 370C268 368 268 366 269 366C269 363 270 363 271 356C274 345 275 326 274 317C273 315 273 313 272 311C272 309 272 308 272 307C271 306 271 305 270 304C265 285 253 267 237 254C235 253 227 247 226 247C226 247 225 246 224 246C217 242 204 237 195 236C193 235 190 235 189 234C182 233 166 234 158 236C121 244 91 270 80 304C79 308 77 314 77 318C76 320 76 322 75 324C75 327 75 345 76 349C76 355 77 359 79 365C82 376 90 391 99 401C112 416 131 427 149 431C151 431 153 432 154 432C162 434 174 434 183 433zM164 403C159 403 158 402 154 401C137 397 121 384 113 368C109 362 107 356 105 347C105 343 105 329 105 325C109 308 115 297 126 285C135 277 147 270 156 267C157 267 159 266 160 266C195 256 234 279 242 315C243 316 243 318 244 319C244 323 244 339 244 344C236 382 201 409 164 403zM154 120C153 119 151 119 150 119C148 118 146 118 145 118C144 117 142 117 141 117C137 116 135 115 131 115C128 114 125 113 122 113C121 112 119 112 118 112C117 111 114 111 113 110C99 108 95 94 104 85C108 80 113 80 123 82C124 82 126 83 128 83C129 83 132 84 135 85C141 86 142 86 147 87C160 90 164 91 166 92C182 101 172 124 154 120zM186 79C183 78 181 77 179 75C178 73 177 72 172 62C167 53 163 45 160 40C154 28 153 27 153 24C153 15 159 8 167 8C174 8 179 11 183 19C184 21 186 25 188 28C189 30 191 35 192 37C194 40 196 44 198 47C204 60 205 61 205 64C205 74 196 82 186 79zM238 77C229 76 224 65 227 58C227 57 227 56 228 55C228 55 228 53 229 52C229 52 230 48 232 46C233 43 234 39 234 38C235 38 235 36 236 36C236 35 236 34 236 33C237 33 237 31 238 30C238 30 239 26 240 24C243 18 244 16 245 13C252 -2 273 3 273 19C273 23 273 25 269 34C268 35 268 36 268 37C267 37 267 39 266 40C266 40 265 44 264 46C262 49 261 53 261 54C260 54 260 56 260 56C259 57 259 58 258 59C258 60 257 63 256 65C252 74 246 78 238 77z"/></svg>';
let R=null;
/* 能彈的範圍：電腦是左欄作者卡片以上，手機是主視覺。座標以 LOGO 左上角為原點 */
function room(a){
  const b=a.querySelector(':scope>img').getBoundingClientRect();let r;
  if(a.matches('.hlogo')){const h=a.parentNode.getBoundingClientRect(),c=document.querySelector('.hleft .credit')?.getBoundingClientRect();r={l:h.left,t:h.top-a.parentNode.scrollTop,r:h.right,b:c?c.top:h.bottom}}
  else r=(k=>k&&{l:k.left,t:k.top,r:k.right,b:k.bottom})(document.querySelector('.kv-m')?.getBoundingClientRect());
  if(!b.width||!r||r.r-r.l<120||r.b-r.t<120)return null;
  return {l:r.l-b.left+3,t:r.t-b.top+3,r:r.r-b.left-3,b:r.b-b.top-3,k:b.width/480,ox:b.left,oy:b.top}}
const btnBox=()=>{const q=R.btn.firstChild.getBoundingClientRect(),o=R.box;R.bb={l:q.left-o.ox-4,t:q.top-o.oy-4,r:q.right-o.ox+4,b:q.bottom-o.oy+4}};
/* 給一個字外力：往 (dx,dy) 方向彈出去 */
function kick(c,dx,dy,v){const d=Math.hypot(dx,dy)||1;c.vx=dx/d*v;c.vy=dy/d*v;c.w=rnd(160,420)*(Math.random()<.5?-1:1);c.walk=null;paintStop(c,true)}
/* 亂晃：挑附近一個空位，小跳著走過去；找不到空位就再等等 */
function stroll(c){
  const o=R.box,D=205*o.k,b=R.bb,m=D/2+9;
  for(let i=0;i<14;i++){const a=rnd(0,6.283),d=rnd(24,60),x=c.x+Math.cos(a)*d,y=c.y+Math.sin(a)*d;
    if(x<o.l+m||x>o.r-m||y<o.t+m||y>o.b-m)continue;
    if(R.C.some(q=>q!==c&&Math.hypot(q.x-x,q.y-y)<D+6)||R.C[2].art&&Math.hypot(x-R.C[2].art.px,y-R.C[2].art.py)<56||Math.hypot(x-clamp(x,b.l,b.r),y-clamp(y,b.t,b.b))<D/2+3)continue;
    c.rot-=Math.round(c.rot/360)*360;c.walk={ux:Math.cos(a),uy:Math.sin(a),d,go:0,r0:c.rot};return}
  c.due=0}
/* 「迷」慢慢走到角落畫畫：想得很厲害，畫出來是另一回事 */
const IDEA=[['🐉','🐛'],['🦁','🐱'],['🦅','🐔'],['👭','👭','love']];
let nth=Math.floor(rnd(0,IDEA.length)),proud=false;
function paintGo(pick){
  const c=R.C[2],o=R.box;if(c.art||c.vx||c.vy)return false;
  /* 左下或右下，優先挑沒有被別的字佔住、比較近的；紙靠牆，「迷」面向角落 */
  const s=[1,-1].map(k=>{const wall=k>0?o.r:o.l,px=wall-k*25,x=wall-k*74,y=o.b-29;return {k,px,py:o.b-27,x,y,d:Math.hypot(x-c.x,y-c.y),busy:R.C.some(q=>q!==c&&(Math.hypot(q.x-x,q.y-y)<48||Math.hypot(q.x-px,q.y-o.b+27)<46))}}).sort((a,b)=>a.busy-b.busy||a.d-b.d)[0];
  const box=document.createElement('span');box.className='lgart';box.setAttribute('aria-hidden','true');const [dream,real,love]=IDEA[(pick??nth++)%IDEA.length];if(!love)proud=!proud;
  box.innerHTML=`<span class="pp"><svg viewBox="0 0 38 44"><path d="M7 30C10 8 17 8 18 22S26 34 30 12"/><path d="M8 14L30 18L10 23L31 28L9 34L28 37"/><path d="M20 9C6 9 6 36 20 35S33 10 18 12"/></svg><b>${real}</b></span><span class="dr">${dream}</span><span class="br">🖌️</span><span class="em sw">💦</span><span class="em s1">✨</span><span class="em s2">✨</span>${'<span class="em fl"></span>'.repeat(4)}${'<span class="sm"></span>'.repeat(6)}<span class="dots">…</span><span class="bin">🗑️</span>`;
  R.a.append(box);const q=n=>box.querySelector(n);
  c.walk=null;c.rot-=Math.round(c.rot/360)*360;c.due=0;c.art={...s,box,proud,love,t:0,on:false,go:0,late:0,r0:c.rot,e:{pp:q('.pp'),b:q('.pp b'),L:[...box.querySelectorAll('path')],dr:q('.dr'),br:q('.br'),sw:q('.sw'),s1:q('.s1'),s2:q('.s2'),dots:q('.dots'),fl:[...box.querySelectorAll('.fl')].map(e=>({e,n:-1,x:0,r:0})),sm:[...box.querySelectorAll('.sm')],bin:q('.bin')}};wake();return true}
/* 被撞到、被點到或哨聲響起就不畫了 */
function paintStop(c,hit){const a=c.art;if(!a)return;c.art=null;c.hop=c.tilt=0;if(!hit||!a.on){a.box.remove();return}
  const v=[...a.box.children].filter(e=>+e.style.opacity>.1);Promise.all(v.map(e=>e.animate({translate:[e.style.translate,`${a.px+rnd(-40,40)}px ${a.py-60}px`],rotate:['0deg',rnd(-300,300)+'deg'],opacity:[1,0]},{duration:520,easing:'ease-out',fill:'forwards'}).finished.catch(()=>{}))).then(()=>a.box.remove())}
const ez=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},pop=x=>{x=clamp(x,0,1);return x<.7?x/.7*1.15:1.15-(x-.7)/.3*.15};
const put=(e,x,y,s=1,o=1,rot=0)=>{e.style.translate=`${x.toFixed(1)}px ${y.toFixed(1)}px`;e.style.scale=s.toFixed(3);e.style.opacity=o.toFixed(2);e.style.rotate=rot.toFixed(1)+'deg'};
/* 畫女女談戀愛：飄出亂七八糟的念頭、頭頂冒煙，畫完就倒下 */
const MIND=['🌼','🐍','👌','🤔','😶‍🌫️','😫','🫪','💃','🙏','🎊','⛏️','🕯️','🍷','🏫','🏰','⚡','🌈','㊗️','🐶','🐺','🐱','🦊','🦁','🐧','🐥','🦌'];
let deck=[],okMind;
/* 裝置畫不出來的 emoji（空方框或拆成兩個）就跳過 */
const mind=()=>[...(okMind||=(()=>{const v=document.createElement('canvas');v.width=v.height=40;const g=v.getContext('2d',{willReadFrequently:true});g.font='24px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';g.textBaseline='top';const w=g.measureText('🤔').width;
  return MIND.filter(m=>{if(g.measureText(m).width>w*1.5)return false;g.clearRect(0,0,40,40);g.fillText(m,2,6);const d=g.getImageData(0,0,40,40).data;for(let i=0;i<d.length;i+=4)if(d[i+3]>99&&Math.abs(d[i]-d[i+2])>12)return true;return false})})())];
function loveStep(c,a,t,end){
  const E=a.e,k=a.k;
  if(t>7.6&&t<8.5)c.hop=Math.abs(Math.sin((t-7.6)/.9*Math.PI))*13;
  if(t>8.5){const f=clamp((t-8.5)/.45,0,1);c.tilt=-k*82*(f*f)*ez((12.2-t)/.5);if(t>8.95&&t<9.25)c.hop=Math.sin((t-8.95)/.3*Math.PI)*3}
  const g=c.tilt*DEG,top=(x,y)=>[c.x+x*Math.cos(g)-y*Math.sin(g),c.y-c.hop+x*Math.sin(g)+y*Math.cos(g)];
  /* 動筆時，亂七八糟的東西從紙上隨機飄出來，畫完就停；抽完一輪才會重複 */
  E.fl.forEach((s,i)=>{const h=t-3.2-i*.36,n=Math.floor(h/1.45),q=h/1.45-n;if(h>0&&t<7&&n!==s.n){s.n=n;if(!deck.length)deck=mind().sort(()=>Math.random()-.5);s.e.textContent=deck.pop()||'';s.x=rnd(-13,13);s.r=rnd(-22,22)}
    put(s.e,a.px+s.x*(1+q)-k*q*8+Math.sin(q*5+i)*4,a.py-4-q*66,.45+Math.min(1,q*3)*.55,h>0?Math.min(1,q*7,(1-q)*3)*(1-ez((t-6.9)/.3)):0,s.r*q)});
  /* 煙越來越多，從「迷」後面往上飄 */
  const hot=clamp((t-4.8)/2.6,0,1),[sx,sy]=top(0,-9);
  E.sm.forEach((e,i)=>{const h=t-4.8-i*.24,q=h%1.44/1.44;put(e,sx+Math.sin(q*5+i*2)*5+(i%3-1)*6*q,sy-q*(34+hot*18),(.45+q*1.1)*(.6+hot*.4),h>0?.6*hot**.5*Math.min(1,q*6)*(1-q)*end:0)})}
function paintStep(c,dt){
  const a=c.art,k=a.k;if(c.vx||c.vy){paintStop(c,true);return}
  /* 佔到位子的字往旁邊讓開 */
  for(const q of R.C)if(q!==c&&!q.vx&&!q.vy){const n=Math.hypot(q.x-a.px,q.y-a.py)<52;if(n||!a.on&&Math.hypot(q.x-a.x,q.y-a.y)<50){q.walk=null;if(!n)q.x-=a.k*24*dt;q.y-=50*dt;q.due=0}}
  if(!a.on){ /* 緩緩蹭過去 */
    const dx=a.x-c.x,dy=a.y-c.y,d=Math.hypot(dx,dy),m=26*dt;a.go+=m;a.late+=dt;c.rot=a.r0*Math.max(0,1-a.go/14);
    if(d<=m){c.x=a.x;c.y=a.y;c.rot=c.hop=c.tilt=0;a.on=true}else{c.x+=dx/d*m;c.y+=dy/d*m;c.tilt=Math.sin(a.go*.42)*4.5;c.hop=Math.abs(Math.sin(a.go*.42))*1.6}
    if(a.late>25)paintStop(c);return}
  const t=a.t+=dt,E=a.e,hx=c.x,hy=c.y-53;c.x=a.x;c.y=a.y;c.hop=c.tilt=0;
  const end=1-ez((t-11.6)/.6);
  /* 鋪紙 → 想像 → 動筆（紙上先不顯示，線只用來帶筆的路徑） → 看成品 → 得意或丟掉 */
  const love=a.love,bin=a.proud||love?0:ez((t-9.7)/.6);
  put(E.pp,a.px-k*bin*3,a.py-Math.sin(bin*Math.PI)*24+bin*4,pop(t/.35)*(1-bin*.86),t>.01?end*(bin>=1?0:1):0,k*(3+bin*300));
  put(E.dr,hx,hy-Math.sin(t*3)*1.5,pop((t-.7)/.35),t>.7?1-ez((t-2.7)/.3):0);
  if(t>.8&&t<2.8)c.tilt=Math.sin(t*3)*3;
  const p=(t-3)/4.2,w=p>0&&p<1;
  if(w){const i=Math.min(2,Math.floor(p*3)),l=E.L[i],g=l.getPointAtLength(l.getTotalLength()*(p*3-i));put(E.br,a.px-19+g.x,a.py-22+g.y,1,1,Math.sin(t*22)*(love?7+p*16:7));E.br.style.scale=`${-k} 1`;c.tilt=k*5+Math.sin(t*(love?34:22))*(love?2+p*4:2);c.hop=Math.abs(Math.sin(t*11))*(love?1.4+p*3:1.4)}else put(E.br,a.px,a.py,1,0);
  const s=(t-4.6)%1.3/1.3;put(E.sw,c.x+k*(19+s*7),c.y-37+s*4,.9,!love&&t>4.6&&t<7.2?1-s:0);E.sw.style.scale=`${k} 1`;
  const f=pop((t-7.6)/.4);E.b.style.opacity=t>7.6?1:0;E.b.style.scale=f.toFixed(3);
  if(love){loveStep(c,a,t,end);if(t>=12.3)paintStop(c);return}
  put(E.dots,hx,hy+15,pop((t-8.2)/.25),t>8.2&&t<9.5?1:0);if(t>7.4&&t<9.6)c.tilt=k*8*ez((t-7.6)/.4);
  if(a.proud){const h=t-9.7;if(h>0&&h<1.5){c.hop=Math.abs(Math.sin(h*Math.PI*2))*9;c.tilt=Math.sin(h*Math.PI*2)*5}
    for(const [e,x,y,o] of [[E.s1,c.x-k*28,c.y-24,0],[E.s2,a.px,a.py-34,.35]]){const q=(h-o)%.9/.9;put(e,x,y,.6+Math.sin(q*Math.PI)*.6,h>o&&h<2?Math.sin(q*Math.PI):0)}}
  else{put(E.bin,a.px,a.py+8,pop((t-9.4)/.3),t>9.4?end:0,t>10.3&&t<10.6?Math.sin(t*50)*8:0);if(t>10.3)c.tilt=-k*9*ez((t-10.3)/.4)*end}
  if(t>=12.3)paintStop(c)}
const moving=c=>c.art||c.vx||c.vy||c.w||c.walk||!c.free||c.s-S>.002;
function burst(){const m=240*R.box.k;for(const c of R.C){const a=Math.atan2(c.y-m,c.x-m)+rnd(-.45,.45);kick(c,Math.cos(a),Math.sin(a),rnd(720,900))}wake()}
function wake(){if(R&&!R.id){clearTimeout(R.tm);R.last=performance.now();R.id=requestAnimationFrame(step)}}
function start(a){
  const img=a.querySelector('img'),box=img&&room(a);if(!box)return false;
  const C=G.map(([x,y,w,h,p])=>{const el=document.createElement('span');el.className='lgch';el.setAttribute('aria-hidden','true');el.style.cssText=`left:${pc(x)};top:${pc(y)};width:${pc(w)};height:${pc(h)}`;
    el.innerHTML=`<i><img class="${img.className}" alt="" decoding="sync" draggable="false" style="width:${48000/w}%;left:${-x/w*100}%;top:${-y/h*100}%;clip-path:polygon(${p.split(',').map(q=>q.split(' ').map(pc).join(' ')).join(',')})"></i>`;el.querySelector('img').src=img.src;
    const hx=(x+w/2)*box.k,hy=(y+h/2)*box.k;return {el,hx,hy,x:hx,y:hy,vx:0,vy:0,rot:0,w:0,s:1,hop:0,tilt:0,walk:null,due:0,hw:w*box.k*S/2,hh:h*box.k*S/2,free:false,age:0}});
  a.classList.add('lgrun');a.append(...C.map(c=>c.el));
  const btn=document.createElement('button');btn.type='button';btn.className='lgback';btn.innerHTML=WH;btn.setAttribute('aria-label','吹哨子，把 LOGO 叫回原位');a.after(btn);
  R={a,img,btn,C,box,t0:performance.now(),id:0};btnBox();
  btn.onclick=()=>{if(performance.now()-R.t0>400)stop(true)};btn.focus({preventScroll:true});burst();return true}
function walls(c){
  const o=R.box,s=Math.abs(Math.sin(c.rot*DEG)),k=Math.abs(Math.cos(c.rot*DEG)),w=c.hw*k+c.hh*s,h=c.hw*s+c.hh*k;
  if(c.x<o.l+w){c.x=o.l+w;if(c.vx<0){c.vx*=-.84;c.w=c.w*.6-c.vy*.4}}else if(c.x>o.r-w){c.x=o.r-w;if(c.vx>0){c.vx*=-.84;c.w=c.w*.6+c.vy*.4}}
  if(c.y<o.t+h){c.y=o.t+h;if(c.vy<0){c.vy*=-.84;c.w=c.w*.6+c.vx*.4}}else if(c.y>o.b-h){c.y=o.b-h;if(c.vy>0){c.vy*=-.84;c.w=c.w*.6-c.vx*.4}}}
function sim(dt){
  const C=R.C,D=205*R.box.k,b=R.bb;
  for(const c of C){
    if(c.art)paintStep(c,dt);
    if(c.walk){const k=c.walk,m=Math.min(52*dt,k.d-k.go);if(c.vx||c.vy)c.walk=null;else{k.go+=m;c.x+=k.ux*m;c.y+=k.uy*m;c.rot=k.r0*Math.max(0,1-k.go/12);if(k.go>=k.d-.01){c.walk=null;c.rot=0}
      const n=Math.max(2,Math.round(k.d/13)),p=k.go/k.d*n*Math.PI;c.hop=Math.abs(Math.sin(p))*4;c.tilt=Math.sin(p)*5}}
    if(!c.walk&&!c.art)c.hop=c.tilt=0;
    c.x+=c.vx*dt;c.y+=c.vy*dt;c.rot+=c.w*dt;c.s+=(S-c.s)*Math.min(1,dt*12);c.age+=dt;
    /* 哨子是障礙物；一開始疊在它底下的字，先離開才算數 */
    let dx=c.x-clamp(c.x,b.l,b.r),dy=c.y-clamp(c.y,b.t,b.b),d=Math.hypot(dx,dy);const r=D/2;
    if(d>=r||c.age>2.5)c.free=true;
    if(c.free&&d<r){if(!d){const right=b.r-c.x<b.b-c.y;dx=right?1:0;dy=right?0:1;d=1;if(right)c.x=b.r+r;else c.y=b.b+r}else{c.x+=dx/d*(r-d);c.y+=dy/d*(r-d)}
      const n=(c.vx*dx+c.vy*dy)/d;if(n<0){c.vx-=1.8*n*dx/d;c.vy-=1.8*n*dy/d}}
    if(c.free){const v=Math.hypot(c.vx,c.vy),q=v-(v*.6+95)*dt;if(q<=0)c.vx=c.vy=0;else{c.vx*=q/v;c.vy*=q/v}
      const u=Math.abs(c.w)-(Math.abs(c.w)*.9+60)*dt;c.w=u<=0||!c.vx&&!c.vy&&u<25?0:Math.sign(c.w)*u}}
  /* 字和字互撞：交換撞擊方向的速度 */
  for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){const p=C[i],q=C[j],dx=q.x-p.x||.01,dy=q.y-p.y,d=Math.hypot(dx,dy);if(d>=D)continue;if(p.walk||q.walk)p.walk=q.walk=null;
    const nx=dx/d,ny=dy/d,n=(q.vx-p.vx)*nx+(q.vy-p.vy)*ny,g0=p.art?0:q.art?2:1,e=(D-d)/2;p.x-=nx*e*g0;p.y-=ny*e*g0;q.x+=nx*e*(2-g0);q.y+=ny*e*(2-g0);
    if(n<0){const g=n*.96,s=((q.vx-p.vx)*-ny+(q.vy-p.vy)*nx)*.5;p.vx+=g*nx;p.vy+=g*ny;q.vx-=g*nx;q.vy-=g*ny;p.w+=s;q.w+=s}}
  C.forEach(walls)}
const paint=()=>{for(const c of R.C){c.el.style.translate=`${(c.x-c.hx).toFixed(1)}px ${(c.y-c.hy-c.hop).toFixed(1)}px`;c.el.style.rotate=(c.rot+c.tilt).toFixed(1)+'deg';c.el.style.scale=c.s.toFixed(3)}};
function step(t){
  if(!R)return;if(!R.a.isConnected||!R.a.getClientRects().length||document.body.classList.contains('editing')){stop();return}
  const dt=clamp((t-R.last)/1000,0,.04);R.last=t;const n=Math.ceil(dt/.006);for(let i=0;i<n;i++)sim(dt/n);paint();
  /* 停下的字各自等約 5 秒再晃一下；大家都停著時先不更新，等時間到或下一次外力 */
  for(const c of R.C)if(moving(c))c.due=0;else if(!c.due)c.due=t+rnd(4000,6000);else if(t>=c.due){if(c===R.C[2]&&t>(R.pt||(R.pt=t+rnd(9000,16000)))&&paintGo())R.pt=t+rnd(45000,70000);else stroll(c)}
  if(R.C.some(moving)){R.id=requestAnimationFrame(step);return}
  R.id=0;R.tm=setTimeout(wake,Math.max(50,Math.min(...R.C.map(c=>c.due||t+2000))-performance.now()))}
/* 收起來。run：吹哨子，四個字先嚇一跳立正，再小跑步回原位 */
function stop(run){
  if(!R)return;const {a,btn,C,id,tm}=R,had=document.activeElement===btn;R=null;cancelAnimationFrame(id);clearTimeout(tm);C.forEach(c=>paintStop(c));btn.remove();
  const end=()=>{C.forEach(c=>c.el.remove());if(!R)a.classList.remove('lgrun')};if(!run){end();return}
  a.dataset.back=1;if(had)a.focus({preventScroll:true});
  Promise.all(C.map((c,i)=>{
    const x=c.x-c.hx,y=c.y-c.hy,r=c.rot-Math.round(c.rot/360)*360,d=Math.hypot(x,y),run=clamp(d*2.4,260,680),wait=430+i*60,T=wait+run,n=Math.max(2,Math.round(run/130)),lean=clamp(-x/14,-7,7);
    const F=(ms,px,py,rot,s,easing='ease-out')=>({offset:ms/T,translate:`${px.toFixed(1)}px ${py.toFixed(1)}px`,rotate:rot.toFixed(1)+'deg',scale:s,easing});
    const K=[F(0,x,y,r,c.s),F(130,x,y-9,0,1,'ease-in'),F(240,x,y,0,1),F(wait,x,y,0,1)];
    for(let j=1;j<=n*2;j++){const p=j/(n*2),q=p*p*(3-2*p),up=j%2;K.push(F(wait+run*p,x*(1-q),y*(1-q)-(up?6:0),j===n*2?0:lean+(up?(j%4===1?4:-4):0),1,'linear'))}
    return c.el.animate(K,{duration:T,fill:'both'}).finished.catch(()=>{})})).then(()=>{delete a.dataset.back;end()})}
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
addEventListener('resize',()=>{if(!R)return;const B=R.a.isConnected&&R.a.getClientRects().length&&room(R.a);if(!B){stop();return}R.box=B;btnBox();R.C.forEach(c=>{paintStop(c);c.walk=null;c.hop=c.tilt=0;walls(c)});paint();wake()});
}

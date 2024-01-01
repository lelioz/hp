(()=>{
  const ROOT=new URL('../',document.currentScript.src);

  const ico=out=>`<svg viewBox="0 0 16 16" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" style="display:inline-block;vertical-align:-.125em"><path d="${out?'M4 12 12 4M5.5 4H12v6.5':'M2.5 8h11M9 3.5 13.5 8 9 12.5'}"/></svg>`;

  function link(u){
    u=String(u||'').trim();if(!u)return null;
    if(/^www\./i.test(u))u='https://'+u;
    try{const x=new URL(u,ROOT);if(!/^(https?|mailto):$/.test(x.protocol))return null;
      const inside=x.origin===ROOT.origin&&x.pathname.startsWith(ROOT.pathname);
      return {href:x.href,inside,attr:inside?'':'target="_blank" rel="noopener"',icon:ico(!inside)}}catch(e){return null}
  }

  const pos=new Map();let back=false;
  document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(!a)return;
    pos.set(location.hash,scrollY);back=a.classList.contains('back')},true);
  function afterNav(){
    const y=back?pos.get(location.hash)||0:0;back=false;scrollTo(0,y);
    if(y)requestAnimationFrame(()=>scrollTo(0,y));
  }

  const dpr=()=>Math.min(2,Math.max(1,window.devicePixelRatio||1));

  function draw(im,sx,sy,sw,sh,w,h,bg){
    let src=im,cw=sw,ch=sh,x=sx,y=sy;
    while(cw/2>=w&&ch/2>=h){
      const c=document.createElement('canvas');c.width=Math.round(cw/2);c.height=Math.round(ch/2);
      const g=c.getContext('2d');g.imageSmoothingQuality='high';if(bg){g.fillStyle=bg;g.fillRect(0,0,c.width,c.height)}
      g.drawImage(src,x,y,cw,ch,0,0,c.width,c.height);src=c;cw=c.width;ch=c.height;x=y=0}
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');g.imageSmoothingQuality='high';
    if(bg){g.fillStyle=bg;g.fillRect(0,0,w,h)}g.drawImage(src,x,y,cw,ch,0,0,w,h);return cv}

  const BOX='https://lelioz.github.io';
  if(location.hash==='#ltb'){
    history.replaceState(null,'',location.pathname);
    const from=window.opener;
    if(from&&location.protocol==='https:'){
      const get=async e=>{
        if(e.origin!==BOX||e.source!==from||typeof e.data?.ltb!=='string')return;
        removeEventListener('message',get);
        try{await crypto.subtle.importKey('pkcs8',Uint8Array.from(atob(e.data.ltb),c=>c.charCodeAt(0)),{name:'RSA-OAEP',hash:'SHA-256'},false,['decrypt']);
          sessionStorage.setItem('ltb-key',e.data.ltb);if(e.data.keep===true)localStorage.setItem('ltb-key',e.data.ltb);
          window.opener=null;location.reload()}catch(_){}
      };
      addEventListener('message',get);from.postMessage('ltb-ready',BOX);
    }
  }
  const u8=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  async function open(name,fallback){
    let s=null;try{s=sessionStorage.getItem('ltb-key')||localStorage.getItem('ltb-key')}catch(e){}
    let code=null;
    if(s)try{
      const S=crypto.subtle,key=await S.importKey('pkcs8',u8(s),{name:'RSA-OAEP',hash:'SHA-256'},false,['decrypt']);
      const r=await fetch(new URL('assets/'+name+'.enc?t='+Date.now(),ROOT),{cache:'no-store'});if(!r.ok)throw new Error(name+' '+r.status);
      const v=await r.json(),aes=await S.importKey('raw',await S.decrypt({name:'RSA-OAEP'},key,u8(v.k)),'AES-GCM',false,['decrypt']);
      code=new TextDecoder().decode(await S.decrypt({name:'AES-GCM',iv:u8(v.iv)},aes,u8(v.ct)));
    }catch(e){console.warn(e)}
    if(code===null)return fallback();
    const el=document.createElement('script');el.textContent=code;document.body.appendChild(el);el.remove();
  }

  window.HP={ROOT,ico,link,afterNav,dpr,draw,open};
})();

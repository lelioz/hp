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

  const css=document.createElement('style');css.textContent=`
#upbox{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(30,28,24,.55)}
#upbox .box{width:100%;max-width:380px;padding:18px 18px 16px;background:var(--paper);border:1px solid var(--line);border-radius:10px;color:var(--ink)}
#upbox h3{margin:0 0 12px;font:700 18px "Noto Serif TC",serif}
#upbox .bar{height:10px;border-radius:999px;background:var(--folder);overflow:hidden}
#upbox .bar i{display:block;height:100%;width:0;background:var(--acc);transition:width .25s linear}
#upbox .row{display:flex;justify-content:space-between;gap:10px;margin-top:8px;font-size:14px;font-variant-numeric:tabular-nums}
#upbox .row b{font-weight:700}
#upbox p{margin:10px 0 0;font-size:13px;color:var(--mute);line-height:1.6}`;
  document.head.appendChild(css);

  const size=n=>n>=1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
  const dur=s=>s<5?'不到 5 秒':s<60?'大約還要 '+Math.ceil(s/5)*5+' 秒':'大約還要 '+Math.floor(s/60)+' 分 '+Math.round(s%60/5)*5+' 秒';
  function progress(){
    const el=document.createElement('div');el.id='upbox';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','儲存進度');
    el.innerHTML='<div class="box"><h3>儲存中</h3><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i></div><div class="row"><b class="pc">0%</b><span class="eta">估算時間中…</span></div><p class="what">準備中…</p><p>完成前請不要關閉網頁或切到別的 App。</p></div>';
    document.body.appendChild(el);
    const q=s=>el.querySelector(s);
    return {
      set(frac,what,eta){const n=Math.min(100,Math.floor(frac*100));q('.bar i').style.width=n+'%';q('.bar').setAttribute('aria-valuenow',n);q('.pc').textContent=n+'%';
        if(what!=null)q('.what').textContent=what;if(eta!=null)q('.eta').textContent=eta},
      close(){el.remove()}
    };
  }

  function postBlob(url,token,content,onSent){
    return new Promise((ok,no)=>{
      const x=new XMLHttpRequest();x.open('POST',url);
      x.setRequestHeader('Authorization','Bearer '+token);x.setRequestHeader('Accept','application/vnd.github+json');
      x.setRequestHeader('X-GitHub-Api-Version','2022-11-28');x.setRequestHeader('Content-Type','application/json');
      x.upload.onprogress=e=>{if(e.lengthComputable)onSent(e.loaded/e.total)};
      x.onload=()=>{if(x.status>=200&&x.status<300){try{ok(JSON.parse(x.responseText).sha)}catch(e){no(e)}return}
        const err=new Error('GitHub '+x.status);err.status=x.status;
        if((x.status===403||x.status===429)&&/rate limit/i.test(x.responseText))err.wait=Math.min(120,+x.getResponseHeader('retry-after')||60);
        no(err)};
      x.onerror=x.ontimeout=()=>no(new Error('network'));
      x.send(JSON.stringify({content,encoding:'base64'}));
    });
  }
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const sent=new Map();

  async function commit(files,{gh,repo,token}){
    const P=progress();
    try{
      const ref=await gh('/git/ref/heads/main'),head=ref.object.sha,cm=await gh('/git/commits/'+head);
      const OVER=120000,weight=f=>f.b64.length+OVER;
      const total=files.reduce((n,f)=>n+weight(f),0),bytes=files.reduce((n,f)=>n+f.b64.length*.75,0);
      const imgs=files.filter(f=>/\.(jpe?g|png|webp)$/i.test(f.path)&&!f.path.includes('/thumb/')).length;
      let done=0,doneBytes=0,skipped=0,waited=0,imgNo=0;const t0=Date.now();
      const show=(f,part)=>{
        const now=done+f.b64.length*part,spent=(Date.now()-t0-waited)/1000,real=now-skipped;
        const eta=spent>1.5&&real>0?dur(spent*(total-now)/real+2):null;
        P.set(now/total*.94,(imgs?`圖片 ${Math.min(imgNo,imgs)} / ${imgs}・`:'')+`已上傳 ${size(doneBytes+f.b64.length*.75*part)} / ${size(bytes)}`,eta);
      };
      const tree=[];
      for(const f of files){
        if(/\.(jpe?g|png|webp)$/i.test(f.path)&&!f.path.includes('/thumb/'))imgNo++;
        let sha=sent.get(f.b64);
        if(sha)skipped+=weight(f);
        else for(let n=0;;n++){
          show(f,0);
          try{sha=await postBlob(repo+'/git/blobs',token,f.b64,p=>show(f,p));break}
          catch(e){if(!e.wait||n>=2)throw e;const w=Date.now();
            for(let s=e.wait;s>0;s--){P.set(done/total*.94,`傳得太快，GitHub 要求等 ${s} 秒後繼續`);await sleep(1000)}waited+=Date.now()-w}
        }
        sent.set(f.b64,sha);tree.push({path:f.path,mode:'100644',type:'blob',sha});
        done+=weight(f);doneBytes+=f.b64.length*.75;
      }
      P.set(.95,'寫入網站…','快好了');
      if(files.prune)try{const all=await gh('/git/trees/'+cm.tree.sha+'?recursive=1');for(const e of all.tree||[])if(e.type==='blob'&&files.prune.re.test(e.path)&&!files.prune.refs.includes(e.path.split('/').pop())&&!files.some(f=>f.path===e.path))tree.push({path:e.path,mode:'100644',type:'blob',sha:null})}catch(e){console.warn('略過清理',e)}
      const t=await gh('/git/trees',{method:'POST',body:JSON.stringify({base_tree:cm.tree.sha,tree})});
      const who={name:'lelioz',email:'34747044+lelioz@users.noreply.github.com',date:'2024-01-01T00:00:00Z'};
      const c=await gh('/git/commits',{method:'POST',body:JSON.stringify({message:'update',tree:t.sha,parents:[],author:who,committer:who})});
      P.set(.98);
      await gh('/git/refs/heads/main',{method:'PATCH',body:JSON.stringify({sha:c.sha,force:true})});
      P.set(1,'完成','');sent.clear();
    }finally{P.close()}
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

  const KEEP=5e6,PNGMAX=5e6;
  const readURL=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error);r.readAsDataURL(b)});
  function cleanJpeg(u8){
    if(u8[0]!==0xFF||u8[1]!==0xD8)return null;
    const out=[u8.subarray(0,2)];let i=2,rot=1;
    while(i+4<=u8.length){
      if(u8[i]!==0xFF)return null;const m=u8[i+1];
      if(m===0xDA){out.push(u8.subarray(i));break}
      const len=(u8[i+2]<<8)|u8[i+3],seg=u8.subarray(i,i+2+len);
      if(m===0xE1&&String.fromCharCode(...seg.subarray(4,8))==='Exif'){
        const t=seg.subarray(10),le=t[0]===0x49,r16=o=>le?t[o]|t[o+1]<<8:t[o]<<8|t[o+1],r32=o=>le?(t[o]|t[o+1]<<8|t[o+2]<<16|t[o+3]<<24)>>>0:(t[o]<<24|t[o+1]<<16|t[o+2]<<8|t[o+3])>>>0;
        try{const ifd=r32(4),n=r16(ifd);for(let k=0;k<n;k++){const e=ifd+2+k*12;if(r16(e)===0x0112)rot=r16(e+8)}}catch(_){}}
      const keep=!(m>=0xE1&&m<=0xEF&&m!==0xE2)&&m!==0xFE;
      if(keep)out.push(seg);i+=2+len}
    if(rot!==1)return null;
    const b=new Uint8Array(out.reduce((a,x)=>a+x.length,0));let o=0;for(const x of out){b.set(x,o);o+=x.length}return b}
  function cleanPng(u8){
    const sig=[137,80,78,71,13,10,26,10];if(sig.some((v,k)=>u8[k]!==v))return null;
    const ok=new Set(['IHDR','PLTE','tRNS','IDAT','IEND','sRGB','gAMA','cHRM','iCCP','sBIT','pHYs']);
    const out=[u8.subarray(0,8)];let i=8;
    while(i+12<=u8.length){const len=(u8[i]<<24|u8[i+1]<<16|u8[i+2]<<8|u8[i+3])>>>0,type=String.fromCharCode(...u8.subarray(i+4,i+8)),end=i+12+len;
      if(end>u8.length)return null;if(type==='acTL')return null;
      if(ok.has(type))out.push(u8.subarray(i,end));i=end;if(type==='IEND')break}
    const b=new Uint8Array(out.reduce((a,x)=>a+x.length,0));let o=0;for(const x of out){b.set(x,o);o+=x.length}return b}
  async function big(file,max){
    const url=URL.createObjectURL(file);
    try{const im=await new Promise((ok,no)=>{const x=new Image();x.onload=()=>ok(x);x.onerror=()=>no(new Error('讀不到圖片：'+file.name));x.src=url});
      const sw=im.naturalWidth,sh=im.naturalHeight,r=Math.min(1,max/Math.max(sw,sh));
      if(r===1&&file.size<=KEEP){
        const u8=new Uint8Array(await file.arrayBuffer());
        const jp=/jpe?g$/i.test(file.type)?cleanJpeg(u8):null,pn=/png$/i.test(file.type)?cleanPng(u8):null;
        if(jp)return readURL(new Blob([jp],{type:'image/jpeg'}));
        if(pn)return readURL(new Blob([pn],{type:'image/png'}))}
      const w=Math.round(sw*r),h=Math.round(sh*r),cv=draw(im,0,0,sw,sh,w,h,'#fff');
      const png=cv.toDataURL('image/png');
      return png.length*3/4<=PNGMAX?png:cv.toDataURL('image/jpeg',.92)}finally{URL.revokeObjectURL(url)}}
  const ext=u=>/^data:image\/png/.test(u)?'png':'jpg';


  let CAP=null,capGh=null;
  const LIMIT=1024**3,mb=n=>(n/1024**2).toFixed(n<10*1024**2?1:0)+' MB';
  const ce=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function capHtml(){
    const btn='<button class="ib" type="button" data-hpcap>重新計算</button>';
    if(!CAP)return '<h3>網站容量</h3><p class="note" style="margin:0">計算中…</p>';
    if(CAP.err)return `<h3>網站容量</h3><p class="note" style="margin:0">讀不到容量（${ce(CAP.err)}）。${btn}</p>`;
    const pct=CAP.total/LIMIT*100,lv=pct>=90?'bad':pct>=75?'warn':'';
    return `<h3>網站容量</h3><div class="capbar ${lv}"><i style="width:${Math.min(100,pct).toFixed(1)}%"></i></div>
      <p class="capsum"><b>${mb(CAP.total)}</b> / 1 GB（${pct.toFixed(1)}%）${lv==='bad'?'：快滿了，建議刪掉用不到的大圖':lv==='warn'?'：已經用掉四分之三':''}</p>
      ${CAP.parts.filter(x=>x.n).map(x=>`<div class="caprow"><span>${ce(x.name)}</span><b>${mb(x.n)}</b></div>`).join('')}
      <p class="note" style="margin:8px 0 0">GitHub 建議網站在 1 GB 以內，超過可能會收到提醒信。數字是目前網站上的檔案，這次還沒儲存的圖片不算在內。${btn}</p>`}
  const paintCap=()=>document.querySelectorAll('.hpcap').forEach(b=>b.innerHTML=capHtml());
  async function capLoad(gh){if(gh)capGh=gh;if(!capGh)return;CAP=null;paintCap();
    try{const t=await capGh('/git/trees/main?recursive=1');
      const P=[['原創作品的圖片',/^oc\/img\//],['刊物／周邊的圖片',/^items\/img\//],['首頁的圖片',/^img\//],['網頁與資料',/./]];
      const parts=P.map(([name])=>({name,n:0}));let total=0;
      for(const x of t.tree||[]){if(x.type!=='blob')continue;const n=x.size||0;total+=n;parts[P.findIndex(([,re])=>re.test(x.path))].n+=n}
      CAP={total,parts}}
    catch(e){CAP={err:e.status===401||e.status===403?'權杖沒有權限':e.message}}
    paintCap()}
  const capBox=()=>`<div class="sheet capbox hpcap">${capHtml()}</div>`;
  document.addEventListener('click',e=>{if(e.target.closest('[data-hpcap]')){e.preventDefault();e.stopPropagation();capLoad()}},true);

  const OPEN='hp-open-editor';
  let WORKS=null,leave=null;
  const go=[['home','首頁',''],['works','管理作品','oc/'],['newchar','新增角色','oc/'],['info','直參、場次與通販','items/'],['newitem','新增刊物／周邊','items/'],['list:oc','角色列表','oc/'],['list:items','刊物列表','items/']];
  function adminBar(cur){
    const btn=(k,t)=>`<button type="button" class="hpgo" data-hpgo="${ce(k)}"${k===cur?' aria-current="true"':''}>${ce(t)}</button>`;
    const ws=(WORKS||[]).map(w=>btn('rel:'+w.id,w.name+'：關係與創作')).join('');
    return `<nav class="hpadm" aria-label="切換後台"><span class="lab">切換後台</span><div class="hpgos">${btn('home','首頁')}${btn('works','管理作品')}${ws}${btn('newchar','新增角色')}${btn('info','直參、場次與通販')}${btn('newitem','新增刊物／周邊')}<span class="hpsep"></span>${btn('list:oc','角色列表')}${btn('list:items','刊物列表')}</div></nav>`}
  fetch(new URL('oc/data.json?t='+Date.now(),ROOT),{cache:'no-store'}).then(r=>r.ok?r.json():null).then(d=>{if(!d)return;WORKS=(d.works||[]).filter(w=>!w.draft).map(w=>({id:w.id,name:w.name||w.id}));
    document.querySelectorAll('.hpadm').forEach(n=>{const cur=n.querySelector('[aria-current=true]')?.dataset.hpgo;n.outerHTML=adminBar(cur)})}).catch(()=>{});
  const setLeave=(dirty,ask)=>{leave={dirty,ask}};
  document.addEventListener('click',async e=>{const b=e.target.closest('[data-hpgo]');if(!b)return;e.preventDefault();
    const k=b.dataset.hpgo;if(b.getAttribute('aria-current')==='true')return;
    if(leave&&leave.dirty()&&!await leave.ask('離開這個編輯畫面？','還沒儲存的修改會不見（之後回來可能可以接著編輯上次的草稿）。','離開',true))return;
    const path=k.startsWith('rel:')?'oc/':(go.find(x=>x[0]===k)||[])[2]??'';
    if(!k.startsWith('list:'))try{sessionStorage.setItem(OPEN,k)}catch(_){}
    window.HP_LEAVING=true;
    const u=new URL(path,ROOT);
    if(u.pathname===location.pathname){history.replaceState(null,'',u.pathname);location.reload()}else location.href=u.href},true);
  const pendingEditor=()=>{try{const k=sessionStorage.getItem(OPEN);sessionStorage.removeItem(OPEN);return k}catch(_){return null}};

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
  const outBtn=()=>location.origin===BOX?'':'<button class="pill" type="button" data-hpout>登出</button>';
  document.addEventListener('click',e=>{if(!e.target.closest('[data-hpout]'))return;e.preventDefault();e.stopPropagation();
    try{for(const k of ['ltb-key','oc-token']){sessionStorage.removeItem(k);localStorage.removeItem(k)}sessionStorage.removeItem('ltb-preview')}catch(_){}location.reload()},true);

  window.HP={outBtn,ico,link,afterNav,commit,dpr,draw,big,ext,capBox,capLoad,adminBar,setLeave,pendingEditor};
})();

/* Client-side password gate (same mechanism and password hash as the previous system, so one login opens both).
   NOTE: this is a courtesy lock for an internal research environment, not real security: the data is in the page. */
(()=>{
  const EXPECTED='dab9c9d61533cd360bc51e008570e111184ae73c5ddb6aadd3155e1a53c817d4';
  const KEY='protocols-internal-auth-1.1';
  const enc=new TextEncoder();
  const hex=b=>Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join('');
  function sha256Fallback(ascii){
    function rr(v,a){return(v>>>a)|(v<<(32-a))}
    const maxWord=Math.pow(2,32),words=[],bitLen=ascii.length*8;
    let hash=sha256Fallback.h=sha256Fallback.h||[],k=sha256Fallback.k=sha256Fallback.k||[],pc=k.length,comp={};
    for(let c=2;pc<64;c++){if(!comp[c]){for(let i=0;i<313;i+=c)comp[i]=c;hash[pc]=(Math.pow(c,.5)*maxWord)|0;k[pc++]=(Math.pow(c,1/3)*maxWord)|0}}
    ascii+='\x80';while(ascii.length%64-56)ascii+='\x00';
    for(let i=0;i<ascii.length;i++){const j=ascii.charCodeAt(i);if(j>>8)return'';words[i>>2]|=j<<((3-i)%4)*8}
    words[words.length]=((bitLen/maxWord)|0);words[words.length]=bitLen;
    for(let j=0;j<words.length;){const w=words.slice(j,j+=16),old=hash.slice(0);hash=hash.slice(0,8);
      for(let i=0;i<64;i++){const w15=w[i-15],w2=w[i-2],a=hash[0],e=hash[4];
        const t1=hash[7]+(rr(e,6)^rr(e,11)^rr(e,25))+((e&hash[5])^((~e)&hash[6]))+k[i]+(w[i]=(i<16)?w[i]:((w[i-16]+(rr(w15,7)^rr(w15,18)^(w15>>>3))+w[i-7]+(rr(w2,17)^rr(w2,19)^(w2>>>10)))|0));
        const t2=(rr(a,2)^rr(a,13)^rr(a,22))+((a&hash[1])^(a&hash[2])^(hash[1]&hash[2]));
        hash=[(t1+t2)|0,hash[0],hash[1],hash[2],(hash[3]+t1)|0,hash[4],hash[5],hash[6]]}
      for(let i=0;i<8;i++)hash[i]=(hash[i]+old[i])|0}
    let r='';for(let i=0;i<8;i++)for(let j=3;j+1;j--){const b=(hash[i]>>(j*8))&255;r+=(b<16?'0':'')+b.toString(16)}return r
  }
  async function digest(s){if(globalThis.crypto&&crypto.subtle)return hex(await crypto.subtle.digest('SHA-256',enc.encode(s)));return sha256Fallback(s)}
  const root=document.documentElement;
  function unlock(){root.classList.remove('locked');root.classList.add('unlocked');try{sessionStorage.setItem(KEY,'1')}catch(e){}const g=document.getElementById('gate');if(g)g.setAttribute('aria-hidden','true');}
  let ok=false;try{ok=sessionStorage.getItem(KEY)==='1'}catch(e){}
  if(ok){unlock();return;}
  document.addEventListener('DOMContentLoaded',()=>{
    const f=document.getElementById('gateform'),pw=document.getElementById('gatepw'),msg=document.getElementById('gatemsg');
    if(pw)pw.focus();
    f&&f.addEventListener('submit',async e=>{e.preventDefault();const good=(await digest(pw.value))===EXPECTED;
      if(good){unlock();pw.value='';}else{msg.textContent='Incorrect password · סיסמה שגויה';pw.classList.add('err');setTimeout(()=>pw.classList.remove('err'),500);pw.focus();}});
  });
})();
/* lab wordmark (fallback when assets/lab-logo.svg is not present) */
window.__logo={ok:false,src:'assets/lab-logo.svg'};
window.__wordmark=function(){const s=document.createElement('span');s.className='wm';s.innerHTML='e<i>Lijah</i><em>-Lab</em>';return s;};
window.__fillPlates=function(){document.querySelectorAll('.plate').forEach(p=>{if(p.dataset.f===(window.__logo.ok?'img':'wm'))return;p.dataset.f=window.__logo.ok?'img':'wm';
  if(window.__logo.ok){const i=document.createElement('img');i.className='labimg';i.alt='eLijah-Lab';i.src=window.__logo.src;p.replaceChildren(i);}else p.replaceChildren(window.__wordmark());});};
document.addEventListener('DOMContentLoaded',()=>{window.__fillPlates();const im=new Image();im.onload=()=>{window.__logo.ok=true;window.__fillPlates();};im.src=window.__logo.src;});

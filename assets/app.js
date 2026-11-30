/* Protocols comparison site — vanilla JS, no dependencies. Data: window.DATA (built by build_data.py). */
(function(){
'use strict';
const D=window.DATA, S=D.S, N=D.N, F=D.F, NT=D.NT, P=D.P, U=D.U, NOTES=D.NOTES;
const WIT=['B2','B3','SH'];
const WCOL={B2:'var(--b2)',B3:'var(--b3)',SH:'var(--sh)'};
const IT=1,CO=2,LA=4,SPB=8,ISW=16,UNR=32,BO=64;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const store={get(k,d){try{const v=localStorage.getItem('prot.'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('prot.'+k,JSON.stringify(v))}catch(e){}}};
const state={lang:store.get('lang',(navigator.language||'he').slice(0,2)==='ru'?'ru':((navigator.language||'').slice(0,2)==='en'?'en':'he')),
  dark:store.get('dark',window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches),
  fs:store.get('fs',19), it:store.get('it',true), co:store.get('co',true), nt:store.get('nt',true),
  caseDiff:store.get('caseDiff',false), punct:store.get('punct',true), norm:store.get('norm',false), diff:store.get('diff',true)};
if(!I18N[state.lang]) state.lang='he';
const T=k=>(I18N[state.lang][k]!==undefined?I18N[state.lang][k]:(I18N.en[k]!==undefined?I18N.en[k]:k));
const wname=w=>T(w);

/* ------------------------------------------------------------ indexes */
const tokPar=new Int32Array(S.length).fill(-1);
P.forEach((p,i)=>{for(let g=p.g0;g<p.g1;g++)tokPar[g]=i;});
const unitsOf={B2:[],B3:[],SH:[]};
U.forEach((u,i)=>{if(u.type==='protocol')unitsOf[u.w].push(i);});
const paraGroup=new Int32Array(P.length).fill(-1);
D.G.forEach((g,gi)=>{g.forEach(arr=>arr.forEach(pi=>{paraGroup[pi]=gi;}));});
const IKEYS=['B2N','B3N','SHI1','SHI2'];
const introUnit={};U.forEach((u,i)=>{if(u.type==='intro')introUnit[u.key]=i;});

function getMap(x,y){const k=x+'|'+y;if(D.PM[k])return {m:D.PM[k],s:'a'};const k2=y+'|'+x;if(D.PM[k2])return {m:D.PM[k2],s:'b'};return null;}
function getIMap(x,y){const k=x+'|'+y;if(D.IPM[k])return {m:D.IPM[k],s:'a'};const k2=y+'|'+x;if(D.IPM[k2])return {m:D.IPM[k2],s:'b'};return null;}
function witOf(g){const pi=tokPar[g];return pi<0?null:P[pi].w;}
function partner(g,x,y){
  const mm=getMap(x,y); if(!mm)return [-1,'d'];
  const side=mm.m[mm.s]; const i=g-side.g0;
  if(i<0||i>=side.p.length)return [-1,'d'];
  return [side.p[i],side.t[i]];
}
const RANK={e:0,k:1,o:2,s:3,m:3,v:3,l:4,r:5,d:5,i:5};
const TYPES=['k','o','s','l','r','d','i','m','v','p'];
function tok(g){return state.norm&&(F[g]&ISW)?N[g]:S[g];}
/* status of token g (in witness w) against base, considering the visible witnesses */
function status(g,w,base,vis){
  const word=F[g]&ISW;
  if(!word){
    let t='.';
    if(w!==base){const r=partner(g,w,base)[1]; t=r;}
    else {for(const o of vis){if(o===base)continue;const r=partner(g,base,o)[1];if(r==='p')t='p';}}
    return (t==='p'&&state.punct)?'p':'.';
  }
  let code='e';
  if(w!==base){code=partner(g,w,base)[1];}
  else{let min=99;for(const o of vis){if(o===base)continue;const c=partner(g,base,o)[1];if(RANK[c]<min){min=RANK[c];code=c;}}if(min===99)code='e';}   // base column: highlighted only if it differs from ALL other visible witnesses
  if(!state.caseDiff&&(code==='k'||code==='o'))code='e';
  return code;
}
/* ------------------------------------------------------------ rendering of tokens */
let NOTEIDX=new Map();
function tokHTML(g,cls,attrs){
  let c='w'+(cls?' '+cls:'');
  const f=F[g];
  if(state.it&&(f&IT))c+=' it';
  if(f&CO)c+=' co';
  const nk=NOTEIDX.get(g); if(nk){if(nk.has('note'))c+=' hasnote'; if(nk.has('ocr'))c+=' hasocr';}
  let h=((f&SPB)&&g>0?' ':'')+'<span class="'+c+'" data-g="'+g+'"'+(attrs||'')+'>'+esc(tok(g))+'</span>';
  if(state.nt&&NT[g]){NT[g].forEach(id=>{h+='<sup class="nm" data-n="'+id+'">*</sup>';});}
  return h;
}
function paraHTML(pi,opt){
  opt=opt||{}; const p=P[pi]; let h='';
  for(let g=p.g0;g<p.g1;g++){
    let cls='',attrs='';
    if(opt.status){const st=opt.status(g);if(st&&st!=='e'&&st!=='.'&&st!=='x'){cls=(st==='p'?'pn':'df');attrs=' data-t="'+st+'"';}}
    if(opt.hit&&opt.hit.has(g))cls+=' hit'; else if(opt.hit2&&opt.hit2.has(g))cls+=' hit2';
    h+=tokHTML(g,cls,attrs);
  }
  const meta=opt.nometa?'':'<div class="pmeta"><span title="'+esc(p.id)+'">¶'+pnum(pi)+'</span><span>'+T('pg_ref')+' '+p.pg+(p.pe!==p.pg?'–'+p.pe:'')+'</span>'+(p.c?'<span class="cf '+esc(p.c)+'" title="'+esc(T('conf')+': '+T('conf_'+p.c))+'"></span>':'')+'</div>';
  return '<div class="para" data-p="'+pi+'">'+meta+'<p style="margin:0">'+h+'</p></div>';
}
/* ------------------------------------------------------------ groups ordered for a base witness */
const _gcache={};
function groupsForBase(base){
  if(_gcache[base])return _gcache[base];
  const bi=WIT.indexOf(base); const keys=[],units=[]; let prevKey=-1,prevUnit=null;
  D.G.forEach((g,gi)=>{
    const b=g[bi];
    if(b.length){prevKey=b[0];prevUnit=P[b[0]].u;keys.push(prevKey);units.push(prevUnit);}
    else{keys.push(prevKey+0.5);units.push(prevUnit);}
  });
  let order=D.G.map((_,gi)=>gi);
  order.sort((a,b)=>keys[a]-keys[b]||a-b);
  const firstU=unitsOf[base][0];
  const res=order.map(gi=>({gi,unit:units[gi]===null?firstU:units[gi]}));
  _gcache[base]=res; return res;
}
function pnum(pi){const u=U[P[pi].u];return pi-u.p0+1;}
function unitLabel(ui,short){
  const u=U[ui];
  if(u.w==='B2'){return T('protocol')+' '+u.canon;}
  if(u.w==='B3'){return (short?'':T('protocol')+' ')+'\u2066№'+u.seq+(u.canon?' (B2: '+u.canon+')':'')+'\u2069';}
  return T('protocol')+' '+u.label.replace(/\.$/,'');
}
function unitPages(u){return T('pg_ref')+' '+u.pg+(u.pe!==u.pg?'–'+u.pe:'');}

/* ------------------------------------------------------------ routing */
let route={view:'read',params:{}};
function parseHash(){
  const h=location.hash.replace(/^#\/?/,''); const [v,q]=h.split('?'); const params={};
  if(q)q.split('&').forEach(kv=>{const [k,val]=kv.split('=');if(k)params[decodeURIComponent(k)]=decodeURIComponent(val||'');});
  return {view:v||'home',params};
}
function go(view,params,replace){
  const q=Object.entries(params||{}).filter(([k,v])=>v!==undefined&&v!==''&&v!==null).map(([k,v])=>encodeURIComponent(k)+'='+encodeURIComponent(v)).join('&');
  const h='#/'+view+(q?'?'+q:'');
  if(replace)history.replaceState(null,'',h); else location.hash=h;
  if(replace)render();
}
window.addEventListener('hashchange',()=>{route=parseHash();render();});
const VIEWS=['home','read','flow','protocol','words','variants','search','map','notes','review','docs'];
const ICON={
 home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
 read:'<path d="M4 5a2 2 0 012-2h6v18H6a2 2 0 01-2-2z"/><path d="M20 5a2 2 0 00-2-2h-6v18h6a2 2 0 002-2z"/>',
 flow:'<path d="M3 6h5c5 0 5 12 10 12h3"/><path d="M3 18h5c5 0 5-12 10-12h3"/>',
 protocol:'<path d="M4 7h6M4 12h6M4 17h6"/><path d="M14 7h6M14 12h6M14 17h6"/><path d="M10 7c2 0 2 5 4 5M10 17c2 0 2-5 4-5"/>',
 words:'<path d="M7 7h13M7 7l3-3M7 7l3 3"/><path d="M17 17H4M17 17l-3-3M17 17l-3 3"/>',
 variants:'<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
 map:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 notes:'<path d="M4 20l1-5L16 4a2.1 2.1 0 013 3L8 18z"/><path d="M13 7l4 4"/>',
 review:'<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
 docs:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
 back:'<path d="M10 6L4 12l6 6M4 12h16"/>',
 link:'<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>'
};
const svgi=(k,cls)=>'<svg viewBox="0 0 24 24"'+(cls?' class="'+cls+'"':'')+' aria-hidden="true">'+ICON[k]+'</svg>';
const fmt=(t,o)=>String(t).replace(/\{(\w+)\}/g,(m,k)=>o&&o[k]!==undefined?o[k]:m);
const qs=o=>Object.entries(o||{}).filter(([k,v])=>v!==undefined&&v!==''&&v!==null).map(([k,v])=>encodeURIComponent(k)+'='+encodeURIComponent(v)).join('&');
/* ------------------------------------------------------------ chrome */
function applyChrome(){
  document.documentElement.lang=state.lang; document.documentElement.dir=I18N[state.lang]._dir;
  document.documentElement.classList.toggle('dark',!!state.dark);
  document.documentElement.style.setProperty('--fs',state.fs+'px');
  document.title=T('title');
  $('#bt').textContent=T('title'); $('#bs').textContent=T('subtitle'); $('#foottext').textContent=T('about_footer');
  $('#nav').innerHTML=VIEWS.map(v=>'<a href="#/'+v+'" class="'+(route.view===v?'on':'')+'" title="'+esc(T('nav_'+v))+'">'+svgi(v)+'<span>'+esc(T('nav_'+v))+'</span></a>').join('');
  $('#legacybtn').innerHTML=svgi('back','')+'<span>'+esc(T('legacy'))+'</span>';$('#legacybtn').firstChild.setAttribute('style','width:15px;height:15px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round');
  $('#langseg').innerHTML=['he','en','ru'].map(l=>'<button data-l="'+l+'" class="'+(state.lang===l?'on':'')+'">'+l.toUpperCase()+'</button>').join('');
  $$('#langseg button').forEach(b=>b.onclick=()=>{state.lang=b.dataset.l;store.set('lang',state.lang);render();});
  renderSettings();
}
function renderSettings(){
  const el=$('#settings');
  const chk=(k,label)=>'<label><input type="checkbox" data-k="'+k+'" '+(state[k]?'checked':'')+'> '+esc(T(label))+'</label>';
  el.innerHTML='<div class="row"><b>'+esc(T('settings'))+'</b></div>'+
   '<div class="row"><span>'+esc(T('font_size'))+'</span><button class="btn" data-fs="-1">A−</button><button class="btn" data-fs="1">A+</button></div>'+
   chk('dark','dark')+chk('it','show_italics')+chk('co','show_completions')+chk('nt','show_notes')+chk('diff','diff_on')+chk('caseDiff','show_case')+chk('punct','show_punct')+chk('norm','normalized');
  $$('input[data-k]',el).forEach(i=>i.onchange=()=>{state[i.dataset.k]=i.checked;store.set(i.dataset.k,i.checked);applyChrome();render(true);});
  $$('button[data-fs]',el).forEach(b=>b.onclick=()=>{state.fs=Math.max(13,Math.min(32,state.fs+(+b.dataset.fs)*2));store.set('fs',state.fs);applyChrome();});
}
$('#setbtn').onclick=e=>{const s=$('#settings');s.hidden=!s.hidden;e.stopPropagation();};
document.addEventListener('click',e=>{const s=$('#settings');if(!s.hidden&&!s.contains(e.target)&&e.target.id!=='setbtn')s.hidden=true;
  if(!e.target.closest('.notepop')&&!e.target.closest('sup.nm'))$('#note').hidden=true;});

/* ------------------------------------------------------------ tooltip, notes, highlight */
const tip=$('#tip');
function showTip(html,x,y){tip.innerHTML=html;tip.hidden=false;const r=tip.getBoundingClientRect();let nx=x+14,ny=y+16;if(nx+r.width>innerWidth-8)nx=x-r.width-14;if(ny+r.height>innerHeight-8)ny=y-r.height-14;tip.style.left=Math.max(4,nx)+'px';tip.style.top=Math.max(4,ny)+'px';}
function hideTip(){tip.hidden=true;}
function counterpartsHTML(g){
  const w=witOf(g); if(!w)return '';
  let h='<b>'+esc(S[g])+'</b> <span style="opacity:.7">('+esc(wname(w))+')</span>';
  WIT.forEach(o=>{if(o===w)return;
    const [pg,tc]=partner(g,w,o);
    h+='<br>'+esc(T('tip_counter'))+' '+esc(wname(o))+': '+(pg>=0?'<b>'+esc(S[pg])+'</b>'+(tc==='e'?'':' <span style="opacity:.75">· '+esc(T('t_'+tc))+'</span>'):'<span style="opacity:.7">'+esc(T('tip_absent'))+'</span>');});
  return h;
}
document.addEventListener('mouseover',e=>{
  const w=e.target.closest&&e.target.closest('.w[data-g]');
  if(w&&F[+w.dataset.g]&ISW&&(route.view!=='words'||true)){const g=+w.dataset.g; if(witOf(g)&&!w.closest('[data-notip]'))showTip(counterpartsHTML(g),e.clientX,e.clientY);}
  else if(e.target.closest&&e.target.closest('sup.nm')){showTip(esc(T('tip_note')),e.clientX,e.clientY);} 
  else hideTip();
});
document.addEventListener('mousemove',e=>{if(!tip.hidden){const r=tip.getBoundingClientRect();let nx=e.clientX+14,ny=e.clientY+16;if(nx+r.width>innerWidth-8)nx=e.clientX-r.width-14;if(ny+r.height>innerHeight-8)ny=e.clientY-r.height-14;tip.style.left=Math.max(4,nx)+'px';tip.style.top=Math.max(4,ny)+'px';}});
document.addEventListener('mouseout',e=>{if(!e.relatedTarget)hideTip();});
document.addEventListener('click',e=>{
  const n=e.target.closest&&e.target.closest('sup.nm');
  if(n){const note=NOTES[n.dataset.n];if(note){const el=$('#note');el.innerHTML='<div style="font:12px var(--ui);color:var(--muted);margin-bottom:4px">'+esc(wname(note.w))+' · '+esc(T('pg_ref'))+' '+note.pg+'</div>'+esc(note.text);el.hidden=false;const r=n.getBoundingClientRect();el.style.left=Math.min(innerWidth-500,Math.max(8,r.left))+'px';el.style.top=Math.min(innerHeight-170,r.bottom+6)+'px';}return;}
  const w=e.target.closest&&e.target.closest('.w[data-g]');
  if(w){openWordPop(+w.dataset.g,e.clientX,e.clientY);return;}
  if(!e.target.closest('#wpop'))closeWordPop();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeWordPop();$('#note').hidden=true;}});
/* ----- notes / OCR corrections anchored to tokens (kept in the browser, exported by the user) */
const PIDX=new Map(P.map((p,i)=>[p.id,i]));
function loadNotes(){return store.get('notes',[]);}
function saveNotes(a){store.set('notes',a);refreshNoteIdx();}
function resolveNote(n){const pi=PIDX.get(n.par);if(pi===undefined)return -1;const p=P[pi];const g=p.g0+n.off;if(g<p.g1&&S[g]===n.token)return g;for(let k=p.g0;k<p.g1;k++)if(S[k]===n.token)return k;return -1;}
function refreshNoteIdx(){NOTEIDX=new Map();loadNotes().forEach(n=>{const g=resolveNote(n);if(g>=0){const x=NOTEIDX.get(g)||new Set();x.add(n.kind);NOTEIDX.set(g,x);}});}
function ctxWords(g,k){const pi=tokPar[g],p=P[pi];const b=[],a=[];for(let i=g-1;i>=p.g0&&b.length<k;i--)if(F[i]&ISW)b.unshift(S[i]);for(let i=g+1;i<p.g1&&a.length<k;i++)if(F[i]&ISW)a.push(S[i]);return {before:b.join(' '),after:a.join(' ')};}
function cpLines(g){const w=witOf(g);if(!w)return '';let h='';
  WIT.forEach(o=>{if(o===w)return;const [pg,tc]=partner(g,w,o);h+='<div><span style="color:'+WCOL[o]+';font:700 11px var(--ui)">'+esc(T(o))+'</span> '+(pg>=0?'<b>'+esc(S[pg])+'</b>'+(tc==='e'?'':' <span class="muted" style="font:11px var(--ui)">· '+esc(T('t_'+tc))+'</span>'):'<span class="muted" style="font:12px var(--ui)">'+esc(T('tip_absent'))+'</span>')+'</div>';});return h;}
function closeWordPop(){const el=$('#wpop');if(el)el.hidden=true;}
function openWordPop(g,x,y){
  hideTip();const el=$('#wpop');const pi=tokPar[g];if(pi<0)return;const p=P[pi];const w=p.w;
  const mine=loadNotes().filter(n=>resolveNote(n)===g);
  const isW=!!(F[g]&ISW);
  let h='<div class="wt">'+esc(S[g])+'</div><div class="pmeta"><span style="color:'+WCOL[w]+'">'+esc(T(w))+'</span><span>¶'+pnum(pi)+'</span><span>'+esc(T('pg_ref'))+' '+p.pg+'</span></div>';
  if(isW&&!document.querySelector('[data-notip] [data-g="'+g+'"]'))h+='<div class="cp">'+cpLines(g)+'</div>';
  mine.forEach(n=>{h+='<div style="margin-top:6px;padding:6px 8px;border-radius:8px;background:var(--soft)"><b style="font-size:11px">'+esc(T(n.kind==='ocr'?'note_kind_ocr':'note_kind_note'))+'</b>'+(n.fix?' → <span style="font-family:var(--serif);font-size:15px">'+esc(n.fix)+'</span>':'')+'<div>'+esc(n.text||'')+'</div></div>';});
  h+='<div class="acts">'+(isW?'<button class="btn sm" id="wp-hl">'+esc(T('hl_cp'))+'</button>':'')+'<button class="btn sm" id="wp-note">'+svgi('notes','').replace('<svg','<svg style="width:13px;height:13px;stroke:currentColor;fill:none;stroke-width:1.8;vertical-align:-2px"')+' '+esc(T('note_add'))+'</button><button class="btn sm" id="wp-ocr">'+esc(T('ocr_add'))+'</button></div><div id="wp-form"></div>';
  el.innerHTML=h;el.hidden=false;
  const place=()=>{const r=el.getBoundingClientRect();el.style.left=Math.max(8,Math.min(innerWidth-r.width-8,x-30))+'px';el.style.top=Math.max(8,Math.min(innerHeight-r.height-8,y+14))+'px';};place();
  const hl=$('#wp-hl');if(hl)hl.onclick=()=>{highlightCounterparts(g);closeWordPop();};
  const form=kind=>{const f=$('#wp-form');
    f.innerHTML=(kind==='ocr'?'<input class="txt" id="wf-fix" placeholder="'+esc(T('ocr_ph'))+'" value="'+esc(S[g])+'">':'')+'<textarea id="wf-text" placeholder="'+esc(T('note_ph'))+'"></textarea><div class="acts"><button class="btn sm pri" id="wf-save">'+esc(T('save'))+'</button><button class="btn sm" id="wf-cancel">'+esc(T('cancel'))+'</button></div>';
    place();
    $('#wf-cancel').onclick=()=>{f.innerHTML='';place();};
    $('#wf-save').onclick=()=>{const c=ctxWords(g,3);const a=loadNotes();
      a.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),kind,par:p.id,off:g-p.g0,token:S[g],w,page:p.pg,before:c.before,after:c.after,text:$('#wf-text').value.trim(),fix:kind==='ocr'?$('#wf-fix').value.trim():'',ts:new Date().toISOString()});
      saveNotes(a);$$('.w[data-g="'+g+'"]').forEach(x=>x.classList.add(kind==='ocr'?'hasocr':'hasnote'));closeWordPop();};
    const t=$(kind==='ocr'?'#wf-fix':'#wf-text');if(t)t.focus();};
  $('#wp-note').onclick=()=>form('note');$('#wp-ocr').onclick=()=>form('ocr');
}
function highlightCounterparts(g){
  $$('.w.hl').forEach(x=>x.classList.remove('hl'));
  const w=witOf(g); if(!w)return;
  const set=[g]; WIT.forEach(o=>{if(o!==w){const pg=partner(g,w,o)[0];if(pg>=0)set.push(pg);}});
  set.forEach(x=>$$('.w[data-g="'+x+'"]').forEach(el=>el.classList.add('hl')));
}

/* ------------------------------------------------------------ shared UI helpers */
function sel(id,label,opts,val,extra){return '<label class="ctl"><span>'+esc(label)+'</span><select id="'+id+'" '+(extra||'')+'>'+opts.map(o=>'<option value="'+esc(o[0])+'"'+(String(o[0])===String(val)?' selected':'')+'>'+esc(o[1])+'</option>').join('')+'</select></label>';}
function witChecks(cols,id){return '<div class="ctl"><span>'+esc(T('columns'))+'</span><div class="chk" id="'+id+'">'+WIT.map(w=>'<label class="'+(cols.includes(w)?'on':'')+'" style="color:'+WCOL[w]+'"><input type="checkbox" value="'+w+'" '+(cols.includes(w)?'checked':'')+'><span class="dot" style="background:'+WCOL[w]+'"></span><span style="color:var(--ink)">'+esc(T(w))+'</span></label>').join('')+'</div></div>';}
const TYPE_COL={k:'--t-k',o:'--t-o',s:'--t-s',l:'--t-l',r:'--t-r',d:'--t-r',i:'--t-r',m:'--t-m',v:'--t-m',p:'--t-p'};
function typesPanel(counts){
  const keys=['k','o','s','l','r','d','i','m','v','p'];
  return '<details class="hid" id="typesdet"'+(state.typesOpen?' open':'')+'><summary>'+esc(T('types_panel'))+'</summary><div class="inner"><p class="muted" style="margin:0 0 8px">'+esc(T('types_hint'))+'</p><div class="legend">'+
   keys.map(k=>'<span><span class="sw" style="background:var('+TYPE_COL[k]+')"></span>'+esc(T('t_'+k))+(counts&&counts[k]!==undefined?' <b>'+counts[k]+'</b>':'')+'</span>').join('')+'</div></div></details>';
}
function bindTypes(){
  const d=$('#typesdet'); if(!d)return;
  $('#main').classList.toggle('types',!!state.typesOpen);
  d.addEventListener('toggle',()=>{state.typesOpen=d.open;$('#main').classList.toggle('types',d.open);});
}
function bindWitChecks(id,cb){
  const box=$('#'+id); if(!box)return;
  $$('input',box).forEach(i=>i.onchange=()=>{const v=$$('input:checked',box).map(x=>x.value);cb(v);});
}
function unitOptions(w){return unitsOf[w].map(ui=>[ui,unitLabel(ui)+' · '+unitPages(U[ui])]);}
function navButtons(units,cur,make){
  const i=units.indexOf(cur);
  return '<div class="ctl"><span>&nbsp;</span><div style="display:flex;gap:6px"><button class="btn" id="prevu" '+(i<=0?'disabled':'')+'>'+esc(T('prev'))+'</button><button class="btn" id="nextu" '+(i>=units.length-1?'disabled':'')+'>'+esc(T('next'))+'</button></div></div>';
}

/* ------------------------------------------------------------ VIEW: read & synopsis */
function viewRead(){
  const p=route.params; const base=WIT.includes(p.b)?p.b:'B2';
  let cols=(p.cols||'B2,B3,SH').split(',').filter(w=>WIT.includes(w));
  if(!cols.includes(base))cols.push(base);
  cols=[base].concat(WIT.filter(w=>w!==base&&cols.includes(w)));
  const units=unitsOf[base]; const all=p.u==='all';
  const cur=all?null:(units.includes(+p.u)?+p.u:units[0]);
  const gs=groupsForBase(base);
  const stf=g=>state.diff?status(g,P[tokPar[g]].w,base,cols):'e';
  const unitHTML=ui=>{
    const rows=gs.filter(x=>x.unit===ui);
    const u=U[ui];
    let h='<section class="unit" id="u'+ui+'"><div class="unithead"><h2>'+esc(unitLabel(ui))+'</h2><span class="sub">'+esc(unitPages(u))+' · '+u.nw+' '+esc(T('words'))+'</span></div>';
    h+='<div class="cols" style="grid-template-columns:repeat('+cols.length+',minmax(0,1fr))">'+cols.map(w=>'<div class="colhead'+(w===base?' base':'')+'" style="border-color:'+WCOL[w]+'"><span>'+esc(T(w+'f'))+'</span></div>').join('')+'</div>';
    rows.forEach(r=>{
      const g=D.G[r.gi]; const bi=WIT.indexOf(base);
      let badges='';
      cols.forEach(o=>{if(o===base)return;const nb=g[bi].length,no=g[WIT.indexOf(o)].length;
        if(nb===0)badges+='<span class="badge">'+esc(T('only_in')+T(o))+'</span>';
        else if(no===0)badges+='<span class="badge">'+esc(T('no_counterpart'))+': '+esc(T(o))+'</span>';
        else if(nb!==no)badges+='<span class="badge">'+esc(T(o))+': '+nb+' → '+no+'</span>';});
      h+='<div class="grow" data-gi="'+r.gi+'" style="grid-template-columns:repeat('+cols.length+',minmax(0,1fr))"><div class="rowbadges">'+badges+'<button class="lnk" data-gi="'+r.gi+'" title="'+esc(T('copy_link'))+'">'+svgi('link','').replace('<svg','<svg style="width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:1.8;vertical-align:-2px"')+'</button></div>';
      cols.forEach(w=>{const arr=g[WIT.indexOf(w)];
        h+=arr.length?'<div class="cell text">'+arr.map(pi=>paraHTML(pi,{status:stf})).join('')+'</div>':'<div class="cell empty">'+esc(T('no_counterpart'))+'</div>';});
      h+='</div>';
    });
    return h+'</section>';
  };
  let h='<div class="viewhead"><h1>'+esc(T('ttl_read'))+'</h1>'+
    sel('rb',T('base'),WIT.map(w=>[w,T(w+'f')]),base)+
    sel('rs',T('scope'),[['one',T('one_protocol')],['all',T('whole')]],all?'all':'one')+
    (all?'':sel('ru',T('protocol'),unitOptions(base),cur)+navButtons(units,cur))+
    witChecks(cols,'rc')+'<div class="ctl"><span>'+esc(T('quick_compare'))+'</span><div class="quick">'+[['B2','B3'],['B2','SH'],['B3','SH'],['B2','B3','SH']].map(c=>'<a class="btn sm" href="#/read?'+qs({b:c[0],u:'',cols:c.join(',')})+'">'+c.map(w=>esc(T(w))).join(' ⇄ ')+'</a>').join('')+'</div></div></div>';
  if(!all)h+=stripHTML(units,cur,'read',ui=>({b:base,u:ui,cols:cols.join(',')}));
  if(base==='SH'||cols.includes('SH'))h+='<p class="help">'+esc(T('sh_note'))+'</p>';
  h+=typesPanel();
  h+=all?units.map(unitHTML).join(''):unitHTML(cur);
  return {html:h,bind(){
    const mk=(over)=>go('read',Object.assign({b:base,u:all?'all':cur,cols:cols.join(',')},over));
    $('#rb').onchange=e=>go('read',{b:e.target.value,u:'',cols:cols.join(',')});
    $('#rs').onchange=e=>mk({u:e.target.value==='all'?'all':units[0]});
    if(!all){$('#ru').onchange=e=>mk({u:e.target.value});
      const i=units.indexOf(cur);const pv=$('#prevu'),nx=$('#nextu');
      if(pv)pv.onclick=()=>{if(i>0)mk({u:units[i-1]});window.scrollTo(0,0);};
      if(nx)nx.onclick=()=>{if(i<units.length-1)mk({u:units[i+1]});window.scrollTo(0,0);};
      route.nav={prev:()=>pv&&!pv.disabled&&pv.click(),next:()=>nx&&!nx.disabled&&nx.click()};}
    bindWitChecks('rc',v=>mk({cols:v.join(',')}));
    bindTypes();
    $$('.lnk').forEach(b=>b.onclick=ev=>{ev.stopPropagation();const sec=b.closest('.unit');const u=sec?sec.id.slice(1):cur;const url=location.href.split('#')[0]+'#/read?'+qs({b:base,u,cols:cols.join(','),row:b.dataset.gi});copyText(url,()=>{showTip(esc(T('link_copied')),ev.clientX,ev.clientY);setTimeout(hideTip,1200);});});
    if(p.row)flashRow('.grow[data-gi="'+p.row+'"]');
  }};
}

/* ------------------------------------------------------------ VIEW: flow graph (alluvial) */
function hue(canon){return Math.round(((+canon-1)%27)*360/27);}
function allocate(nodeY,nodeH,items){ // items: [{id,c,other}] -> {id:[y0,y1]}
  const tot=items.reduce((a,b)=>a+b.c,0)||1; let y=nodeY; const out={};
  items.sort((a,b)=>a.other-b.other).forEach(it=>{const h=it.c/tot*nodeH;out[it.id]=[y,y+h];y+=h;});
  return out;
}
function viewFlow(){
  const colsW=['B3','B2','SH'], W=1000, H=780, gap=6, minh=16, nw=58;
  const xs={B3:70,B2:471,SH:872};
  const nodes={}; // unit idx -> {x,y,h,w}
  colsW.forEach(w=>{
    const us=unitsOf[w]; const tot=us.reduce((a,ui)=>a+U[ui].nw,0);
    const k=(H-60-gap*(us.length-1)-minh*us.length)/tot; let y=44;
    us.forEach(ui=>{const h=minh+U[ui].nw*k;nodes[ui]={x:xs[w],y,h,w:nw};y+=h+gap;});
  });
  const links=[]; // {a,b,c,color,left,right}
  (D.PL['B2|B3']||[]).forEach(([a,b,c])=>links.push({a:b,b:a,c,canon:U[a].canon,l:'B3',r:'B2'})); // left=B3 unit b, right=B2 unit a
  (D.PL['B2|SH']||[]).forEach(([a,b,c])=>links.push({a,b,c,canon:U[a].canon,l:'B2',r:'SH'}));
  // allocate segments on each node side
  const segL={},segR={}; // linkIndex -> [y0,y1] on left node's right edge / on right node's left edge
  const side={};
  links.forEach((lk,i)=>{ (side[lk.a+'R']=side[lk.a+'R']||[]).push({id:i,c:lk.c,other:nodes[lk.b].y}); (side[lk.b+'L']=side[lk.b+'L']||[]).push({id:i,c:lk.c,other:nodes[lk.a].y}); });
  Object.keys(side).forEach(k=>{const ui=+k.slice(0,-1);const s=k.slice(-1);const al=allocate(nodes[ui].y,nodes[ui].h,side[k]);Object.keys(al).forEach(id=>{(s==='R'?segL:segR)[id]=al[id];});});
  let svg='<svg viewBox="0 0 '+W+' '+H+'" id="flowsvg" style="width:100%;height:auto;max-height:84vh">';
  colsW.forEach(w=>{svg+='<text x="'+(xs[w]+nw/2)+'" y="20" text-anchor="middle" font-size="15" font-weight="700" style="fill:'+WCOL[w]+'">'+esc(T(w+'f'))+'</text>';
    if(w==='B3')svg+='<text x="'+(xs[w]+nw/2)+'" y="35" text-anchor="middle" font-size="11" style="fill:var(--muted)">'+esc(T('flow_b3order'))+'</text>';});
  links.forEach((lk,i)=>{
    const aN=nodes[lk.a], bN=nodes[lk.b];
    // link has a (left node) and b (right node) by construction: for B3|B2 left=B3 unit (stored in lk.a), right=B2 unit (lk.b)
    const x1=aN.x+aN.w, x2=bN.x, ya=segL[i], yb=segR[i]; const xm=(x1+x2)/2;
    const d='M'+x1+' '+ya[0]+' C'+xm+' '+ya[0]+' '+xm+' '+yb[0]+' '+x2+' '+yb[0]+' L'+x2+' '+yb[1]+' C'+xm+' '+yb[1]+' '+xm+' '+ya[1]+' '+x1+' '+ya[1]+' Z';
    svg+='<path class="rib" data-a="'+lk.a+'" data-b="'+lk.b+'" data-i="'+i+'" d="'+d+'" style="fill:hsl('+hue(lk.canon)+',62%,52%)"/>';
  });
  colsW.forEach(w=>{unitsOf[w].forEach(ui=>{
    const n=nodes[ui],u=U[ui]; const lab=w==='SH'?u.label.replace(/\.$/,''):String(u.canon);
    svg+='<g class="node" data-u="'+ui+'" data-w="'+w+'"><rect x="'+n.x+'" y="'+n.y+'" width="'+n.w+'" height="'+n.h+'" rx="4" fill="'+(w==='B2'?'var(--b2)':w==='B3'?'var(--b3)':'var(--sh)')+'"/>'+
      '<text x="'+(n.x+n.w/2)+'" y="'+(n.y+n.h/2+4)+'" text-anchor="middle" font-size="'+(n.h>=18?12:10)+'" font-weight="700" style="fill:#fff">'+esc(lab)+'</text>';
    if(w==='B3')svg+='<text x="'+(n.x-6)+'" y="'+(n.y+n.h/2+4)+'" text-anchor="end" font-size="10" style="fill:var(--muted)">№'+u.seq+'</text>';
    svg+='</g>';});});
  svg+='</svg>';
  const h='<div class="viewhead"><h1>'+esc(T('flow_title'))+'</h1></div><p class="help">'+esc(T('flow_help'))+'</p><div class="svgwrap">'+svg+'</div><p class="help" style="margin-top:10px">'+esc(T('sh_note'))+'</p>';
  return {html:h,bind(){
    const sv=$('#flowsvg');
    $$('.node',sv).forEach(n=>{
      n.onmouseenter=ev=>{sv.classList.add('dim');const ui=n.dataset.u;$$('.rib',sv).forEach(r=>{if(r.dataset.a===ui||r.dataset.b===ui)r.classList.add('on');});
        const u=U[+ui];showTip('<b>'+esc(unitLabel(+ui))+'</b><br>'+esc(unitPages(u))+' · '+u.nw+' '+esc(T('words')),ev.clientX,ev.clientY);};
      n.onmouseleave=()=>{sv.classList.remove('dim');$$('.rib.on',sv).forEach(r=>r.classList.remove('on'));hideTip();};
      n.onclick=()=>go('protocol',{b:n.dataset.w,u:n.dataset.u});
    });
    $$('.rib',sv).forEach(r=>{const i=+r.dataset.i,lk=links[i];
      r.onmouseenter=ev=>{showTip('<b>'+esc(unitLabel(lk.a,true))+'</b> ⇄ <b>'+esc(unitLabel(lk.b,true))+'</b><br>'+lk.c+' '+esc(T('words')),ev.clientX,ev.clientY);};
      r.onmouseleave=hideTip;
      r.onclick=()=>go('protocol',{b:'B2',u:(U[lk.a].w==='B2'?lk.a:lk.b)});});
  }};
}

/* ------------------------------------------------------------ merge / diff helpers */
function mergeRange(mm,x0,x1,y0,y1){
  const sx=mm.m[mm.s], sy=mm.m[mm.s==='a'?'b':'a'];
  const items=[]; let yp=y0; const used=new Set(), vY=new Set();
  for(let g=x0;g<x1;g++){ if(F[g]&ISW){const i=g-sx.g0;if(sx.t[i]==='v'){const pg=sx.p[i];if(pg>=y0&&pg<y1)vY.add(pg);}} }
  const pushY=h=>{
    if(used.has(h))return;
    const t=sy.t[h-sy.g0];
    if(vY.has(h)){items.push({k:'ymv',g:h});return;}
    if(F[h]&ISW)items.push({k:'y',g:h,t});else if(t==='p')items.push({k:'py',g:h,t});};
  for(let g=x0;g<x1;g++){
    const i=g-sx.g0;
    if(F[g]&ISW){
      const pg=sx.p[i],tc=sx.t[i];
      if(tc==='v'&&pg>=y0&&pg<y1){used.add(pg);items.push({k:'pair',gx:g,gy:pg,t:'v'});}
      else if(pg>=y0&&pg<y1&&'ekoslm'.indexOf(tc)>=0){
        if(pg>=yp){for(let h=yp;h<pg;h++)pushY(h);yp=pg+1;}
        used.add(pg);items.push({k:'pair',gx:g,gy:pg,t:tc});
      }else items.push({k:'x',g,t:tc});
    }else items.push({k:'px',g,t:sx.t[i]});
  }
  for(let h=yp;h<y1;h++)pushY(h);
  return items;
}
function renderMerged(items,withBreaks){
  let h=''; const sp=g=>((F[g]&SPB)?' ':''); let lastX=-1;
  items.forEach(it=>{
    if(withBreaks){const gx=it.k==='pair'?it.gx:(it.k==='x'||it.k==='px'?it.g:-1);if(gx>=0&&tokPar[gx]!==lastX){h+=(lastX===-1?'':'</p><p style="margin:.7em 0 0">')+'<span class="pnum">¶'+pnum(tokPar[gx])+'</span> ';lastX=tokPar[gx];}}
    if(it.k==='pair'){
      const gx=it.gx,gy=it.gy;
      if(it.t==='e'||((it.t==='k'||it.t==='o')&&!state.caseDiff))h+=tokHTML(gx,'');
      else if(it.t==='k'||it.t==='o')h+=tokHTML(gx,'df',' data-t="'+it.t+'" title="'+esc(S[gy])+'"');
      else if(it.t==='m'||it.t==='v')h+=sp(gx)+'<span class="w mv" data-t="'+it.t+'" title="'+esc(T('t_'+it.t))+'">'+esc(tok(gx))+'</span>';
      else h+=sp(gx)+'<span class="chg"><del data-t="'+it.t+'">'+esc(tok(gx))+'</del> <ins data-t="'+it.t+'">'+esc(tok(gy))+'</ins></span>';
    }else if(it.k==='x')h+=sp(it.g)+'<del data-t="'+(it.t==='r'?'r':'d')+'">'+esc(tok(it.g))+'</del>';
    else if(it.k==='y')h+=sp(it.g)+'<ins data-t="'+(it.t==='r'?'r':'i')+'">'+esc(tok(it.g))+'</ins>';
    else if(it.k==='px')h+=(it.t==='p'&&state.punct)?sp(it.g)+'<del data-t="p">'+esc(S[it.g])+'</del>':tokHTML(it.g,'');
    else if(it.k==='py'){if(state.punct)h+='<ins data-t="p">'+esc(S[it.g])+'</ins>';}
    else if(it.k==='ymv')h+=sp(it.g)+'<span class="w mv mvto" data-t="v" title="'+esc(T('t_v'))+' (⇢)">'+esc(tok(it.g))+'</span>';
  });
  return h;
}
function countItems(items){
  const c={e:0,k:0,o:0,s:0,l:0,r:0,d:0,i:0,m:0,v:0,p:0};
  items.forEach(it=>{
    if(it.k==='pair')c[it.t]++;
    else if(it.k==='x')c[it.t==='r'?'r':'d']++;
    else if(it.k==='y')c[it.t==='r'?'r':'i']++;
    else if((it.k==='px'||it.k==='py')&&it.t==='p')c.p++;
  });
  return c;
}
function addCounts(a,b){Object.keys(b).forEach(k=>{a[k]=(a[k]||0)+b[k];});return a;}
const TYPE_NAME={d:'omission',i:'addition',r:'phrase replacement',l:'word substitution',s:'spelling/form variant',m:'reordering',v:'moved passage',k:'case',o:'orthography',p:'punctuation'};
function changeBlocks(items,meta){
  const rows=[]; let cur=null,startIdx=-1;
  const isEq=it=>it.k==='pair'&&(it.t==='e'||((it.t==='k'||it.t==='o')&&!state.caseDiff));
  const close=endIdx=>{
    if(!cur)return;
    const xs=cur.x.join(' '),ys=cur.y.join(' '),ty=cur.ty;
    const code=!ys?'d':!xs?'i':(ty.has('v')?'v':ty.has('r')?'r':ty.has('l')?'l':ty.has('s')?'s':ty.has('m')?'m':ty.has('k')?'k':ty.has('o')?'o':'p');
    const before=[],after=[];
    for(let j=startIdx-1;j>=0&&before.length<4&&startIdx-j<16;j--){const it=items[j];if(isEq(it))before.unshift(S[it.gx]);}
    for(let j=endIdx;j<items.length&&after.length<4&&j-endIdx<16;j++){const it=items[j];if(isEq(it))after.push(S[it.gx]);}
    rows.push(Object.assign({code,type:TYPE_NAME[code],A:xs,B:ys,before:before.join(' '),after:after.join(' ')},meta));cur=null;
  };
  const open=i=>{if(!cur){cur={x:[],y:[],ty:new Set()};startIdx=i;}};
  items.forEach((it,i)=>{
    if(it.k==='pair'){
      if(isEq(it)){close(i);return;}
      open(i);cur.x.push(S[it.gx]);cur.y.push(S[it.gy]);cur.ty.add(it.t);
    }else if(it.k==='x'){open(i);cur.x.push(S[it.g]);cur.ty.add(it.t);}
    else if(it.k==='y'){open(i);cur.y.push(S[it.g]);cur.ty.add(it.t);}
    else if((it.k==='px'||it.k==='py')&&it.t==='p'&&state.punct){open(i);(it.k==='px'?cur.x:cur.y).push(S[it.g]);cur.ty.add('p');}
  });
  close(items.length);return rows;
}
function downloadCSV(name,rows){
  const cols=Object.keys(rows[0]||{});
  const q=v=>'"'+String(v===undefined?'':v).replace(/"/g,'""')+'"';
  const txt='\ufeff'+[cols.map(q).join(',')].concat(rows.map(r=>cols.map(c=>q(r[c])).join(','))).join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/csv;charset=utf-8'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);
}
function edgesBetween(x,y){ // returns [[pa(x),pb(y),c,kind]]
  const k=x+'|'+y; if(D.EK[k])return D.EK[k];
  const k2=y+'|'+x; if(D.EK[k2])return D.EK[k2].map(e=>[e[1],e[0],e[2],e[3]]);
  return [];
}
/* ------------------------------------------------------------ VIEW: paragraphs inside a protocol */
const EDGE_COL={same:'#7c93a8',split:'#e08a1e',merge:'#8e5bd6',regroup:'#d0453b',moved:'#00a39b'};
function viewProtocol(){
  const p=route.params; const base=WIT.includes(p.b)?p.b:'B2';
  const units=unitsOf[base]; const cur=units.includes(+p.u)?+p.u:units[0];
  let cols=(p.cols||'B3,B2,SH').split(',').filter(w=>WIT.includes(w)); if(cols.length<2)cols=['B3','B2','SH'];
  cols=['B3','B2','SH'].filter(w=>cols.includes(w));
  const gs=groupsForBase(base).filter(x=>x.unit===cur).map(x=>x.gi);
  const sets={};
  cols.forEach(w=>{const wi=WIT.indexOf(w);const s=new Set();gs.forEach(gi=>D.G[gi][wi].forEach(pi=>s.add(pi)));sets[w]=Array.from(s).sort((a,b)=>a-b);});
  const W=1000,H=720,gap=6,minh=22,bw=170,top=34;
  const pos={}; // paragraph idx -> {x,y,h,w}
  const nc=cols.length;
  cols.forEach((w,ci)=>{
    const arr=sets[w]; const tot=arr.reduce((a,pi)=>a+P[pi].nw,0)||1;
    let k=(H-top-gap*Math.max(0,arr.length-1)-minh*arr.length)/tot; k=Math.max(0.2,Math.min(k,2.4));
    const x=nc===1?0:ci*(W-bw)/(nc-1); let y=top;
    arr.forEach(pi=>{const h=minh+P[pi].nw*k;pos[pi]={x,y,h,w:bw,wi:w};y+=h+gap;});
  });
  const edges=[]; // {a,b,c,kind}
  for(let i=0;i+1<nc;i++){const x=cols[i],y=cols[i+1];
    edgesBetween(x,y).forEach(e=>{if(pos[e[0]]&&pos[e[1]]&&pos[e[0]].wi===x&&pos[e[1]].wi===y)edges.push({a:e[0],b:e[1],c:e[2],kind:e[3]});});}
  const sideItems={};
  edges.forEach((e,i)=>{(sideItems[e.a+'R']=sideItems[e.a+'R']||[]).push({id:i,c:e.c,other:pos[e.b].y});(sideItems[e.b+'L']=sideItems[e.b+'L']||[]).push({id:i,c:e.c,other:pos[e.a].y});});
  const segL={},segR={};
  Object.keys(sideItems).forEach(k=>{const pi=+k.slice(0,-1),s=k.slice(-1);const al=allocate(pos[pi].y,pos[pi].h,sideItems[k]);Object.keys(al).forEach(id=>{(s==='R'?segL:segR)[id]=al[id];});});
  const touched=new Set();edges.forEach(e=>{touched.add(e.a);touched.add(e.b);});
  let svg='<svg viewBox="0 0 '+W+' '+(Math.max.apply(null,Object.values(pos).map(b=>b.y+b.h).concat([200]))+16)+'" id="psvg" style="width:100%;height:auto">';
  cols.forEach((w,ci)=>{const x=nc===1?0:ci*(W-bw)/(nc-1);svg+='<text x="'+(x+bw/2)+'" y="18" text-anchor="middle" font-size="14" font-weight="700" style="fill:'+WCOL[w]+'">'+esc(T(w+'f'))+'</text>';});
  edges.forEach((e,i)=>{const a=pos[e.a],b=pos[e.b];const x1=a.x+a.w,x2=b.x,xm=(x1+x2)/2,ya=segL[i],yb=segR[i];
    svg+='<path class="rib" data-i="'+i+'" d="M'+x1+' '+ya[0]+' C'+xm+' '+ya[0]+' '+xm+' '+yb[0]+' '+x2+' '+yb[0]+' L'+x2+' '+yb[1]+' C'+xm+' '+yb[1]+' '+xm+' '+ya[1]+' '+x1+' '+ya[1]+' Z" style="fill:'+EDGE_COL[e.kind]+'"/>';});
  Object.keys(pos).forEach(k=>{const b=pos[k],pa=P[+k];
    svg+='<g class="node" data-p="'+k+'"><rect x="'+b.x+'" y="'+b.y+'" width="'+b.w+'" height="'+b.h+'" rx="6" fill="'+(b.wi==='B2'?'var(--b2)':b.wi==='B3'?'var(--b3)':'var(--sh)')+'" '+(touched.has(+k)?'':'stroke-dasharray="5 3" fill-opacity=".45" stroke="var(--ink)"')+'/>'+
     '<text x="'+(b.x+8)+'" y="'+(b.y+15)+'" font-size="11" font-weight="700" style="fill:#fff">¶'+pnum(+k)+' · '+pa.nw+'</text>'+(b.h>36?'<text x="'+(b.x+8)+'" y="'+(b.y+29)+'" font-size="10" style="fill:#fff;opacity:.85">'+esc(T('pg_ref'))+' '+pa.pg+'</text>':'')+'</g>';});
  svg+='</svg>';
  const kc={};edges.forEach(e=>{kc[e.kind]=(kc[e.kind]||0)+1;});
  const untouched=Object.keys(pos).filter(k=>!touched.has(+k)).length;
  let h='<div class="viewhead"><h1>'+esc(T('proto_title'))+'</h1>'+sel('pb',T('base'),WIT.map(w=>[w,T(w+'f')]),base)+sel('pu',T('protocol'),unitOptions(base),cur)+navButtons(units,cur)+witChecks(cols,'pc')+
    '<div class="ctl"><span>&nbsp;</span><a class="btn" href="#/read?b='+base+'&u='+cur+'">'+esc(T('open_syn'))+'</a></div></div><p class="help">'+esc(T('proto_help'))+'</p>';
  h+=stripHTML(units,cur,'protocol',ui=>({b:base,u:ui,cols:cols.join(',')}));
  h+='<div class="legend" style="margin-bottom:10px">'+['same','split','merge','regroup','moved'].map(k=>'<span><span class="sw" style="background:'+EDGE_COL[k]+'"></span>'+esc(T('k_'+k))+' <b>'+(kc[k]||0)+'</b></span>').join('')+'<span><span class="sw" style="background:transparent;border:1px dashed var(--ink)"></span>'+esc(T('k_only'))+' <b>'+untouched+'</b></span></div>';
  h+='<div class="svgwrap">'+svg+'</div><div id="ppanel" class="panel text" style="display:none"></div>'+typesPanel();
  return {html:h,bind(){
    const mk=o=>go('protocol',Object.assign({b:base,u:cur,cols:cols.join(',')},o));
    $('#pb').onchange=e=>go('protocol',{b:e.target.value,u:'',cols:cols.join(',')});
    $('#pu').onchange=e=>mk({u:e.target.value});
    const i=units.indexOf(cur),pv=$('#prevu'),nx=$('#nextu');
    if(pv)pv.onclick=()=>{if(i>0)mk({u:units[i-1]});};if(nx)nx.onclick=()=>{if(i<units.length-1)mk({u:units[i+1]});};
    route.nav={prev:()=>pv&&!pv.disabled&&pv.click(),next:()=>nx&&!nx.disabled&&nx.click()};
    bindWitChecks('pc',v=>mk({cols:v.join(',')}));bindTypes();
    const panel=$('#ppanel'),sv=$('#psvg');
    $$('.rib',sv).forEach(r=>{const e=edges[+r.dataset.i];
      r.onmouseenter=ev=>showTip('<b>'+esc(T('k_'+e.kind))+'</b> · '+e.c+' '+esc(T('words')),ev.clientX,ev.clientY);r.onmouseleave=hideTip;
      r.onclick=()=>{const pa=P[e.a],pb=P[e.b];const mm=getMap(pa.w,pb.w);const items=mergeRange(mm,pa.g0,pa.g1,pb.g0,pb.g1);const c=countItems(items);
        panel.style.display='block';panel.innerHTML='<div class="pmeta"><span>'+esc(T(pa.w))+' ¶'+pnum(e.a)+'</span><span>⇄</span><span>'+esc(T(pb.w))+' ¶'+pnum(e.b)+'</span><span>'+esc(T('k_'+e.kind))+'</span></div><div data-notip="1">'+renderMerged(items)+'</div><div class="pmeta" style="margin-top:6px"><span>'+esc(T('identical'))+': '+(c.e+c.k+c.o)+'</span><span>'+esc(T('replaced'))+': '+(c.s+c.l+c.r)+'</span><span>'+esc(T('omitted'))+': '+c.d+'</span><span>'+esc(T('added'))+': '+c.i+'</span></div>';panel.scrollIntoView({block:'nearest'});};});
    $$('.node',sv).forEach(n=>{n.onclick=()=>{const pi=+n.dataset.p;panel.style.display='block';panel.innerHTML=paraHTML(pi,{status:()=>'e'});panel.scrollIntoView({block:'nearest'});};});
  }};
}

/* ------------------------------------------------------------ VIEW: word changes */
function viewWords(){
  const p=route.params;
  const A=WIT.includes(p.a)?p.a:'B2'; let B=WIT.includes(p.b)?p.b:(A==='B2'?'B3':'B2'); if(A===B)B=WIT.find(w=>w!==A);
  const intro=p.s==='intro'; const units=unitsOf[A];
  const cur=units.includes(+p.s)?+p.s:units[0];
  const ix=IKEYS.includes(p.x)?p.x:'SHI1'; let iy=IKEYS.includes(p.y)?p.y:'SHI2'; const ixx=ix; if(iy===ixx)iy=IKEYS.find(k=>k!==ixx);
  const totals={}; let csvRows=[]; let body='';
  if(!intro){
    const mm=getMap(A,B), ai=WIT.indexOf(A), bi=WIT.indexOf(B);
    const rows=groupsForBase(A).filter(x=>x.unit===cur);
    rows.forEach(r=>{
      const g=D.G[r.gi],pa=g[ai],pb=g[bi];
      body+='<div class="panel" data-gi="'+r.gi+'" style="padding:10px 14px">';
      if(pa.length&&pb.length){
        const items=mergeRange(mm,P[pa[0]].g0,P[pa[pa.length-1]].g1,P[pb[0]].g0,P[pb[pb.length-1]].g1);
        const c=countItems(items);addCounts(totals,c);
        csvRows=csvRows.concat(changeBlocks(items,{pair:A+' vs '+B,unit:unitLabel(cur),A_paragraphs:pa.map(i=>P[i].id).join(' '),B_paragraphs:pb.map(i=>P[i].id).join(' '),A_page:P[pa[0]].pg,B_page:P[pb[0]].pg}));
        body+='<div class="pmeta"><span style="color:'+WCOL[A]+'">'+esc(T(A))+' '+pa.map(i=>'¶'+pnum(i)).join('+')+' · '+esc(T('pg_ref'))+' '+P[pa[0]].pg+'</span><span>⇄</span><span style="color:'+WCOL[B]+'">'+esc(T(B))+' '+pb.map(i=>'¶'+pnum(i)).join('+')+' · '+esc(T('pg_ref'))+' '+P[pb[0]].pg+'</span><span>'+esc(T('identical'))+': '+(c.e+c.k+c.o)+'</span><span>'+esc(T('changes'))+': '+(c.s+c.l+c.r+c.d+c.i+c.m)+'</span></div><div class="text" data-notip="1"><p style="margin:0">'+renderMerged(items,true)+'</p></div>';
      }else{
        const only=pa.length?A:B,arr=pa.length?pa:pb;
        body+='<div class="pmeta"><span class="badge">'+esc(T('only_in')+T(only))+'</span></div><div class="text" data-notip="1">'+arr.map(i=>paraHTML(i,{nometa:1})).join('')+'</div>';
      }
      body+='</div>';
    });
  }else{
    const mm=getIMap(ix,iy);
    const rx=D.REG[ix],ry=D.REG[iy];
    const items=mm?mergeRange(mm,rx[0],rx[1],ry[0],ry[1]):[];
    // paragraph breaks
    let out='',lastX=-1,lastY=-1;
    items.forEach((it,k)=>{
      const g=it.k==='pair'?it.gx:it.g; const isY=(it.k==='y'||it.k==='py');
      const pi=tokPar[g];
      if(!isY&&pi!==lastX){if(lastX!==-1)out+='<br><br>';lastX=pi;}
      else if(isY&&pi!==lastY){lastY=pi;}
      out+=renderMerged([it]);
    });
    addCounts(totals,countItems(items));
    csvRows=changeBlocks(items,{pair:ix+' vs '+iy,unit:'introductions'});
    body='<div class="panel"><div class="text" data-notip="1">'+out+'</div></div>';
  }
  const tc=totals; const ident=(tc.e||0)+(tc.k||0)+(tc.o||0);
  let h='<div class="viewhead"><h1>'+esc(T('words_title'))+'</h1>'+sel('wa',T('pair_a'),WIT.map(w=>[w,T(w+'f')]),A,intro?'disabled':'')+sel('wb',T('pair_b'),WIT.filter(w=>w!==A).map(w=>[w,T(w+'f')]),B,intro?'disabled':'')+
    sel('ws',T('scope'),unitOptions(A).concat([['intro',T('intros')]]),intro?'intro':cur);
  if(intro)h+=sel('wx',T('pair_a'),IKEYS.map(k=>[k,T('intro_'+k)]),ix)+sel('wy',T('pair_b'),IKEYS.filter(k=>k!==ix).map(k=>[k,T('intro_'+k)]),iy);
  else h+=navButtons(units,cur);
  h+='<div class="ctl"><span>&nbsp;</span><div style="display:flex;gap:6px"><button class="btn" id="csvb">'+esc(T('export_diff'))+'</button><button class="btn" id="prb">'+esc(T('print'))+'</button></div></div></div>';
  h+='<div class="panel" style="display:flex;gap:22px;flex-wrap:wrap"><span>'+esc(T('identical'))+': <b>'+ident+'</b></span><span>'+esc(T('replaced'))+': <b>'+((tc.s||0)+(tc.l||0)+(tc.r||0))+'</b></span><span>'+esc(T('omitted'))+': <b>'+(tc.d||0)+'</b></span><span>'+esc(T('added'))+': <b>'+(tc.i||0)+'</b></span><span>'+esc(T('t_m'))+': <b>'+(tc.m||0)+'</b></span><span>'+esc(T('t_v'))+': <b>'+(tc.v||0)+'</b></span><span>'+esc(T('t_p'))+': <b>'+(tc.p||0)+'</b></span></div>';
  if(!intro)h+=stripHTML(units,cur,'words',ui=>({a:A,b:B,s:ui}));
  h+=typesPanel(tc);
  h+=body;
  return {html:h,bind(){
    const mk=o=>go('words',Object.assign({a:A,b:B,s:intro?'intro':cur,x:ix,y:iy},o));
    $('#wa').onchange=e=>{const a=e.target.value;mk({a,b:a===B?WIT.find(w=>w!==a):B,s:''});};
    $('#wb').onchange=e=>mk({b:e.target.value});
    $('#ws').onchange=e=>mk({s:e.target.value});
    if(intro){$('#wx').onchange=e=>mk({x:e.target.value});$('#wy').onchange=e=>mk({y:e.target.value});}
    else{const i=units.indexOf(cur),pv=$('#prevu'),nx=$('#nextu');if(pv)pv.onclick=()=>{if(i>0)mk({s:units[i-1]});};if(nx)nx.onclick=()=>{if(i<units.length-1)mk({s:units[i+1]});};
      route.nav={prev:()=>pv&&!pv.disabled&&pv.click(),next:()=>nx&&!nx.disabled&&nx.click()};}
    $('#csvb').onclick=()=>downloadCSV('differences_'+(intro?ix+'_'+iy:A+'_'+B+'_'+cur)+'.csv',csvRows.length?csvRows:[{note:'no differences'}]);
    $('#prb').onclick=()=>window.print();
    bindTypes();
    if(p.row)flashRow('.panel[data-gi="'+p.row+'"]');
  }};
}

/* ------------------------------------------------------------ VIEW: search */
const _sidx={};
function sidx(w){if(_sidx[w])return _sidx[w];const r=D.REG[w+'P'];const gl=[];for(let g=r[0];g<r[1];g++)if(F[g]&ISW)gl.push(g);return (_sidx[w]=gl);}
function normWord(s){s=s.toLowerCase().replace(/ѣ/g,'е').replace(/і/g,'и').replace(/ѳ/g,'ф').replace(/ѵ/g,'и');return s.replace(/([бвгджзйклмнпрстфхцчшщ])ъ$/,'$1');}
function mkRe(q,mode){const src=(mode==='exact'?q.toLowerCase():normWord(q)).replace(/[.+?^${}()|[\]\\]/g,'\\$&').replace(/\*/g,'.*');return new RegExp('^'+src+'$');}
function runSearch(q,mode){
  const words=q.trim().split(/\s+/).filter(Boolean); if(!words.length)return null;
  const res={}; const res0=words.map(w=>mkRe(w,mode));
  WIT.forEach(w=>{
    const gl=sidx(w); const hits=[];
    for(let i=0;i+words.length<=gl.length;i++){
      let ok=true;
      for(let j=0;j<words.length;j++){const g=gl[i+j];const v=mode==='exact'?S[g].toLowerCase():N[g];if(!res0[j].test(v)){ok=false;break;}}
      if(ok){hits.push(gl.slice(i,i+words.length));}
    }
    res[w]=hits;
  });
  return res;
}
function topCounts(map,n){return Array.from(map.entries()).sort((a,b)=>b[1]-a[1]).slice(0,n);}
function viewSearch(){
  const p=route.params; const q=p.q||''; const mode=p.m==='exact'?'exact':'norm';
  let h='<div class="viewhead"><h1>'+esc(T('search_title'))+'</h1><form id="sf" style="display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap"><label class="ctl"><span>&nbsp;</span><input type="search" id="sq" value="'+esc(q)+'" placeholder="'+esc(T('search_ph'))+'" style="min-width:300px;font-family:\'PT Serif\',serif;font-size:17px;direction:ltr" autocomplete="off"></label>'+
    sel('sm',T('scope'),[['norm',T('mode_norm')],['exact',T('mode_exact')]],mode)+'<label class="ctl"><span>&nbsp;</span><button class="btn pri" type="submit">'+esc(T('go'))+'</button></label></form><div class="keypad" id="kp" style="flex-basis:100%" title="'+esc(T('keypad'))+'">'+['ѣ','і','ѳ','ѵ','ъ','ь','ё','й','*'].map(c=>'<button type="button" data-c="'+c+'">'+c+'</button>').join('')+'</div></div>';
  let post=null;
  if(q.trim()){
    const res=runSearch(q,mode); const total=WIT.reduce((a,w)=>a+res[w].length,0);
    if(!total){h+='<p class="help">'+esc(T('no_results'))+'</p>';}
    else{
      // groups with hits
      const hitSet={B2:new Set(),B3:new Set(),SH:new Set()},hit2={B2:new Set(),B3:new Set(),SH:new Set()};
      const gset=new Set();
      WIT.forEach(w=>res[w].forEach(ph=>ph.forEach(g=>{hitSet[w].add(g);const gi=paraGroup[tokPar[g]];if(gi>=0)gset.add(gi);})));
      WIT.forEach(w=>res[w].forEach(ph=>ph.forEach(g=>{WIT.forEach(o=>{if(o===w)return;const pg=partner(g,w,o)[0];if(pg>=0&&!hitSet[o].has(pg))hit2[o].add(pg);});})));
      WIT.forEach(w=>hit2[w].forEach(g=>{const gi=paraGroup[tokPar[g]];if(gi>=0)gset.add(gi);}));
      const gl=Array.from(gset).sort((a,b)=>a-b);
      // summary table
      h+='<div class="panel"><table class="t"><tr><th class="l">'+esc(T('hits'))+'</th>'+WIT.map(w=>'<th style="color:'+WCOL[w]+'">'+esc(T(w))+'</th>').join('')+'</tr><tr><td class="l">'+esc(T('hits'))+'</td>'+WIT.map(w=>'<td><b>'+res[w].length+'</b></td>').join('')+'</tr><tr><td class="l">'+esc(T('forms'))+'</td>'+
        WIT.map(w=>{const m=new Map();res[w].forEach(ph=>{const f=ph.map(g=>S[g]).join(' ');m.set(f,(m.get(f)||0)+1);});return '<td class="text" style="text-align:start;vertical-align:top">'+topCounts(m,8).map(([f,c])=>esc(f)+' <span class="muted">×'+c+'</span>').join('<br>')+'</td>';}).join('')+'</tr></table></div>';
      // counterparts
      let cp='';
      WIT.forEach(w=>{if(!res[w].length)return;WIT.forEach(o=>{if(o===w)return;const m=new Map();res[w].forEach(ph=>{const pg=partner(ph[0],w,o)[0];const f=pg>=0?S[pg]:T('none');m.set(f,(m.get(f)||0)+1);});
        cp+='<tr><td class="l" style="color:'+WCOL[w]+'">'+esc(T(w))+' → <span style="color:'+WCOL[o]+'">'+esc(T(o))+'</span></td><td class="text" style="text-align:start">'+topCounts(m,10).map(([f,c])=>esc(f)+' <span class="muted">×'+c+'</span>').join(' &nbsp; ')+'</td></tr>';});});
      h+='<details class="hid" open><summary>'+esc(T('counterparts'))+'</summary><div class="inner"><table class="t">'+cp+'</table></div></details>';
      // rows
      const LIM=30, shown=gl.slice(0,LIM);
      h+='<h2>'+esc(T('groups_found'))+' <span class="muted">('+gl.length+')</span></h2><div id="srows">';
      const rowHTML=gi=>{
        const g=D.G[gi]; const first=g.find(a=>a.length);const ui=P[first[0]].u;
        let r='<div class="grow" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div class="rowbadges">'+esc(unitLabel(ui))+'</div>';
        WIT.forEach((w,wi)=>{const arr=g[wi];r+=arr.length?'<div class="cell text">'+arr.map(pi=>paraHTML(pi,{hit:hitSet[w],hit2:hit2[w]})).join('')+'</div>':'<div class="cell empty">'+esc(T('no_counterpart'))+'</div>';});
        return r+'</div>';};
      h+=shown.map(rowHTML).join('')+'</div>';
      if(gl.length>LIM)h+='<p><button class="btn" id="smore">'+esc(T('show_more'))+'</button></p>';
      // concordance (closed)
      let kw='';
      WIT.forEach(w=>{const gl2=sidx(w);const pos=new Map();gl2.forEach((g,i)=>pos.set(g,i));
        kw+='<h3 style="color:'+WCOL[w]+'">'+esc(T(w))+'</h3><div class="kwic">';
        res[w].slice(0,150).forEach(ph=>{const i=pos.get(ph[0]);const L=gl2.slice(Math.max(0,i-6),i).map(g=>S[g]).join(' '),R=gl2.slice(i+ph.length,i+ph.length+6).map(g=>S[g]).join(' ');
          const ui=P[tokPar[ph[0]]].u;kw+='<div><a href="#/read?b='+w+'&u='+ui+'" style="color:var(--muted);text-decoration:none;font:11px system-ui">'+esc(unitLabel(ui,true))+'</a> &nbsp; <span class="c">'+esc(L)+'</span> <mark>'+esc(ph.map(g=>S[g]).join(' '))+'</mark> <span class="c">'+esc(R)+'</span></div>';});
        kw+='</div>';});
      h+='<details class="hid"><summary>'+esc(T('kwic'))+'</summary><div class="inner">'+kw+'</div></details>';
      // frequency (closed)
      let fr='';
      WIT.forEach(w=>{const m=new Map();res[w].forEach(ph=>{const ui=P[tokPar[ph[0]]].u;m.set(ui,(m.get(ui)||0)+1);});const mx=Math.max.apply(null,Array.from(m.values()).concat([1]));
        fr+='<h3 style="color:'+WCOL[w]+'">'+esc(T(w))+'</h3><table class="t">'+unitsOf[w].filter(ui=>m.has(ui)).map(ui=>'<tr><td class="l">'+esc(unitLabel(ui,true))+'</td><td style="width:60%;text-align:start"><span class="bar" style="width:'+Math.round(m.get(ui)/mx*100)+'%;background:'+WCOL[w]+'"></span> '+m.get(ui)+'</td></tr>').join('')+'</table>';});
      h+='<details class="hid"><summary>'+esc(T('freq'))+'</summary><div class="inner">'+fr+'</div></details>';
      post=()=>{const mb=$('#smore');if(mb){let n=LIM;mb.onclick=()=>{const nx=gl.slice(n,n+LIM);$('#srows').insertAdjacentHTML('beforeend',nx.map(rowHTML).join(''));n+=LIM;if(n>=gl.length)mb.remove();};}};
    }
  }
  return {html:h,bind(){
    $('#sf').onsubmit=e=>{e.preventDefault();go('search',{q:$('#sq').value,m:$('#sm').value});};
    $('#sm').onchange=()=>{if($('#sq').value.trim())go('search',{q:$('#sq').value,m:$('#sm').value});};
    $$('#kp button').forEach(b=>b.onclick=()=>{const i=$('#sq');const st=i.selectionStart==null?i.value.length:i.selectionStart,en=i.selectionEnd==null?st:i.selectionEnd;i.value=i.value.slice(0,st)+b.dataset.c+i.value.slice(en);i.focus();i.setSelectionRange(st+1,st+1);});
    const i=$('#sq');if(!q)i.focus();
    if(post)post();
  }};
}

/* ------------------------------------------------------------ VIEW: similarity map */
const KEYS_ALL=['e','k','o','s','l','m','v','r','d','i'];
function unitStats(R,O,ui){
  const key=D.ST[R+'|'+O]?R+'|'+O:O+'|'+R; const arr=D.ST[key]||[]; const e=arr.find(x=>x[0]===ui);return e?e[1]:null;
}
function viewMap(){
  const p=route.params; const R=WIT.includes(p.r)?p.r:'B2'; const others=WIT.filter(w=>w!==R);
  const cell=(ui,O)=>{const c=unitStats(R,O,ui);if(!c)return '<td>—</td>';const tot=KEYS_ALL.reduce((a,k)=>a+(c[k]||0),0)||1;const id=((c.e||0)+(c.k||0)+(c.o||0)+(c.v||0))/tot;const pct=Math.round(id*100);
    return '<td class="heat" data-u="'+ui+'" data-o="'+O+'" style="background:color-mix(in srgb,var(--accent) '+pct+'%,var(--panel));color:'+(pct>55?'var(--accent-ink)':'var(--ink)')+'">'+pct+'%</td>';};
  let h='<div class="viewhead"><h1>'+esc(T('map_title'))+'</h1>'+sel('mr',T('rows_by'),WIT.map(w=>[w,T(w+'f')]),R)+'</div><p class="help">'+esc(T('map_help'))+'</p>';
  h+='<div class="panel"><table class="t"><tr><th class="l">'+esc(T('protocol'))+'</th><th>'+esc(T('words'))+'</th>'+others.map(o=>'<th style="color:'+WCOL[o]+'">'+esc(T('identical'))+' · '+esc(T(o))+'</th>').join('')+'</tr>'+
    unitsOf[R].map(ui=>'<tr><td class="l">'+esc(unitLabel(ui))+'</td><td>'+U[ui].nw+'</td>'+others.map(o=>cell(ui,o)).join('')+'</tr>').join('')+'</table></div>';
  let cs='';
  others.forEach(o=>{cs+='<h3 style="color:'+WCOL[o]+'">'+esc(T(R))+' ⇄ '+esc(T(o))+'</h3><table class="t"><tr><th class="l">'+esc(T('protocol'))+'</th>'+['k','o','s','l','r','d','i','m','v'].map(k=>'<th>'+esc(T('t_'+k))+'</th>').join('')+'</tr>'+
    unitsOf[R].map(ui=>{const c=unitStats(R,o,ui)||{};return '<tr><td class="l">'+esc(unitLabel(ui,true))+'</td>'+['k','o','s','l','r','d','i','m','v'].map(k=>'<td>'+(c[k]||0)+'</td>').join('')+'</tr>';}).join('')+'</table>';});
  h+='<details class="hid"><summary>'+esc(T('change_summary'))+'</summary><div class="inner"><p class="muted">'+esc(T('change_hint'))+'</p>'+cs+'</div></details>';
  return {html:h,bind(){
    $('#mr').onchange=e=>go('map',{r:e.target.value});
    $$('.heat').forEach(c=>c.onclick=()=>go('words',{a:R,b:c.dataset.o,s:c.dataset.u}));
  }};
}

/* ------------------------------------------------------------ VIEW: review */
function viewReview(){
  const rev=store.get('rev',{});
  const items=[];
  D.REV.para.forEach(r=>items.push({id:'P|'+r.witness+'|'+r.line+'|'+r.issue,kind:'boundary',r}));
  D.REV.hyph.forEach(r=>items.push({id:'H|'+r.witness+'|'+r.line_a,kind:'hyphen',r}));
  const radio=(id,v,label,cur)=>'<label style="margin-inline-end:12px"><input type="radio" name="'+esc(id)+'" value="'+v+'" '+(cur===v?'checked':'')+'> '+esc(label)+'</label>';
  const done=items.filter(it=>rev[it.id]&&rev[it.id].v).length;
  let h='<div class="viewhead"><h1>'+esc(T('review_title'))+'</h1><div class="ctl"><span>&nbsp;</span><div style="display:flex;gap:6px"><button class="btn pri" id="rexp">'+esc(T('export_csv'))+'</button><button class="btn" id="rres">'+esc(T('reset'))+'</button></div></div><span class="muted">'+done+' / '+items.length+'</span></div><p class="help">'+esc(T('review_help'))+'</p>';
  items.forEach(it=>{
    const r=it.r,cur=(rev[it.id]||{}).v,cm=(rev[it.id]||{}).c||'';
    h+='<div class="item" data-id="'+esc(it.id)+'"><div class="pmeta" style="margin-bottom:6px"><span class="badge">'+esc(it.kind==='boundary'?T('boundary'):T('hyphen'))+'</span><span style="color:'+WCOL[r.witness]+'">'+esc(T(r.witness))+'</span>'+(it.kind==='boundary'?'<span>'+esc(r.printed_label||'')+'</span><span>'+esc(r.line)+'</span><span>'+esc(r.issue)+'</span>':'<span>'+esc(r.line_a)+'</span>')+'</div>';
    if(it.kind==='boundary'){
      h+='<div class="ctx"><span class="muted">… '+esc(r.text_before)+'</span><mark> ¶ </mark>'+esc(r.text_after)+' …</div>'+(r.other_context?'<div class="pmeta" style="margin-top:4px"><span>'+esc(T('other_ctx'))+' ('+esc(T(r.other_witness||''))+'): </span></div><div class="ctx" style="font-size:15px;color:var(--muted)">'+esc(r.other_context)+'</div>':'');
    }else{
      h+='<div class="ctx">'+esc(r.line_a_text)+'<br>'+esc(r.line_b_text)+'</div><div class="pmeta" style="margin-top:4px"><span>'+esc(T('joined'))+': '+esc(r.reading_joined)+'</span><span>'+esc(T('hyphenated'))+': '+esc(r.reading_hyphenated)+'</span><span>'+esc(T('chosen'))+': '+esc(r.chosen)+'</span></div>';
    }
    h+='<div style="margin-top:8px">'+radio(it.id,'ok',T('v_ok'),cur)+radio(it.id,'bad',T('v_bad'),cur)+radio(it.id,'unsure',T('v_unsure'),cur)+'</div><input type="text" class="rc" placeholder="'+esc(T('comment'))+'" value="'+esc(cm)+'" style="margin-top:6px;width:100%;padding:6px 9px;border:1px solid var(--line);border-radius:8px;background:var(--bg)"></div>';
  });
  return {html:h,bind(){
    const save=()=>{const m={};$$('.item').forEach(el=>{const id=el.dataset.id;const rad=$('input[type=radio]:checked',el);const c=$('.rc',el).value;if(rad||c)m[id]={v:rad?rad.value:'',c};});store.set('rev',m);};
    $$('.item input').forEach(i=>i.onchange=()=>{save();$('.muted',$('.viewhead')).textContent=$$('.item input[type=radio]:checked').length+' / '+items.length;});
    $$('.item .rc').forEach(i=>i.onchange=save);
    $('#rexp').onclick=()=>{save();const m=store.get('rev',{});const rows=items.map(it=>({kind:it.kind,witness:it.r.witness,line:it.kind==='boundary'?it.r.line:it.r.line_a,issue:it.kind==='boundary'?it.r.issue:'hyphen',system_choice:it.kind==='hyphen'?it.r.chosen:'',verdict:(m[it.id]||{}).v||'',comment:(m[it.id]||{}).c||''}));downloadCSV('review_verdicts.csv',rows);};
    $('#rres').onclick=()=>{if(confirm('Reset all review decisions?')){store.set('rev',{});render();}};
  }};
}

/* ------------------------------------------------------------ VIEW: docs */
function stateHTML(){
  const m=D.meta; const nP={},nW={};
  WIT.forEach(w=>{nP[w]=0;nW[w]=0;});
  U.forEach(u=>{if(u.type==='protocol'){nW[u.w]+=u.nw;nP[u.w]+=u.p1-u.p0;}});
  const kinds={};Object.keys(D.EK).forEach(k=>{kinds[k]={};D.EK[k].forEach(e=>{kinds[k][e[3]]=(kinds[k][e[3]]||0)+1;});});
  let h='<table class="t"><tr><th class="l"></th>'+WIT.map(w=>'<th>'+esc(T(w))+'</th>').join('')+'</tr>'+
   '<tr><td class="l">'+esc(T('protocol'))+'</td>'+WIT.map(w=>'<td>'+unitsOf[w].length+'</td>').join('')+'</tr>'+
   '<tr><td class="l">'+esc(T('paragraphs'))+'</td>'+WIT.map(w=>'<td>'+nP[w]+'</td>').join('')+'</tr>'+
   '<tr><td class="l">'+esc(T('words'))+'</td>'+WIT.map(w=>'<td>'+nW[w]+'</td>').join('')+'</tr></table><br>';
  h+='<table class="t"><tr><th class="l"></th><th>'+esc(T('identical'))+'</th><th>%</th><th>'+esc(T('k_same'))+'</th><th>'+esc(T('k_split'))+'</th><th>'+esc(T('k_merge'))+'</th><th>'+esc(T('k_regroup'))+'</th></tr>';
  Object.keys(m.aligned_equal_words).forEach(k=>{const [x,y]=k.split('|');const eq=m.aligned_equal_words[k];const st=m.stream_words[k];const kc=kinds[k]||{};
    h+='<tr><td class="l">'+esc(T(x))+' ⇄ '+esc(T(y))+'</td><td>'+eq+' / '+st[0]+'</td><td>'+Math.round(eq/st[0]*100)+'%</td><td>'+(kc.same||0)+'</td><td>'+(kc.split||0)+'</td><td>'+(kc.merge||0)+'</td><td>'+(kc.regroup||0)+'</td></tr>';});
  h+='</table><p class="muted">'+esc(String(m.groups))+' groups · '+esc(String(m.tokens))+' tokens · build '+esc(m.build)+'</p>';
  return h;
}
function sourcesHTML(){
  const s=D.meta.sources;
  return '<table class="t"><tr><th class="l">file</th><th>sha256</th><th>prep</th></tr>'+WIT.map(w=>'<tr><td class="l">'+esc(s[w].file)+'</td><td style="font-family:ui-monospace,monospace;font-size:11px;direction:ltr">'+esc(s[w].sha256.slice(0,24))+'…</td><td>'+esc(s[w].prep_build)+'</td></tr>').join('')+'</table>';
}
function viewDocs(){
  const html=(DOCS[state.lang]||DOCS.en).replace('{{STATE}}',stateHTML()).replace('{{SOURCES}}',sourcesHTML());
  return {html:'<div class="viewhead"><h1>'+esc(T('docs_title'))+'</h1></div><div class="doc">'+html+'</div>',bind(){}};
}


/* ------------------------------------------------------------ protocol strip + shared bits */
function stripHTML(units,cur,view,paramsFor){
  return '<div class="strip">'+units.map(ui=>{const u=U[ui];const lab=u.w==='SH'?u.label.replace(/\.$/,''):String(u.canon);const sub=u.w==='B3'?'№'+u.seq:'';
    return '<a href="#/'+view+'?'+qs(paramsFor(ui))+'" class="'+(ui===cur?'on':'')+'" title="'+esc(unitLabel(ui))+'">'+esc(lab)+(sub?'<small>'+sub+'</small>':'')+'</a>';}).join('')+'</div>';
}
function identityShare(c){const tot=KEYS_ALL.reduce((a,k)=>a+(c[k]||0),0)||1;return ((c.e||0)+(c.k||0)+(c.o||0)+(c.v||0))/tot;}
function copyText(txt,done){
  const fin=()=>{if(done)done();};
  const legacy=()=>{const ta=document.createElement('textarea');ta.value=txt;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand('copy');}catch(e){}ta.remove();if(ok)fin();else window.prompt('',txt);};
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(fin,legacy);}else legacy();
}
function flashRow(sel){const el=$(sel);if(el){el.scrollIntoView({block:'center'});el.classList.add('flash');}}

function miniFlowSVG(){
  const W=520,H=300,nw=12,gap=2,minh=3,xs={B3:6,B2:254,SH:502},nodes={};
  ['B3','B2','SH'].forEach(w=>{const us=unitsOf[w],tot=us.reduce((a,ui)=>a+U[ui].nw,0);const k=(H-gap*(us.length-1)-minh*us.length)/tot;let y=0;us.forEach(ui=>{const h=minh+U[ui].nw*k;nodes[ui]={x:xs[w],y,h};y+=h+gap;});});
  const links=[];(D.PL['B2|B3']||[]).forEach(([a,b,c])=>links.push({a:b,b:a,c,canon:U[a].canon}));(D.PL['B2|SH']||[]).forEach(([a,b,c])=>links.push({a,b,c,canon:U[a].canon}));
  const side={},segL={},segR={};
  links.forEach((lk,i)=>{(side[lk.a+'R']=side[lk.a+'R']||[]).push({id:i,c:lk.c,other:nodes[lk.b].y});(side[lk.b+'L']=side[lk.b+'L']||[]).push({id:i,c:lk.c,other:nodes[lk.a].y});});
  Object.keys(side).forEach(k=>{const ui=+k.slice(0,-1),sd=k.slice(-1);const al=allocate(nodes[ui].y,nodes[ui].h,side[k]);Object.keys(al).forEach(id=>{(sd==='R'?segL:segR)[id]=al[id];});});
  let svg='<svg class="herofx" viewBox="0 0 '+(W+8)+' '+H+'" preserveAspectRatio="xMidYMid meet" aria-hidden="true">';
  links.forEach((lk,i)=>{const a=nodes[lk.a],b=nodes[lk.b],x1=a.x+nw,x2=b.x,xm=(x1+x2)/2,ya=segL[i],yb=segR[i];
    svg+='<path d="M'+x1+' '+ya[0]+' C'+xm+' '+ya[0]+' '+xm+' '+yb[0]+' '+x2+' '+yb[0]+' L'+x2+' '+yb[1]+' C'+xm+' '+yb[1]+' '+xm+' '+ya[1]+' '+x1+' '+ya[1]+' Z" fill="hsl('+hue(lk.canon)+',75%,62%)" fill-opacity=".42"/>';});
  Object.keys(nodes).forEach(ui=>{const n=nodes[ui];svg+='<rect x="'+n.x+'" y="'+n.y+'" width="'+nw+'" height="'+n.h+'" rx="2" fill="#fff" fill-opacity=".85"/>';});
  return svg+'</svg>';
}
/* ------------------------------------------------------------ VIEW: home */
function viewHome(){
  const stat=(n,l)=>'<div class="stat"><b dir="ltr" style="text-align:start">'+n+'</b><span>'+esc(l)+'</span></div>';
  const m=D.meta; let nW=0,nP=0; U.forEach(u=>{if(u.type==='protocol'&&u.w==='B2'){nW+=u.nw;nP+=u.p1-u.p0;}});
  const eq=m.aligned_equal_words['B2|B3'],eq2=m.aligned_equal_words['B2|SH'],st=m.stream_words;
  const last=store.get('last',null);
  const cardDefs=[['read','ttl_read','cd_read'],['flow','nav_flow','cd_flow'],['protocol','nav_protocol','cd_protocol'],['words','nav_words','cd_words'],['variants','ttl_variants','cd_variants'],['search','nav_search','cd_search'],['map','nav_map','cd_map'],['notes','ttl_notes','cd_notes']];
  // ---- where to look first (computed from the data)
  const ins=[];
  const stA=(k)=>(D.ST[k]||[]).filter(e=>U[e[0]].w===k.split('|')[0]);
  ['B2|B3','B2|SH'].forEach(k=>{const [a,b]=k.split('|');
    stA(k).filter(e=>(e[1].v||0)>=40).sort((x,y)=>(y[1].v||0)-(x[1].v||0)).slice(0,2).forEach(e=>ins.push({href:'#/words?'+qs({a,b,s:e[0]}),t:fmt(T('ins_moved'),{w:T(a),p:U[e[0]].canon,n:e[1].v,o:T(b)}),d:T('ins_moved_d')}));});
  [['B2|B3','ins_diff'],['B2|SH','ins_diff']].forEach(([k,key])=>{const [a,b]=k.split('|');
    const arr=stA(k).map(e=>[e[0],identityShare(e[1])]).sort((x,y)=>x[1]-y[1]).slice(0,3);
    ins.push({href:'#/words?'+qs({a,b,s:arr[0][0]}),t:fmt(T(key),{a:T(a),b:T(b)}),d:arr.map(x=>T('protocol')+' '+U[x[0]].canon+' ('+Math.round(x[1]*100)+'%)').join(' · ')});});
  const byS=new Map();(D.PL['B2|SH']||[]).forEach(([a,b,c])=>{if(c>=80){if(!byS.has(b))byS.set(b,[]);byS.get(b).push([U[a].canon,c]);}});
  Array.from(byS.entries()).filter(([b,l])=>l.length>=2).sort((x,y)=>y[1].length-x[1].length).slice(0,2).forEach(([b,l])=>ins.push({href:'#/protocol?'+qs({b:'SH',u:b}),t:fmt(T('ins_merge'),{sh:U[b].label.replace(/\.$/,''),list:l.map(x=>x[0]).sort((p,q)=>p-q).join(', ')}),d:T('ins_merge_d')}));
  let h='<section class="hero"><div class="eyebrow"><span class="plate sm"></span><span class="eb">'+esc(T('hero_eyebrow'))+'</span></div>'+miniFlowSVG()+
    '<h1>'+esc(T('title'))+'</h1><p>'+esc(T('home_desc'))+'</p><div class="cta"><a class="btn pri" href="#/read?b=B2">'+esc(T('cta_read'))+'</a><a class="btn" href="#/flow">'+esc(T('nav_flow'))+'</a><a class="btn" href="#/search">'+esc(T('nav_search'))+'</a><a class="btn" href="legacy/index.html">'+esc(T('legacy'))+'</a></div>'+
    '<div class="wits">'+WIT.map(w=>'<span><i style="background:'+WCOL[w]+'"></i>'+esc(T(w+'f'))+'</span>').join('')+'</div></section>';
  if(last&&VIEWFN[last.view])h+='<div class="sect"><h2>'+esc(T('resume'))+'</h2></div><div class="quick"><a class="btn" href="#/'+last.view+'?'+qs(last.params)+'">'+svgi('read','').replace('<svg','<svg style="width:15px;height:15px;stroke:currentColor;fill:none;stroke-width:1.8;vertical-align:-3px"')+' '+esc(T('nav_'+last.view))+'</a></div>';
  h+='<div class="sect"><h2>'+esc(T('sect_quick'))+'</h2></div><div class="quick">'+
    [['B2','B3'],['B2','SH'],['B3','SH']].map(([a,b])=>'<a class="btn" href="#/variants?'+qs({a,b})+'"><span style="color:'+WCOL[a]+'">●</span> '+esc(T(a))+' ⇄ <span style="color:'+WCOL[b]+'">●</span> '+esc(T(b))+' · '+esc(T('nav_variants'))+'</a>').join('')+
    '<a class="btn" href="#/words?s=intro&x=SHI1&y=SHI2">'+esc(T('intros'))+'</a></div>';
  h+='<div class="stats">'+stat(unitsOf.B2.length+' / '+unitsOf.B3.length+' / '+unitsOf.SH.length,T('protocol')+' B2 / B3 / SH')+stat(nP,T('paragraphs')+' (B2)')+stat(nW.toLocaleString(),T('words')+' (B2)')+stat(Math.round(eq/st['B2|B3'][0]*100)+'%',T('B2')+' ⇄ '+T('B3')+' · '+T('identical'))+stat(Math.round(eq2/st['B2|SH'][0]*100)+'%',T('B2')+' ⇄ '+T('SH')+' · '+T('identical'))+'</div>';
  if(ins.length)h+='<div class="sect"><h2>'+esc(T('sect_where'))+'</h2></div><div class="insights">'+ins.map(i=>'<a class="insight" href="'+i.href+'"><b>'+esc(i.t)+'</b><span>'+esc(i.d)+'</span></a>').join('')+'</div>';
  h+='<div class="sect"><h2>'+esc(T('sect_tools'))+'</h2></div><div class="cards">'+cardDefs.map(([v,t,d])=>'<a class="card" href="#/'+v+'"><div class="ic">'+svgi(v)+'</div><h3>'+esc(T(t))+'</h3><p>'+esc(T(d))+'</p></a>').join('')+
    '<a class="card legacy" href="legacy/index.html"><div class="ic">'+svgi('back')+'</div><h3>'+esc(T('legacy'))+'</h3><p>'+esc(T('legacy_desc'))+'</p></a><a class="card" href="#/docs"><div class="ic">'+svgi('docs')+'</div><h3>'+esc(T('nav_docs'))+'</h3><p>'+esc(T('cd_docs'))+'</p></a></div>';
  return {html:h,bind(){}};
}

/* ------------------------------------------------------------ VIEW: variants list */
const _vcache={};
function allVariants(A,B){
  const key=A+'|'+B+'|'+(state.caseDiff?1:0)+(state.punct?1:0);
  if(_vcache[key])return _vcache[key];
  const mm=getMap(A,B),ai=WIT.indexOf(A),bi=WIT.indexOf(B);const out=[];let n=0;
  groupsForBase(A).forEach(r=>{const g=D.G[r.gi],pa=g[ai],pb=g[bi];if(!pa.length||!pb.length)return;
    const items=mergeRange(mm,P[pa[0]].g0,P[pa[pa.length-1]].g1,P[pb[0]].g0,P[pb[pb.length-1]].g1);
    changeBlocks(items,{unit:r.unit,gi:r.gi,pa:pa[0],pb:pb[0],A_par:pa.map(i=>P[i].id).join(' '),B_par:pb.map(i=>P[i].id).join(' ')}).forEach(b=>{b.id=n++;out.push(b);});});
  return (_vcache[key]=out);
}
const VCODES=['d','i','r','l','s','m','v','k','o','p'];
function viewVariants(){
  const p=route.params;
  const A=WIT.includes(p.a)?p.a:'B2';let B=WIT.includes(p.b)?p.b:(A==='B2'?'B3':'B2');if(A===B)B=WIT.find(w=>w!==A);
  const unitSel=p.u==='all'||!p.u?'all':+p.u; const q=(p.q||'').trim().toLowerCase();
  const sel0=p.t?p.t.split(','):VCODES.slice(); const page=Math.max(1,+p.pg||1); const PER=80;
  const all=allVariants(A,B);
  let base=all.filter(r=>(unitSel==='all'||r.unit===unitSel)&&(!q||(r.A+' '+r.B+' '+r.before+' '+r.after).toLowerCase().indexOf(q)>=0));
  const counts={};base.forEach(r=>{counts[r.code]=(counts[r.code]||0)+1;});
  const rows=base.filter(r=>sel0.includes(r.code));
  const trunc=(t,n)=>t.length>n?t.slice(0,n)+'…':t;
  let h='<div class="viewhead"><h1>'+esc(T('ttl_variants'))+'</h1>'+sel('va',T('pair_a'),WIT.map(w=>[w,T(w+'f')]),A)+sel('vb',T('pair_b'),WIT.filter(w=>w!==A).map(w=>[w,T(w+'f')]),B)+
    sel('vu',T('protocol'),[['all',T('var_all')]].concat(unitsOf[A].map(ui=>[ui,unitLabel(ui)])),unitSel)+
    '<label class="ctl"><span>'+esc(T('var_text'))+'</span><input type="text" id="vq" value="'+esc(p.q||'')+'" placeholder="…" style="font-family:var(--serif);font-size:15px;direction:ltr"></label>'+
    '<div class="ctl"><span>&nbsp;</span><button class="btn" id="vcsv">'+esc(T('export_diff'))+'</button></div></div>';
  h+='<div class="tchips" style="margin:0 0 12px">'+VCODES.map(c=>'<span class="tchip '+(sel0.includes(c)?'on':'')+'" data-c="'+c+'"><span class="sw" style="background:var('+TYPE_COL[c]+')"></span>'+esc(T('t_'+c))+' <b>'+(counts[c]||0)+'</b></span>').join('')+'</div>';
  h+='<p class="help">'+esc(fmt(T('var_count'),{n:rows.length}))+'</p>';
  if(!rows.length)h+='<p class="help">'+esc(T('no_results'))+'</p>';
  else{
    h+='<table class="vt"><tr><th>#</th><th>'+esc(T('protocol'))+'</th><th>'+esc(T('col_type'))+'</th><th style="color:'+WCOL[A]+'">'+esc(T(A))+'</th><th style="color:'+WCOL[B]+'">'+esc(T(B))+'</th><th>'+esc(T('col_context'))+'</th></tr>';
    rows.slice((page-1)*PER,page*PER).forEach((r,i)=>{h+='<tr data-u="'+r.unit+'" data-gi="'+r.gi+'" style="cursor:pointer"><td class="muted">'+((page-1)*PER+i+1)+'</td><td style="white-space:nowrap">'+esc(unitLabel(r.unit,true))+'<div class="muted" style="font-size:11px">¶'+pnum(r.pa)+'</div></td><td style="white-space:nowrap"><span class="ty" style="background:var('+TYPE_COL[r.code]+')"></span>'+esc(T('t_'+r.code))+'</td><td class="v" title="'+esc(r.A)+'">'+(r.A?esc(trunc(r.A,160)):'<span class="muted">—</span>')+'</td><td class="v" title="'+esc(r.B)+'">'+(r.B?esc(trunc(r.B,160)):'<span class="muted">—</span>')+'</td><td class="ctxc">'+esc(r.before)+' <b style="color:var(--ink)">⟦…⟧</b> '+esc(r.after)+'</td></tr>';});
    h+='</table>';
    const pages=Math.ceil(rows.length/PER);
    if(pages>1)h+='<div style="display:flex;gap:6px;align-items:center;margin:14px 0"><button class="btn sm" id="vprev" '+(page<=1?'disabled':'')+'>‹</button><span class="muted">'+page+' / '+pages+'</span><button class="btn sm" id="vnext" '+(page>=pages?'disabled':'')+'>›</button></div>';
  }
  return {html:h,bind(){
    const mk=o=>go('variants',Object.assign({a:A,b:B,u:unitSel,q:p.q||'',t:p.t||'',pg:''},o));
    $('#va').onchange=e=>{const a=e.target.value;go('variants',{a,b:a===B?WIT.find(w=>w!==a):B});};
    $('#vb').onchange=e=>mk({b:e.target.value});$('#vu').onchange=e=>mk({u:e.target.value});
    let tmr;$('#vq').oninput=e=>{clearTimeout(tmr);const v=e.target.value;tmr=setTimeout(()=>{mk({q:v});const i=$('#vq');i.focus();i.setSelectionRange(v.length,v.length);},350);};
    $$('.tchip').forEach(c=>c.onclick=()=>{const cur=new Set(sel0);const k=c.dataset.c;if(cur.has(k))cur.delete(k);else cur.add(k);mk({t:VCODES.filter(x=>cur.has(x)).join(',')});});
    $$('table.vt tr[data-u]').forEach(tr=>tr.onclick=()=>go('words',{a:A,b:B,s:tr.dataset.u,row:tr.dataset.gi}));
    const pv=$('#vprev'),nx=$('#vnext');if(pv)pv.onclick=()=>mk({pg:page-1});if(nx)nx.onclick=()=>mk({pg:page+1});
    $('#vcsv').onclick=()=>downloadCSV('variants_'+A+'_'+B+'.csv',rows.map(r=>({pair:A+' vs '+B,protocol:unitLabel(r.unit,true),A_paragraphs:r.A_par,B_paragraphs:r.B_par,type:r.type,A:r.A,B:r.B,before:r.before,after:r.after})));
  }};
}

/* ------------------------------------------------------------ VIEW: my notes */
function viewNotes(){
  const notes=loadNotes().slice().sort((a,b)=>b.ts.localeCompare(a.ts));
  let h='<div class="viewhead"><h1>'+esc(T('ttl_notes'))+'</h1><div class="ctl"><span>&nbsp;</span><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn pri" id="ncsv">'+esc(T('export_csv'))+'</button><button class="btn" id="njson">'+esc(T('export_json'))+'</button><label class="btn" style="cursor:pointer">'+esc(T('import_json'))+'<input type="file" id="nimp" accept=".json" hidden></label><button class="btn" id="nclr">'+esc(T('clear_all'))+'</button></div></div><span class="muted">'+notes.length+'</span></div><p class="help">'+esc(T('notes_help'))+'</p>';
  if(!notes.length)h+='<div class="panel muted">'+esc(T('notes_empty'))+'</div>';
  notes.forEach(n=>{const g=resolveNote(n);const pi=PIDX.get(n.par);const u=pi!==undefined?P[pi].u:null;
    h+='<div class="item" data-id="'+n.id+'"><div class="pmeta" style="margin-bottom:6px"><span class="badge">'+esc(T(n.kind==='ocr'?'note_kind_ocr':'note_kind_note'))+'</span><span style="color:'+WCOL[n.w]+'">'+esc(T(n.w))+'</span>'+(u!==null?'<span>'+esc(unitLabel(u,true))+'</span><span>¶'+pnum(pi)+'</span>':'')+'<span>'+esc(T('pg_ref'))+' '+n.page+'</span><span>'+esc(n.ts.slice(0,10))+'</span></div>'+
      '<div class="ctx"><span class="muted">'+esc(n.before)+'</span> <mark>'+esc(n.token)+'</mark> <span class="muted">'+esc(n.after)+'</span>'+(n.fix?' &nbsp;→&nbsp; <b>'+esc(n.fix)+'</b>':'')+'</div>'+(n.text?'<div style="margin-top:6px">'+esc(n.text)+'</div>':'')+
      '<div style="margin-top:8px;display:flex;gap:6px">'+(g>=0?'<a class="btn sm" href="#/read?'+qs({b:n.w,u:u,row:paraGroup[pi]>=0?paraGroup[pi]:''})+'">'+esc(T('open_ctx'))+'</a>':'')+'<button class="btn sm ndel">'+esc(T('delete'))+'</button></div></div>';});
  return {html:h,bind(){
    $$('.ndel').forEach(b=>b.onclick=()=>{const id=b.closest('.item').dataset.id;saveNotes(loadNotes().filter(n=>n.id!==id));render(true);});
    const rows=()=>loadNotes().map(n=>({kind:n.kind,witness:n.w,paragraph:n.par,page:n.page,token:n.token,correction:n.fix,note:n.text,before:n.before,after:n.after,created:n.ts}));
    $('#ncsv').onclick=()=>downloadCSV('my_notes.csv',rows().length?rows():[{note:'(no notes)'}]);
    $('#njson').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(loadNotes(),null,1)],{type:'application/json'}));a.download='my_notes.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);};
    $('#nimp').onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{try{const inc=JSON.parse(t);const cur=loadNotes();const ids=new Set(cur.map(n=>n.id));inc.forEach(n=>{if(n&&n.id&&!ids.has(n.id))cur.push(n);});saveNotes(cur);render(true);}catch(err){alert('Invalid file');}});};
    $('#nclr').onclick=()=>{if(confirm(T('clear_all')+'?')){saveNotes([]);render(true);}};
  }};
}

/* ------------------------------------------------------------ render */
const VIEWFN={home:viewHome,read:viewRead,flow:viewFlow,protocol:viewProtocol,words:viewWords,variants:viewVariants,search:viewSearch,map:viewMap,notes:viewNotes,review:viewReview,docs:viewDocs};
function render(keep){
  route=parseHash(); if(!VIEWFN[route.view])route.view='home';
  const sy=window.scrollY; hideTip();
  applyChrome();
  route.nav=null;
  const v=VIEWFN[route.view]();
  $('#main').className=state.co?'':'nocomp';
  $('#main').innerHTML=v.html;
  if(window.__fillPlates)window.__fillPlates();
  v.bind();
  if(route.view!=='home'&&route.view!=='docs')store.set('last',{view:route.view,params:route.params});
  if(state.typesOpen)$('#main').classList.add('types');
  window.scrollTo(0,keep?sy:0);
}
document.addEventListener('keydown',e=>{
  if(/INPUT|TEXTAREA|SELECT/.test((e.target.tagName||'')))return;
  if(e.key==='['&&route.nav)route.nav.prev();
  else if(e.key===']'&&route.nav)route.nav.next();
  else if(e.key==='/'){e.preventDefault();go('search',{});}
  else if(e.key==='d'){state.dark=!state.dark;store.set('dark',state.dark);applyChrome();}
});
route=parseHash();
refreshNoteIdx();
render();
window.__app={state,go,render};
})();

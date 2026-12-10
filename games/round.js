(() => {
  'use strict';
  const ids = ['tintsmith','tessera','catch-fire','lapsewood','neon-eye'];
  const key = 'gaborandi.round.v1';
  const params = new URLSearchParams(location.search);
  const page = location.pathname.split('/').filter(v=>v&&v!=='index.html').pop();
  const game = page === 'daily' ? 'tessera' : page;
  const sourceValues = params.getAll(game === 'tessera' ? 's' : 'src');
  const source = sourceValues.length === 1 && ['instagram','tiktok','youtube','share','whatsapp','instagram_story','facebook'].includes(sourceValues[0]) ? sourceValues[0] : 'direct';
  const day = Math.floor(Date.now()/86400000);
  const iso = d => new Date(d*86400000).toISOString().slice(0,10);
  const home = new URL(game === 'tessera' ? '../games/' : page==='games' ? './' : '../', location.href);
  if(source!=='direct') home.searchParams.set('src',source);
  const byId = id=>document.getElementById(id);
  let memory = {};
  function read(){
    try { const v=JSON.parse(localStorage.getItem(key)); if(v && typeof v==='object' && !Array.isArray(v)) memory=v; } catch {}
    return memory;
  }
  function get(d){
    const values=read()[iso(d)];
    return ids.filter(k=>Array.isArray(values)&&values.includes(k));
  }
  function save(){
    try { localStorage.setItem(key,JSON.stringify(memory)); } catch {}
  }
  function draw(){
    if(!byId('progress')) return;
    const done=get(day);
    let streak=0;
    for(let i=done.length?day:day-1; i>day-366 && get(i).length;i--) streak++;
    byId('date').textContent=new Date(day*86400000).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})+' UTC';
    byId('progress').textContent=done.length+' of 5 today';
    byId('streak').textContent=streak+' day streak';
    byId('stamps').replaceChildren(...ids.map(k=>{
      const mark=document.createElement('i');
      if(done.includes(k)) mark.className='done';
      document.querySelector('[data-complete="'+k+'"]').textContent=done.includes(k)?'✓ Done today':'';
      return mark;
    }));
  }
  const hub = page==='games';
  if(hub){
    draw();
    addEventListener('pageshow',draw);
    addEventListener('storage',draw);
    byId('share').onclick=async()=>{
      const done=get(day);
      const url=new URL(home); url.search='?src=share';
      const text='Gaborandi · '+iso(day)+' UTC\n'+ids.map(k=>done.includes(k)?'■':'□').join(' ')+'  '+done.length+'/5\nHow many can you finish today?\n'+url;
      try {
        if(navigator.share) await navigator.share({text});
        else {await navigator.clipboard.writeText(text);byId('copyResult').textContent='Round copied';}
      }catch(e){if(e.name!=='AbortError')byId('copyResult').textContent=text;}
    };
  }
  const footer=document.querySelector('footer');
  const opt=document.createElement('label');
  opt.style.cssText='display:block;font:14px/1.6 system-ui;padding:16px 4px;text-align:center';
  opt.innerHTML='<input type="checkbox"> Share anonymous play and store-tap counts for this tab · <a href="'+new URL('../privacy/',home)+'">Privacy</a>';
  if(footer) footer.after(opt);
  const box=opt.querySelector('input');
  const consent='gaborandi.counts.v1';
  try {box.checked=sessionStorage.getItem(consent)==='yes';} catch {}
  box.onchange=()=>{try{sessionStorage.setItem(consent,box.checked?'yes':'no');}catch{}};
  const sent=new Set();
  function count(action,k=game){
    try {if(sessionStorage.getItem(consent)!=='yes')return;}catch{return;}
    if(!box.checked||location.hostname!=='gaborandi.github.io'||location.protocol!=='https:'||params.has('qa')||navigator.globalPrivacyControl||navigator.doNotTrack==='1') return;
    try {if(localStorage.getItem('skipgc')==='t'||localStorage.getItem('tessera.measurement.exclude')==='1')return;}catch{return;}
    if(!ids.includes(k)||!['start','finish','second','apple','play'].includes(action))return;
    const name='games-'+k+'-'+source+'-'+action;
    try {
      const flag='gabo.'+day+'.'+name;
      if(sent.has(name)||sessionStorage.getItem(flag))return;
      sessionStorage.setItem(flag,'1');
    } catch {return;}
    sent.add(name);
    const image=new Image(); image.referrerPolicy='no-referrer';
    image.src='https://gaborandi.goatcounter.com/count?'+new URLSearchParams({p:name,t:name,e:'true',r:'',rnd:String(Math.random())});
  }
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href]');
    if(!a)return;
    const url=new URL(a.href);
    const k=a.closest('article')?.id||game;
    if(url.hostname==='apps.apple.com')count('apple',k);
    if(url.hostname==='play.google.com')count('play',k);
  },true);
  let started=false;
  function start(){
    if(started)return;
    started=true;
    count('start');
    if(get(day).some(id=>id!==game))count('second');
  }
  document.addEventListener('click',e=>{if(e.target.closest('.star, #garden .tile, #palette .pigment button, #strike, #board button:not(.fixed)'))start();},true);
  function finish(){
    if(!ids.includes(game)||Math.floor(Date.now()/86400000)!==day)return;
    if(game==='tessera'&&params.has('challenge')&&params.get('challenge')!==iso(day))return;
    const done=get(day);
    if(!done.includes(game)){
      memory[iso(day)]=done.concat(game);
      for(const k of Object.keys(memory))if(k<iso(day-365))delete memory[k];
      save();
    }
    if(started)count('finish');
    const holder=byId('win')||document.querySelector('.after-play');
    if(!holder||byId('roundBack'))return;
    const back=document.createElement('a');
    back.id='roundBack';back.href=home;
    back.style.cssText='display:block;padding:12px 0;text-align:center;color:inherit;font-weight:600';
    back.textContent='✓ '+memory[iso(day)].length+' of 5 today · Back to daily games';
    holder.append(back);
  }
  window.GaboRound={day,finish};
  if(game==='tessera'){
    const back=document.querySelector('header span');
    if(back){const a=document.createElement('a');a.href=home;a.textContent='All games';back.replaceWith(a);}
  }
  if(hub)setInterval(()=>{if(!document.hidden&&day!==Math.floor(Date.now()/86400000))location.reload();},30000);
  if(hub)document.addEventListener('visibilitychange',()=>{if(!document.hidden&&day!==Math.floor(Date.now()/86400000))location.reload();});
})();

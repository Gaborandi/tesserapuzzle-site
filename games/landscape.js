// An illustrated lake in perspective. All layers are local and purely decorative.
(() => {
  const view = document.querySelector('.vista');
  let seed=3119;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const range=(a,b)=>a+(b-a)*random(), n=x=>Math.round(x);
  const repeat=(k,f)=>Array.from({length:k},(_,i)=>f(i)).join('');
  const sheet=(depth,content,cls='')=>{
    const layer=document.createElement('div');
    layer.className='plane '+cls;
    layer.style.setProperty('--z',depth+'px');
    layer.style.setProperty('--s',1-depth/1000);
    layer.innerHTML='<svg aria-hidden="true" viewBox="0 0 1600 700" preserveAspectRatio="none">'+content+'</svg>';
    view.append(layer);
  };
  const spark=(x,y,r,c)=>'<path transform="translate('+x+' '+y+') scale('+r+')" fill="'+c+'" d="M0-1Q.04-.1.72 0 .04.1 0 1-.04.1-.72 0-.04-.1 0-1"/>';
  const stars=repeat(142,i=>{
    const x=n(1600*random()),y=n(range(12,466)),r=range(.6,2.1).toFixed(1);
    return '<g class="'+(i%5?'fixed-star':'twinkle')+'" style="animation-delay:-'+i*.3+'s">'+(i%11?spark(x,y,r*1.6,'#fffad8'):spark(x,y,r*6,'#fff1bd'))+'</g>';
  });
  const cloud=(x,y,s)=>'<path opacity=".22" fill="var(--glow)" transform="translate('+x+' '+y+') scale('+s+')" d="M-10 9q108-6 130-21 53-29 107-12 25 7 44 8Q320-19 363-10L470 3Q311 7 174 4L47 12Z"/>';
  sheet(-250,'<defs><radialGradient id="halo"><stop stop-color="var(--glow)" stop-opacity=".70"/><stop offset=".98" stop-color="var(--glow)" stop-opacity="0"/></radialGradient></defs>'+stars+
    '<g class="sun"><circle cx="1236" cy="335" r="320" fill="url(#halo)"/><circle cx="1236" cy="335" r="105" fill="var(--glow)"/><circle cx="1236" cy="335" r="124" fill="none" stroke="var(--glow)" opacity=".3"/></g>'+
    '<g class="cloudbank">'+cloud(975,351,1.1)+cloud(1190,303,.84)+cloud(690,245,.64)+cloud(110,269,1.1)+cloud(520,340,.8)+cloud(1190,142,.62)+'</g>');
  const tree=(x,y,h,c)=>'<path transform="translate('+x+' '+y+') scale('+(h/100).toFixed(3)+')" fill="'+c+'" d="M-2 0v-13l-21 3 11-14-7 2 13-18-9 2 11-18-7 2 8-19-4 1 7-28 8 28-4-1 8 19-6-2 10 19-7-2 12 18-7-2 11 14-22-3V0Z"/>';
  const ridge=(pts,col,rough,trees)=>{
    let d='M0 700',woods='';
    for(let i=1;i<pts.length;i++){
      const [a,b]=pts[i-1],[u,v]=pts[i];
      for(let x=a;x<u;x+=6){
        const y=n(b+(x-a)*(v-b)/(u-a)+range(-rough,rough)+4*Math.sin(x/16));
        d+='L'+x+' '+y;
        if(trees&&random()<.76)woods+=tree(x,y+6,n(range(7,trees)),col);
      }
    }
    return '<path fill="'+col+'" d="'+d+'L1605 700Z"/>'+woods;
  };
  sheet(-125,ridge([[0,315],[260,425],[417,345],[575,400],[750,319],[800,348],[910,385],[1000,420],[1160,369],[1240,394],[1450,232],[1610,328]],'var(--far)',4,0)+
    '<path opacity=".48" fill="var(--glow)" d="m1250 390 200-158 84 51-74-21-13 19-13-8-28 36-4-11-55 47 26-34zm-575-10 75-61 50 29-41-11-3 11-8-10z"/>'+
    ridge([[0,278],[231,427],[349,404],[602,452],[745,413],[875,466],[1135,438],[1320,410],[1440,348],[1610,300]],'var(--mid)',3,23));
  const lake=repeat(135,i=>{
    const x=range(10,1590),y=range(486,701),len=range(4,96);
    return '<path d="M'+n(x)+' '+n(y)+'h'+n(len)+'" stroke="var(--glow)" stroke-width="'+n(range(1,3))+'" opacity="'+range(.05,.32).toFixed(2)+'"/>';
  });
  sheet(-20,'<defs><linearGradient id="water" x2="0" y2="1"><stop stop-color="var(--lake)"/><stop offset="1" stop-color="var(--near)"/></linearGradient></defs><path d="M0 472H1600V700H0Z" fill="url(#water)"/><g class="ripples">'+lake+repeat(45,i=>'<path d="M'+n(1230-range(0,100))+' '+(474+i*4)+'h'+n(range(15,109))+'" stroke="var(--glow)" opacity=".42" stroke-width="2"/>')+'</g>'+
    '<g fill="var(--near)"><path d="M1261 519h55l-8 6h-37Z M1283 516v-55l-20 55Z"/><path fill="var(--glow)" d="M1287 516v-60l26 60Z"/></g>');
  sheet(34,'<g fill="var(--near)"><path d="M0 375Q245 400 370 472T835 527Q712 562 400 565L0 610ZM1600 355Q1505 466 1291 485L1600 505Z"/></g>'+
    repeat(76,i=>{const x=range(1300,1600);return tree(n(x),n(492-80*((x-1300)/300)**2),n(12+(x-1300)*range(.05,.45)),'var(--near)')})+
    repeat(46,i=>{const x=range(0,625);return tree(n(x),n(410+x*.22),n(range(24,104)),'var(--near)')}));
  const bank='<path d="M0 462Q120 456 305 594Q513 642 706 687Q1064 702 1230 657Q1438 630 1604 504V706H0Z" fill="var(--ground)"/>';
  sheet(75,bank+repeat(44,i=>{let x=range(0,355);return tree(n(x),n(490+x*.37),n((375-x)*range(.14,.93)),'var(--ground)')})+repeat(35,i=>{let x=range(1290,1600);return tree(n(x),n(672-(x-1290)*.43),n((x-1290)*range(.14,.87)),'var(--ground)')})+
    repeat(76,i=>{let x=random()*1580;const y=n(686-195*Math.pow(Math.abs(x-805)/805,3)+range(-24,34));return '<circle class="'+(i%4?'fixed-star':'firefly')+'" style="animation-delay:-'+i/3+'s" cx="'+n(x)+'" cy="'+y+'" r="'+range(.8,3).toFixed(1)+'" fill="var(--glow)"/>'}));
  let frame=0,x=0,y=0;
  const hero=view.parentElement;
  hero.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'||document.documentElement.classList.contains('still'))return;
    const b=hero.getBoundingClientRect();
    x=(e.clientX/b.width-.5)*2;
    y=((e.clientY-b.top)/b.height-.5)*2;
    if(!frame)frame=requestAnimationFrame(()=>{frame=0;hero.style.setProperty('--mx',x.toFixed(3));hero.style.setProperty('--my',y.toFixed(3));});
  });
  hero.addEventListener('pointerleave',()=>{hero.style.removeProperty('--mx');hero.style.removeProperty('--my')});
})();

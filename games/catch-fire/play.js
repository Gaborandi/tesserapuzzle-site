'use strict';
if(new URLSearchParams(location.search).get('practice')==='1'){
document.getElementById('demo').textContent='Practice sky';
let seed=7;
function pick(n){ seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n; }
const sky=document.querySelector('.sky'),svg=sky.querySelector('svg'),statusLine=document.getElementById('status');
const points=Array.from({length:9},(_,i)=>[50+147*(i%3)+pick(17)-8,47+103*Math.floor(i/3)+pick(11)-5]);
const edges=points.map(()=>[]),root=pick(9),seen=new Set([root]);
while(seen.size<9){
  const frontier=[];
  for(const a of seen)for(let b=0;b<9;b++){
    if(!seen.has(b)&&Math.abs(a%3-b%3)+Math.abs(Math.floor(a/3)-Math.floor(b/3))===1)frontier.push([a,b]);
  }
  const [a,b]=frontier[pick(frontier.length)];
  edges[a].push(b);seen.add(b);
}
// Reverse links create short loops, but no arrow returns to the unique starting star.
for(const a of [...seen].slice(1))for(const b of [...edges[a]])if(b!==root&&!edges[b].includes(a)&&pick(3)===0)edges[b].push(a);
const stars=points.map(([x,y],i)=>{
  for(const to of edges[i]){
    const [u,v]=points[to], line=document.createElementNS(svg.namespaceURI,'path');
    const t=edges[to].includes(i)?.61:.5;
    line.setAttribute('d','M'+x+' '+y+' L'+(x+(u-x)*t)+' '+(y+(v-y)*t)+' L'+u+' '+v);
    line.setAttribute('stroke','#879ab7');line.setAttribute('stroke-width','2.6');line.setAttribute('marker-mid','url(#arrow)');line.setAttribute('fill','none');
    svg.append(line);
  }
  const el=document.createElement('button');el.className='star';el.textContent=i+1;
  el.style.left=x/396*100+'%';el.style.top=y/300*100+'%';
  el.setAttribute('aria-label','Star '+(i+1)+(edges[i].length?', lights '+edges[i].map(n=>n+1).join(' and '):', ends the chain'));
  el.onclick=()=>light(i);sky.append(el);return el;
});
let timer;
function reset(){clearTimeout(timer);stars.forEach(el=>el.classList.remove('lit'));statusLine.textContent='Choose a starting star.';}
function light(i){
  reset();
  const lit=new Set();
  function step(batch){
    batch.forEach(n=>{lit.add(n);stars[n].classList.add('lit');});
    const next=[...new Set(batch.flatMap(n=>edges[n]).filter(n=>!lit.has(n)))];
    statusLine.textContent=lit.size+' of 9 lit.';
    if(next.length)timer=setTimeout(()=>step(next),matchMedia('(prefers-reduced-motion: reduce)').matches?0:285);
    else if(lit.size===9){statusLine.textContent='All nine lit! Star '+(i+1)+' reached the whole sky.';window.GaboRound.finish();}
    else statusLine.textContent+=' Look for a star with no incoming arrows.';
  }
  step([i]);
}
document.getElementById('reset').onclick=reset;
} else {
  const sky=document.querySelector('.sky'), statusLine=document.getElementById('status');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const index=window.GaboRound.day%window.FireSkies.length;
  const {stars,times,reach}=window.FireSkies[index];
  const [intro,help]=document.querySelectorAll('.play-description');
  intro.textContent='Tap one star to light all nine. Each star that catches fire sends out its own wave.';
  help.textContent='Gold stars send a fan of light. Red dwarfs send a ring. The dotted edges show how far each wave travels. Find a star that can start the whole chain.';
  sky.classList.add('wave-sky');
  const svg=sky.querySelector('svg');
  svg.setAttribute('viewBox','0 0 360 456');
  const shape=([x,y,type,a],cls)=>{
    const point=t=>[x+135*Math.cos(t),y+135*Math.sin(t)].join(' ');
    const half=65*Math.PI/180;
    const el=document.createElementNS(svg.namespaceURI,'path');
    const path=type==='d'?'M'+(x-80)+' '+y+'a80 80 0 1 0 160 0a80 80 0 1 0 -160 0':
      'M'+x+' '+y+'L'+point(a-half)+'A135 135 0 0 1 '+point(a+half)+'Z';
    el.setAttribute('d',path);el.setAttribute('class',cls);
    el.style.transformOrigin=x+'px '+y+'px';
    el.style.setProperty('--speed',(type==='d'?80:135)/230+'s');
    return el;
  };
  const pulses=stars.map(star=>shape(star,'pulse'));
  svg.replaceChildren(...stars.map(s=>shape(s,'cone')),...pulses);
  const buttons=stars.map(([x,y,t],i)=>{
    const b=document.createElement('button');
    b.className='star'+(t==='d'?' dwarf':'');
    b.style.left=x/360*100+'%';b.style.top=y/456*100+'%';b.textContent=i+1;
    b.setAttribute('aria-label',(t==='d'?'Red dwarf ':'Sun ')+(i+1)+(reach[i].length?', reaches '+reach[i].map(j=>j+1).join(' and '):', end of chain'));
    b.onclick=()=>light(i);
    sky.append(b);
    return b;
  });
  let queue=[];
  function reset(){
    queue.forEach(clearTimeout);queue=[];
    pulses.forEach(p=>p.classList.remove('firing'));
    buttons.forEach(b=>b.classList.remove('lit'));
    statusLine.textContent='Choose a starting star.';
  }
  function light(i){
    reset();
    let still=reduced.matches;
    try{still=still||localStorage.getItem('gabo.gallery.motion')==='pause'}catch{}
    const row=times[i], total=row.filter(t=>t>=0).length;
    let lit=0;
    statusLine.textContent='Star '+(i+1)+' is lighting up…';
    row.forEach((t,j)=>{
      if(t<0)return;
      function fire(){
        buttons[j].classList.add('lit');
        if(!still)pulses[j].classList.add('firing');
        lit++;
        statusLine.textContent=lit+' of 9 lit.';
        if(lit===total){
          if(lit===9){statusLine.textContent='All nine lit! Star '+(i+1)+' reached the whole sky.';window.GaboRound.finish()}
          else statusLine.textContent+=' Try a star whose wave reaches another group.';
        }
      }
      if(still)fire();else queue.push(setTimeout(fire,t));
    });
  }
  document.getElementById('reset').onclick=reset;
}

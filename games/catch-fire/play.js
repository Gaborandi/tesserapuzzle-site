'use strict';
const practice = new URLSearchParams(location.search).get('practice')==='1';
if(practice)document.getElementById('demo').textContent='Practice sky';
let seed=practice?7:window.GaboRound.day;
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

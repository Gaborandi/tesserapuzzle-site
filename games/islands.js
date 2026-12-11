(() => {
  'use strict';
  const $=(s,p=document)=>p.querySelector(s), all=(s,p=document)=>Array.from(p.querySelectorAll(s));
  const root=document.documentElement, dock=$('#games'), hero=$('.panorama'), arrange=$('#arrange');
  const games=all('article'), ids=games.map(g=>g.id), byId=id=>games.find(g=>g.id===id);
  const read=k=>{try{return localStorage.getItem('gabo.gallery.'+k)}catch{return null}};
  const write=(k,v)=>{try{localStorage.setItem('gabo.gallery.'+k,v)}catch{}};
  const order=()=>all('a',dock).map(a=>a.dataset.game);
  const link=id=>$('[data-game="'+id+'"]',dock);
  const saved=(read('order')||'').split(',');
  if(saved.length===ids.length&&ids.every(id=>saved.includes(id)))saved.forEach(id=>dock.append(link(id)));
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  function animate(still){
    root.classList.toggle('still',still);
    const button=$('#motion');
    button.title=still?'Enable motion':'Pause motion';
    button.setAttribute('aria-label',button.title);
    $('path',button).setAttribute('d',still?'M6 4L19 12 6 20Z':'M8 5v14M16 5v14');
    if(still){hero.style.removeProperty('--mx');hero.style.removeProperty('--my')}
  }
  animate(motion.matches||read('motion')==='pause');
  $('#motion').onclick=()=>{const s=!root.classList.contains('still');write('motion',s?'pause':'play');animate(s)};
  motion.addEventListener('change',()=>animate(motion.matches||read('motion')==='pause'));
  const looks=$('#themes'),theme=$('#theme');
  const showThemes=show=>{looks.hidden=!show;theme.setAttribute('aria-expanded',show)};
  const setTheme=name=>{
    const buttons=all('[data-look]',looks);
    if(!buttons.some(b=>b.dataset.look===name))name='auto';
    root.dataset.theme=name;
    buttons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.look===name));
    theme.title='Theme · '+buttons.find(b=>b.dataset.look===name).textContent;
  };
  setTheme(read('theme'));
  theme.onclick=()=>showThemes(looks.hidden);
  all('[data-look]',looks).forEach(b=>b.onclick=()=>{setTheme(b.dataset.look);write('theme',b.dataset.look);showThemes(false);theme.focus()});
  document.addEventListener('click',e=>{if(!e.target.closest('.prefs'))showThemes(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!looks.hidden){showThemes(false);theme.focus()}if(arranging)arrange.click()}});
  const repeat=(k,fn)=>Array.from({length:k},(_,i)=>fn(i)).join('');
  const svg=contents=>'<svg viewBox="0 0 300 300" aria-hidden="true">'+contents+'</svg>';
  const tip=(g,text)=>$('.try',g).textContent=text;
  const say=(g,text)=>$('.response',g).textContent=text;
  const playLabel=(g,i)=>all('dt button',g)[i].textContent;
  const mixes=fetch('tintsmith/mixes.json').then(r=>r.json()).catch(()=>null);
  let current,arranging=false,from;
  function showMode(g,i){
    const art=$('.stage-art',g), toy=$('.toy',g), modes=all('dt button',g);
    let step=0;
    g.dataset.mode=i;
    modes.forEach((b,j)=>{b.setAttribute('aria-pressed',j===i);b.closest('dt').nextElementSibling.hidden=j!==i});
    $('.explain',g).textContent=modes[i].closest('dt').nextElementSibling.textContent;
    say(g,'');
    const copy=$('.copy>p',g);
    if(!copy.dataset.original)copy.dataset.original=copy.textContent;
    const prompt={
      tessera:['Which colours make green?', 'Which connected tiles add up to ten?', 'Swap two neighbours to complete a set of 1 to 4.'],
      tintsmith:['Turn through a collection of mixed colours.', 'See the colour of the day in the studio.', 'Mix the colour that brings the hills to life.', 'Experiment with paint, one mix at a time.', 'Explore five colours side by side.'],
      lapsewood:['Bring the old grove back to life.', 'Watch a seed become a tree.', 'Which plants are within reach of rain?', 'Discover the stages of a plant’s life.'],
      'catch-fire':['Light up the night, one wave at a time.', 'How far can one spark travel?'],
      'neon-eye':['Follow the faster needle. Can you stop it in the arc?', 'Line up the needle with today’s target.', 'Try the wide arc at a slower pace.']
    };
    copy.textContent=i?prompt[g.id][i-1]:copy.dataset.original;
    $('.kicker',g).textContent=i?playLabel(g,i)+' · App preview':$('.kicker',g).dataset.original;
    art.className='stage-art mode'+i;
    let act;
    if(g.id==='tessera'){
      const grid=$('.grid5',g);
      if(!grid){toy.hidden=true;return}
      $('.alternate',art)?.remove();
      grid.hidden=i!==0;
      const cells=all('span',grid);
      cells.forEach(c=>c.classList.remove('picked'));
      if(i===0){
        tip(g,'Trace a region');
        act=()=>{
          let j=0;
          cells.forEach(c=>{
            const on=+c.dataset.region===0&&step%2===0;
            c.classList.toggle('picked',on);
            if(on)c.style.setProperty('--delay',j++*.1+'s');
          });
          say(g,step%2?'':'Region A · 1, 2, 3, 4, 5');
          tip(g,step%2?'Trace a region':'Hide the region');
        }
      }else{
        const labels=[[],['R','Y','B','B','B','R','Y','Y','R'],[2,3,5,4,6,1,7,8,9],[1,2,3,3,4,1,4,2,2,4,1,2]];
        const colours=[[],[0,3,2,2,2,0,3,3,0],[0,0,1,1,1,2,2,3,3],[0,1,2,2,3,0,3,1,1,3,0,1]];
        art.insertAdjacentHTML('beforeend','<span class="alternate">'+labels[i].map((n,j)=>'<b data-c="'+colours[i][j]+'">'+n+'</b>').join('')+'</span>');
        const board=$('.alternate',art);
        tip(g,['','Mix two colours','Find a sum of 10','Swap 4 and 3'][i]);
        act=()=>{board.classList.toggle('reveal',step%2===0);
          if(i===1){
            board.children[1].textContent=step%2?'Y':'G';
            board.children[4].textContent=step%2?'B':'G';
          }
          tip(g,step%2?['','Mix two colours','Find a sum of 10','Swap 4 and 3'][i]:'Reset preview');
          say(g,step%2?'':['','Yellow + blue → green','2 + 3 + 5 = 10','Four different numbers in the outlined shape'][i])}
      }
    }else if(g.id==='tintsmith'){
      const names=['Mix a sample','Turn the swatch','Show today’s shade','Paint the hills','Try a new mix','Change the palette'];
      const samples=['1,5,0','4,1,1','2,0,4','0,3,3','3,1,2','1,2,3'];
      tip(g,names[i]);
      art.innerHTML='<span class="paper"><span class="wash"></span><span class="caption"></span></span>'+
       '<span class="brush"></span><span class="pigments"><b></b><b></b><b></b></span>';
      const note=$('.caption',g);
      if(i===1||i===5)art.insertAdjacentHTML('afterbegin','<span class="swatches">'+repeat(i===1?3:5,j=>'<b style="--n:'+j+'"></b>')+'</span>');
      const repaint=async(key,announce)=>{
        const colours=await mixes;
        if(!note.isConnected)return;
        if(!colours?.[key]){note.textContent='Colour study';return}
        art.style.setProperty('--paint',colours[key]);
        all('.swatches b',art).forEach((b,j)=>b.style.background=colours[samples[(j+step)%samples.length]]);
        const recipe=key.split(',').join('  ·  ');
        note.textContent=(i===2&&key===window.TodayPaint[0])?window.TodayPaint[1]:recipe;
        if(announce)say(g,i===2&&key===window.TodayPaint[0]?'Today’s target · '+window.TodayPaint[1]:recipe+'   Red · white · blue');
      };
      repaint(samples[i],false);
      act=()=>{const k=(i+step+1)%samples.length;repaint(i===2&&step%2===0?window.TodayPaint[0]:samples[k],true)};
    }else if(g.id==='lapsewood'){
      const plans=[
       ['seed','seed',null,'cloud','seed','cloud',null,null,'seed'],
       ['old_tree','soil','soil','soil','bush','soil','seed','soil','tree'],
       ['bush','sprout','tree','seed','bush','sprout','tree','seed','sprout'],
       [null,'cloud','seed',null,'seed','seed','seed','cloud',null],
       ['cloud','water','rain','seed','sprout','bush','tree','old_tree','fallen_log']];
      const plan=plans[i];
      const tile=x=>'lapsewood/tiles/'+x+'.webp';
      art.innerHTML='<span class="terrace">'+plan.map((x,j)=>'<b style="--delay:'+j*.045+'s">'+(x?'<img alt="" src="'+tile(x)+'">':'')+'</b>').join('')+'</span>';
      tip(g,['Make it rain','Restore the grove','Grow a tree','Water the seeds','Turn the album'][i]);
      act=()=>{const finished=step%2===0;
        all('b',art).forEach((b,j)=>{
          const old=plan[j];if(!old)return;
          const next=i===4?plan[(j+3)%9]:i===1?'tree':i===2?({seed:'sprout',sprout:'bush',bush:'tree'})[old]||old:old==='cloud'?'rain':plan.some((x,k)=>x==='cloud'&&Math.abs(k%3-j%3)+Math.abs(Math.floor(k/3)-Math.floor(j/3))===1)?'sprout':old;
          $('img',b).src=tile(finished?next:old);
        });
        say(g,finished?['Rain wakes neighbouring seeds','A greener grove','The garden grows','Look at the seeds beside the rain','Nine discoveries'][i]:'');
      }
    }else if(g.id==='catch-fire'){
      const points=[[[48,144],[103,78],[142,157],[178,63],[227,116],[253,193],[201,221],[160,246],[76,226]],[[50,91],[150,49],[250,91],[228,161],[150,150],[72,161],[72,220],[150,253],[228,220]],[[48,150],[92,98],[201,198],[253,150],[204,98],[91,198]]][i];
      art.innerHTML=svg('<polyline fill="none" stroke="#ffc880" stroke-width="2" stroke-dasharray="3 7" points="'+points.join(' ')+'"/>'+
        points.map(([x,y],j)=>'<g style="--delay:'+j*.21+'s" transform="translate('+x+' '+y+')"><circle r="16"/><path d="M0 -18Q3 -3 16 0Q3 3 0 18Q-3 3-16 0Q-3 -3 0 -18" fill="#ffedaf"/></g>').join(''));
      tip(g,['Send a wave','Light tonight’s stars','Trace a loop'][i]);
      act=()=>{say(g,points.length+' stars · '+playLabel(g,i))};
    }else{
      const offset=[34,198,270,80][i],width=[55,32,46,85][i];
      art.innerHTML=svg('<circle cx="150" cy="150" r="119" fill="#091329" stroke="#5373a8" stroke-width="2"/>'+repeat(60,j=>'<path d="M150 41v'+(j%5?4:9)+'" stroke="#7bbde5" stroke-width="2" transform="rotate('+j*6+' 150 150)"/>')+
        '<circle class="arc" cx="150" cy="150" r="111" pathLength="360" stroke-dasharray="'+width+' 360" transform="rotate('+(offset-90)+' 150 150)"/><path class="hand" d="M150 150V54" stroke="white" stroke-linecap="round" stroke-width="5"/><circle cx="150" cy="150" r="10" fill="#e7f5ff"/>');
      tip(g,'Stop the needle');
      act=()=>{
        const hand=$('.hand',art);
        if(root.classList.contains('still')){hand.style.transform='rotate('+(offset+width/2)+'deg)';say(g,'Aim inside the green arc');return}
        const paused=step%2===0;
        hand.style.animationPlayState=paused?'paused':'running';
        const t=new DOMMatrix(getComputedStyle(hand).transform);
        const a=(Math.atan2(t.b,t.a)*180/Math.PI+360)%360;
        say(g,paused?(a>=offset&&a<=offset+width?'Hit!':'Outside the arc'):'');
        tip(g,paused?'Spin again':'Stop the needle');
      }
    }
    toy.onclick=()=>{
      act();step++;
      art.classList.remove('active');void art.offsetWidth;art.classList.add('active');
    };
  }
  for(const g of games){
    const list=$('dl',g),group=$('.guide',g);
    const line=document.createElement('p');line.className='explain';line.setAttribute('aria-live','polite');list.after(line);
    all('dt',g).forEach((dt,i)=>{
      const b=document.createElement('button');
      b.append(...dt.childNodes);dt.append(b);b.onclick=()=>showMode(g,i);
    });
    const extra=$('.extra',group);
    extra.dataset.id=g.id;$('#details').append(extra);
    $('.kicker',g).dataset.original=$('.kicker',g).textContent;
    showMode(g,0);
  }
  function select(id,updateURL=false){
    if(!ids.includes(id))id=order()[0];
    current=id;
    $('.quick').setAttribute('aria-label','All games. Showing '+$('h2',byId(id)).textContent);
    root.dataset.game=id;
    games.forEach(g=>{
      g.hidden=g.id!==id;
      link(g.id).setAttribute('aria-current',g.hidden?'false':'true');
      $('.extra[data-id="'+g.id+'"]').hidden=g.hidden;
    });
    if(updateURL)history.replaceState(null,'','#'+id);
    if(updateURL&&hero.getBoundingClientRect().top< -55)hero.scrollIntoView({behavior:root.classList.contains('still')?'instant':'smooth'});
  }
  const jump=dir=>select(order()[(order().indexOf(current)+5+dir)%5],true);
  all('.stepper button').forEach((b,i)=>b.onclick=()=>jump(i?1:-1));
  function swap(a,b){
    if(a!==b&&ids.includes(a)&&ids.includes(b)){
      const changed=order().map(id=>id===a?b:id===b?a:id);
      changed.forEach(id=>dock.append(link(id)));write('order',changed.join(','));
    }
    from=null;
    all('a',dock).forEach(a=>a.classList.remove('lifted'));
  }
  arrange.onclick=()=>{
    arranging=!arranging;swap();dock.classList.toggle('editing',arranging);
    arrange.setAttribute('aria-pressed',arranging);arrange.lastChild.textContent=arranging?'Done':'Arrange';
    $('#hint').hidden=!arranging;
  };
  dock.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    e.preventDefault();
    const index=order().indexOf(e.target.closest('a').dataset.game);
    const id=order()[e.key==='Home'?0:e.key==='End'?4:(index+(e.key==='ArrowRight'?1:4))%5];
    link(id).focus({preventScroll:true});
    if(!arranging)select(id,true);
  });
  all('a',dock).forEach(a=>{
    const id=a.dataset.game;
    a.onclick=e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey)return;
      e.preventDefault();
      if(!arranging)select(id,true);
      else if(from)swap(from,id);
      else {from=id;a.classList.add('lifted')}
    };
    a.ondragstart=e=>{if(!arranging){e.preventDefault();return}from=id;e.dataTransfer.setData('text/plain',id);a.classList.add('lifted')};
    a.ondragover=e=>{if(arranging&&from)e.preventDefault()};
    a.ondrop=e=>{e.preventDefault();if(arranging&&from)swap(from,id)};
    a.ondragend=()=>swap();
  });
  let finger;
  hero.addEventListener('touchstart',e=>{finger=e.touches.length===1&&!e.target.closest('a,.prefs,.guide,.stepper')?e.touches[0]:null},{passive:true});
  hero.addEventListener('touchend',e=>{
    if(!finger||!e.changedTouches.length)return;
    const dx=e.changedTouches[0].clientX-finger.clientX,dy=e.changedTouches[0].clientY-finger.clientY;
    if(Math.abs(dx)>55&&Math.abs(dx)>1.5*Math.abs(dy))jump(dx<0?1:-1);
    finger=null;
  },{passive:true});
  select(location.hash.slice(1));
  root.classList.add('ready');
  addEventListener('hashchange',()=>{if(!ids.includes(location.hash.slice(1)))return;select(location.hash.slice(1));if(ids.includes(current)&&location.hash==='#'+current)scrollTo(0,0)});
  if(ids.includes(location.hash.slice(1)))requestAnimationFrame(()=>scrollTo(0,0));
})();

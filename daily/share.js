(function(root){
  'use strict';
  var dailyPage='https://gaborandi.github.io/tesserapuzzle-site/daily/';
  var solvedGrid='🟩🟩🟩🟩🟩';
  function utcKey(date){
    return date.toISOString().slice(0,10);
  }
  function recentDay(day,now){
    return day===utcKey(now)||day===utcKey(new Date(now.getTime()-86400000));
  }
  function challengeTime(seconds){
    return Number.isInteger(seconds)&&seconds>=10&&seconds<=86400;
  }
  function parseChallenge(search,now){
    var params=new URLSearchParams(search);
    var days=params.getAll('challenge'),times=params.getAll('t');
    if(days.length!==1||times.length!==1||!/^\d{1,5}$/.test(times[0]))return null;
    var seconds=Number(times[0]);
    return recentDay(days[0],now)&&challengeTime(seconds)?{day:days[0],seconds:seconds}:null;
  }
  function timeLabel(seconds){
    var minutes=Math.floor(seconds/60),remainder=String(seconds%60).padStart(2,'0');
    if(minutes<60)return minutes+':'+remainder;
    return Math.floor(minutes/60)+':'+String(minutes%60).padStart(2,'0')+':'+remainder;
  }
  function formatChallenge(day,seconds,now){
    if(!recentDay(day,now)||!challengeTime(seconds))return null;
    return 'Tessera Daily · '+day+' · 5×5\n'+solvedGrid+' solved in '+timeLabel(seconds)+'\n'
      +dailyPage+'?challenge='+day+'&t='+seconds;
  }
  function compareTimes(result,target){
    var gap=timeLabel(Math.abs(result-target));
    var summary=result===target?'You matched it.':result<target?'You beat it by '+gap+'.':'Your time was '+gap+' longer.';
    return 'You solved it in '+timeLabel(result)+'. Target '+timeLabel(target)+'. '+summary;
  }
  function formatResult(day,seconds){
    var months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    var elapsed=Math.max(0,Math.floor(seconds||0));
    return 'Tessera Daily · '+months[Number(day.slice(5,7))-1]+' '+Number(day.slice(8,10))+' · 5×5\n'
      +solvedGrid+' solved in '+Math.floor(elapsed/60)+':'+String(elapsed%60).padStart(2,'0')+' · no hints\n'+dailyPage+'?s=share';
  }
  function storeLinks(search,apple,play){
    var params=new URLSearchParams(search),values=params.getAll('s');
    if(values.length!==1||!/^[a-z_]{1,20}$/.test(values[0]))return {apple:apple,play:play};
    var a=new URL(apple),p=new URL(play),ref=new URLSearchParams(p.searchParams.get('referrer')||'');
    a.searchParams.set('pt','120202877');a.searchParams.set('ct','daily_'+values[0]);
    ref.set('utm_campaign','daily_'+values[0]);p.searchParams.set('referrer',ref.toString());
    return {apple:a.href,play:p.href};
  }
  async function copy(text,nav,doc){
    if(nav.clipboard&&typeof nav.clipboard.writeText==='function'){
      try{await nav.clipboard.writeText(text);return true;}catch(e){}
    }
    var ta=doc.createElement('textarea'),previous=doc.activeElement,copied=false;
    ta.value=text;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.left='-9999px';
    doc.body.appendChild(ta);
    try{ta.focus();ta.select();copied=typeof doc.execCommand==='function'&&doc.execCommand('copy');}
    catch(e){}finally{ta.remove();if(previous&&typeof previous.focus==='function')previous.focus();}
    return !!copied;
  }
  var api={utcKey:utcKey,parseChallenge:parseChallenge,formatChallenge:formatChallenge,
    timeLabel:timeLabel,compareTimes:compareTimes,formatResult:formatResult,storeLinks:storeLinks,copy:copy};
  if(typeof module==='object'&&module.exports)module.exports=api;else root.TesseraDailyShare=api;
})(typeof window==='object'?window:this);

for (const card of document.querySelectorAll('.deck article')) {
  const name=card.querySelector('h2').textContent;
  const button=document.createElement('button');
  button.type='button';
  button.setAttribute('aria-label','Share '+name);
  button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 15V2m-5 5 5-5 5 5M6 10H4v11h16V10h-2"/></svg>Share';
  const result=document.createElement('div');
  result.className='manual';
  result.role='status';
  card.querySelector('.stores').append(button);
  card.querySelector('.copy').append(result);
  button.onclick=async()=>{
    const url=new URL('./?src=share',location.href);
    url.hash=card.id;
    result.textContent='';
    try {
      if(navigator.share)await navigator.share({title:name,text:'Try '+name+' in your browser.',url:url.href});
      else {await navigator.clipboard.writeText(url.href);result.textContent=name+' link copied.';}
    } catch(error){
      if(error.name!=='AbortError')result.textContent=url.href;
    }
  };
}

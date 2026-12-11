(() => {
  const G=window.TesseraDailyGenerator;
  if(!G||!window.GaboRound) return;
  const day=new Date(window.GaboRound.day*86400000).toISOString().slice(0,10);
  const puzzle=G.generatePuzzleFromConfig({gridSize:5,regionSize:5,numRegions:5,seed:G.hashSeed('web-daily-'+day),checkUniqueness:true});
  const solution=puzzle.solution.flat(), board=document.createElement('span');
  board.className='grid5';
  board.setAttribute('aria-hidden','true');
  puzzle.grid.flat().forEach((number,i)=>{
    const tile=document.createElement('span'), region=solution[i];
    tile.dataset.region=region;
    if(solution.indexOf(region)===i){
      tile.style.background=['#a53f42','#136659','#276590','#855707','#74529b'][region];
      tile.classList.add('fixed');
    }
    const digit=document.createElement('b');
    digit.textContent=number;
    tile.prepend(digit);
    board.append(tile);
  });
  document.getElementById('dailyBoard').replaceChildren(board);
})();

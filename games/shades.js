(() => {
  'use strict';
  const shades = [['1,5,0','Cherry Blossom'],['0,3,3','Harbour blue'],['3,3,0','Watermelon'],['1,2,3','Storm cloud'],['0,5,1','Morning mist'],['4,1,1','Clay'],['2,2,2','Lavender smoke'],['1,3,2','Rain shadow'],['2,4,0','Wild rose'],['0,1,5','Deep sea'],['3,2,1','Rosewood'],['1,4,1','Silver lilac'],['2,0,4','Midnight'],['5,1,0','Poppy']];
  window.TodayPaint = shades[window.GaboRound.day%shades.length];
  const sample = document.getElementById('sample');
  if(!sample)return;
  const [key,name]=window.TodayPaint;
  fetch('tintsmith/mixes.json').then(r=>r.json()).then(table=>{
    if(!table[key])return;
    sample.style.backgroundColor=table[key];
    document.getElementById('shade').textContent=name;
  }).catch(()=>{});
})();

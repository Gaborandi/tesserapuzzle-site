const garden = document.getElementById('garden');
const statusLine = document.getElementById('status');
const undo = document.getElementById('undo');
const map = ['seed', 'seed', null, 'cloud', 'seed', 'cloud', null, null, 'seed'];
if(new URLSearchParams(location.search).get('daily')==='1'){
  const original=map.slice();
  const turn=window.GaboRound.day%8;
  original.forEach((v,i)=>{
    let x=i%3,y=Math.floor(i/3);
    if(turn>=4)x=2-x;
    for(let j=0;j<turn%4;j++)[x,y]=[2-y,x];
    map[y*3+x]=v;
  });
  document.getElementById('demo').textContent='Today’s garden';
}
const targets = map.flatMap((v,i)=>v==='seed'?[i]:[]);
const plants = ['seed','sprout','bush','tree','old_tree','fallen_log','soil'];
const water = ['water','ice','mist','cloud','rain'];
const names = { seed:'Seed', sprout:'Sprout', bush:'Bush', tree:'Tree', old_tree:'Old tree',
  fallen_log:'Fallen log', soil:'Soil', water:'Water', ice:'Ice', mist:'Mist', cloud:'Cloud', rain:'Rain' };
const instructions = 'Grow all four seeds into sprouts, bushes or trees.';
let current = map.slice();
let history = [];
let changed = [];
const tileNodes = map.map((state, index) => {
  const el = document.createElement(state ? 'button' : 'div');
  if (state) {
    el.className = 'tile';
    el.type = 'button';
    const img = document.createElement('img');
    img.alt = '';
    const label = document.createElement('span');
    el.append(img, label);
    el.addEventListener('click', () => tap(index));
  } else {
    el.className = 'tile-space';
    el.setAttribute('aria-hidden','true');
  }
  garden.append(el);
  return el;
});

function totalGrown() {
  return targets.filter(i => ['sprout','bush','tree'].includes(current[i])).length;
}

function render(message) {
  const moves = 3 - history.length;
  const growing = totalGrown();
  document.getElementById('moves').textContent = moves + (moves === 1 ? ' tap left' : ' taps left');
  document.getElementById('grown').textContent = growing + ' of 4 plants growing';
  if(growing===4)window.GaboRound?.finish();
  const done = growing === 4 || moves === 0;
  current.forEach((state, index) => {
    if (!state) return;
    const el = tileNodes[index];
    el.firstElementChild.src = 'tiles/' + state + '.webp';
    el.lastElementChild.textContent = names[state];
    el.dataset.kind = water.includes(state) ? 'water' : 'plant';
    el.dataset.changed = String(changed.includes(index));
    el.setAttribute('aria-label', names[state] + ', row ' + (Math.floor(index / 3) + 1) + ', column ' + (index % 3 + 1));
    el.disabled = done || state === 'soil';
  });
  undo.disabled = history.length === 0;
  statusLine.textContent = growing === 4 ? 'Garden restored. All four seeds are growing.' :
    moves === 0 ? 'Out of taps. Undo a move or try the puzzle again.' : message;
}

function neighbors(index) {
  const row = Math.floor(index / 3);
  const col = index % 3;
  return [row > 0 ? index - 3 : -1, col > 0 ? index - 1 : -1, col < 2 ? index + 1 : -1, row < 2 ? index + 3 : -1];
}

function tap(index) {
  if (history.length === 3 || totalGrown() === 4 || current[index] === 'soil') return;
  history.push(current.slice());
  changed = [index];
  const before = current[index];
  const plantIndex = plants.indexOf(before);
  current[index] = plantIndex >= 0 ? plants[plantIndex + 1] : water[(water.indexOf(before) + 1) % water.length];
  // An existing cloud, rain or water can also act on the tile just tapped.
  // The mobile engine permits each plant to receive only one cascade per tap.
  const grows = (weather, plant) =>
    (weather === 'rain' && ['seed','sprout','bush'].includes(plant)) ||
    (weather === 'water' && ['seed','sprout'].includes(plant)) ||
    (weather === 'cloud' && plant === 'bush');
  const nearby = neighbors(index).filter(n=>n>=0);
  if (plantIndex >= 0 && nearby.some(n=>grows(current[n],current[index]))) {
    current[index] = plants[plantIndex + 2];
  }
  const after = current[index];
  for (const neighbor of nearby) {
    const plant = current[neighbor];
    if (grows(after,plant) || (after === 'rain' && plant === 'soil')) {
      current[neighbor] = plant === 'soil' ? 'seed' : plants[plants.indexOf(plant)+1];
      changed.push(neighbor);
    }
  }
  const cascade = changed.length - 1;
  render(names[before] + ' became ' + names[after].toLowerCase() + '. ' +
    (cascade ? cascade + (cascade === 1 ? ' neighboring plant grew.' : ' neighboring plants grew.') : ''));
  if (totalGrown() === 4 || history.length === 3) undo.focus();
}

undo.addEventListener('click', () => {
  if (!history.length) return;
  current = history.pop();
  changed = [];
  render('Last tap and its chain undone.');
  if (!history.length) tileNodes.find(n=>n.tagName==="BUTTON").focus();
});
document.getElementById('reset').addEventListener('click', () => {
  history = [];
  current = map.slice();
  changed = [];
  render(instructions);
});
render(instructions);

const campaigns = new Map([
  ['pixelpicked', 'pixelpicked_after_the_rain'],
  ['lapsewood-site', 'lapsewood_website'],
]);
const sources = new URLSearchParams(window.location.search).getAll('from');
const campaign = sources.length === 1 && campaigns.get(sources[0]);
if (campaign) {
  const storeLink = document.getElementById('app-store-link');
  storeLink.href = 'https://apps.apple.com/app/apple-store/id6820984386?pt=120202877&ct=' + campaign + '&mt=8';
}

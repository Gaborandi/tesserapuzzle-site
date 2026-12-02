'use strict';

const appleLink = document.getElementById('apple');
const androidLink = document.getElementById('android');
const source = new URLSearchParams(location.search).get('s');
const fromProfile = source === 'yt_profile';
const campaign = fromProfile ? 'yt_three_colours' : 'web_three_colours';
const apple = new URL(appleLink.href);
apple.search = new URLSearchParams({ pt: '120202877', ct: campaign, mt: '8' });
appleLink.href = apple.href;
const android = new URL(androidLink.href);
const referrer = new URLSearchParams({
  utm_source: fromProfile ? 'youtube' : 'website',
  utm_medium: fromProfile ? 'profile' : 'referral',
  utm_campaign: campaign
});
for (const [key, value] of referrer) android.searchParams.set(key, value);
android.searchParams.set('referrer', referrer.toString());
androidLink.href = android.href;

const choices = document.getElementById('choices');
const feedback = document.getElementById('feedback');
const replay = document.getElementById('replay');
const board = document.getElementById('board');
const rows = document.getElementById('rows').children;
const openAlt = board.alt;
const openRowOne = rows[0].textContent;
const openRowThree = rows[2].textContent;
const clues = {
  pink: 'Try again. The top-left 3 only touches pink. Pink needs that 3, so it cannot also take the outlined one.',
  yellow: 'Try again. Once pink takes the top-left 3, the 3 just left of the outline can only go yellow. Yellow cannot take both.'
};

choices.hidden = false;
choices.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-colour]');
  if (!button) return;
  const colour = button.dataset.colour;
  if (colour !== 'green') {
    feedback.textContent = clues[colour];
    return;
  }
  board.src = 'solved.png';
  board.alt = 'Solved five-by-five board. The outlined 3 in row 3, column 2 is green.';
  rows[0].textContent = '3 pink, 1 pink, 4 pink, 3 blue, 5 blue.';
  rows[2].textContent = '3 yellow, 3 green (your target), 5 green, 1 green, 1 blue.';
  feedback.textContent = 'Green fits! The top-left 3 goes pink. The 3 left of the outline goes yellow, leaving the outlined 3 for green.';
  choices.hidden = true;
  replay.hidden = false;
  replay.focus({ preventScroll: true });
});

replay.addEventListener('click', () => {
  board.src = 'opening.png';
  board.alt = openAlt;
  rows[0].textContent = openRowOne;
  rows[2].textContent = openRowThree;
  feedback.textContent = '';
  replay.hidden = true;
  choices.hidden = false;
  choices.querySelector('button').focus({ preventScroll: true });
});

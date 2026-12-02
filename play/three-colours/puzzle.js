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
const rows = Array.from(document.querySelectorAll('#rows li'));
const textNodes = document.querySelectorAll('[data-copy]');
const labelNodes = document.querySelectorAll('[data-label]');
const description = document.querySelector('meta[name="description"]');
const picker = document.getElementById('language-select');
const preferenceKey = 'tessera_three_colours_language';
const english = {
  description: description.content,
  openingAlt: board.alt,
  solvedAlt: 'Solved five-by-five board. The outlined 3 in row 3, column 2 is green.',
  rows: rows.map(row => row.textContent),
  solvedRow1: '3 pink, 1 pink, 4 pink, 3 blue, 5 blue.',
  solvedRow3: '3 yellow, 3 green (your target), 5 green, 1 green, 1 blue.',
  pinkHint: 'Try again. The top-left 3 only touches pink. Pink needs that 3, so it cannot also take the outlined one.',
  yellowHint: 'Try again. Once pink takes the top-left 3, the 3 just left of the outline can only go yellow. Yellow cannot take both.',
  correct: 'Green fits! The top-left 3 goes pink. The 3 left of the outline goes yellow, leaving the outlined 3 for green.'
};
for (const node of textNodes) english[node.dataset.copy] = node.textContent;
for (const node of labelNodes) english[node.dataset.label] = node.getAttribute('aria-label');

const translations = { en: english, ...(typeof puzzleTranslations === 'undefined' ? {} : puzzleTranslations) };
function supportedLanguage(value) {
  const base = String(value || '').toLowerCase().split('-')[0];
  const language = base === 'pt' ? 'pt-BR' : base;
  return Object.prototype.hasOwnProperty.call(translations, language) ? language : undefined;
}

let savedLanguage;
try { savedLanguage = localStorage.getItem(preferenceKey); } catch { /* Storage is optional. */ }
const requested = new URLSearchParams(location.search).get('lang');
let language = [requested, savedLanguage, ...(navigator.languages || []), navigator.language]
  .map(supportedLanguage).find(Boolean) || 'en';
let lastChoice = '';

function renderBoard() {
  const copy = translations[language];
  const solved = lastChoice === 'green';
  const image = solved ? 'solved.png' : 'opening.png';
  if (board.getAttribute('src') !== image) board.src = image;
  board.alt = solved ? copy.solvedAlt : copy.openingAlt;
  const boardRows = [...copy.rows];
  if (solved) {
    boardRows[0] = copy.solvedRow1;
    boardRows[2] = copy.solvedRow3;
  }
  rows.forEach((row, i) => { row.textContent = boardRows[i]; });
  feedback.textContent = solved ? copy.correct : (lastChoice ? copy[lastChoice + 'Hint'] : '');
  choices.hidden = solved;
  replay.hidden = !solved;
}

function renderLanguage() {
  const copy = translations[language];
  document.documentElement.lang = language;
  document.title = copy.question + ' · Tessera';
  description.content = copy.description;
  for (const node of textNodes) node.textContent = copy[node.dataset.copy];
  for (const node of labelNodes) node.setAttribute('aria-label', copy[node.dataset.label]);
  picker.value = language;
  renderBoard();
}

picker.addEventListener('change', () => {
  language = supportedLanguage(picker.value) || 'en';
  renderLanguage();
  try { localStorage.setItem(preferenceKey, language); } catch { /* Storage is optional. */ }
  const url = new URL(location.href);
  url.searchParams.set('lang', language);
  history.replaceState(history.state, '', url);
});

choices.addEventListener('click', event => {
  const button = event.target.closest('button[data-colour]');
  if (!button) return;
  lastChoice = button.dataset.colour;
  renderBoard();
  if (lastChoice === 'green') replay.focus({ preventScroll: true });
});

replay.addEventListener('click', () => {
  lastChoice = '';
  renderBoard();
  choices.querySelector('button').focus({ preventScroll: true });
});

renderLanguage();
picker.closest('label').hidden = Object.keys(translations).length < 2;

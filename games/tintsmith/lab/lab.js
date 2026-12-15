(() => {
  'use strict';

  const E = window.TintsmithEngine;
  const APP_STORE_URL = 'https://apps.apple.com/app/id6820236077';
  const EPOCH_DAY = Math.floor(Date.UTC(2026, 11, 1) / 86400000); // Dec 1, 2026
  const TODAY_UTC_DAY = Math.floor(Date.now() / 86400000);
  const DAILY_NUMBER = Math.max(1, TODAY_UTC_DAY - EPOCH_DAY + 1);
  const TODAY_ISO = new Date(TODAY_UTC_DAY * 86400000).toISOString().slice(0, 10);

  // Curated Daily Masterpiece & Historical Pigment Challenges (all verified through real KM math)
  const DAILY_CHALLENGES = [
    {
      title: 'The First Green',
      story: 'Lascaux Cave · There is no green pigment in this cave. And yet — Charcoal scatters cool blue light; mix it 2:1 with Yellow Ochre.',
      tray: ['yellowOchre', 'charcoalBlack', 'chalkWhite', 'redOchre'],
      recipe: { yellowOchre: 2, charcoalBlack: 1 },
      maxUnits: 6,
    },
    {
      title: 'Hokusai Wave Foam',
      story: 'The Great Wave · Prussian Blue carries fierce tinting strength—even one drop transforms Lead White.',
      tray: ['prussianBlue', 'leadWhite', 'yellowOchre'],
      recipe: { prussianBlue: 1, leadWhite: 5 },
      maxUnits: 6,
    },
    {
      title: 'Cherry Blossom Pink',
      story: 'Edo Woodblock · Luminous Renaissance Lead White warmed by a single drop of cinnabar Vermilion.',
      tray: ['vermilion', 'leadWhite', 'prussianBlue'],
      recipe: { vermilion: 1, leadWhite: 5 },
      maxUnits: 6,
    },
    {
      title: 'Starry Night Cobalt',
      story: 'Saint-Rémy Sky · Deep lapis Ultramarine tempered with Prussian Blue and a touch of Lead White.',
      tray: ['ultramarine', 'prussianBlue', 'leadWhite', 'cadmiumYellow'],
      recipe: { ultramarine: 3, prussianBlue: 1, leadWhite: 2 },
      maxUnits: 6,
    },
    {
      title: 'Vermeer Pearl Shadow',
      story: 'Delft Studio · Quiet luminous grey-blue formed from Lead White, Ultramarine, and Raw Umber.',
      tray: ['leadWhite', 'ultramarine', 'rawUmber', 'yellowOchre'],
      recipe: { leadWhite: 4, ultramarine: 1, rawUmber: 1 },
      maxUnits: 6,
    },
    {
      title: 'Monet Sunrise Coral',
      story: 'Le Havre Harbour · Warm Cadmium Red softened with Cadmium Yellow and Lead White.',
      tray: ['cadmiumRed', 'cadmiumYellow', 'leadWhite', 'cobaltViolet'],
      recipe: { cadmiumRed: 2, cadmiumYellow: 2, leadWhite: 2 },
      maxUnits: 6,
    },
    {
      title: 'Egyptian Faience',
      story: 'The Tomb · Ancient synthetic Egyptian Blue lifted with Chalk White and a hint of Malachite.',
      tray: ['egyptianBlue', 'malachite', 'chalkWhite', 'orpiment'],
      recipe: { egyptianBlue: 3, malachite: 1, chalkWhite: 2 },
      maxUnits: 6,
    },
    {
      title: 'Sunflowers Gold',
      story: 'Arles Studio · Rich warm ochre glow balancing Cadmium Yellow with Burnt Sienna.',
      tray: ['cadmiumYellow', 'burntSienna', 'leadWhite', 'rawUmber'],
      recipe: { cadmiumYellow: 4, burntSienna: 1, leadWhite: 1 },
      maxUnits: 6,
    },
    {
      title: 'Pompeii Terracotta',
      story: 'Roman Fresco · Earthy Red Ochre lifted with Yellow Ochre and Chalk White.',
      tray: ['redOchre', 'yellowOchre', 'chalkWhite', 'charcoalBlack'],
      recipe: { redOchre: 3, yellowOchre: 2, chalkWhite: 1 },
      maxUnits: 6,
    },
    {
      title: 'Botanical Viridian',
      story: 'Giverny Pond · Cool jewel Viridian warmed into living foliage with Indian Yellow.',
      tray: ['viridian', 'indianYellow', 'leadWhite', 'prussianBlue'],
      recipe: { viridian: 2, indianYellow: 3, leadWhite: 1 },
      maxUnits: 6,
    },
    {
      title: 'Twilight Lavender',
      story: 'Impressionist Shade · Mineral Cobalt Violet softened with Lead White and Ultramarine.',
      tray: ['cobaltViolet', 'leadWhite', 'ultramarine', 'cadmiumRed'],
      recipe: { cobaltViolet: 2, leadWhite: 3, ultramarine: 1 },
      maxUnits: 6,
    },
    {
      title: 'Nile Oasis Teal',
      story: 'Tomb Fresco · Prussian Blue cooled and brightened by Malachite and Lead White.',
      tray: ['prussianBlue', 'malachite', 'leadWhite', 'orpiment'],
      recipe: { prussianBlue: 1, malachite: 3, leadWhite: 2 },
      maxUnits: 6,
    },
    {
      title: 'Dutch Chestnut',
      story: 'Northern Light · Roasted Burnt Sienna deepened with Van Dyke Brown and Yellow Ochre.',
      tray: ['burntSienna', 'vanDykeBrown', 'yellowOchre', 'leadWhite'],
      recipe: { burntSienna: 3, vanDykeBrown: 1, yellowOchre: 2 },
      maxUnits: 6,
    },
    {
      title: 'Storm Cloud Slate',
      story: 'Harbour Mist · Vermilion, Lead White, and Prussian Blue cancelling into atmospheric slate.',
      tray: ['vermilion', 'leadWhite', 'prussianBlue'],
      recipe: { vermilion: 1, leadWhite: 2, prussianBlue: 3 },
      maxUnits: 6,
    },
    {
      title: 'King’s Saffron',
      story: 'Illuminated Manuscript · Luminous Orpiment warmed with a single drop of Vermilion.',
      tray: ['orpiment', 'vermilion', 'chalkWhite', 'charcoalBlack'],
      recipe: { orpiment: 4, vermilion: 1, chalkWhite: 1 },
      maxUnits: 6,
    },
    {
      title: 'Sage Limestone',
      story: 'Fresco Plaster · Pale weathered sage from Chalk White, Yellow Ochre, and Charcoal.',
      tray: ['chalkWhite', 'yellowOchre', 'charcoalBlack', 'redOchre'],
      recipe: { chalkWhite: 3, yellowOchre: 2, charcoalBlack: 1 },
      maxUnits: 6,
    },
  ];

  // ---------- Tab Navigation ----------
  const tabs = [...document.querySelectorAll('.tab')];
  const panels = [...document.querySelectorAll('.panel')];
  function selectTab(name) {
    tabs.forEach((btn) => btn.setAttribute('aria-selected', String(btn.dataset.tab === name)));
    panels.forEach((p) => p.classList.toggle('active', p.id === `panel-${name}`));
    if (name === 'rgb') drawSpectrum();
    if (name === 'studio') renderStudio();
  }
  tabs.forEach((btn) => btn.addEventListener('click', () => selectTab(btn.dataset.tab)));

  // ---------- TAB 1: DAILY PIGMENT CHALLENGE ----------
  let challengeIndex = (DAILY_NUMBER - 1) % DAILY_CHALLENGES.length;
  let isPracticeMode = false;
  let dailyUnits = {};
  let dailyAttempts = [];
  let dailySolved = false;
  let showNotation = false;
  let dryBowl = false;

  const elDailyTitle = document.getElementById('dailyTitle');
  const elDailyMeta = document.getElementById('dailyMeta');
  const elDailyStory = document.getElementById('dailyStory');
  const elTargetSwatch = document.getElementById('dailyTargetSwatch');
  const elTargetHex = document.getElementById('dailyTargetHex');
  const elTargetNotation = document.getElementById('dailyTargetNotation');
  const elMixSwatch = document.getElementById('dailyMixSwatch');
  const elMixHex = document.getElementById('dailyMixHex');
  const elMixNotation = document.getElementById('dailyMixNotation');
  const elDailyDrops = document.getElementById('dailyDrops');
  const elDailyCount = document.getElementById('dailyCount');
  const elDailyPigments = document.getElementById('dailyPigments');
  const elDailyMixBtn = document.getElementById('dailyMixBtn');
  const elDailyClearBtn = document.getElementById('dailyClearBtn');
  const elDailyNextBtn = document.getElementById('dailyNextBtn');
  const elDailyShareBtn = document.getElementById('dailyShareBtn');
  const elDailyFeedback = document.getElementById('dailyFeedback');
  const elDailyHistory = document.getElementById('dailyHistory');

  function currentChallenge() {
    const ch = DAILY_CHALLENGES[challengeIndex];
    const targetColor = E.mix(ch.recipe);
    return { ...ch, targetColor };
  }

  function totalDailyUnits() {
    return Object.values(dailyUnits).reduce((a, b) => a + b, 0);
  }

  function initDailyChallenge() {
    const ch = currentChallenge();
    dailyUnits = Object.fromEntries(ch.tray.map((id) => [id, 0]));
    dailyAttempts = [];
    dailySolved = false;

    elDailyTitle.textContent = ch.title;
    elDailyMeta.textContent = isPracticeMode
      ? `Practice · Shade ${challengeIndex + 1} of ${DAILY_CHALLENGES.length}`
      : `Daily #${DAILY_NUMBER} · ${TODAY_ISO} UTC`;
    elDailyStory.textContent = ch.story;
    elTargetSwatch.style.backgroundColor = ch.targetColor.hex;
    elTargetHex.textContent = ch.targetColor.hex;
    elDailyShareBtn.hidden = true;
    elDailyFeedback.className = 'feedback';
    elDailyFeedback.innerHTML = 'Add up to <strong>6 drops</strong> of pigment, then press <strong>Mix Bowl</strong>. Match within <strong>ΔE ≤ 2.0</strong> to solve.';
    elDailyHistory.innerHTML = '';

    renderDaily();
  }

  function renderDaily() {
    const ch = currentChallenge();
    const used = totalDailyUnits();

    // Notation toggle
    elTargetNotation.textContent = showNotation ? E.notation(ch.targetColor.lab).label : '';

    // Drops bar
    elDailyDrops.innerHTML = '';
    const flatDrops = [];
    for (const id of ch.tray) {
      for (let i = 0; i < (dailyUnits[id] || 0); i++) flatDrops.push(id);
    }
    for (let i = 0; i < ch.maxUnits; i++) {
      const dot = document.createElement('span');
      dot.className = 'drop' + (i < flatDrops.length ? ' filled' : '');
      if (i < flatDrops.length) {
        dot.style.backgroundColor = E.PIGMENT_MAP[flatDrops[i]].masstone.hex;
        dot.title = E.PIGMENT_MAP[flatDrops[i]].name;
      }
      elDailyDrops.appendChild(dot);
    }
    elDailyCount.textContent = `${used} / ${ch.maxUnits} drops`;

    // Wet vs dry bowl preview
    const liveColor = used > 0 ? E.mix(dailyUnits) : null;
    if (!dryBowl && liveColor) {
      elMixSwatch.style.backgroundColor = liveColor.hex;
      elMixHex.textContent = liveColor.hex;
      elMixNotation.textContent = showNotation ? E.notation(liveColor.lab).label : '';
    } else if (dailyAttempts.length > 0 && dryBowl) {
      const last = dailyAttempts[dailyAttempts.length - 1];
      elMixSwatch.style.backgroundColor = last.color.hex;
      elMixHex.textContent = last.color.hex;
      elMixNotation.textContent = showNotation ? E.notation(last.color.lab).label : '';
    } else {
      elMixSwatch.style.backgroundColor = '#efe8da';
      elMixHex.textContent = dryBowl ? 'Dry bowl (mix to reveal)' : 'Empty bowl';
      elMixNotation.textContent = '';
    }

    // Pigment rows
    elDailyPigments.innerHTML = '';
    for (const id of ch.tray) {
      const p = E.PIGMENT_MAP[id];
      const count = dailyUnits[id] || 0;
      const row = document.createElement('div');
      row.className = 'pigment-row';
      row.innerHTML = `
        <span class="pigment-dot" style="background:${p.masstone.hex}"></span>
        <div class="pigment-info"><strong>${p.name}</strong><span>${p.note}</span></div>
        <button type="button" class="btn step" data-act="sub" data-id="${id}" aria-label="Remove ${p.name}" ${count === 0 ? 'disabled' : ''}>−</button>
        <span class="qty">${count}</span>
        <button type="button" class="btn step" data-act="add" data-id="${id}" aria-label="Add ${p.name}" ${used >= ch.maxUnits ? 'disabled' : ''}>+</button>
      `;
      row.querySelector('[data-act="sub"]').addEventListener('click', () => {
        if (dailyUnits[id] > 0) { dailyUnits[id]--; renderDaily(); }
      });
      row.querySelector('[data-act="add"]').addEventListener('click', () => {
        if (totalDailyUnits() < ch.maxUnits) { dailyUnits[id]++; renderDaily(); }
      });
      elDailyPigments.appendChild(row);
    }

    elDailyMixBtn.disabled = used === 0;
  }

  function recordDailyStreak() {
    try {
      const key = 'tintsmith_lab_streak_v1';
      const data = JSON.parse(localStorage.getItem(key) || '{}');
      if (data.lastDay === TODAY_UTC_DAY) return data.streak || 1;
      const streak = data.lastDay === TODAY_UTC_DAY - 1 ? (data.streak || 0) + 1 : 1;
      localStorage.setItem(key, JSON.stringify({ lastDay: TODAY_UTC_DAY, streak }));
      return streak;
    } catch {
      return null;
    }
  }

  function readDailyStreak() {
    try {
      const data = JSON.parse(localStorage.getItem('tintsmith_lab_streak_v1') || '{}');
      if (data.lastDay === TODAY_UTC_DAY || data.lastDay === TODAY_UTC_DAY - 1) return data.streak || 0;
      return 0;
    } catch {
      return 0;
    }
  }

  function formatRecipe(recipe) {
    return Object.entries(recipe)
      .filter(([, u]) => u > 0)
      .map(([id, u]) => `${u} ${E.PIGMENT_MAP[id].name}`)
      .join(' + ');
  }

  elDailyMixBtn.addEventListener('click', () => {
    const ch = currentChallenge();
    const color = E.mix(dailyUnits);
    if (!color) return;
    const de = E.deltaE2000(color.lab, ch.targetColor.lab);
    const pct = Math.max(0, Math.min(100, 100 - de * 2.2));
    const recipeCopy = { ...dailyUnits };
    dailyAttempts.push({ recipe: recipeCopy, color, de, pct });

    elMixSwatch.style.backgroundColor = color.hex;
    elMixHex.textContent = color.hex;
    elMixNotation.textContent = showNotation ? E.notation(color.lab).label : '';

    const isMatch = de <= 2.0;
    if (isMatch) {
      dailySolved = true;
      elDailyShareBtn.hidden = false;
      elDailyFeedback.className = 'feedback win';
      const grade = de <= 0.3 ? 'Exact Master Match ★★★' : de <= 1.2 ? 'Master Match ★★★' : 'Studio Match ★★';
      const streak = !isPracticeMode ? recordDailyStreak() : readDailyStreak();
      const streakHtml = streak && streak > 0 ? ` · <strong>${streak}-day streak</strong>` : '';
      elDailyFeedback.innerHTML = `
        <strong>${grade}</strong> — <strong>ΔE ${de.toFixed(2)}</strong> (${pct.toFixed(1)}% match) in ${dailyAttempts.length} ${dailyAttempts.length === 1 ? 'mix' : 'mixes'}${streakHtml}!<br>
        Your recipe: <code>${formatRecipe(recipeCopy)}</code><br>
        <span style="display:inline-block;margin-top:8px;font-size:13px;">Ready for 12 famous paintings &amp; 240+ plates? <a href="${APP_STORE_URL}" target="_blank" rel="noopener" style="font-weight:700;color:var(--ink);text-decoration:underline;">Play Tintsmith free on iOS ↗</a></span>
      `;
    } else {
      const hints = E.navigatorHints(color.lab, ch.targetColor.lab);
      const chips = hints.map((h) => `<span class="chip">${h.text} ${'●'.repeat(h.dots)}</span>`).join('');
      elDailyFeedback.className = 'feedback';
      elDailyFeedback.innerHTML = `
        <strong>ΔE ${de.toFixed(2)}</strong> (${pct.toFixed(1)}% match) — adjust your drops and try again.
        ${chips ? `<div class="chips">${chips}</div>` : ''}
      `;
    }

    // Render attempt log
    const row = document.createElement('div');
    row.className = 'attempt-row';
    row.innerHTML = `
      <div class="attempt-left">
        <span class="mini-swatch" style="background:${color.hex}"></span>
        <span>#${dailyAttempts.length}: ${formatRecipe(recipeCopy)}</span>
      </div>
      <span class="mono">ΔE ${de.toFixed(2)}</span>
    `;
    elDailyHistory.prepend(row);
  });

  elDailyClearBtn.addEventListener('click', () => {
    const ch = currentChallenge();
    dailyUnits = Object.fromEntries(ch.tray.map((id) => [id, 0]));
    renderDaily();
  });

  elDailyNextBtn.addEventListener('click', () => {
    isPracticeMode = true;
    challengeIndex = (challengeIndex + 1) % DAILY_CHALLENGES.length;
    initDailyChallenge();
  });

  elDailyShareBtn.addEventListener('click', async () => {
    const ch = currentChallenge();
    const last = dailyAttempts[dailyAttempts.length - 1];
    const bar = dailyAttempts.map((a) => (a.de <= 2.0 ? '🟩' : a.de <= 6.0 ? '🟨' : '🟫')).join('');
    const streak = readDailyStreak();
    const streakNote = !isPracticeMode && streak > 1 ? ` · 🔥 ${streak}-day streak` : '';
    const header = isPracticeMode ? `🎨 Tintsmith Lab · ${ch.title}` : `🎨 Tintsmith Daily #${DAILY_NUMBER} · ${ch.title}${streakNote}`;
    const text = `${header}\n${bar} ${dailyAttempts.length} ${dailyAttempts.length === 1 ? 'mix' : 'mixes'} · ΔE ${last.de.toFixed(2)} (${last.pct.toFixed(1)}%)\nMix real subtractive pigments:\nhttps://gaborandi.github.io/tesserapuzzle-site/games/tintsmith/lab/`;
    let copied = false;
    try {
      if (navigator.share) {
        await navigator.share({ text });
        copied = true;
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (!copied) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        copied = false;
      }
    }
    elDailyShareBtn.textContent = copied ? 'Copied result card ✓' : 'Select & copy above';
    if (!copied) {
      const pre = document.createElement('pre');
      pre.textContent = text;
      pre.style.cssText = 'margin:10px 0 0;padding:10px;background:#fff;border:1px solid #d8cebd;border-radius:8px;font-size:12px;white-space:pre-wrap;user-select:all;';
      elDailyFeedback.appendChild(pre);
    }
    setTimeout(() => { elDailyShareBtn.textContent = 'Share result'; }, 2400);
  });

  document.getElementById('toggleNotation').addEventListener('change', (e) => {
    showNotation = e.target.checked;
    renderDaily();
  });
  document.getElementById('toggleDryBowl').addEventListener('change', (e) => {
    dryBowl = e.target.checked;
    renderDaily();
  });

  // ---------- TAB 2: WHY RGB LIES (SPECTRAL PROOF) ----------
  const RGB_PRESETS = [
    {
      label: 'Yellow Ochre + Charcoal → Olive Green',
      a: 'yellowOchre', uA: 2, b: 'charcoalBlack', uB: 1,
      explain: '<strong>The Cave Paradox:</strong> Digital RGB averages yellow and black into muddy grey-brown. Real carbon charcoal isn’t neutral—it absorbs long red wavelengths more strongly and scatters slightly more blue light. Combined with Yellow Ochre’s 505nm blue absorption cliff, only the green mid-spectrum survives—creating <em>The First Green</em> without any green paint.',
    },
    {
      label: 'Prussian Blue + Cadmium Yellow → Vivid Emerald',
      a: 'prussianBlue', uA: 1, b: 'cadmiumYellow', uB: 4,
      explain: '<strong>Classic Subtractive Green:</strong> Naive sRGB averages blue and yellow straight through the grey middle of the color cube. Kubelka–Munk sums their absorption spectra: Prussian Blue kills red (>545nm), Cadmium Yellow kills blue (<498nm), leaving a clean green transmission window right around 520nm.',
    },
    {
      label: 'Ultramarine + Orpiment → Moss Forest',
      a: 'ultramarine', uA: 2, b: 'orpiment', uB: 4,
      explain: '<strong>Renaissance Workshop Green:</strong> Crushed lapis lazuli plus king’s yellow reflects almost exclusively in the 500–550nm band under Kubelka–Munk, whereas linear RGB mixing collapses into lifeless grey-olive.',
    },
    {
      label: 'Vermilion + Lead White → Luminous Coral',
      a: 'vermilion', uA: 1, b: 'leadWhite', uB: 4,
      explain: '<strong>Non-Linear Tinting Strength:</strong> Because Lead White has high scattering (S = 1.35) while Vermilion has a razor-sharp 584nm absorption cliff (K = 3.8), tinting shifts chroma and hue differently than linear RGB blending.',
    },
  ];

  const elPresets = document.getElementById('rgbPresets');
  const elSelA = document.getElementById('selPigmentA');
  const elSelB = document.getElementById('selPigmentB');
  const elRangeA = document.getElementById('rangeA');
  const elRangeB = document.getElementById('rangeB');
  const elValA = document.getElementById('valA');
  const elValB = document.getElementById('valB');
  const elRgbSwatch = document.getElementById('naiveRgbSwatch');
  const elRgbHex = document.getElementById('naiveRgbHex');
  const elKmSwatch = document.getElementById('kmSwatch');
  const elKmHex = document.getElementById('kmHex');
  const elDeltaGap = document.getElementById('rgbKmDelta');
  const elExplainer = document.getElementById('rgbExplainer');
  const elSpectrum = document.getElementById('spectrumCanvas');

  for (const p of E.PIGMENTS) {
    for (const sel of [elSelA, elSelB]) {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = p.name;
      sel.appendChild(opt);
    }
  }

  let activeExplain = RGB_PRESETS[0].explain;
  RGB_PRESETS.forEach((preset, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'preset' + (idx === 0 ? ' active' : '');
    btn.textContent = preset.label;
    btn.addEventListener('click', () => {
      document.querySelectorAll('.preset').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      elSelA.value = preset.a;
      elSelB.value = preset.b;
      elRangeA.value = String(preset.uA);
      elRangeB.value = String(preset.uB);
      activeExplain = preset.explain;
      updateRgbComparison();
    });
    elPresets.appendChild(btn);
  });

  function updateRgbComparison() {
    const idA = elSelA.value;
    const idB = elSelB.value;
    const uA = Number(elRangeA.value);
    const uB = Number(elRangeB.value);
    elValA.textContent = `${uA} ${uA === 1 ? 'part' : 'parts'}`;
    elValB.textContent = `${uB} ${uB === 1 ? 'part' : 'parts'}`;

    const recipe = idA === idB ? { [idA]: uA + uB } : { [idA]: uA, [idB]: uB };
    const km = E.mix(recipe);
    const naive = E.mixNaiveRgb(recipe);
    const diff = E.deltaE2000(km.lab, naive.lab);

    elRgbSwatch.style.backgroundColor = naive.hex;
    elRgbHex.textContent = `${naive.hex} · ${E.notation(naive.lab).label}`;
    elKmSwatch.style.backgroundColor = km.hex;
    elKmHex.textContent = `${km.hex} · ${E.notation(km.lab).label}`;
    elDeltaGap.textContent = `Perceptual error of digital RGB: ΔE00 = ${diff.toFixed(1)}`;
    elExplainer.innerHTML = activeExplain;

    document.getElementById('legendA').textContent = E.PIGMENT_MAP[idA].name;
    document.getElementById('legendB').textContent = E.PIGMENT_MAP[idB].name;
    drawSpectrum(E.PIGMENT_MAP[idA].masstone.reflectance, E.PIGMENT_MAP[idB].masstone.reflectance, km.reflectance, E.PIGMENT_MAP[idA].masstone.hex, E.PIGMENT_MAP[idB].masstone.hex, km.hex);
  }

  function drawSpectrum(rA, rB, rMix, hexA, hexB, hexMix) {
    if (!rA) { updateRgbComparison(); return; }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = elSpectrum.getBoundingClientRect();
    const w = Math.max(300, Math.floor(rect.width));
    const h = 210;
    elSpectrum.width = w * dpr;
    elSpectrum.height = h * dpr;
    const ctx = elSpectrum.getContext('2d');
    ctx.scale(dpr, dpr);

    const padL = 36, padR = 14, padT = 14, padB = 34;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    ctx.clearRect(0, 0, w, h);

    // Subtle horizontal grid
    ctx.strokeStyle = 'rgba(43, 36, 29, 0.1)';
    ctx.lineWidth = 1;
    ctx.font = '11px ui-monospace, monospace';
    ctx.fillStyle = '#8b7e6f';
    for (const v of [0, 0.25, 0.5, 0.75, 1]) {
      const y = padT + plotH * (1 - v);
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();
      ctx.fillText(`${Math.round(v * 100)}%`, 4, y + 4);
    }

    // Visible spectrum bar along X-axis (380nm -> 730nm)
    const grad = ctx.createLinearGradient(padL, 0, w - padR, 0);
    grad.addColorStop(0.0, '#4b0082');
    grad.addColorStop(0.18, '#1d4ed8');
    grad.addColorStop(0.34, '#0891b2');
    grad.addColorStop(0.46, '#16a34a');
    grad.addColorStop(0.60, '#eab308');
    grad.addColorStop(0.75, '#ea580c');
    grad.addColorStop(0.92, '#dc2626');
    grad.addColorStop(1.0, '#7f1d1d');
    ctx.fillStyle = grad;
    ctx.fillRect(padL, padT + plotH + 6, plotW, 6);

    const ticks = plotW < 340 ? [400, 500, 600, 700] : [400, 450, 500, 550, 600, 650, 700];
    for (const wl of ticks) {
      const x = padL + ((wl - 380) / 350) * plotW;
      ctx.fillStyle = '#8b7e6f';
      ctx.fillText(`${wl}nm`, x - 16, h - 6);
    }

    const plotCurve = (arr, color, width, dash) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash(dash || []);
      ctx.beginPath();
      arr.forEach((val, idx) => {
        const x = padL + (idx / (arr.length - 1)) * plotW;
        const y = padT + plotH * (1 - val);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.restore();
    };

    plotCurve(rA, hexA, 2, [5, 4]);
    plotCurve(rB, hexB, 2, [2, 3]);
    plotCurve(rMix, hexMix, 3.5, []);
  }

  [elSelA, elSelB, elRangeA, elRangeB].forEach((el) => {
    el.addEventListener('input', () => {
      activeExplain = `<strong>Live 36-Band Comparison:</strong> Combining <strong>${E.PIGMENT_MAP[elSelA.value].name}</strong> and <strong>${E.PIGMENT_MAP[elSelB.value].name}</strong> sums their absorption K(λ) and scattering S(λ) across 380–730nm, then computes diffuse reflectance R∞ via the Kubelka–Munk equation.`;
      updateRgbComparison();
    });
  });

  // ---------- TAB 3: FREE 21-PIGMENT STUDIO + HEX RECIPE FINDER ----------
  let studioUnits = {};
  let glazeMode = false;
  let glazeBase = { yellowOchre: 2, leadWhite: 2 };

  const elStudioSwatch = document.getElementById('studioSwatch');
  const elStudioHex = document.getElementById('studioHex');
  const elStudioLab = document.getElementById('studioLab');
  const elStudioRecipe = document.getElementById('studioRecipe');
  const elStudioPalettes = document.getElementById('studioPalettes');
  const elHexPicker = document.getElementById('hexPicker');
  const elHexInput = document.getElementById('hexInput');
  const elFinderResult = document.getElementById('finderResult');

  function renderStudio() {
    const color = glazeMode
      ? E.glaze(glazeBase, studioUnits)
      : E.mix(studioUnits);

    if (color) {
      elStudioSwatch.style.backgroundColor = color.hex;
      elStudioHex.textContent = color.hex;
      elStudioLab.textContent = `L* ${color.lab.l.toFixed(1)} · a* ${color.lab.a.toFixed(1)} · b* ${color.lab.b.toFixed(1)} · ${E.notation(color.lab).label}`;
      elStudioRecipe.textContent = glazeMode
        ? `Glaze (${formatRecipe(studioUnits) || 'none'}) over base (${formatRecipe(glazeBase)})`
        : formatRecipe(studioUnits);
    } else {
      elStudioSwatch.style.backgroundColor = '#efe8da';
      elStudioHex.textContent = 'Empty bowl';
      elStudioLab.textContent = 'Tap any historical pigment below to drop units into the bowl.';
      elStudioRecipe.textContent = 'No pigments yet';
    }

    elStudioPalettes.innerHTML = '';
    for (const era of E.ERAS) {
      const group = document.createElement('div');
      group.className = 'era-group';
      group.innerHTML = `<div class="era-label">${era.name}</div><div class="palette-grid"></div>`;
      const grid = group.querySelector('.palette-grid');
      for (const p of E.PIGMENTS.filter((x) => x.era === era.id)) {
        const count = studioUnits[p.id] || 0;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'studio-chip';
        btn.title = `${p.name}: ${p.note} (Shift+click to remove)`;
        btn.innerHTML = `
          <span class="studio-chip-left">
            <span class="pigment-dot" style="background:${p.masstone.hex}"></span>
            <span class="studio-chip-name">${p.name}</span>
          </span>
          <span class="studio-count ${count ? 'nonzero' : ''}">${count}</span>
        `;
        btn.addEventListener('click', (ev) => {
          if (ev.shiftKey) {
            studioUnits[p.id] = Math.max(0, (studioUnits[p.id] || 0) - 1);
          } else {
            studioUnits[p.id] = (studioUnits[p.id] || 0) + 1;
          }
          renderStudio();
        });
        grid.appendChild(btn);
      }
      elStudioPalettes.appendChild(group);
    }
  }

  document.getElementById('studioClearBtn').addEventListener('click', () => {
    studioUnits = {};
    renderStudio();
  });

  document.getElementById('toggleGlaze').addEventListener('change', (e) => {
    glazeMode = e.target.checked;
    if (glazeMode && Object.values(studioUnits).some((v) => v > 0)) {
      glazeBase = { ...studioUnits };
      studioUnits = {};
    }
    renderStudio();
  });

  elHexPicker.addEventListener('input', () => {
    elHexInput.value = elHexPicker.value.toUpperCase();
  });
  elHexInput.addEventListener('input', () => {
    const val = elHexInput.value.trim();
    if (/^#?[0-9a-fA-F]{6}$/.test(val)) {
      elHexPicker.value = val.startsWith('#') ? val : `#${val}`;
    }
  });

  document.getElementById('findRecipeBtn').addEventListener('click', () => {
    const raw = elHexInput.value.trim();
    const hex = raw.startsWith('#') ? raw : `#${raw}`;
    const found = E.findClosestRecipe(hex, null, 6);
    if (!found || !found.recipe) {
      elFinderResult.textContent = 'Enter a valid 6-digit hex color such as #5E7348.';
      return;
    }
    elFinderResult.innerHTML = `
      <div class="attempt-row">
        <div class="attempt-left">
          <span class="mini-swatch" style="background:${hex}"></span>
          <span>Target ${hex.toUpperCase()}</span>
          <span>→</span>
          <span class="mini-swatch" style="background:${found.color.hex}"></span>
          <strong>${formatRecipe(found.recipe)}</strong>
        </div>
        <span class="mono">ΔE ${found.deltaE.toFixed(2)}</span>
      </div>
    `;
    glazeMode = false;
    document.getElementById('toggleGlaze').checked = false;
    studioUnits = { ...found.recipe };
    renderStudio();
  });

  // Boot all 3 tabs
  initDailyChallenge();
  elSelA.value = RGB_PRESETS[0].a;
  elSelB.value = RGB_PRESETS[0].b;
  elRangeA.value = String(RGB_PRESETS[0].uA);
  elRangeB.value = String(RGB_PRESETS[0].uB);
  updateRgbComparison();
  renderStudio();

  // Support deep links like #rgb or #studio after all tabs are initialized
  function applyHashTab() {
    const hashTab = location.hash.replace('#', '');
    if (['daily', 'rgb', 'studio'].includes(hashTab)) selectTab(hashTab);
  }
  applyHashTab();
  window.addEventListener('hashchange', applyHashTab);

  window.addEventListener('resize', () => {
    if (document.getElementById('panel-rgb').classList.contains('active')) drawSpectrum();
  });
})();

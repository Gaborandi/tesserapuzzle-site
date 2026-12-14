// Tintsmith 36-Band Spectral Kubelka-Munk + CIEDE2000 Engine
// Direct 1:1 JavaScript port of Tintsmith's Swift PigmentCore
// (Spectral.swift, Mixer.swift, Pigment.swift, DeltaE.swift).
// Zero external dependencies. Deterministic cross-browser output.

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.TintsmithEngine = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const BAND_COUNT = 36;
  const WAVELENGTHS = Array.from({ length: BAND_COUNT }, (_, i) => 380 + i * 10);

  // CIE 1931 2-degree standard observer, 380-730nm @ 10nm
  const X_BAR = [
    0.0014, 0.0042, 0.0143, 0.0435, 0.1344, 0.2839, 0.3483, 0.3362, 0.2908,
    0.1954, 0.0956, 0.0320, 0.0049, 0.0093, 0.0633, 0.1655, 0.2904, 0.4334,
    0.5945, 0.7621, 0.9163, 1.0263, 1.0622, 1.0026, 0.8544, 0.6424, 0.4479,
    0.2835, 0.1649, 0.0874, 0.0468, 0.0227, 0.0114, 0.0058, 0.0029, 0.0014,
  ];
  const Y_BAR = [
    0.0000, 0.0001, 0.0004, 0.0012, 0.0040, 0.0116, 0.0230, 0.0380, 0.0600,
    0.0910, 0.1390, 0.2080, 0.3230, 0.5030, 0.7100, 0.8620, 0.9540, 0.9950,
    0.9950, 0.9520, 0.8700, 0.7570, 0.6310, 0.5030, 0.3810, 0.2650, 0.1750,
    0.1070, 0.0610, 0.0320, 0.0170, 0.0082, 0.0041, 0.0021, 0.0010, 0.0005,
  ];
  const Z_BAR = [
    0.0065, 0.0201, 0.0679, 0.2074, 0.6456, 1.3856, 1.7471, 1.7721, 1.6692,
    1.2876, 0.8130, 0.4652, 0.2720, 0.1582, 0.0782, 0.0422, 0.0203, 0.0087,
    0.0039, 0.0021, 0.0017, 0.0011, 0.0008, 0.0003, 0.0002, 0.0000, 0.0000,
    0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000, 0.0000,
  ];
  // D65 relative spectral power distribution, 380-730nm @ 10nm
  const D65 = [
    49.98, 54.65, 82.75, 91.49, 93.43, 86.68, 104.86, 117.01, 117.81,
    114.86, 115.92, 108.81, 109.35, 107.80, 104.79, 107.69, 104.41, 104.05,
    100.00, 96.33, 95.79, 88.69, 90.01, 89.60, 87.70, 83.29, 83.70,
    80.03, 80.21, 82.28, 78.28, 69.72, 71.61, 74.35, 61.60, 69.89,
  ];

  let Y_NORM = 0;
  for (let i = 0; i < BAND_COUNT; i++) Y_NORM += D65[i] * Y_BAR[i];

  const WHITE_POINT = (() => {
    let x = 0, y = 0, z = 0;
    for (let i = 0; i < BAND_COUNT; i++) {
      x += D65[i] * X_BAR[i];
      y += D65[i] * Y_BAR[i];
      z += D65[i] * Z_BAR[i];
    }
    return { x: x / Y_NORM, y: y / Y_NORM, z: z / Y_NORM };
  })();

  function xyzFromReflectance(r) {
    let x = 0, y = 0, z = 0;
    for (let i = 0; i < BAND_COUNT; i++) {
      const e = D65[i] * r[i];
      x += e * X_BAR[i];
      y += e * Y_BAR[i];
      z += e * Z_BAR[i];
    }
    return { x: x / Y_NORM, y: y / Y_NORM, z: z / Y_NORM };
  }

  function gammaEncode(c) {
    const v = Math.max(0, Math.min(1, c));
    return v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
  }

  function gammaDecode(c) {
    const v = Math.max(0, Math.min(1, c));
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  }

  function xyzToRgb(xyz) {
    const r = gammaEncode(3.2406 * xyz.x - 1.5372 * xyz.y - 0.4986 * xyz.z);
    const g = gammaEncode(-0.9689 * xyz.x + 1.8758 * xyz.y + 0.0415 * xyz.z);
    const b = gammaEncode(0.0557 * xyz.x - 0.2040 * xyz.y + 1.0570 * xyz.z);
    return { r, g, b };
  }

  function rgbToXyz(rgb) {
    const rl = gammaDecode(rgb.r);
    const gl = gammaDecode(rgb.g);
    const bl = gammaDecode(rgb.b);
    return {
      x: 0.4124564 * rl + 0.3575761 * gl + 0.1804375 * bl,
      y: 0.2126729 * rl + 0.7151522 * gl + 0.0721750 * bl,
      z: 0.0193339 * rl + 0.1191920 * gl + 0.9503041 * bl,
    };
  }

  function xyzToLab(xyz) {
    const d = 6 / 29;
    const f = (t) => (t > d * d * d ? Math.cbrt(t) : t / (3 * d * d) + 4 / 29);
    const fx = f(xyz.x / WHITE_POINT.x);
    const fy = f(xyz.y / WHITE_POINT.y);
    const fz = f(xyz.z / WHITE_POINT.z);
    return { l: 116 * fy - 16, a: 500 * (fx - fy), b: 200 * (fy - fz) };
  }

  function rgbToHex(rgb) {
    const ch = (v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0').toUpperCase();
    return `#${ch(rgb.r)}${ch(rgb.g)}${ch(rgb.b)}`;
  }

  function hexToRgb(hex) {
    const clean = String(hex).trim().replace(/^#/, '');
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
    return {
      r: parseInt(clean.slice(0, 2), 16) / 255,
      g: parseInt(clean.slice(2, 4), 16) / 255,
      b: parseInt(clean.slice(4, 6), 16) / 255,
    };
  }

  function hexToLab(hex) {
    const rgb = hexToRgb(hex);
    if (!rgb) return null;
    return xyzToLab(rgbToXyz(rgb));
  }

  // Exact Sharma, Wu, Dalal (2005) CIEDE2000
  function deltaE2000(lab1, lab2) {
    const { l: l1, a: a1, b: b1 } = lab1;
    const { l: l2, a: a2, b: b2 } = lab2;
    const c1 = Math.hypot(a1, b1);
    const c2 = Math.hypot(a2, b2);
    const cBar = (c1 + c2) / 2;
    const c7 = Math.pow(cBar, 7);
    const g = 0.5 * (1 - Math.sqrt(c7 / (c7 + Math.pow(25, 7))));
    const a1p = (1 + g) * a1;
    const a2p = (1 + g) * a2;
    const c1p = Math.hypot(a1p, b1);
    const c2p = Math.hypot(a2p, b2);

    const hp = (a, b) => {
      if (a === 0 && b === 0) return 0;
      let h = (Math.atan2(b, a) * 180) / Math.PI;
      if (h < 0) h += 360;
      return h;
    };
    const h1p = hp(a1p, b1);
    const h2p = hp(a2p, b2);

    const dLp = l2 - l1;
    const dCp = c2p - c1p;

    let dhp = 0;
    if (c1p * c2p !== 0) {
      dhp = h2p - h1p;
      if (dhp > 180) dhp -= 360;
      if (dhp < -180) dhp += 360;
    }
    const dHp = 2 * Math.sqrt(c1p * c2p) * Math.sin((dhp * Math.PI) / 360);

    const lBarP = (l1 + l2) / 2;
    const cBarP = (c1p + c2p) / 2;

    let hBarP;
    if (c1p * c2p === 0) {
      hBarP = h1p + h2p;
    } else if (Math.abs(h1p - h2p) <= 180) {
      hBarP = (h1p + h2p) / 2;
    } else if (h1p + h2p < 360) {
      hBarP = (h1p + h2p + 360) / 2;
    } else {
      hBarP = (h1p + h2p - 360) / 2;
    }

    const rad = Math.PI / 180;
    const t =
      1 -
      0.17 * Math.cos((hBarP - 30) * rad) +
      0.24 * Math.cos(2 * hBarP * rad) +
      0.32 * Math.cos((3 * hBarP + 6) * rad) -
      0.20 * Math.cos((4 * hBarP - 63) * rad);

    const dTheta = 30 * Math.exp(-Math.pow((hBarP - 275) / 25, 2));
    const cBarP7 = Math.pow(cBarP, 7);
    const rc = 2 * Math.sqrt(cBarP7 / (cBarP7 + Math.pow(25, 7)));
    const lTerm = Math.pow(lBarP - 50, 2);
    const sl = 1 + (0.015 * lTerm) / Math.sqrt(20 + lTerm);
    const sc = 1 + 0.045 * cBarP;
    const sh = 1 + 0.015 * cBarP * t;
    const rt = -Math.sin(2 * dTheta * rad) * rc;

    const term1 = dLp / sl;
    const term2 = dCp / sc;
    const term3 = dHp / sh;
    return Math.sqrt(term1 * term1 + term2 * term2 + term3 * term3 + rt * term2 * term3);
  }

  // Parametric spectral curve helpers (1:1 with Pigment.swift)
  const Curve = {
    flat: (v) => Array(BAND_COUNT).fill(v),
    tilt: (blueEnd, redEnd) => WAVELENGTHS.map((wl) => blueEnd + (redEnd - blueEnd) * ((wl - 380) / 350)),
    absorbBelow: (edge, slope, amp) => WAVELENGTHS.map((wl) => amp / (1 + Math.exp((wl - edge) / slope))),
    absorbAbove: (edge, slope, amp) => WAVELENGTHS.map((wl) => amp / (1 + Math.exp((edge - wl) / slope))),
    band: (center, width, amp) => WAVELENGTHS.map((wl) => {
      const d = (wl - center) / width;
      return amp * Math.exp(-d * d);
    }),
    sum: (...curves) => {
      const out = Array(BAND_COUNT).fill(0);
      for (const c of curves) {
        for (let i = 0; i < BAND_COUNT; i++) out[i] += c[i];
      }
      return out;
    },
  };

  function reflectanceColor(k, s) {
    const reflectance = new Array(BAND_COUNT);
    for (let i = 0; i < BAND_COUNT; i++) {
      const ks = k[i] / Math.max(s[i], 1e-6);
      const rInf = 1 + ks - Math.sqrt(ks * ks + 2 * ks);
      reflectance[i] = Math.max(0, Math.min(1, rInf));
    }
    const xyz = xyzFromReflectance(reflectance);
    const rgb = xyzToRgb(xyz);
    const lab = xyzToLab(xyz);
    return { reflectance, xyz, rgb, lab, hex: rgbToHex(rgb) };
  }

  const ERAS = [
    { id: 'cave', name: 'Act I · The Cave', numeral: 'I' },
    { id: 'tomb', name: 'Act II · The Tomb', numeral: 'II' },
    { id: 'workshop', name: 'Act III · The Workshop', numeral: 'III' },
    { id: 'northernLight', name: 'Act IV · The Northern Light', numeral: 'IV' },
    { id: 'floatingWorld', name: 'Act V · The Floating World', numeral: 'V' },
    { id: 'garden', name: 'Act VI · The Garden', numeral: 'VI' },
  ];

  const RAW_PIGMENTS = [
    // Act I · The Cave
    { id: 'chalkWhite', name: 'Chalk White', era: 'cave', note: 'Lifts value gently without overpowering warmth.', k: Curve.sum(Curve.flat(0.030), Curve.band(410, 40, 0.025)), s: Curve.flat(1.25) },
    { id: 'charcoalBlack', name: 'Charcoal', era: 'cave', note: 'Secretly cool: scatters slightly more blue than red, turning yellow ochre into olive green.', k: Curve.tilt(2.45, 4.10), s: Curve.tilt(0.30, 0.19) },
    { id: 'yellowOchre', name: 'Yellow Ochre', era: 'cave', note: 'Warm iron earth; absorbs short blue wavelengths while reflecting golden mid-bands.', k: Curve.sum(Curve.flat(0.09), Curve.absorbBelow(505, 28, 1.95)), s: Curve.tilt(0.92, 0.80) },
    { id: 'redOchre', name: 'Red Ochre', era: 'cave', note: 'Baked terracotta iron oxide; strong red reflectance with earthy warmth.', k: Curve.sum(Curve.flat(0.13), Curve.absorbBelow(588, 26, 2.45)), s: Curve.tilt(0.74, 0.70) },
    // Act II · The Tomb
    { id: 'egyptianBlue', name: 'Egyptian Blue', era: 'tomb', note: 'Humanity’s first synthetic pigment; airy turquoise-cerulean mineral.', k: Curve.sum(Curve.flat(0.10), Curve.absorbAbove(520, 30, 2.4), Curve.band(400, 26, 0.45)), s: Curve.flat(0.62) },
    { id: 'malachite', name: 'Malachite', era: 'tomb', note: 'Ground copper carbonate; crisp mineral green.', k: Curve.sum(Curve.flat(0.12), Curve.absorbAbove(552, 24, 2.1), Curve.absorbBelow(498, 22, 2.0)), s: Curve.flat(0.70) },
    { id: 'orpiment', name: 'Orpiment', era: 'tomb', note: 'Luminous king’s yellow; sharp blue absorption edge.', k: Curve.sum(Curve.flat(0.08), Curve.absorbBelow(482, 16, 2.6)), s: Curve.flat(0.95) },
    // Act III · The Workshop
    { id: 'vermilion', name: 'Vermilion', era: 'workshop', note: 'Cinnabar scarlet with a razor-sharp absorption cliff at 584nm.', k: Curve.sum(Curve.flat(0.045), Curve.absorbBelow(584, 8, 3.8)), s: Curve.flat(1.02) },
    { id: 'leadWhite', name: 'Lead White', era: 'workshop', note: 'High-scattering Renaissance white with creamy opacity.', k: Curve.sum(Curve.flat(0.026), Curve.band(420, 36, 0.018)), s: Curve.flat(1.35) },
    { id: 'ultramarine', name: 'Ultramarine', era: 'workshop', note: 'Crushed lapis lazuli; deep violet-leaning blue.', k: Curve.sum(Curve.flat(0.14), Curve.absorbAbove(498, 32, 3.4), Curve.band(405, 24, 0.6)), s: Curve.flat(0.50) },
    // Act IV · The Northern Light
    { id: 'rawUmber', name: 'Raw Umber', era: 'northernLight', note: 'Cool greenish-brown earth for quiet shadows.', k: Curve.sum(Curve.flat(0.55), Curve.absorbBelow(540, 42, 1.7)), s: Curve.flat(0.46) },
    { id: 'burntSienna', name: 'Burnt Sienna', era: 'northernLight', note: 'Roasted chestnut earth; fiery warm undertones.', k: Curve.sum(Curve.flat(0.36), Curve.absorbBelow(596, 34, 2.4)), s: Curve.flat(0.50) },
    { id: 'burntUmber', name: 'Burnt Umber', era: 'northernLight', note: 'Deep roasted chocolate earth for rich low values.', k: Curve.sum(Curve.flat(0.85), Curve.absorbBelow(560, 44, 1.8)), s: Curve.flat(0.40) },
    { id: 'boneBlack', name: 'Bone Black', era: 'northernLight', note: 'Velvety low-scatter black for deep chiaroscuro darks.', k: Curve.tilt(6.4, 6.0), s: Curve.flat(0.04) },
    { id: 'vanDykeBrown', name: 'Van Dyke Brown', era: 'northernLight', note: 'Translucent peat brown prized by Dutch masters.', k: Curve.sum(Curve.flat(0.05), Curve.absorbBelow(560, 47, 4.0)), s: Curve.flat(0.05) },
    { id: 'indianYellow', name: 'Indian Yellow', era: 'northernLight', note: 'Glowing golden glaze pigment with ultra-sharp 520nm cut.', k: Curve.sum(Curve.flat(0.04), Curve.absorbBelow(520, 4, 5.0)), s: Curve.flat(0.6) },
    // Act V · The Floating World
    { id: 'prussianBlue', name: 'Prussian Blue', era: 'floatingWorld', note: 'Hokusai’s Great Wave blue; immense tinting strength.', k: Curve.sum(Curve.flat(0.46), Curve.absorbAbove(545, 20, 4.0), Curve.band(396, 26, 0.9)), s: Curve.flat(0.26) },
    // Act VI · The Garden
    { id: 'cadmiumYellow', name: 'Cadmium Yellow', era: 'garden', note: 'Opaque Impressionist sunlit yellow.', k: Curve.sum(Curve.flat(0.05), Curve.absorbBelow(498, 11, 3.0)), s: Curve.flat(1.05) },
    { id: 'cadmiumRed', name: 'Cadmium Red', era: 'garden', note: 'Dense modern scarlet with deep chroma.', k: Curve.sum(Curve.flat(0.05), Curve.absorbBelow(590, 8, 3.6)), s: Curve.flat(1.0) },
    { id: 'viridian', name: 'Viridian', era: 'garden', note: 'Cool jewel emerald green for botanical glazes.', k: Curve.sum(Curve.flat(0.14), Curve.absorbAbove(562, 22, 2.9), Curve.absorbBelow(496, 22, 1.9)), s: Curve.flat(0.52) },
    { id: 'cobaltViolet', name: 'Cobalt Violet', era: 'garden', note: 'Mineral violet absorbing the green mid-spectrum at 545nm.', k: Curve.sum(Curve.flat(0.16), Curve.band(545, 52, 2.4)), s: Curve.flat(0.58) },
  ];

  const PIGMENTS = RAW_PIGMENTS.map((p) => {
    const color = reflectanceColor(p.k, p.s);
    return Object.freeze({ ...p, masstone: color });
  });
  const PIGMENT_MAP = Object.fromEntries(PIGMENTS.map((p) => [p.id, p]));

  function mix(recipe) {
    const entries = Object.entries(recipe)
      .filter(([, u]) => u > 0)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    if (!entries.length) return null;
    const kSum = new Array(BAND_COUNT).fill(0);
    const sSum = new Array(BAND_COUNT).fill(0);
    for (const [id, units] of entries) {
      const p = PIGMENT_MAP[id];
      if (!p) throw new Error(`Unknown pigment: ${id}`);
      for (let i = 0; i < BAND_COUNT; i++) {
        kSum[i] += units * p.k[i];
        sSum[i] += units * p.s[i];
      }
    }
    return reflectanceColor(kSum, sSum);
  }

  const GLAZE_STRENGTH = 0.16;

  function glaze(baseRecipe, layerRecipe) {
    const baseColor = mix(baseRecipe);
    if (!baseColor) return null;
    const layers = Object.entries(layerRecipe)
      .filter(([, u]) => u > 0)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    if (!layers.length) return baseColor;
    const absorb = new Array(BAND_COUNT).fill(0);
    for (const [id, units] of layers) {
      const p = PIGMENT_MAP[id];
      if (!p) throw new Error(`Unknown pigment: ${id}`);
      for (let i = 0; i < BAND_COUNT; i++) absorb[i] += units * p.k[i];
    }
    const r = new Array(BAND_COUNT);
    for (let i = 0; i < BAND_COUNT; i++) {
      const t = Math.exp(-GLAZE_STRENGTH * absorb[i]);
      r[i] = Math.max(0, Math.min(1, baseColor.reflectance[i] * t * t));
    }
    const xyz = xyzFromReflectance(r);
    const rgb = xyzToRgb(xyz);
    const lab = xyzToLab(xyz);
    return { reflectance: r, xyz, rgb, lab, hex: rgbToHex(rgb) };
  }

  // Naive digital sRGB weighted average (to demonstrate "Why RGB Lies")
  function mixNaiveRgb(recipe) {
    const entries = Object.entries(recipe).filter(([, u]) => u > 0);
    if (!entries.length) return null;
    let total = 0, r = 0, g = 0, b = 0;
    for (const [id, u] of entries) {
      const c = PIGMENT_MAP[id].masstone.rgb;
      total += u;
      r += c.r * u;
      g += c.g * u;
      b += c.b * u;
    }
    const rgb = { r: r / total, g: g / total, b: b / total };
    const xyz = rgbToXyz(rgb);
    return { rgb, xyz, lab: xyzToLab(xyz), hex: rgbToHex(rgb) };
  }

  // Colorblind-safe ordinal notation (value · warmth · strength)
  function notation(lab) {
    const c = Math.hypot(lab.a, lab.b);
    const value =
      lab.l < 22 ? 'very dark' :
      lab.l < 42 ? 'dark' :
      lab.l < 64 ? 'mid' :
      lab.l < 82 ? 'light' : 'pale';
    const strength =
      c < 8 ? 'neutral' :
      c < 22 ? 'muted' :
      c < 45 ? 'clear' : 'vivid';
    let warmth = 'balanced';
    if (c >= 6) {
      let h = (Math.atan2(lab.b, lab.a) * 180) / Math.PI;
      if (h < 0) h += 360;
      if ((h >= 340 || h < 95)) warmth = 'warm';
      else if (h >= 150 && h < 290) warmth = 'cool';
    }
    return { value, warmth, strength, label: `${value} · ${warmth} · ${strength}` };
  }

  // Painter-language Navigator guidance between attempt and target
  function navigatorHints(attemptLab, targetLab) {
    const hints = [];
    const dL = targetLab.l - attemptLab.l;
    if (Math.abs(dL) >= 2.2) {
      const mag = Math.abs(dL) >= 14 ? 3 : Math.abs(dL) >= 6 ? 2 : 1;
      hints.push({ axis: 'value', text: dL > 0 ? 'lighter' : 'darker', dots: mag });
    }
    const cA = Math.hypot(attemptLab.a, attemptLab.b);
    const cT = Math.hypot(targetLab.a, targetLab.b);
    const dC = cT - cA;
    if (Math.abs(dC) >= 2.5) {
      const mag = Math.abs(dC) >= 14 ? 3 : Math.abs(dC) >= 6 ? 2 : 1;
      hints.push({ axis: 'chroma', text: dC > 0 ? 'more vivid' : 'more muted', dots: mag });
    }
    const warmA = attemptLab.a * 0.65 + attemptLab.b * 0.76;
    const warmT = targetLab.a * 0.65 + targetLab.b * 0.76;
    const dW = warmT - warmA;
    if (Math.abs(dW) >= 2.5) {
      const mag = Math.abs(dW) >= 14 ? 3 : Math.abs(dW) >= 6 ? 2 : 1;
      hints.push({ axis: 'warmth', text: dW > 0 ? 'warmer' : 'cooler', dots: mag });
    }
    return hints;
  }

  // Fast bounded recipe finder: searches up to `maxUnits` drops across `paletteIds`
  // using at most 3 distinct pigments to find the closest CIEDE2000 pigment mix.
  function findClosestRecipe(targetHex, paletteIds, maxUnits = 6) {
    const targetLab = hexToLab(targetHex);
    if (!targetLab) return null;
    const ids = (paletteIds && paletteIds.length ? paletteIds : PIGMENTS.map((p) => p.id)).slice();
    const n = ids.length;
    let best = { deltaE: Infinity, recipe: null, color: null };

    const evaluate = (recipe) => {
      const color = mix(recipe);
      if (!color) return;
      const de = deltaE2000(color.lab, targetLab);
      if (de < best.deltaE) {
        best = { deltaE: de, recipe: { ...recipe }, color };
      }
    };

    // 1-pigment masstones
    for (let i = 0; i < n; i++) evaluate({ [ids[i]]: 1 });

    // 2-pigment pairs (total 2..maxUnits)
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        for (let a = 1; a < maxUnits; a++) {
          for (let b = 1; a + b <= maxUnits; b++) {
            evaluate({ [ids[i]]: a, [ids[j]]: b });
          }
        }
      }
    }

    // 3-pigment triads using top-8 closest pigments for speed (<20ms in browser)
    const ranked = ids
      .map((id) => ({ id, de: deltaE2000(PIGMENT_MAP[id].masstone.lab, targetLab) }))
      .sort((a, b) => a.de - b.de)
      .slice(0, Math.min(8, n))
      .map((x) => x.id);
    // Always include a white & black anchor if available in palette
    for (const anchor of ['leadWhite', 'chalkWhite', 'charcoalBlack', 'boneBlack']) {
      if (ids.includes(anchor) && !ranked.includes(anchor)) ranked.push(anchor);
    }
    const m = ranked.length;
    for (let i = 0; i < m; i++) {
      for (let j = i + 1; j < m; j++) {
        for (let k = j + 1; k < m; k++) {
          for (let a = 1; a <= maxUnits - 2; a++) {
            for (let b = 1; a + b <= maxUnits - 1; b++) {
              const c = maxUnits - a - b;
              evaluate({ [ranked[i]]: a, [ranked[j]]: b, [ranked[k]]: c });
            }
          }
        }
      }
    }

    return best;
  }

  return {
    BAND_COUNT,
    WAVELENGTHS,
    ERAS,
    PIGMENTS,
    PIGMENT_MAP,
    mix,
    glaze,
    mixNaiveRgb,
    deltaE2000,
    notation,
    navigatorHints,
    hexToRgb,
    hexToLab,
    rgbToHex,
    findClosestRecipe,
  };
});

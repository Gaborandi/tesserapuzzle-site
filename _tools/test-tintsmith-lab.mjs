import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const __dirname = dirname(fileURLToPath(import.meta.url));
const E = require(resolve(__dirname, '../games/tintsmith/lab/pigment-engine.js'));
const mixes = JSON.parse(readFileSync(resolve(__dirname, '../games/tintsmith/mixes.json'), 'utf8'));

// 1. Verify 100% bit-for-bit hex parity against Swift PigmentCore across all 84 mixes.json recipes!
let checked = 0;
for (const [key, expectedHex] of Object.entries(mixes)) {
  const [v, lw, pb] = key.split(',').map(Number);
  const res = E.mix({ vermilion: v, leadWhite: lw, prussianBlue: pb });
  assert.ok(res, `mix failed for ${key}`);
  assert.equal(res.hex, expectedHex, `Hex mismatch for ${key}: JS=${res.hex} Swift=${expectedHex}`);
  checked++;
}
console.log(`[PASS] Swift PigmentCore bit-for-bit hex parity: ${checked}/${checked} recipes exact match.`);

// 2. Verify all 21 historical pigments exist & mix cleanly
assert.equal(E.PIGMENTS.length, 21, 'Expected 21 historical pigments');
for (const p of E.PIGMENTS) {
  const m = E.mix({ [p.id]: 1 });
  assert.equal(m.hex, p.masstone.hex, `Masstone mismatch for ${p.id}`);
}
console.log('[PASS] All 21 historical pigments verified.');

// 3. Verify "The First Green" (CaveLevels.swift L58: 2 Yellow Ochre + 1 Charcoal)
//    produces olive green (negative a*, positive b*) vs warm brown RGB average (ΔE00 ~ 13.9).
const firstGreenKM = E.mix({ yellowOchre: 2, charcoalBlack: 1 });
const firstGreenRGB = E.mixNaiveRgb({ yellowOchre: 2, charcoalBlack: 1 });
const firstGreenDiff = E.deltaE2000(firstGreenKM.lab, firstGreenRGB.lab);
assert.ok(firstGreenKM.lab.a < 0, `Expected olive green (a* < 0), got a*=${firstGreenKM.lab.a.toFixed(2)}`);
assert.ok(firstGreenKM.lab.b > 6, `Expected yellow-green (b* > 6), got b*=${firstGreenKM.lab.b.toFixed(2)}`);
assert.ok(firstGreenRGB.lab.a > 5, `Expected warm brown RGB average (a* > 5), got a*=${firstGreenRGB.lab.a.toFixed(2)}`);
assert.ok(firstGreenDiff > 12, `Expected large KM vs RGB gap, got ΔE=${firstGreenDiff.toFixed(2)}`);
console.log(`[PASS] The First Green (2:1) verified: KM=${firstGreenKM.hex} (a*=${firstGreenKM.lab.a.toFixed(2)}, b*=${firstGreenKM.lab.b.toFixed(1)}) vs RGB=${firstGreenRGB.hex} (a*=${firstGreenRGB.lab.a.toFixed(2)}) -> ΔE00=${firstGreenDiff.toFixed(1)}.`);

// 4. Verify Beer-Lambert Glaze differs physically from opaque mixing
const mixed = E.mix({ yellowOchre: 2, prussianBlue: 1 });
const glazed = E.glaze({ yellowOchre: 2 }, { prussianBlue: 1 });
const glazeDiff = E.deltaE2000(mixed.lab, glazed.lab);
assert.ok(glazeDiff > 2, `Expected glaze to differ from opaque mix, got ΔE=${glazeDiff.toFixed(2)}`);
console.log(`[PASS] Beer-Lambert glaze physically distinct from opaque mix (ΔE00=${glazeDiff.toFixed(1)}).`);

// 5. Verify Hex Recipe Finder finds close matches cleanly
const oliveFound = E.findClosestRecipe(firstGreenKM.hex, null, 6);
assert.ok(oliveFound.deltaE < 0.35, `Expected near-exact recovery of First Green (within 8-bit hex rounding), got ΔE=${oliveFound.deltaE}`);
assert.equal(oliveFound.color.hex, firstGreenKM.hex, `Expected exact hex match ${firstGreenKM.hex}, got ${oliveFound.color.hex}`);
const arbitraryFound = E.findClosestRecipe('#5E7348', null, 6);
assert.ok(arbitraryFound.deltaE < 5.0, `Expected close artist match for #5E7348, got ΔE=${arbitraryFound.deltaE.toFixed(2)}`);
console.log(`[PASS] Hex Recipe Finder verified (#5E7348 -> ${arbitraryFound.color.hex}, ΔE00=${arbitraryFound.deltaE.toFixed(2)}).`);

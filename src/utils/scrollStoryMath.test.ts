import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getFilmState,
  getDesktopPlacement,
  getMobilePlacement,
  getUiTimings,
  easeInOutCubic,
  easeOutCubic,
} from './scrollStoryMath';

test('getFilmState transitions accurately across intro, Clip B, hold, and Clip C capped at 3.3s', () => {
  // Intro on load
  const introMid = getFilmState(0, 1.5, false);
  assert.equal(introMid.clip, 'A');
  assert.equal(introMid.timeSec, 1.5);

  // Intro done holds last frame 4.24s
  const introDone = getFilmState(0, 10, true);
  assert.equal(introDone.clip, 'A');
  assert.equal(introDone.timeSec, 4.24);

  // s in (0, 0.30]: linear Clip B 0 -> 2.0s + seam from A in first 0.5s
  const bStart = getFilmState(0.015, 4.24, true);
  assert.equal(bStart.clip, 'B');
  assert.ok(Math.abs(bStart.timeSec - 0.1) < 1e-6);
  assert.equal(bStart.seamClip, 'A');
  assert.ok(bStart.seamAlpha > 0.8);

  const bMid = getFilmState(0.15, 4.24, true);
  assert.equal(bMid.clip, 'B');
  assert.ok(Math.abs(bMid.timeSec - 1.0) < 1e-6);
  assert.equal(bMid.seamAlpha, 0);

  // s in (0.30, 0.40]: easeOutCubic Clip B 2.0 -> 4.2s
  const bExplode = getFilmState(0.35, 4.24, true);
  assert.equal(bExplode.clip, 'B');
  const expectedExplodeT = 2.0 + (4.2 - 2.0) * easeOutCubic(0.5);
  assert.ok(Math.abs(bExplode.timeSec - expectedExplodeT) < 1e-6);

  // s in [0.40, 0.55]: hold Clip B at 4.2s
  const hold = getFilmState(0.48, 4.24, true);
  assert.equal(hold.clip, 'B');
  assert.equal(hold.timeSec, 4.2);

  // s in (0.55, 0.75]: linear Clip C 0 -> 3.3s + seam from B
  const cStart = getFilmState(0.56, 4.24, true);
  assert.equal(cStart.clip, 'C');
  assert.equal(cStart.seamClip, 'B');
  assert.ok(cStart.seamAlpha > 0);

  // s >= 0.75: strictly capped at 3.3s (never un-pours)
  const cHold1 = getFilmState(0.75, 4.24, true);
  const cHold2 = getFilmState(1.0, 4.24, true);
  assert.equal(cHold1.clip, 'C');
  assert.equal(cHold1.timeSec, 3.3);
  assert.equal(cHold2.clip, 'C');
  assert.equal(cHold2.timeSec, 3.3);
});

test('getDesktopPlacement matches 1440x810 frame and TRUFFLE plinth landing', () => {
  const W = 1440;
  const H = 810;
  const u = 1;

  const p0 = getDesktopPlacement(0, W, H, u);
  assert.equal(p0.fw, 1394);
  assert.equal(p0.useEllipticalMask, false);
  assert.equal(p0.plateAlpha, 0);

  const p2 = getDesktopPlacement(0.45, W, H, u);
  assert.equal(p2.fw, 1477);
  assert.equal(p2.k2, 1);

  const pLand = getDesktopPlacement(0.85, W, H, u);
  assert.equal(pLand.land, 1);
  assert.equal(pLand.plateAlpha, 1);
  assert.equal(pLand.useEllipticalMask, true);
  assert.equal(pLand.maskScale, 1);
  // Burger stays landed on TRUFFLE plinth until s = 1
  const pEnd = getDesktopPlacement(1.0, W, H, u);
  assert.equal(pEnd.drawX, pLand.drawX);
  assert.equal(pEnd.drawY, pLand.drawY);
  assert.equal(pEnd.drawW, pLand.drawW);
});

test('getMobilePlacement computes 2.2*W film width and 1.04*W plate', () => {
  const m0 = getMobilePlacement(0, 390, 844, 210);
  assert.ok(Math.abs(m0.fw - 390 * 2.2) < 1e-6);
  assert.equal(m0.plateW, 1.04 * 390);
});

test('getUiTimings computes exact dash switch, label stagger, and section fades', () => {
  const tStart = getUiTimings(0);
  assert.equal(tStart.s1Opacity, 1);
  assert.equal(tStart.activeDash, 1);
  assert.equal(tStart.s2TitleOpacity, 0);
  assert.equal(tStart.s3Opacity, 0);

  const tHold = getUiTimings(0.45);
  assert.equal(tHold.s1Opacity, 0);
  assert.equal(tHold.activeDash, 2);
  assert.equal(tHold.s2TitleOpacity, 1);
  assert.equal(tHold.arrowsOpacity, 1);
  tHold.labelOpacities.forEach((op) => assert.equal(op, 1));
  tHold.labelLinePcts.forEach((pct) => assert.equal(pct, 1));

  const tEnd = getUiTimings(0.95);
  assert.equal(tEnd.s2TitleOpacity, 0);
  assert.equal(tEnd.dashesOpacity, 0);
  assert.equal(tEnd.s3Opacity, 1);
  tEnd.tagOpacities.forEach((op) => assert.equal(op, 1));
  assert.equal(easeInOutCubic(0.5), 0.5);
});

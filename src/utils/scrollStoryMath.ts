export type ClipKey = 'A' | 'B' | 'C';

export interface FilmState {
  clip: ClipKey;
  timeSec: number;
  seamClip?: ClipKey;
  seamTimeSec?: number;
  seamAlpha: number;
}

export interface DesktopPlacement {
  fw: number;
  fh: number;
  x: number;
  y: number;
  k2: number;
  land: number;
  plateAlpha: number;
  plateW: number;
  plateH: number;
  plateX: number;
  plateY: number;
  drawX: number;
  drawY: number;
  drawW: number;
  drawH: number;
  useEllipticalMask: boolean;
  maskScale: number;
}

export interface MobilePlacement {
  fw: number;
  fh: number;
  x: number;
  y: number;
  land: number;
  plateAlpha: number;
  plateW: number;
  plateH: number;
  plateX: number;
  plateY: number;
  drawX: number;
  drawY: number;
  drawW: number;
  drawH: number;
  useEllipticalMask: boolean;
  maskScale: number;
}

export interface UiTimings {
  s1Opacity: number;
  s1TranslateYMultiplier: number;
  s2TitleOpacity: number;
  s2TitleOffsetMultiplier: number;
  s2TitleScrollOutYFactor: number;
  labelOpacities: number[];
  labelLinePcts: number[];
  arrowsOpacity: number;
  activeDash: 1 | 2;
  dashesOpacity: number;
  s3Opacity: number;
  s3TranslateYMultiplier: number;
  tagOpacities: number[];
  tagTranslateYPx: number[];
}

export const FPS = 25;

export function clamp(v: number, min = 0, max = 1): number {
  return v < min ? min : v > max ? max : v;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function seg(v: number, a: number, b: number): number {
  if (b === a) return v >= b ? 1 : 0;
  return clamp((v - a) / (b - a), 0, 1);
}

export function smoothstep(t: number): number {
  const c = clamp(t);
  return c * c * (3 - 2 * c);
}

export function easeInOutCubic(t: number): number {
  const c = clamp(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function easeOutCubic(t: number): number {
  const c = clamp(t);
  return 1 - Math.pow(1 - c, 3);
}

/**
 * Maps normalized scroll progress s in [0, 1] and intro elapsed time
 * into exact clip & timestamp according to Ember & Bun Section 8 specification.
 */
export function getFilmState(
  s: number,
  introElapsedSec: number,
  introDone: boolean
): FilmState {
  const clampedS = clamp(s);

  if (clampedS <= 0) {
    const t = introDone ? 4.24 : Math.min(4.24, Math.max(0, introElapsedSec));
    return { clip: 'A', timeSec: t, seamAlpha: 0 };
  }

  if (clampedS <= 0.30) {
    const u = seg(clampedS, 0, 0.30);
    const t = lerp(0, 2.0, u);
    const seamAlpha = t < 0.5 ? 1 - smoothstep(t / 0.5) : 0;
    return {
      clip: 'B',
      timeSec: t,
      seamClip: seamAlpha > 0 ? 'A' : undefined,
      seamTimeSec: seamAlpha > 0 ? 4.24 : undefined,
      seamAlpha,
    };
  }

  if (clampedS <= 0.40) {
    const u = easeOutCubic(seg(clampedS, 0.30, 0.40));
    const t = lerp(2.0, 4.2, u);
    return { clip: 'B', timeSec: t, seamAlpha: 0 };
  }

  if (clampedS <= 0.55) {
    return { clip: 'B', timeSec: 4.2, seamAlpha: 0 };
  }

  if (clampedS <= 0.75) {
    const u = seg(clampedS, 0.55, 0.75);
    const t = lerp(0, 3.3, u);
    const seamAlpha = t < 0.5 ? 1 - smoothstep(t / 0.5) : 0;
    return {
      clip: 'C',
      timeSec: t,
      seamClip: seamAlpha > 0 ? 'B' : undefined,
      seamTimeSec: seamAlpha > 0 ? 4.2 : undefined,
      seamAlpha,
    };
  }

  // s > 0.75: Clip C held strictly at 3.3 s (dripping burger, never un-pours)
  return { clip: 'C', timeSec: 3.3, seamAlpha: 0 };
}

/**
 * Computes exact desktop placement in the 1440 x 810 frame (Section 8).
 */
export function getDesktopPlacement(
  s: number,
  W: number,
  H: number,
  u: number
): DesktopPlacement {
  const k2 = easeInOutCubic(seg(s, 0.02, 0.14));
  const fw = lerp(1394, 1477, k2) * u;
  const fh = fw * (9 / 16);
  const y = H / 2 + lerp(-431, -374, k2) * u;
  const x = W / 2 + lerp(4, -16, k2) * u - lerp(0.492, 0.48, k2) * fw;

  const plateW = 1440 * u;
  const plateH = 810 * u;
  const plateX = (W - plateW) / 2;
  const plateY = H / 2 - 405 * u;
  const plateAlpha = smoothstep(seg(s, 0.765, 0.845));

  const land = easeInOutCubic(seg(s, 0.75, 0.85));

  if (land <= 0) {
    return {
      fw,
      fh,
      x,
      y,
      k2,
      land: 0,
      plateAlpha,
      plateW,
      plateH,
      plateX,
      plateY,
      drawX: x,
      drawY: y,
      drawW: fw,
      drawH: fh,
      useEllipticalMask: false,
      maskScale: 3,
    };
  }

  // Landing on the TRUFFLE plinth (x = 0.4155 of plate width)
  const startCx = x + 0.493 * fw;
  const startCy = y + 0.53 * fh;
  const targetScaleK = (0.151 * plateW) / (0.346 * fw);
  const targetCx = plateX + 0.4155 * plateW;
  const targetCy = plateY + 0.808 * plateH - (0.833 - 0.53) * fh * targetScaleK;

  const scale = lerp(1, targetScaleK, land);
  const cx = lerp(startCx, targetCx, land);
  const cy = lerp(startCy, targetCy, land);

  const drawW = fw * scale;
  const drawH = fh * scale;
  const drawX = cx - 0.493 * drawW;
  const drawY = cy - 0.53 * drawH;

  const maskProgress = clamp(land * 3);
  const maskScale = lerp(3, 1, maskProgress);

  return {
    fw,
    fh,
    x,
    y,
    k2,
    land,
    plateAlpha,
    plateW,
    plateH,
    plateX,
    plateY,
    drawX,
    drawY,
    drawW,
    drawH,
    useEllipticalMask: true,
    maskScale,
  };
}

/**
 * Computes mobile (width <= 820px) placement per Section 10.
 */
export function getMobilePlacement(
  s: number,
  W: number,
  H: number,
  copyBottomPx = 220
): MobilePlacement {
  const k2 = easeInOutCubic(seg(s, 0.02, 0.14));
  const fw = 2.2 * W;
  const fh = fw * (9 / 16);
  const cx = lerp(0.5 * W, 0.385 * W, k2);
  const cy = lerp(0.5 * H, 0.53 * H, k2);
  const x = cx - 0.485 * fw;
  const y = cy - 0.5 * fh;

  const plateW = 1.04 * W;
  const plateH = plateW * (9 / 16);
  const plateX = (W - plateW) / 2;
  const spaceTop = copyBottomPx + 24;
  const spaceBottom = H - 70;
  const availMid = (spaceTop + spaceBottom) / 2;
  const plateY = availMid - plateH / 2;
  const plateAlpha = smoothstep(seg(s, 0.765, 0.845));

  const land = easeInOutCubic(seg(s, 0.75, 0.85));

  if (land <= 0) {
    return {
      fw,
      fh,
      x,
      y,
      land: 0,
      plateAlpha,
      plateW,
      plateH,
      plateX,
      plateY,
      drawX: x,
      drawY: y,
      drawW: fw,
      drawH: fh,
      useEllipticalMask: false,
      maskScale: 3,
    };
  }

  const startCx = x + 0.493 * fw;
  const startCy = y + 0.53 * fh;
  const targetScaleK = (0.151 * plateW) / (0.346 * fw);
  const targetCx = plateX + 0.4155 * plateW;
  const targetCy = plateY + 0.808 * plateH - (0.833 - 0.53) * fh * targetScaleK;

  const scale = lerp(1, targetScaleK, land);
  const curCx = lerp(startCx, targetCx, land);
  const curCy = lerp(startCy, targetCy, land);

  const drawW = fw * scale;
  const drawH = fh * scale;
  const drawX = curCx - 0.493 * drawW;
  const drawY = curCy - 0.53 * drawH;

  const maskProgress = clamp(land * 3);
  const maskScale = lerp(3, 1, maskProgress);

  return {
    fw,
    fh,
    x,
    y,
    land,
    plateAlpha,
    plateW,
    plateH,
    plateX,
    plateY,
    drawX,
    drawY,
    drawW,
    drawH,
    useEllipticalMask: true,
    maskScale,
  };
}

/**
 * Computes exact UI opacities, offsets, leader-line growths, and dash states (Section 9).
 */
export function getUiTimings(s: number): UiTimings {
  const s1Opacity = 1 - smoothstep(seg(s, 0.02, 0.085));
  const s1TranslateYMultiplier = -seg(s, 0, 0.1) * 60;

  const s2In = smoothstep(seg(s, 0.06, 0.12));
  const s2Out = 1 - smoothstep(seg(s, 0.60, 0.72));
  const s2TitleOpacity = s2In * s2Out;
  const s2TitleOffsetMultiplier = (1 - easeOutCubic(seg(s, 0.06, 0.13))) * 26;
  const s2TitleScrollOutYFactor = -easeInOutCubic(seg(s, 0.60, 0.72)) * 0.28;

  const labelOpacities: number[] = [];
  const labelLinePcts: number[] = [];
  const labelsOut = 1 - smoothstep(seg(s, 0.555, 0.585));

  for (let i = 0; i < 4; i++) {
    const inStart = 0.36 + 0.012 * i;
    const inEnd = 0.40 + 0.012 * i;
    const inProg = seg(s, inStart, inEnd);
    labelOpacities.push(smoothstep(inProg) * labelsOut);
    labelLinePcts.push(lerp(0.2, 1.0, easeOutCubic(inProg)));
  }

  const arrowsOpacity =
    smoothstep(seg(s, 0.10, 0.14)) * (1 - smoothstep(seg(s, 0.58, 0.66)));

  const activeDash: 1 | 2 = s < 0.08 ? 1 : 2;
  const dashesOpacity = 1 - smoothstep(seg(s, 0.68, 0.76));

  const s3Opacity = smoothstep(seg(s, 0.80, 0.88));
  const s3TranslateYMultiplier = (1 - easeOutCubic(seg(s, 0.80, 0.88))) * 30;

  const tagOpacities: number[] = [];
  const tagTranslateYPx: number[] = [];
  for (let i = 0; i < 6; i++) {
    const prog = seg(s, 0.83 + 0.01 * i, 0.89 + 0.01 * i);
    tagOpacities.push(smoothstep(prog));
    tagTranslateYPx.push((1 - easeOutCubic(prog)) * 10);
  }

  return {
    s1Opacity,
    s1TranslateYMultiplier,
    s2TitleOpacity,
    s2TitleOffsetMultiplier,
    s2TitleScrollOutYFactor,
    labelOpacities,
    labelLinePcts,
    arrowsOpacity,
    activeDash,
    dashesOpacity,
    s3Opacity,
    s3TranslateYMultiplier,
    tagOpacities,
    tagTranslateYPx,
  };
}

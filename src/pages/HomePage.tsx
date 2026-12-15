import React, { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { Box, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ASSETS } from '../utils/catalogLogic';
import {
  getDesktopPlacement,
  getFilmState,
  getMobilePlacement,
  getUiTimings,
} from '../utils/scrollStoryMath';
import { FilmCache } from '../components/ScrollStory/filmDecoder';

const LABELS = [
  { text: 'BRIOCHE', startX: 874, y: 239, mX: 0.612, mY: 0.232 },
  { text: 'MOLHO DA CASA', startX: 866, y: 335, mX: 0.595, mY: 0.357 },
  { text: 'DUPLO SMASH', startX: 898, y: 531, mX: 0.617, mY: 0.598 },
  { text: 'PICLES', startX: 866, y: 623, mX: 0.598, mY: 0.71 },
];

const PLATE_TAGS = [
  { text: 'CLÁSSICO', slug: 'classic', x: 0.0993, y: 0.479 },
  { text: 'BACON', slug: 'bacon', x: 0.268, y: 0.421 },
  { text: 'TRUFADO', slug: 'truffle', x: 0.4174, y: 0.495 },
  { text: 'FRANGO', slug: 'chicken', x: 0.568, y: 0.321 },
  { text: 'FOGO', slug: 'fire', x: 0.72, y: 0.509 },
  { text: 'JARDIM', slug: 'garden', x: 0.8917, y: 0.396 },
];

function drawSourceWithTopStretch(
  ctx: CanvasRenderingContext2D,
  source: ImageBitmap | HTMLImageElement | HTMLVideoElement,
  srcW: number,
  srcH: number,
  x: number,
  y: number,
  w: number,
  h: number,
  alpha = 1
) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(source, x, y, w, h);

  // Estica as 2 linhas superiores até y=0 quando o quadro começa abaixo do topo
  if (y > 0 && srcH > 0) {
    const stripSrcH = (2 / 900) * srcH;
    ctx.drawImage(source, 0, 0, srcW, stripSrcH, x, 0, w, y + 1);
  }
  ctx.restore();
}

export function HomePage() {
  const { navigate, setCartDrawerOpen, cartSummary } = useStore();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const plateRef = useRef<HTMLImageElement | null>(null);
  const u1Ref = useRef<HTMLDivElement | null>(null);
  const s1aRef = useRef<HTMLDivElement | null>(null);
  const s1bRef = useRef<HTMLDivElement | null>(null);
  const s2tRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const labelLineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const arrowPrevRef = useRef<HTMLButtonElement | null>(null);
  const arrowNextRef = useRef<HTMLButtonElement | null>(null);
  const dashRowRef = useRef<HTMLDivElement | null>(null);
  const dashRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const s3tRef = useRef<HTMLDivElement | null>(null);
  const tagRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const bottomActionsRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 820 : false
  );

  useEffect(() => {
    const updateViewportVars = () => {
      const W = window.innerWidth;
      const H = window.innerHeight;
      const mobile = W <= 820;
      setIsMobile(mobile);
      const u = mobile ? 1 : Math.min(W / 1440, H / 810);
      document.documentElement.style.setProperty('--u', `${u}px`);
    };

    updateViewportVars();
    window.addEventListener('resize', updateViewportVars);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const reveals = Array.from(document.querySelectorAll<HTMLElement>('.reveal'));
    let revealed = false;
    const runReveal = () => {
      if (revealed) return;
      revealed = true;
      reveals.forEach((el, i) => {
        if (reducedMotion) {
          el.style.opacity = '1';
          el.style.transform = 'none';
          return;
        }
        el.animate(
          [
            { opacity: 0, transform: 'translateY(16px)' },
            { opacity: 1, transform: 'none' },
          ],
          {
            duration: 1000,
            delay: 150 + 80 * i,
            easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
            fill: 'forwards',
          }
        );
      });
    };

    document.fonts?.ready.then(runReveal).catch(runReveal);
    const revealFailsafe = window.setTimeout(runReveal, 2600);

    const startStillImg = new Image();
    startStillImg.crossOrigin = 'anonymous';
    startStillImg.src = ASSETS.startStill;

    const film = new FilmCache();
    let introStartedAt: number | null = null;
    let introDone = reducedMotion;

    film.start().then(() => {
      if (!reducedMotion && introStartedAt === null) {
        introStartedAt = performance.now();
      }
    });

    const lenis = new Lenis({
      duration: 1.35,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    const maskCanvas = document.createElement('canvas');
    const maskCtx = maskCanvas.getContext('2d');

    let lastScrollY = window.scrollY;
    let scrollDir = 1;
    let rafId = 0;

    const renderFrame = (now: number) => {
      lenis.raf(now);

      const W = window.innerWidth;
      const H = window.innerHeight;
      const mobile = W <= 820;
      const u = mobile ? 1 : Math.min(W / 1440, H / 810);

      const maxScroll = (mobile ? 5.2 : 6) * H;
      const curScrollY = window.scrollY;
      if (curScrollY !== lastScrollY) {
        scrollDir = curScrollY > lastScrollY ? 1 : -1;
        lastScrollY = curScrollY;
      }

      const s = maxScroll > 0 ? Math.min(1, Math.max(0, curScrollY / maxScroll)) : 0;
      if (s > 0.001) {
        introDone = true;
      }

      const introElapsed =
        introStartedAt !== null ? (now - introStartedAt) / 1000 : 0;
      if (introElapsed >= 4.24) {
        introDone = true;
      }

      const filmState = getFilmState(s, introElapsed, introDone);
      const copyBottomPx = s3tRef.current
        ? s3tRef.current.getBoundingClientRect().bottom
        : 220;
      const place = mobile
        ? getMobilePlacement(s, W, H, copyBottomPx)
        : getDesktopPlacement(s, W, H, u);

      const plateEl = plateRef.current;
      if (plateEl) {
        plateEl.style.width = `${place.plateW}px`;
        plateEl.style.height = `${place.plateH}px`;
        plateEl.style.left = `${place.plateX}px`;
        plateEl.style.top = `${place.plateY}px`;
        plateEl.style.opacity = `${place.plateAlpha}`;
        plateEl.style.visibility = place.plateAlpha <= 0.002 ? 'hidden' : 'visible';
      }

      const cv = canvasRef.current;
      if (cv) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const targetW = Math.round(W * dpr);
        const targetH = Math.round(H * dpr);
        if (cv.width !== targetW || cv.height !== targetH) {
          cv.width = targetW;
          cv.height = targetH;
        }
        const ctx = cv.getContext('2d');
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

          if (place.plateAlpha > 0.001) {
            ctx.clearRect(0, 0, W, H);
          } else {
            ctx.fillStyle = '#110E09';
            ctx.fillRect(0, 0, W, H);
          }

          const frameSet = film.getFrameForTime(
            filmState.clip,
            filmState.timeSec,
            scrollDir
          );

          const drawInto = (targetCtx: CanvasRenderingContext2D, dx: number, dy: number, dw: number, dh: number) => {
            if (frameSet.cur) {
              drawSourceWithTopStretch(
                targetCtx,
                frameSet.cur,
                frameSet.cur.width,
                frameSet.cur.height,
                dx,
                dy,
                dw,
                dh,
                1
              );
              if (frameSet.next && frameSet.frac > 0.01) {
                drawSourceWithTopStretch(
                  targetCtx,
                  frameSet.next,
                  frameSet.next.width,
                  frameSet.next.height,
                  dx,
                  dy,
                  dw,
                  dh,
                  frameSet.frac
                );
              }
            } else if (frameSet.fallbackVideo) {
              const v = frameSet.fallbackVideo;
              drawSourceWithTopStretch(
                targetCtx,
                v,
                v.videoWidth || 1920,
                v.videoHeight || 1080,
                dx,
                dy,
                dw,
                dh,
                1
              );
            } else if (startStillImg.complete && startStillImg.naturalWidth > 0) {
              drawSourceWithTopStretch(
                targetCtx,
                startStillImg,
                startStillImg.naturalWidth,
                startStillImg.naturalHeight,
                dx,
                dy,
                dw,
                dh,
                1
              );
            }

            if (
              filmState.seamAlpha > 0.01 &&
              filmState.seamClip &&
              typeof filmState.seamTimeSec === 'number'
            ) {
              const seamIdx = Math.round(filmState.seamTimeSec * 25);
              const seamBmp = film.getBitmapOrPrevious(filmState.seamClip, seamIdx);
              if (seamBmp) {
                drawSourceWithTopStretch(
                  targetCtx,
                  seamBmp,
                  seamBmp.width,
                  seamBmp.height,
                  dx,
                  dy,
                  dw,
                  dh,
                  filmState.seamAlpha
                );
              }
            }
          };

          if (place.useEllipticalMask && maskCtx) {
            if (maskCanvas.width !== targetW || maskCanvas.height !== targetH) {
              maskCanvas.width = targetW;
              maskCanvas.height = targetH;
            }
            maskCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
            maskCtx.clearRect(0, 0, W, H);
            drawInto(maskCtx, place.drawX, place.drawY, place.drawW, place.drawH);

            const mcx = place.drawX + 0.493 * place.drawW;
            const mcy = place.drawY + 0.53 * place.drawH;
            const rx = 0.2 * place.drawW * place.maskScale;
            const ry = 0.36 * place.drawH * place.maskScale;

            maskCtx.save();
            maskCtx.globalCompositeOperation = 'destination-in';
            maskCtx.translate(mcx, mcy);
            maskCtx.scale(rx, ry);
            const grad = maskCtx.createRadialGradient(0, 0, 0, 0, 0, 1);
            grad.addColorStop(0, 'rgba(0,0,0,1)');
            grad.addColorStop(0.8, 'rgba(0,0,0,1)');
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            maskCtx.fillStyle = grad;
            maskCtx.beginPath();
            maskCtx.arc(0, 0, 1, 0, Math.PI * 2);
            maskCtx.fill();
            maskCtx.restore();

            ctx.drawImage(maskCanvas, 0, 0, W, H);
          } else {
            drawInto(ctx, place.drawX, place.drawY, place.drawW, place.drawH);

            const feather = Math.max(40, 0.04 * place.drawW);
            const fx = place.drawX;
            const fy = place.drawY;
            const fw = place.drawW;
            const fh = place.drawH;

            if (fx > 0) {
              ctx.fillStyle = '#110E09';
              ctx.fillRect(0, 0, fx + 1, H);
            }
            const leftGrad = ctx.createLinearGradient(fx, 0, fx + feather, 0);
            leftGrad.addColorStop(0, '#110E09');
            leftGrad.addColorStop(1, 'rgba(17,14,9,0)');
            ctx.fillStyle = leftGrad;
            ctx.fillRect(fx, 0, feather, H);

            const rightEdge = fx + fw;
            if (rightEdge < W) {
              ctx.fillStyle = '#110E09';
              ctx.fillRect(rightEdge - 1, 0, W - rightEdge + 2, H);
            }
            const rightGrad = ctx.createLinearGradient(rightEdge - feather, 0, rightEdge, 0);
            rightGrad.addColorStop(0, 'rgba(17,14,9,0)');
            rightGrad.addColorStop(1, '#110E09');
            ctx.fillStyle = rightGrad;
            ctx.fillRect(rightEdge - feather, 0, feather, H);

            const bottomEdge = fy + fh;
            if (bottomEdge < H) {
              ctx.fillStyle = '#110E09';
              ctx.fillRect(0, bottomEdge - 1, W, H - bottomEdge + 2);
            }
            const bottomGrad = ctx.createLinearGradient(0, bottomEdge - feather, 0, bottomEdge);
            bottomGrad.addColorStop(0, 'rgba(17,14,9,0)');
            bottomGrad.addColorStop(1, '#110E09');
            ctx.fillStyle = bottomGrad;
            ctx.fillRect(0, bottomEdge - feather, W, feather);
          }
        }
      }

      const ui = getUiTimings(s);

      if (u1Ref.current) {
        u1Ref.current.style.opacity = `${ui.s1Opacity}`;
        u1Ref.current.style.visibility = ui.s1Opacity <= 0.002 ? 'hidden' : 'visible';
        u1Ref.current.style.transform = `translateY(${ui.s1TranslateYMultiplier * u}px)`;
      }

      if (s2tRef.current) {
        s2tRef.current.style.opacity = `${ui.s2TitleOpacity}`;
        s2tRef.current.style.visibility = ui.s2TitleOpacity <= 0.002 ? 'hidden' : 'visible';
        const ty = ui.s2TitleOffsetMultiplier * u + ui.s2TitleScrollOutYFactor * H;
        s2tRef.current.style.transform = `translate(-50%, ${ty}px)`;
      }

      LABELS.forEach((lab, i) => {
        const el = labelRefs.current[i];
        const line = labelLineRefs.current[i];
        if (!el || !line) return;
        const op = ui.labelOpacities[i];
        el.style.opacity = `${op}`;
        el.style.visibility = op <= 0.002 ? 'hidden' : 'visible';

        if (mobile) {
          const lineStartX = place.drawX + lab.mX * place.drawW + 7;
          const lineEndX = 0.655 * W;
          const fullLen = Math.max(16, lineEndX - lineStartX);
          const curLen = fullLen * ui.labelLinePcts[i];
          const cy = place.drawY + lab.mY * place.drawH;
          el.style.left = `${lineEndX - curLen}px`;
          el.style.top = `${cy}px`;
          el.style.transform = 'translateY(-50%)';
          line.style.width = `${curLen}px`;
        } else {
          const endX = W / 2 + 240 * u;
          const startX = W / 2 + (lab.startX - 720) * u;
          const fullLen = endX - startX;
          const curLen = fullLen * ui.labelLinePcts[i];
          const cy = H / 2 + (lab.y - 405) * u;
          el.style.left = `${endX - curLen}px`;
          el.style.top = `${cy}px`;
          el.style.transform = 'translateY(-50%)';
          line.style.width = `${curLen}px`;
        }
      });

      [arrowPrevRef.current, arrowNextRef.current].forEach((btn) => {
        if (!btn) return;
        btn.style.opacity = `${ui.arrowsOpacity}`;
        btn.style.visibility = ui.arrowsOpacity <= 0.002 ? 'hidden' : 'visible';
      });

      if (dashRowRef.current) {
        dashRowRef.current.style.opacity = `${ui.dashesOpacity}`;
        dashRowRef.current.style.visibility = ui.dashesOpacity <= 0.002 ? 'hidden' : 'visible';
      }
      dashRefs.current.forEach((d, i) => {
        if (!d) return;
        const isActive = ui.activeDash === i + 1;
        d.style.backgroundColor = isActive ? 'var(--mus)' : 'rgba(246, 238, 220, 0.85)';
      });

      if (s3tRef.current) {
        s3tRef.current.style.opacity = `${ui.s3Opacity}`;
        s3tRef.current.style.visibility = ui.s3Opacity <= 0.002 ? 'hidden' : 'visible';
        s3tRef.current.style.transform = `translateY(${ui.s3TranslateYMultiplier * u}px)`;
      }

      if (bottomActionsRef.current) {
        const baOp = ui.s3Opacity;
        bottomActionsRef.current.style.opacity = `${baOp}`;
        bottomActionsRef.current.style.visibility = baOp <= 0.002 ? 'hidden' : 'visible';
      }

      PLATE_TAGS.forEach((tag, i) => {
        const btn = tagRefs.current[i];
        if (!btn) return;
        const op = ui.tagOpacities[i];
        btn.style.opacity = `${op}`;
        btn.style.visibility = op <= 0.002 ? 'hidden' : 'visible';
        const tx = place.plateX + tag.x * place.plateW;
        const ty = place.plateY + tag.y * place.plateH;
        btn.style.left = `${tx}px`;
        btn.style.top = `${ty}px`;
        btn.style.transform = `translate(-50%, calc(-50% + ${ui.tagTranslateYPx[i]}px))`;
      });

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(revealFailsafe);
      window.removeEventListener('resize', updateViewportVars);
      lenis.destroy();
      lenisRef.current = null;
      film.dispose();
    };
  }, []);

  const scrollToProgress = (targetS: number, durationSec = 1.2) => {
    const H = window.innerHeight;
    const maxScroll = (isMobile ? 5.2 : 6) * H;
    const targetY = targetS * maxScroll;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, { duration: durationSec });
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  };

  return (
    <main
      id="story"
      data-testid="scroll-story"
      className="relative w-full bg-[#110E09]"
      style={{
        height: isMobile ? 'calc(100svh + 5.2 * 100svh)' : 'calc(100svh + 6 * 100svh)',
      }}
    >
      <div
        id="stage"
        className="sticky top-0 w-full h-[100svh] overflow-hidden bg-[#110E09]"
      >
        {/* Camada 1: Vitrine dos seis burgers */}
        <img
          ref={plateRef}
          id="plate"
          src={ASSETS.lineupPlate}
          alt="Seis hambúrgueres artesanais da Ember & Bun alinhados em pedestais de pedra escura"
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
          className="absolute pointer-events-none select-none object-cover"
          style={{ opacity: 0, visibility: 'hidden' }}
        />

        {/* Camada 2: Canvas cinematográfico */}
        <canvas
          ref={canvasRef}
          id="cv"
          data-testid="story-canvas"
          className="absolute inset-0 w-full h-full block pointer-events-none"
        />

        {/* Camada 3a: Seção 1 */}
        <div
          ref={u1Ref}
          id="u1"
          className="ui absolute inset-0 pointer-events-none"
        >
          {/* Bloco esquerdo #s1a */}
          <div
            id="s1a"
            className="absolute max-[820px]:!left-[22px] max-[820px]:!top-[84px]"
            style={{
              left: 'calc(50vw + (74 - 720) * var(--u))',
              top: 'calc(50vh + (218 - 405) * var(--u))',
            }}
          >
            <div className="reveal eb-eyebrow" style={{ opacity: 0 }}>
              SEÇÃO 1 — O BURGER
            </div>
            <h1
              className="reveal eb-headline m-0 max-[820px]:!mt-[14px]"
              style={{
                opacity: 0,
                marginTop: 'calc(26 * var(--u))',
                fontSize: isMobile ? undefined : 'calc(52.5 * var(--u))',
                lineHeight: isMobile ? undefined : 1.067,
              }}
            >
              Burgers,
              <br />
              montados uma
              <br />
              camada por vez.
            </h1>
            <button
              type="button"
              onClick={() => {
                if (cartSummary.itemCount > 0) setCartDrawerOpen(true);
                else navigate('/burgers');
              }}
              className="reveal eb-pill-btn pointer-events-auto hidden min-[821px]:inline-flex"
              style={{
                opacity: 0,
                marginTop: 'calc(22 * var(--u))',
                padding: '0 calc(30 * var(--u)) 0 calc(29 * var(--u))',
                gap: 'calc(22 * var(--u))',
              }}
            >
              <span>PEÇA AGORA</span>
              <svg
                viewBox="0 0 22 12"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                style={{ width: 'calc(22 * var(--u))', height: 'calc(12 * var(--u))' }}
                aria-hidden="true"
              >
                <path d="M0 6h20M15 1l5 5-5 5" />
              </svg>
            </button>
          </div>

          {/* Bloco direito #s1b */}
          <div
            id="s1b"
            className="absolute max-[820px]:!left-[22px] max-[820px]:!top-auto max-[820px]:!bottom-[70px]"
            style={{
              left: 'calc(50vw + (988 - 720) * var(--u))',
              top: 'calc(50vh + (255 - 405) * var(--u))',
            }}
          >
            <h2
              className="reveal eb-headline m-0 hidden min-[821px]:block"
              style={{
                opacity: 0,
                fontSize: 'calc(52.5 * var(--u))',
                lineHeight: 1.067,
                letterSpacing: '0.088em',
              }}
            >
              Prensado
              <br />
              na hora.
            </h2>
            <p
              className="reveal eb-body m-0 max-[820px]:!max-w-[330px] max-[820px]:!w-auto max-[820px]:!mt-0"
              style={{
                opacity: 0,
                marginTop: 'calc(20 * var(--u))',
                width: 'calc(380 * var(--u))',
              }}
            >
              Carne fresca, ingredientes reais,
              <br />
              montados com precisão e
              <br />
              prensados na chapa para o
              <br />
              máximo sabor em cada mordida.
            </p>
            <button
              type="button"
              onClick={() => navigate('/burgers')}
              className="eb-pill-btn pointer-events-auto inline-flex min-[821px]:hidden mt-[16px]"
            >
              <span>PEÇA AGORA</span>
              <svg
                viewBox="0 0 22 12"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                className="w-[18px] h-[10px]"
                aria-hidden="true"
              >
                <path d="M0 6h20M15 1l5 5-5 5" />
              </svg>
            </button>
          </div>
        </div>

        {/* Camada 3b: Seção 2 */}
        <div id="u2" className="ui absolute inset-0 pointer-events-none">
          <div
            ref={s2tRef}
            id="s2t"
            className="absolute left-1/2 text-center whitespace-nowrap max-[820px]:!top-[84px]"
            style={{
              top: 'calc(50vh + (58 - 405) * var(--u))',
              opacity: 0,
              visibility: 'hidden',
            }}
          >
            <div className="eb-eyebrow">SEÇÃO 2 — A MONTAGEM</div>
            <h2
              className="eb-headline m-0 max-[820px]:!text-[clamp(22px,5.6vw,42px)] max-[820px]:!mt-[10px]"
              style={{
                marginTop: 'calc(29 * var(--u))',
                letterSpacing: isMobile ? undefined : '0.04em',
              }}
            >
              Sabor em cada camada.
            </h2>
          </div>

          {/* 4 Rótulos de Camada */}
          {LABELS.map((lab, i) => (
            <div
              key={lab.text}
              ref={(el) => {
                labelRefs.current[i] = el;
              }}
              className="lab absolute flex items-center pointer-events-none"
              style={{
                gap: isMobile ? '7px' : 'calc(12 * var(--u))',
                opacity: 0,
                visibility: 'hidden',
              }}
            >
              <span
                ref={(el) => {
                  labelLineRefs.current[i] = el;
                }}
                className="block bg-[var(--ink)] h-[1.5px] shrink-0"
              />
              <span
                className="font-sans-ui font-semibold uppercase text-[var(--ink)] whitespace-nowrap max-[820px]:!text-[10.5px]"
                style={{
                  fontSize: 'calc(18.5 * var(--u))',
                  letterSpacing: '0.15em',
                }}
              >
                {lab.text}
              </span>
            </div>
          ))}

          {/* Setas Anterior / Próximo */}
          <button
            ref={arrowPrevRef}
            type="button"
            onClick={() => scrollToProgress(0.3, 1.2)}
            aria-label="Capítulo anterior"
            className="hidden min-[821px]:block absolute pointer-events-auto bg-transparent border-0 p-0 cursor-pointer text-[var(--ink)] hover:text-[var(--mus)] transition-colors"
            style={{
              left: 'calc(28 * var(--u))',
              top: 'calc(50vh + 47 * var(--u))',
              width: 'calc(20 * var(--u))',
              height: 'calc(40 * var(--u))',
              transform: 'translateY(-50%)',
              opacity: 0,
              visibility: 'hidden',
            }}
          >
            <svg
              viewBox="0 0 26 44"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="w-full h-full"
              aria-hidden="true"
            >
              <path d="M24 2L3 22l21 20" />
            </svg>
          </button>

          <button
            ref={arrowNextRef}
            type="button"
            onClick={() => scrollToProgress(0.4, 1.2)}
            aria-label="Próximo capítulo"
            className="hidden min-[821px]:block absolute pointer-events-auto bg-transparent border-0 p-0 cursor-pointer text-[var(--ink)] hover:text-[var(--mus)] transition-colors"
            style={{
              right: 'calc(28 * var(--u))',
              top: 'calc(50vh + 47 * var(--u))',
              width: 'calc(20 * var(--u))',
              height: 'calc(40 * var(--u))',
              transform: 'translateY(-50%)',
              opacity: 0,
              visibility: 'hidden',
            }}
          >
            <svg
              viewBox="0 0 26 44"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="w-full h-full"
              aria-hidden="true"
            >
              <path d="M2 2l21 20L2 42" />
            </svg>
          </button>
        </div>

        {/* Camada 3c: Seção 3 */}
        <div id="u3" className="ui absolute inset-0 pointer-events-none">
          <div
            ref={s3tRef}
            id="s3t"
            className="absolute max-[820px]:!left-[22px] max-[820px]:!top-[84px]"
            style={{
              left: 'calc(50vw + (76 - 720) * var(--u))',
              top: 'calc(50vh + (84 - 405) * var(--u))',
              opacity: 0,
              visibility: 'hidden',
            }}
          >
            <h2
              className="eb-headline m-0"
              style={{ letterSpacing: isMobile ? undefined : '0.045em' }}
            >
              Um burger para
              <br />
              cada desejo.
            </h2>
            <p
              className="font-display italic text-[var(--ink)] m-0 max-[820px]:!text-[19px]"
              style={{
                fontSize: 'calc(31 * var(--u))',
                lineHeight: 1.2,
                marginTop: 'calc(-4 * var(--u))',
              }}
            >
              O menu da casa.
            </p>
            <button
              type="button"
              onClick={() => navigate('/burgers')}
              className="eb-pill-btn eb-pill-btn-filled pointer-events-auto max-[820px]:!mt-[14px]"
              style={{
                marginTop: isMobile ? undefined : 'calc(24 * var(--u))',
                height: isMobile ? undefined : 'calc(55 * var(--u))',
                padding: isMobile ? undefined : '0 calc(34 * var(--u))',
              }}
            >
              <span>VER O CARDÁPIO</span>
              <svg
                viewBox="0 0 22 12"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                style={{
                  width: isMobile ? '18px' : 'calc(22 * var(--u))',
                  height: isMobile ? '10px' : 'calc(12 * var(--u))',
                }}
                aria-hidden="true"
              >
                <path d="M0 6h20M15 1l5 5-5 5" />
              </svg>
            </button>
          </div>

          {/* 6 Tags Clicáveis da Vitrine */}
          {PLATE_TAGS.map((tag, i) => (
            <button
              key={tag.slug}
              ref={(el) => {
                tagRefs.current[i] = el;
              }}
              type="button"
              onClick={() => navigate(`/burgers/${tag.slug}`)}
              className="tag absolute flex flex-col items-center pointer-events-auto bg-transparent border-0 p-0 cursor-pointer group"
              style={{
                gap: isMobile ? '4px' : 'calc(8 * var(--u))',
                opacity: 0,
                visibility: 'hidden',
              }}
            >
              <span
                className="font-sans-ui font-semibold uppercase text-[var(--ink)] group-hover:text-[var(--mus)] transition-colors whitespace-nowrap max-[820px]:!text-[9.5px]"
                style={{
                  fontSize: 'calc(17 * var(--u))',
                  letterSpacing: '0.15em',
                  textIndent: '0.15em',
                }}
              >
                {tag.text}
              </span>
              <span
                className="block bg-[var(--ink)] group-hover:bg-[var(--mus)] transition-colors w-[1.5px] max-[820px]:!h-[8px]"
                style={{ height: 'calc(20 * var(--u))' }}
              />
            </button>
          ))}

          {/* Atalhos discretos no final da Seção 3 para Atelier 3D e Portfólio */}
          <div
            ref={bottomActionsRef}
            className="hidden min-[821px]:flex items-center gap-6 absolute pointer-events-auto"
            style={{
              left: 'calc(50vw + (76 - 720) * var(--u))',
              bottom: 'calc(28 * var(--u))',
              opacity: 0,
              visibility: 'hidden',
            }}
          >
            <button
              type="button"
              onClick={() => navigate('/3d-lab')}
              className="inline-flex items-center gap-2 font-sans-ui text-xs font-semibold tracking-[0.14em] uppercase text-[#E3B23C] hover:text-[#F6EEDC] transition-colors bg-transparent border-0 p-0 cursor-pointer"
            >
              <Box className="w-4 h-4" />
              <span>Abrir Atelier Burger 3D</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <span className="text-[#F6EEDC]/30" aria-hidden="true">
              ·
            </span>
            <button
              type="button"
              onClick={() => navigate('/portfolio')}
              className="font-sans-ui text-xs tracking-[0.12em] uppercase text-[#F6EEDC]/65 hover:text-[#E3B23C] transition-colors bg-transparent border-0 p-0 cursor-pointer"
            >
              Estudo de Caso IAgencia &amp; Roberto Oliveira
            </button>
          </div>
        </div>

        {/* Camada 4: Barras indicadoras */}
        <div
          ref={dashRowRef}
          id="dash"
          className="absolute left-1/2 -translate-x-1/2 flex items-center pointer-events-auto max-[820px]:!top-auto max-[820px]:!bottom-[22px] max-[820px]:!gap-[10px]"
          style={{
            top: 'calc(50vh + (793 - 405) * var(--u))',
            gap: 'calc(16 * var(--u))',
          }}
        >
          {[0, 0.35, 0.85].map((targetS, idx) => (
            <button
              key={targetS}
              type="button"
              aria-label={`Ir para a seção ${idx + 1}`}
              onClick={() => scrollToProgress(targetS, 1.2)}
              className="bg-transparent border-0 p-1 cursor-pointer"
            >
              <span
                ref={(el) => {
                  dashRefs.current[idx] = el;
                }}
                className="block h-[2.5px] max-[820px]:!w-[28px]"
                style={{
                  width: 'calc(44 * var(--u))',
                  backgroundColor:
                    idx === 0 ? 'var(--mus)' : 'rgba(246, 238, 220, 0.85)',
                  transition: 'background-color 0.4s ease',
                }}
              />
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}

import type { ClipKey } from '../../utils/scrollStoryMath';
import { FPS } from '../../utils/scrollStoryMath';
import { ASSETS } from '../../utils/catalogLogic';

const WORKER_CODE = `
importScripts("https://unpkg.com/mp4box@0.5.2/dist/mp4box.all.min.js");

function getAvcCBuffer(mp4boxfile, trackId) {
  const trak = mp4boxfile.getTrackById(trackId);
  for (const entry of trak.mdia.minf.stbl.stsd.entries) {
    const box = entry.avcC || entry.hvcC || entry.vpcC;
    if (box) {
      const stream = new DataStream(undefined, 0, DataStream.BIG_ENDIAN);
      box.write(stream);
      return new Uint8Array(stream.buffer, 8, stream.position - 8);
    }
  }
  return null;
}

self.onmessage = async (e) => {
  const { key, url } = e.data;
  try {
    const res = await fetch(url, { mode: "cors" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const buf = await res.arrayBuffer();
    buf.fileStart = 0;

    const mp4 = MP4Box.createFile();
    let totalSamples = 0;
    let decodedCount = 0;
    let extractDone = false;
    let doneSent = false;

    const canvas = new OffscreenCanvas(1600, 900);
    const ctx = canvas.getContext("2d");

    const maybeFinish = () => {
      if (!doneSent && extractDone && decodedCount >= totalSamples) {
        doneSent = true;
        self.postMessage({ type: "done", key, count: decodedCount });
      }
    };

    const decoder = new VideoDecoder({
      output: async (frame) => {
        try {
          const i = Math.round((frame.timestamp / 1e6) * 25);
          ctx.drawImage(frame, 0, 0, 1600, 900);
          frame.close();
          const blob = await canvas.convertToBlob({ type: "image/jpeg", quality: 0.9 });
          self.postMessage({ type: "frame", key, i, blob });
        } catch (err) {
          try { frame.close(); } catch (_) {}
        } finally {
          decodedCount++;
          maybeFinish();
        }
      },
      error: (err) => {
        self.postMessage({ type: "error", key, message: String(err) });
      }
    });

    mp4.onReady = async (info) => {
      const track = info.videoTracks[0];
      if (!track) {
        self.postMessage({ type: "error", key, message: "No video track" });
        return;
      }
      const desc = getAvcCBuffer(mp4, track.id);
      const config = {
        codec: track.codec,
        codedWidth: track.video.width,
        codedHeight: track.video.height
      };
      if (desc && desc.byteLength > 0) config.description = desc;

      const support = await VideoDecoder.isConfigSupported(config);
      if (!support.supported) {
        self.postMessage({ type: "error", key, message: "Codec unsupported: " + track.codec });
        return;
      }

      decoder.configure(config);
      mp4.setExtractionOptions(track.id, null, { nbSamples: 1000 });
      mp4.start();
    };

    mp4.onSamples = (id, user, samples) => {
      for (const s of samples) {
        totalSamples++;
        const chunk = new EncodedVideoChunk({
          type: s.is_sync ? "key" : "delta",
          timestamp: (s.cts * 1e6) / s.timescale,
          duration: (s.duration * 1e6) / s.timescale,
          data: s.data
        });
        decoder.decode(chunk);
      }
      extractDone = true;
      decoder.flush().then(() => {
        maybeFinish();
      }).catch(() => {
        if (!doneSent) {
          doneSent = true;
          self.postMessage({ type: "done", key, count: decodedCount });
        }
      });
    };

    mp4.appendBuffer(buf);
    mp4.flush();
  } catch (err) {
    self.postMessage({ type: "error", key, message: String(err) });
  }
};
`;

const CLIP_URLS: Record<ClipKey, string> = {
  A: ASSETS.clipA,
  B: ASSETS.clipB,
  C: ASSETS.clipC,
};

const MAX_CACHE = 60;

export class FilmCache {
  private blobs: Record<ClipKey, Map<number, Blob>> = {
    A: new Map(),
    B: new Map(),
    C: new Map(),
  };
  private bitmaps = new Map<string, ImageBitmap>();
  private inFlight = new Set<string>();
  private worker: Worker | null = null;
  private workerUrl: string | null = null;
  private fallbackVideos: Partial<Record<ClipKey, HTMLVideoElement>> = {};
  private onFrameCallback: (() => void) | null = null;

  public readonly supportsWebCodecs: boolean =
    typeof window !== 'undefined' &&
    'VideoDecoder' in window &&
    'OffscreenCanvas' in window;

  public start(onFrame?: () => void): Promise<void> {
    this.onFrameCallback = onFrame ?? null;

    if (!this.supportsWebCodecs) {
      this.initFallbackVideos();
      return Promise.resolve();
    }

    try {
      const workerBlob = new Blob([WORKER_CODE], { type: 'application/javascript' });
      this.workerUrl = URL.createObjectURL(workerBlob);
      this.worker = new Worker(this.workerUrl);
    } catch {
      this.initFallbackVideos();
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      let resolved = false;
      let startedBC = false;
      const finishClipA = () => {
        if (!resolved) {
          resolved = true;
          resolve();
        }
      };
      const startBC = () => {
        if (!startedBC) {
          startedBC = true;
          this.worker?.postMessage({ key: 'B', url: CLIP_URLS.B });
          this.worker?.postMessage({ key: 'C', url: CLIP_URLS.C });
        }
      };

      const timeoutId = window.setTimeout(() => {
        if (this.blobs.A.size === 0) {
          this.initFallbackVideos();
        }
        startBC();
        finishClipA();
      }, 15000);

      if (!this.worker) {
        window.clearTimeout(timeoutId);
        finishClipA();
        return;
      }

      this.worker.onmessage = (e: MessageEvent) => {
        const { type, key, i, blob } = e.data as {
          type: 'frame' | 'done' | 'error';
          key: ClipKey;
          i?: number;
          blob?: Blob;
        };

        if (type === 'frame' && typeof i === 'number' && blob) {
          this.blobs[key].set(i, blob);
          if (key === 'A' && this.blobs.A.size === 1) {
            this.prefetch('A', 0, 1);
          }
          if (key === 'B' && this.blobs.B.size <= 3) {
            this.prefetch('B', i, 1);
          }
          if (key === 'C' && this.blobs.C.size <= 3) {
            this.prefetch('C', i, 1);
          }
          this.onFrameCallback?.();
        } else if (type === 'done' && key === 'A') {
          window.clearTimeout(timeoutId);
          finishClipA();
          startBC();
        } else if (type === 'error') {
          this.initFallbackVideos();
          if (key === 'A') {
            window.clearTimeout(timeoutId);
            finishClipA();
          }
        }
      };

      this.worker.onerror = () => {
        window.clearTimeout(timeoutId);
        this.initFallbackVideos();
        finishClipA();
      };

      this.worker.postMessage({ key: 'A', url: CLIP_URLS.A });
    });
  }

  private initFallbackVideos() {
    (['A', 'B', 'C'] as ClipKey[]).forEach((key) => {
      if (this.fallbackVideos[key]) return;
      const vid = document.createElement('video');
      vid.crossOrigin = 'anonymous';
      vid.muted = true;
      vid.playsInline = true;
      vid.preload = 'auto';
      vid.src = CLIP_URLS[key];
      this.fallbackVideos[key] = vid;
    });
  }

  public getClipFrameCount(key: ClipKey): number {
    return this.blobs[key].size;
  }

  public prefetch(key: ClipKey, centerFrame: number, direction: number) {
    const start = direction >= 0 ? centerFrame - 3 : centerFrame - 8;
    const end = direction >= 0 ? centerFrame + 8 : centerFrame + 3;
    for (let idx = start; idx <= end; idx++) {
      if (idx < 0) continue;
      this.ensureBitmap(key, idx);
    }
  }

  private ensureBitmap(key: ClipKey, idx: number) {
    const cacheKey = `${key}:${idx}`;
    if (this.bitmaps.has(cacheKey) || this.inFlight.has(cacheKey)) return;
    const blob = this.blobs[key].get(idx);
    if (!blob) return;

    this.inFlight.add(cacheKey);
    createImageBitmap(blob)
      .then((bmp) => {
        this.inFlight.delete(cacheKey);
        if (this.bitmaps.size >= MAX_CACHE) {
          const oldestKey = this.bitmaps.keys().next().value;
          if (oldestKey) {
            const oldBmp = this.bitmaps.get(oldestKey);
            oldBmp?.close();
            this.bitmaps.delete(oldestKey);
          }
        }
        this.bitmaps.set(cacheKey, bmp);
        this.onFrameCallback?.();
      })
      .catch(() => {
        this.inFlight.delete(cacheKey);
      });
  }

  public getBitmapOrPrevious(key: ClipKey, targetIndex: number): ImageBitmap | null {
    const cacheKey = `${key}:${targetIndex}`;
    const exact = this.bitmaps.get(cacheKey);
    if (exact) {
      // Refresh LRU position
      this.bitmaps.delete(cacheKey);
      this.bitmaps.set(cacheKey, exact);
      return exact;
    }

    this.ensureBitmap(key, targetIndex);

    // Search backwards for the last decoded frame before targetIndex
    for (let i = targetIndex - 1; i >= 0; i--) {
      const k = `${key}:${i}`;
      const bmp = this.bitmaps.get(k);
      if (bmp) return bmp;
    }

    // Also try Clip A last frame if in B, or Clip B last frame if in C
    if (key === 'B') {
      const prevA = this.bitmaps.get('A:105') || this.getBitmapOrPrevious('A', 105);
      if (prevA) return prevA;
    }
    if (key === 'C') {
      const prevB = this.bitmaps.get('B:105') || this.getBitmapOrPrevious('B', 105);
      if (prevB) return prevB;
    }

    return null;
  }

  public getExactBitmap(key: ClipKey, idx: number): ImageBitmap | null {
    const k = `${key}:${idx}`;
    const bmp = this.bitmaps.get(k);
    if (bmp) return bmp;
    this.ensureBitmap(key, idx);
    return null;
  }

  public getFallbackVideo(key: ClipKey, timeSec: number): HTMLVideoElement | null {
    const vid = this.fallbackVideos[key];
    if (!vid || vid.readyState < 2) return null;
    if (Math.abs(vid.currentTime - timeSec) > 0.06 && !vid.seeking) {
      try {
        vid.currentTime = timeSec;
      } catch {
        // ignore seek error
      }
    }
    return vid;
  }

  public getFrameForTime(
    key: ClipKey,
    timeSec: number,
    direction: number
  ): {
    cur: ImageBitmap | null;
    next: ImageBitmap | null;
    frac: number;
    fallbackVideo: HTMLVideoElement | null;
  } {
    const exactFrame = Math.max(0, timeSec * FPS);
    const i = Math.floor(exactFrame);
    const frac = exactFrame - i;

    this.prefetch(key, i, direction);

    const cur = this.getBitmapOrPrevious(key, i);
    const next = frac > 0.01 ? this.getExactBitmap(key, i + 1) : null;
    const fallbackVideo = !cur ? this.getFallbackVideo(key, timeSec) : null;

    return { cur, next, frac, fallbackVideo };
  }

  public dispose() {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    if (this.workerUrl) {
      URL.revokeObjectURL(this.workerUrl);
      this.workerUrl = null;
    }
    for (const bmp of this.bitmaps.values()) {
      bmp.close();
    }
    this.bitmaps.clear();
    this.blobs.A.clear();
    this.blobs.B.clear();
    this.blobs.C.clear();
    Object.values(this.fallbackVideos).forEach((v) => {
      if (v) {
        v.src = '';
      }
    });
    this.fallbackVideos = {};
  }
}

import {DownloadError, retryResource} from '../loading/ResourceRetry';
import type { CinemaFrame } from './CinemaClock';

interface FrameCache {
  get(key: string): unknown;
  add(key: string, value: ArrayBuffer): unknown;
  remove(key: string): unknown;
}

export const cinemaCacheKey = (f: CinemaFrame): string =>
  (f.path.startsWith('assets/water45/') ? 'water' : f.path.startsWith('assets/road44/') ? 'road'
    : f.path.startsWith('assets/airport43/') ? 'airport' : 'bridge') + '-cinema-' + f.sha256.slice(0, 20);

async function download(path: string, signal: AbortSignal): Promise<ArrayBuffer> {
  const request = new AbortController();
  const cancel = () => request.abort();
  signal.addEventListener('abort', cancel, { once: true });
  const timeout = setTimeout(cancel, 45000);
  try {
    const response = await fetch(import.meta.env.BASE_URL + path, { signal: request.signal });
    if (!response.ok) throw new DownloadError(path, response.status);
    return await response.arrayBuffer();
  } catch (error) {
    if (signal.aborted || error instanceof DownloadError) throw error;
    throw new DownloadError(path);
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener('abort', cancel);
  }
}

async function yieldToBrowser(): Promise<void> {
  const scheduler = (globalThis as typeof globalThis & {
    scheduler?: { yield?: () => Promise<void> }
  }).scheduler;
  if (scheduler?.yield) await scheduler.yield();
  else await new Promise<void>(resume => setTimeout(resume, 0));
}

/** Fetch and verify in a bounded pool. Only the current scene may publish data.
 * Check the final frame early but always store frames in their original slots. */
export async function prepareCinema(
  frames: readonly CinemaFrame[], cache: FrameCache, owner: AbortController,
  publish: (index: number, buffer: ArrayBuffer) => void,
  read: typeof download = download,
): Promise<void> {
  const { signal } = owner;
  // Four network workers share two verification lanes. Each lane yields
  // before re-use, including when every source is already in the cache.
  const lanes: Promise<void>[] = [];
  let nextLane = 0;
  function verify(bytes: ArrayBuffer) {
    const lane = nextLane++ % 2;
    const previous = lanes[lane];
    const result = (async () => {
      if (previous) {
        await previous;
        if (signal.aborted) return;
        await yieldToBrowser();
      }
      if (!signal.aborted) return crypto.subtle.digest('SHA-256', bytes);
      return undefined;
    })();
    // The worker handles errors. Keep the lane tail free of buffers.
    lanes[lane] = result.then(() => {}, () => {});
    return result;
  }
  let cursor = 0;
  async function worker(): Promise<void> {
    while (!signal.aborted && cursor < frames.length) {
      const slot = cursor++;
      const index = slot === 0 ? frames.length - 1 : slot - 1;
      const frame = frames[index]!;
      const key = cinemaCacheKey(frame);
      const cached = cache.get(key);
      const bytes = cached instanceof ArrayBuffer ? cached : await retryResource(signal, () => read(frame.path, signal));
      if (signal.aborted) return;
      const digest = await verify(bytes);
      if (!digest || signal.aborted) return;
      const hash = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('');
      if (hash !== frame.sha256) {
        if (cached === bytes) cache.remove(key);
        throw new Error('El fotograma no coincide con la versión verificada: ' + frame.path);
      }
      if (cached !== bytes) cache.add(key, bytes);
      publish(index, bytes);
    }
  }
  try {
    await Promise.all(Array.from({ length: Math.min(4, frames.length) }, worker));
  } catch (error) {
    owner.abort();
    throw error;
  }
}



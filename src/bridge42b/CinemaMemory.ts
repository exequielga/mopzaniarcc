interface BinaryCache {
  get(key: string): unknown;
  remove(key: string): unknown;
}

export const IDLE_BYTES = 8 * 1024 * 1024;
export const IDLE_MS = 30_000;
interface Entry {
  users: number;
  timer?: ReturnType<typeof setTimeout>;
}
const owners = new WeakMap<BinaryCache, Map<string, Entry>>();

/** Only the current cinematic's compressed data is eligible for eviction.
 * Keep the first drawings and the final drawing first for quick restarts. */
export function retainCinema(cache: BinaryCache, keys: readonly string[]): () => void {
  const entries = owners.get(cache) ?? new Map<string, Entry>();
  owners.set(cache, entries);
  const ordered = [...new Set([...keys.slice(0, 3), ...keys.slice(-1), ...keys])];
  for (const key of ordered) {
    const entry = entries.get(key) ?? { users: 0 };
    clearTimeout(entry.timer);
    delete entry.timer;
    entry.users++;
    entries.set(key, entry);
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    let remaining = IDLE_BYTES;
    for (const key of ordered) {
      const entry = entries.get(key)!;
      if (--entry.users > 0) continue;
      const data = cache.get(key);
      if (!(data instanceof ArrayBuffer)) {
        entries.delete(key);
        continue;
      }
      if (typeof WeakRef === "undefined" || data.byteLength > remaining) {
        entries.delete(key);
        cache.remove(key);
        continue;
      }
      remaining -= data.byteLength;
      // Never keep the bytes alive through a timer after a mission switch.
      entry.timer = expire(cache, entries, key, new WeakRef(data));
    }
  };
}

function expire(cache: BinaryCache, entries: Map<string, Entry>, key: string, ref: WeakRef<ArrayBuffer>) {
  return setTimeout(() => {
    const entry = entries.get(key);
    if (!entry || entry.users) return;
    entries.delete(key);
    const bytes = ref.deref();
    if ("entries" in cache && cache.entries === null) return;
    if (bytes && cache.get(key) === bytes) cache.remove(key);
  }, IDLE_MS);
}

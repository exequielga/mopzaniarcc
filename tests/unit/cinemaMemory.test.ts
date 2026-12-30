import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { IDLE_BYTES, IDLE_MS, retainCinema } from '../../src/bridge42b/CinemaMemory';

function fixture() {
  const keys = ['a','b','c','d','e','final'];
  const data = new Map(keys.map(key => [key, new ArrayBuffer(IDLE_BYTES / 4)]));
  const cache = { get: (k:string) => data.get(k), remove: (k:string) => data.delete(k) };
  return { keys, cache, data };
}

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });

it('limits idle bytes and preserves unrelated assets', () => {
  const { keys, cache, data } = fixture();
  data.set('other', new ArrayBuffer(1));
  const release = retainCinema(cache, keys);
  vi.advanceTimersByTime(IDLE_MS * 2);
  expect(data.size).toBe(7);
  release();
  release();
  expect([...data.keys()]).toEqual(['a','b','c','final','other']);
  vi.advanceTimersByTime(IDLE_MS);
  expect([...data.keys()]).toEqual(['other']);
});

it('protects restarted and overlapping playback', () => {
  const { keys, cache, data } = fixture();
  const first = retainCinema(cache, keys);
  const second = retainCinema(cache, keys);
  first();
  expect(data.size).toBe(6);
  second();
  vi.advanceTimersByTime(IDLE_MS - 1);
  const end = retainCinema(cache, keys);
  vi.advanceTimersByTime(IDLE_MS);
  expect(data.size).toBe(4);
  end();
  vi.advanceTimersByTime(IDLE_MS);
  expect(data.size).toBe(0);
});

it('ignores missing frames and replacements after a scene change', () => {
  const { keys, cache, data } = fixture();
  data.delete('a');
  retainCinema(cache, keys)();
  const replacement = new ArrayBuffer(2);
  data.set('b', replacement);
  vi.advanceTimersByTime(IDLE_MS);
  expect(data.get('b')).toBe(replacement);
  expect(data.size).toBe(1);
});

it('does not access a destroyed Phaser cache', () => {
  const { keys, cache } = fixture();
  const phaser = { ...cache, entries: {} as object | null };
  retainCinema(phaser, keys)();
  phaser.entries = null;
  phaser.get = () => { throw new Error('Cache destroyed'); };
  vi.advanceTimersByTime(IDLE_MS);
});

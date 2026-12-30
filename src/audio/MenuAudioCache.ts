import type Phaser from 'phaser';
import type { MenuAudioConfig } from '../menu/assets';

// Canonical keys are shared with the selector, the mixer and the results screen.
// Keep menu42-* aliases local to the menu so its sound instances can be destroyed.
function sharedKey(path: string): string {
  if (path === 'assets/audio/phase05f-r2/menu.mp3') return 'pro-encourage-r5';
  const effect = /^assets\/audio\/phase05f-r2\/([a-z0-9-]+)\.wav$/.exec(path);
  return effect ? 'pro-sfx-' + effect[1] : 'menu-file:' + path;
}

export function menuAudioGroups(config: MenuAudioConfig): Map<string, string[]> {
  const groups = new Map<string, string[]>();
  function add(path: string, key: string): void {
    const keys = groups.get(path) ?? [];
    keys.push(key);
    groups.set(path, keys);
  }
  if (config.music) add(config.music.path, 'menu42-music');
  for (const [name, effect] of Object.entries(config.effects)) add(effect.path, 'menu42-sfx-' + name);
  return groups;
}

export function queueMenuAudio(scene: Phaser.Scene, config: MenuAudioConfig): void {
  for (const [path, keys] of menuAudioGroups(config)) {
    // Use the original optional key for loading so a missing track stays nonfatal.
    if (!scene.cache.audio.exists(sharedKey(path)) && !scene.cache.audio.exists(keys[0]!)) {
      scene.load.audio(keys[0]!, path);
    }
  }
}

export function bindMenuAudio(scene: Phaser.Scene, config: MenuAudioConfig): void {
  const cache = scene.cache.audio;
  for (const [path, keys] of menuAudioGroups(config)) {
    const shared = sharedKey(path);
    const buffer = cache.get(shared) ?? cache.get(keys[0]!);
    if (!buffer) continue; // A later visit can retry a missing optional recording.
    for (const key of [shared, ...keys]) if (!cache.exists(key)) cache.add(key, buffer);
  }
}

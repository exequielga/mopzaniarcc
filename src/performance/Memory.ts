import type Phaser from 'phaser';

export function resourceMemory(game: Phaser.Game) {
  const keys = game.textures.getTextureKeys();
  const seen = new Set<object>();
  let rgba = 0, audio = 0, binary = 0;
  for (const key of keys) {
    for (const source of game.textures.get(key).source) {
      const identity = source.source ?? source;
      if (seen.has(identity)) continue;
      seen.add(identity);
      rgba += source.width * source.height * 4;
    }
  }
  for (const key of game.cache.audio.getKeys()) {
    const buffer = game.cache.audio.get(key);
    if (typeof AudioBuffer !== 'undefined' && buffer instanceof AudioBuffer && !seen.has(buffer)) {
      seen.add(buffer);
      audio += buffer.length * buffer.numberOfChannels * 4;
    }
  }
  for (const key of game.cache.binary.getKeys()) {
    const item = game.cache.binary.get(key);
    const buffer = ArrayBuffer.isView(item) ? item.buffer : item;
    if (buffer instanceof ArrayBuffer && !seen.has(buffer)) {
      seen.add(buffer);
      binary += buffer.byteLength;
    }
  }
  return {textures: keys.length, rgba, audio, binary, estimatedBytes: rgba + audio + binary};
}

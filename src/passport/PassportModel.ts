import { RECOGNITIONS, type Recognition } from '../progression/RecognitionSystem';
import type { LocalProgress } from '../progression/StorageAdapter';
import { DIFFICULTIES, type DifficultyId } from '../gameplay/DifficultySystem';

const WORKS = [
  { id: 'MISSION_BRIDGE', badge: 'bridge', title: 'Puente', benefit: 'Conecta las dos orillas.' },
  { id: 'MISSION_AIRPORT', badge: 'airport', title: 'Aeropuerto', benefit: 'Acerca nuevos destinos.' },
  { id: 'MISSION_ROAD', badge: 'road', title: 'Carretera', benefit: 'Une a las familias de Chile.' },
  { id: 'MISSION_WATER', badge: 'water', title: 'Agua Potable Rural', benefit: 'Lleva agua a las comunidades.' },
] as const;
export const LEVEL_NAMES: Readonly<Record<DifficultyId, string>> = {
  explorador: 'Explorador', constructor: 'Constructor', experto: 'Experto',
};
function medal(id: string): Recognition {
  const found = RECOGNITIONS.find(item => item.id === id);
  if (!found) throw new Error('Reconocimiento no disponible: ' + id);
  return found;
}
export function buildPassport(progress: Readonly<LocalProgress>) {
  const completed = new Set(progress.completed);
  const badges = new Set(progress.badges);
  const works = WORKS.map(work => ({
    ...work,
    complete: completed.has(work.id),
    recognition: medal(work.badge),
    records: DIFFICULTIES.map(level => ({ level, score: progress.records[`${work.id}.${level}`] })),
  }));
  const count = works.filter(work => work.complete).length;
  const guardian = count === WORKS.length;
  const extras = ['explorer', 'combo', 'expert', 'master'].map(id => ({ recognition: medal(id), unlocked: badges.has(id) }));
  return {
    works, count, total: WORKS.length, guardian, guardianMedal: medal('guardian'), extras,
    collected: count + Number(guardian) + extras.filter(item => item.unlocked).length,
    medalTotal: WORKS.length + 1 + extras.length,
    record: progress.record, bestCombo: progress.bestCombo,
  };
}
/** Reuses the exact atlas layout already used by the results screen. */
export function medalArtwork(recognition: Recognition) {
  if (recognition.image) return { path: recognition.image, size: 'contain', position: 'center' };
  return {
    path: `assets/production/${recognition.texture === 'recognitions4' ? 'fase4/recognitions4' : 'fase3/recognitions'}.webp`,
    size: `${recognition.columns * 100}% 200%`,
    position: `${(recognition.index % recognition.columns) / (recognition.columns - 1) * 100}% ${Math.floor(recognition.index / recognition.columns) * 100}%`,
  };
}

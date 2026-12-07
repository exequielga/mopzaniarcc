import { buildPassport } from '../passport/PassportModel';
import type { LocalProgress } from '../progression/StorageAdapter';

/** The four verified final illustrations, not new copies or construction frames. */
const SCENES: Readonly<Record<string, string>> = {
  MISSION_BRIDGE: 'assets/bridge42b1/cinema/frame-044-1cd12b4f2a.webp',
  MISSION_AIRPORT: 'assets/airport43/scene-8d89f83e95fd92a6.webp',
  MISSION_ROAD: 'assets/road44/scene-1cabf38e35708c64.webp',
  MISSION_WATER: 'assets/water45/master.webp',
};
const BENEFITS: Readonly<Record<string, string>> = {
  MISSION_BRIDGE: '¡Ahora las personas pueden cruzar el río!',
  MISSION_AIRPORT: '¡Más destinos, más familias conectadas!',
  MISSION_ROAD: '¡Los caminos nos acercan a nuestras escuelas y familias!',
  MISSION_WATER: '¡Las comunidades tienen agua potable!',
};
export const CHAPTER_MS = 3000;
export const HERO_ATLAS = 'assets/menu42a1/hormigon-celebrate.webp';
export const HERO_ATLAS_DATA = 'assets/menu42a1/hormigon-celebrate.json';
export function buildGrandVictory(progress: Readonly<LocalProgress>) {
  const passport = buildPassport(progress);
  if (!passport.guardian) return null;
  return {
    works: passport.works.map(work => ({ ...work, scene: SCENES[work.id]!, message: BENEFITS[work.id]! })),
    guardian: passport.guardianMedal,
    total: passport.total,
    record: passport.record,
    bestCombo: passport.bestCombo,
  };
}
/** Replay is read-only; automatic presentation requires a genuinely new award. */
export function shouldCelebrateGrandVictory(progress: Readonly<LocalProgress>, constructionCompleted: boolean, unlocked: readonly string[]): boolean {
  return constructionCompleted && unlocked.includes('guardian') && progress.badges.includes('guardian') && buildGrandVictory(progress) !== null;
}
export function nextGrandChapter(index: number, total: number): number {
  return Math.min(total, Math.max(0, index + 1));
}

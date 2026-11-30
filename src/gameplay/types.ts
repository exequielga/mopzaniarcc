export const CATEGORIES = ['profesionales', 'experiencia', 'recursos', 'documentos'] as const;
export type Category = typeof CATEGORIES[number];
export type ItemKind = Category | 'banana' | 'pez' | 'calcetin' | 'lata' | 'estrella'|'power-magnet'|'power-slow'|'power-double'|'power-shield';
export const isRequirement = (kind: ItemKind): kind is Category => (CATEGORIES as readonly string[]).includes(kind);
export interface GameplayConfig {
  duration: number;
  playerSpeed: number;
  acceleration: number;
  deceleration: number;
  points: number;
  badPoints: number;
  bonusPoints: number;
  comboThresholds: readonly number[];
  breakComboOnMiss: boolean;
  targets: Record<Category, number>;
  spawnStartMs: number;
  spawnEndMs: number;
  fallSpeedStart: number;
  fallSpeedEnd: number;
  badProbability: number;
  bonusProbability: number;
  seed: number;
}
export interface SpawnEvent { id: number; kind: ItemKind; lane: number; x: number; spawnAt: number; arrivalAt: number }
export interface Basket { x: number; y: number; width: number; height: number }

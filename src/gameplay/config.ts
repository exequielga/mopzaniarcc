import type { GameplayConfig } from './types';

export function gameplayConfig(value: unknown): GameplayConfig {
  if (!value || typeof value !== 'object') throw new Error('Configuración inválida');
  const c = value as GameplayConfig;
  const numeric = ['duration', 'playerSpeed', 'acceleration', 'deceleration', 'points', 'badPoints', 'bonusPoints', 'spawnStartMs', 'spawnEndMs', 'fallSpeedStart', 'fallSpeedEnd'] as const;
  if (numeric.some(key => typeof c[key] !== 'number' || !Number.isFinite(c[key]) || c[key] <= 0)) throw new Error('Parámetro de partida inválido');
  if (!Array.isArray(c.comboThresholds) || c.comboThresholds.length !== 4 || c.comboThresholds.some((n, i) => !Number.isInteger(n) || n <= 0 || (i > 0 && n <= c.comboThresholds[i - 1]!))) throw new Error('Umbrales de combo inválidos');
  if (!c.targets || ['profesionales', 'experiencia', 'recursos', 'documentos'].some(key => !Number.isInteger(c.targets[key as keyof typeof c.targets]) || c.targets[key as keyof typeof c.targets] < 1)) throw new Error('Objetivos inválidos');
  if (![c.badProbability, c.bonusProbability].every(n => typeof n === 'number' && n >= 0 && n <= 1) || c.badProbability + c.bonusProbability > 1 || !Number.isInteger(c.seed) || typeof c.breakComboOnMiss !== 'boolean') throw new Error('Distribución inválida');
  return c;
}

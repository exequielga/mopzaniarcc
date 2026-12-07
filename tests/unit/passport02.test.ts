import { describe, expect, it } from 'vitest';
import { buildPassport, medalArtwork } from '../../src/passport/PassportModel';
import { emptyProgress } from '../../src/progression/StorageAdapter';

describe('Pasaporte: colección de solo lectura', () => {
  it('muestra cuatro obras y nueve medallas sin inventar logros', () => {
    const p = buildPassport(emptyProgress());
    expect(p.works).toHaveLength(4);
    expect(p.count).toBe(0);
    expect(p.medalTotal).toBe(9);
    expect(p.collected).toBe(0);
    expect(p.guardian).toBe(false);
    expect(p.works.every(w => w.records.every(r => r.score === undefined))).toBe(true);
  });
  it('conserva los récords de cada dificultad y diferencia cero de no jugado', () => {
    const progress = emptyProgress();
    progress.records = { 'MISSION_BRIDGE.explorador': 0, 'MISSION_BRIDGE.constructor': 5500, 'MISSION_BRIDGE.experto': 7500 };
    progress.completed = ['MISSION_BRIDGE'];
    progress.badges = ['bridge', 'explorer', 'combo'];
    const before = JSON.stringify(progress), p = buildPassport(progress);
    expect(p.count).toBe(1);
    expect(p.collected).toBe(3);
    expect(p.works[0]!.records.map(r => r.score)).toEqual([0, 5500, 7500]);
    expect(JSON.stringify(progress)).toBe(before);
  });
  it('exige las cuatro obras distintas para el reconocimiento general', () => {
    const progress = emptyProgress();
    progress.completed = ['MISSION_BRIDGE', 'MISSION_BRIDGE', 'MISSION_ROAD', 'INVALID'];
    progress.badges = ['guardian', 'airport', 'master', 'master'];
    expect(buildPassport(progress).guardian).toBe(false);
    expect(buildPassport(progress).count).toBe(2);
    expect(buildPassport(progress).collected).toBe(3);
    progress.completed = ['MISSION_BRIDGE', 'MISSION_AIRPORT', 'MISSION_ROAD', 'MISSION_WATER'];
    progress.badges = ['explorer', 'combo', 'expert', 'master'];
    expect(buildPassport(progress).guardian).toBe(true);
    expect(buildPassport(progress).collected).toBe(9);
  });
  it('reutiliza las medallas publicadas y las coordenadas de atlas', () => {
    const p = buildPassport(emptyProgress());
    expect(medalArtwork(p.works[0]!.recognition)).toEqual({path:'assets/production/fase4/recognitions4.webp',size:'300% 200%',position:'0% 0%'});
    expect(medalArtwork(p.works[1]!.recognition).path).toBe('assets/airport43/medal.webp');
    expect(medalArtwork(p.guardianMedal).position).toBe('100% 100%');
  });
});

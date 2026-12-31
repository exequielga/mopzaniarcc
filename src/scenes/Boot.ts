import {enableResourceRetry} from '../loading/ResourceRetry';
import Phaser from 'phaser';
import { CONFIG_PATH, localUrl } from '../assets';
import { preferences } from '../settings';
import { animationManifest } from '../animation/manifest';
import { gameplayConfig } from '../gameplay/config';
import { screen, ui } from '../ui';
import {initializeObjectCatalog} from '../education/ObjectCatalog';

export class Boot extends Phaser.Scene {
  private failures: string[] = [];
  constructor() { super('Boot'); }

  preload(): void {
    this.failures = [];
    screen('<section class="loading"><span>MOPZANIA</span><h1 tabindex="-1">¡PREPARANDO LA MISIÓN!</h1><progress max="1" value="0" aria-label="Carga de recursos"></progress><p>Cargando el mundo de Hormigón…</p></section>', 'loading');
    enableResourceRetry(this);
    this.load.setBaseURL(import.meta.env.BASE_URL);
    this.load.on('loaderror', (file: Phaser.Loader.File) => { if(file.type!=='audio')this.failures.push(String(file.url)); });
    this.load.on('progress', (value: number) => {
      const progress = ui.querySelector('progress');
      if (progress) progress.value = value;
    });
    if (!this.cache.json.exists('game-config')) this.load.json('game-config', CONFIG_PATH);
    if (!this.cache.json.exists('gameplay')) this.load.json('gameplay','data/gameplay.json');
    if (!this.cache.json.exists('object-catalog')) this.load.json('object-catalog','data/object-catalog.json');
    if (!this.cache.json.exists('animations')) this.load.json('animations','data/animations.json');
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.load.off('loaderror');
      this.load.off('progress');
    });
  }

  create(): void {
    const config: unknown = this.cache.json.get('game-config');
    if (!validConfig(config)) { this.cache.json.remove('game-config'); this.failures.push(localUrl(CONFIG_PATH)); }
    try { animationManifest(this.cache.json.get('animations')); } catch { this.cache.json.remove('animations'); this.failures.push(localUrl('data/animations.json')); }
    try { gameplayConfig(this.cache.json.get('gameplay')); } catch { this.cache.json.remove('gameplay'); this.failures.push(localUrl('data/gameplay.json')); }
    try { initializeObjectCatalog(this.cache.json.get('object-catalog')); } catch { this.cache.json.remove('object-catalog'); this.failures.push(localUrl('data/object-catalog.json')); }
    if (this.failures.length) this.scene.start('Error', { retryScene: 'Boot', failures: [...new Set(this.failures)] });
    else {
      this.sound.mute = !preferences.sound;
      this.scene.start('Preload');
    }
  }
}

function validConfig(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  const config = value as Record<string, unknown>;
  const numeric = ['duration', 'spawnStartMs', 'spawnEndMs', 'fallSpeedStart', 'fallSpeedEnd', 'playerSpeed', 'points', 'bonusPoints', 'comboMax', 'idleResetSeconds'];
  if (!numeric.every(key => typeof config[key] === 'number' && Number.isFinite(config[key]) && config[key] > 0)) return false;
  if (!['badProbability', 'bonusProbability'].every(key => typeof config[key] === 'number' && Number.isFinite(config[key]) && config[key] >= 0 && config[key] <= 1)) return false;
  const targets = config.targets;
  if (!targets || typeof targets !== 'object') return false;
  return ['profesionales', 'documentos', 'experiencia', 'recursos'].every(key => {
    const target = (targets as Record<string, unknown>)[key];
    return typeof target === 'number' && Number.isInteger(target) && target > 0;
  });
}


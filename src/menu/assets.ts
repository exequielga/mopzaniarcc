import { bindMenuAudio, queueMenuAudio } from '../audio/MenuAudioCache';
import { gameAudioAvailable } from '../platform/audioCapabilities';
import Phaser from 'phaser';
import source from './manifest.generated.json?raw';

export interface MenuClip { page: string; frames: string[]; fps: number; repeat: number; frameSize: [number, number] }
interface MenuFrame { key: string; page: string; visibleBounds: [number, number, number, number] }
interface MenuManifest {
  pages: { key: string; image: string; data: string; width: number; height: number }[];
  clips: Record<string, MenuClip>;
  images: Record<string, { path: string }>;
  frames: MenuFrame[];
  hormigonScale: {targetLogicalVisibleHeight:number;frameSize:[number,number];baseline:number};
}
export interface MenuAudioConfig {
  music: { path: string; title: string; author: string; license: string; source: string; licenseUrl: string; attribution: string } | null;
  effects: Record<string, { path: string }>;
}
export const menuManifest = JSON.parse(source) as MenuManifest;
export const menuUrl = (name: string): string => `${import.meta.env.BASE_URL}assets/menu42a/${name}.webp`;
export const menuAnimation = (name: string): string => `menu42-${name}`;

export function menuAudioConfig(value:unknown):MenuAudioConfig {
  const fallback:MenuAudioConfig={music:null,effects:{}};
  if(!value||typeof value!=='object')return fallback;
  const config=value as MenuAudioConfig;
  const local=(path:unknown):path is string=>typeof path==='string'&&/^assets\/[a-z0-9/_ -]+\.(ogg|mp3|wav)$/i.test(path);
  const effects=Object.fromEntries(Object.entries(config.effects??{}).filter(([,effect])=>effect&&local(effect.path)));
  return {music:config.music&&local(config.music.path)?config.music:null,effects};
}

export function loadMenu(scene: Phaser.Scene): void {
  scene.load.setBaseURL(import.meta.env.BASE_URL);
  if (!scene.textures.exists('menu42-terrace')) scene.load.image('menu42-terrace','assets/registro/terraza.webp');
  for (const page of menuManifest.pages) if (!scene.textures.exists(page.key)) scene.load.atlas(page.key, page.image, page.data);
  for (const [key, image] of Object.entries(menuManifest.images)) if (!scene.textures.exists(`menu42-${key}`)) scene.load.image(`menu42-${key}`, image.path);
  if (scene.cache.json.exists('menu42-audio')) {
    if (gameAudioAvailable) queueMenuAudio(scene, menuAudioConfig(scene.cache.json.get('menu42-audio')));
    return;
  }
  const onConfig = (_key: string, _type: string, value: unknown): void => {
    if (gameAudioAvailable) queueMenuAudio(scene, menuAudioConfig(value));
  };
  scene.load.once('filecomplete-json-menu42-audio', onConfig);
  scene.events.once('shutdown', () => scene.load.off('filecomplete-json-menu42-audio', onConfig));
  scene.load.json('menu42-audio', 'assets/menu42a/audio.json');
}

export function registerMenuAnimations(scene: Phaser.Scene): void {
  bindMenuAudio(scene, menuAudioConfig(scene.cache.json.get('menu42-audio')));
  for (const [name, clip] of Object.entries(menuManifest.clips)) if (!scene.anims.exists(menuAnimation(name))) {
    scene.anims.create({ key: menuAnimation(name), frames: clip.frames.map(frame => ({ key: clip.page, frame })), frameRate: clip.fps, repeat: clip.repeat });
  }
}

export function releaseMenu(scene: Phaser.Scene): void {
  if(scene.textures.exists('menu42-terrace'))scene.textures.remove('menu42-terrace');
  for (const name of Object.keys(menuManifest.clips)) scene.anims.remove(menuAnimation(name));
  for (const page of menuManifest.pages) scene.textures.remove(page.key);
  for (const key of Object.keys(menuManifest.images)) scene.textures.remove(`menu42-${key}`);
  const audio = scene.cache.json.get('menu42-audio') as MenuAudioConfig | undefined;
  scene.cache.audio.remove('menu42-music');
  for (const key of Object.keys(audio?.effects ?? {})) scene.cache.audio.remove(`menu42-sfx-${key}`);
  // Keep the validated manifest and shared buffers for subsequent visits.
}


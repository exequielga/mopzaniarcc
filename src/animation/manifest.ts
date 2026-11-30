import type Phaser from 'phaser';
import type { Basket } from '../gameplay/types';

export const ANIMATION_NAMES = ['idle','blink','run-start','run','run-stop','turn','catch','bonus','hit','recover','celebrate','wave','victory','encourage','review-documents','approval-stamp','start-construction','watch-construction','clap','victory-jump','trophy','powerup-activate','magnet-catch','shield-impact','super-combo','star-catch','record-celebration','mission-complete','tired-idle'] as const;
export type AnimationName = typeof ANIMATION_NAMES[number];
export interface AnimationFrame {
  key: string; atlas: number; x: number; y: number; width: number; height: number;
  basket: Basket|null; ground: number;
  pivot:{x:number;y:number};
  actionAnchor?:{x:number;y:number}|null;
  trim?:{x:number;y:number;width:number;height:number};
  badge?: { x:number;y:number;width:number;height:number;angle:number };
}
export interface AnimationManifest {
  version: number;
  frameSize: { width: number; height: number };
  baseline: number;
  pages: { key: string; path: string; width: number; height: number }[];
  clips: Record<AnimationName, { frames: string[]; fps: number; loop: boolean }>;
  frames: AnimationFrame[];
}
export function animationManifest(value: unknown): AnimationManifest {
  if (!value || typeof value !== 'object') throw new Error('Manifiesto de animación ausente');
  const m = value as AnimationManifest;
  if (m.version !== 1 || !m.frameSize || m.frameSize.width <= 0 || m.frameSize.height <= 0 || !Array.isArray(m.pages) || !m.pages.length || !Array.isArray(m.frames) || m.frames.length !== 270 || !m.clips) throw new Error('Manifiesto de animación inválido');
  const keys = new Set(m.frames.map(frame => frame.key));
  if(m.pages.some(page=>typeof page.path!=='string'||!page.path.startsWith('assets/')||page.path.includes('..')||!Number.isInteger(page.width)||!Number.isInteger(page.height)||page.width<1||page.height<1||page.width>4096||page.height>4096))throw new Error('Ruta o tamaño de atlas inválido');
  if (keys.size !== 270 || ANIMATION_NAMES.some(name => !m.clips[name]?.frames.length || m.clips[name].frames.some(key => !keys.has(key)))) throw new Error('Fotogramas de animación incompletos');
  for (const frame of m.frames) {
    const page = m.pages[frame.atlas];
    const trim=frame.trim;
    if (!page ||frame.width!==m.frameSize.width||frame.height!==m.frameSize.height||frame.ground!==m.baseline||frame.pivot?.x!==.5||frame.pivot?.y!==1|| frame.x < 0 || frame.y < 0 || frame.x + (trim?.width??frame.width) > page.width || frame.y + (trim?.height??frame.height) > page.height ||(trim&&(trim.x<0||trim.y<0||trim.x+trim.width>frame.width||trim.y+trim.height>frame.height)) || (frame.basket ? frame.basket.width<=0 : !frame.actionAnchor)) throw new Error('Encuadre de animación inválido');
  }
  return m;
}
export function registerAnimations(scene: Phaser.Scene, m: AnimationManifest): void {
  const byName = new Map(m.frames.map(frame => [frame.key, frame]));
  for (const frame of m.frames) {
    const texture = scene.textures.get(m.pages[frame.atlas]!.key);
    if (!texture.has(frame.key)){const trim=frame.trim,added=texture.add(frame.key,0,frame.x,frame.y,trim?.width??frame.width,trim?.height??frame.height);if(trim&&added)added.setTrim(frame.width,frame.height,trim.x,trim.y,trim.width,trim.height);}
    if(frame.badge&&!texture.has(`${frame.key}-badge`))texture.add(`${frame.key}-badge`,0,frame.x+frame.badge.x-(frame.trim?.x??0),frame.y+frame.badge.y-(frame.trim?.y??0),frame.badge.width,frame.badge.height);
  }
  for (const name of ANIMATION_NAMES) if (!scene.anims.exists(`hormigon-${name}`)) {
    const clip = m.clips[name];
    scene.anims.create({ key: `hormigon-${name}`, frames: clip.frames.map(key => ({ key: m.pages[byName.get(key)!.atlas]!.key, frame: key })), frameRate: clip.fps, repeat: clip.loop ? -1 : 0 });
  }
}

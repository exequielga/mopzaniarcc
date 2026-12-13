import type Phaser from 'phaser';
import { PHASE3_ART } from './phase3-art';
import { PHASE4_ART } from './phase4-art';

export interface ArtFrame { name: string; x: number; y: number; w: number; h: number }
export interface ArtAsset {
  key: string;
  label: string;
  path: string;
  width: number;
  height: number;
  frames?: readonly ArtFrame[];
}
const texture = (key: string, label: string, path: string, width: number, height: number, frames?: readonly ArtFrame[]): ArtAsset => ({
  key, label, path: `assets/${path}.webp`, width, height, ...(frames ? { frames } : {}),
});
export const COLLECTIBLES = ['profesionales', 'experiencia', 'recursos', 'documentos', 'banana', 'pez', 'calcetin', 'lata', 'estrella', 'reloj', 'escudo', 'iman'] as const;
export const LABELS = ['Profesionales', 'Experiencia', 'Capacidad económica', 'Documentación', 'Cáscara de plátano', 'Pescado', 'Calcetín', 'Lata vacía', 'Estrella', 'Reloj', 'Escudo', 'Imán'] as const;
export const ART: readonly ArtAsset[] = [
  {key:'water45-background',label:'Terreno del sistema de agua potable rural',path:'assets/water45/terrain.webp',width:1920,height:1080},
  {key:'water45-thumbnail',label:'Agua potable para la comunidad',path:'assets/water45/master.webp',width:1920,height:1080},
  {key:'road44-background',label:'Terreno de la futura carretera',path:'assets/road44/terrain.webp',width:1920,height:1080},
  {key:'road44-thumbnail',label:'Carretera entre escuela y comunidad',path:'assets/road44/master.webp',width:1920,height:1080},
  {key:'airport43-background',label:'Terreno del aeropuerto',path:'assets/airport43/terrain.webp',width:1920,height:1080},
  {key:'airport43-thumbnail',label:'Aeropuerto regional terminado',path:'assets/airport43/scene-8d89f83e95fd92a6.webp',width:1920,height:1080},
  ...PHASE4_ART,
  ...PHASE3_ART,
  texture('sky', 'Cielo y nubes', 'environments/common/sky', 1672, 941),
  texture('andes', 'Cordillera de los Andes', 'environments/bridge/andes', 1672, 941),
  texture('forest', 'Bosque nativo', 'environments/bridge/forest', 1672, 941),
  texture('river', 'Río turquesa', 'environments/bridge/river', 2172, 724),
  texture('ground', 'Superficie jugable', 'environments/bridge/ground', 1717, 916),
  texture('hormigon-hd', 'Hormigón · restauración HD', 'characters/hormigon/idle-hd', 1024, 1536),
  texture('hormigon-basket', 'Hormigón · canasto integrado', 'characters/hormigon/basket-hd', 1024, 1536),
  texture('collectibles', 'Objetos y potenciadores', 'collectibles/collectibles-atlas', 1448, 1086,
    COLLECTIBLES.map((name, i) => ({ name, x: (i % 4) * 362, y: Math.floor(i / 4) * 362, w: 362, h: 362 }))),
  texture('construction', 'Componentes independientes del puente', 'construction/bridge-kit', 1536, 1024, [
    { name: 'foundations', x: 12, y: 354, w: 488, h: 90 },
    { name: 'piers', x: 532, y: 155, w: 474, h: 288 },
    { name: 'girders', x: 1023, y: 236, w: 512, h: 98 },
    { name: 'deck', x: 7, y: 731, w: 502, h: 95 },
    { name: 'rails', x: 522, y: 726, w: 496, h: 100 },
    { name: 'crane', x: 1048, y: 524, w: 470, h: 462 },
    { name: 'crane-mast', x: 1138, y: 645, w: 107, h: 335 },
    { name: 'crane-jib', x: 1055, y: 525, w: 457, h: 168 },
    { name: 'crane-hook', x: 1360, y: 640, w: 68, h: 142 },
  ]),
  texture('props', 'Maquinaria y ambientación', 'environments/common/props-atlas', 1536, 1024, [
    { name: 'excavator', x: 5, y: 45, w: 500, h: 450 },
    { name: 'truck', x: 510, y: 135, w: 530, h: 330 },
    { name: 'barrier', x: 1052, y: 132, w: 470, h: 357 },
    { name: 'cones', x: 22, y: 600, w: 425, h: 365 },
    { name: 'materials', x: 448, y: 610, w: 536, h: 365 },
    { name: 'ferns', x: 985, y: 545, w: 548, h: 435 },
  ]),
  texture('effects','Polvo y destellos ilustrados','effects/arcade-effects',1774,887,
    ['dust-0','dust-1','dust-2','dust-3','sparkle','confetti','leaf','impact'].map((name,i)=>({name,x:Math.round((i%4)*1774/4),y:Math.floor(i/4)*443,w:Math.round(((i%4)+1)*1774/4)-Math.round((i%4)*1774/4),h:443}))),
];

export const SOUNDS = ['inicio', 'acierto', 'error', 'combo', 'sello', 'victoria'] as const;

export function addAtlasFrames(scene: Phaser.Scene): void {
  for (const asset of ART) for (const frame of asset.frames ?? []) {
    if(!scene.textures.exists(asset.key))continue;
    const texture = scene.textures.get(asset.key);
    if (!texture.has(frame.name)) texture.add(frame.name, 0, frame.x, frame.y, frame.w, frame.h);
  }
}

import Phaser from 'phaser';
import raw from './manifest.generated.json?raw';
import type { Basket, ItemKind } from '../gameplay/types';
import {allObjects,objectUrl} from '../education/ObjectCatalog';
import {crewManifest,loadCrew,worksiteUrl} from './Crew';
import {loadCrewStaging} from './CrewStaging';
import {loadCinema} from './WholeSceneCinema';
import {cinemaManifest} from './CinemaAssets';
interface Clip {page:string;frames:string[];fps:number;repeat:number}
interface Frame {key:string;page:string;basket?:Basket;visibleBounds:[number,number,number,number]}
interface Manifest {pages:{key:string;image:string;data:string}[];clips:Record<string,Clip>;frames:Frame[];items:Record<ItemKind,number>;images:Record<string,{path:string}>}
export const bridgeManifest=JSON.parse(raw) as Manifest;
export const bridgeUrl=(name:string):string=>name==='background'?worksiteUrl():allObjects().some(d=>d.id===name)?objectUrl(name as ItemKind):`${import.meta.env.BASE_URL}assets/bridge42b/${name}.webp`;
export const itemFrame=(kind:ItemKind):string=>`objects-${String(bridgeManifest.items[kind]).padStart(2,'0')}`;
export function loadBridge(scene:Phaser.Scene):void{
 loadIllustratedActors(scene);
 loadCinema(scene,cinemaManifest);
 if(!scene.textures.exists('bridge42-background'))scene.load.image('bridge42-background',crewManifest.background.path);
}
/** Shared complete actors, controls and sound; no mission landscape or film. */
export function loadIllustratedActors(scene:Phaser.Scene):void{
 loadCrew(scene);
 loadCrewStaging(scene);
 for(const page of bridgeManifest.pages)if(page.key!=='bridge42-worker-walk'&&!scene.textures.exists(page.key))scene.load.atlas(page.key,page.image,page.data);
 for(const [key,image]of Object.entries(bridgeManifest.images))if(!['board','gold','blue','background'].includes(key)&&!scene.textures.exists('bridge42-'+key))scene.load.image('bridge42-'+key,image.path);
 // 05-F-r2: la música se selecciona exclusivamente mediante AudioPolicy.
 // Only the asset inspector needs the historical OGG catalog.
 if (new URLSearchParams(window.location.search).get('dev') !== 'assets') return;
 const sharedEffects:Record<string,string|undefined>={combo:'start',correct2:'confirm',go:'title'};
 for(const name of ['correct1','correct2','correct3','bad1','bad2','combo','power','requirement','countdown','go','tick','victory','pause','resume'])if(!scene.cache.audio.exists('bridge42-'+name)){
  const shared=sharedEffects[name];
  scene.load.audio('bridge42-'+name,shared?`assets/menu42a/audio/${shared}.ogg`:`assets/bridge42b/audio/${name}.ogg`);
 }
}
export function registerBridge(scene:Phaser.Scene):void{
 for(const [name,c]of Object.entries(bridgeManifest.clips))if(name!=='worker-walk'&&!scene.anims.exists('bridge42-'+name))scene.anims.create({key:'bridge42-'+name,frames:c.frames.map(frame=>({key:c.page,frame})),frameRate:c.fps,repeat:c.repeat});
}

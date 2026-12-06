import type Phaser from 'phaser';
import {loadIllustratedActors} from '../bridge42b/assets';
import {loadCinema} from '../bridge42b/WholeSceneCinema';
import {validateCinemaManifest,type CinemaManifest} from '../bridge42b/CinemaClock';
import {validateWaterCeremony} from './CeremonyModel';

export const WATER_MEDIA={background:'assets/water45/terrain.webp',thumbnail:'assets/water45/master.webp',medal:'assets/water45/medal.webp',manifest:'assets/water45/manifest.json',ceremony:'assets/water45/ceremony.json'} as const;
export const WATER_CINEMA_KEY='water45-cinema',WATER_CEREMONY_KEY='water45-ceremony';
export function waterCinema(scene:Phaser.Scene):CinemaManifest{return validateCinemaManifest(scene.cache.json.get(WATER_CINEMA_KEY));}
export function loadWater(scene:Phaser.Scene,invalid:(message:string)=>void):void{
 loadIllustratedActors(scene);
 if(!scene.textures.exists('water45-background'))scene.load.image('water45-background',WATER_MEDIA.background);
 const manifest=(key:string,path:string,queue:(data:unknown)=>void):void=>{
  const checked=(data:unknown):void=>{try{queue(data);}catch(error){invalid(path+': '+String(error));}};
  if(scene.cache.json.exists(key))checked(scene.cache.json.get(key));
  else{const event='filecomplete-json-'+key,loaded=(_key:string,_type:string,data:unknown):void=>checked(data);scene.load.once(event,loaded);scene.events.once('shutdown',()=>scene.load.off(event,loaded));scene.load.json(key,path);}
 };
 manifest(WATER_CINEMA_KEY,WATER_MEDIA.manifest,data=>loadCinema(scene,data));
 manifest(WATER_CEREMONY_KEY,WATER_MEDIA.ceremony,data=>{for(const page of validateWaterCeremony(data).pages)if(!scene.textures.exists(page.key))scene.load.atlas(page.key,page.image,page.data);});
}
export function releaseWater(scene:Phaser.Scene):void{
 for(const key of scene.textures.getTextureKeys())if(key.startsWith('water45-'))scene.textures.remove(key);
 scene.cache.json.remove(WATER_CINEMA_KEY);scene.cache.json.remove(WATER_CEREMONY_KEY);
}

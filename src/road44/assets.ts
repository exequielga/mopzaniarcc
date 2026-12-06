import type Phaser from 'phaser';
import {loadIllustratedActors} from '../bridge42b/assets';
import {loadCinema} from '../bridge42b/WholeSceneCinema';
import {validateCinemaManifest,type CinemaManifest} from '../bridge42b/CinemaClock';
import {validateTrafficManifest} from './TrafficModel';

export const ROAD_MEDIA={background:'assets/road44/terrain.webp',thumbnail:'assets/road44/master.webp',medal:'assets/road44/medal.webp',manifest:'assets/road44/manifest.json',traffic:'assets/road44/traffic.json'} as const;
export const ROAD_CINEMA_KEY='road44-cinema',ROAD_TRAFFIC_KEY='road44-traffic';
export function roadCinema(scene:Phaser.Scene):CinemaManifest{return validateCinemaManifest(scene.cache.json.get(ROAD_CINEMA_KEY));}
export function loadRoad(scene:Phaser.Scene,invalid:(message:string)=>void):void{
 loadIllustratedActors(scene);
 if(!scene.textures.exists('road44-background'))scene.load.image('road44-background',ROAD_MEDIA.background);
 const manifest=(key:string,path:string,queue:(data:unknown)=>void):void=>{
  const checked=(data:unknown):void=>{try{queue(data);}catch(error){invalid(path+': '+String(error));}};
  if(scene.cache.json.exists(key))checked(scene.cache.json.get(key));
  else{const event='filecomplete-json-'+key,loaded=(_key:string,_type:string,data:unknown):void=>checked(data);scene.load.once(event,loaded);scene.events.once('shutdown',()=>scene.load.off(event,loaded));scene.load.json(key,path);}
 };
 manifest(ROAD_CINEMA_KEY,ROAD_MEDIA.manifest,data=>loadCinema(scene,data));
 manifest(ROAD_TRAFFIC_KEY,ROAD_MEDIA.traffic,data=>{for(const page of validateTrafficManifest(data).pages)if(!scene.textures.exists(page.key))scene.load.atlas(page.key,page.image,page.data);});
}
export function releaseRoad(scene:Phaser.Scene):void{
 for(const key of scene.textures.getTextureKeys())if(key==='road44-background'||/^road44-vehicle-[01]$/.test(key))scene.textures.remove(key);
 scene.cache.json.remove(ROAD_CINEMA_KEY);scene.cache.json.remove(ROAD_TRAFFIC_KEY);
}

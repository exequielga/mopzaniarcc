import type Phaser from 'phaser';
import {loadIllustratedActors} from '../bridge42b/assets';
import {loadCinema} from '../bridge42b/WholeSceneCinema';
import {validateCinemaManifest,type CinemaManifest} from '../bridge42b/CinemaClock';
import {validateAircraftManifest} from './FlightModel';

export const AIRPORT_MEDIA={background:'assets/airport43/terrain.webp',thumbnail:'assets/airport43/scene-8d89f83e95fd92a6.webp',medal:'assets/airport43/medal.webp',manifest:'assets/airport43/manifest.json'} as const;
export const AIRPORT_CINEMA_KEY='airport43-cinema';
export const AIRPORT_FLIGHT_KEY='airport43-flight';
export function airportCinema(scene:Phaser.Scene):CinemaManifest{return validateCinemaManifest(scene.cache.json.get(AIRPORT_CINEMA_KEY));}

/** Load only on entering this mission. Append frames to Phaser's active loader
 * after the one canonical local manifest has been read and validated. */
export function loadAirport(scene:Phaser.Scene,invalid:(message:string)=>void):void{
 loadIllustratedActors(scene);
 if(!scene.textures.exists('airport43-background'))scene.load.image('airport43-background',AIRPORT_MEDIA.background);
 const queue=(data:unknown):void=>{try{loadCinema(scene,data);}catch(error){invalid(AIRPORT_MEDIA.manifest+': '+String(error));}};
 if(scene.cache.json.exists(AIRPORT_CINEMA_KEY))queue(scene.cache.json.get(AIRPORT_CINEMA_KEY));
 else{
  const event='filecomplete-json-'+AIRPORT_CINEMA_KEY;
  const loaded=(_key:string,_type:string,data:unknown):void=>queue(data);
  scene.load.once(event,loaded);scene.events.once('shutdown',()=>scene.load.off(event,loaded));
  scene.load.json(AIRPORT_CINEMA_KEY,AIRPORT_MEDIA.manifest);
 }
 const queueAircraft=(data:unknown):void=>{try{const manifest=validateAircraftManifest(data);for(const page of manifest.pages)if(!scene.textures.exists(page.key))scene.load.atlas(page.key,page.image,page.data);}catch(error){invalid('assets/airport43/flight.json: '+String(error));}};
 if(scene.cache.json.exists(AIRPORT_FLIGHT_KEY))queueAircraft(scene.cache.json.get(AIRPORT_FLIGHT_KEY));
 else{const event='filecomplete-json-'+AIRPORT_FLIGHT_KEY;const loaded=(_key:string,_type:string,data:unknown):void=>queueAircraft(data);scene.load.once(event,loaded);scene.events.once('shutdown',()=>scene.load.off(event,loaded));scene.load.json(AIRPORT_FLIGHT_KEY,'assets/airport43/flight.json');}
}

export function releaseAirport(scene:Phaser.Scene):void{
 for(const key of scene.textures.getTextureKeys())if(key==='airport43-background'||/^airport43-aircraft-\d+$/.test(key))scene.textures.remove(key);
 scene.cache.json.remove(AIRPORT_CINEMA_KEY);scene.cache.json.remove(AIRPORT_FLIGHT_KEY);
}

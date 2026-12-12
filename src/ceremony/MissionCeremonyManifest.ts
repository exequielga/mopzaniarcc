import type Phaser from 'phaser';
import {animationManifest} from '../animation/manifest';
import {menuManifest} from '../menu/assets';
import communitySource from '../../public/assets/water45/ceremony.json?raw';
import {validateWaterCeremony} from '../water45/CeremonyModel';
import type {CeremonyPhase,CeremonyPose} from './MissionCeremonyModel';

export type CeremonySite='bridge'|'road'|'airport';
export const CEREMONY_CAST:Readonly<Record<CeremonySite,{hero:readonly[number,number];heroScale:number;community:readonly[number,number];communityScale:number}>>={
 bridge:{hero:[430,1020],heroScale:.8,community:[790,1015],communityScale:.52},
 road:{hero:[430,1020],heroScale:.8,community:[790,1015],communityScale:.52},
 airport:{hero:[430,1020],heroScale:.8,community:[790,1015],communityScale:.52},
};
/** Foreground soil in all three final paintings; never the river or runway. */
export const CEREMONY_RESULT_CREW={a:[120,990],b:[270,995],c:[60,1040]} as const;
export const CEREMONY_MISSIONS={
 bridge:{expectation:'¡Dos orillas listas para encontrarse!',opening:'¡Adelante! ¡El paso está abierto!',benefit:'¡Dos orillas, una comunidad conectada!',recognition:'¡Constructor de Puentes!',caption:'¡Dos orillas, una comunidad conectada!'},
 road:{expectation:'¡Nuestro camino está listo!',opening:'¡Bienvenidos al primer recorrido!',benefit:'¡La escuela y las familias están más cerca!',recognition:'¡Constructor de Caminos!',caption:'¡Caminos que acercan a las familias de Chile!'},
 airport:{expectation:'¡Todo listo para nuestro primer vuelo!',opening:'¡Buen viaje! ¡Chile los espera!',benefit:'¡Ahora estamos más cerca, incluso a través del cielo!',recognition:'¡Constructor de Aeropuertos!',caption:'¡Chile conectado por aire!'},
} as const;
const canonicalCommunity=validateWaterCeremony(JSON.parse(communitySource));
export const communityActor=canonicalCommunity.actors.find(a=>a.id==='community')!;
const communityPages=new Set(communityActor.poses.map(p=>p.page));
/** Only the two canonical community pages, never the faucet/child/hero atlases. */
export function loadMissionCeremony(scene:Phaser.Scene):void{
 const wave=menuManifest.clips.wave!,page=menuManifest.pages.find(p=>p.key===wave.page)!;
 for(const p of [page,...canonicalCommunity.pages.filter(p=>communityPages.has(p.key))])if(!scene.textures.exists(p.key))scene.load.atlas(p.key,p.image,p.data);
}
export function heroCeremonyPoses(scene:Phaser.Scene):readonly CeremonyPose[]{
 const m=animationManifest(scene.cache.json.get('animations')),byFrame=new Map(m.frames.map(f=>[f.key,f]));
 const poses:Omit<CeremonyPose,'complete'>[]=[];
 const clip=(name:'watch-construction'|'record-celebration'|'clap',phase:CeremonyPhase,stage:number,indices?:readonly number[])=>{
  const c=m.clips[name];for(const i of indices??c.frames.map((_,i)=>i)){
   const f=byFrame.get(c.frames[i]!)!,trim=f.trim;
   poses.push({id:phase+'-'+f.key,path:m.pages[f.atlas]!.path,sha256:(f as typeof f&{hash:string}).hash,page:m.pages[f.atlas]!.key,frame:f.key,pivot:[300,m.baseline],bounds:trim?[trim.x,trim.y,trim.x+trim.width,trim.y+trim.height]:[0,0,f.width,f.height],holdMs:phase==='benefit'?650:1000/c.fps,stage,label:phase,phase});
  }
 };
 clip('watch-construction','expectation',0);
 const wave=menuManifest.clips.wave!;
 for(const [i,frame]of wave.frames.entries()){
  const f=menuManifest.frames.find(f=>f.key===frame)!;
  poses.push({id:'opening-'+frame,path:menuManifest.pages.find(p=>p.key===wave.page)!.image,sha256:(f as typeof f&{sha256:string}).sha256,page:wave.page,frame,pivot:[256,490],bounds:f.visibleBounds,drawingScale:1,holdMs:i===0?150:1000/wave.fps,stage:0,label:'opening',phase:'opening'});
  // Canonical 512px menu and 640px gameplay drawings have the same ~450px
  // visible height. Both retain their own authored registration, no body tween.
 }
 clip('watch-construction','functioning',1);
 clip('record-celebration','benefit',2,[0]);
 clip('record-celebration','celebration',2,Array.from({length:11},(_,i)=>i+1));
 clip('clap','celebration',2);
 clip('record-celebration','recognition',3,[8,9,10,11]);
 return poses.map((p,i)=>({...p,complete:i===poses.length-1}));
}

import type Phaser from 'phaser';
import raw from './staging.generated.json?raw';
import {crewManifest} from './Crew';
type Role='a'|'b'|'c';
interface Manifest {pages:{key:string;image:string;data:string}[];clips:Record<'a'|'b',{page:string;frames:string[];fps:number}>}
export const stagingManifest=JSON.parse(raw) as Manifest;
export const STAGING_TARGETS=Object.freeze({a:{x:1035,y:780},b:{x:1130,y:787},c:{x:950,y:816}});
export function loadCrewStaging(scene:Phaser.Scene):void{for(const p of stagingManifest.pages)if(!scene.textures.exists(p.key))scene.load.atlas(p.key,p.image,p.data);}
/** Whole drawn walk frames clear the crane's foreground work zone naturally. */
export function stagingPose(role:Role,elapsed:number,fromX:number):{x:number;y:number;walking:boolean;page:string;frame:string}{
 const target=STAGING_TARGETS[role],speed=role==='c'?48:80,duration=Math.max(0,fromX-target.x)/speed*1000,t=Math.max(0,elapsed),walking=t<duration;
 const x=Math.max(target.x,fromX-t/1000*speed);
 if(role==='c'){
  const turning=!walking&&t-duration<600,clip=walking?'walk-left':turning?'turn':'idle',c=crewManifest.clips[clip]!;
  const index=walking?Math.floor(t/1000*c.fps)%c.frames.length:turning?5-Math.min(5,Math.floor((t-duration)/100)):Math.floor((t-duration-600)/1000*c.fps)%c.frames.length;
  return{x,y:target.y,walking,page:c.page,frame:c.frames[index]!};
 }
 if(!walking)return{x:target.x,y:target.y,walking:false,page:'bridge42-workers',frame:role==='a'?'workers-00':'workers-06'};
 const c=stagingManifest.clips[role];return{x,y:target.y,walking:true,page:c.page,frame:c.frames[Math.floor(t/1000*c.fps)%c.frames.length]!};
}

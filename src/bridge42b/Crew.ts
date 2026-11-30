import type Phaser from 'phaser';
import raw from './crew.generated.json?raw';
interface CrewManifest {pages:{key:string;image:string;data:string}[];clips:Record<string,{page:string;frames:string[];fps:number}>;frames:{key:string;visibleBounds:[number,number,number,number];baseline:number;ppe:{helmetPixels:number;vestPixels:number;bootPixels:number}}[];background:{path:string;size:[number,number]}}
export const crewManifest=JSON.parse(raw) as CrewManifest;
export const worksiteUrl=():string=>import.meta.env.BASE_URL+crewManifest.background.path;
export const WORKER_PATH=Object.freeze({left:1080,right:1224,y:816,speed:48,cycleMs:9450});
export function loadCrew(scene:Phaser.Scene):void {for(const p of crewManifest.pages)if(!scene.textures.exists(p.key))scene.load.atlas(p.key,p.image,p.data);}
/** Full-pose walk and foot-pivot clips, never a flip or a rigid walking image. */
export function sampleWorkerC(elapsed:number,reduced=false):{x:number;y:number;clip:string;frame:string;page:string}{
 let t=reduced?0:((elapsed%WORKER_PATH.cycleMs)+WORKER_PATH.cycleMs)%WORKER_PATH.cycleMs;let x:number=WORKER_PATH.left,clip='idle',index=0;
 if(t<1200)index=Math.floor(t/250)%4;
 else if((t-=1200)<3000){x+=t*.048;clip='walk-right';index=Math.floor(t/1000*12)%12;}
 else if((t-=3000)<350){x=WORKER_PATH.right;clip='turn';index=0;}
 else if((t-=350)<600){x=WORKER_PATH.right;clip='turn';index=Math.min(5,Math.floor(t/100));}
 else if((t-=600)<700){x=WORKER_PATH.right;clip='turn';index=5;}
 else if((t-=700)<3000){x=WORKER_PATH.right-t*.048;clip='walk-left';index=Math.floor(t/1000*12)%12;}
 else {t-=3000;clip='turn';index=5-Math.min(5,Math.floor(t/100));}
 const c=crewManifest.clips[clip]!;return {x,y:WORKER_PATH.y,clip,frame:c.frames[index]!,page:c.page};
}

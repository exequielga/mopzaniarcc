import {InputSession,controlMode} from '../input/InputManager';
import {bridgeManifest,bridgeUrl} from '../bridge42b/assets';
import {crossesBasket} from '../gameplay/CollisionSystem';
import {MovementSystem} from '../gameplay/MovementSystem';
import type {Basket,GameplayConfig} from '../gameplay/types';
import {objectDefinition,objectUrl} from './ObjectCatalog';
import {HERO_GEOMETRY,heroBasket,heroSpriteY} from '../bridge42b/HeroGeometry';

interface LoadedPage {image:HTMLImageElement;frames:Record<string,{frame:{x:number;y:number;w:number;h:number}}>}
const pages=new Map<string,Promise<LoadedPage>>();
function image(path:string):Promise<HTMLImageElement>{return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(new Error('No se pudo cargar la práctica'));im.src=path;});}
const local=(path:string):string=>import.meta.env.BASE_URL+path;
async function page(key:string):Promise<LoadedPage>{
 if(!pages.has(key))pages.set(key,(async()=>{const p=bridgeManifest.pages.find(p=>p.key===key);if(!p)throw new Error('Falta una animación de práctica');const [im,response]=await Promise.all([image(local(p.image)),fetch(local(p.data))]);if(!response.ok)throw new Error('Falta el atlas de práctica');const data=await response.json() as {frames:LoadedPage['frames']};return {image:im,frames:data.frames};})());
 return pages.get(key)!;
}
export async function drawTutorialHero(canvas:HTMLCanvasElement):Promise<void>{const clip=bridgeManifest.clips.idle!,p=await page(clip.page),f=p.frames[clip.frames[0]!]!.frame;canvas.getContext('2d')?.drawImage(p.image,f.x,f.y,f.w,f.h,0,0,canvas.width,canvas.height);}

/** Replays existing complete drawings, also used by the orientation prompt. */
export async function animateTutorialHero(canvas:HTMLCanvasElement):Promise<()=>void>{
 const clip=bridgeManifest.clips.wave??bridgeManifest.clips.idle!,p=await page(clip.page);let disposed=false,raf=0,began:number|undefined;
 // RAF timestamps describe the beginning of a render, which can precede this
 // async setup. Anchor to the first presentation instead of performance.now().
 const draw=(now:number):void=>{if(disposed||!canvas.isConnected)return;began??=now;const key=clip.frames[Math.floor(Math.max(0,now-began)/1000*clip.fps)%clip.frames.length]!,f=p.frames[key]!.frame,c=canvas.getContext('2d')!;c.clearRect(0,0,384,384);c.drawImage(p.image,f.x,f.y,f.w,f.h,0,0,384,384);raf=requestAnimationFrame(draw);};raf=requestAnimationFrame(draw);return()=>{disposed=true;cancelAnimationFrame(raf);};
}

/** Real controls and swept mouth collision. No session timer, score, or injected captures. */
export async function startPractice(canvas:HTMLCanvasElement,config:GameplayConfig,status:HTMLElement,complete:()=>void):Promise<()=>void>{
 const context=canvas.getContext('2d');if(!context)throw new Error('La práctica necesita Canvas');
 const clips=['idle','run-left','run-right','catch'] as const;
 const loaded=new Map(await Promise.all(clips.map(async name=>[name,await page(bridgeManifest.clips[name]!.page)] as const)));
 const [background,good,bad]=await Promise.all([image(bridgeUrl('background')),image(objectUrl('profesionales')),image(objectUrl('banana'))]);
 if(!canvas.isConnected)return ()=>{};
 const abort=new AbortController(),movement=new MovementSystem(config),input=new InputSession('practice',()=>{},canvas.closest<HTMLElement>('.tutorial-practice')!);input.enable(true);
 let stopped=false,raf=0,last=performance.now(),elapsed=0,itemY=330,itemX=1140,phase:'collect'|'wait'|'avoid'|'complete'='collect',wait=0,catchUntil=0;
 let previousBasket:Basket|undefined;
 const scale=HERO_GEOMETRY.scale,spriteY=heroSpriteY();
 const resetInput=():void=>{input.clear();movement.velocity=0;last=performance.now();};
 window.addEventListener('blur',resetInput,{signal:abort.signal});document.addEventListener('visibilitychange',resetInput,{signal:abort.signal});
 canvas.setAttribute('aria-description',controlMode()==='TOUCH'?'Mantén presionadas las flechas en pantalla.':'Usa las flechas del teclado o A y D.');
 status.textContent='1. Atrapa el casco con tu canasto. ¡Mueve a Hormigón!';canvas.dataset.stage=phase;
 const draw=(now:number):void=>{
  if(stopped||!canvas.isConnected)return;
  const delta=document.hidden?0:Math.min(50,Math.max(0,now-last));last=now;elapsed+=delta;
  movement.update(delta,input.state.direction,undefined);
  const clipName=elapsed<catchUntil?'catch':Math.abs(movement.velocity)>45?(movement.velocity<0?'run-left':'run-right'):'idle';
  const clip=bridgeManifest.clips[clipName]!,p=loaded.get(clipName)!,key=clip.frames[Math.floor(elapsed/1000*clip.fps)%clip.frames.length]!,frame=p.frames[key]!.frame,metadata=bridgeManifest.frames.find(f=>f.key===key)!,b=metadata.basket!;
  const basket=heroBasket(movement.x,b);
  if(phase==='collect'||phase==='avoid'){
   const before=itemY;itemY+=delta*.25;
   if(crossesBasket(before,itemY,itemX,HERO_GEOMETRY.objectRadius,basket,previousBasket?.x??basket.x,previousBasket?.y??basket.y)){
    if(phase==='collect'){phase='wait';wait=700;catchUntil=elapsed+400;status.textContent=objectDefinition('profesionales').collectMessage+' '+objectDefinition('profesionales').description;}
    else {itemY=330;itemX=movement.x;status.textContent='Sin puntos ni castigo: ¡deja pasar el plátano! Muévete a un lado.';}
   }else if(itemY>1060){
    if(phase==='collect'){itemY=330;itemX=1140;status.textContent='¡Otra oportunidad! Pon el canasto bajo el casco.';}
    else {phase='complete';status.textContent='¡Muy bien! Recoge ✓ y evita ×. ¡Ya puedes jugar!';complete();}
   }
  }else if(phase==='wait'){wait-=delta;if(wait<=0){phase='avoid';itemX=movement.x;itemY=330;status.textContent='2. ¡Evita el plátano! Muévete a un lado y déjalo pasar.';}}
  previousBasket=basket;
  context.clearRect(0,0,1920,1080);context.drawImage(background,0,0,1920,1080);
  // A ground shadow supplements the complete illustrated pose.
  context.fillStyle='rgba(23,35,35,.24)';context.beginPath();context.ellipse(movement.x,1024,106,14,0,0,Math.PI*2);context.fill();
  context.drawImage(p.image,frame.x,frame.y,frame.w,frame.h,movement.x-192*scale,spriteY-384*scale,384*scale,384*scale);
  if(phase==='collect'||phase==='avoid')context.drawImage(phase==='collect'?good:bad,itemX-48,itemY-48,96,96);
  canvas.dataset.stage=phase;canvas.dataset.x=String(movement.x);canvas.dataset.velocity=String(movement.velocity);canvas.dataset.itemX=String(itemX);canvas.dataset.itemY=String(itemY);canvas.dataset.basketX=String(basket.x);canvas.dataset.basketY=String(basket.y);canvas.dataset.frame=key;
  raf=requestAnimationFrame(draw);
 };raf=requestAnimationFrame(draw);
 return ()=>{stopped=true;cancelAnimationFrame(raf);input.destroy();abort.abort();};
}

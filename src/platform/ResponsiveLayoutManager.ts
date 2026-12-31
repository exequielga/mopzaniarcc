import './adaptive-layout.css';
import type Phaser from 'phaser';
import{activeInput,controlMode,deviceCapabilities,onControlsChanged}from'../input/InputManager';
import{animateTutorialHero}from'../education/TutorialPractice';
import{viewportGeometry,setGameplaySpawnFloor,UX_RELEASE,type ViewportGeometry}from'./ViewportGeometry';
import{WIDTH,HEIGHT}from'../config';

/** Single owner of display geometry. Phaser keeps the logical backbuffer; CSS owns display size. */
export class ResponsiveLayoutManager {
 private readonly abort=new AbortController();private readonly observer:MutationObserver;
 private readonly resizeObserver:ResizeObserver|undefined;
 private readonly gate:HTMLDialogElement;private awaiting=false;private disposeHero:(()=>void)|undefined;private game:Phaser.Game|undefined;
 private previousWidth=innerWidth;private previousHeight=innerHeight;private queued=0;private signature='';private gateGeneration=0;private geometry:ViewportGeometry|undefined;
 private observedHeader:HTMLElement|null=null;
 private readonly offControls:()=>void;
 constructor(private readonly host:HTMLElement,private readonly ui:HTMLElement){
  this.gate=document.createElement('dialog');this.gate.className='orientation-dialog';this.gate.setAttribute('aria-labelledby','orientation-heading');
  this.gate.innerHTML='<canvas width="384" height="384" aria-hidden="true"></canvas><svg class="rotate-device" viewBox="0 0 100 80" aria-hidden="true"><rect x="30" y="8" width="40" height="64" rx="7" fill="none" stroke="currentColor" stroke-width="5"/><path d="M15 50C-5 10 50-8 80 8m0-8v15H65M85 30c20 40-35 58-65 42m0 8V65h15" fill="none" stroke="currentColor" stroke-width="5"/></svg><h2 id="orientation-heading">¡Gira tu dispositivo!</h2><p>Juega en horizontal para ver toda la obra.</p><button id="orientation-resume" class="arcade-button compact" hidden>¡CONTINUAR!</button>';
  this.gate.addEventListener('cancel',event=>event.preventDefault());
  this.gate.querySelector('#orientation-resume')!.addEventListener('click',()=>{this.awaiting=false;this.hideGate();activeInput()?.action('RESUME');this.refresh();});document.body.append(this.gate);
  document.documentElement.dataset.mopzaniaBuild=UX_RELEASE;
  this.observer=new MutationObserver(()=>this.schedule());this.observer.observe(ui,{attributes:true,attributeFilter:['data-screen','class'],childList:true});this.observer.observe(host.querySelector('#game')!,{childList:true});
  this.resizeObserver=typeof ResizeObserver==='undefined'?undefined:new ResizeObserver(()=>this.schedule());this.resizeObserver?.observe(host);
  window.addEventListener('resize',()=>this.resized(),{signal:this.abort.signal});window.addEventListener('orientationchange',()=>this.resized(),{signal:this.abort.signal});window.visualViewport?.addEventListener('resize',()=>this.resized(),{signal:this.abort.signal});document.addEventListener('fullscreenchange',()=>this.resized(),{signal:this.abort.signal});
  this.offControls=onControlsChanged(()=>this.schedule());this.refresh();
 }
 bind(game:Phaser.Game):void{this.game=game;this.signature='';this.refresh();}
 get orientationBlocked():boolean{return this.gate.open;}
 private schedule():void{if(!this.queued)this.queued=requestAnimationFrame(()=>{this.queued=0;this.refresh();});}
 private available():readonly[number,number]{const v=window.visualViewport;return v&&Math.abs(v.scale-1)<.01&&v.width>0&&v.height>0?[Math.floor(Math.min(innerWidth,v.width)),Math.floor(Math.min(innerHeight,v.height))]:[innerWidth,innerHeight];}
 private resized():void{const[w,h]=this.available();if(w!==this.previousWidth||h!==this.previousHeight){activeInput()?.clear();this.previousWidth=w;this.previousHeight=h;}this.schedule();}
 private hideGate():void{if(this.gate.open){this.gate.close();this.gateGeneration++;}this.disposeHero?.();this.disposeHero=undefined;}
 diagnostics(){const r=this.host.querySelector<HTMLCanvasElement>('#game canvas')?.getBoundingClientRect();return{release:UX_RELEASE,viewport:this.available(),geometry:this.geometry??null,canvas:r?{x:r.x,y:r.y,width:r.width,height:r.height}:null,screen:this.ui.dataset.screen};}
 refresh():void{
  const[w,h]=this.available(),session=activeInput(),touch=controlMode()==='TOUCH';
  // A vertical desktop window also needs stacked navigation. Only a
  // handheld or touch game requires a physical rotation to continue.
  const portrait=h>w;
  const handheld=touch||deviceCapabilities.mobilePrimary||w<700;
  const screen=this.ui.dataset.screen??'';
  const gameScreen=screen==='game'&&session?.kind==='game'&&!this.ui.classList.contains('showing-results');
  const needsRotation=portrait&&gameScreen&&handheld;
  if(needsRotation&&session){
   if(!session.paused){this.awaiting=true;session.clear();session.action('PAUSE');}
   this.showGate(true);
  }else if(this.awaiting&&gameScreen&&session?.paused){this.showGate(false);}
  else{this.awaiting=false;this.hideGate();}
  // Large touch displays can use the full artwork while the directional
  // buttons remain native CSS pixels. Keep touch targets at least 44px.
  const wideTouch=touch&&w>=1440&&h>=810;
  const compact=w<1200||h<650||(touch&&!wideTouch)||portrait;
  this.host.classList.toggle('touch-layout',touch);
  const shortLandscape=w>h&&h<=550;
  this.host.classList.toggle('short-landscape',shortLandscape);
  document.documentElement.classList.toggle('ux-short-landscape',shortLandscape);
  document.documentElement.style.setProperty('--ux-viewport-height',h+'px');
  document.documentElement.style.setProperty('--ux-viewport-width',w+'px');
  const panoramic=compact&&!portrait&&gameScreen&&!this.ui.classList.contains('bridge42-cinema')&&!this.ui.classList.contains('arcade-transition-active');
  const portraitMenu=portrait&&screen==='menu';
  this.host.dataset.screen=screen;this.host.classList.toggle('portrait-menu',portraitMenu);this.host.classList.toggle('portrait-ui',portrait);this.host.classList.toggle('live-mobile',panoramic);
  this.ui.classList.toggle('compact-ui',compact);
  const set=(name:string,value:string)=>{if(this.host.style.getPropertyValue(name)!==value)this.host.style.setProperty(name,value);};
  set('--viewport-width',w+'px');set('--viewport-height',h+'px');set('--control-dock','0px');
  const heroHeight=portraitMenu?Math.min(h*(w >= 700 ? .44 : .34),w*9/16):h;
  set('--hero-height',heroHeight+'px');
  // The HUD can change height after a font loads or an arcade stage starts.
  // A ResizeObserver on the host alone cannot detect that change.
  const header=this.ui.querySelector<HTMLElement>('.bridge-hud');
  if(header!==this.observedHeader){
   if(this.observedHeader)this.resizeObserver?.unobserve(this.observedHeader);
   if(header)this.resizeObserver?.observe(header);
   this.observedHeader=header;
  }
  const hudBottom=header&&panoramic?Math.max(66,header.getBoundingClientRect().bottom-this.host.getBoundingClientRect().top+4):66;
  const g=viewportGeometry(w,heroHeight,panoramic,hudBottom);this.geometry=g;setGameplaySpawnFloor(g.spawnY);
  set('--canvas-width',g.width+'px');set('--canvas-height',g.height+'px');set('--canvas-left',g.left+'px');set('--canvas-top',g.top+'px');set('--fit',String(g.scale));
  set('--game-left',g.left+'px');set('--game-top',g.top+'px');set('--game-width',g.width+'px');set('--game-height',g.height+'px');
  // Refresh the scale manager only after the explicit CSS geometry is installed.
  // The DOM canvas remains a uniformly scaled 1920x1080 backbuffer, even if its sky is clipped by #game.
  const canvas=this.host.querySelector<HTMLCanvasElement>('#game canvas');
  const signature=[w,h,g.width,g.height,g.left,g.top,!!canvas].join(':');
  if(this.game&&canvas&&this.signature!==signature){this.signature=signature;this.game.scale.getParentBounds();this.game.scale.refresh();}
 }
 private showGate(portrait:boolean):void{
  const h=this.gate.querySelector('h2')!,p=this.gate.querySelector('p')!,button=this.gate.querySelector<HTMLButtonElement>('button')!;
  h.textContent=portrait?'¡Gira tu dispositivo!':'¡Listos para seguir!';p.textContent=portrait?'Juega en horizontal para ver toda la obra. Tu partida está en pausa.':'Conservamos tus puntos y el tiempo de la partida.';button.hidden=portrait;
  if(!this.gate.open){this.gate.showModal();const generation=++this.gateGeneration;void animateTutorialHero(this.gate.querySelector('canvas')!).then(dispose=>{if(this.gate.open&&generation===this.gateGeneration)this.disposeHero=dispose;else dispose();}).catch(()=>{/* A failed illustration must not block the orientation prompt. */});}
 }
 destroy():void{cancelAnimationFrame(this.queued);this.abort.abort();this.observer.disconnect();this.resizeObserver?.disconnect();this.offControls();this.hideGate();this.gate.remove();this.host.classList.remove('touch-layout');document.documentElement.classList.remove('ux-short-landscape');document.documentElement.style.removeProperty('--ux-viewport-height');document.documentElement.style.removeProperty('--ux-viewport-width');setGameplaySpawnFloor(130);}
}
let layout:ResponsiveLayoutManager|undefined;
export function registerLayout(value:ResponsiveLayoutManager):void{layout=value;}
export function orientationBlocked():boolean{return layout?.orientationBlocked??false;}
if(new URLSearchParams(location.search).get('qa')==='1')Object.assign(window,{__MOPZANIA_LAYOUT_QA__:()=>layout?.diagnostics()??null});
export function gamePointInUI(x:number,y:number):readonly[number,number]{const ui=document.querySelector<HTMLElement>('#ui')!,canvas=document.querySelector<HTMLCanvasElement>('#game canvas')!;if(!ui.classList.contains('compact-ui'))return[x,y];const r=canvas.getBoundingClientRect(),u=ui.getBoundingClientRect();return[r.left-u.left+x/WIDTH*r.width,r.top-u.top+y/HEIGHT*r.height];}

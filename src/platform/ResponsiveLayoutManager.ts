import type Phaser from 'phaser';
import{activeInput,controlMode,deviceCapabilities,onControlsChanged}from'../input/InputManager';
import{animateTutorialHero}from'../education/TutorialPractice';
import{prepareMenuUX}from'./MenuUX';
import{WIDTH,HEIGHT}from'../config';

/** The world is always 1920×1080. Native UI and overlay touch controls never shrink it. */
export class ResponsiveLayoutManager {
 private readonly abort=new AbortController();private readonly observer:MutationObserver;
 private readonly resizeObserver:ResizeObserver|undefined;
 private readonly gate:HTMLDialogElement;private awaiting=false;private disposeHero:(()=>void)|undefined;private game:Phaser.Game|undefined;
 private previousWidth=innerWidth;private previousHeight=innerHeight;private queued=0;private signature='';private gateGeneration=0;
 private readonly offControls:()=>void;
 constructor(private readonly host:HTMLElement,private readonly ui:HTMLElement){
  this.gate=document.createElement('dialog');this.gate.className='orientation-dialog';this.gate.setAttribute('aria-labelledby','orientation-heading');
  this.gate.innerHTML='<canvas width="384" height="384" aria-hidden="true"></canvas><svg class="rotate-device" viewBox="0 0 100 80" aria-hidden="true"><rect x="30" y="8" width="40" height="64" rx="7" fill="none" stroke="currentColor" stroke-width="5"/><path d="M15 50C-5 10 50-8 80 8m0-8v15H65M85 30c20 40-35 58-65 42m0 8V65h15" fill="none" stroke="currentColor" stroke-width="5"/></svg><h2 id="orientation-heading">¡Gira tu teléfono!</h2><p>Juega en horizontal para ver toda la obra.</p><button id="orientation-resume" class="arcade-button compact" hidden>¡CONTINUAR!</button>';
  this.gate.addEventListener('cancel',event=>event.preventDefault());
  this.gate.querySelector('#orientation-resume')!.addEventListener('click',()=>{this.awaiting=false;this.hideGate();activeInput()?.action('RESUME');this.refresh();});document.body.append(this.gate);
  this.observer=new MutationObserver(()=>this.schedule());this.observer.observe(ui,{attributes:true,attributeFilter:['data-screen','class'],childList:true});
  this.resizeObserver=typeof ResizeObserver==='undefined'?undefined:new ResizeObserver(()=>this.schedule());this.resizeObserver?.observe(host);
  window.addEventListener('resize',()=>this.resized(),{signal:this.abort.signal});window.addEventListener('orientationchange',()=>this.resized(),{signal:this.abort.signal});window.visualViewport?.addEventListener('resize',()=>this.resized(),{signal:this.abort.signal});document.addEventListener('fullscreenchange',()=>this.resized(),{signal:this.abort.signal});
  this.offControls=onControlsChanged(()=>this.schedule());this.refresh();
 }
 bind(game:Phaser.Game):void{this.game=game;this.signature='';this.refresh();}
 get orientationBlocked():boolean{return this.gate.open;}
 private schedule():void{if(!this.queued)this.queued=requestAnimationFrame(()=>{this.queued=0;this.refresh();});}
 private resized():void{if(innerWidth!==this.previousWidth||innerHeight!==this.previousHeight){activeInput()?.clear();this.previousWidth=innerWidth;this.previousHeight=innerHeight;}this.schedule();}
 private hideGate():void{if(this.gate.open){this.gate.close();this.gateGeneration++;}this.disposeHero?.();this.disposeHero=undefined;}
 refresh():void{
  const session=activeInput(),touch=controlMode()==='TOUCH';
  const portrait=innerHeight>innerWidth&&(deviceCapabilities.mobilePrimary||touch||innerWidth<700);
  const screen=this.ui.dataset.screen??'';
  const gameScreen=screen==='game'&&session?.kind==='game'&&!this.ui.classList.contains('showing-results');
  const needsRotation=portrait&&gameScreen;
  if(needsRotation){
   // If the player was already paused, don't auto-resume that manual pause.
   if(!session.paused){this.awaiting=true;session.clear();session.action('PAUSE');}
   this.showGate(true);
  }else if(this.awaiting&&gameScreen&&session.paused){this.showGate(false);}
  else{this.awaiting=false;this.hideGate();}
  const compact=innerWidth<1200||innerHeight<650||touch||portrait;
  this.ui.classList.toggle('compact-ui',compact);
  this.host.classList.toggle('portrait-menu',portrait&&screen==='menu');
  this.host.classList.toggle('portrait-ui',portrait);
  if(screen==='menu')prepareMenuUX(this.ui);
  // Don't reserve a dock: FIT may use the complete viewport, including its height.
  this.host.style.setProperty('--control-dock','0px');
  const signature=`${this.host.clientWidth}:${this.host.clientHeight}:${this.host.classList.contains('portrait-menu')}`;
  if(this.game&&this.signature!==signature){this.signature=signature;this.game.scale.getParentBounds();this.game.scale.refresh();}
  const rect=this.host.querySelector<HTMLCanvasElement>('#game canvas')?.getBoundingClientRect();
  const hostRect=this.host.getBoundingClientRect();
  const fallback=Math.min(hostRect.width/WIDTH,hostRect.height/HEIGHT);
  this.host.style.setProperty('--fit',String(rect&&rect.width>0?rect.width/WIDTH:fallback));
  if(rect){this.host.style.setProperty('--game-left',`${rect.left-hostRect.left}px`);this.host.style.setProperty('--game-top',`${rect.top-hostRect.top}px`);this.host.style.setProperty('--game-width',`${rect.width}px`);this.host.style.setProperty('--game-height',`${rect.height}px`);}
 }
 private showGate(portrait:boolean):void{
  const h=this.gate.querySelector('h2')!,p=this.gate.querySelector('p')!,button=this.gate.querySelector<HTMLButtonElement>('button')!;
  h.textContent=portrait?'¡Gira tu teléfono!':'¡Listos para seguir!';p.textContent=portrait?'Juega en horizontal para ver toda la obra. Tu partida está en pausa.':'Conservamos tus puntos y el tiempo de la partida.';button.hidden=portrait;
  if(!this.gate.open){this.gate.showModal();const generation=++this.gateGeneration;void animateTutorialHero(this.gate.querySelector('canvas')!).then(dispose=>{if(this.gate.open&&generation===this.gateGeneration)this.disposeHero=dispose;else dispose();}).catch(()=>{/* A failed illustration must not block the orientation prompt. */});}
 }
 destroy():void{cancelAnimationFrame(this.queued);this.abort.abort();this.observer.disconnect();this.resizeObserver?.disconnect();this.offControls();this.hideGate();this.gate.remove();}
}
let layout:ResponsiveLayoutManager|undefined;
export function registerLayout(value:ResponsiveLayoutManager):void{layout=value;}
export function orientationBlocked():boolean{return layout?.orientationBlocked??false;}
export function gamePointInUI(x:number,y:number):readonly[number,number]{const ui=document.querySelector<HTMLElement>('#ui')!,canvas=document.querySelector<HTMLCanvasElement>('#game canvas')!;if(!ui.classList.contains('compact-ui'))return[x,y];const r=canvas.getBoundingClientRect(),u=ui.getBoundingClientRect();return[r.left-u.left+x/WIDTH*r.width,r.top-u.top+y/HEIGHT*r.height];}

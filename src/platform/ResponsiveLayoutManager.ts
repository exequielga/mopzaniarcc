import type Phaser from'phaser';
import{activeInput,controlMode,deviceCapabilities,onControlsChanged}from'../input/InputManager';
import{animateTutorialHero}from'../education/TutorialPractice';

/** UI uses screen pixels when compact; the illustrated game always keeps its
 * original1920×1080 coordinates and FIT aspect ratio, including touch docks. */
export class ResponsiveLayoutManager {
 private readonly abort=new AbortController();private readonly observer:MutationObserver;
 private readonly gate:HTMLDialogElement;private awaiting=false;private disposeHero:(()=>void)|undefined;private game:Phaser.Game|undefined;
 private previousWidth=innerWidth;private previousHeight=innerHeight;private dock=-1;private queued=0;private readonly offControls:()=>void;
 constructor(private readonly host:HTMLElement,private readonly ui:HTMLElement){
  this.gate=document.createElement('dialog');this.gate.className='orientation-dialog';this.gate.setAttribute('aria-labelledby','orientation-heading');
  this.gate.innerHTML='<canvas width="384" height="384" aria-label="Hormigón te acompaña"></canvas><svg class="rotate-device" viewBox="0 0 100 80" aria-hidden="true"><rect x="30" y="8" width="40" height="64" rx="7" fill="none" stroke="currentColor" stroke-width="5"/><path d="M15 50C-5 10 50-8 80 8m0-8v15H65M85 30c20 40-35 58-65 42m0 8V65h15" fill="none" stroke="currentColor" stroke-width="5"/></svg><h2 id="orientation-heading">¡Gira tu dispositivo para comenzar la aventura!</h2><p>Jugamos mejor con la pantalla horizontal.</p><button id="orientation-resume" class="arcade-button compact" hidden>¡CONTINUAR!</button>';
  this.gate.addEventListener('cancel',event=>event.preventDefault());this.gate.querySelector('#orientation-resume')!.addEventListener('click',()=>{this.awaiting=false;this.hideGate();activeInput()?.action('RESUME');this.refresh();});document.body.append(this.gate);
  this.observer=new MutationObserver(()=>this.schedule());this.observer.observe(ui,{attributes:true,attributeFilter:['data-screen','class'],childList:true});
  window.addEventListener('resize',()=>this.resized(),{signal:this.abort.signal});window.addEventListener('orientationchange',()=>this.resized(),{signal:this.abort.signal});window.visualViewport?.addEventListener('resize',()=>this.schedule(),{signal:this.abort.signal});
  this.offControls=onControlsChanged(()=>this.schedule());this.refresh();
 }
 bind(game:Phaser.Game):void{this.game=game;this.refresh();}
 get orientationBlocked():boolean{return this.gate.open;}
 private schedule():void{if(!this.queued)this.queued=requestAnimationFrame(()=>{this.queued=0;this.refresh();});}
 private resized():void{if(innerWidth!==this.previousWidth||innerHeight!==this.previousHeight){activeInput()?.clear();this.previousWidth=innerWidth;this.previousHeight=innerHeight;}this.schedule();}
 private hideGate():void{if(this.gate.open)this.gate.close();this.disposeHero?.();this.disposeHero=undefined;}
 refresh():void{
  const session=activeInput(),portrait=(deviceCapabilities.mobilePrimary||controlMode()==='TOUCH')&&innerHeight>innerWidth;
  if(portrait){if(session?.kind==='game'){this.awaiting=true;session.clear();session.action('PAUSE');}this.showGate(true);}
  else if(this.awaiting&&session?.kind==='game')this.showGate(false);
  else{this.awaiting=false;this.hideGate();}
  const compact=innerWidth<1200||innerHeight<650||controlMode()==='TOUCH';
  if(this.ui.classList.contains('compact-ui')!==compact)this.ui.classList.toggle('compact-ui',compact);
  const dock=session?.kind==='game'&&session.state.mode==='TOUCH'&&(session.state.enabled||session.paused)&&!this.ui.classList.contains('bridge42-cinema')&&!this.ui.classList.contains('showing-results')&&!portrait?Math.min(112,Math.max(84,innerHeight*.14)):0;
  if(this.dock!==dock){this.dock=dock;this.host.style.setProperty('--control-dock',dock?`calc(${dock}px + env(safe-area-inset-bottom,0px))`:'0px');this.game?.scale.getParentBounds();this.game?.scale.refresh();}
  const rect=document.querySelector('#game canvas')?.getBoundingClientRect();if(rect){this.host.style.setProperty('--fit',String(rect.width/1920));this.host.style.setProperty('--game-left',rect.left+'px');this.host.style.setProperty('--game-top',rect.top+'px');}
 }
 private showGate(portrait:boolean):void{
  const h=this.gate.querySelector('h2')!,p=this.gate.querySelector('p')!,button=this.gate.querySelector<HTMLButtonElement>('button')!;
  h.textContent=portrait?'¡Gira tu dispositivo para comenzar la aventura!':'¡Ya estamos listos para continuar!';p.textContent=portrait?'Jugamos mejor con la pantalla horizontal.':'Tu partida está en pausa. Conservamos todo tu progreso.';button.hidden=portrait;
  if(!this.gate.open){this.gate.showModal();void animateTutorialHero(this.gate.querySelector('canvas')!).then(dispose=>{if(this.gate.open)this.disposeHero=dispose;else dispose();});}
 }
 destroy():void{cancelAnimationFrame(this.queued);this.abort.abort();this.observer.disconnect();this.offControls();this.hideGate();this.gate.remove();}
}

let layout:ResponsiveLayoutManager|undefined;
export function registerLayout(value:ResponsiveLayoutManager):void{layout=value;}
export function orientationBlocked():boolean{return layout?.orientationBlocked??false;}
export function gamePointInUI(x:number,y:number):readonly[number,number]{const ui=document.querySelector<HTMLElement>('#ui')!,canvas=document.querySelector<HTMLCanvasElement>('#game canvas')!;if(!ui.classList.contains('compact-ui'))return[x,y];const r=canvas.getBoundingClientRect();return[r.left+x/1920*r.width,r.top+y/1080*r.height];}

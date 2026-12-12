import{InputState,type PlayerAction,type ControlSelection}from'./InputState';
import{DeviceCapabilities,resolveControlMode}from'./DeviceCapabilities';
import{TouchController,directionButtons}from'./TouchController';

const KEY='mopzania.controls.v1';
export const deviceCapabilities=new DeviceCapabilities();
let selection:ControlSelection='auto';try{const value=localStorage.getItem(KEY);if(value==='keyboard'||value==='touch')selection=value;}catch{/* Anonymous session remains usable. */}
let temporarySelection:ControlSelection|undefined;
const effectiveSelection=()=>temporarySelection??selection;
export function temporaryControls(value:ControlSelection):void{temporarySelection=value;active?.state.select(resolveControlMode(value,deviceCapabilities.snapshot()));changed();}
export function restoreControls():void{temporarySelection=undefined;active?.state.select(resolveControlMode(selection,deviceCapabilities.snapshot()));changed();}
let active:InputSession|undefined,initialized=false;const observers=new Set<()=>void>();
let trustedGesture:()=>void=()=>{};
export function bindInputGesture(callback:()=>void):void{trustedGesture=callback;}
export function controlSelection():ControlSelection{return effectiveSelection();}
export function controlMode(){return active?.state.mode??resolveControlMode(effectiveSelection(),deviceCapabilities.snapshot());}
export function controlHint():string{return controlMode()==='TOUCH'?'¡Mantén presionadas las flechas para mover a Hormigón!':'¡Usa las flechas del teclado para mover a Hormigón!';}
export function onControlsChanged(callback:()=>void):()=>void{observers.add(callback);return()=>observers.delete(callback);}
function changed():void{active?.sync();document.documentElement.dataset.controls=controlMode().toLowerCase();for(const callback of observers)callback();}
export function selectControls(value:ControlSelection):void{if(temporarySelection!==undefined)temporarySelection=value;else{selection=value;try{localStorage.setItem(KEY,value);}catch{/* Session-only selection. */}}active?.state.select(resolveControlMode(value,deviceCapabilities.snapshot()));changed();}
export function activeInput():InputSession|undefined{return active;}
export class InputSession {
 readonly state:InputState;paused=false;private readonly touch:TouchController;private disposed=false;
 constructor(readonly kind:'game'|'practice',readonly action:(action:PlayerAction)=>void,parent:HTMLElement){
  if(active)throw new Error('Ya existe una sesión de entrada activa');
  this.state=new InputState(resolveControlMode(effectiveSelection(),deviceCapabilities.snapshot()));active=this;
  const root=document.createElement('div');root.className='direction-controls';root.setAttribute('role','group');root.setAttribute('aria-label','Dirección de Hormigón');root.innerHTML=directionButtons();parent.append(root);this.touch=new TouchController(root,this.state);changed();
 }
 enable(value:boolean):void{this.state.enable(value);changed();}
 clear():void{this.state.clear();this.sync();}
 sync():void{this.touch.sync();}
 diagnostics(){return{kind:this.kind,mode:this.state.mode,selection,enabled:this.state.enabled,direction:this.state.direction,keys:[...this.state.keys],touches:this.state.pointers.size,contacts:[...this.state.pointers].map(([id,direction])=>({id,direction})),paused:this.paused};}
 destroy():void{if(this.disposed)return;this.disposed=true;this.touch.destroy();if(active===this)active=undefined;changed();}
}
function interactive(target:EventTarget|null):boolean{return target instanceof Element&&!!target.closest('button,a,input,select,textarea,[contenteditable="true"]');}
export function initializeInput():()=>void{
 if(initialized)throw new Error('El gestor de entrada ya está inicializado');initialized=true;
 const abort=new AbortController(),options={signal:abort.signal};
 document.addEventListener('keydown',event=>{
  if(event.isTrusted)trustedGesture();
  const session=active,dialog=document.querySelector('dialog[open]');
  if(event.target instanceof Element&&event.target.closest('input,select,textarea,[contenteditable="true"]'))return;
  if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(event.code)&&session?.state.enabled){event.preventDefault();session.state.key(event.code,true);session.sync();return;}
  if(event.repeat)return;
  if(['Escape','KeyP'].includes(event.code)&&session?.kind==='game'&&!dialog){event.preventDefault();session.action(session.paused?'RESUME':'PAUSE');return;}
  if(['Enter','Space'].includes(event.code)&&!interactive(event.target)){
   const container=dialog??document.querySelector('.arcade-pause-panel')??document.querySelector('#ui');
   const button=container?.querySelector<HTMLButtonElement>('#resume,.interactive-build button,#arcade-start,#arcade-retry,#retry-round,#tutorial-next,#play');
   if(button&&!button.disabled&&button.getClientRects().length){event.preventDefault();session?.action('CONFIRM');button.click();}
  }else if(event.code==='Escape'&&!session&&!dialog){const back=document.querySelector<HTMLButtonElement>('#selection-home,#home');if(back){event.preventDefault();back.click();}}
 },options);
 document.addEventListener('keyup',event=>active?.state.key(event.code,false),options);
 const suspend=():void=>{active?.clear();if(active?.kind==='game')active.action('PAUSE');};
 window.addEventListener('blur',suspend,options);document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();},options);
 window.addEventListener('pagehide',suspend,options);window.addEventListener('pointerdown',event=>{deviceCapabilities.lastPointer=event.pointerType;if(event.isTrusted)trustedGesture();},options);
 changed();return()=>{active?.destroy();abort.abort();observers.clear();trustedGesture=()=>{};initialized=false;};
}

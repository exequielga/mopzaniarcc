import type{InputState}from'./InputState';
export function directionButtons():string{return `<button type="button" id="touch-left" aria-label="Mover a la izquierda" aria-pressed="false"><svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="m20 6-10 10 10 10"/></svg><span aria-hidden="true">IZQUIERDA</span></button><button type="button" id="touch-right" aria-label="Mover a la derecha" aria-pressed="false"><svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="m12 6 10 10-10 10"/></svg><span aria-hidden="true">DERECHA</span></button>`;}
export class TouchController {
 private readonly abort=new AbortController();private readonly captured=new Map<number,HTMLElement>();
 constructor(private readonly root:HTMLElement,private readonly state:InputState){
  for(const [id,direction]of [['touch-left',-1],['touch-right',1]] as const){
   const button=root.querySelector<HTMLElement>('#'+id)!;
   button.addEventListener('pointerdown',event=>{
    if(!state.enabled||state.mode!=='TOUCH'||!['touch','pen'].includes(event.pointerType))return;
    event.preventDefault();
    try{button.setPointerCapture(event.pointerId);}catch{return;}
    state.pointer(event.pointerId,direction);this.captured.set(event.pointerId,button);this.sync();
   },{signal:this.abort.signal});
   for(const type of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(type,event=>{const id=(event as PointerEvent).pointerId;state.release(id);this.captured.delete(id);this.sync();},{signal:this.abort.signal});
   button.addEventListener('contextmenu',event=>event.preventDefault(),{signal:this.abort.signal});
  }
 }
 sync():void{
  for(const[id,button]of this.captured)if(!this.state.pointers.has(id)){this.captured.delete(id);if(button.hasPointerCapture(id))button.releasePointerCapture(id);}
  for(const[id,direction]of [['touch-left',-1],['touch-right',1]] as const){const button=this.root.querySelector<HTMLButtonElement>('#'+id)!;button.disabled=!this.state.enabled;button.setAttribute('aria-pressed',String([...this.state.pointers.values()].includes(direction)));}
  this.root.hidden=this.state.mode!=='TOUCH'||!this.state.enabled;
 }
 destroy():void{this.abort.abort();this.state.clear();this.sync();this.captured.clear();this.root.remove();}
}

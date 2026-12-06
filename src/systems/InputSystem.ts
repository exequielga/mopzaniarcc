import type Phaser from 'phaser';
import {InputSession,deviceCapabilities} from '../input/InputManager';

/** Scene adapter; movement only consumes the shared abstract direction. */
export class InputSystem {
 private readonly session:InputSession;
 readonly target=undefined;
 constructor(_scene:Phaser.Scene,_playerX:()=>number,pause:(value:boolean)=>void){
  this.session=new InputSession('game',action=>{if(action==='PAUSE')pause(true);if(action==='RESUME')pause(false);},document.querySelector<HTMLElement>('#app')!);
 }
 get direction():number{return this.session.state.direction;}
 update():void{}
 clear():void{this.session.clear();}
 capture(enabled:boolean):void{this.session.enable(enabled);}
 setPaused(value:boolean):void{this.session.paused=value;}
 diagnostics(){return{...this.session.diagnostics(),capabilities:deviceCapabilities.snapshot()};}
 destroy():void{this.session.destroy();}
}

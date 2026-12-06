export type ControlMode='KEYBOARD'|'TOUCH';
export type ControlSelection='auto'|'keyboard'|'touch';
export type PlayerAction='MOVE_LEFT'|'MOVE_RIGHT'|'CONFIRM'|'BACK'|'PAUSE'|'RESUME';
export class InputState {
 readonly keys=new Set<string>();readonly pointers=new Map<number,-1|1>();enabled=false;
 constructor(public mode:ControlMode){}
 get direction():number{
  if(!this.enabled)return 0;
  const values=this.mode==='TOUCH'?[...this.pointers.values()]:[...this.keys].map(k=>['ArrowLeft','KeyA'].includes(k)?-1:1);
  const left=values.includes(-1),right=values.includes(1);return left===right?0:left?-1:1;
 }
 key(code:string,down:boolean):void{if(!down)this.keys.delete(code);else if(this.enabled&&this.mode==='KEYBOARD'&&['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(code))this.keys.add(code);}
 pointer(id:number,direction:-1|1):void{if(this.enabled&&this.mode==='TOUCH')this.pointers.set(id,direction);}
 release(id:number):void{this.pointers.delete(id);}
 clear():void{this.keys.clear();this.pointers.clear();}
 enable(value:boolean):void{this.clear();this.enabled=value;}
 select(mode:ControlMode):void{this.clear();this.mode=mode;}
}

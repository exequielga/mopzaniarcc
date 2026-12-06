import type{ControlMode,ControlSelection}from'./InputState';
export interface Capabilities {coarse:boolean;hoverNone:boolean;touchPoints:number;finePointer:boolean;lastPointer:string|null}
export function resolveControlMode(selection:ControlSelection,c:Capabilities):ControlMode{
 if(selection!=='auto')return selection==='touch'?'TOUCH':'KEYBOARD';
 return c.coarse&&c.touchPoints>0||c.hoverNone&&c.touchPoints>0&&!c.finePointer?'TOUCH':'KEYBOARD';
}
export class DeviceCapabilities {
 lastPointer:string|null=null;
 snapshot():Capabilities{return{coarse:matchMedia('(pointer:coarse)').matches,hoverNone:matchMedia('(hover:none)').matches,touchPoints:navigator.maxTouchPoints??0,finePointer:matchMedia('(any-pointer:fine)').matches,lastPointer:this.lastPointer};}
 get mobilePrimary():boolean{return resolveControlMode('auto',this.snapshot())==='TOUCH';}
}

/** Pure viewport math. Preserve uniform scale, full width of world and its floor.
 * During live play only, a panoramic phone can crop unoccupied sky. A ceiling
 * prevents an ultra-wide window from concealing too much of the composition. */
export const WORLD_WIDTH=1920, WORLD_HEIGHT=1080, MAX_SKY_CROP=340;
export const UX_RELEASE='05-D.3-r1';
export interface ViewportGeometry {scale:number;left:number;top:number;width:number;height:number;visibleWidth:number;visibleHeight:number;cropTop:number;spawnY:number}
export function viewportGeometry(width:number,height:number,liveMobile:boolean,hudBottom=66):ViewportGeometry {
 const w=Math.max(1,width),h=Math.max(1,height);
 const fit=Math.min(w/WORLD_WIDTH,h/WORLD_HEIGHT);
 const scale=liveMobile?Math.max(fit,Math.min(w/WORLD_WIDTH,h/(WORLD_HEIGHT-MAX_SKY_CROP))):fit;
 const canvasWidth=WORLD_WIDTH*scale,canvasHeight=WORLD_HEIGHT*scale;
 const left=(w-canvasWidth)/2,top=liveMobile&&canvasHeight>h?h-canvasHeight:(h-canvasHeight)/2;
 const cropTop=Math.max(0,-top/scale);
 // 48 = half of the original 96×96 item. Leave the whole item under HUD.
 const spawnY=liveMobile?Math.min(620,Math.max(130,(hudBottom-top)/scale+48)):130;
 return {scale,left,top,width:canvasWidth,height:canvasHeight,visibleWidth:Math.min(w,canvasWidth),visibleHeight:Math.min(h,canvasHeight),cropTop,spawnY};
}
let spawnFloor=130;
export function setGameplaySpawnFloor(value:number):void{spawnFloor=value;}
export function gameplaySpawnFloor():number{return spawnFloor;}
/** Same scheduled arrival y=940; changes only the available vertical route. */
export function illustratedFallY(progress:number,start=spawnFloor):number{return start+(940-start)*progress;}

/** Pure, deterministic environmental clock. Never uses gameplay RNG. */
export type LivingSite = 'bridge' | 'road' | 'water' | 'airport';
export interface SiteDesign {
  readonly birds: number; readonly skyY: number; readonly cloud: boolean;
  readonly dust: readonly [number, number] | null;
  readonly wind: 'leaf' | 'seed' | 'grit';
}
export const LIVING_DESIGN: Readonly<Record<LivingSite, SiteDesign>> = {
  bridge: {birds: 4, skyY: 246, cloud: true, dust: null, wind: 'leaf'},
  road: {birds: 3, skyY: 222, cloud: true, dust: [690,748], wind: 'leaf'},
  water: {birds: 5, skyY: 252, cloud: true, dust: [660,735], wind: 'seed'},
  airport: {birds: 0, skyY: 224, cloud: false, dust: null, wind: 'grit'},
};
export const wrap = (n:number, period:number):number => ((n%period)+period)%period;
export const clamp01 = (n:number):number => Math.max(0,Math.min(1,n));
export const pixel = (n:number):number => Math.round(n/2)*2;
export const advanceLivingClock = (elapsed:number,delta:number,active:boolean,reduced:boolean):number =>
  active && !reduced && Number.isFinite(delta) ? elapsed + Math.max(0,Math.min(delta,100)) : elapsed;
export function birdPose(elapsed:number,index:number,site:LivingSite){
  const cycle=wrap(elapsed+index*430,24000), progress=cycle/24000;
  const x=-160+progress*2240, y=LIVING_DESIGN[site].skyY+Math.sin(elapsed/1600+index*.6)*13+(index%3)*18;
  return {x:pixel(x),y:pixel(y),wing:Math.floor(wrap(elapsed+index*100,600)/150),alpha:.78};
}
export function planePose(elapsed:number){
  const t=wrap(elapsed+2400,17000),p=clamp01(t/12500);
  return {x:pixel(-110+2140*p),y:pixel(220-46*p+Math.sin(p*Math.PI)*9),alpha: t<12500?Math.min(1,t/700,(12500-t)/700):0};
}
export function windPose(elapsed:number,index:number){
  const t=wrap(elapsed+index*870,11000),p=t/11000;
  return {x:pixel(-50+2020*p),y:pixel(895+Math.sin(t/680+index)*32+(index%3)*22),alpha:Math.min(1,p*8,(1-p)*8),flip:Math.floor(t/230)%2===0};
}
export function dustPose(elapsed:number,index:number){
  const p=wrap(elapsed+index*310,2900)/2900;
  return {x:pixel(12+p*78),y:pixel(-4-p*50),size:2+Math.floor(p*3),alpha:Math.sin(p*Math.PI)*.38};
}
export function ripplePose(elapsed:number,index:number){
  const p=wrap(elapsed+index*540,3400)/3400;
  return {x:pixel(p*38),width:12+pixel(34*p),alpha:Math.sin(Math.PI*p)*.68};
}

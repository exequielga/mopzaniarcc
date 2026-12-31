import type {ItemKind} from '../gameplay/types';
import type {PowerKind} from '../gameplay/PowerUpSystem';

/** Visual policy only. Never changes collision, score, random spawn or audio. */
export type JuiceTone='requirement'|'extra'|'star'|'combo'|'warning'|'power'|'shield';
export interface CaptureCue {readonly kind:ItemKind;readonly streak:number;readonly combo:boolean;readonly protectedHit:boolean;readonly bonus:boolean;readonly bad:boolean}
export interface JuiceStyle {readonly tone:JuiceTone;readonly color:number;readonly accent:number;readonly count:number;readonly radius:number;readonly duration:number;readonly priority:number;readonly tier:number}
export const POWER_COLORS:Readonly<Record<PowerKind,number>>={'power-magnet':0x60d8ff,'power-slow':0xc6a6ff,'power-double':0xffd16a,'power-shield':0x82e8b2};
const COLORS:Partial<Record<ItemKind,number>>={profesionales:0x8bd6ff,experiencia:0xffcc75,recursos:0x99e8b1,documentos:0xc5baff};
export const comboTier=(streak:number):number=>streak>=15?4:streak>=10?3:streak>=6?2:streak>=3?1:0;
export function captureStyle(c:CaptureCue):JuiceStyle{
 const tier=comboTier(c.streak);
 if(c.protectedHit)return{tone:'shield',color:0x82e8b2,accent:0xe3fff1,count:10,radius:66,duration:440,priority:4,tier:0};
 if(c.bad)return{tone:'warning',color:0xf3a38a,accent:0xffdfce,count:5,radius:40,duration:300,priority:1,tier:0};
 if(c.kind.startsWith('power-'))return{tone:'power',color:POWER_COLORS[c.kind as PowerKind],accent:0xeafaff,count:12,radius:72,duration:470,priority:4,tier:0};
 if(c.combo)return{tone:'combo',color:0xffd45f,accent:0xfff4ce,count:8+2*tier,radius:56+8*tier,duration:380+30*tier,priority:3+tier,tier};
 if(c.kind==='estrella')return{tone:'star',color:0xffd763,accent:0xfff8d7,count:10,radius:65,duration:420,priority:3,tier:0};
 if(c.bonus)return{tone:'extra',color:0xffd763,accent:0xfff8d7,count:7,radius:54,duration:360,priority:2,tier:0};
 return{tone:'requirement',color:COLORS[c.kind]??0x8bd6ff,accent:0xf1faff,count:6,radius:48,duration:320,priority:1,tier:0};
}
export const VISUAL_LIMITS=Object.freeze({bursts:6,reducedBursts:3,particlesPerBurst:16,reducedParticlesPerBurst:7,labels:12});
export function visualDelta(delta:number):number{return Number.isFinite(delta)?Math.max(0,Math.min(100,delta)):0;}
/** Hysteresis prevents quality flicker; never changes gameplay or HUD. */
export type EffectsProfile = 'auto' | 'standard' | 'high';
export function effectsProfile(value: unknown): EffectsProfile {
 return value === 'standard' || value === 'high' ? value : 'auto';
}
export class VisualBudget {
 private profile: EffectsProfile = 'auto';
 get mode(): EffectsProfile { return this.profile; }
 setProfile(mode: EffectsProfile): void {
  if (mode === this.profile) return;
  this.profile = mode;
  this.lowMs = this.goodMs = 0;
  this.economical = mode === 'standard';
 }
 private lowMs=0;private goodMs=0;private economical=false;
 update(fps:number,delta:number):void{
  if (this.profile !== 'auto') return;
  const ms=visualDelta(delta);if(!Number.isFinite(fps)||fps<=0)return;
  if(!this.economical){this.lowMs=fps<42?this.lowMs+ms:0;if(this.lowMs>=1400){this.economical=true;this.lowMs=0;this.goodMs=0;}}
  else{this.goodMs=fps>=55?this.goodMs+ms:0;if(this.goodMs>=3000){this.economical=false;this.goodMs=0;this.lowMs=0;}}
 }
 get reduced():boolean{return this.economical;}
 get maxBursts():number{return this.economical?VISUAL_LIMITS.reducedBursts:VISUAL_LIMITS.bursts;}
 count(requested:number):number{return Math.max(0,Math.min(requested,this.economical?VISUAL_LIMITS.reducedParticlesPerBurst:VISUAL_LIMITS.particlesPerBurst));}
}
export const finalTier=(remaining:number):'none'|'final'|'critical'=>remaining<=0||remaining>10000?'none':remaining<=3000?'critical':'final';
export const powerWarning=(remaining:number):boolean=>remaining>0&&remaining<=2000;


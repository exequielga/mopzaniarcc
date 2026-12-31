import { ArcadeFeedbackModel, powerFraction, type CaptureFeedback } from './ArcadeFeedbackModel';
import { POWERS, type PowerKind } from '../gameplay/PowerUpSystem';
import './arcade-feedback.css';
import './capture-feedback.css';
import {comboTier,finalTier,powerWarning} from './JuiceModel';
import './juice05g.css';
import type {RoundEvent} from '../gameplay/RoundEventSystem';
import {comboPresentation} from './ArcadeEventPresentation';
import {preferences} from '../settings';

interface Frame { now: number; remaining: number; score: number; streak: number; multiplier: number; power: PowerKind | undefined; powerRemaining: number }
/** One bounded HUD component for all four missions. No timers, listeners, sprites or new media. */
export class ArcadeFeedback {
 private readonly model: ArcadeFeedbackModel;
 private readonly notice = document.createElement('aside');
 private readonly heading = document.createElement('strong');
 private readonly detail = document.createElement('small');
 private readonly multiplierBadge=document.createElement('b');
 private readonly combo: HTMLElement | null;
 private readonly comboText: HTMLElement | null;
 private readonly comboDetail = document.createElement('small');
 private readonly score: HTMLElement | null;
 private readonly clock: HTMLElement | null;
 private readonly scoreLabel: HTMLElement | null;
 private readonly originalLabel: string;
 private readonly cards: NodeListOf<HTMLElement>;
 private highlighted: HTMLElement | undefined;
 private cueUntil = 0;
 private shownKey = '';
 private disposed = false;
 private outroBase=0;private outroElapsed=0;private outroDuration=0;private ending=false;
 private readonly history:{id:string;tier:number;title:string;at:number}[]=[];
 constructor(private readonly root: HTMLElement, record: number) {
  this.model = new ArcadeFeedbackModel(record);
  root.classList.add('arcade04-ready','arcade06b-ready');
  this.notice.className = 'arcade-callout';this.notice.hidden = true;
  this.notice.setAttribute('role','status');this.notice.setAttribute('aria-atomic','true');
  const rays=document.createElement('i');rays.className='arcade06b-rays';rays.setAttribute('aria-hidden','true');this.multiplierBadge.className='arcade06b-multiplier';
  this.notice.append(rays,this.heading,this.multiplierBadge,this.detail);root.append(this.notice);
  this.combo = root.querySelector<HTMLElement>('.hud-combo');
  this.comboText = this.combo?.querySelector('b') ?? null;
  this.comboDetail.className='arcade-combo-detail';
  this.combo?.append(this.comboDetail);
  this.score=root.querySelector('.hud-score');this.clock=root.querySelector('.hud-clock');
  this.scoreLabel=this.score?.querySelector<HTMLElement>(':scope > span')??null;
  this.originalLabel=this.scoreLabel?.textContent??'';
  this.cards=root.querySelectorAll<HTMLElement>('.requirement-hud > div');
 }
 /** Reuse the score caption and the existing category cards. Use game time so
  * cues freeze on pause, and never cover the basket or priority notices. */
 private clearCue():void {
  if(!this.cueUntil)return;
  this.cueUntil=0;
  this.highlighted?.removeAttribute('data-capture');
  this.highlighted=undefined;
  if(this.scoreLabel){
   this.scoreLabel.textContent=this.originalLabel;
   this.scoreLabel.removeAttribute('data-capture');
  }
 }
 private showCue(now:number,c:CaptureFeedback):void {
  const tone=c.protectedHit?'shield':c.bad?'error':c.powerLabel?'power':
   c.bonus||!c.requirement?'extra':c.categoryCompleted?'complete':'hit';
  const delta=c.points>0?'+'+c.points:String(c.points);
  const message=tone==='shield'?'◆ ESCUDO':tone==='error'?
   (c.points<0?'× '+delta:'× ERROR'):tone==='power'?'◆ PODER':
   tone==='extra'?'★ '+delta:tone==='complete'?'✓ LISTO':'✓ '+delta;
  const card=c.requirement&&c.categoryIndex!==undefined?this.cards[c.categoryIndex]:undefined;
  if(this.highlighted!==card)this.highlighted?.removeAttribute('data-capture');
  this.highlighted=card;
  if(card)card.dataset.capture=tone;
  if(this.scoreLabel){
   this.scoreLabel.dataset.capture=tone;
   this.scoreLabel.textContent=message;
  }
  this.cueUntil=now+(preferences.visualCues?1450:950);
 }
 capture(now: number, feedback: CaptureFeedback): void {
  if(this.disposed||this.ending)return;
  this.model.capture(now,feedback);
  this.showCue(now,feedback);
  if(feedback.categoryCompleted)this.highlighted?.classList.add('requirement-completed06b');
  this.paintNotice(now);
 }
 event(now:number,event:RoundEvent,missingNames:readonly string[]):boolean{if(this.disposed||this.ending)return false;const accepted=this.model.event(now,event,missingNames);this.paintNotice(now);return accepted;}
 life(now:number,lives:number):void{if(!this.disposed&&!this.ending){this.model.life(now,lives);this.paintNotice(now);}}
 finish(now:number,reason?:'lives'|'timeout'):void{
  if(this.disposed)return;this.clearCue();this.ending=true;this.outroBase=now;this.outroElapsed=0;this.root.classList.remove('arcade04-active');
  if(reason)this.model.end(now,reason);
  if(this.combo)this.combo.hidden=true;
  const notice=this.model.notice(now);if(notice?.id==='team-complete'||notice?.id==='game-over'){this.outroDuration=notice.until-now;this.root.classList.add('arcade06b-outro');this.paintNotice(now);}else this.destroy();
 }
 updateAfterCollection(delta:number):void{if(!this.ending||this.disposed)return;this.outroElapsed+=Math.max(0,Math.min(100,delta));this.paintNotice(this.outroBase+this.outroElapsed);if(this.outroElapsed>=this.outroDuration)this.destroy();}
 private paintNotice(now:number):void{
  const notice=this.model.notice(now),key=notice?String(notice.serial):'';
  if(key===this.shownKey)return;this.shownKey=key;this.notice.getAnimations({subtree:true}).forEach(a=>a.cancel());this.notice.hidden=!notice;
  if(!notice){this.heading.textContent='';this.detail.textContent='';return;}
  this.notice.dataset.tone=notice.tone;this.notice.dataset.event=notice.id;this.notice.dataset.tier=String(notice.tier);this.notice.dataset.priority=String(notice.priority);
  this.heading.textContent=notice.headline??notice.title;this.multiplierBadge.textContent=notice.multiplier?`×${notice.multiplier}`:'';this.multiplierBadge.hidden=!notice.multiplier;this.detail.textContent=notice.detail;
  this.history.push({id:notice.id,tier:notice.tier,title:notice.title,at:now});if(this.history.length>24)this.history.shift();
  if(!preferences.reducedMotion&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)this.notice.animate([{opacity:0,transform:'translateY(9px) scale(.76)',offset:0},{opacity:.8,transform:'translateY(2px) scale(.9)',offset:.04},{opacity:1,transform:'translateY(0) scale(1.08)',offset:.13},{opacity:1,transform:'scale(1)',offset:.25},{opacity:1,transform:'scale(1)',offset:.78},{opacity:0,transform:'translateY(-12px) scale(.98)',offset:1}],{duration:Math.max(1,notice.until-now),easing:'ease-out',fill:'both'});
 }
 update(f: Frame): void {
  if (this.disposed||this.ending) return;
  if(this.cueUntil&&f.now>=this.cueUntil)this.clearCue();
  if(!this.root.classList.contains('arcade04-active'))this.root.classList.add('arcade04-active');
  this.model.update(f.now,f.remaining,f.score);
  this.paintNotice(f.now);
  if(this.combo){const tier=String(comboTier(f.streak));if(this.combo.dataset.juiceTier!==tier)this.combo.dataset.juiceTier=tier;if(this.combo.hidden!==(f.streak<2))this.combo.hidden=f.streak<2;if(this.comboText){const text=f.multiplier>1?`${comboPresentation(f.streak,f.multiplier).name} ×${f.multiplier}`:`RACHA`;if(this.comboText.textContent!==text)this.comboText.textContent=text;}const detail=`${f.streak} aciertos seguidos`;if(this.comboDetail.textContent!==detail)this.comboDetail.textContent=detail;}
  if(this.score){const tone=this.model.pulse(f.now)??'';if(this.score.dataset.arcadeTone!==tone)this.score.dataset.arcadeTone=tone;}
  if(this.clock){const tier=finalTier(f.remaining);if(this.clock.dataset.juiceFinal!==tier)this.clock.dataset.juiceFinal=tier;this.clock.classList.toggle('arcade-final',f.remaining<=10000&&f.remaining>0);const value=`${Math.round(Math.max(0,Math.min(100,f.remaining/100)))}%`;if(this.clock.style.getPropertyValue('--arcade-final-left')!==value)this.clock.style.setProperty('--arcade-final-left',value);}
  const power=this.root.querySelector<HTMLElement>('#power-up');
  if(power){if(f.power){if(power.dataset.juicePower!==f.power)power.dataset.juicePower=f.power;const warning=String(powerWarning(f.powerRemaining));if(power.dataset.juiceWarning!==warning)power.dataset.juiceWarning=warning;const value=`${Math.round(powerFraction(f.powerRemaining,POWERS[f.power].duration)*100)}%`;if(power.style.getPropertyValue('--arcade-power-left')!==value)power.style.setProperty('--arcade-power-left',value);}else{delete power.dataset.juicePower;delete power.dataset.juiceWarning;if(power.style.getPropertyValue('--arcade-power-left'))power.style.removeProperty('--arcade-power-left');}}
 }
 diagnostics(){return{ending:this.ending,disposed:this.disposed,history:[...this.history]};}
 destroy(): void {
  if(this.disposed)return;this.clearCue();this.disposed=true;
  this.notice.getAnimations({subtree:true}).forEach(a=>a.cancel());this.root.classList.remove('arcade04-active','arcade04-ready','arcade06b-ready','arcade06b-outro');this.notice.remove();this.comboDetail.remove();
  if(this.combo){this.combo.hidden=true;delete this.combo.dataset.juiceTier;}
  if(this.score)delete this.score.dataset.arcadeTone;
  if(this.clock){this.clock.classList.remove('arcade-final');this.clock.style.removeProperty('--arcade-final-left');delete this.clock.dataset.juiceFinal;}
  const power=this.root.querySelector<HTMLElement>('#power-up');if(power){power.style.removeProperty('--arcade-power-left');delete power.dataset.juicePower;delete power.dataset.juiceWarning;}
 }
}


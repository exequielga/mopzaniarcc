import { ArcadeFeedbackModel, powerFraction, type CaptureFeedback } from './ArcadeFeedbackModel';
import { POWERS, type PowerKind } from '../gameplay/PowerUpSystem';
import './arcade-feedback.css';
import {comboTier,finalTier,powerWarning} from './JuiceModel';
import './juice05g.css';

interface Frame { now: number; remaining: number; score: number; streak: number; multiplier: number; power: PowerKind | undefined; powerRemaining: number }
/** One bounded HUD component for all four missions. No timers, listeners, sprites or new media. */
export class ArcadeFeedback {
 private readonly model: ArcadeFeedbackModel;
 private readonly notice = document.createElement('aside');
 private readonly heading = document.createElement('strong');
 private readonly detail = document.createElement('small');
 private readonly combo: HTMLElement | null;
 private readonly comboText: HTMLElement | null;
 private readonly comboDetail = document.createElement('small');
 private readonly score: HTMLElement | null;
 private readonly clock: HTMLElement | null;
 private shownKey = '';
 private disposed = false;
 constructor(private readonly root: HTMLElement, record: number) {
  this.model = new ArcadeFeedbackModel(record);
  root.classList.add('arcade04-ready');
  this.notice.className = 'arcade-callout';this.notice.hidden = true;
  this.notice.setAttribute('role','status');this.notice.setAttribute('aria-atomic','true');
  this.notice.append(this.heading,this.detail);root.append(this.notice);
  this.combo = root.querySelector<HTMLElement>('.hud-combo');
  this.comboText = this.combo?.querySelector('b') ?? null;
  this.comboDetail.className='arcade-combo-detail';
  this.combo?.append(this.comboDetail);
  this.score=root.querySelector('.hud-score');this.clock=root.querySelector('.hud-clock');
 }
 capture(now: number, feedback: CaptureFeedback): void { if (!this.disposed) this.model.capture(now, feedback); }
 update(f: Frame): void {
  if (this.disposed) return;
  if(!this.root.classList.contains('arcade04-active'))this.root.classList.add('arcade04-active');
  this.model.update(f.now,f.remaining,f.score);
  const notice=this.model.notice(f.now),key=notice ? `${notice.title}|${notice.detail}|${notice.tone}` : '';
  if(key!==this.shownKey){this.shownKey=key;this.notice.hidden=!notice;if(notice){this.notice.dataset.tone=notice.tone;this.heading.textContent=notice.title;this.detail.textContent=notice.detail;}else{this.heading.textContent='';this.detail.textContent='';}}
  if(this.combo){const tier=String(comboTier(f.streak));if(this.combo.dataset.juiceTier!==tier)this.combo.dataset.juiceTier=tier;if(this.combo.hidden!==(f.streak<2))this.combo.hidden=f.streak<2;if(this.comboText){const text=f.multiplier>1?`COMBO ×${f.multiplier}`:`RACHA`;if(this.comboText.textContent!==text)this.comboText.textContent=text;}const detail=`${f.streak} aciertos seguidos`;if(this.comboDetail.textContent!==detail)this.comboDetail.textContent=detail;}
  if(this.score){const tone=this.model.pulse(f.now)??'';if(this.score.dataset.arcadeTone!==tone)this.score.dataset.arcadeTone=tone;}
  if(this.clock){const tier=finalTier(f.remaining);if(this.clock.dataset.juiceFinal!==tier)this.clock.dataset.juiceFinal=tier;this.clock.classList.toggle('arcade-final',f.remaining<=10000&&f.remaining>0);const value=`${Math.round(Math.max(0,Math.min(100,f.remaining/100)))}%`;if(this.clock.style.getPropertyValue('--arcade-final-left')!==value)this.clock.style.setProperty('--arcade-final-left',value);}
  const power=this.root.querySelector<HTMLElement>('#power-up');
  if(power){if(f.power){if(power.dataset.juicePower!==f.power)power.dataset.juicePower=f.power;const warning=String(powerWarning(f.powerRemaining));if(power.dataset.juiceWarning!==warning)power.dataset.juiceWarning=warning;const value=`${Math.round(powerFraction(f.powerRemaining,POWERS[f.power].duration)*100)}%`;if(power.style.getPropertyValue('--arcade-power-left')!==value)power.style.setProperty('--arcade-power-left',value);}else{delete power.dataset.juicePower;delete power.dataset.juiceWarning;if(power.style.getPropertyValue('--arcade-power-left'))power.style.removeProperty('--arcade-power-left');}}
 }
 destroy(): void {
  if(this.disposed)return;this.disposed=true;
  this.root.classList.remove('arcade04-active','arcade04-ready');this.notice.remove();this.comboDetail.remove();
  if(this.combo){this.combo.hidden=true;delete this.combo.dataset.juiceTier;}
  if(this.score)delete this.score.dataset.arcadeTone;
  if(this.clock){this.clock.classList.remove('arcade-final');this.clock.style.removeProperty('--arcade-final-left');delete this.clock.dataset.juiceFinal;}
  const power=this.root.querySelector<HTMLElement>('#power-up');if(power){power.style.removeProperty('--arcade-power-left');delete power.dataset.juicePower;delete power.dataset.juiceWarning;}
 }
}

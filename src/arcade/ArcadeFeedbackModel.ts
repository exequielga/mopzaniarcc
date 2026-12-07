/** Presentation only. Reads the active-round clock and the real score; never changes gameplay. */
export type ArcadeTone = 'success' | 'combo' | 'power' | 'record' | 'final' | 'warning';
export interface ArcadeNotice { title: string; detail: string; tone: ArcadeTone; priority: number; until: number }
export interface CaptureFeedback { points: number; streak: number; multiplier: number; requirement: boolean; categoryCompleted: boolean; allComplete: boolean; powerLabel?: string; protectedHit: boolean; bad: boolean; bonus: boolean; combo: boolean }
export const capturePointsLabel = (points: number, bad: boolean, bonus: boolean): string => bad ? (points < 0 ? `${points} · ¡TÚ PUEDES!` : '¡TÚ PUEDES!') : bonus ? `¡EXTRA! +${points}` : `+${points}`;
export function powerFraction(remaining: number, duration: number): number {
 return Number.isFinite(remaining) && Number.isFinite(duration) && duration > 0 ? Math.max(0, Math.min(1, remaining / duration)) : 0;
}
export class ArcadeFeedbackModel {
 private current: ArcadeNotice | undefined;
 private recordShown = false;
 private completeShown = false;
 private finalShown = false;
 private pulseUntil = 0;
 private pulseTone: ArcadeTone = 'success';
 constructor(private readonly previousRecord: number) {}
 private offer(now: number, title: string, detail: string, tone: ArcadeTone, priority: number, duration: number): boolean {
  if (this.current && this.current.until > now && this.current.priority >= priority) return false;
  this.current = {title, detail, tone, priority, until: now + duration};return true;
 }
 capture(now: number, c: CaptureFeedback): void {
  this.pulseTone = c.bad && !c.protectedHit ? 'warning' : c.powerLabel || c.protectedHit ? 'power' : c.combo ? 'combo' : 'success';
  this.pulseUntil = now + 260;
  if (c.bad && !c.protectedHit) return; // Do not cover useful feedback with punishment.
  if (c.allComplete && !this.completeShown) {
   this.completeShown = true;
   this.offer(now, '¡EQUIPO COMPLETO!', '¡Ya tienes los cuatro requisitos!', 'success', 100, 2400);
  } else if (c.protectedHit) this.offer(now, '¡ESCUDO!', '¡Te protegió de un error!', 'power', 80, 1600);
  else if (c.powerLabel) this.offer(now, c.powerLabel, '¡Aprovecha tu poder!', 'power', 80, 1600);
  else if (c.combo) this.offer(now, `¡COMBO ×${c.multiplier}!`, `${c.streak} aciertos seguidos`, 'combo', 65, 1450);
  else if (c.categoryCompleted) this.offer(now, '¡REQUISITO LISTO!', '¡Un paso más hacia tu obra!', 'success', 45, 1200);
 }
 update(now: number, remaining: number, score: number): void {
  if (remaining > 0 && remaining <= 10000 && !this.finalShown) {
   this.finalShown = this.offer(now, '¡RECTA FINAL!', '¡Cada acierto cuenta!', 'final', 55, 1800);
  }
  if (this.previousRecord > 0 && score > this.previousRecord && !this.recordShown) {
   // A live score can still decrease; the existing result system grants the actual record.
   this.recordShown = this.offer(now, '¡SUPERASTE TU MARCA!', '¡Sigue así!', 'record', 60, 1600);
  }
 }
 notice(now: number): ArcadeNotice | undefined { return this.current && now < this.current.until ? this.current : undefined; }
 pulse(now: number): ArcadeTone | undefined { return now < this.pulseUntil ? this.pulseTone : undefined; }
}

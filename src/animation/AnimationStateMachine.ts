import type { AnimationName } from './manifest';

const PRIORITY: Record<AnimationName, number> = {
  idle: 0, run: 0, blink: 10, 'run-start': 20, 'run-stop': 20, turn: 30,
  wave: 35, recover: 40, catch: 60, bonus: 70, hit: 80, celebrate: 90, encourage: 100, victory: 100,
  'review-documents':110,'approval-stamp':110,'start-construction':110,'watch-construction':110,clap:110,'victory-jump':110,trophy:110,
  'powerup-activate':72,'magnet-catch':62,'shield-impact':85,'super-combo':75,'star-catch':73,'record-celebration':115,'mission-complete':115,'tired-idle':100,
};
export class AnimationStateMachine {
  state: AnimationName = 'idle';
  request(next: AnimationName, force = false): boolean {
    if (next === this.state || (!force && PRIORITY[next] < PRIORITY[this.state])) return false;
    this.state = next;
    return true;
  }
  complete(moving: boolean): AnimationName {
    this.state = this.state === 'hit' ? 'recover' : moving ? 'run' : 'idle';
    return this.state;
  }
}

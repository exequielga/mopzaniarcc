/** Uses monotonic timestamps. Pause time never becomes active game time. */
export class SessionSystem {
  elapsed = 0;
  state: 'ready' | 'playing' | 'paused' | 'finished' = 'ready';
  private last = 0;
  constructor(readonly durationMs: number) {}
  start(now: number): void { this.elapsed = 0; this.last = now; this.state = 'playing'; }
  tick(now: number): number {
    const delta = Math.max(0, now - this.last);
    this.last = Math.max(now, this.last);
    if (this.state !== 'playing') return 0;
    const previous = this.elapsed;
    this.elapsed = Math.min(this.durationMs, this.elapsed + delta);
    if (this.elapsed === this.durationMs) this.state = 'finished';
    return this.elapsed - previous;
  }
  pause(now: number): void { if (this.state === 'playing') { this.tick(now); if (this.state === 'playing') this.state = 'paused'; } }
  resume(now: number): void { if (this.state === 'paused') { this.last = now; this.state = 'playing'; } }
  get remaining(): number { return Math.max(0, this.durationMs - this.elapsed); }
}

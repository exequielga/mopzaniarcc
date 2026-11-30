import type { GameplayConfig } from './types';

export class MovementSystem {
  x = 960;
  previousX = 960;
  velocity = 0;
  readonly minX = 210;
  readonly maxX = 1710;
  constructor(private readonly config: GameplayConfig) {}
  update(deltaMs: number, direction: number, target: number | undefined): void {
    this.previousX = this.x;
    let remaining = Math.min(deltaMs, 250);
    while (remaining > 0) {
      const step = Math.min(remaining, 16) / 1000;
      const error = target === undefined ? undefined : target - this.x;
      // Braking-distance control avoids oscillation around pointer targets.
      const desired = direction ? direction * this.config.playerSpeed : error === undefined ? 0
        : Math.sign(error) * Math.min(this.config.playerSpeed, Math.sqrt(2 * this.config.deceleration * Math.abs(error)));
      const rate = desired === 0 || Math.sign(desired) !== Math.sign(this.velocity) ? this.config.deceleration : this.config.acceleration;
      const change = rate * step;
      this.velocity += Math.max(-change, Math.min(change, desired - this.velocity));
      if (error !== undefined && Math.abs(error) < 2 && Math.abs(this.velocity) < 100) { this.x = target!; this.velocity = 0; }
      else this.x += this.velocity * step;
      this.x = Math.max(this.minX, Math.min(this.maxX, this.x));
      if ((this.x === this.minX && this.velocity < 0) || (this.x === this.maxX && this.velocity > 0)) this.velocity = 0;
      remaining -= step * 1000;
    }
  }
}

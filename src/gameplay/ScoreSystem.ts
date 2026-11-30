import { CATEGORIES, isRequirement } from './types';
import type { Category, GameplayConfig, ItemKind } from './types';

export class ScoreSystem {
  score = 0;
  streak = 0;
  maxCombo = 0;
  catches = 0;
  mistakes = 0;
  readonly requirements: Record<Category, number> = { profesionales: 0, experiencia: 0, recursos: 0, documentos: 0 };
  constructor(private readonly config: GameplayConfig) {}
  get multiplier(): number { return 1 + this.config.comboThresholds.filter(threshold => this.streak >= threshold).length; }
  get complete(): boolean { return CATEGORIES.every(key => this.requirements[key] >= this.config.targets[key]); }
  collect(kind: ItemKind,positiveMultiplier=1,protectedHit=false): number {
    const before = this.score;
    if(kind.startsWith('power-')||protectedHit)return 0;
    if (isRequirement(kind)) {
      this.streak++;
      this.maxCombo=Math.max(this.maxCombo,this.streak);
      this.catches++;
      this.score += this.config.points * this.multiplier * Math.min(2,Math.max(1,positiveMultiplier));
      this.requirements[kind] = Math.min(this.config.targets[kind], this.requirements[kind] + 1);
    } else if (kind === 'estrella') this.score += this.config.bonusPoints*Math.min(2,Math.max(1,positiveMultiplier));
    else {
      this.streak = 0;
      this.mistakes++;
      this.score = Math.max(0, this.score - this.config.badPoints);
    }
    return this.score - before;
  }
  miss(kind: ItemKind): void { if (this.config.breakComboOnMiss && isRequirement(kind)) this.streak = 0; }
}

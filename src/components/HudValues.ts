/** One instance per HUD. Keep scalar snapshots because gameplay mutates
 * the same requirements and targets objects throughout a round. */
export class HudValues<K extends string> {
  private stage?: number;
  private total?: number;
  private seconds?: number;
  private readonly points: HTMLElement;
  private readonly clock: HTMLElement;
  private readonly time: HTMLElement;
  private readonly rows;

  constructor(private readonly root: HTMLElement, keys: readonly K[], progress: boolean) {
    this.points = root.querySelector<HTMLElement>('.hud-score b')!;
    this.clock = root.querySelector<HTMLElement>('.hud-clock')!;
    this.time = this.clock.querySelector<HTMLElement>('b')!;
    const nodes = root.querySelectorAll<HTMLElement>('.requirement-hud > div');
    this.rows = keys.map((key, i) => {
      const node = nodes[i]!;
      return { key, node, label: node.querySelector('b')!,
        bar: progress ? node.querySelector('i') : null, count: NaN, target: NaN };
    });
  }

  update(stage: number, total: number, remaining: number,
         counts: Readonly<Record<K, number>>, targets: Readonly<Record<K, number>>) {
    if (this.stage !== stage) {
      this.stage = stage;
      this.root.dataset.score = String(stage);
    }
    if (this.total !== total) {
      this.total = total;
      this.points.textContent = String(total).padStart(5, '0');
    }
    const seconds = Math.ceil(remaining / 1000);
    if (this.seconds !== seconds) {
      this.seconds = seconds;
      this.time.textContent = String(Math.floor(seconds / 60)).padStart(2, '0') + ':' +
        String(seconds % 60).padStart(2, '0');
      this.clock.classList.toggle('urgent', seconds <= 10);
    }
    for (const row of this.rows) {
      const count = counts[row.key], target = targets[row.key];
      if (row.count === count && row.target === target) continue;
      row.count = count;
      row.target = target;
      row.label.textContent = `${count} / ${target}`;
      row.bar?.style.setProperty('--progress', `${count / target * 100}%`);
      row.node.classList.toggle('complete', count >= target);
    }
  }
}

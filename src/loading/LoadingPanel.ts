import type Phaser from 'phaser';
import './loading-panel.css';

const stages = {
  Boot: 'Configurando el juego',
  Preload: 'Preparando a Hormigón',
  Menu: 'Abriendo el menú',
  Mopzania: 'Preparando el desafío',
  MissionSelection: 'Preparando las misiones',
  MissionLoader: 'Cargando la obra',
};
const tips = [
  'Los puentes unen comunidades y acortan los viajes entre ellas.',
  'Las señales de tránsito ayudan a que todos compartamos el camino con seguridad.',
  'Las redes de agua potable llevan agua segura hasta las viviendas.',
  'Las luces de la pista guían a los pilotos durante el aterrizaje.',
];
const firstTip = {bridge:0,road:1,water:2,airport:3};

export function loadingPanel(scene: Phaser.Scene, root: HTMLElement, stage: keyof typeof stages,
  mission?: {name: string; environment: keyof typeof firstTip}): void {
  const loader = scene.load;
  const start = () => {
    if (!loader.totalToLoad) return;
    scene.game.events.emit('mop-load-start',stage,loader.totalToLoad);
    const panel = document.createElement('section');
    panel.className = 'work-loading';
    panel.innerHTML = `
      <div class="work-card">
        <div class="work-brand">MOPZANIA</div>
        <svg viewBox="0 0 960 200" aria-hidden="true" focusable="false">
          <circle cx="746" cy="88" r="65" fill="#ffe185"/>
          <path fill="#489acd" d="M0 130 151 31 278 124 430 60 630 150 852 54 960 123V200H0Z"/>
          <path fill="#87cce3" d="m104 62 47-31 52 38-45-11-19 9-14-10Z"/>
          <path fill="#176291" d="M0 105Q190 66 350 165T960 99V200H0Z"/>
          <path fill="#25bbc4" d="M0 170Q160 159 350 175T960 164V200H0Z"/>
          <path stroke="#ffca49" fill="none" stroke-width="7" d="M0 127Q210 126 266 28Q463 218 694 28Q770 127 960 127"/>
          <path stroke="#ffe8a6" stroke-width="4" d="M188 101V132M350 90V132M406 115V132M555 112V132M613 84V132M760 86V132"/>
          <path stroke="#ffad3b" stroke-width="23" d="M266 15V181M694 15V181"/>
          <path stroke="#08294c" stroke-width="18" d="M0 137H960M229 180H304M657 180H731"/>
          <path stroke="#fff0b0" stroke-width="6" d="M0 128H960"/>
          <path stroke="#a9f6eb" stroke-width="5" d="M48 185H152M395 182H482M515 191H562M785 176H851"/>
        </svg>
        <h1 tabindex="-1"></h1>
        <div class="work-stats"><span role="status"></span><strong></strong></div>
        <progress max="1" value="0"></progress>
        <div class="work-count"></div>
        <div class="work-tip"><b>¿SABÍAS QUE…?</b><p></p></div>
      </div>`;
    const title = panel.querySelector('h1')!;
    title.textContent = mission?.name ?? stages[stage];
    const status = panel.querySelector('span')!;
    const label = mission ? stages[stage] : 'Recursos de esta etapa';
    const bar = panel.querySelector('progress')!;
    bar.setAttribute('aria-label', stages[stage]);
    const value = panel.querySelector('strong')!;
    const count = panel.querySelector('.work-count')!;
    const tip = panel.querySelector('p')!;
    let index = mission ? firstTip[mission.environment] : Object.keys(stages).indexOf(stage) % tips.length;
    tip.textContent = tips[index]!;
    root.classList.remove('showing-results');
    root.dataset.screen = mission ? 'loading-mission' : 'loading';
    root.replaceChildren(panel);
    title.focus({preventScroll:true});
    let retries = 0;
    let last = '';
    const render = (fraction: number) => {
      const total = loader.totalToLoad;
      const done = Math.round(fraction * total);
      const text = retries ? 'Reintentando la descarga…' : done === total ? 'Procesando recursos…' : label;
      if (status.textContent !== text) status.textContent = text;
      const next = done + ' de ' + total + ' recursos revisados';
      if (last === next) return;
      last = next;
      count.textContent = next;
      bar.value = fraction;
      value.textContent = Math.floor(100 * done / total) + ' %';
    };
    const retry = (delta: number) => {
      retries += delta;
      render(loader.progress);
    };
    const timer = window.setInterval(() => {
      index = (index + 1) % tips.length;
      tip.textContent = tips[index]!;
    }, 6500);
    const complete = () => dispose(false);
    const shutdown = () => dispose(true);
    const dispose = (cancelled:boolean) => {
      scene.game.events.emit('mop-load-end',loader.totalFailed,cancelled);
      window.clearInterval(timer);
      loader.off('progress', render);
      loader.off('resource-retry', retry);
      loader.off('complete', complete);
      scene.events.off('shutdown', shutdown);
    };
    loader.on('progress', render);
    loader.on('resource-retry', retry);
    loader.once('complete', complete);
    scene.events.once('shutdown', shutdown);
    render(0);
  };
  loader.once('start',start);
  scene.events.once('shutdown',()=>loader.off('start',start));
}

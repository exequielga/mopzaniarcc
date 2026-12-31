import type Phaser from 'phaser';
import {resourceMemory} from './Memory';
import './monitor.css';

type Load = {stage:string; startMs:number; durationMs:number; files:number; failures:number; cancelled:boolean};
const mib = (bytes:number) => (bytes / 1048576).toFixed(1) + ' MiB';
const seconds = (ms:number) => (ms / 1000).toFixed(2) + ' s';

export function installMonitor(game: Phaser.Game) {
  if (new URLSearchParams(location.search).get('perf') !== '1') return;
  const panel = document.createElement('aside');
  panel.id = 'mop-perf';
  panel.setAttribute('aria-label','Rendimiento del juego');
  panel.innerHTML = `<header>RENDIMIENTO <strong></strong></header>
    <div>Escena <b></b></div><div>Carga <b></b></div><div>Tiempo <b></b></div>
    <div>Texturas <b></b></div><div>Audio PCM <b></b></div><div>Binarios <b></b></div>
    <div>Recursos est. <b></b></div><footer>F8 · ocultar &nbsp; ⇧ F8 · JSON</footer>`;
  document.body.append(panel);
  const fields = panel.querySelectorAll('strong,b');
  const history: Load[] = [];
  let current: Load | undefined;
  function begin(stage:string, files:number) {
    current = {stage, files, startMs: performance.now(), durationMs:0, failures:0,cancelled:false};
  }
  function end(failures:number, cancelled:boolean) {
    if (!current) return;
    history.push({...current, failures, cancelled, durationMs:performance.now()-current.startMs});
    if (history.length > 60) history.shift();
    current = undefined;
  }
  function sample() {
    const load = current ? {...current,durationMs:performance.now()-current.startMs} : history.at(-1);
    const scene = game.scene.getScenes(true,true)[0]?.sys.settings.key ?? 'Inicio';
    const fps = game.loop.actualFps;
    return {scene, fps:Number.isFinite(fps)?Math.round(fps):0, memory:resourceMemory(game), load};
  }
  function render() {
    if (panel.hidden || document.hidden || !game.isBooted || !game.textures) return;
    const {scene,fps,memory:m,load} = sample();
    const values = [fps+' FPS',scene,load?.stage ?? '—',
      load ? seconds(load.durationMs)+(current?' …':load.cancelled?' · cancelada':load.failures?' · con fallos':'') : '—',
      m.textures+' · '+mib(m.rgba),mib(m.audio),mib(m.binary),mib(m.estimatedBytes)];
    values.forEach((v,i)=>{if(fields[i]!.textContent!==v) fields[i]!.textContent=v;});
  }
  function key(event:KeyboardEvent) {
    if (event.key !== 'F8' || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    if (!event.shiftKey) { panel.hidden = !panel.hidden; render(); return; }
    if (!game.isBooted) return;
    const report = {capturedAt:new Date().toISOString(), ...sample(), loading:!!current, history,
      units:'Memory in bytes. RGBA8 texture estimate + decoded PCM + binary buffers. Not total process memory.'};
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
    link.download='MOPzania-rendimiento-'+Date.now()+'.json';
    link.click();
    window.setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  }
  const timer = window.setInterval(render,1000);
  game.events.on('mop-load-start',begin);
  game.events.on('mop-load-end',end);
  window.addEventListener('keydown',key);
  game.events.once('destroy',()=>{
    clearInterval(timer);
    window.removeEventListener('keydown',key);
    game.events.off('mop-load-start',begin);
    game.events.off('mop-load-end',end);
    panel.remove();
  });
}

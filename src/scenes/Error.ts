import Phaser from 'phaser';
import { button, screen, ui } from '../ui';
import {currentArcade} from '../mopzania/Exhibition';

export class ErrorScene extends Phaser.Scene {
  constructor() { super('Error'); }
  create(data: { failures?: string[]; retryScene?: 'Boot'|'Preload'|'MissionLoader'|'Menu'|'Mopzania'; retryData?: object }): void {
    this.cameras.main.setBackgroundColor('#073b82');
    screen('<section class="error-panel" role="alert"><span class="eyebrow">CARGA INTERRUMPIDA</span><h1 tabindex="-1">Falta una pieza.</h1><p>No pudimos cargar o validar estos archivos locales:</p><ul id="failures"></ul><p>Comprueba que el servidor esté activo y que la carpeta assets y game.json estén disponibles.</p><button id="retry" class="primary">Reintentar carga ↻</button></section>', 'error');
    const list = ui.querySelector('#failures');
    for (const failure of data.failures ?? ['Recurso desconocido']) {
      const li = document.createElement('li');
      li.textContent = failure;
      list?.append(li);
    }
    const run=currentArcade(this);
    const fallback=run && !run.terminal ? 'Mopzania' : 'Menu';
    if(!data.retryScene)ui.querySelector('#retry')!.textContent='Volver al menú';
    let retrying=false;
    button('retry', () => {
      if(retrying)return;
      retrying=true;
      this.scene.start(data.retryScene ?? fallback, data.retryData ?? {});
    });
    if(run&&!run.terminal){if(!data.retryScene)run.end('load-error');const back=document.createElement('button');back.id='arcade-error-home';back.className='secondary-arcade';back.textContent='VOLVER AL DESAFÍO';back.addEventListener('click',()=>{if(!run.terminal)run.end('load-error');this.scene.start('Mopzania');});ui.querySelector('.error-panel')!.append(back);}
    if(this.registry.get('exhibition-demo-active')){const back=document.createElement('button');back.className='secondary-arcade';back.textContent='VOLVER AL DESAFÍO';back.addEventListener('click',()=>this.scene.start('Mopzania'));ui.querySelector('.error-panel')!.append(back);this.time.delayedCall(5000,()=>this.scene.start('Mopzania'));}
  }
}


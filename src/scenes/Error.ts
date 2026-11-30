import Phaser from 'phaser';
import { button, screen, ui } from '../ui';

export class ErrorScene extends Phaser.Scene {
  constructor() { super('Error'); }
  create(data: { failures?: string[] }): void {
    this.cameras.main.setBackgroundColor('#073b82');
    screen('<section class="error-panel" role="alert"><span class="eyebrow">CARGA INTERRUMPIDA</span><h1 tabindex="-1">Falta una pieza.</h1><p>No pudimos cargar o validar estos archivos locales:</p><ul id="failures"></ul><p>Comprueba que el servidor esté activo y que la carpeta assets y game.json estén disponibles.</p><button id="retry" class="primary">Reintentar carga ↻</button></section>', 'error');
    const list = ui.querySelector('#failures');
    for (const failure of data.failures ?? ['Recurso desconocido']) {
      const li = document.createElement('li');
      li.textContent = failure;
      list?.append(li);
    }
    button('retry', () => window.location.reload());
  }
}

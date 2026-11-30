import Phaser from 'phaser';
import { ART, COLLECTIBLES, LABELS, SOUNDS } from '../art';
import { ASSETS, CONFIG_PATH, localUrl } from '../assets';
import { button, screen, ui } from '../ui';
import { BridgeWorld } from '../world/BridgeWorld';

type Tab = 'world' | 'objects' | 'character' | 'audio' | 'inventory';
const tabs: readonly [Tab, string][] = [['world', 'Escenario y puente'], ['objects', 'Objetos'], ['character', 'Hormigón'], ['audio', 'Audio'], ['inventory', 'Inventario']];

/** Explicit opt-in developer tool at ?dev=assets; never linked by the public menu. */
export class Preview extends Phaser.Scene {
  private tab: Tab = 'world';
  private stage = 6;
  private world: BridgeWorld | undefined;
  constructor() { super('Preview'); }
  create(): void {
    this.tab = 'world';
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.sound.stopAll());
    this.show();
  }
  private show(): void {
    this.world?.destroy();
    this.children.removeAll(true);
    this.world = undefined;
    this.cameras.main.setBackgroundColor('#10234d');
    screen(`<section class="dev-heading"><h1 tabindex="-1">Herramientas de arte · Fase 4</h1><button id="public-menu" class="secondary-arcade">Ver menú público</button></section><nav class="dev-tabs" aria-label="Categorías de recursos">${tabs.map(([key, label]) => `<button id="tab-${key}" aria-pressed="${this.tab === key}">${label}</button>`).join('')}</nav><section id="dev-content"></section>`, 'dev-assets');
    button('public-menu', () => this.scene.start('Menu'));
    for (const [key] of tabs) button(`tab-${key}`, () => { this.sound.stopAll(); this.tab = key; this.show(); });
    const panel = ui.querySelector<HTMLElement>('#dev-content');
    if (!panel) return;
    if (this.tab === 'world') {
      this.world = new BridgeWorld(this);
      this.world.bridge.setStage(this.stage);
      panel.innerHTML = `<div class="dev-world-control"><label for="bridge-stage">Etapa estructural</label><select id="bridge-stage">${Array.from({ length: 7 }, (_, i) => `<option value="${i}">${i} · ${['Zona de intervención', 'Fundaciones', 'Pilares', 'Vigas', 'Tablero', 'Pavimento y seguridad','Inauguración'][i]}</option>`).join('')}</select><p>Inspección estática de componentes.<br>Ver otras obras: ?dev=visual&amp;mission=MISSION_ROAD / MISSION_WATER / MISSION_AIRPORT.</p></div>`;
      const select = panel.querySelector<HTMLSelectElement>('select')!;
      select.value = String(this.stage);
      select.addEventListener('change', () => { this.stage = Number(select.value); this.world?.bridge.setStage(this.stage); });
    } else if (this.tab === 'objects') {
      COLLECTIBLES.forEach((name, i) => {
        this.add.image(290 + (i % 4) * 445, 366 + Math.floor(i / 4) * 276, 'collectibles', name).setDisplaySize(190, 190);
      });
      panel.innerHTML = COLLECTIBLES.map((_, i) => `<div class="dev-object-label" style="left:${100 + (i % 4) * 445}px;top:${460 + Math.floor(i / 4) * 276}px">${LABELS[i]}<small>${i < 4 ? 'Requisito lúdico' : i < 8 ? 'Distractor' : 'Estrella · 300 puntos'}</small></div>`).join('');
    } else if (this.tab === 'character') {
      this.add.image(520, 650, 'hormigon-hd').setDisplaySize(450, 675);
      this.add.image(1320, 650, 'hormigon-basket').setDisplaySize(450, 675);
      panel.innerHTML = '<p class="dev-note">Restauración HD y pose con canasto. Comparar con los originales de referencias/. Aprobación de identidad pendiente.</p>';
    } else if (this.tab === 'audio') {
      panel.innerHTML = `<div class="dev-audio">${SOUNDS.map(key => `<button id="play-${key}" class="secondary-arcade">ESCUCHAR · ${key.toUpperCase()}</button>`).join('')}</div>`;
      SOUNDS.forEach(key => button(`play-${key}`, () => { this.sound.stopAll(); this.sound.mute = false; this.sound.play(key, { volume: .3 }); }));
    } else {
      panel.innerHTML = `<div class="dev-inventory" tabindex="0"><table><thead><tr><th>Recurso</th><th>Archivo</th><th>Dimensiones</th><th>Estado</th></tr></thead><tbody>${ART.map(asset => `<tr><td>${asset.label}</td><td><a href="${localUrl(asset.path)}" target="_blank" rel="noopener">${asset.path}</a></td><td>${asset.width} × ${asset.height}</td><td>Candidato integrado · revisión pendiente</td></tr>`).join('')}${ASSETS.map(asset => `<tr><td>${asset.label} · legado</td><td><a href="${localUrl(asset.path)}" target="_blank" rel="noopener">${asset.path}</a></td><td>Ver manifiesto</td><td>Original conservado; fuera de la experiencia pública</td></tr>`).join('')}<tr><td>Configuración</td><td>${CONFIG_PATH}</td><td>JSON</td><td>Sin partida activa</td></tr></tbody></table></div><p class="dev-note">Origen, licencia, frames, pivotes y aprobación: public/data/asset-manifest.json. La lámina conceptual no es este atlas.</p>`;
    }
  }
  update(_time: number, delta: number): void { this.world?.update(delta); }
}

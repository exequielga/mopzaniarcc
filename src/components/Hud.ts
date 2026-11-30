import { glyph, spriteIcon } from '../ui';
import {CATEGORIES} from '../gameplay/types';
import {objectDefinition} from '../education/ObjectCatalog';

export function hud(): string {
  return `<div class="mission-hud"><div class="hud-score"><span class="hud-label">PUNTOS</span><b>00000</b><small>RÉCORD —</small></div><div class="hud-clock">${spriteIcon(9)}<div><span class="hud-label">TIEMPO</span><b>01:00</b></div></div><div class="hud-combo"><span class="hud-label">COMBO</span><b>×1</b></div><div class="hud-goal"><span class="hud-label">TU MISIÓN</span><b>¡PREPARA TU EQUIPO!</b><small>Cuatro requisitos. Una gran oportunidad.</small></div><button id="pause-preview" class="icon-button" aria-label="Pausar vista previa" aria-pressed="false">${glyph('pause')}</button></div><div class="requirement-hud" aria-label="Requisitos de ejemplo">${CATEGORIES.map((key, i) => `<div>${spriteIcon(i)}<span>${objectDefinition(key).childName}<b>0 / 3</b></span><i aria-hidden="true"></i></div>`).join('')}</div>`;
}

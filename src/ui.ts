import type Phaser from 'phaser';
import { preferences, savePreferences, buttonSound } from './settings';
import {ICON_ORDER,objectUrl} from './education/ObjectCatalog';
import {openTutorial} from './education/Tutorial';

const root = document.querySelector<HTMLDivElement>('#ui');
if (!root) throw new Error('Falta el contenedor de interfaz');
export const ui = root;
export function screen(content: string, name: string): void {
  ui.classList.remove('showing-results');
  ui.innerHTML = content;
  ui.dataset.screen = name;
  ui.querySelector<HTMLElement>('h1, h2')?.focus({ preventScroll: true });
}
export function button(id: string, action: () => void): void {
  ui.querySelector<HTMLButtonElement>(`#${id}`)?.addEventListener('click', action);
}
export function spriteIcon(index: number, extra = ''): string {
  const id=ICON_ORDER[index];
  return id?`<img class="atlas-icon canonical-object ${extra}" aria-hidden="true" alt="" src="${objectUrl(id)}">`:'<span class="atlas-icon" aria-hidden="true">⏱</span>';
}

// Interface glyphs; game objects use illustrated textures.
export function glyph(name: 'sound' | 'fullscreen' | 'home' | 'pause' | 'motion'): string {
  const paths = {
    sound: '<path d="M4 13h6l8-7v28l-8-7H4z"/><path d="M24 13q10 7 0 14m5-20q18 13 0 26" fill="none"/>',
    fullscreen: '<path d="M5 15V5h10m10 0h10v10M5 25v10h10m10 0h10V25" fill="none"/>',
    home: '<path d="M3 19L20 4l17 15M9 16v19h9V24h5v11h8V16" fill="none"/>',
    pause: '<path d="M12 8v24m16-24v24" fill="none" stroke-width="7"/>',
    motion: '<path d="M4 11h20m-16 9h20M4 29h20m5-24 8 15-8 15" fill="none"/>',
  };
  return `<svg viewBox="0 0 40 40" aria-hidden="true" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round" fill="currentColor">${paths[name]}</svg>`;
}

export const brand = (): string => `<header class="brand-bar"><div class="mop-mark"><b>MOP<span>ZANIA</span></b><small>MINISTERIO DE OBRAS PÚBLICAS</small></div><div class="institution">REGISTRO DE CONTRATISTAS Y CONSULTORES<small>DIRECCIÓN GENERAL DE OBRAS PÚBLICAS</small></div></header>`;
export const controls = (): string => `<div class="utility-controls"><button id="sound" class="icon-button" aria-label="${preferences.sound ? 'Desactivar' : 'Activar'} sonido" aria-pressed="${preferences.sound}">${glyph('sound')}</button><button id="motion" class="icon-button" aria-label="Reducir movimiento" aria-pressed="${preferences.reducedMotion}">${glyph('motion')}</button><button id="fullscreen" class="icon-button" aria-label="Pantalla completa">${glyph('fullscreen')}</button></div><p id="system-status" class="sr-only" role="status"></p>`;

export function bindControls(scene: Phaser.Scene): void {
  ui.classList.toggle('reduced-motion',preferences.reducedMotion);
  button('sound', () => {
    preferences.sound = !preferences.sound;
    savePreferences();
    scene.sound.mute = !preferences.sound;
    scene.events.emit('audio-preference');
    const target = ui.querySelector('#sound');
    target?.setAttribute('aria-pressed', String(preferences.sound));
    target?.setAttribute('aria-label', `${preferences.sound ? 'Desactivar' : 'Activar'} sonido`);
    buttonSound(scene);
  });
  button('motion', () => {
    preferences.reducedMotion = !preferences.reducedMotion;
    savePreferences();
    ui.querySelector('#motion')?.setAttribute('aria-pressed', String(preferences.reducedMotion));
    ui.classList.toggle('reduced-motion', preferences.reducedMotion);
  });
  button('fullscreen', () => {
    const result = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
    result?.catch(() => {
      const status = ui.querySelector('#system-status');
      if (status) status.textContent = 'Este navegador no permitió activar pantalla completa.';
    });
  });
  ui.classList.toggle('reduced-motion', preferences.reducedMotion);
}

export function instructions(scene?:Phaser.Scene,play?:()=>void): void {
  if(scene)openTutorial(ui,scene,play?{play}:{});
}

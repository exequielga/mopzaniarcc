import type Phaser from 'phaser';
import { buildPassport, LEVEL_NAMES, medalArtwork } from './PassportModel';
import type { Recognition } from '../progression/RecognitionSystem';
import { progression } from '../progression/ProgressionSystem';
import { DIFFICULTIES, difficultyId, type DifficultyId } from '../gameplay/DifficultySystem';
import { MissionSystem } from '../missions/MissionSystem';
import { preferences } from '../settings';
import './passport.css';
import {openGrandVictory} from '../grand-victory/GrandVictoryView';

export interface PassportOptions {
  readonly difficulty?: DifficultyId;
  readonly onDifficultyChange?: (difficulty: DifficultyId) => void;
  readonly play: (missionId: string, difficulty: DifficultyId) => void;
}
const number = (value: number | undefined) => value === undefined ? '—' : value.toLocaleString('es-CL');
const escape = (value: string) => value.replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]!));
export const passportGlyph = (): string => '<svg viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="30" height="32" rx="5"/><path d="M12 4v32M20 26h8M20 30h8"/><circle cx="24" cy="15" r="5"/><path d="m21 20-2 5 5-2 5 2-2-5"/></svg>';
const medal = (recognition: Recognition, unlocked: boolean) => {
  const art = medalArtwork(recognition);
  return `<span class="passport-medal${unlocked ? '' : ' passport-medal-locked'}" aria-hidden="true" style="--passport-art:url('${escape(import.meta.env.BASE_URL + art.path)}');--passport-art-size:${art.size};--passport-art-position:${art.position}"></span>`;
};

/** The passport is a read-only view of the existing progression singleton.
 * A native modal preserves focus, keyboard access and the underlying scene. */
export function openPassport(scene: Phaser.Scene, root: HTMLElement, options: PassportOptions, restore?: (difficulty: DifficultyId) => void): void {
  const existing = root.querySelector<HTMLDialogElement>('.passport-dialog');
  if (existing?.open) { existing.querySelector<HTMLButtonElement>('#passport-close')?.focus(); return; }
  if (document.querySelector('dialog[open]')) return;
  const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const data = buildPassport(progression().progress);
  const available = new Set(MissionSystem.available().map(mission => mission.id));
  let level = difficultyId(options.difficulty);
  const goals: Record<string,string> = {
    explorer: 'Termina tu primera partida, aunque te falten requisitos.',
    combo: 'Consigue una racha de 15 objetos. Tu mejor racha es de ' + number(data.bestCombo) + '.',
    expert: 'Reúne todos los requisitos y termina una obra.',
    master: 'Completa una obra con al menos 6.000 puntos en la misma partida.',
  };
  let disposed = false;
  const dialog = document.createElement('dialog');
  dialog.className = 'passport-dialog' + (preferences.reducedMotion ? ' passport-reduced' : '');
  dialog.setAttribute('aria-labelledby', 'passport-title');
  dialog.innerHTML = `<header class="passport-header">
    <div class="passport-heading"><span class="passport-kicker">HORMIGÓN · REGISTRO EN ACCIÓN</span><h2 id="passport-title">MI PASAPORTE DE OBRAS</h2><p>Medallas conseguidas · ${data.collected} de ${data.medalTotal}</p></div>
    <button id="passport-close" class="passport-close" autofocus aria-label="Cerrar pasaporte">← <span>VOLVER</span></button>
  </header>
  <div class="passport-content">
    <section class="passport-summary" aria-label="Tu progreso">
      <div class="passport-progress"><span>OBRAS COMPLETADAS</span><strong>${data.count} <small>DE ${data.total} OBRAS</small></strong><progress value="${data.count}" max="${data.total}" aria-label="Obras completadas"></progress><span>${data.guardian ? '¡Gran medalla conseguida!' : 'Completa las cuatro para ganar la gran medalla.'}</span></div>
      <div class="passport-summary-stat"><span>MEDALLAS</span><strong>${data.collected}<small> / ${data.medalTotal}</small></strong><progress aria-label="Medallas conseguidas" value="${data.collected}" max="${data.medalTotal}"></progress></div>
      <div class="passport-summary-stat"><span>MEJOR RÉCORD</span><strong>${number(data.record)}</strong><small>puntos</small></div>
      <div class="passport-summary-stat"><span>MEJOR RACHA</span><strong>${number(data.bestCombo)}</strong><small>objetos</small></div>
    </section>
    <div class="passport-section-head"><div><h3>Las cuatro grandes obras</h3><p>Consigue una medalla al terminar cada aventura.</p></div><label class="passport-level">Dificultad para jugar<select id="passport-difficulty">${DIFFICULTIES.map(id => `<option value="${id}"${id === level ? ' selected' : ''}>${LEVEL_NAMES[id]}</option>`).join('')}</select></label></div>
    <section class="passport-works" aria-label="Medallas de obras">${data.works.map(work => `<article class="passport-work ${work.complete ? 'is-earned' : 'is-pending'}" data-work="${work.id}">
      <span class="passport-status">${work.complete ? '✓ COMPLETADA' : 'PENDIENTE'}</span>
      <div class="passport-medal-stage">${medal(work.recognition, work.complete)}</div><h4>${escape(work.title)}</h4><p class="passport-medal-name">${escape(work.recognition.name)}</p><p class="passport-benefit">${escape(work.benefit)}</p>
      <dl class="passport-records" aria-label="Récords por dificultad">${work.records.map(record => `<div data-level="${record.level}"${record.level === level ? ' class="selected-level"' : ''}><dt>${LEVEL_NAMES[record.level]}</dt><dd>${number(record.score)}</dd></div>`).join('')}</dl>
      <button type="button" class="passport-launch" data-play="${work.id}"${available.has(work.id) ? '' : ' disabled'} aria-label="${work.complete ? 'Volver a jugar' : 'Jugar'} ${escape(work.title)}">${!available.has(work.id) ? 'NO DISPONIBLE' : work.complete ? '¡JUGAR DE NUEVO!' : '¡A CONSTRUIR!'} <span aria-hidden="true">▶</span></button>
    </article>`).join('')}</section>
    <section class="passport-guardian ${data.guardian ? 'is-earned' : 'is-pending'}" aria-label="Reconocimiento final">
      <div class="passport-guardian-art">${medal(data.guardianMedal, data.guardian)}</div><div><span class="passport-kicker">EL GRAN DESAFÍO</span><h3>${escape(data.guardianMedal.name)}</h3><p>${data.guardian ? '¡Lo lograste! Completaste las cuatro obras y ayudaste a construir un Chile mejor.' : `¡Te ${data.total - data.count === 1 ? 'falta una aventura' : `faltan ${data.total - data.count} aventuras`} para conseguir este gran reconocimiento!`}</p><div class="passport-route">${data.works.map(w=>`<span class="${w.complete?'done':''}">${w.complete?'✓':'○'} ${escape(w.title)}</span>`).join('')}</div><span class="passport-guardian-status">${data.guardian ? '✓ RECONOCIMIENTO CONSEGUIDO' : 'COMPLETA LAS 4 OBRAS'}</span>${data.guardian ? '<br><button type="button" id="passport-grand-replay" class="passport-close passport-grand-replay">VER GRAN VICTORIA ★</button>' : ''}</div>
    </section>
    <div class="passport-section-head"><div><h3>Más logros para descubrir</h3><p>Conseguidos · ${data.extras.filter(item=>item.unlocked).length} de ${data.extras.length}</p></div></div>
    <section class="passport-extras" aria-label="Reconocimientos adicionales">${data.extras.map(item => `<article class="passport-extra ${item.unlocked ? 'is-earned' : 'is-pending'}" data-badge="${item.recognition.id}">${medal(item.recognition, item.unlocked)}<div><h4>${escape(item.recognition.name)}</h4><p>${escape(item.unlocked ? item.recognition.description : goals[item.recognition.id] ?? item.recognition.description)}</p><span>${item.unlocked ? '✓ CONSEGUIDO' : 'POR CONSEGUIR'}</span></div></article>`).join('')}</section>
    <footer class="passport-footer"><p>Tu progreso se guarda en este navegador, sin cuentas ni datos personales. Las medallas son reconocimientos del juego.</p><button id="passport-back" class="passport-close">VOLVER A LA AVENTURA</button></footer>
  </div>`;
  const finish = (restoreFocus: boolean) => {
    if (disposed) return;
    disposed = true;
    scene.events.off('shutdown', shutdown);
    if (dialog.open) dialog.close();
    dialog.remove();
    if (restoreFocus && previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
  };
  const shutdown = () => finish(false);
  scene.events.once('shutdown', shutdown);
  dialog.addEventListener('close', () => finish(true), { once: true });
  dialog.querySelector('#passport-close')!.addEventListener('click', () => finish(true));
  dialog.querySelector('#passport-back')!.addEventListener('click', () => finish(true));
  const difficulty = dialog.querySelector<HTMLSelectElement>('#passport-difficulty')!;
  difficulty.addEventListener('change', () => {
    level = difficultyId(difficulty.value);
    options.onDifficultyChange?.(level);
    for (const row of dialog.querySelectorAll<HTMLElement>('[data-level]')) row.classList.toggle('selected-level', row.dataset.level === level);
  });
  for (const launch of dialog.querySelectorAll<HTMLButtonElement>('[data-play]')) {
    launch.addEventListener('click', () => {
      const id = launch.dataset.play;
      if (disposed || !id || !available.has(id)) return;
      finish(false);
      options.play(id, level);
    });
  }
  dialog.querySelector('#passport-grand-replay')?.addEventListener('click', () => {
    if (disposed || !data.guardian) return;
    finish(false);
    const reopen = () => {
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
      if (restore) restore(level);
      else openPassport(scene, root, { ...options, difficulty: level });
      root.querySelector<HTMLButtonElement>('#passport-grand-replay')?.focus({ preventScroll: true });
    };
    if (!openGrandVictory(scene, root, progression().progress, { onClose: reopen })) reopen();
  });
  root.append(dialog);
  try { dialog.showModal(); }
  catch (error) { finish(true); throw error; }
}



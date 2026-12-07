import {openControlSettings,toggleFullscreen} from '../input/ControlSettings';
import type Phaser from 'phaser';
import { preferences, savePreferences } from '../settings';
import { glyph, instructions, screen, ui } from '../ui';
import { menuUrl } from './assets';
import type { MenuAudio } from './MenuAudio';
import type { MenuWorld } from './MenuWorld';
import {gameAudioAvailable} from '../platform/audioCapabilities';
import {openPassport, passportGlyph} from '../passport/PassportView';
import type {DifficultyId} from '../gameplay/DifficultySystem';

export function menuInterface(scene: Phaser.Scene, world: MenuWorld, audio: MenuAudio, play: () => void, choose: () => void, playMission: (missionId: string, difficulty: DifficultyId) => void): void {
  screen(`<section class="menu42-title menu-title"><h1 tabindex="-1" class="sr-only">HORMIGÓN · REGISTRO EN ACCIÓN</h1></section>
    <nav class="menu42-actions" aria-label="Menú principal">
      <button id="play" class="menu42-button menu42-play" aria-label="¡JUGAR!"><img src="${menuUrl('play')}" alt="" draggable="false"></button>
      <button id="how-to" class="menu42-button menu42-how" aria-label="CÓMO JUGAR"><img src="${menuUrl('how')}" alt="" draggable="false"></button>
      <button id="choose-work" class="menu42-button menu42-choose" aria-label="ELEGIR OBRA"><img src="${menuUrl('choose')}" alt="" draggable="false"></button>
    </nav>
    <div class="menu42-sound"><button id="sound" class="menu42-button" aria-label="${preferences.sound?'Desactivar':'Activar'} sonido" aria-pressed="${preferences.sound}"><img src="${menuUrl('sound')}" alt="" draggable="false"></button><span aria-hidden="true">SONIDO</span></div>
    <button id="menu-passport" class="passport-menu-button" aria-haspopup="dialog">${passportGlyph()} MIS MEDALLAS</button>
    <div class="menu42-tools"><button id="control-settings" class="icon-button" aria-label="Configurar controles">${glyph('settings')}</button><button id="motion" class="icon-button" aria-label="Reducir movimiento" aria-pressed="${preferences.reducedMotion}">${glyph('motion')}</button><button id="fullscreen" class="icon-button" aria-label="Pantalla completa">${glyph('fullscreen')}</button></div>
    <footer class="menu42-footer"><span>MINISTERIO DE OBRAS PÚBLICAS · REGISTRO DE CONTRATISTAS Y CONSULTORES</span><button id="menu-credits">CRÉDITOS DE AUDIO</button></footer><p id="system-status" class="sr-only" role="status"></p>`, 'menu');
  ui.classList.toggle('reduced-motion', preferences.reducedMotion);
  if(!gameAudioAvailable){
    const sound=ui.querySelector<HTMLButtonElement>('#sound')!;sound.disabled=true;sound.setAttribute('aria-label','Audio no disponible en este navegador');sound.setAttribute('aria-pressed','false');
    const note=document.createElement('p');note.className='audio-unavailable';note.setAttribute('role','status');note.textContent='Audio no disponible en este navegador. ¡Puedes seguir jugando!';ui.append(note);
  }
  const bind=(id:string,action:()=>void):void=>{ui.querySelector<HTMLButtonElement>(`#${id}`)!.addEventListener('click',action);};
  bind('play',play);
  bind('choose-work',choose);
  bind('menu-passport',()=>{audio.effect('confirm');world.react('wave');openPassport(scene,ui,{play:playMission});});
  bind('how-to',()=>{audio.effect('confirm');world.react('wave');instructions(scene,play);});
  bind('sound',()=>{
    preferences.sound=!preferences.sound;savePreferences();scene.sound.mute=!preferences.sound;
    scene.events.emit('audio-preference');audio.activate();audio.effect('toggle');
    const button=ui.querySelector<HTMLButtonElement>('#sound')!;
    button.setAttribute('aria-pressed',String(preferences.sound));button.setAttribute('aria-label',`${preferences.sound?'Desactivar':'Activar'} sonido`);
    ui.querySelector('#system-status')!.textContent=preferences.sound?'Sonido activado':'Sonido desactivado';
  });
  bind('motion',()=>{preferences.reducedMotion=!preferences.reducedMotion;savePreferences();world.setReducedMotion(preferences.reducedMotion);ui.classList.toggle('reduced-motion',preferences.reducedMotion);ui.querySelector('#motion')!.setAttribute('aria-pressed',String(preferences.reducedMotion));audio.effect('toggle');});
  bind('control-settings',openControlSettings);
  bind('fullscreen',()=>{void toggleFullscreen(ui.querySelector<HTMLElement>('#system-status'));});
  bind('menu-credits',()=>{
    audio.effect('confirm');const dialog=document.createElement('dialog');dialog.className='game-dialog menu42-credits';
    const heading=document.createElement('h2');heading.textContent='La música de nuestra aventura';dialog.append(heading);
    const music=audio.config.music;const text=document.createElement('p');text.textContent=music?music.attribution:'Música pendiente de incorporación.';dialog.append(text);
    if(music&&!audio.musicAvailable){const note=document.createElement('p');note.textContent='La pista no está disponible en esta sesión. Puedes seguir jugando con los efectos.';dialog.append(note);}
    for(const [label,url] of music?[['Fuente de la música',music.source],[music.license,music.licenseUrl]]:[]){const p=document.createElement('p');p.className='menu42-credit-source';if(url&&/^https:\/\//.test(url)){const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=label??url;p.append(a);}dialog.append(p);}
    for(const line of ['MP3 original sin modificaciones; volumen de reproducción reducido.','Efectos de interfaz: Kenney · CC0 1.0 · kenney.nl','Ambiente y maquinaria: recursos sonoros originales del proyecto.']){const p=document.createElement('p');p.className='menu42-credit-source';p.textContent=line;dialog.append(p);}
    const gameHeading=document.createElement('h3');gameHeading.textContent='Durante la partida';dialog.append(gameHeading);
    const gameMusic=document.createElement('p');gameMusic.textContent='«Nano Hoedown» · Kevin MacLeod (incompetech.com) · CC BY 4.0. MP3 sin modificaciones; volumen de reproducción reducido.';dialog.append(gameMusic);
    for(const [label,url] of [['Fuente de Nano Hoedown','https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1500034'],['Licencia CC BY 4.0','https://creativecommons.org/licenses/by/4.0/']]){const p=document.createElement('p');p.className='menu42-credit-source';const a=document.createElement('a');a.href=url!;a.textContent=label!;a.target='_blank';a.rel='noopener noreferrer';p.append(a);dialog.append(p);}
    const close=document.createElement('button');close.className='arcade-button compact';close.textContent='¡A JUGAR!';close.addEventListener('click',()=>dialog.close());dialog.append(close);dialog.addEventListener('close',()=>dialog.remove(),{once:true});ui.append(dialog);dialog.showModal();
  });
  const actions=Array.from(ui.querySelectorAll<HTMLButtonElement>('.menu42-actions button'));
  for(const [index,button] of actions.entries()){
    const react=():void=>{audio.effect('hover');world.react(index===0?'invite':index===1?'wave':'celebrate');};
    button.addEventListener('pointerenter',react);button.addEventListener('focus',react);
    button.addEventListener('keydown',(event:KeyboardEvent)=>{
      if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return;
      event.preventDefault();const target=event.key==='Home'?0:event.key==='End'?actions.length-1:(index+(event.key==='ArrowDown'?1:-1)+actions.length)%actions.length;actions[target]!.focus();
    });
  }
}

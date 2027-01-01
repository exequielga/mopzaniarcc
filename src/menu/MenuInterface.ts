import {mountRegistry} from './RegistryBuilding';
import './home.css';
import catalogText from '../audio/licensed-catalog.json?raw';
import {openSoundSettings} from '../audio/SoundSettings';
import {openControlSettings,toggleFullscreen} from '../input/ControlSettings';
import type Phaser from 'phaser';
import {preferences,savePreferences} from '../settings';
import {glyph,instructions,screen,ui} from '../ui';
import type {MenuAudio} from './MenuAudio';
import type {MenuWorld} from './MenuWorld';
import {gameAudioAvailable} from '../platform/audioCapabilities';
import {openArcadePassport,menuMedals,bindMedalImages} from '../passport/ArcadePassport';
import type {DifficultyId} from '../gameplay/DifficultySystem';
import {menuUrl} from './assets';
import {openOrganizerSettings} from '../mopzania/OrganizerSettings';
import {helmetGlyph} from '../mopzania/ArcadeHUD';

const icons={
 gamepad:'<path d="M7 6h10c3 0 4 5 5 11a2 2 0 0 1-3 2l-4-4H9l-4 4a2 2 0 0 1-3-2C3 11 4 6 7 6Z"/><path d="M6 11h4m-2-2v4m8-3h.1m2 2h.1"/>',
 notes:'<path d="M9 17V6l11-3v11M9 10l11-3"/><ellipse cx="6" cy="17" rx="3" ry="2.5"/><ellipse cx="17" cy="14" rx="3" ry="2.5"/>',
 play:'<path d="M8 5v14l12-7z" fill="currentColor" stroke="none"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2.5-3 4m0 3h.01"/>',works:'<path d="M3 19h18M5 19V8l7-4 7 4v11M9 19v-6h6v6"/>',sliders:'<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2" fill="currentColor"/><circle cx="16" cy="12" r="2" fill="currentColor"/><circle cx="10" cy="18" r="2" fill="currentColor"/>'} as const;
const symbol=(key:keyof typeof icons)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[key]}</svg>`;
const illustrated=(asset:string,label:string)=>`<img class="cover-action-art" src="${new URL(menuUrl(asset),document.baseURI).href}" alt="" width="${asset==='play'?813:asset==='how'?806:805}" height="${asset==='play'?261:asset==='how'?164:163}" draggable="false"><span class="cover-action-fallback" aria-hidden="true">${label}</span>`;
export function menuInterface(scene:Phaser.Scene,world:MenuWorld,audio:MenuAudio,play:()=>void,choose:()=>void,playMission:(missionId:string,difficulty:DifficultyId)=>void,arcade:()=>void):void{
 screen(`<section class="menu42-title menu-title"><h1 tabindex="-1" class="sr-only">HORMIGÓN · REGISTRO EN ACCIÓN</h1></section>
 <section class="adventure-hub home-hub" aria-label="Menú de aventuras">
  <header class="hub-heading"><h2>¡A construir Chile!</h2></header>
  <nav class="menu42-actions hub-actions" aria-label="Menú principal">
   <button id="play" class="menu42-button hub-primary" aria-label="¡JUGAR!">${illustrated('play','¡JUGAR!')}</button>
   <button id="mopzania-mode" class="menu42-button mopzania-menu-button" aria-label="¡MODO MOPZANIA!" aria-describedby="challenge-rules"><span class="mopzania-menu-token">${helmetGlyph}</span><span class="challenge-text"><strong>¡MODO MOPZANIA!</strong><small id="challenge-rules">4 obras · 3 vidas<span class="record-invite"> · ¡Supera tu récord!</span></small></span><svg class="challenge-arrow" viewBox="0 0 32 32" aria-hidden="true"><path d="m5 6 10 10L5 26m12-20 10 10-10 10" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="5"/></svg></button>
   <button id="how-to" class="menu42-button hub-secondary" aria-label="CÓMO JUGAR">${illustrated('how','CÓMO JUGAR')}</button>
   <button id="choose-work" class="menu42-button hub-secondary" aria-label="ELEGIR OBRA">${illustrated('choose','ELEGIR OBRA')}</button>
  </nav>
  <button id="menu-passport" class="hub-passport" aria-haspopup="dialog" aria-label="Mis medallas">${menuMedals()}</button>
 </section>
  <div class="hub-quick home-tools" role="group" aria-label="Accesos rápidos"><button id="sound" aria-label="${preferences.sound?'Desactivar':'Activar'} sonido" aria-pressed="${preferences.sound}">${glyph('sound')}<span>Sonido</span></button><button id="control-settings" aria-label="Configurar controles">${symbol('gamepad')}<span>Control</span></button><button id="motion" aria-label="Reducir movimiento" aria-pressed="${preferences.reducedMotion}">${glyph('motion')}<span>Movimiento</span></button><button id="fullscreen" aria-label="Pantalla completa">${glyph('fullscreen')}<span>Pantalla</span></button><button id="settings-open" aria-haspopup="dialog" aria-label="Ajustes">${symbol('sliders')}<span>Ajustes</span></button><button id="menu-credits" aria-label="Créditos de audio">${symbol('notes')}<span>Créditos</span></button></div>
  <footer class="arcade-menu-credit">Registro de Contratistas y Consultores · MOP</footer>
  <p id="system-status" class="sr-only" role="status"></p>
 `,'menu');
 for(const img of ui.querySelectorAll<HTMLImageElement>('.cover-action-art')){
  const missing=()=>img.parentElement?.classList.add('art-missing');
  img.addEventListener('error',missing,{once:true});if(img.complete&&!img.naturalWidth)missing();
 }
 bindMedalImages(ui);
 const removeRegistry=mountRegistry(ui,()=>{audio.effect('confirm');world.react('wave');});
 scene.events.once('shutdown',removeRegistry);
 const count=ui.querySelector<HTMLElement>('.medal-count');
 if(count){
  count.id='home-medal-count';
  ui.querySelector('#menu-passport')?.setAttribute('aria-describedby',count.id);
 }
 for(const tool of ui.querySelectorAll<HTMLButtonElement>('.home-tools button')){
  tool.title=tool.getAttribute('aria-label')??'';
 }
 const syncTools=()=>{
  const sound=ui.querySelector<HTMLButtonElement>('#sound');
  if(sound && !sound.disabled){
   sound.title=preferences.sound?'Desactivar sonido':'Activar sonido';
   sound.setAttribute('aria-label',sound.title);
   sound.setAttribute('aria-pressed',String(preferences.sound));
  }
  ui.querySelector('#motion')?.setAttribute('aria-pressed',String(preferences.reducedMotion));
 };
 scene.events.on('audio-preference',syncTools);
 scene.events.once('shutdown',()=>scene.events.off('audio-preference',syncTools));
 ui.classList.toggle('reduced-motion',preferences.reducedMotion);
 if(!gameAudioAvailable){const sound=ui.querySelector<HTMLButtonElement>('#sound')!;sound.disabled=true;sound.setAttribute('aria-label','Audio no disponible en este navegador');sound.setAttribute('aria-pressed','false');const note=document.createElement('p');note.className='audio-unavailable';note.setAttribute('role','status');note.textContent='Audio no disponible en este navegador. ¡Puedes seguir jugando!';ui.querySelector('.hub-heading')!.append(note);}
 const bind=(id:string,action:()=>void):void=>{ui.querySelector<HTMLButtonElement>('#'+id)!.addEventListener('click',action);};
 bind('play',play);bind('choose-work',choose);
 bind('mopzania-mode',arcade);
 bind('menu-passport',()=>{audio.effect('confirm');world.react('wave');openArcadePassport(scene,ui,{play:playMission});});
 bind('how-to',()=>{audio.effect('confirm');world.react('wave');instructions(scene,play);});
 bind('sound',()=>{preferences.sound=!preferences.sound;savePreferences();scene.sound.mute=!preferences.sound;scene.events.emit('audio-preference');audio.activate();audio.effect('toggle');const b=ui.querySelector<HTMLButtonElement>('#sound')!;b.setAttribute('aria-pressed',String(preferences.sound));b.setAttribute('aria-label',`${preferences.sound?'Desactivar':'Activar'} sonido`);ui.querySelector('#system-status')!.textContent=preferences.sound?'Sonido activado':'Sonido desactivado';});
 bind('motion',()=>{preferences.reducedMotion=!preferences.reducedMotion;savePreferences();world.setReducedMotion(preferences.reducedMotion);ui.classList.toggle('reduced-motion',preferences.reducedMotion);ui.querySelector('#motion')!.setAttribute('aria-pressed',String(preferences.reducedMotion));audio.effect('toggle');});
 bind('control-settings',openControlSettings);
 bind('fullscreen',()=>{void toggleFullscreen(ui.querySelector<HTMLElement>('#system-status'));});
 bind('settings-open',()=>{
  if(document.querySelector('#hub-settings'))return;
  const dialog=document.createElement('dialog');dialog.id='hub-settings';dialog.className='hub-settings game-dialog';dialog.setAttribute('aria-labelledby','hub-settings-title');
  dialog.innerHTML=`<header><h2 id="hub-settings-title">Ajustes</h2><button type="button" data-close aria-label="Cerrar ajustes">✕</button></header><div class="settings-list"><button data-action="sound">${glyph('sound')}<span><b>Sonido</b><small>Música y efectos</small></span><em></em></button><button data-action="motion">${glyph('motion')}<span><b>Movimiento reducido</b><small>Menos animaciones</small></span><em></em></button><button data-action="control-settings">${glyph('settings')}<span><b>Modo de control</b><small>Automático, táctil o teclado</small></span><em>›</em></button><button data-action="fullscreen">${glyph('fullscreen')}<span><b>Pantalla completa</b><small>Si el navegador lo permite</small></span><em>›</em></button><button data-action="audio-accessibility">${glyph('sound')}<span><b>Audio y accesibilidad</b><small>Volumen, contraste y avisos</small></span><em>›</em></button><button data-action="menu-credits">${symbol('help')}<span><b>Créditos</b><small>Música y licencias</small></span><em>›</em></button></div>`;
  const sync=()=>{const sound=dialog.querySelector<HTMLButtonElement>('[data-action="sound"]')!,motion=dialog.querySelector<HTMLButtonElement>('[data-action="motion"]')!;sound.disabled=!gameAudioAvailable;for(const[b,value]of [[sound,preferences.sound&&gameAudioAvailable],[motion,preferences.reducedMotion]] as const){b.setAttribute('aria-pressed',String(value));b.querySelector('em')!.textContent=value?'Sí':'No';}};
  dialog.querySelector('[data-close]')!.addEventListener('click',()=>dialog.close());
  const organizer=document.createElement('button');organizer.type='button';organizer.id='exhibition-open';organizer.className='secondary-arcade';organizer.textContent='MODO EXHIBICIÓN · ORGANIZADOR';organizer.addEventListener('click',()=>{dialog.close();openOrganizerSettings(scene);});dialog.append(organizer);
  dialog.addEventListener('click',event=>{const target=(event.target as HTMLElement).closest<HTMLButtonElement>('[data-action]');const id=target?.dataset.action;if(!id||target?.disabled)return;if(id==='audio-accessibility'){dialog.close();openSoundSettings(scene,{changed:()=>audio.activate(),motion:()=>ui.querySelector<HTMLButtonElement>('#motion')?.click(),closed:()=>{const b=ui.querySelector<HTMLButtonElement>('#sound');b?.setAttribute('aria-pressed',String(preferences.sound&&gameAudioAvailable));b?.setAttribute('aria-label',`${preferences.sound?'Desactivar':'Activar'} sonido`);audio.activate();}});return;}if(id!=='sound'&&id!=='motion')dialog.close();ui.querySelector<HTMLButtonElement>('#'+id)?.click();sync();});
  dialog.addEventListener('close',()=>{dialog.remove();},{once:true});ui.append(dialog);sync();dialog.showModal();
 });
 bind('menu-credits',()=>{
  audio.effect('confirm');const dialog=document.createElement('dialog');dialog.className='game-dialog menu42-credits';
  const heading=document.createElement('h2');heading.textContent='Créditos de Hormigón';dialog.append(heading);
  const developer=document.createElement('div');
  developer.className='office-author';
  developer.innerHTML='<span>Desarrollo del juego</span><strong>Exequiel Gallardo Avila</strong>';
  dialog.append(developer);
  const section=document.createElement('h3');section.textContent='Arte, música y sonidos';dialog.append(section);
  const music=audio.config.music;const text=document.createElement('p');text.textContent=music?music.attribution:'Música pendiente de incorporación.';dialog.append(text);
  if(music&&!audio.musicAvailable){const note=document.createElement('p');note.textContent='La pista no está disponible en esta sesión. Puedes seguir jugando con los efectos.';dialog.append(note);}
  for(const [label,url] of music?[['Fuente de la música',music.source],[music.license,music.licenseUrl]]:[]){const p=document.createElement('p');p.className='menu42-credit-source';if(url&&/^https:\/\//.test(url)){const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=label??url;p.append(a);}dialog.append(p);}
  const catalog=JSON.parse(catalogText) as {tracks:{id:string;title:string;author:string;source:string;licenseUrl:string}[];packs:Record<string,{title:string;author:string;source:string}>;effects:{pack?:string;title?:string;author?:string;source?:string;license?:string;licenseUrl?:string}[]};
  const credit=(label:string,url:string)=>{const p=document.createElement('p');p.className='menu42-credit-source';const a=document.createElement('a');a.textContent=label;a.href=url;a.target='_blank';a.rel='noopener noreferrer';p.append(a);dialog.append(p);};
  for(const t of catalog.tracks)if(!['menu','victory','results'].includes(t.id))credit(`${t.title} — ${t.author} · CC BY 4.0`,t.source);
  credit("Can't Stop Winning — Jonathan Shaw · CC BY 3.0 · Victoria y resultados exitosos",'https://opengameart.org/content/cant-stop-winning-rpg-orchestral-essentials-battle-victory-music');
  credit('Carefree — Kevin MacLeod · menú y ánimo tras un intento incompleto','https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1400037');
  credit('Edición de la pista de victoria y atribución',new URL(import.meta.env.BASE_URL+'assets/audio/phase05f-victory/CREDITS.txt',document.baseURI).href);
  credit('Licencia de música CC BY 4.0','https://creativecommons.org/licenses/by/4.0/');
  const changes=document.createElement('p');changes.textContent='Música: normalización de sonoridad y recodificación MP3. Efectos: conversión a WAV y ajuste de nivel. No se modifica la composición musical.';dialog.append(changes);
  for(const p of Object.values(catalog.packs))credit(`${p.title} — ${p.author} · CC0 1.0`,p.source);
  for(const e of catalog.effects)if(!e.pack&&e.source)credit(`${e.title} — ${e.author} · ${e.license??"CC0 1.0"}`,e.source);
  credit('Licencia de ambiente de viento CC BY 3.0','https://creativecommons.org/licenses/by/3.0/');
  credit('Avión A320 ilustrado — IDG-A32X y adaptación MOPzania · GPL versión 2',new URL(import.meta.env.BASE_URL+'assets/airport43/CREDITS-aircraft06b.txt',document.baseURI).href);
  credit('Recompensas de combo — adaptación de Interface Sounds de Kenney · CC0',new URL(import.meta.env.BASE_URL+'assets/audio/phase05f-combos/CREDITS.txt',document.baseURI).href);
  credit('Licencia de efectos CC0 1.0','https://creativecommons.org/publicdomain/zero/1.0/');
  credit('Grabaciones ambientales y vehículos · créditos, licencias y cambios',new URL(import.meta.env.BASE_URL+'assets/audio/phase05f-r3/CREDITS.txt',document.baseURI).href);
  const close=document.createElement('button');close.className='arcade-button compact';close.textContent='¡A JUGAR!';close.addEventListener('click',()=>dialog.close());dialog.append(close);dialog.addEventListener('close',()=>dialog.remove(),{once:true});ui.append(dialog);dialog.showModal();
 });
 const actions=Array.from(ui.querySelectorAll<HTMLButtonElement>('.hub-actions button'));
 for(const[index,b]of actions.entries()){const react=()=>{audio.effect('hover');world.react(index===0?'invite':index===1?'wave':'celebrate');};b.addEventListener('pointerenter',react);b.addEventListener('focus',react);b.addEventListener('keydown',event=>{if(!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();const target=event.key==='Home'?0:event.key==='End'?actions.length-1:(index+(['ArrowDown','ArrowRight'].includes(event.key)?1:-1)+actions.length)%actions.length;actions[target]!.focus();});}
}




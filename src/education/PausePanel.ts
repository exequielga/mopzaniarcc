import {openOffice} from '../registro/Office';
import {openControlSettings,toggleFullscreen} from '../input/ControlSettings';
import type Phaser from 'phaser';
import {preferences,savePreferences} from '../settings';
import {openSoundSettings} from '../audio/SoundSettings';
import {gameAudioAvailable} from '../platform/audioCapabilities';
import '../bridge42b/pause.css';
import {CATEGORIES} from '../gameplay/types';
import {objectDefinition,objectUrl} from './ObjectCatalog';

function showProgress(root:HTMLElement, panel:HTMLElement):void {
 const read=(selector:string)=>root.querySelector(selector)?.textContent?.trim() || '—';
 panel.querySelector('.pause-time')!.textContent=read('.hud-clock b');
 panel.querySelector('.pause-score')!.textContent=read('.hud-score b');
 const stage=root.querySelector('.arcade-stage-label span')?.textContent;
 panel.querySelector('.pause-stage')!.textContent=stage || 'TU MISIÓN';
 const rows=root.querySelectorAll('.requirement-hud > div');
 let done=0;
 CATEGORIES.forEach((key,index)=>{
  const value=rows[index]?.querySelector('b')?.textContent || '';
  const match=value.match(/(\d+)\s*\/\s*(\d+)/);
  if(!match || !Number(match[2]))return;
  const count=Number(match[1]),target=Number(match[2]);
  const full=count>=target;
  if(full)done++;
  const card=document.createElement('div');
  card.className='pause-item'+(full?' is-done':'');
  const label=objectDefinition(key).childName;
  card.innerHTML=`<img src="${objectUrl(key)}" alt=""><span></span><b>${full?'✓ ':''}${count} / ${target}</b><i aria-hidden="true"></i>`;
  card.querySelector('span')!.textContent=label;
  card.style.setProperty('--filled',Math.min(100,count*100/target)+'%');
  panel.querySelector('.pause-items')!.append(card);
 });
 panel.querySelector('.pause-goal')!.textContent=done===CATEGORIES.length?'¡Requisitos completos!':`Requisitos completos · ${done} de ${CATEGORIES.length}`;
}


/** UI-only. WorldPauseSystem suspends the scene before this panel is created. */
export function pausePanel(root:HTMLElement,scene:Phaser.Scene,resume:()=>void,home:()=>void):void {
 const overlay=root.querySelector<HTMLElement>('#game-overlay')!;
 overlay.innerHTML=`<div class="arcade-pause-backdrop"></div><section class="arcade-pause-panel" role="dialog" aria-modal="true" aria-label="Partida en pausa" tabindex="-1">
 <header><h2>¡PAUSA!</h2><button type="button" class="pause-tips" aria-haspopup="dialog">Consejos</button><button type="button" class="pause-tips visit-office" aria-haspopup="dialog">Registro</button><span class="pause-stage"></span></header>
 <div class="pause-progress">
  <div class="pause-stats"><span>TIEMPO <b class="pause-time"></b></span><span>PUNTOS <b class="pause-score"></b></span></div>
  <strong class="pause-goal"></strong><div class="pause-items"></div>
 </div>
 <div class="arcade-pause-actions"><button id="resume" class="pause-primary">SEGUIR JUGANDO</button><button id="pause-music"></button><button id="pause-effects"></button><button id="pause-av" aria-haspopup="dialog">AUDIO Y ACCESIBILIDAD</button><button id="bridge-fullscreen">PANTALLA COMPLETA</button><button id="pause-controls">CONTROLES</button><button id="pause-home">VOLVER AL INICIO</button></div><span id="pause-status" class="sr-only" role="status"></span></section>`;
 const panel=overlay.querySelector<HTMLElement>('.arcade-pause-panel')!;showProgress(root,panel);
 const tips=panel.querySelector<HTMLButtonElement>('.pause-tips')!;
 const registry=panel.querySelector<HTMLButtonElement>('.visit-office')!;
 registry.onclick=()=>openOffice(overlay,registry,root.dataset.registryWork);
 tips.addEventListener('click',()=>{
  const guide=root.querySelector<HTMLElement>('.hormigon-guide');
  const dialog=document.createElement('dialog');
  dialog.className='hormigon-notes';dialog.setAttribute('aria-label','Consejos de Hormigón');
  dialog.innerHTML='<h2>Consejos de Hormigón</h2>';
  const lines=[guide?.dataset.lastAdvice,guide?.querySelector('p')?.textContent,
   'El Registro del MOP revisa los requisitos de tu empresa.',
   'Los consultores diseñan la obra. Los contratistas la construyen.',
   'Reúne profesionales, experiencia, recursos y documentos.',guide?.dataset.benefit,
   ...Array.from(root.querySelectorAll('.guide-memory'),item=>item.textContent)];
  for(const line of new Set(lines))if(line){
   const p=document.createElement('p');p.textContent=line;dialog.append(p);
  }
  const back=document.createElement('button');back.textContent='Volver a la pausa';
  back.onclick=()=>dialog.close();dialog.append(back);
  dialog.addEventListener('keydown',event=>event.stopPropagation());
  dialog.onclose=()=>{dialog.remove();if(tips.isConnected)tips.focus();};
  overlay.append(dialog);dialog.showModal();dialog.scrollTop=0;
 });
 const sync=():void=>{for(const [id,flag,label]of [['pause-music',preferences.musicEnabled,'MÚSICA'],['pause-effects',preferences.effectsEnabled,'EFECTOS']] as const){const enabled=preferences.sound&&flag&&gameAudioAvailable,b=overlay.querySelector<HTMLButtonElement>('#'+id)!;b.textContent=id==='pause-music'?`MÚSICA: ${enabled?'ACTIVADA':'DESACTIVADA'}`:`EFECTOS: ${enabled?'ACTIVADOS':'DESACTIVADOS'}`;b.setAttribute('aria-pressed',String(enabled));b.setAttribute('aria-label',`${enabled?'Desactivar':'Activar'} ${label.toLowerCase()}`);b.disabled=!gameAudioAvailable;}};
 const change=(key:'musicEnabled'|'effectsEnabled'):void=>{if(!gameAudioAvailable)return;if(!preferences.sound){preferences.musicEnabled=false;preferences.effectsEnabled=false;preferences.sound=true;preferences[key]=true;}else preferences[key]=!preferences[key];savePreferences();scene.events.emit('audio-preference');sync();};
 overlay.querySelector('#resume')!.addEventListener('click',resume);overlay.querySelector('#pause-home')!.addEventListener('click',home);
 overlay.querySelector('#pause-music')!.addEventListener('click',()=>change('musicEnabled'));overlay.querySelector('#pause-effects')!.addEventListener('click',()=>change('effectsEnabled'));
 overlay.querySelector('#pause-av')!.addEventListener('click',()=>openSoundSettings(scene,{closed:sync}));
 overlay.querySelector('#bridge-fullscreen')!.addEventListener('click',()=>{void toggleFullscreen(overlay.querySelector<HTMLElement>('#pause-status'));});
 overlay.querySelector('#pause-controls')!.addEventListener('click',openControlSettings);
 panel.addEventListener('keydown',event=>{if(event.key!=='Tab')return;const buttons=[...panel.querySelectorAll<HTMLButtonElement>('button:not(:disabled):not([hidden])')],first=buttons[0]!,last=buttons.at(-1)!;if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}});
 sync();overlay.querySelector<HTMLButtonElement>('#resume')!.focus({preventScroll:true});
}

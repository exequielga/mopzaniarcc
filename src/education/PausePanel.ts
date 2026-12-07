import {openControlSettings,toggleFullscreen} from '../input/ControlSettings';
import type Phaser from 'phaser';
import {preferences,savePreferences} from '../settings';
import {openSoundSettings} from '../audio/SoundSettings';
import {gameAudioAvailable} from '../platform/audioCapabilities';
import '../bridge42b/pause.css';

/** UI-only. WorldPauseSystem suspends the scene before this panel is created. */
export function pausePanel(root:HTMLElement,scene:Phaser.Scene,resume:()=>void,home:()=>void):void {
 const overlay=root.querySelector<HTMLElement>('#game-overlay')!;
 overlay.innerHTML=`<div class="arcade-pause-backdrop"></div><section class="arcade-pause-panel" role="dialog" aria-modal="true" aria-label="Partida en pausa" tabindex="-1"><h2>¡PAUSA!</h2><p>¿Listo para seguir construyendo?</p><div class="arcade-pause-actions"><button id="resume" class="pause-primary">SEGUIR JUGANDO</button><button id="pause-music"></button><button id="pause-effects"></button><button id="pause-av" aria-haspopup="dialog">AUDIO Y ACCESIBILIDAD</button><button id="bridge-fullscreen">PANTALLA COMPLETA</button><button id="pause-controls">CONTROLES</button><button id="pause-home">VOLVER AL INICIO</button></div><span id="pause-status" class="sr-only" role="status"></span></section>`;
 const panel=overlay.querySelector<HTMLElement>('.arcade-pause-panel')!;panel.style.setProperty('--pause-panel',`url('${new URL(import.meta.env.BASE_URL+'assets/bridge42b1/pause-panel.webp',document.baseURI).href}')`);
 const sync=():void=>{for(const [id,flag,label]of [['pause-music',preferences.musicEnabled,'MÚSICA'],['pause-effects',preferences.effectsEnabled,'EFECTOS']] as const){const enabled=preferences.sound&&flag&&gameAudioAvailable,b=overlay.querySelector<HTMLButtonElement>('#'+id)!;b.textContent=id==='pause-music'?`MÚSICA: ${enabled?'ACTIVADA':'DESACTIVADA'}`:`EFECTOS: ${enabled?'ACTIVADOS':'DESACTIVADOS'}`;b.setAttribute('aria-pressed',String(enabled));b.setAttribute('aria-label',`${enabled?'Desactivar':'Activar'} ${label.toLowerCase()}`);b.disabled=!gameAudioAvailable;}};
 const change=(key:'musicEnabled'|'effectsEnabled'):void=>{if(!gameAudioAvailable)return;if(!preferences.sound){preferences.musicEnabled=false;preferences.effectsEnabled=false;preferences.sound=true;preferences[key]=true;}else preferences[key]=!preferences[key];savePreferences();scene.events.emit('audio-preference');sync();};
 overlay.querySelector('#resume')!.addEventListener('click',resume);overlay.querySelector('#pause-home')!.addEventListener('click',home);
 overlay.querySelector('#pause-music')!.addEventListener('click',()=>change('musicEnabled'));overlay.querySelector('#pause-effects')!.addEventListener('click',()=>change('effectsEnabled'));
 overlay.querySelector('#pause-av')!.addEventListener('click',()=>openSoundSettings(scene,{closed:sync}));
 overlay.querySelector('#bridge-fullscreen')!.addEventListener('click',()=>{void toggleFullscreen(overlay.querySelector<HTMLElement>('#pause-status'));});
 overlay.querySelector('#pause-controls')!.addEventListener('click',openControlSettings);
 panel.addEventListener('keydown',event=>{if(event.key!=='Tab')return;const buttons=[...panel.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')],first=buttons[0]!,last=buttons.at(-1)!;if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}});
 sync();overlay.querySelector<HTMLButtonElement>('#resume')!.focus({preventScroll:true});
}

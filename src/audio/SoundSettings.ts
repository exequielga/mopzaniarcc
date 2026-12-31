import {effectsProfile} from '../arcade/JuiceModel';
import type Phaser from 'phaser';
import {preferences,savePreferences} from '../settings';
import {gameAudioAvailable} from '../platform/audioCapabilities';
import './preferences.css';
import {unit} from './AudioPolicy';
/** A top-layer dialog: sliders are not scaled by the Phaser canvas. */
export function openSoundSettings(scene:Phaser.Scene,options:{motion?:()=>void;changed?:()=>void;closed?:()=>void}={}):void{
 if(document.querySelector('#sound-settings-dialog'))return;
 const previous=document.activeElement;
 const dialog=document.createElement('dialog');dialog.id='sound-settings-dialog';dialog.className='sound-settings-dialog';dialog.setAttribute('aria-labelledby','sound-settings-title');
 dialog.innerHTML=`<header><div><span>HORMIGÓN · TUS PREFERENCIAS</span><h2 id="sound-settings-title">Audio y accesibilidad</h2></div><button id="sound-settings-close" aria-label="Cerrar preferencias">✕</button></header><div class="sound-settings-grid"><section><h3>Sonido</h3><button type="button" data-toggle="sound">Sonido general <b></b></button><label class="mix-slider"><span>Música <output id="music-percent" for="music-volume"></output></span><input id="music-volume" aria-label="Volumen de música" type="range" min="0" max="100" step="5"></label><button type="button" data-toggle="musicEnabled">Música <b></b></button><label class="mix-slider"><span>Efectos <output id="effects-percent" for="effects-volume"></output></span><input id="effects-volume" aria-label="Volumen de efectos" type="range" min="0" max="100" step="5"></label><button type="button" data-toggle="effectsEnabled">Efectos <b></b></button><p id="mix-state" role="status"></p></section><section><h3>Accesibilidad</h3><button type="button" data-toggle="highContrast">Contraste reforzado <b></b></button><button type="button" data-toggle="visualCues">Avisos visuales <b></b></button><button type="button" data-toggle="reducedMotion">Movimiento reducido <b></b></button><label class="effects-profile">Calidad de efectos
 <select id="effects-profile" aria-describedby="effects-hint">
 <option value="auto">Automática</option><option value="standard">Estándar</option><option value="high">Alta</option>
 </select></label><p id="effects-hint" aria-live="polite"></p><p>Los avisos visuales te ayudan a jugar sin sonido.</p><p class="sound-unavailable" role="status" ${gameAudioAvailable?'hidden':''}>El sonido no está disponible en este navegador.</p></section></div><footer><button id="sound-settings-done">¡LISTO!</button></footer>`;
 const profile=dialog.querySelector<HTMLSelectElement>('#effects-profile')!;
 const hint=dialog.querySelector<HTMLElement>('#effects-hint')!;
 const descriptions={
  auto:'Ajusta las partículas según el rendimiento del dispositivo.',
  standard:'Usa menos partículas, polvo y confeti.',
  high:'Mantiene todos los efectos secundarios a máxima calidad.'
 };
 const syncProfile=()=>{
  const mode=effectsProfile(preferences.effectsProfile);
  profile.value=mode;
  hint.textContent=preferences.reducedMotion?'El movimiento reducido tiene prioridad.':descriptions[mode];
 };
 profile.addEventListener('change',()=>{
  preferences.effectsProfile=effectsProfile(profile.value);
  savePreferences();
  syncProfile();
 });
 const keys=['sound','musicEnabled','effectsEnabled','highContrast','visualCues','reducedMotion'] as const;
 const sync=()=>{
  syncProfile();
  for(const key of keys){
   const button=dialog.querySelector<HTMLButtonElement>(`[data-toggle="${key}"]`)!;
   button.disabled=!gameAudioAvailable&&['sound','musicEnabled','effectsEnabled'].includes(key);
   const enabled=!button.disabled&&preferences[key];
   button.setAttribute('aria-pressed',String(enabled));
   button.querySelector('b')!.textContent=enabled?'SÍ':'NO';
  }
  for(const [id,key,out,flag] of [
   ['music-volume','musicVolume','music-percent','musicEnabled'],
   ['effects-volume','effectsVolume','effects-percent','effectsEnabled']
  ] as const){
   const input=dialog.querySelector<HTMLInputElement>('#'+id)!;
   input.value=String(Math.round(preferences[key]*100));
   input.disabled=!gameAudioAvailable;
   const percent=input.value+'%';
   input.style.setProperty('--volume',percent);
   const muted=!gameAudioAvailable||!preferences.sound||!preferences[flag]||input.value==='0';
   input.setAttribute('aria-valuetext',percent+(muted?', en silencio':''));
   input.closest('label')!.classList.toggle('mix-muted',muted);
   dialog.querySelector('#'+out)!.textContent=percent;
  }
  const status=dialog.querySelector<HTMLElement>('#mix-state')!;
  const message=!gameAudioAvailable?'':!preferences.sound?'Sonido general apagado. Puedes ajustar los volúmenes.':
   (!preferences.musicEnabled||!preferences.musicVolume)&&(!preferences.effectsEnabled||!preferences.effectsVolume)?
    'Ambos canales están en silencio. Activa uno y sube su volumen.':'';
  if(status.textContent!==message)status.textContent=message;
  status.hidden=!message;
 };
 const changed=()=>{savePreferences();scene.events.emit('audio-preference');options.changed?.();sync();};
 for(const key of keys)dialog.querySelector(`[data-toggle="${key}"]`)!.addEventListener('click',()=>{if(key==='reducedMotion'&&options.motion){options.motion();}else preferences[key]=!preferences[key];changed();});
 for(const [id,key]of [['music-volume','musicVolume'],['effects-volume','effectsVolume']] as const)dialog.querySelector<HTMLInputElement>('#'+id)!.addEventListener('input',event=>{preferences[key]=unit(Number((event.target as HTMLInputElement).value)/100,preferences[key]);changed();});
 for(const id of ['sound-settings-close','sound-settings-done'])dialog.querySelector('#'+id)!.addEventListener('click',()=>dialog.close());
 const shutdown=()=>{dialog.remove();};scene.events.once('shutdown',shutdown);
 dialog.addEventListener('close',()=>{scene.events.off('shutdown',shutdown);dialog.remove();options.closed?.();if(previous instanceof HTMLElement&&previous.isConnected&&previous.getClientRects().length)previous.focus({preventScroll:true});else document.querySelector<HTMLElement>('#pause-av,#settings-open')?.focus({preventScroll:true});},{once:true});
 document.body.append(dialog);sync();dialog.showModal();
}


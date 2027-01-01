import {diploma} from '../registro/certificate';
import '../components/round-summary.css';
import {loadingPanel} from '../loading/LoadingPanel';
import {enableResourceRetry} from '../loading/ResourceRetry';
import Phaser from 'phaser';
import {screen,ui} from '../ui';
import {MenuWorld} from '../menu/MenuWorld';
import {MenuAudio} from '../menu/MenuAudio';
import {loadMenu,registerMenuAnimations,releaseMenu} from '../menu/assets';
import {preferences,temporaryPreferences,restorePreferences} from '../settings';
import {controlSelection,temporaryControls,restoreControls} from '../input/InputManager';
import {toggleFullscreen} from '../input/ControlSettings';
import {ARCADE_STAGES} from '../mopzania/ArcadeConfig';
import {arcadeLeaderboard,beginArcade,currentArcade,ExhibitionIdle,exhibitionSettings} from '../mopzania/Exhibition';
import {openOrganizerSettings} from '../mopzania/OrganizerSettings';
import {helmetGlyph} from '../mopzania/ArcadeHUD';
import {openGrandVictory} from '../grand-victory/GrandVictoryView';
import {emptyProgress} from '../progression/StorageAdapter';
import {workMedal,bindMedalImages} from '../passport/ArcadePassport';
import {ART} from '../art';
import {cinemaManifest} from '../bridge42b/CinemaAssets';
import {loadAttractCinema} from '../mopzania/AttractCinema';
export class Mopzania extends Phaser.Scene {
 private world:MenuWorld|undefined;private audio:MenuAudio|undefined;private idle:ExhibitionIdle|undefined;
 private settings=exhibitionSettings();private leaving=false;private result=false;private attracting=false;private attractElapsed=0;private failures:string[]=[];
 constructor(){super('Mopzania');}
 preload():void{
  enableResourceRetry(this);
  loadingPanel(this,ui,'Mopzania');
  this.failures=[];this.load.on('loaderror',(file:Phaser.Loader.File)=>{if(file.type!=='audio')this.failures.push(String(file.url));});loadMenu(this);
 }
 create(data:{result?:boolean}={}):void{
  this.registry.remove('exhibition-demo-active');
  this.load.off('loaderror');this.settings=exhibitionSettings();this.leaving=false;this.attracting=false;this.attractElapsed=0;
  if(this.failures.length){this.scene.start('Error',{retryScene:'Mopzania',failures:this.failures});return;}
  temporaryPreferences(this.settings.enabled?{sound:this.settings.musicVolume>0||this.settings.effectsVolume>0,musicVolume:this.settings.musicVolume,effectsVolume:this.settings.effectsVolume,reducedMotion:this.settings.reducedMotion}:{});
  temporaryControls(this.settings.enabled?this.settings.controls:controlSelection());
  registerMenuAnimations(this);this.cameras.main.resetFX();this.world=new MenuWorld(this);
  const run=currentArcade(this);this.result=data.result===true&&!!run&&['won','lost'].includes(run.state);
  this.audio=new MenuAudio(this,this.result&&run?.state==='won'?'pro-victory-r5':'menu42-music');
  this.idle=new ExhibitionIdle(()=>{if(this.attracting&&!this.leaving)this.renderIntro();});
  if(this.result){this.renderResult();if(run?.state==='won'&&run.claimGrandVictory()){
   const progress=emptyProgress();progress.completed=run.completed.map(s=>s.missionId);progress.record=run.total;progress.bestCombo=run.bestCombo;
   openGrandVictory(this,ui,progress,{arcade:{score:run.total,combo:run.bestCombo,position:arcadeLeaderboard(this).position(run.id),order:ARCADE_STAGES.map(s=>s.missionId)},onClose:()=>{this.idle?.reset();ui.querySelector<HTMLButtonElement>('#arcade-diploma')?.click();}});
  }}else this.renderIntro();
  if(new URLSearchParams(location.search).get('qa')==='1')Object.assign(window,{__MOPZANIA_RUN_QA__:()=>currentArcade(this)?.snapshot()??null,__MOPZANIA_LOBBY_QA__:()=>({attracting:this.attracting,idleMs:this.idle?.elapsed,result:this.result,ranking:arcadeLeaderboard(this).list(),temporaryRanking:arcadeLeaderboard(this).temporary,world:this.world?.diagnostics(),fps:this.game.loop.actualFps,textures:this.textures.getTextureKeys().length})});
  this.events.once('shutdown',()=>{this.idle?.destroy();this.audio?.destroy();this.world?.destroy();this.idle=undefined;this.audio=undefined;this.world=undefined;releaseMenu(this);delete (window as any).__MOPZANIA_RUN_QA__;delete (window as any).__MOPZANIA_LOBBY_QA__;});
 }
 private gallery(completed=false):string{
  return `<div class="arcade-works">${ARCADE_STAGES.map((s,i)=>{const key=s.missionId==='MISSION_ROAD'?'road44-thumbnail':s.missionId==='MISSION_WATER'?'water45-thumbnail':'airport43-thumbnail',path=i===0?cinemaManifest.frames.at(-1)!.path:ART.find(a=>a.key===key)!.path;return `<figure><img src="${import.meta.env.BASE_URL+path}" alt="${s.title}" draggable="false"><figcaption><b>${i+1}</b>${s.title}${completed?workMedal(s.missionId,true):''}</figcaption></figure>`;}).join('')}</div>`;
 }
 private chrome(body:string):void{
  screen(`<section class="mopzania-lobby ${this.attracting?'arcade-attract':''}"><header class="arcade-lobby-top"><button id="arcade-home" class="secondary-arcade">← MODO TRADICIONAL</button><span>HORMIGÓN · REGISTRO EN ACCIÓN</span><button id="arcade-organizer" class="secondary-arcade">EXHIBICIÓN</button></header>${body}<footer><span>Registro de Contratistas y Consultores · MOP</span><button id="arcade-fullscreen" class="secondary-arcade">PANTALLA COMPLETA</button></footer></section>`,'mopzania');
  ui.classList.toggle('reduced-motion',preferences.reducedMotion);
  ui.querySelector('#arcade-home')!.addEventListener('click',()=>{if(this.leaving)return;this.leaving=true;currentArcade(this)?.end('abandoned');this.registry.remove('mopzania-run');restorePreferences();restoreControls();this.scene.start('Menu',{traditional:true});});
  ui.querySelector('#arcade-organizer')!.addEventListener('click',()=>openOrganizerSettings(this,()=>this.scene.restart({result:this.result})));
  ui.querySelector('#arcade-fullscreen')!.addEventListener('click',()=>{void toggleFullscreen();});
  const sound=document.createElement('button');sound.id='arcade-sound';sound.className='secondary-arcade';const syncSound=()=>{sound.textContent=preferences.sound?'SONIDO ACTIVADO':'ACTIVAR SONIDO';sound.setAttribute('aria-pressed',String(preferences.sound));};syncSound();sound.addEventListener('click',()=>{preferences.sound=!preferences.sound;this.sound.mute=!preferences.sound;this.events.emit('audio-preference');this.audio?.activate();syncSound();});ui.querySelector('footer')!.append(sound);
  for(const button of ui.querySelectorAll('button')){button.addEventListener('pointerenter',()=>this.audio?.effect('hover'));button.addEventListener('focus',()=>this.audio?.effect('hover'));}
  bindMedalImages(ui);
 }
 private renderIntro():void{
  this.result=false;this.attracting=false;this.idle?.reset();currentArcade(this)?.end('abandoned');this.registry.remove('mopzania-run');
  const board=arcadeLeaderboard(this),record=board.list()[0]?.score??0;
  this.chrome(`<div class="arcade-lobby-content"><div class="arcade-title"><span class="arcade-kicker">EL GRAN DESAFÍO DE LAS OBRAS PÚBLICAS</span><h1 tabindex="-1">MODO<br><em>MOPZANIA</em></h1><p>¡Cuatro obras y cuatro sellos del Registro!</p><div class="arcade-intro-lives">${helmetGlyph.repeat(3)}<b>3 VIDAS POR ETAPA</b></div><div class="arcade-intro-actions"><button id="arcade-start" class="arcade-button">¡COMENZAR DESAFÍO!</button><button id="arcade-ranking" class="secondary-arcade">VER LOS 10 RÉCORDS</button></div><strong class="arcade-best">RÉCORD LOCAL ${record.toLocaleString('es-CL')}</strong></div><div class="arcade-route">${this.gallery()}<ol class="arcade-brief"><li>Visita el Registro antes de cada obra y gana un sello.</li><li>Atrapa los requisitos. ¡Cuidado con los objetos equivocados!</li><li>Construye las cuatro obras. ¡Conservas tus puntos y renuevas tus vidas!</li></ol>${this.settings.ranking?this.rankingMarkup(3):''}</div></div>`);
  ui.querySelector('#arcade-start')!.addEventListener('click',()=>this.start());ui.querySelector('#arcade-ranking')!.addEventListener('click',()=>this.showRanking());
 }
 private start():void{
  if(this.leaving)return;this.leaving=true;this.attracting=false;this.audio?.activate();this.audio?.effect('start');this.world?.react('celebrate');
  const run=beginArcade(this);for(const button of ui.querySelectorAll<HTMLButtonElement>('button'))button.disabled=true;
  this.scene.start('MissionLoader',{missionId:run.missionId,difficulty:'constructor',mode:run.launch});
 }
 private rankingMarkup(limit=10):string{
  const board=arcadeLeaderboard(this),entries=board.list().slice(0,limit);
  return `<section class="arcade-ranking"><h2>EL CUADRO DE HONOR</h2><p>Obras completadas · puntaje · menor tiempo activo</p><table><thead><tr><th>Puesto</th><th>Alias</th><th>Puntos</th><th>Obras</th><th>Tiempo</th></tr></thead><tbody>${entries.map((e,i)=>`<tr><td>${i+1}</td><td data-ranking-alias="${i}"></td><td>${e.score.toLocaleString('es-CL')}</td><td>${e.completed} / 4</td><td>${(e.activeMs/1000).toFixed(1)} s</td></tr>`).join('')}</tbody></table>${entries.length?'':'<p>¡El primer récord puede ser tuyo!</p>'}<small>${board.temporary?'Ranking temporal en esta sesión.':'Resultados guardados en este navegador.'} Competición local, sin protección contra manipulación.</small></section>`;
 }
 private fillAliases(root:ParentNode=ui):void{const entries=arcadeLeaderboard(this).list();for(const node of root.querySelectorAll<HTMLElement>('[data-ranking-alias]')){const alias=entries[Number(node.dataset.rankingAlias)]?.alias??'';if(node.textContent!==alias)node.textContent=alias;}}
 private showRanking():void{
  const dialog=document.createElement('dialog');dialog.className='game-dialog arcade-ranking-dialog';dialog.setAttribute('aria-label','Ranking local Modo MOPzania');dialog.innerHTML=this.rankingMarkup()+'<button class="arcade-button compact">¡VOLVER AL DESAFÍO!</button>';dialog.querySelector('button')!.addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{dialog.remove();this.idle?.reset();},{once:true});ui.append(dialog);this.fillAliases(dialog);dialog.showModal();
 }
 private renderResult():void{
  const run=currentArcade(this)!;const board=arcadeLeaderboard(this),position=board.record(run),won=run.state==='won';
  const breakdown=ARCADE_STAGES.map((stage,index)=>{
   const finished=run.completed.find(entry=>entry.missionId===stage.missionId);
   const current=!finished&&index===run.stage;
   const score=finished?.score??(current?run.stageScore:undefined);
   const status=finished?'✓ Completada':current?'Sin completar':'Sin jugar';
   return `<li class="${finished?'built':current?'attempted':''}"><span>${stage.title}</span><b>${score===undefined?'—':score.toLocaleString('es-CL')+' pts'}</b><small>${status}</small></li>`;
  }).join('');
  this.chrome(`<div class="arcade-result"><span class="arcade-kicker">MODO MOPZANIA · ${won?'4 DE 4 OBRAS':'FIN DEL DESAFÍO'}</span><h1 tabindex="-1">${won?'¡ERES UN MAESTRO DE LAS OBRAS DE CHILE!':'¡FIN DEL DESAFÍO!'}</h1><p>${won?'¡Construiste las cuatro obras de este gran desafío!':'¡Lo hiciste muy bien! ¿Puedes superar tu récord?'}</p><strong class="arcade-final-score">${run.total.toLocaleString('es-CL')}<small>PUNTOS TOTALES</small></strong><div class="arcade-result-stats"><span><b>${run.completed.length} / 4</b> obras completadas</span><span><b>${ARCADE_STAGES[run.stage]!.title}</b> etapa alcanzada</span><span><b>${run.bestCombo}</b> mejor combo</span><span><b>${(run.activeMs/1000).toFixed(1)} s</b> tiempo activo</span><span><b>${position??'—'}</b> posición local</span></div><p id="arcade-end-reason">${won?'<button id="arcade-diploma" class="secondary-arcade">VER MI DIPLOMA</button>':run.reason==='lives'?'¡Te quedaste sin vidas!':'¡Se acabó el tiempo!'}</p>${position?'<form id="arcade-alias-form"><label>Alias opcional <input id="arcade-alias" maxlength="10" autocomplete="off" placeholder="MOPZANIA"></label><button class="secondary-arcade">GUARDAR ALIAS</button><span id="arcade-alias-status" role="status"></span></form>':''}<div class="arcade-intro-actions"><button id="arcade-retry" class="arcade-button">¡JUGAR NUEVAMENTE!</button><button id="arcade-lobby" class="secondary-arcade">VOLVER AL INICIO</button><button id="arcade-ranking" class="secondary-arcade">VER RANKING</button></div><ol class="stage-breakdown" aria-label="Puntos por obra">${breakdown}</ol>${won?this.gallery(true):''}</div>`);
  ui.querySelector('#arcade-diploma')?.addEventListener('click',()=>{
   const award=diploma(ui,'MOPzania',run.total);
   award.addEventListener('close',()=>this.idle?.reset(),{once:true});
  });
  ui.querySelector<HTMLElement>('.arcade-result h1')?.focus({preventScroll:true});
  ui.querySelector('#arcade-retry')!.addEventListener('click',()=>this.start());ui.querySelector('#arcade-lobby')!.addEventListener('click',()=>{this.idle?.reset();this.renderIntro();});ui.querySelector('#arcade-ranking')!.addEventListener('click',()=>this.showRanking());
  ui.querySelector('#arcade-alias-form')?.addEventListener('submit',event=>{event.preventDefault();board.rename(run.id,ui.querySelector<HTMLInputElement>('#arcade-alias')!.value);ui.querySelector('#arcade-alias-status')!.textContent='¡Alias guardado!';});
 }
 private attract():void{
  this.attracting=true;this.attractElapsed=0;this.world?.react('invite');
  this.chrome(`<div class="arcade-attract-content"><span class="arcade-kicker">EL GRAN DESAFÍO DE LAS OBRAS PÚBLICAS</span><h1 tabindex="-1">¿PUEDES CONSTRUIR<br>LAS CUATRO OBRAS?</h1>${this.gallery()}<p id="attract-message">TRES VIDAS. CUATRO OBRAS. UN GRAN DESAFÍO.</p><button id="arcade-start" class="arcade-button">¡PRESIONA PARA JUGAR!</button>${this.settings.ranking?this.rankingMarkup(3):''}</div>`);
  ui.querySelector('#arcade-start')!.addEventListener('click',()=>this.start());this.fillAliases();
 }
 update(_time:number,delta:number):void{
  this.world?.update(delta);if(this.leaving)return;
  this.fillAliases();if(!this.settings.enabled)return;
  const elapsed=this.idle?.tick(delta,true)??0;
  if(this.result&&elapsed>=this.settings.resultsSeconds*1000){this.renderIntro();return;}
  if(!this.result&&!this.attracting&&this.settings.attract&&elapsed>=this.settings.menuSeconds*1000){this.attract();return;}
  if(this.attracting){this.attractElapsed+=Math.min(100,delta);const messages=['TRES VIDAS. CUATRO OBRAS. UN GRAN DESAFÍO.','¡SUPERA EL RÉCORD!','¡PRESIONA PARA JUGAR!'];ui.querySelector('#attract-message')!.textContent=messages[Math.floor(this.attractElapsed/3000)%messages.length]!;if(this.attractElapsed>=8000&&!document.hidden&&!document.querySelector('dialog[open]')){this.leaving=true;loadAttractCinema(this,0);}}
 }
}



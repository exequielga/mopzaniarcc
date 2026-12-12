import type Phaser from 'phaser';
import {AudioSystem} from '../systems/AudioSystem';
import {ARCADE_STAGES} from './ArcadeConfig';
import {arcadeLeaderboard} from './Exhibition';
import {screen,ui} from '../ui';
import {workMedal,bindMedalImages} from '../passport/ArcadePassport';
/** A visitor can leave during loading or playback. This owns no gameplay
 * session, scoring, MissionFlow, progression or award authority. */
export function bindAttractWake(scene:Phaser.Scene):void{
 const abort=new AbortController();const wake=(event:Event)=>{
  if(event instanceof KeyboardEvent&&(event.ctrlKey||event.metaKey||event.altKey||/^F\d+$/.test(event.key)))return;
  if(event instanceof PointerEvent&&event.button!==0)return;
  if(!(event instanceof KeyboardEvent&&event.key==='Escape'))event.preventDefault();event.stopImmediatePropagation();scene.scene.start('Mopzania');
 };
 document.addEventListener('pointerdown',wake,{capture:true,signal:abort.signal});document.addEventListener('keydown',wake,{capture:true,signal:abort.signal});scene.events.once('shutdown',()=>abort.abort());
}
export function loadAttractCinema(scene:Phaser.Scene,index:number):void{
 const stage=ARCADE_STAGES[index%ARCADE_STAGES.length]!;scene.registry.set('exhibition-demo-active',true);
 scene.scene.start('MissionLoader',{missionId:stage.missionId,preview:true,attract:true,attractIndex:index%ARCADE_STAGES.length});
}
export function presentAttractCinema(scene:Phaser.Scene,index:number,environment:'bridge'|'road'|'water'|'airport'):void{
 const stage=ARCADE_STAGES[index]!,entry=arcadeLeaderboard(scene).list()[0];
 screen(`<header class="arcade-demo-heading"><span>DESCUBRE LAS OBRAS · DEMOSTRACIÓN ${index+1} / 4</span><h1 tabindex="-1">${stage.title}</h1>${workMedal(stage.missionId,true)}</header><section class="arcade-demo-prompt"><p>¿PUEDES CONSTRUIR LAS CUATRO OBRAS?</p><button id="arcade-demo-wake" class="arcade-button">¡PRESIONA PARA JUGAR!</button><small>${entry?'MEJOR DESAFÍO · '+entry.completed+' / 4 OBRAS · '+entry.score.toLocaleString('es-CL')+' PUNTOS':'¡EL PRIMER RÉCORD PUEDE SER TUYO!'}</small></section>`,'arcade-attract');bindMedalImages(ui);bindAttractWake(scene);
 const audio=new AudioSystem(scene,environment==='bridge'?'water':'wind',true,'construction');audio.start();
 const build=(stage:number)=>audio.constructionSound(environment,stage),operation=(phase:string)=>audio.operationSound(environment,phase);
 const ceremony=({phase}:{phase:string})=>{if(phase==='opening')audio.play('button');if(phase==='celebration'){audio.transition('victory',180);audio.play('inauguration');}if(phase==='recognition')audio.play('stamp');};
 const water=(cue:string)=>{if(cue==='opening')audio.play('button');if(cue==='first-drops')audio.setWorldAmbience('faucet');if(cue==='celebration')audio.transition('victory');if(cue==='recognition')audio.play('stamp');};
 const stopped=()=>audio.setWorldAmbience('countryside');
 scene.events.on('bridge-cinema-stage',build);scene.events.on('cinema-operation',operation);scene.events.on('mission-ceremony-cue',ceremony);scene.events.on('water-ceremony-cue',water);
 scene.events.on('water-flow-stopped',stopped);
 scene.events.once('shutdown',()=>{scene.events.off('bridge-cinema-stage',build);scene.events.off('cinema-operation',operation);scene.events.off('mission-ceremony-cue',ceremony);scene.events.off('water-ceremony-cue',water);scene.events.off('water-flow-stopped',stopped);audio.destroy();});
}

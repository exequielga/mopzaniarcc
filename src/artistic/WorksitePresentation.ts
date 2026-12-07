import type Phaser from 'phaser';
import type {MissionWorld} from '../world/MissionWorld';
import type {WholeSceneCinema} from '../bridge42b/WholeSceneCinema';
import {cleanSpanish,WORKSITE_STYLE,worksiteProgress,type Worksite} from './WorksitePolishModel';
import './worksite-polish.css';

/** Presentation observes the verified film. It never advances construction,
 * changes the reward, acknowledges a draw, or owns the world clock. */
export function attachWorksitePresentation(scene:Phaser.Scene,world:MissionWorld,view:WholeSceneCinema,site:Worksite):void{
 const ui=document.querySelector<HTMLElement>('#ui');if(!ui)return;
 const style=WORKSITE_STYLE[site];
 ui.dataset.worksite=site;
 ui.style.setProperty('--worksite-accent',style.accent);
 let lastBanner:HTMLElement|undefined,lastKey='';
 const update=():void=>{
  if(ui.dataset.screen!=='game')return;
  const banner=ui.querySelector<HTMLElement>('#mission-banner');
  if(!banner||!ui.classList.contains('bridge42-cinema'))return;
  // Labels from legacy manifests may contain reversible mojibake. The image
  // hashes and their verified ordering are not changed.
  for(const element of banner.querySelectorAll('h2,p')){
   const before=element.textContent??'',after=cleanSpanish(before);if(after!==before)element.textContent=after;
  }
  const p=worksiteProgress(view.visualStage,view.complete,world.readyForVictory??true);
  const key=`${p.stage}/${p.finished}/${p.awaitingInauguration}`;
  let meter=banner.querySelector<HTMLElement>('.worksite-milestones');
  if(banner===lastBanner&&key===lastKey&&meter)return;
  lastBanner=banner;lastKey=key;
  if(!meter){meter=document.createElement('div');meter.className='worksite-milestones';banner.append(meter);}
  const label=p.finished?'Obra terminada':p.awaitingInauguration?'Inauguración en curso':style.steps[p.group]!;
  meter.replaceChildren();
  const status=document.createElement('div');status.className='worksite-milestone-label';
  const name=document.createElement('span');name.textContent=style.tag;
  const current=document.createElement('strong');current.textContent=label;status.append(name,current);
  const track=document.createElement('div');track.className='worksite-milestone-track';track.setAttribute('role','progressbar');track.setAttribute('aria-label','Etapas visuales de construcción');track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax','8');track.setAttribute('aria-valuenow',String(view.complete?8:p.stage));track.setAttribute('aria-valuetext',label);
  for(let i=0;i<8;i++){const mark=document.createElement('i');mark.className=i<p.stage||view.complete?'passed':i===p.stage?'current':'';mark.setAttribute('aria-hidden','true');track.append(mark);}
  meter.append(status,track);
 };
 scene.events.on('postupdate',update);
 scene.events.once('shutdown',()=>{scene.events.off('postupdate',update);if(ui.dataset.worksite===site){delete ui.dataset.worksite;ui.style.removeProperty('--worksite-accent');}ui.querySelector('.worksite-milestones')?.remove();});
}

import type Phaser from 'phaser';
import {buildPassport,medalArtwork} from './PassportModel';
import {openPassport,type PassportOptions} from './PassportView';
import {progression} from '../progression/ProgressionSystem';
import type {Recognition} from '../progression/RecognitionSystem';

const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
function token(recognition:Recognition,earned:boolean):string{
 const art=medalArtwork(recognition);
 return `<span class="arcade-medal ${earned?'earned':'locked'}" data-medal="${esc(recognition.id)}" data-earned="${earned}" role="img" aria-label="${esc(recognition.name)}: ${earned?'conseguida':'por conseguir'}" title="${esc(recognition.name)} · ${earned?'¡Conseguida!':'Por conseguir'}"><span class="arcade-medal-art" style="--medal-art:url('${esc(import.meta.env.BASE_URL+art.path)}');--medal-size:${art.size};--medal-position:${art.position}"></span><span class="arcade-medal-state" aria-hidden="true">${earned?'✓':'•'}</span></span>`;
}
export function menuMedals():string{
 const p=buildPassport(progression().progress);
 return `<span class="medal-shelf-heading"><strong>¡Mis medallas!</strong><span class="medal-count">${p.collected}/${p.medalTotal}</span></span><span class="medal-shelf" aria-label="Colección de nueve medallas">${p.works.map(w=>token(w.recognition,w.complete)).join('')}${p.extras.map(e=>token(e.recognition,e.unlocked)).join('')}${token(p.guardianMedal,p.guardian)}</span>`;
}
export function workMedal(id:string):string{
 const work=buildPassport(progression().progress).works.find(w=>w.id===id);
 return work?`<span class="work-medal-token">${token(work.recognition,work.complete)}</span>`:'';
}
/** Existing modal retains its own events, progression, focus management and launch callbacks.
 * Pages change only presentation; no progress is created or written. */
export function openArcadePassport(scene:Phaser.Scene,root:HTMLElement,options:PassportOptions):void{
 openPassport(scene,root,options);
 const dialog=root.querySelector<HTMLDialogElement>('.passport-dialog[open]');
 if(!dialog||dialog.classList.contains('arcade-passport'))return;
 const content=dialog.querySelector<HTMLElement>('.passport-content');
 const heading=content?.querySelector<HTMLElement>('.passport-section-head');
 const level=heading?.querySelector<HTMLElement>('.passport-level');
 const header=dialog.querySelector<HTMLElement>('.passport-header');
 const footer=content?.querySelector<HTMLElement>('.passport-footer');
 if(!content||!heading||!level||!header||!footer)return;
 dialog.classList.add('arcade-passport');
 const p=buildPassport(progression().progress);
 const tabs=document.createElement('nav');tabs.className='arcade-passport-tabs';tabs.setAttribute('aria-label','Colección de medallas');
 tabs.innerHTML=`<button type="button" data-medal-page="works" aria-pressed="true">Obras ${p.count}/${p.total}</button><button type="button" data-medal-page="extras" aria-pressed="false">Otros logros</button><button type="button" data-medal-page="guardian" aria-pressed="false">Gran medalla</button>`;
 tabs.append(level);header.after(tabs);dialog.append(footer);
 const summary=content.querySelector<HTMLElement>('.passport-summary');
 const works=content.querySelector<HTMLElement>('.passport-works');
 const guardian=content.querySelector<HTMLElement>('.passport-guardian');
 const extras=content.querySelector<HTMLElement>('.passport-extras');
 const extrasHeading=content.querySelectorAll<HTMLElement>('.passport-section-head')[1];
 const show=(page:string)=>{
  dialog.dataset.medalPage=page;
  for(const [node,visible] of [[summary,true],[heading,page==='works'],[works,page==='works'],[guardian,page==='guardian'],[extrasHeading,page==='extras'],[extras,page==='extras']] as const){if(node)node.hidden=!visible;}
  level.hidden=page!=='works';
  for(const b of tabs.querySelectorAll<HTMLButtonElement>('button[data-medal-page]'))b.setAttribute('aria-pressed',String(b.dataset.medalPage===page));
  content.scrollTop=0;
 };
 tabs.addEventListener('click',event=>{const b=(event.target as Element).closest<HTMLButtonElement>('button[data-medal-page]');if(b?.dataset.medalPage)show(b.dataset.medalPage);});
 show('works');
}

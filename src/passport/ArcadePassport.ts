import type Phaser from 'phaser';
import {buildPassport,medalArtwork} from './PassportModel';
import {openPassport,type PassportOptions} from './PassportView';
import {progression} from '../progression/ProgressionSystem';
import {RECOGNITIONS,type Recognition} from '../progression/RecognitionSystem';

const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
/** Use real HTML images, not relative URLs in CSS custom properties. Vite's
 * relative base must resolve against index.html, never the bundled CSS path. */
function medalImage(recognition:Recognition):string{
 const art=medalArtwork(recognition),url=new URL(import.meta.env.BASE_URL+art.path,document.baseURI).href;
 const columns=recognition.columns,index=recognition.index;
 const geometry=recognition.image?'width:100%;height:100%;left:0;top:0;object-fit:contain':`width:${columns*100}%;height:200%;left:${-(index%columns)*100}%;top:${-Math.floor(index/columns)*100}%`;
 return `<span class="medal-image-clip" aria-hidden="true"><img class="medal-image-source" src="${esc(url)}" alt="" draggable="false" style="${geometry}"><span class="medal-image-error">!</span></span>`;
}
export function bindMedalImages(root:HTMLElement):void{
 for(const img of root.querySelectorAll<HTMLImageElement>('.medal-image-source')){
  if(img.dataset.bound)return;img.dataset.bound='true';
  const missing=()=>{img.parentElement?.classList.add('medal-image-missing');img.hidden=true;};
  img.addEventListener('error',missing,{once:true});if(img.complete&&!img.naturalWidth)missing();
 }
}
function token(recognition:Recognition,earned:boolean):string{
 return `<span class="arcade-medal ${earned?'earned':'locked'}" data-medal="${esc(recognition.id)}" data-earned="${earned}" role="img" aria-label="${esc(recognition.name)}: ${earned?'conseguida':'por conseguir'}" title="${esc(recognition.name)} · ${earned?'¡Conseguida!':'Por conseguir'}">${medalImage(recognition)}<span class="arcade-medal-state" aria-hidden="true">${earned?'✓':'•'}</span></span>`;
}
export function menuMedals():string{
 const p=buildPassport(progression().progress);
 return `<span class="medal-shelf-heading"><strong>Mis medallas</strong><span class="medal-count">${p.collected}/${p.medalTotal}</span><span class="medal-open-arrow" aria-hidden="true">›</span></span><span class="medal-shelf" aria-label="Colección de nueve medallas">${p.works.map(w=>token(w.recognition,w.complete)).join('')}${p.extras.map(e=>token(e.recognition,e.unlocked)).join('')}${token(p.guardianMedal,p.guardian)}</span>`;
}
export function workMedal(id:string,earned?:boolean):string{
 const recognition=RECOGNITIONS.find(r=>r.id===id.replace('MISSION_','').toLowerCase());
 return recognition?`<span class="work-medal-token">${token(recognition,earned??progression().progress.completed.includes(id))}</span>`:'';
}
/** Existing modal retains its own events, progression, focus management and launch callbacks.
 * Pages change only presentation; no progress is created or written. */
export function openArcadePassport(scene:Phaser.Scene,root:HTMLElement,options:PassportOptions):void{
 openPassport(scene,root,options,difficulty=>{
  openArcadePassport(scene,root,{...options,difficulty});
  root.querySelector<HTMLButtonElement>('.arcade-passport [data-medal-page="guardian"]')?.click();
 });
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
 const replaceArt=(node:Element|null,recognition:Recognition)=>{
  if(!(node instanceof HTMLElement))return;
  node.style.backgroundImage='none';node.innerHTML=medalImage(recognition);node.classList.add('passport-real-art');
 };
 for(const w of p.works)replaceArt(dialog.querySelector(`[data-work="${w.id}"] .passport-medal`),w.recognition);
 for(const e of p.extras)replaceArt(dialog.querySelector(`[data-badge="${e.recognition.id}"] .passport-medal`),e.recognition);
 replaceArt(dialog.querySelector('.passport-guardian-art .passport-medal'),p.guardianMedal);
 bindMedalImages(dialog);
 const tabs=document.createElement('nav');tabs.className='arcade-passport-tabs';tabs.setAttribute('aria-label','Colección de medallas');
 tabs.innerHTML=`<button type="button" data-medal-page="works" aria-pressed="true">Obras ${p.count}/${p.total}</button><button type="button" data-medal-page="extras" aria-pressed="false">Otros logros ${p.extras.filter(e=>e.unlocked).length}/${p.extras.length}</button><button type="button" data-medal-page="guardian" aria-pressed="false">Gran medalla${p.guardian?' ✓':''}</button>`;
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
 tabs.addEventListener('keydown',event=>{
  if(!(event.target instanceof HTMLButtonElement))return;
  const buttons=Array.from(tabs.querySelectorAll<HTMLButtonElement>('[data-medal-page]'));
  const index=buttons.indexOf(event.target);
  if(index<0||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
  event.preventDefault();event.stopPropagation();
  const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:
   (index+(event.key==='ArrowLeft'?-1:1)+buttons.length)%buttons.length;
  buttons[next]?.focus();buttons[next]?.click();
 });
 show('works');
}


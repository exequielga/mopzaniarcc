import {controlHint,controlMode} from '../input/InputManager';
import type Phaser from 'phaser';
import {CATEGORIES} from '../gameplay/types';
import {gameplayConfig} from '../gameplay/config';
import {allObjects,objectDefinition,objectUrl} from './ObjectCatalog';
import {drawTutorialHero,startPractice} from './TutorialPractice';
import './tutorial.css';

const SEEN='mopzania.tutorial.v2';let seenThisSession=false;
export function tutorialSeen():boolean {try{return seenThisSession||localStorage.getItem(SEEN)==='seen';}catch{return seenThisSession;}}
function markSeen():void {seenThisSession=true;try{localStorage.setItem(SEEN,'seen');}catch{/* Anonymous session remains playable. */}}
export function openTutorial(root:HTMLElement,scene:Phaser.Scene,options:{play?:()=>void;cancel?:()=>void;gate?:boolean}={}):void {
 if(root.querySelector('.learning-dialog'))return;
 const dialog=document.createElement('dialog');dialog.className='learning-dialog';dialog.setAttribute('aria-label','Aprende a jugar con Hormigón');
 let generation=0,step=0,disposePractice:(()=>void)|undefined,closed=false;
 const finish=(play:boolean):void=>{if(closed)return;closed=true;markSeen();disposePractice?.();dialog.close();dialog.remove();scene.events.off('shutdown',shutdown);if(play)options.play?.();else options.cancel?.();};
 const shutdown=():void=>{closed=true;disposePractice?.();dialog.remove();};scene.events.once('shutdown',shutdown);
 dialog.addEventListener('cancel',event=>{event.preventDefault();finish(false);});
 const render=():void=>{
  const current=++generation;
  disposePractice?.();disposePractice=undefined;dialog.dataset.step=String(step+1);
  dialog.innerHTML=`<header><span>${["LA META","LOS OBJETOS","PRÁCTICA"][step]} · ${step+1} / 3</span><button id="understood" class="tutorial-skip">${options.gate?'OMITIR Y JUGAR':'CERRAR'}</button></header><div class="lesson-track" aria-hidden="true">${[0,1,2].map(i=>`<i class="${i<=step?'on':''}"></i>`).join('')}</div><div class="tutorial-content"></div><footer><button class="tutorial-back" ${step===0?'hidden':''}>← ATRÁS</button><span>${step===2?controlHint():'Tres pasos cortos. Puedes omitirlos cuando quieras.'}</span><button id="tutorial-next" class="tutorial-primary">${step===0?'¿QUÉ RECOJO?':step===1?'¡A PRACTICAR!':'¡JUGAR!'}</button></footer>`;
  const content=dialog.querySelector<HTMLElement>('.tutorial-content')!;
  if(step===0){
   content.innerHTML=`<h2>¡Prepara tu empresa para construir!</h2><div class="tutorial-goal"><canvas width="384" height="384" aria-label="Hormigón con su casco y canasto"></canvas><div><p>Ayuda a Hormigón a reunir <b>3 objetos de cada requisito</b> en 60 segundos.</p><p>Tu empresa necesita personas preparadas, experiencia, recursos y documentos.</p><small>Consultores: estudian y diseñan. Contratistas: construyen.</small></div><figure><img src="${import.meta.env.BASE_URL}assets/menu42a/background.webp" alt="Un puente conecta las dos orillas del río"><figcaption>¡La meta es una obra para las personas!</figcaption></figure></div><p class="tutorial-story">El Registro revisa que tu empresa esté preparada. Después, tu equipo podrá participar en un concurso para construir una obra. ¡Vamos a conseguirlo!</p>`;
   void drawTutorialHero(content.querySelector('canvas')!).catch(()=>{content.querySelector('canvas')?.remove();});
  }else if(step===1){
   content.innerHTML=`<h2>Recoge ✓ · Evita ×</h2><div class="tutorial-requirements">${CATEGORIES.map(id=>{const d=objectDefinition(id);return `<article><img src="${objectUrl(id)}" alt="${d.childName}"><h3>${d.childName}</h3><p>${d.description}</p></article>`;}).join('')}</div><div class="tutorial-avoid"><b>DEJA PASAR</b>${allObjects().filter(d=>d.category==='distractor').map(d=>`<span><img src="${objectUrl(d.id)}" alt="${d.childName}">${d.childName}</span>`).join('')}<p>¡Estos objetos no ayudan a construir!<br>Rompen el combo y restan puntos.</p></div><div class="lesson-quiz"><strong role="status">¿Qué objeto te protege de un distractor?</strong>${(['profesionales','banana','power-double','power-shield'] as const).map(id=>`<button type="button" data-choice="${id}"><img src="${objectUrl(id)}" alt="">${objectDefinition(id).childName}</button>`).join('')}</div>`;
   const feedback=content.querySelector<HTMLElement>('.lesson-quiz strong')!;
   for(const choice of content.querySelectorAll<HTMLButtonElement>('[data-choice]')){
    choice.onclick=()=>{
     const id=choice.dataset.choice;
     feedback.textContent=id==='power-shield'?'¡Correcto! El escudo bloquea un golpe.':
      id==='power-double'?'Duplica los puntos. ¿Cuál te protege?':
      id==='banana'?'Déjalo pasar. ¿Cuál te protege?':'El casco suma profesionales. ¿Cuál te protege?';
     content.querySelector('[data-result]')?.removeAttribute('data-result');
     choice.dataset.result=id==='power-shield'?'yes':'retry';
    };
   }
  }else{
   content.innerHTML=`<h2>¡Pruébalo sin perder puntos!</h2><div class="tutorial-practice"><canvas width="1920" height="1080" tabindex="0" aria-label="Práctica: mueve a Hormigón, atrapa el casco y evita el plátano"></canvas><aside><b>ENTRENAMIENTO</b><p id="practice-status" role="status">Preparando la práctica…</p><button class="lesson-shield" hidden>PROBAR ESCUDO</button><small>Sin reloj ni puntuación.<br>${controlHint()}</small></aside></div><p class="practice-control-hint">${controlMode()==='TOUCH'?'← Mantén presionado →':'← → / A D'}</p>`;
   const next=dialog.querySelector<HTMLButtonElement>('#tutorial-next')!;next.disabled=true;next.textContent='ATRAPA Y EVITA';const canvas=content.querySelector('canvas')!;
   void startPractice(canvas,gameplayConfig(scene.cache.json.get('gameplay')),content.querySelector('#practice-status')!,()=>{next.disabled=false;next.textContent=options.play?'¡JUGAR!':'¡LISTO!';}).then(dispose=>{if(closed||generation!==current)dispose();else disposePractice=dispose;}).catch(()=>{if(closed||current!==generation)return;content.querySelector('#practice-status')!.textContent='No se pudo cargar la práctica. Puedes volver o jugar.';next.disabled=false;next.textContent='¡JUGAR!';});
  }
  dialog.querySelector('#understood')!.addEventListener('click',()=>finish(!!options.gate));
  dialog.querySelector('.tutorial-back')!.addEventListener('click',()=>{step--;render();});
  dialog.querySelector('#tutorial-next')!.addEventListener('click',()=>{if(step<2){step++;render();}else finish(true);});
  dialog.querySelector<HTMLHeadingElement>('h2')!.tabIndex=-1;dialog.querySelector<HTMLHeadingElement>('h2')!.focus({preventScroll:true});
 };
 root.append(dialog);dialog.showModal();render();
}


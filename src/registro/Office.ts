import {officeSounds} from './OfficeSounds';
import './office.css';
import {preferences} from '../settings';
import {certificate} from './certificate';

const works=[
 ['bridge','Puente','el puente','cruzar el río','los pilares del puente','el acero'],
 ['road','Carretera','la carretera','conectar dos pueblos','el trazado de la carretera','el asfalto'],
 ['water','Agua potable','la red de agua','llevar agua a las familias','las tuberías de la red','las cañerías'],
 ['airport','Aeropuerto','el aeropuerto','unir ciudades lejanas','la pista de aterrizaje','el pavimento']
] as const;
const desks=['Documental','Técnica','Contable','Legal'];
const staff=['Camila','Diego','Sofía','Tomás'];
const base=import.meta.env.BASE_URL;
const memory=new Map<string,number>();
type Challenge=[string,string,string,number,string,string];
function tasks(i:number):Challenge[]{
 const [,,work,,design,material]=works[i]!;
 return [
  ['¿Qué ponemos en la carpeta para '+work+'?','Los documentos que nos piden','Una foto del paisaje',0,'Hormigón te ayuda. Busca los papeles que pide Camila.','Camila revisa que la carpeta tenga todos los documentos.'],
  ['¿Cómo sabemos si el equipo puede diseñar '+design+'?','Por el color del casco','Por sus estudios y trabajos anteriores',1,'Hormigón te da una pista. ¿Qué aprendió el equipo?','Diego revisa los estudios y la experiencia del equipo.'],
  ['¿Qué miramos para saber si alcanza el dinero para comprar '+material+'?','El nombre de la empresa','El presupuesto de la obra',1,'Pista de Hormigón. Busca dónde anotamos los gastos.','Sofía compara lo que cuesta la obra con el dinero disponible.'],
  ['¿Quién puede firmar por la empresa?','La persona que tiene permiso','Cualquier persona que llegue',0,'Pista de Hormigón. La empresa debe darle permiso para firmar.','Tomás comprueba que quien firma tenga autorización.']
 ];
}

export function openOffice(parent:HTMLElement,trigger:HTMLButtonElement,mission?:string){
 const dialog=document.createElement('dialog');
 dialog.className='rcc-office';
 dialog.style.setProperty('--host-frames','url("'+base+'assets/menu42a1/hormigon-idle.webp")');
 dialog.setAttribute('aria-label','Registro de Contratistas y Consultores del MOP');
 dialog.classList.toggle('still',preferences.reducedMotion);
 const fixed=works.findIndex(w=>w[0]===mission);
 let work=Math.max(0,fixed);
 let mask=0;
 const key=()=>'mopzania.registro.v1.'+works[work]![0];
 const load=()=>{
  let value=memory.get(key())??0;
  try{value=Number(localStorage.getItem(key()))|value;}catch{/* Private browser */}
  mask=value&15;
 };
 load();
 dialog.innerHTML=`<main class="office-room">
  <div class="office-art">
   <img draggable="false" class="office-bg" alt="Cuatro funcionarios del Registro frente a la cordillera" src="${base}assets/registro/oficina.webp">
   <div class="office-tools"><button class="office-exit" autofocus>‹ ${mission?'Pausa':'Menú'}</button>
   <select aria-label="Obra del expediente" ${fixed>=0?'disabled':''}>${works.map((w,i)=>`<option value="${i}" ${work===i?'selected':''}>${w[1]}</option>`).join('')}</select>
   <button type="button" class="office-audio"></button><button class="office-file"></button></div>
   <div class="office-speaker" hidden aria-hidden="true"></div><div class="office-desks">${desks.map((name,i)=>`<button style="--desk:${[18.1,39.55,60.7,81.8][i]}%" aria-label="${name}"><span>${name}</span></button>`).join('')}</div>
   <i class="office-light"></i><i class="office-light second"></i>
  </div>
  <section class="office-talk"><div class="office-hero" aria-hidden="true"></div><div class="office-content"></div></section>
 </main>`;
 parent.append(dialog);
 const find=<T extends HTMLElement>(sel:string)=>dialog.querySelector<T>(sel)!;
 const cue=officeSounds(find<HTMLButtonElement>('.office-audio'),dialog);
 const speaker=find('.office-speaker');
 const content=find('.office-content'),file=find<HTMLButtonElement>('.office-file');
 const stations=Array.from(dialog.querySelectorAll<HTMLButtonElement>('.office-desks button'));
 const done=(i:number)=>Boolean(mask&(1<<i));
 const current=()=>works[work]!;
 function paint(active=-1){
  file.textContent='Expediente · '+stations.filter((_,i)=>done(i)).length+'/4';
  stations.forEach((b,i)=>{
   b.classList.toggle('sealed',done(i));
   b.setAttribute('aria-pressed',String(active===i));
   b.setAttribute('aria-label',desks[i]+(done(i)?', sello obtenido':''));
  });
 }
 function say(tag:string,body:string,active=-1){
  paint(active);
  speaker.hidden=true;
  dialog.classList.remove('asking','reward','retry');
  dialog.scrollTop=0;
  content.innerHTML='<div class="office-speech" tabindex="-1"><strong></strong><p></p></div><div class="office-options"></div>';
  find('.office-speech strong').textContent=tag;
  find('.office-speech p').textContent=body;
  if(dialog.open)find('.office-speech').focus({preventScroll:true});
 }
 function action(text:string,run:()=>void){
  const b=document.createElement('button');b.textContent=text;b.onclick=run;
  find('.office-options').append(b);return b;
 }
 function start(){
  if(mask===15){folder();return;}
  say('¡Hola! Soy Hormigón','¡Vamos a '+current()[3]+'! Visita los cuatro puestos. Elige una respuesta en cada uno y gana cuatro sellos.');
  action(mask?'Continuar':'¡Empezar!',next);
 }
 function next(){
  const i=stations.findIndex((_,index)=>!done(index));
  if(i<0)folder();else ask(i);
 }
 function ask(i:number,practice=false){
  const [question,a,b,answer,hint,why]=tasks(work)[i]!;
  if(done(i)&&!practice){
   say('✓ '+desks[i]+' · Sello obtenido',why,i);
   action(mask===15?'Ver expediente':'Siguiente puesto',next);return;
  }
  say(staff[i]+' te pregunta · '+desks[i],question,i);
  dialog.classList.add('asking');
  speaker.hidden=false;
  speaker.style.left=[16.7,35.3,62.5,85.6][i]+'%';
  speaker.textContent=staff[i]!;
  const feedback=document.createElement('div');
  feedback.className='office-feedback';feedback.setAttribute('role','status');
  feedback.textContent='Elige una respuesta.';
  find('.office-speech').append(feedback);
  const order=work%2?[1,0]:[0,1];
  const options=find('.office-options');
  let answered=false;
  for(const [index,k] of order.entries()){
   const label=k===0?a:b;
   const choice=action(label,()=>{
    if(answered)return;
    const mark=choice.querySelector('b')!;
    if(k!==answer){
     cue('retry');
     dialog.classList.add('retry');
     choice.classList.add('miss');mark.textContent='×';
     choice.disabled=true;
     feedback.textContent='¡Prueba otra vez! '+hint;
     options.querySelector<HTMLButtonElement>('button:enabled')?.focus({preventScroll:true});
     return;
    }
    answered=true;
    const earned=!done(i);
    mask|=1<<i;
    memory.set(key(),mask);
    try{localStorage.setItem(key(),String(mask));}catch{/* Session fallback */}
    cue(mask===15&&earned?'finish':'yes');
    paint(i);
    dialog.classList.remove('retry');dialog.classList.add('reward');
    speaker.textContent='¡Muy bien!';
    mark.textContent='✓';choice.classList.add('hit');
    options.querySelectorAll('button').forEach(btn=>btn.disabled=true);
    find('.office-speech strong').textContent=earned?'¡Correcto! Ganaste un sello':'¡Correcto! Lo recordaste';
    find('.office-speech strong').classList.add('office-stamp');
    find('.office-speech p').textContent=why;
    feedback.replaceChildren();
    const proceed=document.createElement('button');
    const more=practice&&i<3;
    proceed.textContent=more?'Otra pregunta ›':mask===15?'Ver mis cuatro sellos ›':'Siguiente puesto ›';
    proceed.onclick=()=>more?ask(i+1,true):next();
    feedback.append(proceed);
    proceed.focus({preventScroll:true});
   });
   const letter=document.createElement('b');letter.textContent=index===0?'A':'B';
   choice.prepend(letter);
  }
 }
 function folder(){
  say('Expediente · '+current()[1],mask===15?'¡Cuatro sellos! Tu empresa ya puede participar en el concurso para construir la obra.':'Elige un área para revisar tu carpeta.');
  const row=document.createElement('div');row.className='office-checks';
  desks.forEach((name,i)=>{
   const mark=document.createElement('span');mark.textContent=(done(i)?'✓ ':'○ ')+name;
   mark.classList.toggle('ok',done(i));row.append(mark);
  });
  find('.office-speech').append(row);
  if(mask===15)action('Crear certificado',diploma);else action('Continuar',next);
  action('Repasar',()=>ask(0,true));
 }
 function diploma(){
  say('¡Tu equipo ganó los cuatro sellos!','Inventa un nombre para tu equipo y descarga tu certificado.');
  const name=document.createElement('input');name.maxLength=22;name.placeholder='Equipo Hormigón';
  name.setAttribute('aria-label','Apodo del equipo');name.autocomplete='off';
  find('.office-speech').append(name);
  action('Descargar PNG',()=>certificate(name.value.trim()||'Equipo Hormigón',current()[1],find<HTMLImageElement>('.office-bg')));
  action('Volver',folder);
 }
 stations.forEach((button,i)=>button.onclick=()=>ask(i));
 file.onclick=folder;
 const select=find<HTMLSelectElement>('select');
 select.onchange=()=>{work=select.selectedIndex;load();start();};
 find('.office-exit').onclick=()=>dialog.close();
 dialog.addEventListener('keydown',e=>e.stopPropagation());
 dialog.onclose=()=>{dialog.remove();if(trigger.isConnected)trigger.focus({preventScroll:true});};
 start();dialog.showModal();
 return dialog;
}

import './office.css';
import {preferences} from '../settings';
import {diploma} from './certificate';
import {officeSounds} from './OfficeSounds';
import {areas,personas,obras,taller} from './Taller';
import {ficha} from './Fichas';
import {relato} from './Relato';

const base=import.meta.env.BASE_URL;
const session=new Map<string,number>();
const positions=[16.2,35.9,62.9,85.8];
const marks=['seal','helmet','coins','pen'];
function saved(key:string){
 try{return (Number(localStorage.getItem(key))|(session.get(key)??0))&15;}
 catch{return session.get(key)??0;}
}
export function openOffice(parent:HTMLElement,trigger:HTMLButtonElement|null,mission?:string,story?:{stage:number;advanced:boolean;setLevel:(advanced:boolean)=>void}){
 const fixed=obras.findIndex(w=>w[0]===mission);
 let work=Math.max(fixed,0),advanced=story?.advanced??false;
 const current=()=>obras[work]!;
 const key=()=> 'mopzania.taller.v1.'+current()[0]+'.'+Number(advanced);
 let mask=story?(1<<story.stage)-1:saved(key()),rounds=taller(work,advanced);
 const dialog=document.createElement('dialog');
 dialog.className='rcc-office'+(preferences.reducedMotion?' still':'');
 dialog.setAttribute('aria-label','Oficina del Registro MOP');
 const heroURL=new URL(base+'assets/menu42a1/hormigon-idle.webp',document.baseURI).href;
 dialog.innerHTML=`<main class="office-room">
 <nav class="office-tools" aria-label="Controles de la oficina">
 <button class="office-exit" autofocus>‹ ${mission?'Pausa':'Menú'}</button>
 <select aria-label="Obra" ${fixed>=0?'disabled':''}>${obras.map((w,i)=>'<option '+(i===work?'selected':'')+'>'+w[1]+'</option>').join('')}</select>
 <button class="office-voice"></button><button class="office-cast" title="Configurar voces" aria-label="Configurar voces">Voces</button><button class="office-audio"></button><button class="office-file"></button></nav>
 <div class="office-art"><img class="office-bg" alt="Camila, Diego, Sofía y Tomás en la oficina del Registro" draggable="false" src="${base}assets/registro/oficina.webp">
 <div class="office-speaker" aria-hidden="true" hidden></div>
 <div class="office-desks">${areas.map((s,i)=>'<button style="left:'+[18,39.45,60.8,82][i]+'%">'+s+'</button>').join('')}</div></div>
 <section class="office-talk"><div class="office-guide"><div class="office-hero"><img alt="Hormigón" draggable="false" src="${heroURL}" decoding="sync" fetchpriority="high"></div><b>Hormigón</b></div><div class="office-speech" tabindex="-1"></div><div class="office-options"></div></section>
 </main>`;
 parent.append(dialog);
 const find=<T extends HTMLElement=HTMLElement>(s:string)=>dialog.querySelector<T>(s)!;
 const cue=officeSounds(find('.office-audio'),dialog);
 const speak=relato(dialog,find('.office-voice'));
 const read=(text:string,index=4,line?:number)=>{
  dialog.dataset.role=String(index);
  speak(text,index,line);
 };
 const file=find<HTMLButtonElement>('.office-file');
 const speech=find('.office-speech'),options=find('.office-options'),speaker=find('.office-speaker');
 const desks=[...dialog.querySelectorAll<HTMLButtonElement>('.office-desks button')];
 const has=(i:number)=>!!(mask&(1<<i));
 function button(label:string,click:()=>void,host=options){
  const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=click;host.append(b);return b;
 }
 function paint(active=-1){
  file.textContent=(story?'Sellos · ':'Carpeta · ')+desks.filter((_,i)=>has(i)).length+'/4';
  desks.forEach((b,i)=>{
   b.classList.toggle('sealed',has(i));b.setAttribute('aria-pressed',String(active===i));
   b.setAttribute('aria-label',areas[i]+(has(i)?', sello obtenido':''));

  });
 }
 const animated=()=>!preferences.reducedMotion&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 let disposePanel=()=>{};
 function panel(mode:string,title:string,text:string,i=-1){
  disposePanel();disposePanel=()=>{};
  dialog.querySelectorAll('.confetti,.dragged').forEach(el=>el.remove());
  dialog.dataset.mode=mode;paint(i);
  speaker.hidden=i<0;speaker.style.left=(positions[i]??50)+'%';speaker.textContent=personas[i]??'';
  speech.innerHTML='<strong></strong><p></p><div role="status" class="feedback"></div>';
  find('.office-speech strong').textContent=title;
  find('.office-speech p').textContent=text;
  options.replaceChildren();options.classList.remove('authorize');dialog.scrollTop=0;
  if(animated()){
   speech.animate([{opacity:.25,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:210,easing:'ease-out'});
  }
  if(dialog.open)speech.focus({preventScroll:true});
  return find('.feedback');
 }
 function choose(){
  const msg='¡Vamos a '+current()[3]+'! Elige un nivel y reúne los cuatro sellos.';
  const note=panel('welcome','¡Hola! Soy Hormigón',msg);
  const previous=saved('mopzania.registro.v1.'+current()[0]);
  if(previous)note.textContent='Sellos de tu primera visita · '+areas.filter((_,i)=>previous&(1<<i)).length+'/4';
  [false,true].forEach((level,i)=>{
   const count=areas.filter((_,j)=>saved('mopzania.taller.v1.'+current()[0]+'.'+i)&(1<<j)).length;
   button((level?'Desafío · 9+ años':'Explora · 5 a 8 años')+(count?'  ('+count+'/4)':''),()=>{
    advanced=level;mask=saved(key());rounds=taller(work,advanced);
    if(mask===15)folder();else introduce(areas.findIndex((_,j)=>!has(j)));
   });
  });
  read('¡Hola! Soy Hormigón. '+msg+' Explora, de cinco a ocho años. Desafío, desde nueve años.');
 }
 function next(){
  const i=areas.findIndex((_,j)=>!has(j));
  if(i<0)party();else play(i);
 }
 function introduce(i:number){
  const msg=['Vamos a ordenar la carpeta.','¿Me ayudas con los planos?','¡Contemos las monedas!','Revisemos juntos el permiso.'][i]!;
  const row=panel('meet','¡Hola! Soy '+personas[i],msg,i);
  row.textContent='Toca una respuesta. Si te equivocas, Hormigón te dará una pista.';
  button('¡Estoy listo! ›',()=>play(i));
  read('¡Hola! Soy '+personas[i]+'. '+msg,i,0);
 }
 function fieldGuide(){
  const row=panel('collect','¡Ganaste un sello!','Atrapa estos cuatro objetos. Deja pasar los demás.');
  const icons=['profesionales','experiencia','recursos','documentos'];
  const labels=['Cascos','Carpetas','Monedas','Papeles'];
  row.innerHTML=icons.map((id,i)=>'<span><img alt="" src="'+base+'assets/bridge42b1/items/'+id+'.webp">'+labels[i]+'</span>').join('');
  button('¿Cómo me muevo? ›',steer);button('Ir a la obra ›',()=>dialog.close('play'));
  read('¡Ganaste un sello! Atrapa los cascos, las carpetas, las monedas y los documentos. Deja pasar los demás objetos.',4,14);
 }
 function steer(){
  const row=panel('move','¡Prueba las flechas!','Usa el teclado o toca una flecha para mover a Hormigón hasta el casco.');
  row.innerHTML='<span class="guide-lane"><img alt="Hormigón" class="guide-runner" src="'+base+'assets/menu42a1/hormigon-idle.webp"><img class="guide-target" alt="Casco" src="'+base+'assets/bridge42b1/items/profesionales.webp"></span>';
  const lane=find('.guide-lane');
  let pos=1,done=false;
  function move(direction:number){
   if(done)return;
   pos=Math.min(2,Math.max(0,pos+direction));lane.style.setProperty('--pos',String(pos));
   if(pos!==2)return;
   done=true;cue('yes');
   lane.classList.add('caught');
   find('.office-speech strong').textContent='¡Ya sabes jugar!';
   find('.office-speech p').textContent='Mantén pulsada una flecha para correr. El reloj empezará después de la cuenta atrás.';
   read('¡Ya sabes cómo jugar! Cuando estés listo, toca el botón para comenzar.',4,16);
   options.replaceChildren();button('¡Comenzar la obra! ›',()=>dialog.close('play')).focus({preventScroll:true});
  }
  const controls=document.createElement('div');controls.className='guide-controls';options.append(controls);
  for(const dir of [-1,1]){
   const key=button(dir===1?'→':'←',()=>move(dir),controls);
   key.setAttribute('aria-label',dir===1?'Derecha':'Izquierda');
  }
  const keys=(e:KeyboardEvent)=>{
   if(e.repeat||dialog.querySelector('dialog[open]'))return;
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1);}
  };
  dialog.addEventListener('keydown',keys);
  disposePanel=()=>dialog.removeEventListener('keydown',keys);
  button('Ir a la obra ›',()=>dialog.close('play'));
  read('Mueve a Hormigón con las flechas. Si usas una pantalla táctil, mantén pulsada una flecha.',4,15);
 }
 function play(i:number,j=0,practice=false){
  const group=rounds[i]!,step=group[j]!,last=j===group.length-1;
  const title=personas[i]+' · '+areas[i]+'  '+(j+1)+'/'+group.length;
  const note=panel('task',title,step.text,i);
  options.classList.toggle('authorize',step.cards.length===1);
  const hint=i===0?'Toca el papel o arrástralo a la carpeta.':step.wallet?'Tienes '+step.wallet+' monedas.':step.cards.length===1?'Toca el lápiz para firmar.':'Elige una opción.';
  note.textContent=hint;
  if(i===0||step.wallet){
   note.innerHTML=ficha(i===0?'folder':'coins')+'<span>'+hint+'</span>';
   if(i===0)note.classList.add('drop');
   if(step.wallet){
    const coins=document.createElement('span');coins.className='purse';
    coins.setAttribute('aria-hidden','true');coins.innerHTML=ficha('coins').repeat(step.wallet);
    note.replaceChildren(coins,document.createTextNode(hint));
   }
  }
  const clue=document.createElement('div');clue.className='clue';clue.setAttribute('role','status');speech.append(clue);
  options.classList.toggle('three',step.cards.length===3);
  let won=false;
  step.cards.forEach((card,index)=>{
   const b=button(card.label,()=>{
    if(won||b.disabled||!b.isConnected)return;
    if(!card.ok){
     b.disabled=true;b.classList.add('miss');if(animated())b.animate([{translate:'0'},{translate:'-5px'},{translate:'4px'},{translate:'-2px'},{translate:'0'}],{duration:250});cue('retry');
     speaker.hidden=true;
     clue.textContent='Hormigón · '+step.hint;
     read('¡Otra vez! '+step.hint);
     options.querySelector<HTMLButtonElement>('button:enabled')?.focus({preventScroll:true});return;
    }
    won=true;b.classList.add('hit');options.querySelectorAll('button').forEach(x=>x.disabled=true);
    dialog.dataset.mode='win';speaker.hidden=false;speaker.textContent='¡Muy bien!';
    if(b.classList.contains('signature')){
     b.querySelector('span')!.textContent='Firmado por '+card.label.slice(12);
     b.insertAdjacentHTML('beforeend','<svg viewBox="0 0 110 42" class="ink" aria-hidden="true"><path d="M3 33Q44 -24 26 23T46 16Q60 3 49 25T66 18Q62 38 87 11M9 37L106 26" stroke="#114b98" stroke-width="3.5" stroke-linecap="round" fill="none"/></svg>');
    }
    const earned=last&&!has(i);
    if(last){
     mask|=1<<i;
     if(!story){session.set(key(),mask);
     try{localStorage.setItem(key(),String(mask));}catch{/* Keep this visit in memory. */}}
     paint(i);
    }
    if(animated()&&last){
     desks[i]?.animate([{scale:'1'},{scale:'1.12',offset:.36},{scale:'1'}],{duration:430,easing:'ease-out'});
     file.animate([{filter:'brightness(1)'},{filter:'brightness(1.4)'},{filter:'brightness(1)'}],{duration:480});
    }
    cue('yes');clue.remove();
    const praise=earned?'¡Sello de '+areas[i]+'!':i===0?'¡Papel guardado!':step.wallet?'¡Buena compra!':card.icon==='pen'&&last?'¡Firmado!':'¡Correcto!';
    find('.office-speech strong').textContent=praise;
    find('.office-speech p').textContent=step.why;
    note.className='feedback';note.replaceChildren();
    if(card.cost&&step.wallet){
     const purse=document.createElement('span');purse.className='purse';
     purse.innerHTML=ficha('coins').repeat(step.wallet-card.cost);
     note.append(purse);
    }
    if(i===0&&!last){note.innerHTML=ficha('folder');note.classList.add('stamp');}
    if(last&&!card.cost){note.innerHTML=ficha(marks[i]!);note.classList.add('stamp');}
    const finish=last&&mask===15&&(!practice||i===3);
    const go=button(story&&last?(story.stage===0?'¿Qué recojo? ›':'¡Vamos a la obra! ›'):finish?'Ver celebración ›':last?'Siguiente puesto ›':'Continuar ›',()=>{
     if(!last)play(i,j+1,practice);
     else if(story){if(story.stage===0)fieldGuide();else dialog.close('play');}
     else if(practice&&i<3)play(i+1,0,true);
     else next();
    },note);
    go.focus({preventScroll:true});read(praise+' '+step.why,i);
   });
   b.innerHTML=ficha(card.icon)+'<span>'+card.label+'</span>';
   b.dataset.option=String(index);
   if(step.cards.length===1)b.classList.add('signature');
   if(i===0){
    let origin:PointerEvent|undefined,ghost:SVGElement|undefined;
    const clear=()=>{ghost?.remove();ghost=undefined;origin=undefined;note.classList.remove('ready');};
    const inside=(e:PointerEvent)=>{const r=note.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;};
    b.classList.add('paper');
    b.onpointerdown=e=>{if(e.isPrimary&&e.button===0&&!b.disabled){origin=e;b.setPointerCapture(e.pointerId);}};
    b.onpointermove=e=>{
     if(!origin||origin.pointerId!==e.pointerId)return;
     if(!ghost&&Math.hypot(origin.clientX-e.clientX,origin.clientY-e.clientY)>7){
      ghost=b.querySelector('svg')!.cloneNode(true) as SVGElement;ghost.classList.add('dragged');dialog.append(ghost);
     }
     if(ghost){ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';note.classList.toggle('ready',inside(e));}
    };
    b.onpointerup=e=>{
     if(ghost){
      if(inside(e))b.click();
      else{
       const prevent=(ev:MouseEvent)=>{ev.preventDefault();ev.stopImmediatePropagation();};
       b.addEventListener('click',prevent,{once:true,capture:true});
       window.setTimeout(()=>b.removeEventListener('click',prevent,true),0);
      }
     }
     clear();
    };
    b.onlostpointercapture=b.onpointercancel=clear;
   }
  });
  read('Soy '+personas[i]+'. '+step.text+' '+hint+' '+step.cards.map(c=>c.label).join('. '),i);
 }
 function folder(){
  const full=mask===15;
  const msg=full?'¡Tienes los cuatro sellos!':'Toca un puesto de la oficina o sigue tu recorrido.';
  const row=panel('folder','Mi carpeta · '+(advanced?'Desafío':'Explora'),msg);
  areas.forEach((a,i)=>{
   const badge=document.createElement('span');badge.innerHTML=ficha(marks[i]!)+(has(i)?'✓ ':'')+a;
   badge.className=has(i)?'stamped':'empty';row.append(badge);
  });
  button(full?'Ver celebración':'Continuar',next);
  if(full)button('Jugar otra vez',()=>{rounds=taller(work,advanced);play(0,0,true);});
  button('Cambiar nivel',choose);
  read(msg+' '+areas.filter((_,i)=>has(i)).join('. '));
 }
 function party(){
  const msg='¡Tu empresa se inscribió en MOPzania! Ahora puede participar en el concurso para construir '+current()[2]+'.';
  const row=panel('party','¡Cuatro sellos, equipo!',msg);
  marks.forEach((icon,i)=>{const stamp=document.createElement('span');stamp.innerHTML=ficha(icon)+'✓';stamp.style.animationDelay=i*.17+'s';row.append(stamp);});
  for(let i=0;i<24;i++){
   const bit=document.createElement('i');bit.className='confetti';bit.style.cssText='left:'+((i*37)%100)+'%;animation-delay:'+i*.052+'s;background:'+['#ffd54a','#35ffda','#ff8665','#fff'][i%4];
   find('.office-art').append(bit);bit.onanimationend=()=>bit.remove();
  }
  cue('finish');read('¡Cuatro sellos, equipo! '+msg);
  button('Crear mi diploma',()=>{read('');diploma(dialog,current()[1]);});button('Mi carpeta',folder);
 }
 desks.forEach((b,i)=>b.onclick=()=>play(i));
 file.onclick=folder;
 const select=find<HTMLSelectElement>('select');
 select.onchange=()=>{work=select.selectedIndex;rounds=taller(work,advanced);mask=saved(key());choose();};
 find('.office-exit').onclick=()=>dialog.close();
 dialog.addEventListener('keydown',e=>e.stopPropagation());
 dialog.onclose=()=>{disposePanel();dialog.remove();if(trigger?.isConnected)trigger.focus({preventScroll:true});};
 if(story){
  const chapter=story.stage;
  dialog.dataset.chapter=String(chapter+1);
  const exit=find<HTMLButtonElement>('.office-exit');
  exit.textContent='‹ Salir';
  const leave=()=>{
   read('');
   const ask=document.createElement('dialog');ask.className='voice-settings';
   ask.innerHTML='<h2>¿Salir de la aventura?</h2><p>Si sales, volverás al inicio del desafío.</p>';
   button('Seguir jugando',()=>ask.close(),ask);
   button('Salir',()=>{ask.close();dialog.close('quit');},ask);
   ask.onclose=()=>ask.remove();dialog.append(ask);ask.showModal();
  };
  exit.onclick=leave;dialog.oncancel=e=>{e.preventDefault();leave();};
  file.disabled=true;desks.forEach(b=>b.disabled=true);
  const msg=[
   'El río separa a dos pueblos. Ayuda a Camila a preparar la carpeta para construir un puente.',
   '¡Ya cruzamos el río! Ahora falta un camino hasta la escuela. Elige con Diego quién puede diseñarlo.',
   '¡El camino llegó al pueblo! Las familias necesitan agua potable. Ayuda a Sofía a comprar los tubos.',
   '¡Ya hay agua en las casas! Para conectar ciudades lejanas falta el aeropuerto. Revisa con Tomás quién puede firmar.'
  ][chapter]!;
  function chapterIntro(practiced=true){
  const title='Capítulo '+(chapter+1)+' de 4 · '+current()[1];
  const row=panel('chapter',chapter===0?'Elige tu nivel':title,chapter===0?'Explora con dos opciones o acepta el desafío con tres.':msg,chapter);speaker.hidden=true;
  row.textContent='Sin reloj ni pérdida de vidas';
  const begin=(level:boolean)=>{
   advanced=level;story!.setLevel(level);rounds=taller(work,level);
   if(chapter===0){
    panel('chapter','Capítulo 1 de 4 · Puente',msg);
    button('Visitar a Camila ›',()=>introduce(0));read(msg,4,1);
   }else introduce(chapter);
  };
  if(chapter===0){
   button('Explora · 5 a 8 años',()=>begin(false));button('Desafío · 9+ años',()=>begin(true));
  }else button('Visitar a '+personas[chapter]+' ›',()=>begin(advanced));
  read(chapter===0?'Elige tu nivel. Camila te ayudará con tu primer sello.':title+'. '+msg,4,chapter===0?(practiced?13:0):chapter+1);
  }
  if(chapter===0)welcome();else chapterIntro();
  function welcome(){
   const row=panel('roadmap','¡Hola! Soy Hormigón','Primero visita el Registro y gana un sello. Después, recoge los objetos para construir un puente.');
   row.innerHTML='<span>1 · Registro</span><span>2 · Recoge</span><span>3 · Construye</span>';
   button('Practicar conmigo ›',practice);
   button('Ya sé jugar',()=>chapterIntro(false));
   read('¡Hola! Soy Hormigón. Primero visita el Registro. Gana un sello y después construimos juntos.',4,11);
  }
  function practice(){
   const row=panel('try','Tu primera carpeta','Toca la hoja para guardarla. Puedes practicar sin perder vidas.');
   row.innerHTML=ficha('folder')+'<span>Carpeta de Camila</span>';
   const paper=button('',()=>{
    paper.disabled=true;cue('yes');
    const svg=paper.querySelector('svg')!;
    const a=svg.getBoundingClientRect(),b=row.querySelector('svg')!.getBoundingClientRect();
    const done=()=>{
     if(!row.isConnected||!dialog.open)return;
     chapterIntro();
    };
    if(!animated()){done();return;}
    const dx=b.x+b.width/2-a.x-a.width/2,dy=b.y+b.height/2-a.y-a.height/2;
    svg.animate([{transform:'none'},{transform:'translate('+dx*.5+'px,'+(dy*.5-36)+'px) rotate(-14deg)'},{transform:'translate('+dx+'px,'+dy+'px) scale(.4)',opacity:0}],{duration:600,easing:'ease-in-out',fill:'forwards'}).onfinish=done;
   });
   paper.innerHTML=ficha('paper')+'<span>Guardar la hoja</span>';
   read('Vamos a practicar. Toca la hoja y mira cómo llega a la carpeta.',4,12);
  }
 }else choose();
 dialog.showModal();return dialog;
}

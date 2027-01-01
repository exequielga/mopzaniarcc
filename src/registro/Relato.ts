import {cuePath,spokenLine} from './Doblaje';
import {personas} from './Taller';

const names=[
 ['camila','sabina','paulina','helena','monica','elvira','dalia','catalina','salome','paloma','lucia','maria','laura','marisol','angelica','esperanza','valentina','ximena','francisca','margarita','elena','conchita','lupe','mia','penelope','helena','female'],
 ['diego','pablo','jorge','alvaro','raul','juan','carlos','rodrigo','alonso','gonzalo','andres','lorenzo','tomas','javier','miguel','enrique','sergio','martin','manuel','male']
];
const norm=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().split(/[^a-z]+/);
function cast(v:SpeechSynthesisVoice){
 const words=norm(v.name);
 return names.findIndex(group=>group.some(token=>words.includes(token)));
}
const id=(v:SpeechSynthesisVoice)=>v.lang+'|'+(v.voiceURI||v.name)+'|'+v.name;
// A browser can expose the same speaker as local, natural and online voices.
function identity(v:SpeechSynthesisVoice){
 const tokens=norm(v.name);
 return names.flat().find(n=>n!=='female'&&n!=='male'&&tokens.includes(n))??(v.voiceURI||v.name).trim().toLowerCase();
}
function voicePlan(list:SpeechSynthesisVoice[],preferences:string[]){
 const pool=list.filter(v=>/^es([-_]|$)/i.test(v.lang)).sort((a,b)=>
  Number(/^es-CL$/i.test(b.lang))-Number(/^es-CL$/i.test(a.lang))||id(a).localeCompare(id(b)));
 const used=new Set<string>();
 const plan=Array<SpeechSynthesisVoice|undefined>(5).fill(undefined);
 function assign(i:number,v?:SpeechSynthesisVoice){
  if(!v||plan[i]||used.has(identity(v)))return;
  plan[i]=v;used.add(identity(v));
 }
 for(const i of [4,0,1,2,3])assign(i,pool.find(v=>id(v)===preferences[i]&&(i===4||cast(v)<0||cast(v)===i%2)));
 const cells=(group:number)=>pool.filter(v=>!used.has(identity(v))&&cast(v)===group);
 // Keep a dedicated storyteller, even on devices offering only one voice.
 if(!plan[4]){
  const men=cells(1),women=cells(0);
  const extra=(voices:SpeechSynthesisVoice[])=>[...new Map(voices.map(v=>[identity(v),v])).values()][2];
  assign(4,extra(men)??cells(-1)[0]??extra(women)??men.at(-1)??women.at(-1));
 }
 for(let i=0;i<4;i++)assign(i,cells(i%2)[0]);
 if(!plan[4]){
  let donor=3;while(donor>=0&&!plan[donor])donor--;
  if(donor>=0){plan[4]=plan[donor];plan[donor]=undefined;}
 }
 return plan;
}
export function relato(root:HTMLDialogElement,button:HTMLButtonElement){
 const synth=window.speechSynthesis;
 const player=new Audio();
 player.preload='none';
 let device=false;
 try{device=localStorage.getItem('mopzania.fullReader')==='on'&&!!synth;}catch{/* Use the included cast. */}
 let enabled=false,phrase='',speaker=4,serial=0,owns=false;
 const host=root.querySelector<HTMLImageElement>('.office-guide img')!;
 const config=root.querySelector<HTMLButtonElement>('.office-cast')!;
 
 const roles=[...personas,'Hormigón'];
 const narratorPref=()=>{try{return sessionStorage.getItem('mopzania.read')==='on';}catch{return false;}};
 const remember=()=>{try{sessionStorage.setItem('mopzania.read',enabled?'on':'off');}catch{/* No storage. */}};
 const available=()=>(synth?.getVoices()??[]).filter(v=>/^es([-_]|$)/i.test(v.lang));
 const custom=roles.map((_,i)=>{try{return localStorage.getItem('mopzania.voice.'+i)??'';}catch{return '';}});
 let highlight:HTMLElement|undefined;
 const clearWord=()=>{if(highlight?.isConnected){const p=highlight.parentElement!;highlight.replaceWith(highlight.textContent??'');p.normalize();}highlight=undefined;};
 const stop=()=>{clearWord();serial++;player.onended=null;player.onplaying=null;player.pause();if(owns)synth.cancel();owns=false;root.classList.remove('speaking');delete root.dataset.reader;};
 const render=()=>{
  button.textContent=enabled?'■ Silenciar voz':'▶ Escuchar';
  button.setAttribute('aria-pressed',String(enabled));
 };
 function unavailable(){
  stop();enabled=false;remember();render();button.textContent='Sin voz · Reintentar';
 }
 function play(text:string,index:number,test?:SpeechSynthesisVoice){
  stop();
  const pool=available();
  const plan=voicePlan(pool,custom),assigned=plan[index];
  const narrator=!assigned&&index<4&&!test;
  const voice=test??assigned??plan[4];
  if(!voice){unavailable();return;}
  const token=serial;
  const message=narrator?roles[index]+' dice. '+text.replace(/^Soy [^.]+\. /,''):text;
  const u=new SpeechSynthesisUtterance(message.replace(/MOPzania/gi,'Mop zania').replace(/\bMOP\b/g,'Mop').replace(/ · /g,', '));
  const actor=narrator?4:index;
  u.voice=voice;u.lang=voice.lang;
  u.rate=[.93,.99,.87,.9,1.01][actor]!;
  u.pitch=[1.04,.99,.95,.91,1.12][actor]!;
  u.onboundary=event=>{
   if(test||token!==serial||event.name!=='word')return;
   clearWord();
   const p=root.querySelector<HTMLElement>('.office-speech p');
   if(!p?.textContent)return;
   const offset=u.text.indexOf(p.textContent);
   const pos=event.charIndex-offset;
   if(offset<0||pos<0||pos>=p.textContent.length)return;
   const str=p.textContent;
   const word=str.slice(pos).match(/^[a-záéíóúüñ0-9]+/i)?.[0];
   if(!word)return;
   highlight=document.createElement('span');highlight.className='reading';highlight.textContent=word;
   p.replaceChildren(str.slice(0,pos),highlight,str.slice(pos+word.length));
  };
  u.onstart=()=>{
   if(token!==serial)return;
   root.dataset.reader=narrator?'narrator':String(index);
   root.classList.add('speaking');

  };
  u.onend=()=>{if(token===serial){clearWord();owns=false;root.classList.remove('speaking');delete root.dataset.reader;}};
  u.onerror=()=>{if(token===serial)unavailable();};
  const begin=()=>{
   if(token!==serial||!root.open||!root.isConnected)return;
   owns=true;
   try{synth.speak(u);}catch{unavailable();}
  };
  if(actor===4&&(!host.complete||!host.naturalWidth)){
   host.decode().then(begin,()=>{if(token===serial)unavailable();});
  }else begin();
 }
 function recorded(index:number,line:number){
  stop();
  const token=serial;
  const begin=()=>{
   if(token!==serial||!root.open||!root.isConnected)return;
   player.src=cuePath(index,line);
   player.onplaying=()=>{
    if(token!==serial)return;
    root.dataset.reader=String(index);root.classList.add('speaking');
   };
   player.onended=()=>{if(token===serial)stop();};
   void player.play().catch(()=>{if(token===serial)unavailable();});
  };
  if(index===4&&(!host.complete||!host.naturalWidth)){
   host.decode().then(begin,()=>{if(token===serial)unavailable();});
  }else begin();
 }
 function read(text:string,index=4){
  phrase=text;speaker=index;
  if(!enabled||!text){stop();return;}
  if(device)play(text,index);
  else recorded(index,spokenLine(index,text));
 }
 button.onclick=()=>{stop();enabled=!enabled;remember();render();if(enabled&&phrase)read(phrase,speaker);};

 render();
 // Restore the guide across chapters when the user allowed playback.
 if(narratorPref()){
  enabled=true;render();
  queueMicrotask(()=>{if(enabled&&root.open&&phrase&&!owns&&player.paused&&!settings.open)read(phrase,speaker);});
 }
 // A fresh browser gesture is required on some mobile devices. Reuse the
 // preference at the first action, without speaking over the loading screen.
 if(narratorPref()){
  const restore=(e:Event)=>{
   if(!(e.target instanceof Element)||!e.target.closest('.office-options button'))return;
   if(!enabled&&narratorPref()){enabled=true;render();}
   root.removeEventListener('click',restore,true);
  };
  root.addEventListener('click',restore,true);
 }
 const settings=document.createElement('dialog');settings.className='voice-settings';
 settings.setAttribute('aria-label','Voces de la oficina');root.append(settings);
 function fill(){
  const pool=available();
  const plan=voicePlan(pool,custom);
  settings.innerHTML='<h2>Voces de la oficina</h2><p></p>';
  const thumb=host.cloneNode() as HTMLImageElement;
  const guide=document.createElement('aside');guide.className='voice-guide';guide.append(thumb);
  settings.prepend(guide);
  const mode=document.createElement('button');
  mode.textContent=device?'Volver al doblaje de MOPzania':'Lectura completa del dispositivo';
  mode.disabled=!device&&!pool.length;
  mode.onclick=()=>{
   stop();device=!device;
   try{localStorage.setItem('mopzania.fullReader',device?'on':'off');}catch{/* Current visit only. */}
   fill();
  };
  if(!device){
   settings.querySelector('p')!.textContent='Doblaje de MOPzania · Toca un nombre para escuchar su voz.';
   const samples=document.createElement('section');samples.className='voice-samples';
   roles.forEach((name,i)=>{
    const audition=document.createElement('button');audition.textContent='▶ '+name;
    audition.onclick=()=>{recorded(i,0);samples.querySelectorAll('button').forEach(b=>b.classList.toggle('chosen',b===audition));};
    samples.append(audition);
   });
   const close=document.createElement('button');close.textContent='Listo';close.onclick=()=>settings.close();
   settings.append(samples,mode,close);return;
  }
  settings.append(mode);
  settings.querySelector('p')!.textContent=pool.length?(plan.every(Boolean)?'Cada personaje tiene su propia voz.':'Hormigón lee en voz alta las partes que no tienen una voz propia.'):'Instala una voz en español en tu dispositivo y vuelve a abrir el juego.';
  roles.forEach((name,i)=>{
   const line=document.createElement('div'),select=document.createElement('select'),tryIt=document.createElement('button');
   const auto=plan[i];
   select.add(new Option('Auto · '+(auto?.name??'Lee Hormigón'),''));
   for(const voice of pool){
    if(i!==4&&cast(voice)>=0&&cast(voice)!==i%2)continue;
    const taken=plan.findIndex((v,j)=>j!==i&&v&&identity(v)===identity(voice));
    const option=new Option(voice.name+(taken>=0?' · '+roles[taken]:' · '+voice.lang),id(voice));
    option.disabled=taken>=0&&custom[taken]===id(plan[taken]!);
    select.add(option);
   }
   if(auto&&id(auto)===custom[i])select.value=custom[i]!;
   select.setAttribute('aria-label','Voz de '+name);
   select.onchange=()=>{stop();custom[i]=select.value;try{localStorage.setItem('mopzania.voice.'+i,select.value);}catch{/* Session only. */}fill();settings.querySelectorAll('select')[i]?.focus();};
   tryIt.textContent='Probar';tryIt.disabled=!pool.length;
   tryIt.onclick=()=>{
    const sample=['Soy Camila. ¿Me ayudas a ordenar los papeles?','Soy Diego. ¡Vamos a revisar los planos!','Soy Sofía. Contemos las monedas.','Soy Tomás. ¿Quién puede firmar?','¡Hola! Soy Hormigón. ¡Vamos a construir!'][i]!;
    play(sample,i,auto);
   };
   line.append(name,select,tryIt);settings.append(line);
  });
  const close=document.createElement('button');close.textContent='Listo';close.onclick=()=>settings.close();settings.append(close);
 }
 const refresh=()=>{if(settings.open&&device)fill();if(!enabled&&available().length)render();};
 synth?.addEventListener?.('voiceschanged',refresh);available();
 const pauseAudio=()=>{if(document.hidden)stop();};
 document.addEventListener('visibilitychange',pauseAudio);
 config.onclick=()=>{stop();fill();settings.showModal();};
 settings.onclose=()=>{stop();if(enabled&&root.open&&phrase)read(phrase,speaker);};
 const dispose=()=>{stop();player.removeAttribute('src');player.load();synth?.removeEventListener?.('voiceschanged',refresh);observer.disconnect();document.removeEventListener('visibilitychange',pauseAudio);};
 const observer=new MutationObserver(()=>{if(!root.isConnected)dispose();});
 observer.observe(document.body,{subtree:true,childList:true});
 root.addEventListener('close',dispose,{once:true});
 return read;
}

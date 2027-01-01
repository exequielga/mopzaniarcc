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
export function chooseVoice(list:SpeechSynthesisVoice[],role:number){
 const pool=list.filter(v=>/^es([-_]|$)/i.test(v.lang)).sort((a,b)=>
  Number(/^es-CL$/i.test(b.lang))-Number(/^es-CL$/i.test(a.lang))||id(a).localeCompare(id(b)));
 const suitable=pool.filter(v=>cast(v)===(role%2));
 if(role===4)return pool.find(v=>cast(v)===1)??pool[0];
 return suitable[Math.floor(role/2)]??suitable[0];
}
export function relato(root:HTMLDialogElement,button:HTMLButtonElement){
 const synth=window.speechSynthesis;
 let enabled=false,phrase='',speaker=4,serial=0,owns=false;
 const config=root.querySelector<HTMLButtonElement>('.office-cast')!;
 
 const roles=[...personas,'Hormigón'];
 const narratorPref=()=>{try{return sessionStorage.getItem('mopzania.read')==='on';}catch{return false;}};
 const remember=()=>{try{sessionStorage.setItem('mopzania.read',enabled?'on':'off');}catch{/* No storage. */}};
 const available=()=>synth.getVoices().filter(v=>/^es([-_]|$)/i.test(v.lang));
 const custom=roles.map((_,i)=>{try{return localStorage.getItem('mopzania.voice.'+i)??'';}catch{return '';}});
 let highlight:HTMLElement|undefined;
 const clearWord=()=>{if(highlight?.isConnected){const p=highlight.parentElement!;highlight.replaceWith(highlight.textContent??'');p.normalize();}highlight=undefined;};
 const stop=()=>{clearWord();serial++;if(owns)synth.cancel();owns=false;root.classList.remove('speaking');delete root.dataset.reader;};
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
  const assigned=pool.find(v=>id(v)===custom[index])??chooseVoice(pool,index);
  const narrator=!assigned&&index<4&&!test;
  const voice=test??assigned??chooseVoice(pool,4);
  if(!voice){unavailable();return;}
  const token=serial;
  const message=narrator?roles[index]+' dice. '+text.replace(/^Soy [^.]+\. /,''):text;
  const u=new SpeechSynthesisUtterance(message.replace(/MOPzania/gi,'Mop zania').replace(/\bMOP\b/g,'Mop').replace(/ · /g,', '));
  u.voice=voice;u.lang=voice.lang;u.rate=.94;u.pitch=1;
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
  owns=true;
  try{synth.speak(u);}catch{unavailable();}
 }
 function read(text:string,index=4){
  phrase=text;speaker=index;
  if(enabled)play(text,index);else stop();
 }
 button.onclick=()=>{stop();enabled=!enabled;remember();render();if(enabled)read(phrase,speaker);};
 if(!synth||!window.SpeechSynthesisUtterance){button.textContent='Voz no disponible';button.disabled=true;config.hidden=true;return read;}
 render();
 // A fresh browser gesture is required on some mobile devices. Reuse the
 // preference at the first action, without speaking over the loading screen.
 if(narratorPref()){
  const restore=(e:Event)=>{
   if(!(e.target instanceof Element)||!e.target.closest('.office-options button'))return;
   if(!enabled&&narratorPref()&&available().length){enabled=true;render();}
   root.removeEventListener('click',restore,true);
  };
  root.addEventListener('click',restore,true);
 }
 const settings=document.createElement('dialog');settings.className='voice-settings';
 settings.setAttribute('aria-label','Voces de la oficina');root.append(settings);
 function fill(){
  const pool=available();
  settings.innerHTML='<h2>Voces de la oficina</h2><p></p>';
  settings.querySelector('p')!.textContent=pool.length?'Prueba cada voz. Si falta una voz para un personaje, el narrador leerá su parte.':'Instala una voz en español en tu dispositivo y vuelve a abrir el juego.';
  roles.forEach((name,i)=>{
   const line=document.createElement('div'),select=document.createElement('select'),tryIt=document.createElement('button');
   const auto=chooseVoice(pool,i);
   select.add(new Option('Auto · '+(auto?.name??'Narración'),''));
   for(const voice of pool)select.add(new Option(voice.name+' · '+voice.lang,id(voice)));
   if(pool.some(v=>id(v)===custom[i]))select.value=custom[i]!;
   select.setAttribute('aria-label','Voz de '+name);
   select.onchange=()=>{stop();custom[i]=select.value;try{localStorage.setItem('mopzania.voice.'+i,select.value);}catch{/* Session only. */}};
   tryIt.textContent='Probar';tryIt.disabled=!pool.length;
   tryIt.onclick=()=>play('¡Hola! Vamos a aprender juntos.',i,pool.find(v=>id(v)===select.value));
   line.append(name,select,tryIt);settings.append(line);
  });
  const close=document.createElement('button');close.textContent='Listo';close.onclick=()=>settings.close();settings.append(close);
 }
 const refresh=()=>{if(settings.open)fill();if(!enabled&&available().length)render();};
 synth.addEventListener?.('voiceschanged',refresh);available();
 config.onclick=()=>{stop();fill();settings.showModal();};
 settings.onclose=()=>{stop();if(enabled&&root.open)read(phrase,speaker);};
 const dispose=()=>{stop();synth.removeEventListener?.('voiceschanged',refresh);observer.disconnect();};
 const observer=new MutationObserver(()=>{if(!root.isConnected)dispose();});
 observer.observe(document.body,{subtree:true,childList:true});
 root.addEventListener('close',dispose,{once:true});
 return read;
}

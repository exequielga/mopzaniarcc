export function relato(root:HTMLDialogElement,button:HTMLButtonElement){
 const synth=window.speechSynthesis;
 let enabled=false,phrase='',speaker=4,serial=0;
 const stop=()=>{serial++;if(enabled)synth?.cancel();root.classList.remove('speaking');};
 const render=()=>{
  button.textContent=enabled?'■ Silenciar voz':'▶ Escuchar';
  button.setAttribute('aria-pressed',String(enabled));
 };
 function unavailable(){
  enabled=false;render();button.textContent='Voz no disponible';
  root.classList.remove('speaking');
 }
 function read(text:string,index=4){
  stop();phrase=text;speaker=index;
  if(!enabled)return;
  const token=serial;
  try{
   const u=new SpeechSynthesisUtterance(text);
   const voices=synth.getVoices().filter(v=>/^es([-_]|$)/i.test(v.lang))
    .sort((a,b)=>Number(b.lang==='es-CL')-Number(a.lang==='es-CL'));
   const v=voices[index%voices.length];
   if(v)u.voice=v;
   u.lang=v?.lang??'es-CL';u.rate=.9;u.pitch=[1.09,.9,1.04,.83,1.18][index]??1;
   u.onstart=()=>{if(token===serial)root.classList.add('speaking');};
   u.onend=()=>{if(token===serial)root.classList.remove('speaking');};
   u.onerror=()=>{if(token===serial)unavailable();};
   synth.speak(u);
  }catch{unavailable();}
 }
 button.onclick=()=>{stop();enabled=!enabled;render();if(enabled)read(phrase,speaker);};
 if(!synth||!window.SpeechSynthesisUtterance){unavailable();button.disabled=true;}else render();
 const observer=new MutationObserver(()=>{if(!root.isConnected){observer.disconnect();stop();}});
 observer.observe(document.body,{subtree:true,childList:true});
 root.addEventListener('close',stop);
 return read;
}

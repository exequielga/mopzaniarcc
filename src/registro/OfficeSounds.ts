import {preferences} from '../settings';

// Short interface cues. Only unlock the sound device in response to a gesture.
export function officeSounds(toggle:HTMLButtonElement,dialog:HTMLDialogElement){
 let enabled=preferences.sound&&preferences.effectsEnabled&&preferences.effectsVolume>0;
 let audio:AudioContext|undefined;
 const level=preferences.effectsVolume||0.4;
 const render=()=>{
  toggle.setAttribute('aria-pressed',String(enabled));
  toggle.setAttribute('aria-label',enabled?'Silenciar la oficina':'Activar sonidos de la oficina');
  toggle.title=toggle.getAttribute('aria-label')!;
  toggle.innerHTML='<svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true"><path fill="currentColor" d="M2 9h4l6-5v16l-6-5H2z"/><path stroke="currentColor" stroke-linecap="round" stroke-width="2" fill="none" d="'+(enabled?'M15 8q5 4 0 8M18 4q8 8 0 16':'M16 9l6 6m0-6-6 6')+'"/></svg>';
 };
 const cue=(kind:'yes'|'retry'|'on'|'finish')=>{
  if(!enabled)return;
  try{
   const ctx=audio??=new AudioContext();
   if(ctx.state!=='running')void ctx.resume().catch(()=>{enabled=false;render();});
   const pulse=(start:number,from:number,to:number,duration:number,gain:number)=>{
    const at=ctx.currentTime+start;
    const osc=ctx.createOscillator(),env=ctx.createGain();
    osc.frequency.setValueAtTime(from,at);
    osc.frequency.exponentialRampToValueAtTime(to,at+duration*.6);
    env.gain.setValueAtTime(0,at);
    env.gain.linearRampToValueAtTime(gain*level,at+.012);
    env.gain.exponentialRampToValueAtTime(.0001,at+duration);
    osc.connect(env).connect(ctx.destination);osc.start(at);osc.stop(at+duration+.02);
   };
   if(kind==='retry'){pulse(0,430,270,.26,.36);pulse(.13,320,230,.21,.2);}
   else{
    pulse(0,690,880,.28,.32);
    if(kind!=='on')pulse(.09,990,1320,.41,.29);
    if(kind==='finish')pulse(.24,1580,1760,.55,.25);
   }
  }catch{enabled=false;render();}
 };
 toggle.onclick=()=>{enabled=!enabled;render();if(enabled)cue('on');};
 render();
 const dispose=()=>{if(audio&&audio.state!=='closed')void audio.close();audio=undefined;};
 dialog.addEventListener('close',dispose,{once:true});
 const observer=new MutationObserver(()=>{if(!dialog.isConnected){observer.disconnect();dispose();}});
 observer.observe(document.body,{childList:true,subtree:true});
 return cue;
}

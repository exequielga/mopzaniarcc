import{controlSelection,selectControls,controlMode}from'./InputManager';
import type{ControlSelection}from'./InputState';
export function openControlSettings():void{
 if(document.querySelector('#control-dialog'))return;
 const prior=document.activeElement,dialog=document.createElement('dialog');dialog.id='control-dialog';dialog.className='control-dialog';dialog.setAttribute('aria-labelledby','control-title');
 dialog.innerHTML=`<h2 id="control-title">¿Cómo quieres jugar?</h2><p>Puedes cambiar de control en cualquier momento.</p><fieldset><legend>Modalidad de control</legend>${[['auto','Automática','El juego reconoce la entrada principal.'],['keyboard','Teclado','Usa ← y → o las teclas A y D.'],['touch','Táctil','Mantén presionadas las flechas en pantalla.']].map(([value,label,text])=>`<label><input type="radio" name="control-mode" value="${value}" ${controlSelection()===value?'checked':''}><span><b>${label}</b><small>${text}</small></span></label>`).join('')}</fieldset><p id="control-status" role="status"></p><div class="control-actions"><button type="button" id="control-fullscreen" aria-pressed="false">Pantalla completa</button><button id="control-done" class="arcade-button compact">¡LISTO!</button></div><p id="display-status" role="status"></p>`;
 const display=dialog.querySelector<HTMLButtonElement>('#control-fullscreen')!;
 const note=dialog.querySelector<HTMLElement>('#display-status')!;
 const refresh=()=>{
  const active=!!document.fullscreenElement;
  display.setAttribute('aria-pressed',String(active));
  display.textContent=active?'Salir de pantalla completa':'Pantalla completa';
  display.disabled=!active&&!document.fullscreenEnabled;
  note.textContent=display.disabled?'Pantalla completa no disponible en este navegador.':'';
 };
 display.addEventListener('click',()=>{note.textContent='';void toggleFullscreen(note);});
 document.addEventListener('fullscreenchange',refresh);
 dialog.addEventListener('close',()=>document.removeEventListener('fullscreenchange',refresh),{once:true});
 refresh();
 const sync=():void=>{dialog.querySelector('#control-status')!.textContent=controlMode()==='TOUCH'?'Controles activos: flechas táctiles.':'Controles activos: teclado.';};
 dialog.addEventListener('change',event=>{const value=(event.target as HTMLInputElement).value;if(['auto','keyboard','touch'].includes(value))selectControls(value as ControlSelection);sync();});
 dialog.querySelector('#control-done')!.addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{dialog.remove();if(prior instanceof HTMLElement&&prior.isConnected)prior.focus({preventScroll:true});},{once:true});document.body.append(dialog);dialog.showModal();sync();
}
export async function toggleFullscreen(status?:HTMLElement|null):Promise<void>{
 if(!document.fullscreenEnabled&&!document.fullscreenElement){if(status)status.textContent='Puedes seguir jugando en esta ventana.';return;}
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{if(status)status.textContent='El navegador no permitió pantalla completa. Puedes seguir jugando aquí.';}
}


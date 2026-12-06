import{controlSelection,selectControls,controlMode}from'./InputManager';
import type{ControlSelection}from'./InputState';
export function openControlSettings():void{
 if(document.querySelector('#control-dialog'))return;
 const prior=document.activeElement,dialog=document.createElement('dialog');dialog.id='control-dialog';dialog.className='control-dialog';dialog.setAttribute('aria-labelledby','control-title');
 dialog.innerHTML=`<h2 id="control-title">¿Cómo quieres jugar?</h2><p>Elige tus controles. Puedes cambiarlos cuando quieras.</p><fieldset><legend>Modalidad de control</legend>${[['auto','Automática','El juego reconoce la entrada principal.'],['keyboard','Teclado','Flechas o A y D. El mouse solo usa botones.'],['touch','Táctil','Mantén presionadas las flechas en pantalla.']].map(([value,label,text])=>`<label><input type="radio" name="control-mode" value="${value}" ${controlSelection()===value?'checked':''}><span><b>${label}</b><small>${text}</small></span></label>`).join('')}</fieldset><p id="control-status" role="status"></p><button id="control-done" class="arcade-button compact">¡LISTO!</button>`;
 const sync=():void=>{dialog.querySelector('#control-status')!.textContent=controlMode()==='TOUCH'?'Controles activos: flechas táctiles.':'Controles activos: teclado.';};
 dialog.addEventListener('change',event=>{const value=(event.target as HTMLInputElement).value;if(['auto','keyboard','touch'].includes(value))selectControls(value as ControlSelection);sync();});
 dialog.querySelector('#control-done')!.addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{dialog.remove();if(prior instanceof HTMLElement&&prior.isConnected)prior.focus({preventScroll:true});},{once:true});document.body.append(dialog);dialog.showModal();sync();
}
export async function toggleFullscreen(status?:HTMLElement|null):Promise<void>{
 if(!document.fullscreenEnabled&&!document.fullscreenElement){if(status)status.textContent='Puedes seguir jugando en esta ventana.';return;}
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{if(status)status.textContent='El navegador no permitió pantalla completa. Puedes seguir jugando aquí.';}
}

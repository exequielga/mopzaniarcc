import './registry-building.css';
import {openOffice} from '../registro/Office';

/** Shares the canvas coordinates even when the portrait menu scrolls separately. */
export function mountRegistry(ui:HTMLElement,visit:()=>void):()=>void{
 const host=ui.parentElement!;
 const door=document.createElement('button');
 door.type='button';door.id='registry-building';
 door.setAttribute('aria-label','Visitar el Registro de Contratistas y Consultores del MOP');
 door.setAttribute('aria-haspopup','dialog');
 door.title='Visitar el Registro del MOP';
 host.append(door);
 const credit=ui.querySelector<HTMLElement>('.arcade-menu-credit');
 const link=document.createElement('button');
 link.type='button';link.className='registry-link';link.setAttribute('aria-haspopup','dialog');
 link.textContent='Conoce el Registro de Contratistas y Consultores · MOP ›';
 credit?.replaceChildren(link);
 let office:HTMLDialogElement|undefined;
 function enter(trigger:HTMLButtonElement){
  if(office?.open)return;
  visit();
  office=openOffice(host,trigger);
 }
 link.onclick=()=>enter(link);
 door.onclick=()=>enter(door);
 return ()=>{office?.remove();link.remove();door.remove();};
}

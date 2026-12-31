import './registry-building.css';

const buildingUrl=import.meta.env.BASE_URL+'assets/registro/edificio.webp';
const exhibits=[
 ['profesionales','Profesionales','El equipo necesita personas que sepan diseñar y construir obras.'],
 ['experiencia','Experiencia','Las obras anteriores muestran lo que el equipo ya sabe hacer.'],
 ['recursos','Recursos','La empresa necesita recursos para comprar materiales y pagar el trabajo.'],
 ['documentos','Documentos','Los documentos ayudan a comprobar la información de la empresa.']
] as const;

/** Shares the canvas coordinates even when the portrait menu scrolls separately. */
export function mountRegistry(ui:HTMLElement,visit:()=>void):()=>void{
 const host=ui.parentElement!;
 const door=document.createElement('button');
 door.type='button';door.id='registry-building';
 door.setAttribute('aria-label','Visitar el Registro de Contratistas y Consultores del MOP');
 door.setAttribute('aria-haspopup','dialog');
 door.innerHTML='<img alt="" draggable="false"><i aria-hidden="true"></i><i aria-hidden="true"></i><span>Visitar ›</span>';
 const art=door.querySelector('img')!;
 art.onerror=()=>door.classList.add('registry-fallback');
 art.src=buildingUrl;
 host.append(door);
 const tools=ui.querySelector<HTMLElement>('.home-tools')!;
 const canvas=host.querySelector('canvas');
 const place=()=>{
  if(!canvas||!door.isConnected)return;
  const bounds=canvas.getBoundingClientRect();
  const top=bounds.top+bounds.height*(host.classList.contains('short-landscape')?.178:.144);
  door.classList.toggle('left-bank',!host.classList.contains('portrait-menu')&&tools.getBoundingClientRect().bottom+2>top);
 };
 const observer=new ResizeObserver(place);
 observer.observe(tools);observer.observe(host);
 if(canvas)observer.observe(canvas);
 place();
 let panel:HTMLDialogElement|undefined;
 door.addEventListener('click',()=>{
  if(panel?.open)return;
  visit();
  const dialog=document.createElement('dialog');
  panel=dialog;
  dialog.className='registry-visit';
  dialog.setAttribute('aria-labelledby','registry-name');
  dialog.innerHTML=`
   <header><strong>MINISTERIO DE OBRAS PÚBLICAS</strong>
   <button type="button" aria-label="Cerrar visita" autofocus>×</button></header>
   <section><div class="registry-picture"><img src="${buildingUrl}" alt=""></div>
   <div><h2 id="registry-name">Registro de Contratistas y Consultores</h2>
   <p>¡Hola! Soy Hormigón. Aquí revisamos si las empresas cumplen los requisitos para participar en obras públicas.</p>
   <p>Los consultores diseñan las obras y los contratistas las construyen.</p></div></section>
   <h3>¿Qué necesita tu equipo en el juego?</h3>
   <div class="registry-items">${exhibits.map(([id,label],index)=>`<button type="button" aria-pressed="${index===0}"><img alt="" src="${import.meta.env.BASE_URL}assets/bridge42b1/items/${id}.webp">${label}</button>`).join('')}</div>
   <p class="registry-tip" role="status">${exhibits[0][2]}</p>
   <button type="button" class="registry-back">Volver al menú</button>`;
  const choices=dialog.querySelectorAll<HTMLButtonElement>('.registry-items button');
  choices.forEach((button,index)=>button.addEventListener('click',()=>{
   choices.forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
   dialog.querySelector('.registry-tip')!.textContent=exhibits[index]![2];
  }));
  for(const close of dialog.querySelectorAll('header button,.registry-back')){
   close.addEventListener('click',()=>dialog.close());
  }
  dialog.addEventListener('keydown',event=>event.stopPropagation());
  dialog.onclose=()=>{
   dialog.remove();
   if(panel===dialog){panel=undefined;if(door.isConnected)door.focus({preventScroll:true});}
  };
  host.append(dialog);dialog.showModal();
 });
 return ()=>{observer.disconnect();panel?.remove();panel=undefined;door.remove();};
}

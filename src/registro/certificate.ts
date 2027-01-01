// All personalization stays in the current dialog and the downloaded PNG.
export function diploma(host:HTMLElement,work:string,score?:number){
 const final=score!==undefined;
 const dialog=document.createElement('dialog');
 dialog.className='medal-diploma';dialog.setAttribute('aria-label','Mi diploma de MOPzania');
 dialog.innerHTML='<canvas width="1536" height="1024" role="img" aria-label="Vista previa del diploma"></canvas><p role="status">Preparando tu diploma…</p><section><label>Nombre de tu equipo<input maxlength="24" autocomplete="off" placeholder="Equipo Hormigón"></label><button disabled>Guardar PNG</button><button>Volver</button></section>';
 host.append(dialog);dialog.showModal();
 const name=dialog.querySelector('input')!,canvas=dialog.querySelector('canvas')!,c=canvas.getContext('2d')!;
 const status=dialog.querySelector('p')!,save=dialog.querySelector('button')!;
 const art=new Image(),hero=new Image();
 function paint(){
  const team=name.value.trim()||'Equipo Hormigón';
  c.drawImage(art,0,0,1536,1024);
  // Frame zero of the menu atlas. Keep the original scale and transparent edges.
  c.save();
  c.shadowColor='#05224877';c.shadowOffsetY=8;c.shadowBlur=12;
  c.drawImage(hero,0,0,512,512,-52,470,520,520);
  c.restore();
  c.textAlign='center';c.lineJoin='round';
  function line(text:string,y:number,size:number,color:string,width=1150,big=false){
   do{c.font=big?size+'px Lilita, sans-serif':'900 '+size+'px Nunito, sans-serif';size--;}
   while(c.measureText(text).width>width&&size>22);
   if(big){
    c.lineWidth=10;c.strokeStyle='#fff7cc';c.strokeText(text,768,y,width);
    c.fillStyle='#dda348';c.fillText(text,768,y+4,width);
   }
   c.fillStyle=color;c.fillText(text,768,y,width);
  }
  line('MOPZANIA    •    HORMIGÓN EN ACCIÓN',264,30,'#ad470e');
  line(final?'¡Maestros de las obras!':'¡Estrellas del Registro!',357,89,'#053772',1160,true);
  line('Este diploma es para',412,34,'#3f5779');
  line(team,500,80,'#006397',1110,true);
  line(final?'¡Completaron las cuatro obras de MOPzania!':'¡Ganaron los cuatro sellos del Registro!',556,38,'#123965',948);
  c.fillStyle='#08376f';c.beginPath();c.roundRect(360,585,816,78,39);c.fill();
  c.lineWidth=5;c.strokeStyle='#eca420';c.stroke();
  line(final?'4 obras   •   '+score.toLocaleString('es-CL')+' puntos':'Misión   •   '+work,638,43,'#ffde67',755);
  line('Registro de Contratistas y Consultores · MOP   •   '+new Date().toLocaleDateString('es-CL'),709,25,'#1d4264',836);
  canvas.setAttribute('aria-label',team+'. '+(final?'Cuatro obras completadas.':'Cuatro sellos. '+work));
 }
 const load=async()=>{
  save.disabled=true;status.hidden=false;status.textContent='Preparando tu diploma…';
  try{
   art.src=import.meta.env.BASE_URL+'assets/registro/diploma.webp?rev=3';
   hero.src=import.meta.env.BASE_URL+'assets/menu42a1/hormigon-idle.webp';
   await Promise.all([hero.decode(),art.decode(),document.fonts.load('64px Lilita'),document.fonts.load('900 34px Nunito')]);
   if(!dialog.open)return;
   paint();name.oninput=paint;status.hidden=true;save.disabled=false;
   save.onclick=()=>{
    const link=document.createElement('a');
    link.download='MOPzania-'+(final?'Gran-aventura':work.replaceAll(' ','-'))+'.png';
    link.href=canvas.toDataURL('image/png');link.click();
   };
  }catch{
   status.textContent='No se pudo cargar el diploma. Revisa la conexión.';
   save.textContent='Reintentar';save.disabled=false;save.onclick=()=>{save.textContent='Guardar PNG';void load();};
  }
 };
 dialog.querySelector('button:last-child')!.addEventListener('click',()=>dialog.close());
 dialog.onclose=()=>dialog.remove();
 dialog.addEventListener('keydown',e=>e.stopPropagation());
 void load();return dialog;
}

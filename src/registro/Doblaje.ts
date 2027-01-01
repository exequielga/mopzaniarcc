// Every cue is local to one speaker. Keys follow the dialogue, never the
// randomized position of a choice or the browser's list of installed voices.
const castKeys=['camila','diego','sofia','tomas','hormigon'];
export function cuePath(person:number,line:number){
 return import.meta.env.BASE_URL+'assets/registro/voces/'+castKeys[person]+'-'+line+'.mp3';
}
export function spokenLine(person:number,text:string):number{
 if(person===0){
  if(text.startsWith('Soy ')){
   if(text.includes('cómo se llama'))return 1;
   if(text.includes('lista de las personas'))return 2;
   if(text.includes('pide entrar'))return 3;
   if(text.includes('obras terminadas'))return 4;
   return 5;
  }
  if(text.includes('ficha identifica'))return 6;
  if(text.includes('lista muestra'))return 7;
  if(text.includes('empresa pide'))return 8;
  if(text.includes('certificados ayudan'))return 9;
  return 10;
 }
 if(person===1){
  if(text.startsWith('Soy ')){
   if(text.includes('Quién puede diseñar'))return 1;
   if(text.includes('A quién llamamos'))return 2;
   if(text.includes('Medir '))return 3;
   if(text.includes('ver el diseño'))return 4;
   return 5;
  }
  if(text.includes('ingeniera'))return 6;
  if(text.includes('experiencia del equipo'))return 7;
  if(text.includes('cinta'))return 8;
  return 9;
 }
 if(person===2){
  if(text.startsWith('Soy ')){
   const item=['vigas','asfalto','tubos','pavimento','cascos','brochas','martillos'].findIndex(s=>text.includes('Compra '+s));
   return item<0?8:item+1;
  }
  if(text.includes('presupuesto'))return 10;
  return text.includes('Te queda una moneda')?11:9;
 }
 if(person===3){
  if(text.startsWith('Soy ')){
   const name=['Ana','Leo','Paz','Nico'].findIndex(n=>text.includes('dio permiso a '+n));
   if(name>=0)return name+1;
   if(text.includes('pero firmó'))return 5;
   if(text.includes('Dónde'))return 6;
   return 7;
  }
  if(text.includes('Solo puede'))return 8;
  if(text.includes('compara'))return 9;
  if(text.includes('autorización dice'))return 10;
  return 11;
 }
 if(text.startsWith('¡Hola!'))return 0;
 const stage=text.match(/^Capítulo ([1-4])/);
 if(stage)return Number(stage[1]);
 if(text.startsWith('¡Otra vez!'))return text.length%2?5:6;
 if(text.startsWith('¡Cuatro sellos, equipo!'))return 9;
 if(text.includes('Tienes los cuatro'))return 7;
 if(text.includes('Toca un puesto'))return 8;
 return 10;
}

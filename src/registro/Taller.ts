export const obras=[
 ['bridge','Puente','el puente','cruzar el río','los pilares','Vigas','Medir la distancia entre las orillas','Un puente une las dos orillas.'],
 ['road','Carretera','la carretera','conectar dos pueblos','la carretera','Asfalto','Medir el ancho del camino','El camino acerca pueblos y escuelas.'],
 ['water','Agua potable','la red de agua','llevar agua a las casas','las tuberías','Tubos','Medir el largo de los tubos','El agua llega a las casas por tuberías.'],
 ['airport','Aeropuerto','el aeropuerto','unir ciudades','la pista','Pavimento','Medir el largo de la pista','La pista permite que los aviones aterricen.']
] as const;
export const areas=['Documental','Técnica','Contable','Legal'];
export const personas=['Camila','Diego','Sofía','Tomás'];
export type Card={label:string,icon:string,ok:boolean,cost?:number};
export type Step={text:string,hint:string,why:string,cards:Card[],wallet?:number};
export function shuffle<T>(list:T[]){
 const a=[...list];
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [a[i],a[j]]=[a[j]!,a[i]!];
 }
 return a;
}
const pick=<T>(a:T[])=>shuffle(a)[0]!;
export function taller(w:number,advanced:boolean){
 const [id,,work,,part,material,measurement]=obras[w]!;
 const card=(label:string,icon:string,ok=false):Card=>({label,icon,ok});
 const options=(yes:Card,...others:Card[])=>shuffle([yes,...shuffle(others).slice(0,advanced?2:1)]);
 const folder=(text:string,doc:string,icon:string,hint:string,why:string):Step=>({
  text,hint,why,cards:advanced?options(card(doc,icon,true),card('Receta de cocina','list'),card('Invitación al cine','paper'),card('Mapa del parque','plan')):
    options(card(doc,icon,true),card('Una postal','photo'),card('Un balón','ball'),card('Un helado','ice'))
 });
 const first=pick([
  folder('Guarda el papel que dice cómo se llama la empresa.','Ficha de la empresa','id','Busca una ficha con un nombre.','La ficha identifica a la empresa.'),
  folder('Guarda la lista de las personas del equipo.','Lista del equipo','list','Busca una hoja con varios nombres.','La lista muestra quiénes trabajan en la empresa.'),
  folder('Guarda el papel que pide entrar al Registro.','Solicitud','paper','Una solicitud sirve para pedir algo.','Con la solicitud, la empresa pide inscribirse.')
 ]);
 const second=pick([
  folder('¿Qué guardamos para mostrar otras obras terminadas?','Certificado de obra','seal','Busca el papel con un sello.','Los certificados ayudan a demostrar experiencia.'),
  folder('¿Qué papel muestra qué estudió la ingeniera?','Título profesional','seal','Busca el diploma con un sello.','El título muestra qué estudió la profesional.')
 ]);
 const design:Step={
  text:pick(['¿Quién puede diseñar '+part+'?','¿A quién llamamos para preparar los planos de '+work+'?']),
  hint:'Busca a quien estudió cómo diseñar obras.',why:'Una ingeniera puede diseñar '+part+'. El Registro revisa su formación.',
  cards:options(card('Ingeniera civil','engineer',true),card('Chef','chef'),card('Músico','music'),card('Dentista','tooth'))
 };
 const tool:Step=pick([
  {text:measurement+'. ¿Qué usamos?',hint:'Busca una cinta con números.',why:'La cinta nos dice cuánto mide algo.',cards:options(card('Cinta de medir','tape',true),card('Brocha','brush'),card('Martillo','hammer'))},
  {text:'¿Qué usamos para ver el diseño de '+work+'?',hint:'Busca el dibujo que muestra dónde va cada parte.',why:'El plano guía a quienes construyen la obra.',cards:options(card('Plano','plan',true),card('Casco','helmet'),card('Brocha','brush'))}
 ]);
 const proof:Step={text:'¿Cómo comprobamos que el equipo ya hizo obras parecidas?',hint:'Busca una prueba de sus trabajos anteriores.',why:'El Registro revisa la experiencia del equipo.',cards:options(card('Certificados de obras','seal',true),card('Color del casco','helmet'),card('Lista de compras','list'))};
 const balance=advanced?pick([8,9,10,12]):pick([4,5,6]);
 const price=advanced?pick([3,4,5]):2;
 function buy(item:string,icon:string,money:number,cost:number):Step{
  const offer=(value:number):Card=>({...card(item+' · '+value+(value===1?' moneda':' monedas'),icon,value===cost),cost:value});
  return {text:'Compra '+item.toLowerCase()+' al menor precio.',wallet:money,
   hint:'Compara los precios. Elige el número más pequeño.',why:'Gastaste '+cost+(cost===1?' moneda.':' monedas.')+(money-cost===1?' ¡Te queda una moneda!':' Te quedan '+(money-cost)+'.'),
   cards:shuffle([offer(cost),offer(cost+1),...(advanced?[offer(cost+pick([2,3]))]:[])])};
 }
 const left=balance-price;
 const tools=pick([['Cascos','helmet'],['Brochas','brush'],['Martillos','hammer']])!;
 const amount=left-1;
 const count:Step={text:'Tenías '+balance+' monedas y gastaste '+price+'. ¿Cuántas quedan?',hint:'Quita '+price+' de '+balance+' y cuenta las que quedan.',why:'Con un presupuesto sabes cuánto puedes gastar.',cards:options(card(left+' monedas','coins',true),card(balance+' monedas','coins'),card((left+1)+' monedas','coins'))};
 const [who,other,third]=shuffle(['Ana','Leo','Paz','Nico']);
 const legal:Step={text:'La empresa dio permiso a '+who+' para firmar. ¿Quién firma?',hint:'Busca el nombre que aparece en el permiso.',why:'Solo puede firmar quien tiene autorización para hacerlo.',cards:options(card(who!,'id',true),card(other!,'id'),card(third!,'id'))};
 const check:Step=pick([
  {text:'El permiso es de '+who+', pero firmó '+other+'. ¿Qué hacemos?',hint:'La firma debe ser de quien tiene permiso.',why:'Tomás compara la firma con el nombre de la persona autorizada.',cards:options(card('Pedir la firma de '+who,'pen',true),card('Dejar la firma de '+other,'paper'),card('Borrar el permiso','brush'))},
  {text:'¿Dónde puede comprobar Tomás que '+who+' tiene permiso para firmar?',hint:'Busca el papel donde la empresa da permiso.',why:'La autorización dice quién puede firmar por la empresa.',cards:options(card('En la autorización','seal',true),card('En el presupuesto','coins'),card('En el plano','plan'))}
 ]);
 const sign:Step={text:'Completa el permiso para '+work+' con la firma de '+who+'.',hint:'Toca el lápiz para poner la firma.',why:'¡Permiso firmado! El Registro revisa quién puede representar a la empresa.',cards:[card('Firmar como '+who,'pen',true)]};
 return [[first,second],[design,...(advanced?[proof]:[]),tool],
 [buy(material,id,balance,price),...(advanced?[count]:[]),buy(tools[0]!,tools[1]!,left,amount)],
 [legal,...(advanced?[check]:[]),sign]];
}

// The nickname only exists in the current input and the downloaded image.
export function certificate(team:string,work:string,art:HTMLImageElement){
 const page=document.createElement('canvas');page.width=1600;page.height=1100;
 const c=page.getContext('2d')!;
 const box=(color:string,x:number,y:number,w:number,h:number)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
 const ink='#0a3563',gold='#ffcc53';
 function line(text:string,y:number,size:number,color=ink){
  c.font='900 '+size+'px Nunito, sans-serif';c.fillStyle=color;c.textAlign='center';c.fillText(text,800,y,1450);
 }
 box(ink,0,0,1600,1100);box(gold,24,24,1552,1052);box('#fff9e5',32,32,1536,1036);
 if(art.naturalWidth)c.drawImage(art,0,0,art.naturalWidth,art.naturalHeight*.62,48,48,1504,395);
 box(ink,48,438,1504,76);line('HORMIGÓN   •   REGISTRO EN ACCIÓN',490,38,gold);
 line('¡Equipo constructor de MOPzania!',600,62);
 line(team,715,83,'#116ca2');
 line('Reunió los cuatro sellos del Registro para esta obra',790,36);
 line(work,864,53);
 line('✓  Documental       ✓  Técnica       ✓  Contable       ✓  Legal',942,36,'#087456');
 line('¡Gracias por ayudar a construir Chile!   ·   MOPzania   ·   '+new Date().toLocaleDateString('es-CL'),1020,28);
 const link=document.createElement('a');link.download='MOPzania-'+work.replaceAll(' ','-')+'.png';
 link.href=page.toDataURL('image/png');link.click();
}

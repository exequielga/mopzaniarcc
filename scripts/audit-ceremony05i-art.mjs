import {chromium} from '@playwright/test';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const base=process.argv.find(a=>a.startsWith('--base='))?.slice(7)??'http://127.0.0.1:5175/';
const out='docs/evidencias/05i/art';await mkdir(out,{recursive:true});
const read=async path=>JSON.parse(await readFile(path,'utf8'));
const native=await read('public/data/animations.json'),menu=await read('src/menu/manifest.generated.json'),water=await read('public/assets/water45/ceremony.json');
const records=[];
for(const clip of ['watch-construction','record-celebration','clap'])for(const key of native.clips[clip].frames){const f=native.frames.find(f=>f.key===key);records.push({id:key,path:native.pages[f.atlas].path,rect:[f.x,f.y,f.trim.width,f.trim.height],trim:f.trim,bounds:[f.trim.x,f.trim.y,f.trim.x+f.trim.width,f.trim.y+f.trim.height],sha256:f.hash,source:'public/assets/characters/hormigon/source/'+f.sourceSheet+'.png',usage:clip});}
for(const key of menu.clips.wave.frames){const f=menu.frames.find(f=>f.key===key),page=menu.pages.find(p=>p.key===f.page),atlas=await read('public/'+page.data),r=atlas.frames[key].frame;records.push({id:key,path:page.image,rect:[r.x,r.y,r.w,r.h],bounds:f.visibleBounds,sha256:f.sha256,source:f.source,usage:'opening'});}
for(const p of water.actors.find(a=>a.id==='community').poses){const page=water.pages.find(a=>a.key===p.page),atlas=await read('public/'+page.data),r=atlas.frames[p.frame].frame;records.push({id:p.id,path:page.image,rect:[r.x,r.y,r.w,r.h],bounds:p.bounds,sha256:p.sha256,usage:'community'});}
const files=[...new Set(records.map(r=>r.path))];const inventory=await Promise.all(files.map(async path=>({path,bytes:(await readFile('public/'+path)).length,sha256:createHash('sha256').update(await readFile('public/'+path)).digest('hex')})));
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const page=await browser.newPage();await page.goto(base);
 const png=await page.evaluate(async({records,base})=>{
  const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=Math.ceil(records.length/6)*240;const c=canvas.getContext('2d');c.fillStyle='#25364a';c.fillRect(0,0,canvas.width,canvas.height);const images=new Map();
  for(const [i,r]of records.entries()){
   if(!images.has(r.path)){const im=new Image();im.src=base+r.path;await im.decode();images.set(r.path,im);}
   const [x,y,w,h]=r.rect,dx=i%6*200,dy=Math.floor(i/6)*240;c.imageSmoothingEnabled=false;
   const b=r.trim?[0,0,w,h]:r.bounds,scale=Math.min(180/(b[2]-b[0]),200/(b[3]-b[1]));
   c.drawImage(images.get(r.path),x+b[0],y+b[1],b[2]-b[0],b[3]-b[1],dx+10,dy+8,(b[2]-b[0])*scale,(b[3]-b[1])*scale);
   c.fillStyle='white';c.font='11px sans-serif';c.fillText(r.id,dx+4,dy+228);
  }return canvas.toDataURL('image/png');
 },{records,base});
 await writeFile(out+'/contact.png',Buffer.from(png.split(',')[1],'base64'));
 await writeFile(out+'/review.json',JSON.stringify({method:'60 complete canonical drawings, no prop extraction, no new image bytes/textures, all source/atlas references retained',records,inventory},null,2));
 console.log(JSON.stringify({drawings:records.length,pages:inventory.length,newRasterFiles:0}));
}finally{await browser.close();}

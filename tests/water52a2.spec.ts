import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
test('A2: served corrected child drawings have no detached hand pixels at the left glass wall',async({page})=>{
 const correction=JSON.parse(readFileSync('docs/water52a2/CORRECTIONS.json','utf8'));
 await page.goto('./');
 const samples=correction.roiChecks.map((c:any)=>({url:'assets/water45/'+c.source.split('/').at(-1).replace('.png','.webp'),rect:c.roi,sheet:c.source.endsWith('child-00.png')}));
 const counts=await page.evaluate(async samples=>{const counts=[];for(const s of samples){const image=new Image();image.src=s.url;await image.decode();const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;const ctx=canvas.getContext('2d')!;ctx.drawImage(image,0,0);const offset=s.sheet?[1024,512]:[0,0],r=s.rect,pixels=ctx.getImageData(r[0]+offset[0],r[1]+offset[1],r[2]-r[0],r[3]-r[1]).data;let skin=0;for(let i=0;i<pixels.length;i+=4){const red=pixels[i]!,g=pixels[i+1]!,b=pixels[i+2]!;if(pixels[i+3]!>180&&red>170&&g>75&&red>g*1.15&&g>b*1.1)skin++;}counts.push(skin);}return counts;},samples);
 expect(counts).toEqual([0,0,0,0]);
});

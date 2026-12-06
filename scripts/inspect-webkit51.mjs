import {webkit} from '@playwright/test';
import {writeFile,mkdir} from 'node:fs/promises';
const dir='docs/evidencias/controls51/webkit';await mkdir(dir,{recursive:true});
const browser=await webkit.launch({headless:true}),context=await browser.newContext({viewport:{width:844,height:390},hasTouch:!process.argv.includes('--desktop')}),page=await context.newPage(),requests=new Map(),events=[];
await context.addInitScript(()=>{
 window.__decodeAudit=[];const C=window.AudioContext??window.webkitAudioContext;if(!C)return;
 const original=C.prototype.decodeAudioData;C.prototype.decodeAudioData=function(buffer,success,failure){const record={bytes:buffer.byteLength,state:this.state,done:false,error:null};window.__decodeAudit.push(record);return original.call(this,buffer,value=>{record.done=true;success?.(value);},error=>{record.error=String(error);failure?.(error);});};
});
page.on('request',r=>requests.set(r.url(),'pending'));page.on('requestfinished',r=>requests.set(r.url(),'finished'));page.on('requestfailed',r=>requests.set(r.url(),r.failure()?.errorText));page.on('pageerror',e=>events.push(e.message));page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')events.push(m.text());});
try{
 await page.goto('http://127.0.0.1:5173/?qa=1');await page.waitForTimeout(5000);const before=await page.evaluate(()=>({screen:document.querySelector('#ui').dataset.screen,decode:window.__decodeAudit}));
 await page.mouse.click(400,190);await page.waitForTimeout(7000);const after=await page.evaluate(()=>({screen:document.querySelector('#ui').dataset.screen,decode:window.__decodeAudit,capabilities:{audioContext:!!window.AudioContext,webkitAudioContext:!!window.webkitAudioContext,wav:new Audio().canPlayType('audio/wav'),mp3:new Audio().canPlayType('audio/mpeg'),ogg:new Audio().canPlayType('audio/ogg')}}));await page.screenshot({path:dir+'/loading-diagnostic.png'});
 const report={version:browser.version(),before,after,requests:[...requests],events};await writeFile(dir+'/diagnostic.json',JSON.stringify(report,null,2));console.log(JSON.stringify({before,after,unfinished:[...requests].filter(([k,v])=>v!=='finished'),events}));
}finally{await browser.close();}

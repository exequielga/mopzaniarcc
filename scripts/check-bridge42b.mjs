import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
const dir='docs/reconstruction/bridge-4-2b/evidence';await mkdir(dir,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
try{
 await page.goto('http://127.0.0.1:5173/?qa=1&audit=1&seed=42');await page.locator('#play').waitFor({timeout:30000});await page.screenshot({path:`${dir}/menu.png`});
 await page.locator('#play').click();await page.waitForFunction(()=>window.__MOPZANIA_QA__?.().missionState==='PLAYING');
 await page.waitForTimeout(600);await page.screenshot({path:`${dir}/first-play.png`});
 const s=await page.evaluate(()=>window.__MOPZANIA_QA__());console.log(JSON.stringify({player:s.player,world:s.world,missionState:s.missionState,errors}));
 await page.getByRole('button',{name:'Pausar partida',exact:true}).click();await page.waitForTimeout(200);await page.screenshot({path:`${dir}/pause.png`});
 await writeFile(`${dir}/first-probe.json`,JSON.stringify({state:await page.evaluate(()=>window.__MOPZANIA_QA__()),errors},null,2));
 if(process.argv.includes('--audio-resume')){
  await page.locator('#sound').click();await page.locator('#resume').click();await page.waitForTimeout(700);
  const audio=await page.evaluate(()=>window.__MOPZANIA_QA__().audio);await writeFile(`${dir}/audio-enabled-during-pause.json`,JSON.stringify(audio,null,2));console.log(JSON.stringify({audioEnabledDuringPause:audio}));
  if(!audio.sounds.some(s=>s.key==='bridge42-music'&&s.playing))throw Error('Music did not start after enabling sound during pause');
 }
 if(errors.length)throw Error(errors.join('\n'));
}finally{await browser.close();}

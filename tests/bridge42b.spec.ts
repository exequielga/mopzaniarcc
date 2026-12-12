import {PlayerControls} from '../scripts/player-controls.mjs';
import {HERO_GEOMETRY} from '../src/bridge42b/HeroGeometry';
import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
test('Bridge UI stays in top tenth, resize keeps controls and pause freezes whole scene',async({page})=>{
 test.setTimeout(45000);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
 await page.goto('./?qa=1&audit=1&seed=42');await page.locator('#play').click();await page.waitForFunction(()=>(window as any).__MOPZANIA_QA__?.().missionState==='PLAYING');
 for(const size of [{width:1920,height:1080},{width:1280,height:720},{width:844,height:390}]){
  await page.setViewportSize(size);
  const layout=await page.evaluate(()=>{const r=(s:string)=>{const b=document.querySelector(s)!.getBoundingClientRect();return{x:b.x,right:b.right,y:b.y,bottom:b.bottom,height:b.height};};return{root:r('#ui'),hud:r('.bridge-hud'),timer:r('.hud-clock'),requirements:r('.requirement-hud'),pause:r('#pause-preview')};});
  expect(layout.hud.height/layout.root.height).toBeLessThan(size.width<1200?.25:.1);if(size.width>=1200)expect(layout.timer.right).toBeLessThan(layout.requirements.x);expect(layout.pause.right).toBeLessThanOrEqual(layout.root.right);expect(layout.hud.y).toBeGreaterThanOrEqual(layout.root.y);
  await expect(page.locator('.direction-controls')).toBeHidden();
 }
 await page.setViewportSize({width:1280,height:720});await page.keyboard.press('p');await page.screenshot({path:'docs/reconstruction/bridge-4-2b/evidence/production-pause-final.png'});const before=await page.evaluate(()=>(window as any).__MOPZANIA_QA__());await page.waitForTimeout(5100);const after=await page.evaluate(()=>(window as any).__MOPZANIA_QA__());
 for(const key of ['player','worldState','items','elapsed','remaining','contacts'])expect(after[key]).toEqual(before[key]);
 await page.locator('#bridge-fullscreen').click();await expect.poll(()=>page.evaluate(()=>!!document.fullscreenElement)).toBe(true);await page.evaluate(()=>document.exitFullscreen());
 await page.locator('#pause-music').click();await page.keyboard.press('p');await page.waitForTimeout(300);const resumed=await page.evaluate(()=>(window as any).__MOPZANIA_QA__());expect(resumed.elapsed).toBeGreaterThan(before.elapsed);expect(resumed.audio.sounds.some((s:any)=>s.key==='pro-bridge'&&s.playing&&s.seek>.1)).toBe(true);expect(errors).toEqual([]);
});
test('reduced motion keeps ambient actors still while the playable round continues',async({page})=>{
 await page.goto('./?qa=1&audit=1&seed=42');await page.locator('#motion').click();await page.locator('#play').click();await page.waitForFunction(()=>(window as any).__MOPZANIA_QA__?.().missionState==='PLAYING');
 const read=()=>page.evaluate(()=>(window as any).__MOPZANIA_QA__());
 const actors=(s:any)=>s.worldState.objects.filter((o:any)=>['Sprite','Image'].includes(o.type)&&/^(workers-|crew-c-|environment-|excavator-|truck-)/.test(String(o.frame)));
 const a=await read();expect(actors(a).length).toBeGreaterThan(5);await page.waitForTimeout(800);const b=await read();expect(actors(b)).toEqual(actors(a));expect(b.elapsed).toBeGreaterThan(a.elapsed);expect(b.player.scaleX).toBe(HERO_GEOMETRY.scale);
});
test('all new art/audio files load locally; real catch retains movement and physical opening',async({page,request})=>{
 test.setTimeout(45000);const m=JSON.parse(readFileSync('public/assets/bridge42b/manifest.json','utf8'));
 for(const p of m.pages)for(const path of [p.image,p.data])expect((await request.get('./'+path)).status(),path).toBe(200);
 for(const path of ['background.webp','count3.webp','count2.webp','count1.webp','vamos.webp','pause.webp','gold.webp','blue.webp','board.webp','audio/nano-hoedown.mp3','audio/correct1.ogg'])expect((await request.get('./assets/bridge42b/'+path)).status(),path).toBe(200);
 await page.goto('./?qa=1&audit=1&seed=42');await page.locator('#play').click();await page.waitForFunction(()=>(window as any).__MOPZANIA_QA__?.().missionState==='PLAYING');
 const controls=new PlayerControls(page);const start=Date.now();
 while(Date.now()-start<16000){const s=await page.evaluate(()=>(window as any).__MOPZANIA_QA__());if(s.contacts.length)break;const target=s.items.filter((i:any)=>i.y+36<s.basket.y).sort((a:any,b:any)=>a.arrivalAt-b.arrivalAt)[0];await controls.collect(s);await page.waitForTimeout(35);}
 await controls.release();const before=await page.evaluate(()=>(window as any).__MOPZANIA_QA__());expect(before.contacts.length).toBeGreaterThan(0);
 await page.mouse.move(1,1);await page.keyboard.down('ArrowRight');await page.waitForTimeout(110);await page.keyboard.up('ArrowRight');const after=await page.evaluate(()=>(window as any).__MOPZANIA_QA__());
 expect(after.x).toBeGreaterThan(before.x+5);expect(after.player.scaleX).toBe(HERO_GEOMETRY.scale);expect(after.player.scaleY).toBe(HERO_GEOMETRY.scale);expect(after.player.rotation).toBe(0);
 const c=before.contacts[0];expect(Math.abs(c.y+36-c.basket.y)).toBeLessThan(25);expect(c.frame).toMatch(/^hero-catch-/);expect(new Set(after.collections.map((c:any)=>c.id)).size).toBe(after.collections.length);
});

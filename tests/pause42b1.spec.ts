import {test,expect} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
const dir='docs/reconstruction/bridge-4-2b-1/evidence/block-b';
const read=(page:any)=>page.evaluate(()=>(window as any).__MOPZANIA_QA__());
test('blue pause freezes the entire world in countdown and play, with independent audio and exact resume',async({page})=>{
 test.setTimeout(60000);await mkdir(dir,{recursive:true});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('./?qa=1&audit=1&seed=42');await page.locator('#sound').click();await page.locator('#play').click();await expect(page.locator('#ui')).toHaveAttribute('data-screen','game');
 await page.waitForFunction(()=>(window as any).__MOPZANIA_QA__?.().timing.countdown<2900);await page.keyboard.press('p');
 const freeze=async()=>{const a=await read(page);await page.waitForTimeout(1800);const b=await read(page);for(const k of ['player','items','worldState','elapsed','remaining','timing']){if(k==='timing'){expect(b.timing.countdown).toBe(a.timing.countdown);expect(b.timing.phaseElapsed).toBe(a.timing.phaseElapsed);}else expect(b[k],k).toEqual(a[k]);}return a;};
 const countdown=await freeze();expect(countdown.timing.countdown).toBeGreaterThan(0);await page.locator('#resume').click();await page.waitForFunction(()=>(window as any).__MOPZANIA_QA__().missionState==='PLAYING');
 await page.keyboard.down('ArrowRight');await page.waitForTimeout(400);await page.keyboard.up('ArrowRight');await page.keyboard.press('p');const paused=await freeze();expect(paused.player.scaleX).toBe(1.25);expect(paused.player.scaleY).toBe(1.25);expect(paused.player.displayHeight).toBe(480);
 const panel=page.getByRole('dialog',{name:'Partida en pausa'});await expect(panel.locator('button')).toHaveCount(7);for(const id of ['resume','pause-music','pause-effects','pause-av','bridge-fullscreen','pause-controls','pause-home'])await expect(panel.locator('#'+id)).toBeVisible();await expect(panel).not.toContainText(/créditos|Kenney|MacLeod|Registro/i);
 // The accepted arcade menu theme replaces the earlier bitmap pause panel.
 await expect(panel).toHaveCSS('background-image','linear-gradient(145deg, rgb(33, 111, 171), rgb(16, 59, 119) 64%, rgb(21, 44, 87))');
 await page.locator('#pause-music').click();await expect(page.locator('#pause-music')).toHaveAttribute('aria-pressed','false');await expect(page.locator('#pause-effects')).toHaveAttribute('aria-pressed','true');await page.locator('#pause-effects').click();await expect(page.locator('#pause-effects')).toHaveAttribute('aria-pressed','false');await page.locator('#pause-music').click();await expect(page.locator('#pause-music')).toHaveAttribute('aria-pressed','true');
 await freeze();
 for(const size of [{width:1920,height:1080},{width:1280,height:720},{width:844,height:390}]){await page.setViewportSize(size);await expect.poll(async()=>{const b=(await panel.boundingBox())!;return b.x>=0&&b.y>=0&&b.x+b.width<=size.width&&b.y+b.height<=size.height;}).toBe(true);await page.screenshot({path:`${dir}/pause-${size.width}.png`});}
 await page.setViewportSize({width:1280,height:720});await page.locator('#bridge-fullscreen').click();await expect.poll(()=>page.evaluate(()=>!!document.fullscreenElement)).toBe(true);await page.evaluate(()=>document.exitFullscreen());await page.keyboard.press('p');await page.waitForTimeout(400);const resumed=await read(page);expect(resumed.elapsed).toBeGreaterThan(paused.elapsed);expect(resumed.player.scaleX).toBe(1.25);await page.screenshot({path:`${dir}/hero-and-hud.png`});
 await page.keyboard.press('p');await page.locator('#pause-home').click();await expect(page.locator('#ui')).toHaveAttribute('data-screen','menu');const audio=await page.evaluate(()=>(window as any).__MOPZANIA_MENU_QA__().audio);expect(audio.playing).toBe(true);expect(audio.ambiencePlaying).toBe(false);expect(errors).toEqual([]);await writeFile(`${dir}/pause-proof.json`,JSON.stringify({countdown,paused,resumed,audio,errors},null,2));
});

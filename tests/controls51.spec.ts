import {TEST_BASE_URL,TEST_ORIGIN} from './helpers/test-server.mjs';
import {test,expect,type Page} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
const out='docs/evidencias/controls51';
const qa=(page:Page)=>page.evaluate(()=>(window as any).__MOPZANIA_QA__());
const sizes=[[1920,1080],[1366,768],[1280,720],[1024,768],[1180,820],[844,390],[932,430],[667,375]];
async function inside(page:Page,selector:string,width:number,height:number){
 const b=await page.locator(selector).boundingBox();expect(b,selector).not.toBeNull();
 expect(b!.x,selector).toBeGreaterThanOrEqual(-1);expect(b!.y,selector).toBeGreaterThanOrEqual(-1);
 expect(b!.x+b!.width,selector).toBeLessThanOrEqual(width+1);expect(b!.y+b!.height,selector).toBeLessThanOrEqual(height+1);
}
test.beforeAll(async()=>{await mkdir(out,{recursive:true});});

test('5.1: sin Web Audio el menú y la partida siguen disponibles con aviso explícito',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(window,'AudioContext',{value:undefined});Object.defineProperty(window,'webkitAudioContext',{value:undefined});});
 await page.goto('./?qa=1');await expect(page.locator('.audio-unavailable')).toContainText('Puedes seguir jugando');await expect(page.locator('#sound')).toBeDisabled();await page.locator('#play').click();await page.waitForFunction(()=>(window as any).__MOPZANIA_QA__?.().missionState==='PLAYING');
 await page.keyboard.down('ArrowRight');await page.waitForTimeout(250);await page.keyboard.up('ArrowRight');expect((await qa(page)).x).toBeGreaterThan(1040);
});

test('5.1: ocho viewports mantienen menú, cuatro obras, dificultad y tutorial accesibles',async({page})=>{
 test.setTimeout(120000);const errors:string[]=[],reports:any[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('./?qa=1');await page.locator('#play').waitFor();
 for(const [width,height] of sizes){await page.setViewportSize({width,height});await page.waitForTimeout(250);
  for(const selector of ['#play','#choose-work','#how-to','#control-settings'])await inside(page,selector,width,height);
  await page.locator('#choose-work').click();
  for(const id of ['BRIDGE','AIRPORT','ROAD','WATER'])await inside(page,'#choose-MISSION_'+id,width,height);
  for(const selector of ['#selection-home','#difficulty-experto'])await inside(page,selector,width,height);
  if(width===667||width===1180)await page.screenshot({path:`${out}/selection-${width}x${height}.png`});
  await page.locator('#selection-home').click();await page.locator('#how-to').click();await inside(page,'.learning-dialog',width,height);
  await page.keyboard.press('Escape');reports.push({width,height,essentialButtonsInside:true});
 }
 expect(errors).toEqual([]);await writeFile(out+'/viewports.json',JSON.stringify({reports,errors},null,2));
});

for(const id of ['BRIDGE','AIRPORT','ROAD','WATER'])test(`5.1: ${id} teclado exclusivo, A/D, pausa, configuración y una sesión`,async({page})=>{
 await page.goto('./?qa=1&audit=1&seed=42');await page.locator('#choose-work').click();await page.locator('#choose-MISSION_'+id).click();await page.waitForFunction(()=>(window as any).__MOPZANIA_QA__?.().missionState==='PLAYING');
 const initial=await qa(page);expect(initial.input.mode).toBe('KEYBOARD');await expect(page.locator('#touch-left')).toBeHidden();
 await page.mouse.move(1100,500);await page.mouse.click(250,450);await page.mouse.down();await page.mouse.move(1000,450);await page.mouse.up();await page.waitForTimeout(300);expect((await qa(page)).x).toBe(initial.x);
 await page.keyboard.down('d');await page.waitForTimeout(300);await page.keyboard.up('d');const right=await qa(page);expect(right.x).toBeGreaterThan(initial.x+100);
 await page.keyboard.down('a');await page.waitForTimeout(450);await page.keyboard.up('a');expect((await qa(page)).x).toBeLessThan(right.x-100);
 await page.keyboard.press('Escape');const held=await qa(page);await page.keyboard.down('ArrowRight');await page.waitForTimeout(200);await page.keyboard.up('ArrowRight');expect((await qa(page)).elapsed).toBe(held.elapsed);
 await page.keyboard.press('Escape');await page.waitForTimeout(200);expect((await qa(page)).x).toBe(held.x);
 expect(await page.evaluate(()=>(window as any).__MOPZANIA_INPUT_QA__().keyboardControllers)).toBe(1);
 await page.locator('#pause-preview').click();await page.locator('#pause-controls').click();await page.locator('input[value="touch"]').check();await page.locator('#control-done').click();await page.locator('#resume').click();
 expect((await qa(page)).input.mode).toBe('TOUCH');await expect(page.locator('#touch-left')).toBeVisible();await page.mouse.move(500,400);await page.keyboard.press('ArrowLeft');expect((await qa(page)).input.mode).toBe('TOUCH');
 await page.locator('#pause-preview').click();await page.locator('#pause-home').click();await expect(page.locator('#play')).toBeVisible();expect(await page.evaluate(()=>(window as any).__MOPZANIA_INPUT_QA__().session)).toBeNull();
});

for(const mission of ['BRIDGE','AIRPORT','ROAD','WATER'])test(`5.1: ${mission} contacto real, ambos neutros, superviviente, cancelación, captura perdida y orientación`,async({browser})=>{
 test.setTimeout(70000);const context=await browser.newContext({hasTouch:true,viewport:{width:844,height:390},storageState:{cookies:[],origins:[{origin:TEST_ORIGIN,localStorage:[{name:'mopzania.tutorial.v2',value:'seen'}]}]}}),page=await context.newPage();
 try{
 await page.goto(TEST_BASE_URL+'?qa=1&audit=1&seed=42');await page.locator('#choose-work').click();await page.locator('#choose-MISSION_'+mission).click();await page.waitForFunction(()=>(window as any).__MOPZANIA_QA__?.().missionState==='PLAYING');
 const left=(await page.locator('#touch-left').boundingBox())!,right=(await page.locator('#touch-right').boundingBox())!,cdp=await context.newCDPSession(page),l={id:11,x:left.x+left.width/2,y:left.y+left.height/2},r={id:12,x:right.x+right.width/2,y:right.y+right.height/2};
 expect(left.width).toBeGreaterThanOrEqual(64);expect(left.width).toBeLessThanOrEqual(96);
 const touch=async(type:string,touchPoints:any[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
 await touch('touchStart',[l]);await page.waitForTimeout(200);expect((await qa(page)).input.direction).toBe(-1);await expect(page.locator('#touch-left')).toHaveAttribute('aria-pressed','true');
 await touch('touchStart',[l,r]);expect((await qa(page)).input.direction).toBe(0);
 // Chromium158 touchEnd lists the contact ending, rather than the survivor.
 await touch('touchEnd',[r]);expect((await qa(page)).input.direction).toBe(-1);
 await touch('touchMove',[{...l,x:400,y:180}]);await touch('touchEnd',[]);expect((await qa(page)).input.touches).toBe(0);
 await touch('touchStart',[r]);await touch('touchCancel',[]);expect((await qa(page)).input.direction).toBe(0);
 await touch('touchStart',[l]);await touch('touchMove',[{...l,x:l.x+2}]);await page.waitForTimeout(100);const pointer=(await qa(page)).input.contacts[0].id;
 // Releasing the browser's real capture generates lostpointercapture. No event/state is injected.
 await page.locator('#touch-left').evaluate((button,id)=>(button as HTMLElement).releasePointerCapture(id),pointer);
 await touch('touchMove',[{...l,x:400,y:180}]);await expect.poll(async()=>(await qa(page)).input.direction).toBe(0);await touch('touchEnd',[]);
 await touch('touchStart',[r]);await page.setViewportSize({width:390,height:844});await page.locator('.orientation-dialog[open]').waitFor();const held=await qa(page);expect(held.state).toBe('paused');expect(held.input.touches).toBe(0);await page.waitForTimeout(300);expect((await qa(page)).elapsed).toBe(held.elapsed);await page.screenshot({path:out+'/orientation.png'});
 await touch('touchEnd',[]);await page.setViewportSize({width:844,height:390});await page.locator('#orientation-resume').waitFor({state:'visible'});expect((await qa(page)).state).toBe('paused');await page.locator('#orientation-resume').tap();await page.waitForTimeout(200);const resumed=await qa(page);expect(resumed.x).toBe(held.x);expect(resumed.score).toBe(held.score);expect(resumed.requirements).toEqual(held.requirements);expect(resumed.input.direction).toBe(0);expect(resumed.state).toBe('playing');
 await page.screenshot({path:out+'/mobile-'+mission.toLowerCase()+'.png'});
 }finally{await context.close();}
});

test('5.1: Enter y Espacio confirman menú y construcción usa controles de interfaz',async({page})=>{
 await page.goto('./?qa=1');await page.locator('#play').waitFor();await page.locator('#play').focus();await page.keyboard.press('Enter');await expect(page.locator('#ui')).toHaveAttribute('data-screen','game');
 await page.locator('#pause-preview').click();await page.locator('#resume').focus();await page.keyboard.press('Space');expect((await qa(page)).state).not.toBe('paused');
});

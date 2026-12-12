import {HERO_GEOMETRY} from '../src/bridge42b/HeroGeometry';
import {test,expect,type Page} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
const dir='docs/reconstruction/menu-4-2a/implementation/evidence';
const state=(page:Page)=>page.evaluate(()=>(window as any).__MOPZANIA_MENU_QA__());
const open=async(page:Page)=>{await page.goto('./?qa=1&audit=1&seed=42');await expect(page.locator('#ui')).toHaveAttribute('data-screen','menu');};
test.beforeAll(async()=>{await mkdir(dir,{recursive:true});});

test('menú de producción con recursos independientes, sin red externa ni música antigua',async({page})=>{
 const errors:string[]=[],urls:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.route('**/*',route=>{const url=new URL(route.request().url());expect(url.hostname).toBe('127.0.0.1');urls.push(url.pathname);return route.continue();});
 await open(page);await page.waitForTimeout(1000);
 expect(urls.some(s=>s.includes('composicion-maestra'))).toBe(false);expect(urls.some(s=>s.endsWith('/music/menu.wav'))).toBe(false);
 for(const asset of ['background.webp','logo.webp','excavator.webp','workers.webp','truck.webp','environment.webp'])expect(urls.some(s=>s.endsWith(`/menu42a/${asset}`))).toBe(true);
 for(const asset of ['hormigon-idle.webp','hormigon-wave.webp','hormigon-invite.webp','hormigon-celebrate.webp','tree-front.webp'])expect(urls.some(s=>s.endsWith(`/menu42a1/${asset}`))).toBe(true);
 for(const asset of ['hormigon-idle.webp','hormigon-wave.webp','hormigon-invite.webp','hormigon-celebrate.webp'])expect(urls.some(s=>s.endsWith(`/menu42a/${asset}`))).toBe(false);
 expect((await state(page)).audio.playing).toBe(false);
 expect(await page.locator('.menu42-button img').evaluateAll(images=>images.every(image=>(image as HTMLImageElement).complete&&(image as HTMLImageElement).naturalWidth>0))).toBe(true);
 expect(errors).toEqual([]);await writeFile(`${dir}/local-loading.json`,JSON.stringify({urls,errors,state:await state(page)},null,2));
});

test('FIT, escala y capturas reales en tres resoluciones y otras proporciones',async({page})=>{
 await open(page);await page.waitForTimeout(1200);
 for(const viewport of [{width:1920,height:1080},{width:1366,height:768},{width:1280,height:720},{width:844,height:390},{width:390,height:844}]){
  await page.setViewportSize(viewport);await page.waitForTimeout(120);const canvas=(await page.locator('#game canvas').boundingBox())!,ui=(await page.locator('#ui').boundingBox())!;
  expect(Math.abs(canvas.width/canvas.height-16/9)).toBeLessThan(.01);if(viewport.height>viewport.width){expect(ui.width).toBe(viewport.width);expect(Math.abs(ui.y-(canvas.y+canvas.height))).toBeLessThan(1);expect(Math.abs(ui.y+ui.height-viewport.height)).toBeLessThan(1);}else if(viewport.width<1200||viewport.height<650){expect(ui.width).toBe(viewport.width);expect(ui.height).toBe(viewport.height);}else{expect(Math.abs(canvas.x-ui.x)).toBeLessThan(1);expect(Math.abs(canvas.y-ui.y)).toBeLessThan(1);expect(Math.abs(canvas.width-ui.width)).toBeLessThan(1);}
  for(const id of ['play','how-to','choose-work','sound']){const b=(await page.locator('#'+id).boundingBox())!;expect(b.x).toBeGreaterThanOrEqual(ui.x-1);expect(b.y).toBeGreaterThanOrEqual(ui.y-1);expect(b.x+b.width).toBeLessThanOrEqual(ui.x+ui.width+1);expect(b.y+b.height).toBeLessThanOrEqual(ui.y+ui.height+1);}
  await page.screenshot({path:`${dir}/menu-${viewport.width}x${viewport.height}.png`});
 }
});

test('teclado, instrucciones, selección de obras, foco y créditos de la pista',async({page})=>{
 await open(page);await page.locator('#play').focus();await page.keyboard.press('ArrowDown');await expect(page.locator('#mopzania-mode')).toBeFocused();await page.keyboard.press('ArrowDown');await expect(page.locator('#how-to')).toBeFocused();await page.keyboard.press('Enter');await expect(page.getByRole('dialog')).toBeVisible();await page.screenshot({path:`${dir}/instructions.png`});await page.keyboard.press('Escape');
 await page.locator('#play').focus();await page.keyboard.press('End');await expect(page.locator('#choose-work')).toBeFocused();await page.screenshot({path:`${dir}/keyboard-focus.png`});await page.keyboard.press('Enter');await expect(page.locator('#ui')).toHaveAttribute('data-screen','mission-selection');await expect(page.locator('.mission-card')).toHaveCount(4);await page.locator('#selection-home').click();await expect(page.locator('#ui')).toHaveAttribute('data-screen','menu');
 await page.locator('#menu-credits').click();await expect(page.getByRole('dialog')).toContainText('Kevin MacLeod');await expect(page.getByRole('dialog')).toContainText('CC BY 4.0');await page.keyboard.press('Escape');
 await page.locator('#fullscreen').click();await expect.poll(()=>page.evaluate(()=>!!document.fullscreenElement)).toBe(true);await page.evaluate(()=>document.exitFullscreen());
});

test('audio real desbloqueado por gesto; encendido, apagado y persistencia',async({page})=>{
 await open(page);expect((await state(page)).audio.playing).toBe(false);await page.locator('#sound').click();await expect(page.locator('#sound')).toHaveAttribute('aria-pressed','true');
 await expect.poll(async()=>(await state(page)).audio.playing).toBe(true);expect((await state(page)).audio.musicKey).toBe('menu42-music');
 await page.locator('#play').hover();await page.waitForTimeout(100);await writeFile(`${dir}/audio.json`,JSON.stringify(await state(page),null,2));
 await page.locator('#sound').click();await expect.poll(async()=>(await state(page)).audio.playing).toBe(false);await page.reload();await expect(page.locator('#ui')).toHaveAttribute('data-screen','menu');await expect(page.locator('#sound')).toHaveAttribute('aria-pressed','false');
});

test('secuencias completas, escala fija, entrada breve y movimiento reducido',async({page})=>{
 test.setTimeout(40000);await open(page);await page.waitForTimeout(1000);const first=await state(page),samples:any[]=[];
 await page.locator('#play').hover();for(let i=0;i<18;i++){samples.push(await state(page));await page.waitForTimeout(100);}
 await page.locator('#choose-work').hover();for(let i=0;i<18;i++){samples.push(await state(page));await page.waitForTimeout(100);}
 await page.mouse.move(5,5);for(let i=0;i<70;i++){samples.push(await state(page));await page.waitForTimeout(100);}
 for(const sample of samples)for(const key of ['x','y','scaleX','scaleY','rotation','originX','originY','width','height'])expect(sample.world.hormigon[key]).toBe(first.world.hormigon[key]);
 expect(new Set(samples.map(s=>s.world.excavator.frame)).size).toBeGreaterThan(7);expect(new Set(samples.map(s=>s.world.man.frame)).size).toBeGreaterThan(3);expect(new Set(samples.map(s=>s.world.woman.frame)).size).toBeGreaterThan(3);expect(new Set(samples.map(s=>s.world.truck.frame)).size).toBe(4);
 expect((await state(page)).world.visitedHormigonFrames.some((s:string)=>s.startsWith('hormigon-invite'))).toBe(true);expect((await state(page)).world.visitedHormigonFrames.some((s:string)=>s.startsWith('hormigon-celebrate'))).toBe(true);
 expect(first.world.title.alpha).toBe(1);expect(first.world.title.y).toBe(218);
 await page.locator('#motion').click();const reduced=(await state(page)).world;await page.waitForTimeout(1000);const still=(await state(page)).world;expect(still.elapsed).toBe(reduced.elapsed);for(const key of ['hormigon','excavator','truck','man','woman','water'])expect(still[key]).toEqual(reduced[key]);
 await page.locator('#motion').click();await writeFile(`${dir}/animation-samples.json`,JSON.stringify({first,samples,reduced,still},null,2));
});

test('veinte regresos al menú sin acumulación de texturas, animaciones o música',async({page})=>{
 test.setTimeout(120000);await open(page);const first=await state(page),samples=[];
 for(let i=0;i<20;i++){await page.locator('#choose-work').click();await expect(page.locator('#ui')).toHaveAttribute('data-screen','mission-selection');await page.locator('#selection-home').click();await expect(page.locator('#ui')).toHaveAttribute('data-screen','menu');const s=await state(page);samples.push(s);expect(s.textures).toBe(first.textures);expect(s.menuAnimations).toBe(10);expect(s.ownedMenuSounds).toBe(1);}
 await writeFile(`${dir}/twenty-menu-returns.json`,JSON.stringify({first,samples},null,2));
});

test('Jugar, controles y pausa de la partida conservados; regreso al nuevo menú',async({page})=>{
 test.setTimeout(45000);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await open(page);await page.locator('#play').click();await expect(page.locator('#ui')).toHaveAttribute('data-screen','game');
 const game=()=>page.evaluate(()=>(window as any).__MOPZANIA_QA__());await expect.poll(async()=>(await game()).missionState).toBe('PLAYING');const before=await game();await page.keyboard.down('ArrowRight');await page.waitForTimeout(400);await page.keyboard.up('ArrowRight');const moved=await game();expect(moved.x).toBeGreaterThan(before.x);expect(moved.player.scaleX).toBe(HERO_GEOMETRY.scale);
 await page.getByRole('button',{name:'Pausar partida',exact:true}).click();const paused=await game();await page.waitForTimeout(1100);const after=await game();expect(after.elapsed).toBe(paused.elapsed);expect(after.player).toEqual(paused.player);expect(after.items).toEqual(paused.items);
 await page.locator('#pause-home').click();await expect(page.locator('#ui')).toHaveAttribute('data-screen','menu');await page.waitForTimeout(800);expect((await state(page)).world.title.alpha).toBe(1);expect(errors).toEqual([]);await writeFile(`${dir}/game-regression.json`,JSON.stringify({before,moved,paused,after,errors},null,2));
});

test('entrada táctil real sobre botones y sonido',async({browser})=>{
 const context=await browser.newContext({viewport:{width:1280,height:720},hasTouch:true,isMobile:true});const page=await context.newPage();try{await open(page);await page.locator('#sound').tap();await expect(page.locator('#sound')).toHaveAttribute('aria-pressed','true');await page.locator('#how-to').tap();await expect(page.getByRole('dialog')).toBeVisible();await page.locator('#understood').tap();await page.locator('#choose-work').tap();await expect(page.locator('#ui')).toHaveAttribute('data-screen','mission-selection');await page.locator('#selection-home').tap();await expect(page.locator('#ui')).toHaveAttribute('data-screen','menu');}finally{await context.close();}
});

test('pista ausente permite seguir jugando con efectos; no bloquea el menú',async({page})=>{
 await page.route('**/audio/phase05f-r2/menu.mp3',route=>route.fulfill({status:404,body:'Test: optional music missing'}));
 await open(page);await page.locator('#sound').click();expect((await state(page)).audio.musicKey).toBeNull();
 await page.locator('#menu-credits').click();await expect(page.getByRole('dialog')).toContainText('La pista no está disponible');await page.keyboard.press('Escape');await page.locator('#play').click();await expect(page.locator('#ui')).toHaveAttribute('data-screen','game');
});

test('arte obligatorio ausente muestra error y permite reintentar la carga',async({page})=>{
 const pattern='**/menu42a/excavator.webp';await page.route(pattern,route=>route.fulfill({status:404,body:'Test: required artwork missing'}));await page.goto('./');await expect(page.locator('#ui')).toHaveAttribute('data-screen','error');await expect(page.locator('#failures')).toContainText('excavator.webp');await page.unroute(pattern);await page.locator('#retry').click();await expect(page.locator('#ui')).toHaveAttribute('data-screen','menu');
});

test('el espacio de música acepta un OGG local desde la configuración editable',async({page})=>{
 await page.route('**/menu42a/audio.json',async route=>{const response=await route.fetch(),config=await response.json();config.music={...config.music,path:'assets/menu42a/audio/confirm.ogg',title:'Fixture OGG CC0 de Kenney'};await route.fulfill({json:config});});
 await open(page);await page.locator('#sound').click();await expect.poll(async()=>(await state(page)).audio.playing).toBe(true);expect((await state(page)).audio.source).toBe('Fixture OGG CC0 de Kenney');
});

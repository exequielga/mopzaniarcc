import {test,expect,type Page} from '@playwright/test';
import {PlayerControls} from '../scripts/player-controls.mjs';
import {returningPlayerStorage} from './helpers/returning-player';
import {advanceConstruction} from './helpers/construction';
const sizes=[{width:667,height:280},{width:844,height:300},{width:932,height:390},{width:1311,height:519}];
// Unlike click()/scrollIntoViewIfNeeded(), this cannot conceal an offscreen option.
async function onscreen(page:Page,selectors:string[]){
 for(const selector of selectors){const node=page.locator(selector);await expect(node).toBeVisible();const details=await node.evaluate(el=>{const r=el.getBoundingClientRect(),v=window.visualViewport;const x=r.left+r.width/2,y=r.top+r.height/2,hit=document.elementFromPoint(x,y);return{left:r.left,top:r.top,right:r.right,bottom:r.bottom,height:r.height,width:v?.width??innerWidth,viewportHeight:v?.height??innerHeight,hit:hit===el||el.contains(hit)};});expect(details.left,selector).toBeGreaterThanOrEqual(-1);expect(details.top,selector).toBeGreaterThanOrEqual(-1);expect(details.right,selector).toBeLessThanOrEqual(details.width+1);expect(details.bottom,selector).toBeLessThanOrEqual(details.viewportHeight+1);expect(details.hit,selector).toBe(true);if(await node.evaluate(el=>el.tagName==='BUTTON'))expect(details.height,selector).toBeGreaterThanOrEqual(43);}
}
async function noOverflow(page:Page,selector:string){const delta=await page.locator(selector).evaluate(el=>({vertical:el.scrollHeight-el.clientHeight,horizontal:el.scrollWidth-el.clientWidth,top:el.scrollTop}));expect(delta.vertical,selector).toBeLessThanOrEqual(2);expect(delta.horizontal,selector).toBeLessThanOrEqual(2);expect(delta.top,selector).toBe(0);}
for(const size of sizes)test(`05-D.2-r2: menú completo sin desplazamiento ${size.width}x${size.height}`,async({browser})=>{
 test.setTimeout(90000);const c=await browser.newContext({viewport:size,hasTouch:true,isMobile:true,storageState:returningPlayerStorage});const page=await c.newPage();try{
 await page.goto('./?qa=1');await expect(page.locator('#app')).toHaveClass(/short-landscape/);await expect(page.locator('#play')).toBeVisible();await expect(page.locator('html')).toHaveAttribute('data-mopzania-build','05-F-r5');await expect(page.locator('#ux-release')).toHaveCount(0);
 await onscreen(page,['#play','#choose-work','#how-to','#menu-passport','#sound','#control-settings','#motion','#fullscreen','#settings-open','#menu-credits']);await noOverflow(page,'.adventure-hub');
 await page.locator('#settings-open').tap();await onscreen(page,['#hub-settings [data-close]',...['sound','motion','control-settings','fullscreen','menu-credits'].map(k=>`#hub-settings [data-action="${k}"]`)]);await page.locator('#hub-settings [data-close]').tap();
 await page.locator('#control-settings').tap();await onscreen(page,['#control-done']);await page.locator('#control-done').tap();
 await page.locator('#choose-work').tap();await onscreen(page,['#selection-home','#selection-passport',...['explorador','constructor','experto'].map(k=>'#difficulty-'+k)]);
 // 05-F-r6 deliberately gives the two-row selector its own scroll area on
 // screens <=340px tall. Use real wheel input, then keep every hit/bounds check.
 for(const id of ['BRIDGE','ROAD','WATER','AIRPORT']){const selector='#choose-MISSION_'+id,box=(await page.locator(selector).boundingBox())!;if(size.height<=340&&(box.y<0||box.y+box.height>size.height)){await page.locator('.works-grid').hover();await page.mouse.wheel(0,box.y<0?-500:500);await page.waitForTimeout(150);}await onscreen(page,[selector]);}await noOverflow(page,'.adventure-selector');
 await page.locator('#choose-MISSION_BRIDGE').tap();await page.waitForFunction(()=>(window as any).__MOPZANIA_QA__?.().missionState==='PLAYING');await page.locator('#pause-preview').tap();await onscreen(page,['#resume','#pause-music','#pause-effects','#bridge-fullscreen','#pause-controls','#pause-home']);await noOverflow(page,'.arcade-pause-panel');
 }finally{await c.close();}
});
// Real round; no score injection or fabricated state. Keyboard on desktop, then inspect phone viewport.
test('05-D.2-r2: victoria real conserva nombre, mensaje y tres acciones en horizontal',async({browser})=>{
 test.setTimeout(180000);const c=await browser.newContext({viewport:{width:1280,height:720},storageState:returningPlayerStorage});const page=await c.newPage(),controls=new PlayerControls(page);const snapshot=()=>page.evaluate(()=>(window as any).__MOPZANIA_QA__());try{
 await page.goto('./?qa=1&seed=42&mission=MISSION_BRIDGE');await page.locator('#play').click();await page.waitForFunction(()=>(window as any).__MOPZANIA_QA__?.().missionState==='PLAYING');let s=await snapshot();const start=Date.now();while(s.state!=='finished'&&Date.now()-start<75000){await controls.collect(s);await page.waitForTimeout(85);s=await snapshot();}await controls.release();expect(s.result?.complete).toBe(true);
 await page.setViewportSize(sizes[1]!);const post=Date.now();let sawVictory=false;while(Date.now()-post<65000){s=await snapshot();await advanceConstruction(page);if(s.missionState==='VICTORY'&&!sawVictory){sawVictory=true;await expect(page.locator('#mission-banner')).toContainText(/puente para Chile/i);await onscreen(page,['#mission-banner']);}if(s.missionState==='RESULTS')break;await page.waitForTimeout(80);}expect(sawVictory).toBe(true);expect(s.missionState).toBe('RESULTS');
 for(const size of sizes){await page.setViewportSize(size);await expect(page.locator('.victory-header .finish-eyebrow')).toContainText(/puente para Chile/i);await onscreen(page,['.victory-header .finish-eyebrow','.victory-header h2','.victory-header p','.result-message','#retry-round','#other-work','#finish-home']);await noOverflow(page,'.mission-results');}
 }finally{await controls.release();await c.close();}
});

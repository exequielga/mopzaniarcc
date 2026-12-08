import {test,expect} from '@playwright/test';
import {returningPlayerStorage} from './helpers/returning-player';
test.use({storageState:returningPlayerStorage});
for(const size of [{width:1714,height:910},{width:1920,height:1080},{width:1366,height:768},{width:1024,height:600},{width:932,height:430},{width:844,height:300},{width:667,height:280},{width:390,height:844}])test(`selector ilustrado sin recortes ${size.width}×${size.height}`,async({page})=>{
 await page.setViewportSize(size);await page.goto('./?qa=1');await page.locator('#choose-work').click();await expect(page.locator('#ui')).toHaveAttribute('data-screen','mission-selection');
 const cards=page.locator('.works-card');await expect(cards).toHaveCount(4);
 for(let i=0;i<4;i++){const card=cards.nth(i),art=card.locator('.works-play-art'),slot=card.locator('.illustrated-work-play');await slot.scrollIntoViewIfNeeded();await expect(art).toBeVisible();await expect.poll(()=>art.evaluate((el:HTMLImageElement)=>el.complete&&el.naturalWidth>0)).toBe(true);
  const geometry=await card.evaluate(el=>{const c=el.getBoundingClientRect(),p=el.querySelector('.illustrated-work-play')!.getBoundingClientRect(),a=el.querySelector('.works-play-art')!.getBoundingClientRect(),art=el.querySelector('.works-art')!.getBoundingClientRect();return{fit:getComputedStyle(el.querySelector('.works-play-art')!).objectFit,art:art.height,inside:p.top>=c.top-1&&p.bottom<=c.bottom+1&&p.left>=c.left-1&&p.right<=c.right+1&&a.top>=p.top-1&&a.bottom<=p.bottom+1&&a.left>=p.left-1&&a.right<=p.right+1};});expect(geometry.fit).toBe('contain');expect(geometry.inside).toBe(true);expect(geometry.art).toBeGreaterThan(20);
 }
});
for(const mission of ['BRIDGE','ROAD','WATER','AIRPORT'])test(`volumen constante menú e inicio de ${mission}`,async({page})=>{
 test.setTimeout(90000);
 await page.addInitScript(()=>localStorage.setItem('mopzania.visual.v1',JSON.stringify({sound:false,musicVolume:.6,effectsVolume:.8,musicEnabled:true,effectsEnabled:true,reducedMotion:true,highContrast:false,visualCues:false})));
 await page.goto(`./?qa=1&audit=1&mission=MISSION_${mission}`);await page.locator('#sound').click();
 await expect.poll(()=>page.evaluate(()=>((window as any).__MOPZANIA_MENU_QA__?.()?.audio?.playing))).toBe(true);
 const menu=await page.evaluate(()=>((window as any).__MOPZANIA_MENU_QA__().audio));expect(menu.volume).toBeCloseTo(.6);expect(menu.effectsLevel).toBeCloseTo(.6);
 await page.locator('#play').click();await page.waitForFunction(()=>!!(window as any).__MOPZANIA_QA__?.().audio);
 const read=()=>page.evaluate(()=>((window as any).__MOPZANIA_QA__().audio));
 const check=async(level:number)=>{const a=await read();expect(a.mix.musicLevel).toBeCloseTo(level);expect(a.sounds.find((s:{key:string})=>s.key===a.musicKey)?.volume).toBeCloseTo(level);};
 await check(.6);await page.waitForFunction(()=>(window as any).__MOPZANIA_QA__?.().missionState==='PLAYING');await check(.6);
 await page.locator('#pause-preview').click();await check(.6);await page.locator('#pause-av').click();await page.locator('#music-volume').fill('40');await page.locator('#sound-settings-close').click();await check(.4);await page.locator('#resume').click();await check(.4);
});

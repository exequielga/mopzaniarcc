import {expect,type Page} from '@playwright/test';

/** A paused virtual clock must keep stepping while Phaser processes a reloaded
 * menu atlas/audio queue. Real network/decode callbacks are still asynchronous. */
export async function loadedMenuWithPausedClock(page:Page):Promise<void>{
  for(let i=0;i<100;i++){
    if(await page.locator('#ui').getAttribute('data-screen')==='menu')return;
    await page.clock.runFor(100);
  }
  await expect(page.locator('#ui')).toHaveAttribute('data-screen','menu');
}

import type {Page} from '@playwright/test';

/** Use the same three construction actions as a player; never alter game state. */
export async function advanceConstruction(page:Page):Promise<string|undefined>{
 const panel=page.locator('.interactive-build:visible');
 const button=panel.locator('button');
 if(!await button.isVisible())return;
 const title=await panel.getAttribute('aria-label');
 await button.click();
 return title??undefined;
}

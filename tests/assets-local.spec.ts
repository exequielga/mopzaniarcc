import {test,expect}from'@playwright/test';
import{readFileSync}from'node:fs';
import{ASSETS}from'../src/assets';
test('todos los recursos del inventario, atlas y originales se sirven localmente',async({request})=>{
 const manifest=JSON.parse(readFileSync('public/data/asset-manifest.json','utf8'));
 const paths=new Set<string>([...manifest.entries.map((a:{path:string})=>a.path),...ASSETS.map(a=>a.path),'data/game.json','data/gameplay.json','data/animations.json']);
 for(const path of paths){expect(path).not.toContain('..');expect(path).not.toMatch(/^https?:/);const response=await request.get(`./${path}`);expect(response.status(),path).toBe(200);expect((await response.body()).length,path).toBeGreaterThan(10);}
});

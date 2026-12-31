// Run with node scripts/test-media-cache.mjs after installing Playwright Chromium.
import {chromium} from '@playwright/test';
import {createServer} from 'node:http';
import {mkdtemp,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {buildMediaCache} from './cache/build.mjs';

const root = await mkdtemp(join(tmpdir(),'mop-cache-'));
const files = ['imagen.png','sonido.ogg','frame-001.webp'];
const hits = new Map();
const server = createServer(async (req,res)=>{
  const path = req.url.slice('/mopzania/'.length) || 'index.html';
  hits.set(path,(hits.get(path)||0)+1);
  try {
    if (!/^[\w.-]+$/.test(path)) throw Error();
    const body = await readFile(join(root,path));
    res.setHeader('Content-Type',path.endsWith('.js')?'application/javascript':
      path.endsWith('.html')?'text/html':'application/octet-stream');
    res.setHeader('Cache-Control','no-cache');
    if (req.headers.range) res.statusCode=206;
    res.end(body);
  } catch { res.writeHead(404).end(); }
});
let browser;
try {
  await writeFile(join(root,'index.html'),'<html><head></head><body></body></html>');
  for (const file of files) await writeFile(join(root,file),file);
  await buildMediaCache(root);
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+'/mopzania/';
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  const page=await browser.newPage();
  await page.goto(url);
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  await page.reload();
  const read = file=>page.evaluate(async f=>(await fetch(f)).text(),file);
  for(const file of files) assert.equal(await read(file),file);
  await page.waitForFunction(async()=> (await (await caches.open((await caches.keys())[0])).keys()).length===3);
  await page.reload();
  for(const file of files) {
    assert.equal(await read(file),file);
    assert.equal(hits.get(file),1);
  }
  assert.equal(await page.evaluate(async()=>(await fetch('sonido.ogg',{headers:{Range:'bytes=0-'}})).status),206);
  await writeFile(join(root,files[0]),'new');
  await buildMediaCache(root);
  await page.reload();
  assert.equal(await read(files[0]),'new');
  assert.equal(hits.get(files[0]),2);
  assert.equal(await read(files[2]),files[2]);
  assert.equal(hits.get(files[2]),1);
  // Simulate an inconsistent deployment. Bad bytes must never persist.
  await writeFile(join(root,files[0]),'correct');
  await buildMediaCache(root);
  await writeFile(join(root,files[0]),'wrong');
  await page.reload();
  assert.equal(await read(files[0]),'wrong');
  await writeFile(join(root,files[0]),'correct');
  await page.reload();
  assert.equal(await read(files[0]),'correct');
  assert.equal(hits.get(files[0]),4);
  await rm(join(root,'media-index.json'));
  await page.reload();
  assert.equal(await read(files[2]),files[2]);
  assert.equal(hits.get(files[2]),2);
  console.log('PASS: reload, range, update, reuse, fallback');
} finally {
  await browser?.close();
  server.close();
  await rm(root,{recursive:true,force:true});
}

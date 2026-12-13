import {readFile,writeFile,access} from 'node:fs/promises';
import {resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const root='docs/evidencias/06b',registry=JSON.parse(await readFile('node_modules/playwright-core/browsers.json','utf8')),revision=registry.browsers.find(b=>b.name==='ffmpeg').revision;
const ffmpeg=resolve(process.env.PLAYWRIGHT_BROWSERS_PATH??resolve(process.env.LOCALAPPDATA,'ms-playwright'),'ffmpeg-'+revision,'ffmpeg-win64.exe');await access(ffmpeg);
for(const mode of ['before','after']){
 const dir=`${root}/${mode}`,r=JSON.parse(await readFile(dir+'/validation.json','utf8'));assert.equal(r.final.state,'won');assert.deepEqual(r.actions.map(a=>a.length),[3,3,3,3]);if(mode==='after')assert(r.passed);
 const movie=dir+'/partida-completa.webm',raw=dir+'/partida-completa-video.webm',audio=dir+'/audio.webm',offset=(r.audio.startedAt-r.video.startedAt)/1000;
 const present=await Promise.all([access(raw).then(()=>true,()=>false),access(audio).then(()=>true,()=>false)]);
 if(present.every(Boolean)){const p=spawnSync(ffmpeg,['-hide_banner','-loglevel','error','-i',raw,'-itsoffset',String(offset),'-i',audio,'-map','0:v:0','-map','1:a:0','-c','copy','-y',movie],{encoding:'utf8',windowsHide:true});assert.equal(p.status,0,p.stderr);}else await access(movie);
 const bytes=await readFile(movie),report={movie,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex'),durationSeconds:r.video.encodedDurationMs/1000,audioOffsetSeconds:offset,acceptancePassed:r.passed,baselineLimitation:mode==='before'?'Four real wins reached won; the old polling observer missed Grand Victory pose0. Retained as a visual baseline, not an all-green acceptance.':undefined,method:'Actual uninterrupted browser pixels and contemporaneous master audio, stream-copy mux only.25FPS evidence; no generated scenes, speed changes or cuts. Engine FPS measured separately; capture latency is not sample-accurate synchronization.',markers:r.markers.map(m=>({label:m.label,seconds:(m.wallAt-r.video.startedAt)/1000}))};
 await writeFile(dir+'/VIDEO_REVIEW.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({mode,seconds:report.durationSeconds,bytes:report.bytes,passed:r.passed}));
}

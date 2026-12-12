import {readFile,writeFile,access} from 'node:fs/promises';
import {resolve,sep} from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const only=process.argv.find(a=>a.startsWith('--only='))?.slice(7),root='docs/evidencias/06a';
const registry=JSON.parse(await readFile('node_modules/playwright-core/browsers.json','utf8')),revision=registry.browsers.find(b=>b.name==='ffmpeg').revision;
const ffmpeg=resolve(process.env.PLAYWRIGHT_BROWSERS_PATH??resolve(process.env.LOCALAPPDATA,'ms-playwright'),'ffmpeg-'+revision,'ffmpeg-win64.exe');await access(ffmpeg);
for(const mode of only?[only]:['keyboard','touch']){
 const dir=resolve(root,mode);assert(dir.startsWith(resolve(root)+sep));const r=JSON.parse(await readFile(dir+'/validation.json','utf8'));assert(r.passed);assert(r.audio&&r.video);
 const movie=dir+'/partida-completa.webm',raw=dir+'/partida-completa-video.webm',audio=dir+'/audio.webm',offset=(r.audio.startedAt-r.video.startedAt)/1000;
 const present=await Promise.all([access(raw).then(()=>true,()=>false),access(audio).then(()=>true,()=>false)]);
 if(present.every(Boolean)){const p=spawnSync(ffmpeg,['-hide_banner','-loglevel','error','-i',raw,'-itsoffset',String(offset),'-i',audio,'-map','0:v:0','-map','1:a:0','-c','copy','-y',movie],{encoding:'utf8',windowsHide:true});assert.equal(p.status,0,p.stderr);}else await access(movie);
 const bytes=await readFile(movie),duration=r.video.encodedDurationMs/1000;
 const report={movie:`${root}/${mode}/partida-completa.webm`,sha256:createHash('sha256').update(bytes).digest('hex'),durationSeconds:duration,audioOffsetSeconds:offset,method:'Actual uninterrupted CDP browser pixels and contemporaneous master audio; stream-copy mux only. No generated scenes, speed edits or cuts. Video is25FPS evidence, not the engine FPS. Encoding/capture latency remains; not sample-accurate sync.',markers:(r.markers??[]).map(m=>({label:m.label,seconds:(m.wallAt-r.video.startedAt)/1000})),reviewStills:['menu.png','presentacion.png','hud-0.png','hud-1.png','hud-2.png','hud-3.png','operacion-tolva.png','operacion-vehiculos.png','gran-victoria.png','resultado.png']};
 await writeFile(dir+'/VIDEO_REVIEW.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({mode,duration,bytes:bytes.length,sha256:report.sha256}));
}

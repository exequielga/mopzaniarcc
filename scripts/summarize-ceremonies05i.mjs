import {readFile,writeFile} from 'node:fs/promises';
const out='docs/evidencias/05i';
const results=[];
for(const mission of ['bridge','road','water','airport']){
 const pair={mission};for(const phase of ['before','after']){
  const r=JSON.parse(await readFile(`${out}/${phase}/${mission}/validation.json`,'utf8'));
  pair[phase]={base:r.base,score:r.final.score,constructionFrames:r.final.world.cinema.displayedFrames.length,actions:r.actions.map(a=>a.button),consoleErrors:r.errors,
   fps:r.fps,phases:r.phasePerformance,textureRGBAEstimate:r.final.estimatedTextureBytes,sceneObjects:r.final.sceneObjects,resultsHeap:r.timings.resultsJSHeap,
   ceremony:r.final.world.ceremony?{complete:r.final.world.ceremony.complete,cues:r.final.world.ceremony.cues,actorFrames:r.final.world.ceremony.actors.map(a=>({role:a.role,frames:a.drawnFrames.length}))}:null,
   audio:{peak:Math.max(...r.audio.samples.map(s=>s.peak)),audibleSignalSamples:r.audio.samples.filter(s=>s.rms>.0001).length},
   operationFrames:mission==='bridge'?r.final.world.crossing?.drawnFrames.length??0:mission==='road'?r.final.world.traffic.vehicles.map(v=>v.drawnFrames.length):mission==='airport'?r.final.world.aircraft.drawnFrames.length:21};
 }results.push(pair);
}
await writeFile(`${out}/COMPARISON.json`,JSON.stringify({method:'Same Chrome, 1920x1080 logical viewport, seed42, real60s collection and three construction buttons, browser recording enabled. Before: Vite dev. After: production preview. Other validation browsers shared the machine; these are paired observations, not an isolated causal benchmark. FPS comes from the engine, not the 25FPS recording. RGBA accounting is a texture estimate, not measured VRAM.',results},null,2));
console.log(JSON.stringify(results.map(r=>({mission:r.mission,beforeMedianFPS:r.before.fps.median,afterMedianFPS:r.after.fps.median,textureDeltaBytes:r.after.textureRGBAEstimate-r.before.textureRGBAEstimate,operationFrames:r.after.operationFrames}))));

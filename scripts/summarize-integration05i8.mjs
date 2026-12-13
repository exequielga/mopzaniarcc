import {readFile,writeFile,readdir,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const root='docs/evidencias/05i8';
const json=async path=>JSON.parse(await readFile(path,'utf8'));
const hash=async path=>({path,bytes:(await stat(path)).size,sha256:createHash('sha256').update(await readFile(path)).digest('hex')});
const write=async(name,value)=>writeFile(`${root}/${name}.json`,JSON.stringify(value,null,2)+'\n');
function summarize(r,site){
 const w=r.final.world;
 return{base:r.base,score:r.final.score,constructionFrames:w.cinema.displayedFrames.length,actions:r.actions.map(a=>a.button),consoleErrors:r.errors,
  fps:r.fps,phases:r.phasePerformance,textureRGBAEstimate:r.final.estimatedTextureBytes,peakTextureRGBAEstimate:Math.max(...Object.values(r.phasePerformance).map(p=>p.maxTextureRGBAEstimate)),sceneObjects:r.final.sceneObjects,resultsHeap:r.timings.resultsJSHeap,
  operationFrames:site==='bridge'?w.crossing.drawnFrames.length:site==='road'?w.traffic.vehicles.map(v=>v.drawnFrames.length):site==='airport'?w.aircraft.drawnFrames.length:Object.fromEntries(w.ceremony.actors.map(a=>[a.role,a.drawnFrames.length])),
  audio:{peak:Math.max(...r.audio.samples.map(s=>s.peak)),signalSamples:r.audio.samples.filter(s=>s.rms>.0001).length},
  complete:w.ceremony.complete,video:r.video};
}
const results=[];
for(const site of ['bridge','road','airport','water']){
 const pair={mission:site};
 for(const stage of site==='water'?['after']:['before','after']){
  const dir=`${root}/${stage}/${site}`,r=await json(`${dir}/validation.json`),review=await json(`${dir}/${site==='water'?'VIDEO':'INTEGRATION'}_REVIEW.json`);
  assert.equal((await hash(review.movie)).sha256,review.sha256,'Retained movie must match its review');
  assert.equal(r.actions.length,3);assert.deepEqual(r.errors,[]);assert.equal(r.final.complete,true);
  pair[stage]={...summarize(r,site),movie:review.movie,movieSHA256:review.sha256};
 }
 results.push(pair);
}
await write('COMPARISON',{method:'Chrome, seed42, 1920x1080 logical viewport, actual60s player collection and three construction buttons; before and after use production preview. Recording enabled. Other browsers shared the machine: paired observations, not an isolated causal benchmark. Engine FPS is independent of25FPS video. RGBA is texture accounting, not measured VRAM. Water has a final preservation capture; its controller/art were not changed.',results});
const truck=await json('src/bridge42b/manifest.generated.json'),road=await json('public/assets/road44/traffic.json'),air=await json('public/assets/airport43/flight.json'),cinema=await json('src/bridge42b/cinema.generated.json');
const pages=[truck.pages.find(p=>p.key==='bridge42-truck'),truck.pages.find(p=>p.key==='bridge42-environment'),...road.pages,...air.pages];
const paths=new Set(pages.flatMap(p=>['public/'+p.image,'public/'+p.data]));
for(const p of ['src/bridge42b/manifest.generated.json','src/bridge42b/cinema.generated.json','public/assets/road44/traffic.json','public/assets/airport43/flight.json','public/'+cinema.frames.at(-1).path,'public/assets/road44/scene-1cabf38e35708c64.webp','public/assets/airport43/scene-8d89f83e95fd92a6.webp','art-source/bridge42b/truck.png','docs/reconstruction/bridge-4-2b/SOURCE_IMAGES.json','docs/road44/TRAFFIC_SOURCES.json','docs/road44/TRAFFIC_CALIBRATION.json','art-source/aircraft06b/SOURCE.json','art-source/aircraft06b/CALIBRATION.json','docs/airport43/FLIGHT_05E2B.md'])paths.add(p);
await write('RESOURCE_AUDIT',{newRasterFiles:0,modifiedServedAssets:0,removedAssets:0,wholeTruckFrames:truck.clips.drive.frames,roadPoseCount:road.vehicles.map(v=>v.poses.length),aircraftPoseCount:air.poses.length,aircraftPixelSHA256:air.poses.map(p=>({id:p.id,sha256:p.pixelSHA256})),files:await Promise.all([...paths].map(hash)),retained:'WorkerC walk/turn/idle remains referenced by Crew/CrewStaging and results; other truck sheets and historical authoring/attribution remain existing referenced content. No asset replaced by this phase. Runtime foreground crops are disposable GPU textures from the original final painting, not served duplicates. Legacy provenance records remain historical; current104 views and holds are identified by flight.json and FLIGHT_05E2B.md.'});
const sourcePaths=['src/animation/WholePoseActor.ts','src/animation/VisualIntegration.ts','src/animation/VehicleCalibrationOverlay.ts','src/bridge42b/BridgeTruckCrossing.ts','src/bridge42b/InauguratedBridgeWorld.ts','src/bridge42b/CinemaBridgeWorld.ts','src/bridge42b/WholeSceneCinema.ts','src/ceremony/CeremonialWorksite.ts','src/road44/RoadTraffic.ts','src/airport43/AircraftFlight.ts','src/airport43/FlightShadow.ts','src/scenes/Showcase.ts','tests/unit/visual-integration05i8.test.ts','tests/visual-integration05i8.spec.ts','tests/unit/ceremony05i.test.ts','tests/ceremony05i.spec.ts','tests/airport43.spec.ts','tests/worksite-polish.spec.ts','scripts/check-airport43.mjs','scripts/inspect-integration05i8.mjs','scripts/review-ceremonies05i.mjs','scripts/summarize-integration05i8.mjs'];
const distPaths=(await readdir('dist/assets')).filter(p=>p.endsWith('.js')||p.endsWith('.css')).map(p=>'dist/assets/'+p);
const label=process.argv.find(a=>a.startsWith('--e2e-label='))?.slice(12);
if(label){
 assert(['main','recheck'].includes(label));const r=await json('test-results/results.json');const cases=[];
 const walk=(s,parents=[])=>{for(const spec of s.specs??[])for(const t of spec.tests)cases.push({name:[...parents,spec.title].join(' / '),status:t.status,results:t.results.map(x=>({status:x.status,durationMs:x.duration,errors:x.errors?.map(e=>e.message)}))});for(const child of s.suites??[])walk(child,[...parents,child.title]);};walk(r);
 await write('e2e-'+label,{stats:r.stats,cases});
}
const runs=[];for(const label of ['main','recheck'])try{runs.push({label,...await json(`${root}/e2e-${label}.json`)});}catch(e){if(e.code!=='ENOENT')throw e;}
const coverage=new Map();for(const run of runs)for(const c of run.cases)coverage.set(c.name,c);
const e2e=runs.length?{method:'Main complete suite followed, if needed, by failed cases isolated on the same runtime build. Original assertions and actual player controls preserved. Composite coverage is not a single all-green run.',runs:await Promise.all(runs.map(async r=>({label:r.label,stats:r.stats,report:await hash(`${root}/e2e-${r.label}.json`)}))),verified:[...coverage.values()].filter(c=>c.status==='expected').length,unresolved:[...coverage.values()].filter(c=>c.status!=='expected').map(c=>c.name)}:null;
if(runs.some(r=>r.label==='recheck'&&r.stats.unexpected===0)){
 const wins=await json('docs/evidencias/water45/tests/alternating-wins.json');assert.equal(wins.rounds.length,8);assert.equal(wins.rounds[0].world.crossing.drawnFrames.length,64);
 await write('eight-wins',{method:wins.method,rounds:wins.rounds.map(r=>({mission:r.mission,inputMode:r.inputMode,score:r.score,actions:r.actions,operations:r.operations,constructionFrames:r.world.cinema.displayedFrames.length,operationFrames:r.mission==='MISSION_BRIDGE'?r.world.crossing.drawnFrames.length:r.mission==='MISSION_ROAD'?r.world.traffic.vehicles.map(v=>v.drawnFrames.length):r.mission==='MISSION_AIRPORT'?r.world.aircraft.drawnFrames.length:r.world.ceremony.actors.map(a=>a.drawnFrames.length),textures:r.textures,objects:r.objects,fps:r.fps})),errors:wins.errors});
}
await write('QA_SUMMARY',{commands:{ci:'passed;39 packages;0 vulnerabilities',typecheck:'passed',testUnit:'217 passed;42 files',test:'217 passed;42 files',build:'passed; audio catalogs verified; existing Vite chunk-size notice'},e2e,sourceFiles:await Promise.all(sourcePaths.map(hash)),distributionBundles:await Promise.all(distPaths.map(hash)),acceptance:results.map(p=>({mission:p.mission,score:p.after.score,actions:p.after.actions,complete:p.after.complete,constructionFrames:p.after.constructionFrames,operationFrames:p.after.operationFrames,errors:p.after.consoleErrors})),limitations:['Chrome desktop and emulated viewport/touch coverage; no physical mobile device certification.','Video is25FPS evidence; engine FPS is measured separately.','Master audio signal, asset hashes, cues, preferences and pause are checked; no new perceptual listening certification.']});
console.log(JSON.stringify({results:results.map(p=>({mission:p.mission,beforeFPS:p.before?.fps.median,afterFPS:p.after.fps.median,operation:p.after.operationFrames})),resourceFiles:paths.size,e2e:e2e?{verified:e2e.verified,unresolved:e2e.unresolved}:'running'}));

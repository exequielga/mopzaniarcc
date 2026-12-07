import {readFile,writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import ts from 'typescript';
const root='docs/evidencias/animation52',read=async path=>JSON.parse(await readFile(path,'utf8'));
const quantile=(a,p)=>a.length?[...a].sort((a,b)=>a-b)[Math.min(a.length-1,Math.floor(a.length*p))]:null;
const stats=a=>({samples:a.length,median:quantile(a,.5),p95:quantile(a,.95),mean:a.length?a.reduce((n,x)=>n+x,0)/a.length:null});
const water=await read('public/assets/water45/ceremony.json');
const actorPlans={AIRPORT:await read('public/assets/airport43/flight.json'),ROAD:await read('public/assets/road44/traffic.json')};
const overlap=(waits,begin,end)=>{let at=null,total=0;for(const w of waits.filter(w=>w.kind==='interactive')){if(w.active)at=w.at;else if(at!==null){total+=Math.max(0,Math.min(end,w.at)-Math.max(begin,at));at=null;}}return total;};
const output={method:'Fresh browser runs. Draw timestamps follow original RAF callbacks containing real POST_RENDER acknowledgements. Quantization uncertainty is approximately one render interval. Narrative/benefit barriers are separated, not counted as decoding stalls.',runs:[],simulation:[]};
for(const phase of ['before','after'])for(const mission of ['BRIDGE','AIRPORT','ROAD','WATER']){
 const r=await read(root+'/'+phase+'/'+mission.toLowerCase()+'.json'),tracks=[];
 for(const track of [...new Set(r.audit.frames.map(f=>f.track))]){
  const frames=r.audit.frames.filter(f=>f.track===track);let plan=r.plans[track],fps;
  if(mission==='WATER'&&track!=='cinema'){const a=water.actors.find(a=>a.id===track);plan=a.poses.map(p=>({id:p.id,ms:p.holdMs,phase:p.phase,stage:p.stage}));fps=a.fps;}
  if(track==='aircraft')plan=actorPlans.AIRPORT.poses.map(p=>({id:p.id,ms:p.holdMs}));
  if(track==='bus'||track==='car')plan=actorPlans.ROAD.vehicles.find(v=>v.id===track).poses.map(p=>({id:p.id,ms:p.holdMs}));
  const ids=plan.map(f=>f.id),byId=new Map(plan.map(f=>[f.id,f])),first=frames[0].at,end=r.audit.completions.find(c=>c.track===track)?.at,nominal=plan.reduce((n,p)=>n+p.ms,0),gaps=[],continuous=[];let barrier=0;
  for(let i=1;i<frames.length;i++){const previous=byId.get(frames[i-1].id),next=byId.get(frames[i].id),gap=frames[i].at-frames[i-1].at;gaps.push(gap);if(fps&&Math.abs(previous.ms-1000/fps)<.001&&previous.phase===next.phase&&previous.stage===next.stage)continuous.push(gap);if(track==='hero'&&previous.stage!==next.stage)barrier+=Math.max(0,gap-previous.ms);}
  const interactive=end?overlap(r.audit.waits,first,end):0,effective=end?end-first:null;
  tracks.push({track,expectedUnique:ids.length,presentedUnique:new Set(frames.map(f=>f.id)).size,orderPreserved:frames.map(f=>f.id).join('|')===ids.join('|'),missing:ids.filter(id=>!frames.some(f=>f.id===id)),nominalMs:nominal,effectiveMs:effective,interactiveWaitMs:interactive,benefitBarrierEstimateMs:barrier,adjustedMs:effective===null?null:effective-interactive-barrier,artisticMeanNominalFPS:ids.length/nominal*1000,configuredContinuousFPS:fps??null,observedContinuousFPS:continuous.length?continuous.length*1000/continuous.reduce((a,b)=>a+b,0):null,betweenDrawsMs:stats(gaps),continuousDrawsMs:stats(continuous)});
 }
 const filmFrames=r.audit.frames.filter(f=>f.track==='cinema');const decodeAfterStart=r.audit.decode.filter(d=>d.at>=filmFrames[0].at).sort((a,b)=>a.at-b.at);
 // In the original one-ahead implementation, decodes2..N-2 are requested
 // immediately after drawing1..N-3;0,1 and final are prepared beforehand.
 const lateOriginal=phase==='before'?decodeAfterStart.map((d,i)=>({end:d.at+d.ms,deadline:filmFrames[i+1].at+r.plans.cinema[i+1].ms})).filter(d=>d.end>d.deadline).length:null;
 output.runs.push({phase,mission,tracks,engineFPS:stats(r.audit.engine.filter(s=>s.state==='CONSTRUCTION').map(s=>s.fps)),decodeMs:stats(r.audit.decode.map(d=>d.ms)),lateOriginalNextDecodes:lateOriginal,decodeMisses:r.final.world.cinema.decodeMisses??null,resourceWaitMs:r.final.world.cinema.timing?.resourceWaitMs??null,prepareMs:r.final.world.cinema.preparationMs,canvasUploadCPUms:stats(r.audit.uploads.map(u=>u.ms)),peakDecodedBitmaps:r.audit.peakBitmaps,liveBitmapsAfterExit:r.audit.liveBitmaps,peakJSHeapBytes:Math.max(...r.audit.heap.map(h=>h.bytes)),endTextureRGBAEstimate:r.final.estimatedTextureBytes,menuReadyMs:r.menuMs,missionToPlayingMs:r.readyMs,resourceTiming:{samples:r.resources.length,observedTransferBytes:r.resources.reduce((n,x)=>n+x.transfer,0),possiblyTruncated:r.resources.length===250,scope:'Resource Timing sample only. Original runs reached the browser default250-entry limit; this is NOT the total mission download. Loader wall times are measured independently.'},cues:r.final.world.ceremony?.cues??null,errors:r.errors});
}
const baseline=await read(root+'/inventory-before.json');
for(const [version,source]of [['before',execFileSync('git',['show',baseline.head+':src/bridge42b/CinemaClock.ts'],{encoding:'utf8'})],['after',await readFile('src/animation/PresentationClock.ts','utf8')]]){
 const code=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText;
 const {CinemaClock}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
 for(const fps of [12,15,18,24]){const f=Array.from({length:120},(_,i)=>({id:''+i,holdMs:1000/fps,stage:0,complete:i===119})),c=new CinemaClock(f,'119');c.acknowledgeDraw(0);let ms=0,ticks=0;while(!c.done&&ticks++<10000){ms+=1000/60;c.update(1000/60);if(c.requestedIndex!==c.displayedIndex)c.acknowledgeDraw(c.requestedIndex);}output.simulation.push({version,fps,nominalMs:120/fps*1000,effectiveMs:ms,draws:c.displayedFrames.length,driftMs:ms-120/fps*1000,method:'Synthetic60Hz ticks and simulated draw acknowledgements; NOT a browser/hardware measurement'});}
}
await writeFile(root+'/comparison.json',JSON.stringify(output,null,2));
for(const r of output.runs)console.log(JSON.stringify({phase:r.phase,mission:r.mission,tracks:r.tracks.map(t=>({track:t.track,draws:t.presentedUnique,nominal:t.nominalMs,adjusted:t.adjustedMs,continuousFPS:t.observedContinuousFPS})),peakBitmaps:r.peakDecodedBitmaps,cleanup:r.liveBitmapsAfterExit}));

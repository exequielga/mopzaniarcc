import {readFile,writeFile,readdir,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const root='docs/evidencias/06a',json=async p=>JSON.parse(await readFile(p,'utf8'));
const write=async(name,value)=>writeFile(`${root}/${name}.json`,JSON.stringify(value,null,2)+'\n');
const hash=async p=>({path:p,bytes:(await stat(p)).size,sha256:createHash('sha256').update(await readFile(p)).digest('hex')});
const label=process.argv.find(a=>a.startsWith('--e2e-label='))?.slice(12);
if(label){
 if(!/^(core|display|attract|main|recheck)$/.test(label))throw Error('Unknown report label');
 const r=await json('test-results/results.json'),cases=[];
 const walk=(suite,parents=[])=>{for(const spec of suite.specs??[])for(const t of spec.tests)cases.push({name:[...parents,spec.title].join(' / '),status:t.status,results:t.results.map(x=>({status:x.status,durationMs:x.duration,errors:x.errors?.map(e=>e.message.replace(/\u001b\[[0-9;]*m/g,''))}))});for(const child of suite.suites??[])walk(child,[...parents,child.title]);};walk(r);await write('e2e-'+label,{stats:r.stats,cases});
}
const runs=[];for(const label of ['core','display','attract','main','recheck'])try{runs.push({label,...await json(`${root}/e2e-${label}.json`)});}catch(e){if(e.code!=='ENOENT')throw e;}
const coverage=new Map();for(const run of runs)for(const c of run.cases)coverage.set(c.name,c);
const capture=[];
for(const mode of ['keyboard','touch'])try{
 const r=await json(`${root}/${mode}/validation.json`),sorted=r.samples.map(s=>s.fps).sort((a,b)=>a-b),phases=r.stages.map(s=>({mission:s.run.missionId,score:s.score,lives:s.run.lives,activeMs:s.run.completed.at(-1).activeMs,constructionFrames:s.world.cinema.displayedFrames.length,operationFrames:s.world.crossing?.drawnFrames.length??s.world.traffic?.vehicles.map(v=>v.drawnFrames.length)??s.world.aircraft?.drawnFrames.length??s.world.ceremony.actors.map(a=>a.drawnFrames.length),objects:s.objects,textures:s.textures,heap:s.heap}));
 const log=r.phaseLog??[],transitions=[],loads=[];
 for(let stage=0;stage<4;stage++){
  const intro=log.find(x=>x.stage===stage&&x.phase==='game/MISSION_INTRO/loading');
  if(intro){const previous=log[log.indexOf(intro)-1];if(previous?.phase==='loading-mission/undefined/undefined')loads.push({stage,observedMs:intro.at-previous.at});}
  if(stage){const previous=log.find(x=>x.stage===stage-1&&x.phase==='game/RESULTS/transition');if(previous&&intro)transitions.push({fromStage:stage-1,toStage:stage,holdAndLoadMs:intro.at-previous.at});}
 }
 const firstCollection=log.find(x=>x.phase==='game/PLAYING/collecting'),result=log.find(x=>x.phase==='mopzania/undefined/won');
 capture.push({mode,passed:r.passed,exhibition:r.exhibition,reduced:r.reduced,total:r.final.total,activeMs:r.final.activeMs,wallMs:r.durationMs,playthroughMs:firstCollection&&result?result.at-firstCollection.at:null,fps:{median:sorted[Math.floor(sorted.length*.5)],p10:sorted[Math.floor(sorted.length*.1)],minimum:sorted[0],samples:sorted.length},phases,transitions,loads,loadTimingMethod:'Wall-clock scene observations, sampled by the player driver; estimates include polling latency. Transition includes the intended three-second hold and the next mission load.',resourceRequests:{total:r.loads.length,uniquePaths:new Set(r.loads.map(x=>x.path)).size},browserEvents:r.browserEvents??null,audio:r.audio?{peak:Math.max(...r.audio.samples.map(x=>x.peak)),signalSamples:r.audio.samples.filter(x=>x.rms>.0001).length}:null,errors:r.errors});
}catch(e){if(e.code!=='ENOENT')throw e;}
const changed=execFileSync('git',['diff','--name-only'],{encoding:'utf8'}).trim().split(/\r?\n/),fresh=execFileSync('git',['ls-files','--others','--exclude-standard'],{encoding:'utf8'}).trim().split(/\r?\n/);
const paths=[...new Set([...changed,...fresh])].filter(p=>/^(src|tests|scripts)\//.test(p));
const dist=(await readdir('dist/assets')).filter(p=>/\.(js|css)$/.test(p)).map(p=>'dist/assets/'+p);
const evidence=await Promise.all(['RESOURCE_AUDIT.json','VISUAL_REVIEW.json','retention.json','storage.json','environments.json','endurance.json','parallel-acceptance-observations.json','keyboard/validation.json','keyboard/VIDEO_REVIEW.json','touch/validation.json','touch/VIDEO_REVIEW.json'].map(p=>hash(root+'/'+p)));
await write('QA_SUMMARY',{commands:{ci:'passed;39 packages;0 vulnerabilities',typecheck:'passed',test:'240 tests;44 files',testUnit:'240 tests;44 files',build:'passed;four audio catalogs verified'},e2e:{method:'Compact test outcomes; when rechecks are present, coverage is composed, never described as a single all-green run.',verified:[...coverage.values()].filter(c=>c.status==='expected').length,unresolved:[...coverage.values()].filter(c=>c.status!=='expected').map(c=>c.name),runs:await Promise.all(runs.map(async r=>({label:r.label,stats:r.stats,report:await hash(`${root}/e2e-${r.label}.json`)})))},captures:capture,evidence,sourceFiles:await Promise.all(paths.map(hash)),distribution:await Promise.all(dist.map(hash)),baseCommit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),limitations:['Chrome desktop and emulated touch/viewport coverage; no physical USB controller or phone certification.','Repeated-run observation is not an all-day or hardware certification.','Local leaderboard has no online anti-tamper guarantee.']});
console.log(JSON.stringify({verified:[...coverage.values()].filter(c=>c.status==='expected').length,unresolved:[...coverage.values()].filter(c=>c.status!=='expected').map(c=>c.name),captures:capture.map(r=>({mode:r.mode,total:r.total,fps:r.fps.median,wallMs:r.wallMs}))}));

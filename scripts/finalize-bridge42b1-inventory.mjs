import {readFile,writeFile,readdir,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const sourceDir='art-source/bridge42b1/cinema',sources=[];
const cinema=JSON.parse(await readFile('public/assets/bridge42b1/cinema/manifest.json','utf8'));
const review=JSON.parse(await readFile('docs/reconstruction/bridge-4-2b-1/D_MANIFEST_REVIEW.json','utf8'));
const integratedSources=new Set(review.frames.map(f=>f.source));
for(const name of (await readdir(sourceDir)).sort())if(name.endsWith('.png')){
 const path=sourceDir+'/'+name,bytes=await readFile(path);
 sources.push({path,bytes:bytes.length,sha256:digest(bytes),dimensions:[bytes.readUInt32BE(16),bytes.readUInt32BE(20)],status:integratedSources.has(path)?'integrated-full-scene':'authoring-reference-or-rejected-variant',approval:'Internal review and actual browser evidence recorded; personal artistic approval pending'});
}
const staging=JSON.parse(await readFile('public/assets/bridge42b1/staging.json','utf8'));
for(const path of ['public/data/asset-manifest.json','docs/assets/ASSET_MANIFEST.json']){
 const manifest=JSON.parse(await readFile(path,'utf8'));
 for(const page of staging.pages){const id='bridge42b1-'+page.key,entry={id,path:page.image,source:page.source,format:'WebP lossless',use:'Complete A/B walking poses integrated for crane staging',approval:'PPE and alpha internally inspected; personal artistic approval pending',bytes:(await stat('public/'+page.image)).size},prior=manifest.entries.find(e=>e.id===id);if(prior)Object.assign(prior,entry);else manifest.entries.push(entry);}
 manifest.reconstruction42b1={status:'A-D-integrated-personal-approval-pending-E-F-incomplete',cinemaRuntimeEnabled:true,cinemaFrames:cinema.frames.length,cinemaDurationMs:review.nominalDurationMs,cinemaManifest:'assets/bridge42b1/cinema/manifest.json',trafficRuntimeEnabled:false,assembledBridgePartsInBridgeMission:0,cinemaSources:sources,sourceFileCount:sources.length,uniqueSourceHashes:new Set(sources.map(s=>s.sha256)).size,report:'docs/reconstruction/bridge-4-2b-1/CORRECCION_VICTORIA.md'};
 await writeFile(path,JSON.stringify(manifest,null,2)+'\n');
}
const baseline=JSON.parse(await readFile('docs/reconstruction/bridge-4-2b-1/BASELINE.json','utf8'));
const changed=[],removed=[],added=[];
for(const [path,sha] of Object.entries(baseline)){try{if(digest(await readFile(path))!==sha)changed.push(path);}catch{removed.push(path);}}
async function walk(dir){for(const e of await readdir(dir,{withFileTypes:true})){const p=dir+'/'+e.name;if(e.isDirectory())await walk(p);else if(!Object.hasOwn(baseline,p))added.push(p);}}
await walk('src');await walk('public');
const protectedMenu=JSON.parse(await readFile('docs/reconstruction/bridge-4-2b-1/MENU_PRESERVADO.json','utf8')),originals=JSON.parse(await readFile('docs/assets/ORIGINAL_CHECKSUMS.json','utf8'));
const failures=[];for(const [path,sha] of Object.entries(protectedMenu))if(digest(await readFile(path))!==sha)failures.push(path);
for(const original of originals)if(digest(await readFile(original.path))!==original.sha256)failures.push(original.path);
const aliases=JSON.parse(await readFile('docs/assets/SOURCE_ALIASES.json','utf8'));
const unexpectedRemoved=[];
for(const path of removed){const canonical=aliases[path];if(!canonical||digest(await readFile(canonical))!==baseline[path])unexpectedRemoved.push(path);}
const report={scope:'Comparison against the pre-B.1 baseline for src, public and package metadata; documentation/art-source/scripts/tests separately described in VALIDACION.md',changed:changed.sort(),added:added.sort(),removed,protectedMenuFiles:Object.keys(protectedMenu).length,originalFiles:originals.length,preservationFailures:failures,cinemaSourceFiles:sources.length,uniqueCinemaSourceHashes:new Set(sources.map(s=>s.sha256)).size};
await writeFile('docs/reconstruction/bridge-4-2b-1/ARCHIVOS_Y_PRESERVACION.json',JSON.stringify(report,null,2));
if(failures.length||unexpectedRemoved.length)throw Error('Unexpected preservation changes: '+JSON.stringify({failures,removed:unexpectedRemoved}));
console.log(JSON.stringify({changed:changed.length,added:added.length,protectedMenuFiles:report.protectedMenuFiles,originalFiles:report.originalFiles,failures,sourceCandidates:sources.length}));

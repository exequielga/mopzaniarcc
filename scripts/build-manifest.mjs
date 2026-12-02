import { readFile, writeFile, stat, mkdir } from 'node:fs/promises';
import ts from 'typescript';

const phase3=JSON.parse(await readFile('public/data/phase3-art.json','utf8'));
const phase4=JSON.parse(await readFile('public/data/phase4-art.json','utf8'));
const source = (await readFile('src/art.ts', 'utf8')).replace("import { PHASE3_ART } from './phase3-art';",`const PHASE3_ART=${JSON.stringify(phase3)};`).replace("import { PHASE4_ART } from './phase4-art';",`const PHASE4_ART=${JSON.stringify(phase4)};`);
const module = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { ART } = await import(`data:text/javascript;base64,${Buffer.from(module).toString('base64')}`);
const animation = JSON.parse(await readFile('public/data/animations.json', 'utf8'));
const imageOrigin = 'Generado con ImageGen integrado, a partir de especificaciones originales del proyecto';
const approval = 'Candidato integrado; pendiente de revisión artística e institucional';
const entries = [];
for (const asset of ART) {
  const bytes = (await stat(`public/${asset.path}`)).size;
  entries.push({ id: asset.key, path: asset.path, dimensions: { width: asset.width, height: asset.height }, format: 'WebP lossless', frames: asset.frames?.length ?? 1, pivot: asset.key.startsWith('hormigon') ? { x: .5, y: 1 } : { x: .5, y: .5 }, use: asset.label, origin: imageOrigin, source: asset.path.replace(/\.webp$/, '.png'), license: 'Arte generado para el proyecto; revisar derechos de personaje y autorización institucional antes de publicar', approval, bytes,
    subframes: asset.frames?.map(frame => ({ id: frame.name, rect: { x: frame.x, y: frame.y, width: frame.w, height: frame.h }, pivot: { x: .5, y: .5 } })) ?? [] });
}
for (const page of animation.pages) entries.push({ id: page.key, path: page.path, dimensions: { width: page.width, height: page.height }, format: 'WebP lossless', frames: animation.frames.filter(frame => frame.atlas === animation.pages.indexOf(page)).length, pivot: { x: .5, y: 1 }, use: 'Animación real de Hormigón; ver data/animations.json para hitboxes por frame', origin: imageOrigin + '; recorte, alineación y empaquetado reproducibles con scripts/pack-animations.py', license: 'Misma revisión de derechos y aprobación que el personaje original', approval, bytes: page.bytes });
entries.push({ id: 'font-lilita', path: 'assets/fonts/LilitaOne-Regular.ttf', format: 'TrueType', frames: 0, pivot: null, dimensions: null, use: 'Título, botones y HUD', origin: 'https://github.com/google/fonts/tree/main/ofl/lilitaone', license: 'SIL Open Font License 1.1; archivo LilitaOne-OFL.txt incluido', approval: 'Licencia incluida; integración revisada técnicamente' });
entries.push({ id: 'font-nunito', path: 'assets/fonts/Nunito-Variable.ttf', format: 'TrueType variable', frames: 0, pivot: null, dimensions: null, use: 'Textos de interfaz', origin: 'https://github.com/google/fonts/tree/main/ofl/nunito', license: 'SIL Open Font License 1.1; archivo Nunito-OFL.txt incluido', approval: 'Licencia incluida; integración revisada técnicamente' });
entries.push({ id: 'music-theme', path: 'assets/audio/music/mopzania-loop.wav', format: 'PCM WAV mono 22050 Hz', dimensions: null, frames: 0, pivot: null, use: 'Bucle arcade original, solo tras interacción', origin: 'scripts/compose-audio.py: melodía, bajo y percusión sintetizados para este proyecto', license: 'Composición original generada en el proyecto, sin grabaciones de terceros', approval: 'Integrado; valoración auditiva e institucional pendiente' });
for (const name of ['button','countdown','go','pause','resume','finish','star','tick','review','stamp','install','inauguration','record','hoist','dig','engine','water']) entries.push({ id: `sfx-${name}`, path: `assets/audio/sfx/${name}.wav`, format: 'PCM WAV mono 22050 Hz', dimensions: null, frames: 0, pivot: null, use: name, origin: ['button','countdown','go','pause','resume','finish','star','tick'].includes(name)?'scripts/compose-audio.py':'scripts/compose-phase3-audio.py', license: 'Síntesis original del proyecto, sin grabaciones de terceros', approval: 'Integrado; valoración auditiva pendiente' });
for(const name of ['menu','construction','victory','results'])entries.push({id:`music-${name}`,path:`assets/audio/music/${name}.wav`,format:'PCM WAV mono22050Hz',dimensions:null,frames:0,pivot:null,use:name,origin:'scripts/compose-phase3-audio.py',license:'Composición original sintetizada para este proyecto',approval});
for(const name of ['bridge','road','water'])entries.push({id:`music-game-${name}`,path:`assets/audio/music/game-${name}.wav`,format:'PCM WAV mono22050Hz',dimensions:null,frames:0,pivot:null,use:`Partida ${name}; carga selectiva`,origin:'scripts/compose-phase4-audio.py',license:'Composición original del proyecto',approval});
for(const name of ['wind','power-magnet','power-slow','power-double','power-shield','shield-impact','star-rain','super-combo'])entries.push({id:`sfx-${name}`,path:`assets/audio/sfx/${name}.wav`,format:'PCM WAV mono22050Hz',dimensions:null,frames:0,pivot:null,use:name,origin:'scripts/compose-phase4-audio.py',license:'Síntesis original del proyecto',approval});
for (const name of ['inicio','acierto','error','combo','sello','victoria']) entries.push({ id: name, path: `assets/audio/${name}.wav`, format: 'PCM WAV', dimensions: null, frames: 0, pivot: null, use: 'Efecto original aportado; sello/victoria reservados para integración posterior', origin: 'Mopzania_Fase_01.zip', license: 'Original sintético según documentación aportada; autorización de publicación por revisar', approval: 'Origen conservado, sin certificación institucional' });
// Keep current menu/bridge provenance when refreshing the shared art inventory.
const previous=JSON.parse(await readFile('public/data/asset-manifest.json','utf8'));
const manifest = { ...previous, version: 2, logicalResolution: { width: 1920, height: 1080 }, approvalPolicy: 'Verificación técnica y revisión visual no constituyen aprobación institucional.', animationManifest: 'data/animations.json', entries, originals: ['referencias/hormigon_frontal.png', 'referencias/hormigon_pala.png'], conceptualImagesUsedAsTextures: false };
manifest.version=4;
const layout=JSON.parse(await readFile('docs/construction/COMPONENT_LAYOUT.json','utf8'));
const layersModule=ts.transpileModule(await readFile('src/world/EnvironmentLayerSystem.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {ENVIRONMENT_LAYERS}=await import(`data:text/javascript;base64,${Buffer.from(layersModule).toString('base64')}`);
await mkdir('docs/environment',{recursive:true});await mkdir('docs/construction',{recursive:true});
await writeFile('docs/environment/LAYER_MANIFEST.json',JSON.stringify({version:3,layers:ENVIRONMENT_LAYERS,scaling:'Uniform native aspect ratio; viewport crop',light:'upper-left'},null,2)+'\n');
await writeFile('docs/construction/COMPONENT_LAYOUT.json',JSON.stringify(layout,null,2)+'\n');
for(const entry of entries){
  entry.category=entry.path.includes('/audio/')?'audio':entry.path.includes('/fonts/')?'font':entry.id.startsWith('hormigon')?'character':entry.id.includes('parts')||entry.id==='machines'?'construction':'environment-and-ui';
  entry.depth=ENVIRONMENT_LAYERS.find(layer=>layer.asset===entry.id)?.depth??(entry.category==='character'?20:null);
  entry.transparency=entry.format.startsWith('WebP')&&entry.id!=='sky';
  entry.status=entry.approval;entry.dependencies=[];entry.installationPoints=[];
  if(entry.id==='bridge-parts'){entry.installationPoints=layout;entry.dependencies=['MISSION_BRIDGE','SIMULATED_AWARD'];}
  if(entry.subframes)for(const frame of entry.subframes){frame.installationPoints=entry.id==='bridge-parts'?layout.filter(p=>p.id.startsWith(frame.id+'-')):[];frame.dependencies=frame.installationPoints.flatMap(p=>p.dependencies);}
}
const currentIds=new Set(entries.map(entry=>entry.id));
const retiredAirportIds=new Set(['airport-landscape','airport-kit','aircraft','music-game-airport']);
const airportFilm=JSON.parse(await readFile('public/assets/airport43/manifest.json','utf8'));
const airportFlight=JSON.parse(await readFile('public/assets/airport43/flight.json','utf8'));
const airportSources=JSON.parse(await readFile('docs/airport43/FRAME_SOURCES.json','utf8'));
for(const asset of entries)if(asset.id==='airport43-background'||asset.id==='airport43-thumbnail')asset.source=asset.id==='airport43-background'?'art-source/airport43/key-0.png':'art-source/airport43/master.png';
for(const f of airportFilm.frames){if(entries.some(e=>e.path===f.path))continue;const source=airportSources.frames.find(s=>s.id===f.id);entries.push({id:'airport43-scene-'+f.id,path:f.path,sha256:f.sha256,bytes:source.bytes,dimensions:{width:airportFilm.width,height:airportFilm.height},format:'WebP lossless pixel-exact',frames:1,source:source.source,sourceSHA256:source.sourceSHA256,nativeDimensions:source.nativeSize,pivot:{x:.5,y:.5},use:f.label,origin:'Integrated ImageGen; canonical sources and prompts in art-source/airport43 and docs/airport43',license:'Arte generado para el proyecto; conservar derechos del personaje oficial y revisión institucional',approval,category:'environment',transparency:false});}
for(const p of airportFlight.pages)entries.push({id:p.key,path:p.image,bytes:(await stat('public/'+p.image)).size,dimensions:{width:p.width,height:p.height},format:'WebP lossless pixel-exact RGBA',frames:airportFlight.poses.length,source:'docs/airport43/FLIGHT_SOURCES.json',pivot:'Per whole pose in assets/airport43/flight.json',use:'20 whole aircraft poses; no structural pieces',origin:imageOrigin,license:'Arte generado para el proyecto; revisión artística e institucional pendiente',approval,category:'animation',transparency:true});
entries.push({id:'airport43-medal',path:'assets/airport43/medal.webp',bytes:(await stat('public/assets/airport43/medal.webp')).size,dimensions:{width:1254,height:1254},format:'WebP lossless pixel-exact RGBA',frames:1,source:'art-source/airport43/medal.png',pivot:{x:.5,y:.5},use:'Constructor de Aeropuertos; only a completed physical flight awards it',origin:imageOrigin,license:'Arte generado para el proyecto; revisión artística e institucional pendiente',approval,category:'ui',transparency:true});
for(const entry of entries)currentIds.add(entry.id);
entries.push(...previous.entries.filter(entry=>!currentIds.has(entry.id)&&!retiredAirportIds.has(entry.id)&&!entry.id.startsWith('airport43-')));
manifest.airport43={construction:'assets/airport43/manifest.json',flight:'assets/airport43/flight.json',sources:'docs/airport43/FRAME_SOURCES.json',calibration:'docs/airport43/FLIGHT_CALIBRATION.json',nativeSceneSize:[1672,941],referenceSize:[1920,1080],personalApprovalPending:true};
await writeFile('public/data/asset-manifest.json', JSON.stringify(manifest, null, 2) + '\n');
await mkdir('docs/assets',{recursive:true});
await writeFile('docs/assets/ASSET_MANIFEST.json',JSON.stringify(manifest,null,2)+'\n');
await writeFile('docs/animation/ASSET_MANIFEST.json', JSON.stringify(manifest, null, 2) + '\n');
console.log(`Manifest: ${entries.length} resources; ${animation.frames.length} animation frames; all runtime paths local.`);

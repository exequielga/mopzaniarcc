import {readFile,readdir,stat,unlink,writeFile,mkdir}from'node:fs/promises';
import{resolve,join,relative,sep}from'node:path';
import ts from'typescript';
const root=resolve('dist');
const code=ts.transpileModule(await readFile('src/assets.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const{ASSETS}=await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
const legacy=new Set(ASSETS.map(a=>a.path));const removed=[];let before=0,after=0;
async function walk(dir){for(const entry of await readdir(dir,{withFileTypes:true})){
 const path=resolve(join(dir,entry.name));if(!path.startsWith(root+sep))throw Error('Outside dist');
 if(entry.isDirectory()){await walk(path);continue;}
 const bytes=(await stat(path)).size;before+=bytes;const key=relative(root,path).split(sep).join('/');
 if(key.startsWith('assets/')&&key.endsWith('.png')&&!legacy.has(key)){await unlink(path);removed.push(key);}else after+=bytes;
}}
await walk(root);await mkdir('docs/testing',{recursive:true});
const report={source:'Regenerable Vite build',beforeBytes:before,afterBytes:after,removedSourceImages:removed.length,legacyOriginalImagesPreserved:ASSETS.filter(a=>a.type==='image').length,sourceFilesDeletedFromWorkspace:false};
await writeFile('docs/testing/DISTRIBUTION.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));

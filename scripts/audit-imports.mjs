import ts from 'typescript';
import {readdir,readFile,writeFile} from 'node:fs/promises';
import {posix} from 'node:path';
async function walk(dir){const files=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=dir+'/'+e.name;if(e.isDirectory())files.push(...await walk(p));else files.push(p);}return files;}
const files=(await walk('src')).filter(p=>p.endsWith('.ts')),edges={},external=new Set();
for(const path of files){const tree=ts.createSourceFile(path,await readFile(path,'utf8'),ts.ScriptTarget.Latest,true),imports=[];
 function visit(n){if((ts.isImportDeclaration(n)||ts.isExportDeclaration(n))&&n.moduleSpecifier&&ts.isStringLiteral(n.moduleSpecifier))imports.push(n.moduleSpecifier.text);if(ts.isCallExpression(n)&&n.expression.kind===ts.SyntaxKind.ImportKeyword&&n.arguments[0]&&ts.isStringLiteral(n.arguments[0]))imports.push(n.arguments[0].text);ts.forEachChild(n,visit);}visit(tree);
 edges[path]=imports.filter(p=>p.startsWith('.')).map(p=>posix.normalize(posix.join(posix.dirname(path),p.replace(/\?raw$/,'')))).map(p=>files.includes(p+'.ts')?p+'.ts':p);
 for(const p of imports.filter(p=>!p.startsWith('.')))external.add(p);
}
const reachable=new Set();function visit(p){if(reachable.has(p))return;reachable.add(p);for(const child of edges[p]??[])visit(child);}visit('src/main.ts');
const unreachable=files.filter(p=>!reachable.has(p));await writeFile('docs/audit/imports.json',JSON.stringify({entry:'src/main.ts',external:[...external],unreachable,edges},null,2));console.log(JSON.stringify({modules:files.length,unreachable,external:[...external]}));

import {createHash} from 'node:crypto';
import {readdir,readFile,writeFile,copyFile} from 'node:fs/promises';
import {join} from 'node:path';

// Run after trim-dist has removed unused artwork. No asset prefetching.
export async function buildMediaCache(root) {
  const files = {};
  async function walk(dir) {
    for (const entry of await readdir(join(root,dir),{withFileTypes:true})) {
      const path = dir + entry.name;
      if (entry.isDirectory() && path !== 'source') await walk(path+'/');
      if (!entry.isFile() || !/\.(webp|png|jpe?g|avif|gif|svg|ogg|wav|mp3|m4a|aac|opus|webm|mp4)$/i.test(path)) continue;
      const bytes = await readFile(join(root,path));
      files[path.split('/').map(encodeURIComponent).join('/')] =
        createHash('sha256').update(bytes).digest('hex');
    }
  }
  await walk('');
  await writeFile(join(root,'media-index.json'),JSON.stringify(files));
  for (const name of ['media-worker.js','media-register.js'])
    await copyFile(new URL(name,import.meta.url),join(root,name));
  const index = join(root,'index.html');
  const html = await readFile(index,'utf8');
  if (!html.includes('src="./media-register.js"'))
    await writeFile(index,html.replace('</head>','<script defer src="./media-register.js"></script></head>'));
  return (await Promise.all(['media-index.json','media-worker.js','media-register.js','index.html']
    .map(async name=>(await readFile(join(root,name))).length))).reduce((a,b)=>a+b,0)-Buffer.byteLength(html);
}

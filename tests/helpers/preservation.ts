import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

/** Git checks out text as CRLF on Windows; artistic binary files stay byte exact. */
export function preservedContentHashes(path:string):readonly string[]{
 const bytes=readFileSync(path);
 const candidates:(Buffer|string)[]=[bytes];
 if(/\.(ts|json|css|md|html)$/i.test(path)){
  const lf=bytes.toString('utf8').replace(/\r\n/g,'\n');
  candidates.push(lf,lf.replace(/\n/g,'\r\n'));
 }
 return [...new Set(candidates.map(content=>createHash('sha256').update(content).digest('hex')))];
}

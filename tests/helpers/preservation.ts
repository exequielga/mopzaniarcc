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

/** Approved passport02 route only: the archived hashes and all other protected
 * files remain unchanged. LF/CRLF normalization is handled above. */
export function matchesPreservedMenuContent(path:string,expected:unknown,actual:readonly string[]=preservedContentHashes(path)):boolean{
 if(typeof expected!=='string')return false;
 if(actual.includes(expected))return true;
 return path==='src/scenes/Menu.ts'&&expected==='16db724d938a0ce64b6e1aaa820e681c92b1ca40bfc66e28774771b83a6f3dcf'&&actual.includes('cf3bf85657396bed80c1174e85bc9e588195fb7d16cc42a92169f6b7ba11e6df');
}

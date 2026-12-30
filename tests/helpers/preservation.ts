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

/** Exact accepted menu revisions only: the archived hashes and other protected
 * files remain unchanged. LF/CRLF normalization is handled above. */
export function matchesPreservedMenuContent(path:string,expected:unknown,actual:readonly string[]=preservedContentHashes(path)):boolean{
 if(typeof expected!=='string')return false;
 if(actual.includes(expected))return true;
 // Exact accepted 05-F content from commit 8f6664a, predating 05-I. Keep
 // archived snapshots intact; never accept an arbitrary current-file digest.
 const accepted:Record<string,{historical:string;hashes:readonly string[]}>= {
  // P01.07 changes audio loading only. Keep the archived menu and every other asset pinned.
  'src/menu/assets.ts':{historical:'a7e5da11e75a1c8d5d49d1eff418699237d9f87ce76b77ff6617ba9034c77458',hashes:['eb41e1407949dacb22113ca47463b4f0bea85452d21668558359ec3c97dd5cb0']},
  //06-A explicitly authorizes the new mode route and exhibition entry. Keep
  // the historic digests and reject every other unreviewed current revision.
  'src/scenes/Menu.ts':{historical:'16db724d938a0ce64b6e1aaa820e681c92b1ca40bfc66e28774771b83a6f3dcf',hashes:['cf3bf85657396bed80c1174e85bc9e588195fb7d16cc42a92169f6b7ba11e6df','4b8203d793c289f364884bcccbbb7e69865d05468f0c5ab5f8ecc7d73ce3dfda','c364d1e1c7800915fceb0708dedffd4552eb9950812c6562f089015c5033512a']},
  'public/assets/menu42a/audio.json':{historical:'4323c9a5e2e5874d5280648345dc31cdbfa4a408f3fa40c9b7366a9553a7e8ad',hashes:['d15ba8cf7c4d2ebacf838093e6198e25437b0c88a657c42eb73db22236be38dd']},
  'src/menu/MenuWorld.ts':{historical:'ae9768b94d01c6838dcd0259817af331ed7166f4757d63401ddad27ad195fbda',hashes:['cd76504994397a3aa41ac0c911eb537cdba8134b678590977f6523dcd6b5d83e']},
 };
 const release=accepted[path];return release?.historical===expected&&release.hashes.some(hash=>actual.includes(hash));
}

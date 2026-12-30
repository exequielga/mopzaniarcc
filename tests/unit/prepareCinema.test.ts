import {describe, expect, it} from 'vitest';
import {createHash} from 'node:crypto';
import {prepareCinema} from '../../src/bridge42b/PrepareCinema';

const data = (index:number) => new Uint8Array([index]).buffer;
const frames = Array.from({length:12}, (_, i) => ({
  id:String(i), path:String(i), sha256:createHash('sha256').update(new Uint8Array(data(i))).digest('hex'),
  holdMs:100, stage:0, label:'prueba', complete:false
}));
function makeCache(){
  const values = new Map<string,ArrayBuffer>();
  return {values, get:(key:string)=>values.get(key), add:(key:string,b:ArrayBuffer)=>values.set(key,b),
    remove:(key:string)=>values.delete(key)};
}
describe('P01.02 preparación de la obra',()=>{
  it('limita la concurrencia, conserva posiciones y reutiliza bytes verificados',async()=>{
    const cache=makeCache(), results:ArrayBuffer[]=[];
    let active=0, peak=0, requests=0;
    const read=async(path:string)=>{
      requests++; peak=Math.max(peak,++active);
      await new Promise(resolve=>setTimeout(resolve, Number(path)%3));
      active--; return data(Number(path));
    };
    for(let run=0;run<2;run++)await prepareCinema(frames,cache,new AbortController(),(i,b)=>results[i]=b,read);
    expect(peak).toBe(4);expect(requests).toBe(frames.length);
    expect(results.map(b=>new Uint8Array(b)[0])).toEqual(frames.map((_,i)=>i));
  });
  it('descarta respuestas tardías al salir',async()=>{
    const cache=makeCache(), owner=new AbortController(), published:number[]=[];
    const job=prepareCinema(frames,cache,owner,i=>published.push(i),async path=>data(+path));
    owner.abort();await job;expect(cache.values.size).toBe(0);expect(published).toEqual([]);
  });
  it('rechaza lo corrupto, cancela las demás descargas y permite recuperar la obra',async()=>{
    const cache=makeCache(), owner=new AbortController();
    await expect(prepareCinema(frames,cache,owner,()=>{},async()=>data(255))).rejects.toThrow('verificada');
    expect(owner.signal.aborted).toBe(true);expect(cache.values.size).toBe(0);
    await prepareCinema(frames,cache,new AbortController(),()=>{},async path=>data(+path));
    expect(cache.values.size).toBe(frames.length);
  });
});

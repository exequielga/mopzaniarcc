import {afterEach,expect,it,vi} from 'vitest';
import {DownloadError,retryResource} from '../../src/loading/ResourceRetry';
import {prepareCinema} from '../../src/bridge42b/PrepareCinema';
import {createHash} from 'node:crypto';

afterEach(()=>{vi.useRealTimers();});

it('reintenta únicamente el fotograma fallido y conserva el orden de destino',async()=>{
 const frames=Array.from({length:6},(_,i)=>({id:String(i),path:String(i),stage:0,
  label:'test',holdMs:200,complete:i===5,sha256:createHash('sha256').update(new Uint8Array([i])).digest('hex')}));
 const calls=Array(6).fill(0), result:number[]=[];
 await prepareCinema(frames,{get:()=>undefined,add:()=>{},remove:()=>{}},new AbortController(),
  (i,b)=>result[i]=new Uint8Array(b)[0]!,async path=>{
   if(++calls[+path]===1&&path==='2')throw new DownloadError(path,503);
   return new Uint8Array([+path]).buffer;
  });
 expect(calls).toEqual([1,1,2,1,1,1]);
 expect(result).toEqual([0,1,2,3,4,5]);
});

it('limita a tres intentos y termina aunque persista el fallo',async()=>{
 vi.useFakeTimers();
 const read=vi.fn(async()=>{throw new DownloadError('asset',502);});
 const check=expect(retryResource(new AbortController().signal,read)).rejects.toThrow('502');
 await vi.runAllTimersAsync();
 await check;
 expect(read).toHaveBeenCalledTimes(3);
});

it('no reintenta un archivo inexistente',async()=>{
 const read=vi.fn(async()=>{throw new DownloadError('asset',404);});
 await expect(retryResource(new AbortController().signal,read)).rejects.toThrow('404');
 expect(read).toHaveBeenCalledTimes(1);
});

it('cancela la espera al abandonar la misión',async()=>{
 vi.useFakeTimers();
 const owner=new AbortController();
 const read=vi.fn(async()=>{throw new DownloadError('offline');});
 const check=expect(retryResource(owner.signal,read)).rejects.toMatchObject({name:'AbortError'});
 await vi.advanceTimersByTimeAsync(100);
 owner.abort();
 await check;
 expect(read).toHaveBeenCalledTimes(1);
 expect(vi.getTimerCount()).toBe(0);
});

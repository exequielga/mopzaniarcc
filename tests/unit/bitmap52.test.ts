import{describe,it,expect}from'vitest';
import{BitmapWindow}from'../../src/animation/BitmapWindow';
const drawing=()=>({width:100,height:100,closes:0,close(){this.closes++;}});
describe('bounded whole-scene decode window',()=>{
 it('prepares upcoming drawings and final, then retires past bitmaps',async()=>{
  const made=new Map<number,ReturnType<typeof drawing>>();const window=new BitmapWindow(10,40000,async index=>{const b=drawing();made.set(index,b);return b;},{ahead:3,budgetBytes:240000});
  await window.setWindow(0);expect(window.diagnostics().resident).toBe(5);expect(window.get(3)).toBe(made.get(3));expect(window.get(9)).toBeDefined();
  await window.setWindow(2);expect(made.get(0)!.closes).toBe(1);expect(made.get(1)!.closes).toBe(1);expect(window.diagnostics().peakReservedRGBABytes).toBeLessThanOrEqual(240000);
  window.destroy();expect([...made.values()].every(b=>b.closes===1)).toBe(true);
 });
 it('counts in-flight reservations and closes work that resolves after cancellation',async()=>{
  const pending:{index:number;resolve:(b:ReturnType<typeof drawing>)=>void}[]=[];
  const window=new BitmapWindow(12,40000,index=>new Promise(resolve=>pending.push({index,resolve})),{ahead:4,budgetBytes:240000,concurrency:2});
  const preparing=window.setWindow(0);const rejected=expect(preparing).rejects.toThrow();await Promise.resolve();expect(pending).toHaveLength(2);window.destroy();const a=drawing(),b=drawing();pending[0]!.resolve(a);pending[1]!.resolve(b);await rejected;await new Promise(resolve=>setTimeout(resolve,0));expect(a.closes).toBe(1);expect(b.closes).toBe(1);expect(window.diagnostics().resident).toBe(0);expect(window.diagnostics().inFlight).toBe(0);
 });
 it('adapts look-ahead to a strict budget without changing drawing resolution',async()=>{
  const window=new BitmapWindow(20,40000,async()=>drawing(),{ahead:4,budgetBytes:120000});expect(window.ahead).toBe(1);await window.setWindow(0);expect(window.diagnostics().residentRGBABytes).toBe(120000);window.destroy();
  expect(()=>new BitmapWindow(20,40000,async()=>drawing(),{budgetBytes:79999})).toThrow();
 });
 it('propagates corrupt decodes and does not turn them into ready pictures',async()=>{
  const window=new BitmapWindow(10,40000,async index=>{if(index===1)throw Error('Corrupt drawing');return drawing();});await expect(window.setWindow(0)).rejects.toThrow('Corrupt drawing');expect(window.get(1)).toBeUndefined();window.destroy();
 });
});

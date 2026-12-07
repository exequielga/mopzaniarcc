import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {resultArtPlan,resultIdleFrame,RESULT_CREW} from '../../src/artistic/ResultArtModel';
const manifest=JSON.parse(readFileSync('public/assets/bridge42b/manifest.json','utf8'));
describe('artistic05: honest complete-frame results',()=>{
 it('successful works celebrate once and settle in the existing final complete drawing',()=>{expect(resultArtPlan(true,false,false)).toEqual({state:'trophy',clip:'celebrate',settle:true,frame:null});expect(resultArtPlan(true,true,false).state).toBe('record-celebration');expect(manifest.clips.celebrate.frames).toHaveLength(16);expect(manifest.clips.celebrate.repeat).toBe(0);});
 it('an incomplete work never plays a victory clip even with a record',()=>{expect(resultArtPlan(false,true,false)).toEqual({state:'encourage',clip:'idle',settle:false,frame:null});});
 it('reduced motion selects a fixed complete pose',()=>{expect(resultArtPlan(true,true,true).frame).toBe('last');expect(resultArtPlan(false,false,true).frame).toBe('first');});
 it('stationary crew use the original idle clip at its native cadence',()=>{expect([0,249,250,500,750,1000].map(t=>resultIdleFrame(t,4,4,false))).toEqual([0,0,1,2,3,0]);expect(resultIdleFrame(5000,4,4,true)).toBe(0);expect(RESULT_CREW.c).toEqual([80,816]);});
 it('does not change the protected catch rate or complete drawings',()=>{expect(manifest.clips.catch.fps).toBe(30);expect(manifest.clips.catch.frames).toHaveLength(12);expect(()=>resultIdleFrame(0,0,4,false)).toThrow();});
});

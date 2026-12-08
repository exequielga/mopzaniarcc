/** The two combo rewards have their own assets, never reuse errors or old jingles. */
export const COMBO_AUDIO_IDS=['combo','super-combo'] as const;
export type ComboAudioId=typeof COMBO_AUDIO_IDS[number];
export function comboAudioKey(id:ComboAudioId):string{return `reward-sfx-${id}`;}
export function comboRewardKey(event:string):string|undefined{
 return event==='combo'||event==='super-combo'?comboAudioKey(event):undefined;
}
/** If a reward cannot load, keep the familiar correct capture; never use the old combo. */
export function resolveComboReward(event:string,exists:(key:string)=>boolean):string|undefined{
 const key=comboRewardKey(event);if(!key)return undefined;
 return exists(key)?key:exists('pro-sfx-correct')?'pro-sfx-correct':undefined;
}
export function playCaptureStamp(categoryCompleted:boolean,combo:boolean):boolean{return categoryCompleted&&!combo;}

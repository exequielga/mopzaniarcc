import type {GameplayConfig}from'./types';
export const DIFFICULTIES=['explorador','constructor','experto']as const;
export type DifficultyId=typeof DIFFICULTIES[number];
export function difficultyId(value:unknown):DifficultyId{return(DIFFICULTIES as readonly unknown[]).includes(value)?value as DifficultyId:'constructor';}
export function difficultyConfig(base:GameplayConfig,id:DifficultyId):GameplayConfig{
 const result={...base,targets:{...base.targets},comboThresholds:[...base.comboThresholds]};
 if(id==='explorador')Object.assign(result,{spawnStartMs:1200,spawnEndMs:780,fallSpeedStart:180,fallSpeedEnd:310,badProbability:.15});
 if(id==='experto')Object.assign(result,{spawnStartMs:1000,spawnEndMs:600,fallSpeedStart:220,fallSpeedEnd:390,badProbability:.27});
 return result;
}

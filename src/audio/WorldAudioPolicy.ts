/** Semantic routing for recordings; independent of music and arcade effects. */
export const WORLD_AUDIO_IDS=['river','countryside','faucet','excavator','diesel-start','road-pass','car-drive','airliner','crane'] as const;
export type WorldAudioId=typeof WORLD_AUDIO_IDS[number];
export type WorldAmbience='river'|'countryside'|'faucet';
export type WorldCue=Exclude<WorldAudioId,WorldAmbience>;
export type Environment='bridge'|'road'|'airport'|'water';
export function worldKey(id:WorldAudioId):string{return `world-sfx-${id}`;}
export function initialAmbience(phase:string|undefined):WorldAmbience|undefined{
 return phase==='game-bridge'?'river':phase==='game-road'||phase==='game-water'?'countryside':undefined;
}
export function stageCue(environment:Environment,stage:number):WorldCue|undefined{
 if(stage===1)return 'excavator';
 if((environment==='bridge'||environment==='airport')&&stage===3)return 'crane';
 return undefined; // No guessed engine sounds for paving, final paint or inspection.
}
export function operationCue(environment:Environment,phase:string):WorldCue|undefined{
 if(environment==='airport')return phase==='accelerating'?'airliner':undefined;
 if(environment==='road')return phase==='road-bus-departing'?'road-pass':phase==='road-car-departing'?'car-drive':undefined;
 return undefined;
}
export function operationStops(environment:Environment,phase:string):boolean{
 return environment==='airport'?phase==='departed':environment==='road'&&/^road-.+-arriving$/.test(phase);
}
export type PhysicalChannel='construction'|'aircraft'|'road-bus'|'road-car';
export function operationChannel(environment:Environment,phase:string):PhysicalChannel|undefined{
 if(environment==='airport')return 'aircraft';
 if(environment==='road')return phase.startsWith('road-bus-')?'road-bus':phase.startsWith('road-car-')?'road-car':undefined;
 return undefined;
}
export const WORLD_GAIN:Readonly<Record<WorldAudioId,number>>={river:.085,countryside:.075,faucet:.24,excavator:.30,'diesel-start':.28,'road-pass':.32,'car-drive':.27,airliner:.37,crane:.26};

import Phaser from 'phaser';

/** Read-only, scene-local evidence. Never exposes game objects or mutation callbacks. */
export function worldSnapshot(scene:Phaser.Scene):unknown{
 const objects:unknown[]=[];
 const visit=(object:Phaser.GameObjects.GameObject,path:string):void=>{
  const item=object as Phaser.GameObjects.GameObject&Partial<{x:number;y:number;scaleX:number;scaleY:number;rotation:number;alpha:number;visible:boolean;originX:number;originY:number;frame:Phaser.Textures.Frame;tilePositionX:number;tilePositionY:number}>;
  objects.push({path,type:item.type,x:item.x,y:item.y,scaleX:item.scaleX,scaleY:item.scaleY,rotation:item.rotation,alpha:item.alpha,visible:item.visible,originX:item.originX,originY:item.originY,frame:item.frame?.name,tileX:item.tilePositionX,tileY:item.tilePositionY});
  if(object instanceof Phaser.GameObjects.Container)object.list.forEach((child,i)=>visit(child,`${path}.${i}`));
  if(object instanceof Phaser.GameObjects.Particles.ParticleEmitter){const particles:unknown[]=[];object.forEachAlive((p:Phaser.GameObjects.Particles.Particle)=>particles.push({x:p.x,y:p.y,life:p.lifeCurrent,scaleX:p.scaleX,scaleY:p.scaleY,rotation:p.rotation,alpha:p.alpha}),null);objects.push({path:`${path}.particles`,particles});}
 };
 scene.children.list.forEach((object,i)=>visit(object,String(i)));
 return{objects,sceneTime:scene.time.now,tweens:scene.tweens.getTweens().map(t=>({elapsed:t.elapsed,totalElapsed:t.totalElapsed,paused:t.isPaused()}))};
}

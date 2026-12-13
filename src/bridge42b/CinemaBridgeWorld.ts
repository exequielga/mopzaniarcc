import Phaser from 'phaser';
import type {MissionWorld} from '../world/MissionWorld';
import {preferences} from '../settings';
import {registerBridge,bridgeManifest} from './assets';
import {HERO_GEOMETRY} from './HeroGeometry';
import {sampleWorkerC,crewManifest} from './Crew';
import {RESULT_CREW,resultIdleFrame} from '../artistic/ResultArtModel';
import {STAGING_TARGETS,stagingPose} from './CrewStaging';
import {WholeSceneCinema} from './WholeSceneCinema';
import {contactDepth,worksiteOverview} from '../artistic/WorksitePolishModel';
import {LivingWorld} from '../world/living/LivingWorld';

export interface IllustratedWorksiteConfig {readonly environment:'bridge'|'airport'|'road'|'water';readonly backgroundKey:string;readonly standaloneMachinery?:boolean;readonly initialMachines?:{readonly excavator:readonly[number,number,number];readonly truck:readonly[number,number,number];readonly hideAtStage:number}}

/** Complete scene film with independent complete actors; no bridge parts. */
export class CinemaBridgeWorld implements MissionWorld {
 readonly view:WholeSceneCinema;
 readonly shadow:Phaser.GameObjects.Image;
 private elapsed=0;private destroyed=false;private cinemaStarted=false;private lastVisualStage=-1;
 private readonly truck:Phaser.GameObjects.Sprite;
 private readonly excavator:Phaser.GameObjects.Sprite;
 private readonly man:Phaser.GameObjects.Sprite;
 private readonly woman:Phaser.GameObjects.Sprite;
 private readonly walker:Phaser.GameObjects.Sprite;
 private readonly manShadow:Phaser.GameObjects.Image;
 private readonly womanShadow:Phaser.GameObjects.Image;
 private readonly walkerShadow:Phaser.GameObjects.Image;
 private readonly machineShadow:Phaser.GameObjects.Image;
 private readonly truckShadow:Phaser.GameObjects.Image;
 private readonly living:LivingWorld;
 private arcadeTransition=false;
 get livingAccents(){return this.living.accents;}
 private motionReduced=preferences.reducedMotion;
 private stagingAt=0;private stagingStarts:{a:number;b:number;c:number}|undefined;
 private excavationRestAt:number|undefined;
 private readonly arrived=new Set<'a'|'b'>();
 private workerCState=sampleWorkerC(0);private lastOperation:string|undefined;
 private readonly background:Phaser.GameObjects.Image;private overview=false;private overviewAt=0;
 private overviewCrew:Readonly<Record<'a'|'b'|'c',readonly[number,number]>>=RESULT_CREW;
 constructor(private readonly scene:Phaser.Scene,raw:unknown,private readonly config:IllustratedWorksiteConfig={environment:'bridge',backgroundKey:'bridge42-background'}){
  registerBridge(scene);
  this.background=scene.add.image(960,540,config.backgroundKey).setDisplaySize(1920,1080).setDepth(0).setName((config.environment==='water'?'water45':config.environment==='road'?'road44':config.environment==='bridge'?'bridge42':'airport43')+'-landscape');
  this.view=new WholeSceneCinema(scene,raw,frame=>{
   if(frame.stage!==this.lastVisualStage){this.lastVisualStage=frame.stage;scene.events.emit('bridge-cinema-stage',frame.stage);}
   if(frame.operation!==this.lastOperation){this.lastOperation=frame.operation;if(frame.operation)scene.events.emit('cinema-operation',frame.operation);}
  },(frame,index)=>{
   // The original paintings already contain the construction activity. Do not
   // leave independent insects, water sprites or machinery on top of them.
   if(index===0)this.cinemaStarted=true;
   if(frame.stage>=(config.initialMachines?.hideAtStage??0)){this.excavator.setVisible(false);this.truck.setVisible(false);this.machineShadow.setVisible(false);this.truckShadow.setVisible(false);}
  });
  const entity=(x:number,y:number,page:string,frame:string,width:number,depth:number,baseline?:number):Phaser.GameObjects.Sprite=>{
   const s=scene.add.sprite(x,y,page,frame).setDepth(depth);s.setOrigin(.5,baseline===undefined?1:baseline/s.height);s.setScale(width/s.width);return s;
  };
  const shadow=(x:number,y:number,w:number,depth:number,alpha=.6):Phaser.GameObjects.Image=>scene.add.image(x,y,'bridge42-environment','environment-11').setDisplaySize(w,w*.19).setAlpha(alpha).setDepth(depth);
  const e=config.initialMachines?.excavator??[1675,730,345],t=config.initialMachines?.truck??[1560,545,245];
  this.excavator=entity(e[0],e[1],'bridge42-excavator','excavator-00',e[2],10,490).setName('bridge42-whole-excavator');
  this.truck=entity(t[0],t[1],'bridge42-truck','truck-00',t[2],8,300).setName('bridge42-whole-truck');
  const a=preferences.reducedMotion?STAGING_TARGETS.a:{x:1300,y:780},b=preferences.reducedMotion?STAGING_TARGETS.b:{x:1395,y:787};
  this.man=entity(a.x,a.y,'bridge42-workers','workers-00',178,12,365).play('bridge42-worker-man').setName('bridge42-professional-plan');
  this.woman=entity(b.x,b.y,'bridge42-workers','workers-06',178,12,365).play('bridge42-worker-woman').setName('bridge42-professional-conversation');
  if(preferences.reducedMotion)this.workerCState={...this.workerCState,...STAGING_TARGETS.c};
  const c=this.workerCState;
  this.walker=entity(c.x,c.y,c.page,c.frame,165,12,365).setName('bridge42-professional-walking');
  this.shadow=shadow(960,HERO_GEOMETRY.groundY,HERO_GEOMETRY.shadowWidth,19);
  this.manShadow=shadow(a.x,a.y,87,11);this.womanShadow=shadow(b.x,b.y,87,11);this.walkerShadow=shadow(c.x,c.y,85,11);
  this.machineShadow=shadow(e[0]+e[2]*75/345,e[1]+2,e[2]*235/345,9).setName('worksite-excavator-shadow');
  this.truckShadow=shadow(t[0],t[1]+1,t[2]*.72,7,.38).setName('worksite-truck-shadow');
  if(config.standaloneMachinery===false){this.excavator.setVisible(false);this.truck.setVisible(false);this.machineShadow.setVisible(false);this.truckShadow.setVisible(false);}
  this.living=new LivingWorld(scene,config.environment,config.backgroundKey,preferences.reducedMotion,this.background);
  if(preferences.reducedMotion)for(const actor of [this.man,this.woman])actor.anims.pause();
  this.alignCrew();
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN,this.destroy,this);
 }
 private alignCrew():void{
  for(const [actor,shade]of [[this.man,this.manShadow],[this.woman,this.womanShadow],[this.walker,this.walkerShadow]] as const){
   const depth=contactDepth(actor.y);actor.setDepth(depth);shade.setPosition(actor.x,actor.y).setDepth(depth-.001).setVisible(actor.visible);
  }
 }
 private syncMotion():void{
  if(this.motionReduced===preferences.reducedMotion)return;
  this.motionReduced=preferences.reducedMotion;
  for(const actor of [this.man,this.woman]){
   if(this.motionReduced)actor.anims.pause();else if(actor.visible)actor.anims.resume();
  }
 }
 prepareConstruction():void{
  if(this.stagingStarts||preferences.reducedMotion)return;
  this.stagingAt=this.elapsed;this.stagingStarts={a:this.man.x,b:this.woman.x,c:this.walker.x};this.man.anims.stop();this.woman.anims.stop();
  const phase=this.elapsed%6800;this.excavationRestAt=phase<4800?this.elapsed+4800-phase:this.elapsed;
 }
 protected setCeremonyCrew(celebrating:boolean):void{
  // Existing complete conversation/recognition poses, naturally offset clips.
  if(celebrating&&!preferences.reducedMotion){this.man.play('bridge42-worker-man',true);this.woman.play('bridge42-worker-woman',true);}
 }
 /** Bridge now shares the established full-work results composition. */
 presentResults(hero:Phaser.GameObjects.Sprite):void{
  if(this.config.environment!=='bridge'||this.overview||!this.view.complete)return;
  this.presentResultsOverview(hero,'¡Dos orillas conectadas!');
 }
 /** Preserve the final full-stage composition and all inaugural actor anchors. */
 presentArcadeTransition(_hero:Phaser.GameObjects.Sprite):void{
  if(this.overview||!this.view.complete)throw new Error('La transición arcade requiere el encuadre completo de la obra terminada');
  this.arcadeTransition=true;
  this.living.setPresentation(this.view.artwork,'arcade-transition');
  this.scene.events.emit('ambient-profile','arcade-transition');
 }
 presentResultsOverview(hero:Phaser.GameObjects.Sprite,caption:string,crew:Readonly<Record<'a'|'b'|'c',readonly[number,number]>>=RESULT_CREW):{scale:number;offset:readonly[number,number]}{
  this.overviewCrew=crew;
  const layout=worksiteOverview(480,335,960,540);
  this.view.presentOverview(layout.x,layout.y,layout.width,layout.height,caption);
  this.overview=true;this.overviewAt=this.elapsed;this.background.setVisible(false);
  this.truckShadow.setVisible(false);this.machineShadow.setVisible(false);
  for(const [role,actor,shade,clip] of [['a',this.man,this.manShadow,'worker-man'],['b',this.woman,this.womanShadow,'worker-woman']] as const){
   const p=this.overviewCrew[role],c=bridgeManifest.clips[clip]!;actor.anims.stop();actor.setPosition(...p).setTexture(c.page,c.frames[0]!);shade.setPosition(...p);
   if(!preferences.reducedMotion)actor.play('bridge42-'+clip);
  }
  this.settleOverviewCrew();this.alignCrew();
  this.scene.cameras.main.setViewport(0,0,960,1080).setScroll(0,0);hero.setScrollFactor(0);this.shadow.setScrollFactor(0);
  this.living.setPresentation(this.view.artwork,'results');
  // Vehicle anchors are in 1920x1080 world coordinates, not native image pixels.
  return {scale:layout.scale,offset:layout.offset};
 }
 private settleOverviewCrew():void{
  const p=this.overviewCrew.c,c=crewManifest.clips.idle!;
  const frame=c.frames[resultIdleFrame(this.elapsed-this.overviewAt,c.fps,c.frames.length,preferences.reducedMotion)]!;
  this.walker.setPosition(...p);if(this.walker.texture.key!==c.page||this.walker.frame.name!==frame)this.walker.setTexture(c.page,frame);
  this.walkerShadow.setPosition(...p);this.workerCState={x:p[0],y:p[1],page:c.page,frame,clip:'idle'};
 }
 private stageCrew():void{
  const from=this.stagingStarts;if(!from)return;const time=this.elapsed-this.stagingAt;
  for(const [role,actor,shadow]of [['a',this.man,this.manShadow],['b',this.woman,this.womanShadow],['c',this.walker,this.walkerShadow]] as const){
   const p=stagingPose(role,time,from[role]);actor.setPosition(p.x,p.y);shadow.setPosition(p.x,p.y);
   if(role==='c'){actor.setTexture(p.page,p.frame);this.workerCState={x:p.x,y:p.y,page:p.page,frame:p.frame,clip:p.walking?'walk-left':'staging-turn-or-idle'};}
   else if(p.walking)actor.setTexture(p.page,p.frame);
   else if(!this.arrived.has(role)){this.arrived.add(role);actor.setTexture(p.page,p.frame).play(role==='a'?'bridge42-worker-man':'bridge42-worker-woman');}
  }
 }
 update(delta:number):void{
  this.elapsed+=delta;this.syncMotion();
  const source=this.view.artwork.visible?this.view.artwork:this.background;
  const profile=this.overview?'results':this.arcadeTransition?'arcade-transition':this.view.complete?((this as MissionWorld).readyForVictory?'celebration':'ceremony'):this.cinemaStarted?'construction':this.stagingStarts?'validation':'collection';
  this.living.setPresentation(source,profile);this.living.update(delta,this.shadow.x,preferences.reducedMotion);
  if(this.overview){this.settleOverviewCrew();this.alignCrew();this.scene.registry.set('ambient-time',this.elapsed);return;}
  if(!preferences.reducedMotion){
   if(!this.cinemaStarted&&this.config.standaloneMachinery!==false){const phase=this.elapsed%6800,index=this.excavationRestAt!==undefined&&this.elapsed>=this.excavationRestAt?0:phase<4800?Math.min(11,Math.floor(phase/400)):0;this.excavator.setFrame(`excavator-${String(index).padStart(2,'0')}`);}
   if(this.stagingStarts)this.stageCrew();
   else{this.workerCState=sampleWorkerC(this.elapsed);const c=this.workerCState;this.walker.setTexture(c.page,c.frame).setPosition(c.x,c.y);this.walkerShadow.setPosition(c.x,c.y);}
  }
  this.alignCrew();this.scene.registry.set('ambient-time',this.elapsed);
 }
 construction(time:number):void{this.view.construct(time);}
 setPaused(value:boolean):void{this.view.setPaused(value);this.living.setPaused(value);}
 diagnostics():{environment:string;layers:number;components:number;cinema:Record<string,unknown>;worksite:Record<string,unknown>}{
  const polish={crewGrounded:true,ambientVisible:this.living.visibleCount,livingWorld:this.living.diagnostics(),truckShadowVisible:this.truckShadow.visible,excavatorShadowVisible:this.machineShadow.visible};
  if(this.config.environment!=='bridge')return{environment:this.config.environment,layers:8,components:0,cinema:{...this.view.diagnostics() as Record<string,unknown>,status:'ready',trafficEnabled:false},worksite:{machineryMode:'embedded-whole-scenes',standaloneMachinesVisible:this.excavator.visible||this.truck.visible,workerC:{...this.workerCState},polish}};
  return{environment:'bridge',layers:8,components:0,cinema:{...this.view.diagnostics() as Record<string,unknown>,status:'ready',trafficEnabled:false},worksite:{truckParked:true,truckX:this.truck.x,truckY:this.truck.y,workerC:{...this.workerCState},machineGroundY:this.excavator.y,polish}};
 }
 destroy():void{if(this.destroyed)return;this.destroyed=true;this.scene.events.off(Phaser.Scenes.Events.SHUTDOWN,this.destroy,this);this.living.destroy();this.view.destroy();this.truckShadow.destroy();}
}
export {CinemaBridgeWorld as IllustratedWorksite};

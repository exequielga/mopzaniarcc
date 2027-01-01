import {openGrandVictory} from '../grand-victory/GrandVictoryView';
import {shouldCelebrateGrandVictory} from '../grand-victory/GrandVictoryModel';
import {orientationBlocked} from '../platform/ResponsiveLayoutManager';
import { WholeSceneCinema } from '../bridge42b/WholeSceneCinema';
import { InteractiveConstruction } from '../construction/InteractiveConstruction';
import Phaser from 'phaser';
import { HormigonAnimationController } from '../animation/HormigonAnimationController';
import { GameHUD } from '../components/GameHUD';
import { FallingItem } from '../entities/FallingItem';
import { gameplayConfig } from '../gameplay/config';
import { crossesBasket } from '../gameplay/CollisionSystem';
import { MovementSystem } from '../gameplay/MovementSystem';
import { ScoreSystem } from '../gameplay/ScoreSystem';
import { SessionSystem } from '../gameplay/SessionSystem';
import { SpawnSystem } from '../gameplay/SpawnSystem';
import { isRequirement } from '../gameplay/types';
import type { Basket, GameplayConfig } from '../gameplay/types';
import { AudioSystem } from '../systems/AudioSystem';
import { EffectsSystem } from '../systems/EffectsSystem';
import { ArcadeFeedback } from '../arcade/ArcadeFeedback';
import { capturePointsLabel } from '../arcade/ArcadeFeedbackModel';
import { InputSystem } from '../systems/InputSystem';
import type { MissionWorld } from '../world/MissionWorld';
import type { LivingWorldH2 } from '../artistic/LivingWorldH2';
import {createMissionWorld}from'../world/MissionWorldFactory';
import { ui } from '../ui';
import {playCaptureStamp} from '../audio/ComboAudioPolicy';
import { preferences } from '../settings';
import { MissionSystem } from '../missions/MissionSystem';
import type { MissionConfig } from '../missions/MissionSystem';
import { MissionFlow,freezeResult } from '../missions/MissionFlow';
import type { MissionState } from '../missions/MissionFlow';
import { ConstructionSystem } from '../construction/ConstructionSystem';
import { flyRequirement,missionIntro,missionCountdown,phaseBanner,planning,results } from '../components/MissionPresentation';
import { CATEGORIES } from '../gameplay/types';
import { emitMission } from '../missions/events';
import{PowerUpSystem,isPower}from'../gameplay/PowerUpSystem';
import{RoundEventSystem}from'../gameplay/RoundEventSystem';
import{difficultyConfig,difficultyId}from'../gameplay/DifficultySystem';
import type{DifficultyId}from'../gameplay/DifficultySystem';
import{PowerUpHUD}from'../components/PowerUpHUD';
import{progression}from'../progression/ProgressionSystem';
import{worldSnapshot}from'../diagnostics/worldSnapshot';
import{WorldPauseSystem}from'../systems/WorldPauseSystem';
import{BridgePlayer}from'../bridge42b/BridgePlayer';
import{BridgeHUD}from'../bridge42b/BridgeHUD';
import{BridgePowerHUD}from'../bridge42b/BridgePowerHUD';
import{ReceiptSystem}from'../bridge42b/ReceiptSystem';
import{bridgeSpawnPlan}from'../bridge42b/spawn';
import{bridgeUrl}from'../bridge42b/assets';
import{CollectionLearning}from'../education/CollectionLearning';
import{objectDefinition}from'../education/ObjectCatalog';
import {airportConstruction,airportCopy} from '../airport43/presentation';
import {roadConstruction,roadCopy} from '../road44/presentation';
import {waterConstruction,waterCopy} from '../water45/presentation';
import type {WaterCue} from '../water45/CeremonyDirector';
import type {CeremonyPhase} from '../ceremony/MissionCeremonyModel';
import {arcadeConfig,arcadeSpawnPlan,ARCADE_POWERS} from '../mopzania/ArcadeConfig';
import type {ArcadeSession,GameLaunch} from '../mopzania/ArcadeSession';
import {resolveArcade,ExhibitionIdle,exhibitionSettings,arcadeLeaderboard} from '../mopzania/Exhibition';
import {ArcadeHUD} from '../mopzania/ArcadeHUD';
import {ArcadeStagePresentation} from '../mopzania/ArcadeStagePresentation';
import {EVENT_PRESENTATIONS} from '../arcade/ArcadeEventPresentation';

export class GameScene extends Phaser.Scene {
  private config!: GameplayConfig;
  private world!: MissionWorld;
  private livingWorldH2: LivingWorldH2|undefined;
  private player!: HormigonAnimationController|BridgePlayer;
  private hud!: GameHUD|BridgeHUD;
  private illustrated=false;
  private receipts:ReceiptSystem|undefined;
  private requirementsCompletedAt:number|null=null;
  private inputSystem!: InputSystem;
  private audioSystem!: AudioSystem;
  private effects!: EffectsSystem;
  private arcade:ArcadeFeedback|undefined;
  private learning!:CollectionLearning;
  private movement!: MovementSystem;
  private score!: ScoreSystem;
  private clock!: SessionSystem;
  private spawn!: SpawnSystem;
  private powers=new PowerUpSystem();private roundEvents=new RoundEventSystem();private powerHUD!:PowerUpHUD|BridgePowerHUD;
  private fallClock=0;private difficulty:DifficultyId='constructor';
  private pool: FallingItem[]=[];
  private lastNow=0;
  private countdown=3000;
  private lastCountdown=4;
  private lastSecond=60;
  private pauseSystem!:WorldPauseSystem;
  private get paused():boolean{return this.pauseSystem?.paused??false;}
  private ended=false;
  private requirementsEmitted=false;
  private collected=new Set<number>();
  private collectionLog:{id:number;kind:string;points:number;score:number}[]=[];
  private seed=0;
  private flow=new MissionFlow();
  private mission!:MissionConfig;
  private get missionCopy(){return this.mission.environment==='water'?waterCopy:this.mission.environment==='road'?roadCopy:this.mission.environment==='airport'?airportCopy:undefined;}
  private intro=1500;
  private phaseElapsed=0;
  private build:ConstructionSystem|undefined;
  private interactive:InteractiveConstruction|undefined;
  private stampStarted=false;
  private stampContact=false;
  private priorState:MissionState='COUNTDOWN';
  private lastBasket!: Basket;
  private postRoundTarget:number|undefined;
  private run:ArcadeSession|undefined;
  private stagePresentation:ArcadeStagePresentation|undefined;
  private exhibition=exhibitionSettings();private idle:ExhibitionIdle|undefined;private arcadeLeaving=false;
  private readonly onCinemaStage=(stage:number):void=>{
    if(!this.illustrated||stage<=0||this.paused)return;
    this.audioSystem.constructionSound(this.mission.environment,stage);
  };
  private readonly onAircraftOperation=(phase:string):void=>{this.audioSystem.operationSound(this.mission.environment,phase);};
  private readonly onWaterCue=(cue:WaterCue):void=>{
    if(this.mission.environment!=='water')return;
    if(cue==='opening')this.audioSystem.play('button');
    if(cue==='first-drops')this.audioSystem.setWorldAmbience('faucet');
    if(cue==='celebration')this.audioSystem.transition('victory');
    if(cue==='recognition')this.audioSystem.play('stamp');
  };
  private readonly onWaterStopped=():void=>{if(this.mission.environment==='water')this.audioSystem.setWorldAmbience('countryside');};
  private readonly onCeremonyCue=({phase}:{phase:CeremonyPhase}):void=>{
    if(phase==='opening')this.audioSystem.play('button');
    if(phase==='celebration'){this.audioSystem.transition('victory',180);this.audioSystem.play('inauguration');}
    if(phase==='recognition')this.audioSystem.play('stamp');
  };
  constructor(){super('Game');}
  create(data:GameLaunch={}): void {
    this.cameras.main.setViewport(0,0,1920,1080).setScroll(0,0);
    this.run=resolveArcade(this,data.mode);this.arcadeLeaving=false;this.exhibition=exhibitionSettings();this.idle=undefined;
    this.difficulty=difficultyId(data.difficulty);const params=new URLSearchParams(window.location.search),id=this.run?.missionId??data.missionId??'MISSION_BRIDGE';
    this.mission=params.get('qa')==='1'?MissionSystem.preview(id):MissionSystem.get(id);
    this.illustrated=['MISSION_BRIDGE','MISSION_AIRPORT','MISSION_ROAD','MISSION_WATER'].includes(id);this.receipts=undefined;this.requirementsCompletedAt=null;this.postRoundTarget=undefined;
    this.config=difficultyConfig({...gameplayConfig(this.cache.json.get('gameplay')),targets:{...this.mission.targets}},this.difficulty);
    if(this.run)this.config=arcadeConfig(this.config,this.run.stage);
    this.powers=new PowerUpSystem('replace',220,this.run?ARCADE_POWERS:undefined);this.roundEvents=new RoundEventSystem(this.config.duration*1000);this.fallClock=0;
    this.flow=new MissionFlow();this.flow.advance('MISSION_INTRO');this.intro=1500;this.phaseElapsed=0;this.build=undefined;this.interactive=undefined;this.stampStarted=false;this.stampContact=false;
    const seedParam=new URLSearchParams(window.location.search).get('seed');
    this.seed=seedParam!==null&&Number.isFinite(Number(seedParam))?Number(seedParam):crypto.getRandomValues(new Uint32Array(1))[0]!;
    if(this.run)this.seed=this.run.seed+this.run.stage;
    this.movement=new MovementSystem(this.config);this.score=new ScoreSystem(this.config);
    this.clock=new SessionSystem(this.config.duration*1000);this.spawn=new SpawnSystem(this.config,this.seed,{powerUps:true,...(this.run?{plan:arcadeSpawnPlan(this.config,this.seed,this.run.stage),allowedPowers:ARCADE_POWERS,powerWindows:[this.config.duration*280,this.config.duration*600]}:this.illustrated?{plan:bridgeSpawnPlan(this.config,this.seed)}:{})});
    this.lastNow=performance.now();this.countdown=3000;this.lastCountdown=4;this.lastSecond=60;this.ended=false;this.requirementsEmitted=false;this.collected=new Set();
    this.collectionLog=[];
    this.world=createMissionWorld(this,this.mission);this.world.view.setStage(0);
    this.player=this.illustrated?new BridgePlayer(this,960):new HormigonAnimationController(this,960);
    this.lastBasket=this.player.basket;
    this.livingWorldH2=this.world.livingAccents;
    const record=this.run?(arcadeLeaderboard(this).list()[0]?.score??0):progression().recordFor(this.mission.id,this.difficulty);
    this.hud=this.run?new ArcadeHUD(this,()=>this.setPaused(!this.paused),this.run,record):this.illustrated?new BridgeHUD(this,()=>this.setPaused(!this.paused),this.mission.name,this.missionCopy?.objective):new GameHUD(this,()=>this.setPaused(!this.paused));
    ui.querySelector('.hud-score small')!.textContent=`RÉCORD ${record}`;
    if(!this.illustrated){missionIntro(this.mission);planning(0,this.mission.name);}this.player.request('wave',true);this.powerHUD=this.illustrated?new BridgePowerHUD(this):new PowerUpHUD(this);
    this.audioSystem=new AudioSystem(this,this.mission.environment==='bridge'?'water':'wind',this.illustrated,`game-${this.mission.environment}`);this.audioSystem.start();
    this.events.on('bridge-cinema-stage',this.onCinemaStage);
    this.events.on('cinema-operation',this.onAircraftOperation);
    this.events.on('water-ceremony-cue',this.onWaterCue);
    this.events.on('water-flow-stopped',this.onWaterStopped);
    this.events.on('mission-ceremony-cue',this.onCeremonyCue);
    this.pauseSystem=new WorldPauseSystem(this,this.audioSystem,ui);
    this.effects=new EffectsSystem(this,this.illustrated);
    this.arcade=new ArcadeFeedback(ui,record);
    ui.dataset.registryWork=this.mission.environment;
    this.learning=new CollectionLearning(this,ui,this.mission.environment);
    if(this.illustrated)this.receipts=new ReceiptSystem(this,()=>this.player.basket);
    this.pool=Array.from({length:28},()=>new FallingItem(this,this.illustrated));
    this.inputSystem=new InputSystem(this,()=>this.movement.x,value=>this.setPaused(value));
    if(this.run&&this.exhibition.enabled)this.idle=new ExhibitionIdle(()=>ui.querySelector('#arcade-idle-warning')?.remove());
    this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>this.cleanup());
    if(new URLSearchParams(window.location.search).get('qa')==='1'){
      if(this.run)Object.assign(window,{__MOPZANIA_RUN_QA__:()=>this.run?.snapshot()});
      (window as unknown as {__MOPZANIA_QA__?:()=>unknown}).__MOPZANIA_QA__=()=>({...this.snapshot() as object,camera:{x:this.cameras.main.x,y:this.cameras.main.y,width:this.cameras.main.width,height:this.cameras.main.height,scrollX:this.cameras.main.scrollX,scrollY:this.cameras.main.scrollY},arcadePresentation:this.stagePresentation?.diagnostics(),feedback:this.arcade?.diagnostics(),player:this.player.diagnostics(),requirementsCompletedAt:this.requirementsCompletedAt,contacts:this.receipts?.contacts??[],...(params.get('audit')==='1'?{worldState:worldSnapshot(this),audio:this.audioSystem.diagnostics()}:{}),timing:{intro:this.intro,countdown:this.countdown,lastNow:this.lastNow,now:performance.now(),phaseElapsed:this.phaseElapsed}});
    }
    this.hud.update(this.score,this.clock.remaining,this.config);
  }
  update(): void {
    const now=performance.now(),wallDelta=Math.max(0,now-this.lastNow);this.lastNow=now;
    if(this.paused)return;
    if(this.run&&this.idle&&this.flow.state==='PLAYING'&&!this.ended){
      const elapsed=this.idle.tick(wallDelta,true),limit=this.exhibition.idleSeconds*1000;
      if(elapsed>=limit){this.run.end('inactivity');this.scene.start('Mopzania');return;}
      if(elapsed>=limit-Math.min(10000,limit*.25)&&!ui.querySelector('#arcade-idle-warning')){const warning=document.createElement('p');warning.id='arcade-idle-warning';warning.className='arcade-life-warning';warning.setAttribute('role','alert');warning.textContent='¿SIGUES AHÍ? Presiona un control para continuar.';ui.append(warning);}
    }
    this.effects.update(wallDelta);
    this.world.update(wallDelta);
    this.world.shadow.x=this.player.sprite.x;
    if(this.ended){
      this.arcade?.updateAfterCollection(wallDelta);
      let velocity=0;
      if(this.postRoundTarget!==undefined){
        const target=this.postRoundTarget;this.movement.update(wallDelta,0,target);this.player.sprite.x=this.movement.x;velocity=this.movement.velocity;
        if(Math.abs(this.movement.x-target)<2&&Math.abs(velocity)<45)this.postRoundTarget=undefined;
      }
      this.player.update(wallDelta,velocity);this.world.shadow.x=this.player.sprite.x;this.postRound(wallDelta);return;
    }
    if(this.intro>0){this.intro=Math.max(0,this.intro-wallDelta);this.player.update(wallDelta,0);if(this.intro===0){this.flow.advance('COUNTDOWN');this.showCountdown('3');}return;}
    if(this.countdown>0){
      this.countdown=Math.max(0,this.countdown-wallDelta);
      const number=Math.ceil(this.countdown/1000);
      if(number!==this.lastCountdown){this.lastCountdown=number;this.showCountdown(number===0?'¡VAMOS!':String(number));this.audioSystem.play(number===0?'go':'countdown');}
      this.player.update(wallDelta,0);
      if(this.countdown===0){this.flow.advance('PLAYING');this.run?.begin();this.inputSystem.capture(true);this.hud.start();this.clock.start(now);this.audioSystem.transition(`game-${this.mission.environment}`);}
      return;
    }
    const previousElapsed=this.clock.elapsed,delta=this.clock.tick(now);
    this.fallClock+=this.powers.fallDelta(previousElapsed,this.clock.elapsed);this.powers.update(this.clock.elapsed);
    this.inputSystem.update();
    this.movement.update(delta,this.inputSystem.direction,this.inputSystem.target);
    const previousBasket=this.lastBasket;
    this.player.sprite.x=this.movement.x;
    if(this.player instanceof BridgePlayer){const b=this.player.basket;if(this.pool.some(item=>item.active&&item.physicalY+item.radius>b.y-110&&item.physicalY+item.radius<b.y-20&&Math.abs(item.x-b.x)<b.width/2))this.player.prepareCatch();}
    this.player.update(delta,this.movement.velocity);
    this.world.shadow.x=this.player.sprite.x;
    const roundEvent=this.roundEvents.update(this.clock.elapsed,this.score.requirements,this.config.targets);
    if(roundEvent){this.spawn.event(roundEvent,this.fallClock);if(this.arcade?.event(this.clock.elapsed,roundEvent,roundEvent.missing.map(k=>objectDefinition(k).childName))){const cue=EVENT_PRESENTATIONS[roundEvent.id];if('sound' in cue)this.audioSystem.play(cue.sound);}}
    for(const event of this.spawn.due(this.fallClock)){
      if(event.arrivalAt>this.fallClock+this.powers.projectedFall(this.clock.remaining)-100)continue;
      const item=this.pool.find(value=>!value.active);
      if(item)item.spawn(event);
    }
    const basket=this.player.basket;
    for(const item of this.pool){
      if(!item.active||!item.event)continue;
      item.step(this.fallClock);
      const attraction=this.powers.attraction(item.x,item.physicalY,basket,delta,isRequirement(item.event.kind));item.attract(attraction.x,attraction.y);
      if(crossesBasket(item.previousY,item.physicalY,item.x,item.radius,basket,previousBasket.x,previousBasket.y)){
        const event=item.event;
        const contactX=this.illustrated?Phaser.Math.Clamp(item.x,basket.x-basket.width/2,basket.x+basket.width/2):basket.x;
        this.receipts?.receive(item,basket,String(this.player.sprite.frame.name));
        item.release();
        if(this.collected.has(event.id))continue;
        this.collected.add(event.id);
        const bad=objectDefinition(event.kind).category==='distractor',protectedHit=bad&&this.powers.absorb();
        const priorRequirement=isRequirement(event.kind)?this.score.requirements[event.kind]:0;
        const points=this.score.collect(event.kind,this.powers.multiplier,protectedHit);
        if(isRequirement(event.kind)){
          this.learning.collected(event.kind,this.score.requirements[event.kind]===this.config.targets[event.kind]&&priorRequirement<this.config.targets[event.kind]);
          flyRequirement(CATEGORIES.indexOf(event.kind),contactX,basket.y,this.illustrated?bridgeUrl(event.kind):undefined);
          if(playCaptureStamp(priorRequirement<this.config.targets[event.kind]&&this.score.requirements[event.kind]===this.config.targets[event.kind],this.config.comboThresholds.includes(this.score.streak)))this.audioSystem.play('stamp');
        }
        if(bad&&!protectedHit)this.learning.mistake(event.kind);
        this.collectionLog.push({id:event.id,kind:event.kind,points,score:this.score.score});
        if(this.run){
          this.run.observe(this.score.score,this.score.maxCombo,this.clock.elapsed);this.run.capture(event.id,objectDefinition(event.kind).category);
          if(bad&&!protectedHit)this.arcade?.life(this.clock.elapsed,this.run.lives);
          if(this.run.state==='lost'){this.player.request('hit',true);this.audioSystem.play(objectDefinition(event.kind).sound);this.hud.update(this.score,this.clock.remaining,this.config);this.finish('lives');return;}
        }
        this.arcade?.capture(this.clock.elapsed,{
          points,streak:this.score.streak,multiplier:this.score.multiplier,
          requirement:isRequirement(event.kind),categoryCompleted:isRequirement(event.kind)&&priorRequirement<this.config.targets[event.kind]&&this.score.requirements[event.kind]===this.config.targets[event.kind],
          allComplete:this.score.complete,protectedHit,bad,bonus:isRequirement(event.kind)&&priorRequirement>=this.config.targets[event.kind],
          ...(isRequirement(event.kind)?{categoryIndex:CATEGORIES.indexOf(event.kind)}:{}),
          combo:isRequirement(event.kind)&&this.config.comboThresholds.includes(this.score.streak),
          ...(isPower(event.kind)?{powerLabel:objectDefinition(event.kind).collectMessage}:{})
        });
        if(isPower(event.kind)){this.powers.activate(event.kind,this.clock.elapsed,event.id);this.player.request('powerup-activate');this.audioSystem.play(objectDefinition(event.kind).sound);this.effects.capture(contactX,basket.y,objectDefinition(event.kind).collectMessage,{kind:event.kind,streak:this.score.streak,combo:false,protectedHit:false,bonus:false,bad:false});}
        else if(protectedHit){this.player.request('shield-impact',true);this.powerHUD.shieldImpact(contactX,basket.y-60);this.audioSystem.play('shield-impact');this.effects.capture(contactX,basket.y,'¡ESCUDO PROTECTOR!',{kind:event.kind,streak:this.score.streak,combo:false,protectedHit:true,bonus:false,bad:true});}
        else{
          const combo=isRequirement(event.kind)&&this.config.comboThresholds.includes(this.score.streak);
          this.player.request(bad?'hit':event.kind==='estrella'?'star-catch':combo&&this.score.streak>=10?'super-combo':this.powers.active==='power-magnet'?'magnet-catch':'catch');
          this.audioSystem.play(combo?(this.score.streak>=10?'super-combo':'combo'):objectDefinition(event.kind).sound);
          const bonus=isRequirement(event.kind)&&priorRequirement>=this.config.targets[event.kind];
          this.effects.capture(contactX,basket.y,capturePointsLabel(points,bad,bonus),{kind:event.kind,streak:this.score.streak,combo,protectedHit:false,bonus,bad});
          if(bad&&!preferences.reducedMotion)this.cameras.main.shake(70,.0008);
        }
        if(this.score.complete&&!this.requirementsEmitted){this.requirementsEmitted=true;this.requirementsCompletedAt=this.clock.elapsed;this.events.emit('requirements-complete',{...this.score.requirements});}
      }else if(item.physicalY>1080){this.score.miss(item.event.kind);item.release();}
    }
    this.learning.update(this.clock.elapsed,this.clock.remaining,this.score.requirements,this.config.targets,this.pool);
    const second=Math.ceil(this.clock.remaining/1000);
    this.lastBasket=basket;
    if(second!==this.lastSecond){this.lastSecond=second;if(second<=10&&second>0)this.audioSystem.play('tick',1+(10-second)*.025);this.audioSystem.tension(second<=10);}
    this.hud.update(this.score,this.clock.remaining,this.config);
    if(!this.illustrated)planning(CATEGORIES.reduce((sum,key)=>sum+this.score.requirements[key]/this.config.targets[key],0)/4,this.mission.name);
    this.powerHUD.update(this.powers,this.roundEvents,basket,this.player.sprite.x);
    this.effects.setPower(this.powers.active,this.player.sprite.x,this.powers.remaining);
    this.arcade?.update({now:this.clock.elapsed,remaining:this.clock.remaining,score:this.run?.total??this.score.score,streak:this.score.streak,multiplier:this.score.multiplier,power:this.powers.active,powerRemaining:this.powers.remaining});
    if(this.run){
      this.run.observe(this.score.score,this.score.maxCombo,this.clock.elapsed);
      // Consolidation follows the complete collision batch. A third bad capture
      // in this frame has priority and already returned above.
      if(this.score.complete){this.run.consolidateCollection(true);this.finish();}
      else if(this.clock.state==='finished'){this.run.consolidateCollection(false);this.finish('timeout');}
    }else if(this.clock.state==='finished')this.finish();
  }
  private showCountdown(value:string):void{if(this.hud instanceof BridgeHUD)this.hud.countdown(value);else missionCountdown(value);}
  private setPaused(value: boolean): void {
    if(value===this.paused||(!value&&orientationBlocked()))return;
    if(this.flow.state==='RESULTS'){
      // Keep the result DOM and all awarded progress while orientation/focus
      // suspends the complete scene. Resuming never rebuilds the celebration.
      this.inputSystem.clear();this.inputSystem.setPaused(value);
      this.stagePresentation?.setPaused(value);ui.querySelector('#pause-preview')?.setAttribute('aria-label',value?'Reanudar partida':'Pausar partida');ui.querySelector('#pause-preview')?.setAttribute('aria-pressed',String(value));
      this.world.setPaused?.(value);this.pauseSystem.set(value);
      if(!value)this.lastNow=performance.now();
      return;
    }
    this.inputSystem.clear();
    if(!this.ended){if(value){this.priorState=this.flow.state;this.flow.advance('PAUSED');}else this.flow.advance(this.priorState);}
    this.inputSystem.setPaused(value);this.inputSystem.capture(!value&&!this.ended&&this.flow.state==='PLAYING');if(value)this.movement.velocity=0;
    ui.querySelector('#pause-preview')?.setAttribute('aria-label',value?'Reanudar partida':'Pausar partida');
    ui.querySelector('#pause-preview')?.setAttribute('aria-pressed',String(value));
    this.interactive?.setPaused(value);
    this.world.setPaused?.(value);
    if(value){this.clock.pause(this.lastNow);this.pauseSystem.set(true);this.hud.paused(()=>this.setPaused(false),()=>this.leaveRun(),(music,effects)=>this.audioSystem.volume(music,effects));}
    else{this.lastNow=performance.now();this.clock.resume(this.lastNow);this.pauseSystem.set(false);this.audioSystem.play('resume');this.hud.clearOverlay();ui.querySelector<HTMLButtonElement>('#pause-preview')?.focus();}
  }
  private finish(loss?:'lives'|'timeout'): void {
    if(this.ended)return;this.ended=true;
    if(this.run)this.clock.pause(this.lastNow);
    const result=freezeResult(this.score,this.mission,this.clock.elapsed,this.seed,{powerUpsUsed:this.powers.used,protectedHits:this.powers.protectedHits,events:this.roundEvents.history});
    this.flow.finish(loss?Object.freeze({...result,complete:false}):result);this.phaseElapsed=0;
    this.arcade?.finish(this.clock.elapsed,loss);
    this.powers.clear();this.roundEvents.clear();this.powerHUD.clear();this.effects.clearGameplay();this.movement.velocity=0;
    this.inputSystem.capture(false);
    this.inputSystem.clear();this.pool.forEach(item=>item.release());this.audioSystem.finishRound();this.audioSystem.play('finish');
    this.learning.clear();
    if(!loss&&!this.run)phaseBanner('¡Tiempo!','¡Veamos todo lo que conseguiste!',this.mission.name);else ui.querySelector('#mission-banner')?.remove();
    const home=document.createElement('button');home.id='post-home';home.className='secondary-arcade post-home';home.textContent=this.run?'SALIR DEL DESAFÍO':'SALIR DE LA MISIÓN';home.addEventListener('click',()=>this.leaveRun());ui.append(home);
    if(loss){this.postRoundTarget=undefined;this.player.request(loss==='lives'?'hit':'encourage',true);return;}
    if(this.illustrated){
      if(this.flow.result!.complete)this.world.prepareConstruction?.();
      if(Math.abs(this.player.sprite.x-430)>5){this.postRoundTarget=430;this.player.faceLeft(this.player.sprite.x>430);this.player.request('run-start',true);}
      else this.player.request('tired-idle',true);
    }else{this.tweens.add({targets:this.player.sprite,x:430,duration:preferences.reducedMotion?0:240});this.player.request('tired-idle',true);}
  }
  private enter(state:MissionState,title:string,message:string,animation?:Parameters<HormigonAnimationController['request']>[0]):void{
    if(!this.flow.advance(state))return;this.phaseElapsed=0;
    const registry=state==='REQUIREMENT_VALIDATION'||state==='REGISTRATION_APPROVED';
    phaseBanner(title,message,registry?'Registro MOP · '+this.mission.name:this.mission.name);
    const banner=ui.querySelector<HTMLElement>('#mission-banner');
    banner?.classList.toggle('office-approved',state==='REGISTRATION_APPROVED');
    if(registry&&banner){
      const icon=document.createElement('img');
      icon.src=import.meta.env.BASE_URL+'assets/registro/edificio.webp';
      icon.className='registry-badge';icon.alt='';
      banner.querySelector('span')?.prepend(icon);
    }
    if(this.illustrated)ui.classList.toggle('bridge42-cinema',state==='CONSTRUCTION'||state==='VICTORY');
    emitMission(this,{type:'transition',state});
    if(animation)this.player.request(animation,true);
  }
  private postRound(delta:number):void{
    this.phaseElapsed+=delta;
    if(this.run?.state==='lost'){if(this.phaseElapsed>=1100&&!this.arcadeLeaving){this.arcadeLeaving=true;this.scene.start('Mopzania',{result:true});}return;}
    switch(this.flow.state){
      case 'ROUND_FINISHED':if(this.phaseElapsed>=(this.run?EVENT_PRESENTATIONS['team-complete'].duration:900)&&this.postRoundTarget===undefined){if(this.flow.result!.complete){this.enter('REQUIREMENT_VALIDATION',this.missionCopy?.review[0]??'¡Revisemos tu gran equipo!',this.missionCopy?.review[1]??'Profesionales, experiencia, recursos y documentos.','review-documents');this.audioSystem.play('review');}else this.enter('INCOMPLETE_RESULT','¡Vamos por los requisitos que faltan!','Cada intento te acerca a la próxima gran obra.','encourage');}break;
      case 'REQUIREMENT_VALIDATION':
        if(this.phaseElapsed>=1000&&!this.stampStarted){this.stampStarted=true;this.player.request('approval-stamp',true);}
        if(this.phaseElapsed>=1500&&!this.stampContact){this.stampContact=true;this.audioSystem.play('stamp');emitMission(this,{type:'stamp-contact',x:430,y:880});this.effects.collect(430,880,'¡TODO LISTO!');}
        if(this.phaseElapsed>=2000)this.enter('REGISTRATION_APPROVED',this.missionCopy?.registered[0]??'¡Tu empresa está inscrita!',this.missionCopy?.registered[1]??'El Registro revisó tus requisitos. ¡Ya puedes participar en obras públicas!');break;
      case 'REGISTRATION_APPROVED':if(this.phaseElapsed>=(this.illustrated?1200:800))this.enter('SIMULATED_AWARD','¡Tu equipo ganó el desafío!',this.missionCopy?.selected[1]??'Tu empresa ganó el concurso para construir la obra. ¡Manos a la obra!');break;
      case 'SIMULATED_AWARD':if(this.phaseElapsed>=(this.illustrated?1200:900)){
        if(this.world.view instanceof WholeSceneCinema && !this.world.view.readyForConstruction){
          phaseBanner('Preparando la construcción', 'Verificando las escenas de la obra · '+this.world.view.preparationProgress, this.mission.name);
          break;
        }
        if(this.world.view.availability==='pending'){
          this.enter('CONSTRUCTION_UNAVAILABLE','¡Requisitos reunidos!','La construcción de esta obra sigue en preparación. Puedes volver a jugar.','encourage');
          break;
        }
        this.enter('CONSTRUCTION','¡Manos a la obra!','Preparamos el terreno.','start-construction');
        this.build=new ConstructionSystem(this.flow,this.mission,stage=>{
          this.world.view.stage=stage;if(this.illustrated)return;
          const final=stage===this.mission.timeline.at(-1)!.stage;this.audioSystem.play(final?'inauguration':'install');
          this.audioSystem.play(stage===1?'dig':stage<5?'hoist':'engine');
          emitMission(this,{type:'component-contact',stage,x:1180,y:this.world.view.roadY});
          this.effects.construct(1180,this.world.view.roadY);this.effects.collect(1180,this.world.view.roadY,final?'¡CONEXIÓN COMPLETA!':'¡EN SU LUGAR!');
        });this.audioSystem.transition('construction');
        if(this.world.view instanceof WholeSceneCinema){this.interactive=new InteractiveConstruction(this.world.view,()=>this.audioSystem.play('install'),this.mission.environment==='water'?waterConstruction:this.mission.environment==='road'?roadConstruction:this.mission.environment==='airport'?airportConstruction:undefined);}
        else this.audioSystem.constructionSound(this.mission.environment,1);
      }break;
      case 'CONSTRUCTION':
        this.build!.update(delta);this.world.construction(this.illustrated?this.phaseElapsed:this.build!.elapsed);this.interactive?.update(delta);phaseBanner(this.illustrated?(this.world.constructionLabel??this.world.view.label??'Preparando la obra'):this.build!.label,this.world.inaugurationMessage??this.missionCopy?.construction??(this.illustrated?'¡Mira cómo avanza tu puente!':'¡Mira cómo avanza tu obra!'),this.phaseElapsed<4800?'Registro · Diego revisó la experiencia':this.phaseElapsed<9600?'Registro · Sofía revisó los recursos':this.mission.name);
        if(this.interactive?.done&&this.world.view.complete===true)this.world.startInauguration?.(this.player.sprite);
        if(!this.illustrated){
          if(this.build!.elapsed>1000&&this.build!.elapsed<this.mission.timeline.at(-1)!.at)this.player.request('watch-construction',true);
          if(this.build!.elapsed>=this.mission.timeline.at(-1)!.at)this.player.request('clap',true);
        }
        if(this.build!.done&&(!this.illustrated||this.world.view.complete===true)&&this.world.readyForVictory!==false&&(!this.interactive||this.interactive.done)){this.interactive?.destroy();this.interactive=undefined;this.enter('VICTORY',this.missionCopy?.victory[0]??(this.illustrated?'¡LO LOGRASTE!':`¡${this.mission.name}!`),this.missionCopy?.victory[1]??(this.illustrated?'¡Dos orillas, una comunidad conectada!':'¡Lo logramos gracias al trabajo en equipo!'),'mission-complete');if(this.mission.environment!=='water'&&!this.world.startInauguration)this.audioSystem.transition('victory');if(this.mission.environment==='water'||!this.world.startInauguration)this.audioSystem.play('inauguration');if(!this.illustrated){this.effects.inaugurate();this.effects.collect(1180,600,'¡LO LOGRAMOS!');}}break;
      case 'CONSTRUCTION_UNAVAILABLE':if(this.phaseElapsed>=2400)this.showResults();break;
      case 'VICTORY':this.world.construction(this.mission.constructionDuration+this.phaseElapsed);if(this.phaseElapsed>=this.mission.celebrationDuration)this.showResults();break;
      case 'INCOMPLETE_RESULT':if(this.phaseElapsed>=1100)this.showResults();break;
      case 'RESULTS':if(this.flow.result!.complete)this.world.construction(this.mission.constructionDuration+this.mission.celebrationDuration+this.phaseElapsed);if(this.run&&this.stagePresentation?.update(delta))this.nextArcadeStage();break;
    }
  }
  private showResults():void{
    if(!this.flow.advance('RESULTS'))return;this.phaseElapsed=0;
    ui.classList.remove('bridge42-cinema');
    const constructionCompleted=this.flow.history.includes('VICTORY')&&this.world.view.availability!=='pending';
    if(this.run){
      if(!constructionCompleted||!this.run.completeStage(this.mission.id)){this.run.end('load-error');this.scene.start('Mopzania');return;}
      this.world.presentArcadeTransition?.(this.player.sprite);
      ui.querySelector('#post-home')?.remove();ui.querySelector('#mission-banner')?.remove();ui.querySelector('#countdown')?.remove();
      this.stagePresentation=new ArcadeStagePresentation(ui,this.run,()=>this.leaveRun());this.effects.inaugurate();this.audioSystem.play('stamp');this.audioSystem.transition('victory');return;
    }
    if(constructionCompleted)this.world.presentResults?.(this.player.sprite);
    const progress=progression().record(this.flow.result!,this.difficulty,constructionCompleted);if(progress.newRecord)this.audioSystem.play('record');
    results(this.flow.result!,()=>this.scene.restart({missionId:this.mission.id,difficulty:this.difficulty}),()=>this.scene.start('Menu'),{mission:this.mission,difficulty:this.difficulty,other:()=>this.scene.start('MissionSelection'),newRecord:progress.newRecord,unlocked:progress.unlocked,constructionAvailable:constructionCompleted});
    if(this.player instanceof BridgePlayer)this.player.presentResult(constructionCompleted,progress.newRecord);
    else this.player.request(constructionCompleted?(progress.newRecord?'record-celebration':'trophy'):'encourage',true);
    this.audioSystem.transition(constructionCompleted?'victory':'results');
    if(shouldCelebrateGrandVictory(progression().progress,constructionCompleted,progress.unlocked))openGrandVictory(this,ui,progression().progress);
  }
  private nextArcadeStage():void{
    if(!this.run||this.arcadeLeaving)return;this.arcadeLeaving=true;
    if(this.run.state==='won'){this.scene.start('Mopzania',{result:true});return;}
    const mode=this.run.advance();if(mode)this.scene.start('MissionLoader',{missionId:this.run.missionId,difficulty:'constructor',mode});
  }
  private leaveRun():void{if(this.run){this.run.end('abandoned');this.scene.start('Mopzania');}else this.scene.start('Menu');}
  private snapshot(): unknown {
    return {juice:this.effects.diagnostics(),input:this.inputSystem.diagnostics(),shadow:{x:this.world.shadow.x,y:this.world.shadow.y},missionId:this.mission.id,difficulty:this.difficulty,fallElapsed:this.fallClock,power:this.powers.active?{id:this.powers.active,remaining:this.powers.remaining}:null,powerUpsUsed:[...this.powers.used],protectedHits:this.powers.protectedHits,roundEvents:[...this.roundEvents.history],world:this.world.diagnostics(),livingWorldH2:this.livingWorldH2?.diagnostics(),textureCount:this.textures.getTextureKeys().length,estimatedTextureBytes:this.textures.getTextureKeys().reduce((sum,key)=>sum+this.textures.get(key).source.reduce((total,source)=>total+source.width*source.height*4,0),0),sceneObjects:this.children.length,activeObjects:this.pool.filter(item=>item.active).length,state:this.paused?'paused':this.ended?'finished':this.countdown>0?'countdown':'playing',missionState:this.flow.state,history:[...this.flow.history],result:this.flow.result,constructionCount:this.flow.constructionCount,constructionElapsed:this.build?.elapsed??0,components:this.world.view.manifest(),seed:this.seed,elapsed:this.clock.elapsed,remaining:this.clock.remaining,x:this.movement.x,velocity:this.movement.velocity,score:this.score.score,maxCombo:this.score.maxCombo,streak:this.score.streak,multiplier:this.score.multiplier,requirements:{...this.score.requirements},complete:this.score.complete,animation:this.player.machine.state,frame:String(this.player.sprite.frame.name),basket:this.player.basket,collected:this.collected.size,collections:this.collectionLog.map(event=>({...event})),items:this.pool.filter(item=>item.active).map(item=>({id:item.event!.id,kind:item.event!.kind,x:item.x,y:item.physicalY,arrivalAt:this.clock.elapsed+this.powers.arrivalDelay(item.event!.arrivalAt-this.fallClock)})),poolSize:this.pool.length,listeners:this.input.listenerCount('pointermove'),bridgeStage:this.world.view.stage,fps:this.game.loop.actualFps};
  }
  private cleanup(): void {
    this.stagePresentation?.destroy();this.stagePresentation=undefined;
    this.idle?.destroy();this.idle=undefined;ui.classList.remove('mopzania-playing');
    delete (window as unknown as {__MOPZANIA_RUN_QA__?:()=>unknown}).__MOPZANIA_RUN_QA__;
    this.livingWorldH2=undefined; // LivingWorld owns the shared lifecycle in every scene.
    this.arcade?.destroy();this.arcade=undefined;
    this.interactive?.destroy();this.interactive=undefined;
    this.receipts?.destroy();this.receipts=undefined;ui.classList.remove('bridge42-playing','bridge42-cinema');
    this.events.off('bridge-cinema-stage',this.onCinemaStage);
    this.events.off('cinema-operation',this.onAircraftOperation);
    this.events.off('water-ceremony-cue',this.onWaterCue);
    this.events.off('water-flow-stopped',this.onWaterStopped);
    this.events.off('mission-ceremony-cue',this.onCeremonyCue);
    this.flow.cancel();this.build?.cancel();this.tweens.killAll();ui.querySelectorAll('.requirement-flight').forEach(node=>{node.getAnimations().forEach(animation=>animation.cancel());node.remove();});
    delete ui.dataset.registryWork;
    this.learning.clear();this.pauseSystem.destroy();this.inputSystem.destroy();this.audioSystem.destroy();this.effects.destroy();this.player.destroy();this.powerHUD.destroy();this.powers.clear();this.roundEvents.clear();
    delete (window as unknown as {__MOPZANIA_QA__?:()=>unknown}).__MOPZANIA_QA__;
  }
}

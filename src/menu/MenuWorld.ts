import Phaser from 'phaser';
import { preferences } from '../settings';
import { menuAnimation, menuManifest } from './assets';
import { leftForegroundContour,roadControlPoints,roadEdges,roadStages,truckAt,truckCycleMs,truckTravelMs,truckSpeed } from './MenuRoad';

export type MenuGesture = 'idle' | 'wave' | 'invite' | 'celebrate';
export class MenuWorld {
  readonly hormigon: Phaser.GameObjects.Sprite;
  readonly excavator: Phaser.GameObjects.Sprite;
  readonly man: Phaser.GameObjects.Sprite;
  readonly woman: Phaser.GameObjects.Sprite;
  readonly truck: Phaser.GameObjects.Sprite;
  private clouds: Phaser.GameObjects.Image[] = [];
  private butterflies: Phaser.GameObjects.Sprite[] = [];
  private water: Phaser.GameObjects.Sprite[] = [];
  private leaf: Phaser.GameObjects.Image;
  private elapsed = 0;
  private waveAt = 8000;
  private celebrationAt = 23000;
  private digAt = 2800;
  private visited = new Set<string>();
  private readonly title: Phaser.GameObjects.Image;
  private roadDebug:Phaser.GameObjects.Graphics|undefined;
  private truckMotion=truckAt(0);
  constructor(private scene: Phaser.Scene) {
    // A reduced-motion opening retains the original static vehicle presence.
    // Seed the same route clock so resuming continues here without a jump.
    if(preferences.reducedMotion){this.elapsed=5000;this.truckMotion=truckAt(this.elapsed);}
    const background = scene.add.image(960, 540, 'menu42-background').setName('menu-background');
    background.setScale(Math.max(1920 / background.width, 1080 / background.height));
    // The terrace is part of the far bank. Traffic and the bridge rail pass in front.
    if(scene.textures.exists('menu42-terrace')){
      scene.add.image(960+(1162-836)*background.scaleX,540+(81-470.5)*background.scaleY,'menu42-terrace')
        .setOrigin(0).setScale(background.scaleX).setName('registro-terraza');
    }
    this.clouds = [scene.add.image(1440, 90, 'menu42-environment', 'environment-08').setDisplaySize(190, 100).setAlpha(.65), scene.add.image(1740, 85, 'menu42-environment', 'environment-09').setDisplaySize(140, 75).setAlpha(.5)];
    for (const [i, p] of [[260,790,190],[690,700,155],[960,660,90]].entries()) {
      const ripple=scene.add.sprite(p[0]!,p[1]!,'menu42-environment','environment-04').setDisplaySize(p[2]!,p[2]!).setAlpha(.12);
      ripple.play({ key: menuAnimation('river'), startFrame: i % 4 });
      this.water.push(ripple);
    }
    this.truck = this.actor('drive', this.truckMotion.point.x, this.truckMotion.point.y, .3, 300/320).setName('menu-truck');
    scene.add.image(960,540,'menu42-bridge-front').setScale(background.scaleX).setName('menu-bridge-foreground');
    scene.add.image(960,540,'menu42-left-foreground').setScale(background.scaleX).setName('menu-left-foreground');
    this.shadow(1740, 906, 330, 100);
    this.excavator = this.actor('dig', 1640, 905, 1.04, 490/512).setName('menu-excavator');
    this.excavator.stop();
    this.shadow(1200, 932, 90, 43);
    this.shadow(1308, 932, 90, 43);
    this.man = this.actor('worker-man', 1200, 930, 224/330, 365/384).setName('menu-worker-man');
    this.woman = this.actor('worker-woman', 1308, 930, 224/330, 365/384).setName('menu-worker-woman');
    const heights = menuManifest.frames.filter(f => f.page === 'menu42-hormigon-idle').map(f => f.visibleBounds[3]-f.visibleBounds[1]);
    const scale = menuManifest.hormigonScale.targetLogicalVisibleHeight/Math.max(...heights);
    this.shadow(267, 999, 185, 52, .30);
    this.hormigon = this.actor('idle', 255, 995, scale, menuManifest.hormigonScale.baseline/menuManifest.hormigonScale.frameSize[1]).setName('menu-hormigon');
    this.hormigon.on(Phaser.Animations.Events.ANIMATION_COMPLETE, () => { this.hormigon.play(menuAnimation('idle')); if (preferences.reducedMotion) this.hormigon.anims.pause(); });
    this.butterflies = [scene.add.sprite(110,840,'menu42-environment','environment-00').setDisplaySize(35,35),scene.add.sprite(1000,970,'menu42-environment','environment-00').setDisplaySize(24,24)];
    for(const butterfly of this.butterflies) butterfly.play(menuAnimation('butterfly'));
    this.leaf=scene.add.image(1780,990,'menu42-environment','environment-10').setDisplaySize(30,30).setAlpha(.8);
    this.title=scene.add.image(650,218,'menu42-logo').setDisplaySize(1000,1000*scene.textures.get('menu42-logo').getSourceImage().height/scene.textures.get('menu42-logo').getSourceImage().width).setName('menu-logo');
    if(!preferences.reducedMotion){
      this.title.setAlpha(0).setY(145);
      scene.tweens.add({targets:this.title,y:218,alpha:1,duration:650,ease:'Back.Out'});
      scene.time.delayedCall(300,()=>this.react('wave'));
    }
    this.setReducedMotion(preferences.reducedMotion);
    if(new URLSearchParams(window.location.search).get('menu-road')==='1')this.createRoadDebug();
  }
  private actor(clip: string, x: number, y: number, scale: number, originY: number): Phaser.GameObjects.Sprite {
    const data=menuManifest.clips[clip]!;
    return this.scene.add.sprite(x,y,data.page,data.frames[0]).setOrigin(.5,originY).setScale(scale).play(menuAnimation(clip));
  }
  private shadow(x:number,y:number,w:number,h:number,alpha=.4):void { this.scene.add.image(x,y,'menu42-environment','environment-11').setDisplaySize(w,h).setAlpha(alpha); }
  react(gesture: MenuGesture): void {
    if(preferences.reducedMotion || this.hormigon.anims.currentAnim?.key===menuAnimation(gesture)) return;
    this.hormigon.play(menuAnimation(gesture));
  }
  setReducedMotion(reduced: boolean): void {
    for(const actor of [this.hormigon,this.excavator,this.truck,this.man,this.woman,...this.water,...this.butterflies]) {
      if(reduced) actor.anims.pause(); else actor.anims.resume();
    }
    if(reduced){this.scene.tweens.killTweensOf(this.title);this.title.setY(218).setAlpha(1);}
  }
  update(delta: number): void {
    this.visited.add(this.hormigon.frame.name);
    if(preferences.reducedMotion) return;
    this.elapsed+=delta;
    if(this.elapsed>this.waveAt){this.react('wave');this.waveAt=this.elapsed+12700;}
    if(this.elapsed>this.celebrationAt){this.react('celebrate');this.celebrationAt=this.elapsed+26700;}
    if(this.elapsed>this.digAt){this.excavator.play(menuAnimation('dig'));this.scene.events.emit('menu42-dig');this.digAt=this.elapsed+10500;}
    const wasWaiting=this.truckMotion.waiting;
    this.truckMotion=truckAt(this.elapsed);
    if(wasWaiting&&!this.truckMotion.waiting)this.scene.events.emit('menu42-truck-start');
    this.truck.setPosition(this.truckMotion.point.x,this.truckMotion.point.y).setScale(this.truckMotion.scale).setVisible(!this.truckMotion.waiting);
    if(this.truckMotion.waiting)this.truck.anims.pause();else this.truck.anims.resume();
    this.drawWheelContact();
    this.clouds[0]!.x=1440+Math.sin(this.elapsed/23000)*35;
    this.clouds[1]!.x=1740+Math.sin(this.elapsed/31000)*25;
    for(const [i,butterfly] of this.butterflies.entries()){
      const t=this.elapsed/1000+i*2;
      butterfly.setPosition((i?1000:110)+Math.sin(t*.6)*50,(i?970:840)+Math.cos(t*.9)*16);
    }
    this.leaf.setAngle(Math.sin(this.elapsed/3100)*12);
  }
  diagnostics():unknown {
    const actor=(sprite:Phaser.GameObjects.Sprite)=>({frame:sprite.frame.name,animation:sprite.anims.currentAnim?.key,x:sprite.x,y:sprite.y,scaleX:sprite.scaleX,scaleY:sprite.scaleY,rotation:sprite.rotation,originX:sprite.originX,originY:sprite.originY,width:sprite.width,height:sprite.height});
    const frame=menuManifest.frames.find(f=>f.key===this.hormigon.frame.name)!,bounds=frame.visibleBounds;
    const half=menuManifest.hormigonScale.frameSize[0]/2,baseline=menuManifest.hormigonScale.baseline;
    const heroBounds={left:this.hormigon.x+(bounds[0]-half)*this.hormigon.scaleX,top:this.hormigon.y+(bounds[1]-baseline)*this.hormigon.scaleY,right:this.hormigon.x+(bounds[2]-half)*this.hormigon.scaleX,bottom:this.hormigon.y+(bounds[3]-baseline)*this.hormigon.scaleY,height:(bounds[3]-bounds[1])*this.hormigon.scaleY};
    return {elapsed:this.elapsed,hormigon:actor(this.hormigon),hormigonVisibleBounds:heroBounds,excavator:actor(this.excavator),truck:{...actor(this.truck),visible:this.truck.visible},road:{...this.truckMotion,speed:truckSpeed,cycleMs:truckCycleMs,travelMs:truckTravelMs,wheelAnchor:{x:256,y:300},debug:!!this.roadDebug},man:actor(this.man),woman:actor(this.woman),water:this.water.map(actor),visitedHormigonFrames:[...this.visited],title:{x:this.title.x,y:this.title.y,alpha:this.title.alpha},reducedMotion:preferences.reducedMotion};
  }
  private createRoadDebug():void{
    const g=this.scene.add.graphics().setDepth(100).setName('menu-road-debug');
    const line=(points:{x:number;y:number}[],color:number):void=>{g.lineStyle(2,color,1).beginPath();points.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.strokePath();};
    for(const edge of roadEdges)line(edge,0xffbc41);
    for(const segment of roadControlPoints){line(segment,0xeeeeff);for(const p of segment)g.fillStyle(0xff6298).fillCircle(p.x,p.y,4);}
    const points=Array.from({length:401},(_,i)=>truckAt(i*truckTravelMs/400).point);line(points,0x00ffff);
    for(const stage of roadStages){g.fillStyle(0xffff00).fillCircle(stage.point.x,stage.point.y,5);this.scene.add.text(Math.min(stage.point.x,1780),stage.point.y+12,stage.name,{fontSize:'13px',backgroundColor:'#082b49',color:'#ffffff'}).setDepth(100);}
    line([...leftForegroundContour,leftForegroundContour[0]!],0x92ff45);
    this.roadDebug=this.scene.add.graphics().setDepth(101).setName('menu-wheel-contact');this.drawWheelContact();
  }
  private drawWheelContact():void{this.roadDebug?.clear().lineStyle(2,0xff2020).strokeCircle(this.truck.x,this.truck.y,8).lineBetween(this.truck.x-15,this.truck.y,this.truck.x+15,this.truck.y);}
  destroy():void { this.scene.children.removeAll(true); }
}


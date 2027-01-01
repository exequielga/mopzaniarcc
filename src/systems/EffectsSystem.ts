import Phaser from 'phaser';
import { preferences } from '../settings';
import type {PowerKind} from '../gameplay/PowerUpSystem';
import {JuiceRenderer} from '../arcade/JuiceRenderer';
import {VISUAL_LIMITS,visualDelta,type CaptureCue} from '../arcade/JuiceModel';

interface LabelSlot {text:Phaser.GameObjects.Text;age:number;duration:number;startY:number;priority:number;gameplay:boolean;reduced:boolean}
export class EffectsSystem {
  private readonly stars: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly dust: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly labels: LabelSlot[];
  private readonly confetti:Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly juice:JuiceRenderer;
  private paused=false;private disposed=false;
  constructor(private readonly scene: Phaser.Scene,private readonly bridge=false){
    this.confetti=scene.add.particles(0,0,'effects',{frame:'confetti',emitting:false,lifespan:2300,speed:{min:120,max:310},angle:{min:213,max:327},gravityY:235,rotate:{start:0,end:360},scale:{start:.07,end:.035},alpha:{start:.9,end:0},maxParticles:60}).setDepth(30);
    this.stars=scene.add.particles(0,0,'collectibles',{frame:'estrella',emitting:false,lifespan:{min:390,max:560},speed:{min:80,max:205},gravityY:100,scale:{start:.065,end:.005},alpha:{start:1,end:0},maxParticles:70}).setDepth(35);
    this.dust=scene.add.particles(0,0,'effects',{frame:'dust-1',emitting:false,lifespan:{min:320,max:510},speed:{min:16,max:55},angle:{min:220,max:320},scale:{start:.13,end:.25},alpha:{start:.65,end:0},maxParticles:28}).setDepth(21);
    if(bridge){this.stars.setTexture('bridge42-objects','objects-14').setParticleScale(.1,.02);this.dust.setTexture('bridge42-objects','objects-15').setParticleScale(.12,.2);}
    this.labels=Array.from({length:VISUAL_LIMITS.labels},()=>({text:scene.add.text(0,0,'',{fontFamily:'Lilita',fontSize:'32px',color:'#ffd52e',stroke:'#073b82',strokeThickness:7}).setOrigin(.5).setActive(false).setVisible(false).setDepth(40),age:0,duration:0,startY:0,priority:0,gameplay:false,reduced:false}));
    this.juice=new JuiceRenderer(scene);
    scene.events.on('hormigon-footstep',this.footstep,this);
  }
  private footstep(x:number,y:number):void{if(!this.paused&&!preferences.reducedMotion)this.dust.explode(this.juice.economical?1:2,x,y);}
  private hide(slot:LabelSlot):void{slot.text.setActive(false).setVisible(false);}
  private label(x:number,y:number,label:string,color:string,priority:number,gameplay:boolean,emphasis=false):void{
    if(this.disposed||this.paused||!Number.isFinite(x)||!Number.isFinite(y))return;
    let slot=this.labels.find(s=>!s.text.active);
    if(!slot){slot=this.labels.reduce((best,s)=>s.priority<best.priority||(s.priority===best.priority&&s.age>best.age)?s:best);if(slot.priority>priority)return;}
    const text=slot.text;const reduced=preferences.reducedMotion;
    text.setFontSize(emphasis?48:gameplay?36:32).setText(label).setColor(color).setAlpha(1).setScale(preferences.reducedMotion?1:.82);text.setStroke('#092b55',emphasis?9:7).setShadow(0,4,'#071d3e',2,true,true);
    const half=Math.min(936,text.width/2),safeX=Phaser.Math.Clamp(x,24+half,1896-half);
    let safeY=Phaser.Math.Clamp(y-45,200,1010);
    // Give simultaneous captions three lanes; do not move the actual player or basket.
    for(let i=0;i<3;i++){if(!this.labels.some(s=>s!==slot&&s.text.active&&Math.abs(s.text.x-safeX)<(s.text.width+text.width)/2+10&&Math.abs(s.text.y-safeY)<38))break;safeY=Math.max(200,safeY-42);}
    Object.assign(slot,{age:0,duration:reduced?650:820,startY:safeY,priority,gameplay,reduced});
    text.setPosition(safeX,safeY).setVisible(true).setActive(true);
  }
  /** Existing construction/ceremony API. No change in mission or victory logic. */
  collect(x:number,y:number,label:string,bad=false,emphasis=false):void{
    if(!preferences.reducedMotion&&!this.paused){if(bad)this.dust.explode(this.juice.economical?2:3,x,y);else this.stars.explode(this.juice.economical?(emphasis?6:4):(emphasis?12:8),x,y);}
    this.label(x,y,label,bad?'#ffdbb7':emphasis?'#fff4a8':'#ffd52e',emphasis?3:2,false,emphasis);
  }
  /** Game capture only: one semantic effect, no duplicate audio or score logic. */
  capture(x:number,y:number,label:string,cue:CaptureCue):void{
    const style=this.juice.capture(x,y,cue),color=style.tone==='warning'?'#ffbd9d':style.tone==='power'||style.tone==='shield'?'#bcefff':style.tone==='requirement'?'#fff5cb':'#ffe788';
    this.label(x,y,label,color,style.priority,true,style.tone==='combo'||style.tone==='star'||style.tone==='shield');
  }
  setPower(kind:PowerKind|undefined,x:number,remaining:number):void{if(this.bridge)this.juice.setPower(kind,x,1020,remaining);}
  update(delta:number):void{
    if(this.disposed||this.paused)return;
    this.juice.update(delta);const dt=visualDelta(delta);
    for(const s of this.labels){
      if(!s.text.active)continue;
      s.age+=dt;
      if(s.age>=s.duration){this.hide(s);continue;}
      if(s.reduced||preferences.reducedMotion){s.text.y=s.startY;s.text.setScale(1).setAlpha(1);continue;}
      const p=s.age/s.duration;
      const smooth=(n:number)=>n*n*(3-2*n);
      const zoom=p<.18?.82+.23*smooth(p/.18):1+.05*(1-smooth(Math.min(1,(p-.18)/.22)));
      const fade=smooth(Math.max(0,(p-.58)/.42));
      s.text.y=s.startY-74*(1-(1-p)**3)-12*p;
      s.text.setScale(zoom).setAlpha(1-fade);
    }
  }
  diagnostics(){return{...this.juice.diagnostics(),activeLabels:this.labels.filter(s=>s.text.active).length,gameplayLabels:this.labels.filter(s=>s.gameplay&&s.text.active).length};}
  clearGameplay():void{this.juice.clear();for(const s of this.labels)if(s.gameplay)this.hide(s);}
  pause(paused:boolean):void{this.paused=paused;this.juice.pause(paused);this.stars.timeScale=paused?0:1;this.dust.timeScale=paused?0:1;this.confetti.timeScale=paused?0:1;}
  construct(x:number,y:number):void{if(!preferences.reducedMotion)this.dust.explode(this.juice.economical?5:9,x,y);}
  inaugurate():void{if(!preferences.reducedMotion){const count=this.juice.economical?15:30;this.confetti.explode(count,840,730);this.confetti.explode(count,1510,730);}}
  destroy():void{if(this.disposed)return;this.disposed=true;this.scene.events.off('hormigon-footstep',this.footstep,this);this.juice.destroy();this.stars.destroy();this.dust.destroy();this.confetti.destroy();this.labels.forEach(s=>s.text.destroy());}
}


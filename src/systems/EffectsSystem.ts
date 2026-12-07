import Phaser from 'phaser';
import { preferences } from '../settings';

export class EffectsSystem {
  private readonly stars: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly dust: Phaser.GameObjects.Particles.ParticleEmitter;
  private readonly labels: Phaser.GameObjects.Text[];
  private readonly confetti:Phaser.GameObjects.Particles.ParticleEmitter;
  constructor(private readonly scene: Phaser.Scene,bridge=false){
    this.confetti=scene.add.particles(0,0,'effects',{frame:'confetti',emitting:false,lifespan:2300,speed:{min:120,max:310},angle:{min:205,max:335},gravityY:160,rotate:{start:0,end:150},scale:{start:.07,end:.035},alpha:{start:.9,end:0},maxParticles:60}).setDepth(30);
    this.stars=scene.add.particles(0,0,'collectibles',{frame:'estrella',emitting:false,lifespan:440,speed:{min:65,max:210},gravityY:100,scale:{start:.065,end:.005},alpha:{start:1,end:0},maxParticles:70}).setDepth(35);
    this.dust=scene.add.particles(0,0,'effects',{frame:'dust-1',emitting:false,lifespan:420,speed:{min:12,max:45},angle:{min:220,max:320},scale:{start:.13,end:.25},alpha:{start:.65,end:0},maxParticles:28}).setDepth(21);
    if(bridge){this.stars.setTexture('bridge42-objects','objects-14').setParticleScale(.1,.02);this.dust.setTexture('bridge42-objects','objects-15').setParticleScale(.12,.2);}
    this.labels=Array.from({length:12},()=>scene.add.text(0,0,'',{fontFamily:'Lilita',fontSize:'32px',color:'#ffd52e',stroke:'#073b82',strokeThickness:7}).setOrigin(.5).setActive(false).setVisible(false).setDepth(40));
    scene.events.on('hormigon-footstep',this.footstep,this);
  }
  private footstep(x: number,y: number): void {if(!preferences.reducedMotion)this.dust.explode(2,x,y);}
  collect(x: number,y: number,label: string,bad=false,emphasis=false): void {
    if(!preferences.reducedMotion){if(bad)this.dust.explode(3,x,y);else this.stars.explode(emphasis?12:8,x,y);}
    const text=this.labels.find(value=>!value.active);if(!text)return;
    text.setText(label).setPosition(x,y-40).setAlpha(1).setColor(bad?'#ffdbb7':emphasis?'#fff4a8':'#ffd52e').setVisible(true).setActive(true);
    text.x=Phaser.Math.Clamp(x,24+text.width/2,1896-text.width/2);
    this.scene.tweens.add({targets:text,y:y-105,alpha:0,duration:preferences.reducedMotion?300:650,onComplete:()=>text.setActive(false).setVisible(false)});
  }
  pause(paused: boolean): void {this.stars.timeScale=paused?0:1;this.dust.timeScale=paused?0:1;}
  construct(x:number,y:number):void{if(!preferences.reducedMotion)this.dust.explode(9,x,y);}
  inaugurate():void{if(!preferences.reducedMotion){this.confetti.explode(30,840,730);this.confetti.explode(30,1510,730);}}
  destroy(): void {this.scene.events.off('hormigon-footstep',this.footstep,this);this.stars.destroy();this.dust.destroy();this.confetti.destroy();this.labels.forEach(text=>text.destroy());}
}

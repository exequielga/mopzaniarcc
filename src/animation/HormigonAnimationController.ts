import Phaser from 'phaser';
import { AnimationStateMachine } from './AnimationStateMachine';
import { animationManifest } from './manifest';
import type { AnimationFrame, AnimationManifest, AnimationName } from './manifest';
import type { Basket } from '../gameplay/types';

export class HormigonAnimationController {
  readonly sprite: Phaser.GameObjects.Sprite;
  readonly machine = new AnimationStateMachine();
  readonly manifest: AnimationManifest;
  private readonly byFrame: Map<string, AnimationFrame>;
  private moving = false;
  private direction = 1;
  private pendingDirection = 1;
  private idleTime = 0;
  private readonly badge: Phaser.GameObjects.Image;
  private starts=1;
  constructor(scene: Phaser.Scene, x: number, ground = 1005, readonly scale = .88) {
    this.manifest = animationManifest(scene.cache.json.get('animations'));
    this.byFrame = new Map(this.manifest.frames.map(frame => [frame.key, frame]));
    const first = this.manifest.frames[0]!;
    const bottom = ground + (this.manifest.frameSize.height - this.manifest.baseline) * this.scale;
    this.sprite = scene.add.sprite(x, bottom, this.manifest.pages[first.atlas]!.key, first.key).setOrigin(.5, 1).setScale(this.scale).setDepth(20);
    this.badge=scene.add.image(0,0,this.manifest.pages[first.atlas]!.key,first.badge?`${first.key}-badge`:first.key).setOrigin(.5).setScale(this.scale).setDepth(21).setVisible(false);
    this.sprite.play('hormigon-idle');
    this.sprite.on(Phaser.Animations.Events.ANIMATION_COMPLETE, this.onComplete, this);
    this.sprite.on(Phaser.Animations.Events.ANIMATION_UPDATE, (_animation: Phaser.Animations.Animation, frame: Phaser.Animations.AnimationFrame) => {
      if (this.machine.state === 'run' && (frame.index === 1 || frame.index === 7)) scene.events.emit('hormigon-footstep', this.sprite.x, ground);
      if ((this.machine.state === 'catch' || this.machine.state === 'bonus') && frame.index === 4) scene.events.emit('hormigon-contact', this.basket);
      this.syncBadge();
    });
  }
  request(name: AnimationName, force = false): void {
    if (this.machine.request(name, force)){this.starts++;this.sprite.play(`hormigon-${name}`);}
  }
  private onComplete(): void {
    if(this.machine.state==='record-celebration'){this.request('trophy',true);return;}
    if(this.machine.state==='mission-complete'||this.machine.state==='tired-idle')return;
    if(this.machine.state==='trophy'||this.machine.state==='encourage'){this.sprite.play(`hormigon-${this.machine.state}`);return;}
    if(['review-documents','approval-stamp','start-construction','clap','victory-jump','trophy'].includes(this.machine.state))return;
    if (this.machine.state === 'turn') { this.direction = this.pendingDirection; this.sprite.setFlipX(this.direction < 0); }
    this.sprite.play(`hormigon-${this.machine.complete(this.moving)}`);
  }
  update(delta: number, velocity: number): void {
    const moving = Math.abs(velocity) > 45;
    if (moving) {
      this.pendingDirection = Math.sign(velocity);
      if (this.pendingDirection !== this.direction) this.request('turn');
      else if (!this.moving) this.request('run-start');
      else if (this.machine.state === 'idle' || this.machine.state === 'blink') this.request('run', true);
      this.idleTime = 0;
    } else {
      if (this.moving) this.request('run-stop');
      this.idleTime += delta;
      if (this.idleTime > 3800 && this.machine.state === 'idle') { this.request('blink'); this.idleTime = 0; }
    }
    this.moving = moving;
    // The drawn cycle covers about 240 logical pixels at the gameplay scale.
    // At 16 FPS / 12 frames that is 320 px/s; adapt cadence to actual travel.
    this.sprite.anims.timeScale = this.machine.state === 'run' ? Phaser.Math.Clamp(Math.abs(velocity) / 320, .25, 3.5) : 1;
    this.syncBadge();
  }
  faceLeft(value:boolean): void {this.sprite.setFlipX(value);this.syncBadge();}
  private syncBadge(): void {
    const frame=this.byFrame.get(String(this.sprite.frame.name)),patch=frame?.badge;
    if(!this.sprite.flipX||!frame||!patch){this.badge.setVisible(false);return;}
    this.badge.setTexture(this.manifest.pages[frame.atlas]!.key,`${frame.key}-badge`)
      .setPosition(this.sprite.x-(patch.x+patch.width/2-frame.width/2)*this.scale,this.sprite.y-(frame.height-patch.y-patch.height/2)*this.scale)
      .setRotation(-2*patch.angle).setVisible(true);
  }
  get basket(): Basket {
    const frame = this.byFrame.get(String(this.sprite.frame.name)) ?? this.manifest.frames[0]!;
    if(!frame.basket)return {x:this.sprite.x,y:this.sprite.y,width:0,height:0};
    return {
      x: this.sprite.x + (frame.basket.x - frame.width / 2) * this.scale * (this.sprite.flipX ? -1 : 1),
      y: this.sprite.y - frame.height * this.scale + frame.basket.y * this.scale,
      width: frame.basket.width * this.scale,
      height: frame.basket.height * this.scale,
    };
  }
  pause(paused: boolean): void { if (paused) this.sprite.anims.pause(); else this.sprite.anims.resume(); }
  diagnostics():unknown{return{x:this.sprite.x,y:this.sprite.y,scaleX:this.sprite.scaleX,scaleY:this.sprite.scaleY,rotation:this.sprite.rotation,originX:this.sprite.originX,originY:this.sprite.originY,displayWidth:this.sprite.displayWidth,displayHeight:this.sprite.displayHeight,frameWidth:this.sprite.frame.realWidth,frameHeight:this.sprite.frame.realHeight,frame:String(this.sprite.frame.name),animation:this.machine.state,starts:this.starts,basket:this.basket};}
  destroy(): void { this.sprite.removeAllListeners(); this.sprite.destroy(); this.badge.destroy(); }
}

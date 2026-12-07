import Phaser from 'phaser';
import type { SpawnEvent } from '../gameplay/types';
import {objectDefinition} from '../education/ObjectCatalog';
import {HERO_GEOMETRY} from '../bridge42b/HeroGeometry';
import {gameplaySpawnFloor,illustratedFallY} from '../platform/ViewportGeometry';

export class FallingItem extends Phaser.GameObjects.Image {
  event: SpawnEvent | undefined;
  previousY=0;
  physicalY=0;
  readonly radius:number;
  private offsetX=0;private offsetY=0;
  constructor(scene: Phaser.Scene,private readonly bridge=false){super(scene,0,0,'collectibles','estrella');this.radius=bridge?HERO_GEOMETRY.objectRadius:36;scene.add.existing(this);this.setActive(false).setVisible(false).setDepth(30);}
  spawn(event: SpawnEvent): void {
    this.offsetX=0;this.offsetY=0;
    this.event=event;this.physicalY=this.bridge?gameplaySpawnFloor():event.kind==='estrella'?245:260;this.previousY=this.physicalY;
    this.setTexture(objectDefinition(event.kind).textureKey).setPosition(event.x,this.physicalY).setDisplaySize(96,96).setAlpha(1).setAngle(0).setVisible(true).setActive(true);
  }
  step(elapsed: number): void {
    if(!this.event)return;
    this.previousY=this.physicalY;
    const t=(elapsed-this.event.spawnAt)/(this.event.arrivalAt-this.event.spawnAt);
    // Keep the scheduled arrival, lanes, physics and scoring. Reproject only
    // the upper fall path; both the displayed and physical coordinates agree.
    this.physicalY=(this.bridge?illustratedFallY(t):260+650*t)+this.offsetY;
    this.setPosition(this.event.x+this.offsetX,this.physicalY);
  }
  attract(dx:number,dy:number):void{this.offsetX+=dx;this.offsetY+=dy;this.physicalY+=dy;this.x+=dx;this.y=this.physicalY;}
  release(): void {this.event=undefined;this.setActive(false).setVisible(false);}
}

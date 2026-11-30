import Phaser from 'phaser';
import { ui } from '../ui';

export class InputSystem {
  direction = 0;
  target: number | undefined;
  private dragStart: number | undefined;
  private dragPlayer = 0;
  private touchDirection = 0;
  private readonly keys: Record<string, Phaser.Input.Keyboard.Key>;
  private readonly abort = new AbortController();
  constructor(private readonly scene: Phaser.Scene, private readonly playerX: () => number, private readonly pause: () => void) {
    this.keys = scene.input.keyboard?.addKeys('LEFT,RIGHT,A,D,ESC,P') as Record<string, Phaser.Input.Keyboard.Key>;
    scene.input.keyboard?.addCapture(['LEFT','RIGHT','A','D','SPACE']);
    scene.input.on('pointerdown',this.down,this);
    scene.input.on('pointermove',this.move,this);
    scene.input.on('pointerup',this.up,this);
    scene.input.on('pointerupoutside',this.up,this);
    scene.input.keyboard?.on('keydown-ESC',this.pause,this);
    scene.input.keyboard?.on('keydown-P',this.pause,this);
    for(const [id,value] of [['touch-left',-1],['touch-right',1]] as const){
      const element=ui.querySelector<HTMLButtonElement>(`#${id}`);
      element?.addEventListener('pointerdown',event=>{event.preventDefault();element.setPointerCapture(event.pointerId);this.touchDirection=value;this.target=undefined;},{signal:this.abort.signal});
      for(const type of ['pointerup','pointercancel','lostpointercapture'])element?.addEventListener(type,()=>{this.touchDirection=0;},{signal:this.abort.signal});
    }
  }
  private down(pointer: Phaser.Input.Pointer): void {
    if(pointer.y<280)return;
    this.dragStart=pointer.x;this.dragPlayer=this.playerX();
    if(pointer.wasTouch)this.target=this.dragPlayer;else this.target=pointer.x;
  }
  private move(pointer: Phaser.Input.Pointer): void {
    if(pointer.y<280)return;
    if(pointer.wasTouch){if(pointer.isDown&&this.dragStart!==undefined)this.target=this.dragPlayer+pointer.x-this.dragStart;}
    else this.target=pointer.x;
  }
  private up(): void {this.dragStart=undefined;}
  update(): void {
    const left=this.keys.LEFT?.isDown||this.keys.A?.isDown;
    const right=this.keys.RIGHT?.isDown||this.keys.D?.isDown;
    this.direction=left===right?this.touchDirection:left?-1:1;
    if(this.direction)this.target=undefined;
  }
  clear(): void {this.direction=0;this.touchDirection=0;this.target=undefined;this.dragStart=undefined;this.scene.input.keyboard?.resetKeys();}
  capture(enabled: boolean): void {
    if(enabled)this.scene.input.keyboard?.addCapture(['LEFT','RIGHT','A','D','SPACE']);
    else this.scene.input.keyboard?.removeCapture(['LEFT','RIGHT','A','D','SPACE']);
  }
  destroy(): void {
    this.abort.abort();
    this.scene.input.off('pointerdown',this.down,this);this.scene.input.off('pointermove',this.move,this);this.scene.input.off('pointerup',this.up,this);this.scene.input.off('pointerupoutside',this.up,this);
    this.scene.input.keyboard?.off('keydown-ESC',this.pause,this);this.scene.input.keyboard?.off('keydown-P',this.pause,this);
    this.scene.input.keyboard?.removeCapture(['LEFT','RIGHT','A','D','SPACE']);
  }
}

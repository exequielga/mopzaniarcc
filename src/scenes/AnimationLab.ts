import Phaser from 'phaser';
import { HormigonAnimationController } from '../animation/HormigonAnimationController';
import { ANIMATION_NAMES } from '../animation/manifest';
import type { AnimationName } from '../animation/manifest';
import { button, screen, ui } from '../ui';

export class AnimationLab extends Phaser.Scene {
  private player!: HormigonAnimationController;
  private lines!: Phaser.GameObjects.Graphics;
  private selected: AnimationName='idle';
  private paused=false;
  private index=0;
  constructor(){super('AnimationLab');}
  create(): void {
    this.cameras.main.setBackgroundColor('#10234d');
    this.player=new HormigonAnimationController(this,1040,970,1.35);
    this.lines=this.add.graphics().setDepth(50);
    screen(`<section class="dev-heading"><h1 tabindex="-1">Estudio de animación · Hormigón</h1><button id="lab-menu" class="secondary-arcade">Ver menú público</button></section><section class="animation-tools"><label>Animación<select id="animation-select">${ANIMATION_NAMES.map(name=>`<option value="${name}">${name.toUpperCase()}</option>`).join('')}</select></label><button id="animation-play" class="secondary-arcade">Pausar</button><button id="animation-step" class="secondary-arcade">Siguiente fotograma</button><label>Velocidad<input id="animation-speed" type="range" min="0.25" max="2" step="0.25" value="1"></label><label><input id="animation-guides" type="checkbox" checked> Pivote, suelo y hitbox</label><output id="animation-frame"></output><p>Arte generado desde las referencias originales.<br>Revisión artística e institucional pendiente.</p></section>`, 'animation-lab');
    const select=ui.querySelector<HTMLSelectElement>('#animation-select')!;
    const facing=document.createElement('label');facing.innerHTML='<input id="animation-left" type="checkbox"> Mirar hacia la izquierda';ui.querySelector('.animation-tools')!.insertBefore(facing,ui.querySelector('#animation-frame'));
    select.addEventListener('change',()=>{this.selected=select.value as AnimationName;this.index=0;this.paused=false;this.player.request(this.selected,true);this.player.sprite.play(`hormigon-${this.selected}`);ui.querySelector('#animation-play')!.textContent='Pausar';});
    this.player.sprite.on(Phaser.Animations.Events.ANIMATION_COMPLETE,()=>{if(!this.paused){this.player.request(this.selected,true);this.player.sprite.play(`hormigon-${this.selected}`);}});
    button('animation-play',()=>{this.paused=!this.paused;this.player.pause(this.paused);ui.querySelector('#animation-play')!.textContent=this.paused?'Reproducir':'Pausar';});
    button('animation-step',()=>{
      this.paused=true;this.player.pause(true);
      const animation=this.anims.get(`hormigon-${this.selected}`);
      this.index=(this.index+1)%animation.frames.length;
      this.player.sprite.anims.setCurrentFrame(animation.frames[this.index]!);
      ui.querySelector('#animation-play')!.textContent='Reproducir';
    });
    ui.querySelector<HTMLInputElement>('#animation-speed')!.addEventListener('input',event=>{this.player.sprite.anims.timeScale=Number((event.target as HTMLInputElement).value);});
    button('lab-menu',()=>this.scene.start('Menu'));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>this.player.destroy());
  }
  update(): void {
    this.player.faceLeft(ui.querySelector<HTMLInputElement>('#animation-left')?.checked??false);
    this.lines.clear();
    const frame=String(this.player.sprite.frame.name);
    const output=ui.querySelector('#animation-frame');if(output)output.textContent=`${frame} · ${this.player.manifest.clips[this.selected].fps} FPS`;
    if(!ui.querySelector<HTMLInputElement>('#animation-guides')?.checked)return;
    const basket=this.player.basket;
    this.lines.lineStyle(2,0x8ceaff).lineBetween(650,970,1500,970);
    this.lines.lineStyle(3,0xffd52e).lineBetween(1025,this.player.sprite.y,1055,this.player.sprite.y).lineBetween(1040,this.player.sprite.y-15,1040,this.player.sprite.y+15);
    this.lines.lineStyle(3,0xf04444).strokeRect(basket.x-basket.width/2,basket.y,basket.width,basket.height);
  }
}

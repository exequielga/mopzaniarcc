import {enableResourceRetry} from '../loading/ResourceRetry';
import Phaser from 'phaser';
import { screen, ui } from '../ui';
import { preferences,restorePreferences } from '../settings';
import {restoreControls} from '../input/InputManager';
import {exhibitionSettings} from '../mopzania/Exhibition';
import { MissionSystem } from '../missions/MissionSystem';
import { loadMenu, menuManifest, registerMenuAnimations, releaseMenu } from '../menu/assets';
import { MenuWorld } from '../menu/MenuWorld';
import { MenuAudio } from '../menu/MenuAudio';
import { menuInterface } from '../menu/MenuInterface';
import '../menu/menu.css';

export class Menu extends Phaser.Scene {
  private world: MenuWorld | undefined;
  private audio: MenuAudio | undefined;
  private failures: string[] = [];
  private leaving = false;
  constructor() { super('Menu'); }
  preload():void {
    enableResourceRetry(this);
    this.failures=[];
    screen('<section class="loading"><span>HORMIGÓN</span><h1 tabindex="-1">¡LA AVENTURA NOS ESPERA!</h1><progress max="1" value="0" aria-label="Carga del menú"></progress><p>Preparando el paisaje…</p></section>','loading');
    this.load.on('loaderror',(file:Phaser.Loader.File)=>{
      if(file.key==='menu42-audio'||file.key==='menu42-music'||file.key.startsWith('menu42-sfx-'))return;
      this.failures.push(String(file.url));
    });
    this.load.on('progress',(value:number)=>{const progress=ui.querySelector('progress');if(progress)progress.value=value;});
    loadMenu(this);
  }
  create(data:{traditional?:boolean}={}):void {
    this.load.off('loaderror');this.load.off('progress');this.leaving=false;
    restorePreferences();restoreControls();
    if(this.failures.length){this.scene.start('Error',{retryScene:'Menu',failures:this.failures,retryData:data});return;}
    if(exhibitionSettings().enabled&&!data.traditional){this.scene.start('Mopzania');return;}
    registerMenuAnimations(this);
    this.cameras.main.resetFX();
    this.world=new MenuWorld(this);
    this.audio=new MenuAudio(this);
    const machineCue=():void=>{this.audio?.effect('machine');this.time.delayedCall(900,()=>this.audio?.effect('dig'));};
    this.events.on('menu42-dig',machineCue);
    const truckCue=():void=>this.audio?.effect('truck-start');
    this.events.on('menu42-truck-start',truckCue);
    menuInterface(this,this.world,this.audio,()=>{
      const params=new URLSearchParams(window.location.search),id=params.get('qa')==='1'?params.get('mission'):null;
      this.exit('MissionLoader',{missionId:id??MissionSystem.next(MissionSystem.lastPlayed).id});
    },()=>this.exit('MissionSelection'),(missionId,difficulty)=>this.exit('MissionLoader',{missionId,difficulty}),()=>this.exit('Mopzania'));
    this.time.delayedCall(280,()=>this.audio?.effect('title'));
    const qa=window as unknown as {__MOPZANIA_MENU_QA__?:()=>unknown};
    if(new URLSearchParams(window.location.search).get('qa')==='1')qa.__MOPZANIA_MENU_QA__=()=>({world:this.world?.diagnostics(),audio:this.audio?.diagnostics(),textures:this.textures.getTextureKeys().length,menuAnimations:Object.keys(menuManifest.clips).filter(key=>this.anims.exists(`menu42-${key}`)).length,ownedMenuSounds:this.sound.getAll('menu42-music').length,fps:this.game.loop.actualFps,leaving:this.leaving});
    this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>{
      delete qa.__MOPZANIA_MENU_QA__;
      this.events.off('menu42-dig',machineCue);
      this.events.off('menu42-truck-start',truckCue);
      this.audio?.destroy();this.audio=undefined;
      this.world?.destroy();this.world=undefined;
      releaseMenu(this);
      ui.classList.remove('menu42-leaving');
    });
  }
  private exit(target:string,data?:object):void {
    if(this.leaving)return;this.leaving=true;
    this.world?.react('celebrate');this.audio?.effect(target==='MissionLoader'?'start':'confirm');
    for(const button of ui.querySelectorAll<HTMLButtonElement>('button'))button.disabled=true;
    if(preferences.reducedMotion){this.scene.start(target,data);return;}
    ui.classList.add('menu42-leaving');this.cameras.main.fadeOut(150,7,26,58);
    this.time.delayedCall(155,()=>this.scene.start(target,data));
  }
  update(_time:number,delta:number):void { this.world?.update(delta); }
}


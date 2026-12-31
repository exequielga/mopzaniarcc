import {installMonitor} from './performance/Monitor';
import {ResponsiveLayoutManager,registerLayout} from './platform/ResponsiveLayoutManager';
import {initializeInput,activeInput,deviceCapabilities,bindInputGesture} from './input/InputManager';
import {preferences} from './settings';
import {gameAudioAvailable} from './platform/audioCapabilities';
import './input/controls.css';
import Phaser from 'phaser';
import { Boot } from './scenes/Boot';
import { Menu } from './scenes/Menu';
import { Preview } from './scenes/Preview';
import { ErrorScene } from './scenes/Error';
import { Showcase } from './scenes/Showcase';
import { WIDTH, HEIGHT } from './config';
import { Preload } from './scenes/Preload';
import { GameScene } from './scenes/GameScene';
import { AnimationLab } from './scenes/AnimationLab';
import{MissionLoader}from'./scenes/MissionLoader';
import{MissionSelection}from'./scenes/MissionSelection';
import{Mopzania}from'./scenes/Mopzania';
import './style.css';
import './platform/responsive.css';
import './platform/mobile-ux.css';
import './platform/landscape-polish.css';
import './platform/arcade-menus.css';
import './platform/illustrated-ui-r5.css';
import './mopzania/arcade.css';
import './platform/interface.css';

const host = document.querySelector<HTMLElement>('#app');
if (!host) throw new Error('Falta el contenedor principal');
const disposeInput=initializeInput();
const layout=new ResponsiveLayoutManager(host,document.querySelector<HTMLElement>('#ui')!);registerLayout(layout);
const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: WIDTH,
  height: HEIGHT,
  backgroundColor: '#073b82',
  scale: { mode: Phaser.Scale.NONE, autoCenter: Phaser.Scale.NO_CENTER, expandParent:false,width: WIDTH, height: HEIGHT },
  render: { antialias: true, roundPixels: false },
  scene: [Boot, Preload, Menu, Mopzania, MissionSelection,MissionLoader,GameScene, Showcase, Preview, AnimationLab, ErrorScene],
  audio: { disableWebAudio: false, noAudio:!gameAudioAvailable },
  input:{touch:{capture:false}},
});
installMonitor(game);
layout.bind(game);
bindInputGesture(()=>{if(preferences.sound&&game.sound instanceof Phaser.Sound.WebAudioSoundManager&&game.sound.context.state!=='running'&&game.sound.context.state!=='closed')void game.sound.context.resume().catch(()=>{});});
if (import.meta.hot) import.meta.hot.dispose(() => {
  layout.destroy();disposeInput();game.destroy(true);
});
if(new URLSearchParams(location.search).get('qa')==='1')Object.assign(window,{__MOPZANIA_INPUT_QA__:()=>({session:activeInput()?.diagnostics()??null,capabilities:deviceCapabilities.snapshot(),keyboardControllers:1})});


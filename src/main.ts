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
import './style.css';
import './platform/responsive.css';

const host = document.querySelector<HTMLElement>('#app');
if (!host) throw new Error('Falta el contenedor principal');
function fit(): void {
  const scale = Math.min(window.innerWidth / WIDTH, window.innerHeight / HEIGHT);
  host?.style.setProperty('--fit', String(scale));
}
fit();
window.addEventListener('resize', fit);

const disposeInput=initializeInput();
const layout=new ResponsiveLayoutManager(host,document.querySelector<HTMLElement>('#ui')!);registerLayout(layout);
const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: WIDTH,
  height: HEIGHT,
  backgroundColor: '#073b82',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, expandParent:false,width: WIDTH, height: HEIGHT },
  render: { antialias: true, roundPixels: false },
  scene: [Boot, Preload, Menu, MissionSelection,MissionLoader,GameScene, Showcase, Preview, AnimationLab, ErrorScene],
  audio: { disableWebAudio: false, noAudio:!gameAudioAvailable },
  input:{touch:{capture:false}},
});

layout.bind(game);
bindInputGesture(()=>{if(preferences.sound&&game.sound instanceof Phaser.Sound.WebAudioSoundManager&&game.sound.context.state!=='running'&&game.sound.context.state!=='closed')void game.sound.context.resume().catch(()=>{});});

if (import.meta.hot) import.meta.hot.dispose(() => {
  window.removeEventListener('resize', fit);
  layout.destroy();disposeInput();game.destroy(true);
});

if(new URLSearchParams(location.search).get('qa')==='1')Object.assign(window,{__MOPZANIA_INPUT_QA__:()=>({session:activeInput()?.diagnostics()??null,capabilities:deviceCapabilities.snapshot(),keyboardControllers:1})});

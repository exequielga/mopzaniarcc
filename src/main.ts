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

const host = document.querySelector<HTMLElement>('#app');
if (!host) throw new Error('Falta el contenedor principal');
function fit(): void {
  const scale = Math.min(window.innerWidth / WIDTH, window.innerHeight / HEIGHT);
  host?.style.setProperty('--fit', String(scale));
}
fit();
window.addEventListener('resize', fit);

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: WIDTH,
  height: HEIGHT,
  backgroundColor: '#073b82',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, width: WIDTH, height: HEIGHT },
  render: { antialias: true, roundPixels: false },
  scene: [Boot, Preload, Menu, MissionSelection,MissionLoader,GameScene, Showcase, Preview, AnimationLab, ErrorScene],
  audio: { disableWebAudio: false },
});

if (import.meta.hot) import.meta.hot.dispose(() => {
  window.removeEventListener('resize', fit);
  game.destroy(true);
});

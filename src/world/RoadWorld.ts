import type Phaser from'phaser';
import type{MissionConfig}from'../missions/MissionSystem';
import{RuralWorld}from'./RuralWorld';
import{roadLayout}from'./mission-layouts';
export class RoadWorld extends RuralWorld{constructor(scene:Phaser.Scene,mission:MissionConfig){super(scene,mission,roadLayout());}}

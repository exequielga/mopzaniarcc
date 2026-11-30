import type Phaser from'phaser';
import type{MissionConfig}from'../missions/MissionSystem';
import type{MissionWorld}from'./MissionWorld';
import{BridgeWorld}from'./BridgeWorld';import{RoadWorld}from'./RoadWorld';import{WaterWorld}from'./WaterWorld';import{AirportWorld}from'./AirportWorld';
import{BridgeWorld42}from'../bridge42b/BridgeWorld';
export function createMissionWorld(scene:Phaser.Scene,mission:MissionConfig):MissionWorld{
 switch(mission.environment){case'bridge':return mission.id==='MISSION_BRIDGE'&&scene.textures.exists('bridge42-background')?new BridgeWorld42(scene):new BridgeWorld(scene);case'road':return new RoadWorld(scene,mission);case'water':return new WaterWorld(scene,mission);case'airport':return new AirportWorld(scene,mission);default:throw new Error('Escenario no disponible');}
}

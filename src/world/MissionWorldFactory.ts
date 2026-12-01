import type Phaser from'phaser';
import type{MissionConfig}from'../missions/MissionSystem';
import type{MissionWorld}from'./MissionWorld';
import{BridgeWorld}from'./BridgeWorld';import{RoadWorld}from'./RoadWorld';import{WaterWorld}from'./WaterWorld';import{AirportWorld}from'./AirportWorld';
import{CinemaBridgeWorld}from'../bridge42b/CinemaBridgeWorld';
import{cinemaManifest}from'../bridge42b/CinemaAssets';
export function createMissionWorld(scene:Phaser.Scene,mission:MissionConfig):MissionWorld{
 switch(mission.environment){case'bridge':if(mission.id==='MISSION_BRIDGE'){if(!scene.textures.exists('bridge42-background'))throw new Error('Falta el escenario local del puente');return new CinemaBridgeWorld(scene,cinemaManifest);}return new BridgeWorld(scene);case'road':return new RoadWorld(scene,mission);case'water':return new WaterWorld(scene,mission);case'airport':return new AirportWorld(scene,mission);default:throw new Error('Escenario no disponible');}
}

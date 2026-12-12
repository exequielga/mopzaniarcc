import type Phaser from'phaser';
import type{MissionConfig}from'../missions/MissionSystem';
import type{MissionWorld}from'./MissionWorld';
import{BridgeWorld}from'./BridgeWorld';import{RoadWorld}from'./RoadWorld';import{WaterWorld}from'./WaterWorld';import{AirportWorld}from'./AirportWorld';
import{CinemaBridgeWorld}from'../bridge42b/CinemaBridgeWorld';
import{InauguratedBridgeWorld}from'../bridge42b/InauguratedBridgeWorld';
import{attachWorksitePresentation}from'../artistic/WorksitePresentation';
export function createMissionWorld(scene:Phaser.Scene,mission:MissionConfig):MissionWorld{
 let world:MissionWorld;
 switch(mission.environment){
  case'bridge':if(mission.id==='MISSION_BRIDGE'){if(!scene.textures.exists('bridge42-background'))throw new Error('Falta el escenario local del puente');world=new InauguratedBridgeWorld(scene);}else world=new BridgeWorld(scene);break;
  case'road':world=new RoadWorld(scene);break;
  case'water':world=new WaterWorld(scene);break;
  case'airport':world=new AirportWorld(scene);break;
  default:throw new Error('Escenario no disponible');
 }
 if(world instanceof CinemaBridgeWorld&&scene.sys.settings.key==='Game')attachWorksitePresentation(scene,world,world.view,mission.environment);
 return world;
}

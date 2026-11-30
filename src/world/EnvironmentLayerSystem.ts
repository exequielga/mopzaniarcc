import type Phaser from 'phaser';
export const ENVIRONMENT_LAYERS=[
  {id:'sky-light',asset:'sky',depth:0,x:960,y:540,width:1980,parallax:0.002},
  {id:'andes',asset:'andes',depth:1,x:960,y:611,width:1980,parallax:0.005},
  {id:'distant-nature',asset:'woodland',depth:2,x:960,y:696,width:1980,parallax:0.008},
  {id:'vegetation',asset:'forest',depth:3,x:960,y:723,width:1980,parallax:0.012},
  {id:'river',asset:'river',depth:4,x:960,y:883,width:1920,parallax:0},
  {id:'worksite',asset:'props',depth:6,x:0,y:0,width:0,parallax:0},
  {id:'bridge',asset:'bridge-parts',depth:7,x:1180,y:925,width:960,parallax:0},
  {id:'machinery',asset:'machines',depth:8,x:0,y:0,width:0,parallax:0},
  {id:'terrain',asset:'ground',depth:10,x:960,y:710,width:1980,parallax:0},
  {id:'foreground',asset:'ambient',depth:22,x:1835,y:1065,width:320,parallax:0.018},
  {id:'effects',asset:'effects',depth:35,x:0,y:0,width:0,parallax:0},
] as const;
export class EnvironmentLayerSystem {
  readonly images=new Map<string,Phaser.GameObjects.Image>();
  constructor(scene:Phaser.Scene){for(const layer of ENVIRONMENT_LAYERS){
    if(!['sky-light','andes','distant-nature','vegetation','terrain'].includes(layer.id))continue;
    const image=scene.add.image(layer.x,layer.y,layer.asset,'__BASE').setDepth(layer.depth).setName(`layer-${layer.id}`);
    image.setScale(layer.width/image.width);this.images.set(layer.id,image);
  }}
  parallax(pointer:number,time:number):void{for(const layer of ENVIRONMENT_LAYERS){const image=this.images.get(layer.id);if(image)image.x=layer.x-pointer*960*layer.parallax+(layer.id==='sky-light'?Math.sin(time*.08)*8:0);}}
}

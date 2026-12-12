import type Phaser from 'phaser';
import {VehiclePath,type VehiclePoint} from './VehicleGeometry';
interface Actor {label:string;anchor:VehiclePoint;bounds:readonly[number,number,number,number];scale:number;depth:number;wheels:readonly VehiclePoint[];shadow:{x:number;y:number;width:number;height:number}}
/** Read-only inspection. No graphics, text or listeners are allocated unless
 * ?calibration=1 is explicit. It never advances a clock or acknowledges a draw. */
export class VehicleCalibrationOverlay {
 private readonly survey:Phaser.GameObjects.Graphics;
 private readonly live:Phaser.GameObjects.Graphics;
 private readonly text:Phaser.GameObjects.Text;
 static create(scene:Phaser.Scene,routes:Readonly<Record<string,readonly VehiclePoint[]>>,surfaces:readonly(readonly VehiclePoint[])[]):VehicleCalibrationOverlay|undefined{
  return typeof location!=='undefined'&&new URLSearchParams(location.search).get('calibration')==='1'?new VehicleCalibrationOverlay(scene,routes,surfaces):undefined;
 }
 private constructor(scene:Phaser.Scene,routes:Readonly<Record<string,readonly VehiclePoint[]>>,surfaces:readonly(readonly VehiclePoint[])[]){
  this.survey=scene.add.graphics().setDepth(40);this.live=scene.add.graphics().setDepth(41);
  this.text=scene.add.text(16,16,'CALIBRACIÓN 05-I.8',{fontFamily:'monospace',fontSize:'16px',color:'#ffffff',backgroundColor:'#10243bd9'}).setDepth(42);
  this.survey.lineStyle(1,0x99ff66,.8);for(const polygon of surfaces)this.survey.strokePoints(polygon.map(p=>({x:p[0],y:p[1]})),true);
  for(const points of Object.values(routes)){
   const path=new VehiclePath(points);this.survey.lineStyle(2,0x00eeff,.9);this.survey.strokePoints(Array.from({length:81},(_,i)=>{const p=path.at(i/80);return{x:p[0],y:p[1]};}),false);
   this.survey.fillStyle(0xffd44a);for(const p of points)this.survey.fillCircle(p[0],p[1],3);
  }
 }
 update(actors:readonly Actor[]):void{
  this.live.clear();const labels=['CALIBRACIÓN 05-I.8 · cian=ruta · verde=superficie · amarillo=ruedas · magenta=oclusión'];
  for(const a of actors){
   const [x,y,r,b]=a.bounds;this.live.lineStyle(1,0x00eeff).strokeRect(x,y,r-x,b-y);
   this.live.lineStyle(2,0xffffff).lineBetween(a.anchor[0]-6,a.anchor[1],a.anchor[0]+6,a.anchor[1]).lineBetween(a.anchor[0],a.anchor[1]-6,a.anchor[0],a.anchor[1]+6);
   this.live.fillStyle(0xffd44a);for(const p of a.wheels)this.live.fillCircle(p[0],p[1],3);
   this.live.lineStyle(1,0xff88dd).strokeEllipse(a.shadow.x,a.shadow.y,a.shadow.width,a.shadow.height);
   labels.push(`${a.label} · escala ${a.scale.toFixed(3)} · profundidad ${a.depth.toFixed(3)} · pivote ${a.anchor.map(n=>n.toFixed(1)).join(',')}`);
  }
  this.text.setText(labels.join('\n'));
 }
 destroy():void{this.survey.destroy();this.live.destroy();this.text.destroy();}
}

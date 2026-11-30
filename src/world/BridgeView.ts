import Phaser from 'phaser';

export interface InstalledPart { id:string; stage:number; at:number; x:number;y:number;width:number;dependencies:readonly string[]; image:Phaser.GameObjects.Image; reflection:Phaser.GameObjects.Image }
/** One structural layout, preserving the native proportions of each component. */
export class BridgeView {
  readonly components:InstalledPart[]=[];
  readonly parts:Phaser.GameObjects.Image[]=[];
  stage=0;
  constructor(scene:Phaser.Scene,x=1180,bottom=925,width=960){
    const unit=width/960,left=x-width/2;
    const add=(id:string,frame:string,stage:number,at:number,px:number,py:number,w:number,dependencies:string[]):void=>{
      const image=scene.add.image(left+px*unit,bottom+py*unit,'bridge-parts',frame).setOrigin(.5,1).setDepth(7);
      image.setScale(w*unit/image.width).setVisible(false);
      const reflection=scene.add.image(image.x,1540-image.y,'bridge-parts',frame).setOrigin(.5,0).setScale(image.scaleX).setFlipY(true).setTint(0x278ca3).setAlpha(.13).setDepth(5.5).setVisible(false);
      this.components.push({id,stage,at,x:image.x,y:image.y,width:image.displayWidth,dependencies,image,reflection});this.parts.push(image);
    };
    for(let i=0;i<4;i++)add(`foundation-${i}`,'foundation',1,650+i*210,30+i*300,-10,118,[]);
    for(let i=0;i<4;i++)add(`pier-${i}`,'pier',2,1700+i*240,30+i*300,-31,104,[`foundation-${i}`]);
    const pier=this.components.find(p=>p.id==='pier-0')!;
    const bearing=(pier.y-pier.image.displayHeight+13*unit-bottom)/unit;
    for(let i=0;i<3;i++)add(`girder-${i}`,'girder',3,3000+i*310,180+i*300,bearing+7,320,[`pier-${i}`,`pier-${i+1}`]);
    const girder=this.components.find(p=>p.id==='girder-0')!;
    const deckPlane=(girder.y-girder.image.displayHeight+15*unit-bottom)/unit;
    for(let i=0;i<3;i++)add(`deck-${i}`,'deck',4,4300+i*260,180+i*300,deckPlane+6,324,[`girder-${i}`]);
    const deck=this.components.find(p=>p.id==='deck-0')!;
    const roadPlane=(deck.y-deck.image.displayHeight+24*unit-bottom)/unit;
    for(let i=0;i<3;i++)add(`pavement-${i}`,'pavement',5,5400+i*140,180+i*300,roadPlane+6,320,[`deck-${i}`]);
    for(let i=0;i<3;i++)add(`rail-${i}`,'rail',5,5930+i*170,180+i*300,roadPlane-3,320,[`pavement-${i}`]);
    add('abutment-left','abutment',2,2700,0,-15,120,['foundation-0']);
    add('abutment-right','abutment',2,2860,960,-15,120,['foundation-3']);
    add('road-sign','sign',6,6700,975,roadPlane,48,['pavement-2']);
    for(const [i,px]of [-570,-270,-120,1110].entries())add(`approach-${i}`,'pavement',5,6400+i*60,px,roadPlane+6,320,['pavement-0']);
    this.setStage(0);
  }
  setStage(stage:number):void{this.stage=Phaser.Math.Clamp(Math.round(stage),0,6);for(const p of this.components){p.image.setVisible(p.stage<=this.stage);p.reflection.setVisible(p.stage<=this.stage&&p.stage<5);}}
  construct(elapsed:number):void{for(const p of this.components){const ready=elapsed>=p.at;p.image.setVisible(ready);p.reflection.setVisible(ready&&p.stage<5);}}
  get roadY():number{const p=this.components.find(p=>p.id==='pavement-0')!;return p.y-p.image.displayHeight*.64;}
  pending(elapsed:number):InstalledPart|undefined{return [...this.components].sort((a,b)=>a.at-b.at).find(p=>p.at>elapsed);}
  manifest():unknown{return this.components.map(({id,stage,at,x,y,width,dependencies})=>({id,stage,at,x,y,width,dependencies:[...dependencies],pivot:{x:.5,y:1}}));}
}

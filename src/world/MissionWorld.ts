import type Phaser from'phaser';
import type{InstalledPart}from'./BridgeView';
export interface ConstructionView {
 readonly components:InstalledPart[];readonly parts:Phaser.GameObjects.Image[];stage:number;readonly roadY:number;
 readonly availability?:'pending'|'ready';readonly complete?:boolean;readonly label?:string;
 setStage(stage:number):void;construct(elapsed:number):void;pending(elapsed:number):InstalledPart|undefined;manifest():unknown;
}
export interface MissionWorld {
 readonly view:ConstructionView;readonly shadow:Phaser.GameObjects.Image;
 update(delta:number):void;construction(elapsed:number):void;destroy():void;
 prepareConstruction?():void;
 readonly readyForVictory?:boolean;
 readonly constructionLabel?:string;
 readonly inaugurationMessage?:string|undefined;
 setPaused?(value:boolean):void;
 startInauguration?(hero:Phaser.GameObjects.Sprite):void;
 presentResults?(hero:Phaser.GameObjects.Sprite):void;
 diagnostics():{environment:string;layers:number;components:number};
}

import type Phaser from 'phaser';
import type {ConstructionView} from '../world/MissionWorld';
import type {InstalledPart} from '../world/BridgeView';

/** The rejected assembled bridge must never serve as an artistic fallback.
 * Until a complete scene sequence passes review, the original terrain remains
 * visible and neither construction completion nor traffic can be granted. */
export class UnbuiltBridgeView implements ConstructionView {
 readonly components:InstalledPart[]=[];
 readonly parts:Phaser.GameObjects.Image[]=[];
 readonly roadY=470*1080/941;
 readonly availability='pending' as const;
 readonly complete=false;
 readonly label='Construcción en preparación';
 readonly stage=0;
 setStage(_stage:number):void{}
 construct(_elapsed:number):void{}
 pending(_elapsed:number):undefined{return undefined;}
 manifest():unknown{return [];}
}

import type Phaser from 'phaser';
import type {Category} from '../gameplay/types';
import {objectDefinition,objectUrl} from './ObjectCatalog';

/** A short, non-modal explanation on the first real capture of each category. */
export class CollectionLearning {
 private readonly seen=new Set<Category>();
 private readonly queue:Category[]=[];
 private readonly node=document.createElement('aside');
 private active=false;
 constructor(private readonly scene:Phaser.Scene,root:HTMLElement){this.node.className='capture-meaning';this.node.hidden=true;this.node.setAttribute('role','status');root.append(this.node);}
 collected(id:Category):void {if(this.seen.has(id))return;this.seen.add(id);this.queue.push(id);this.next();}
 private next():void {
  if(this.active)return;const id=this.queue.shift();if(!id)return;this.active=true;const d=objectDefinition(id);
  this.node.innerHTML=`<img src="${objectUrl(id)}" alt=""><b>${d.childName}</b><span>${d.description}</span>`;this.node.hidden=false;this.node.dataset.kind=id;
  this.scene.time.delayedCall(3800,()=>{this.active=false;this.node.hidden=true;this.next();});
 }
 clear():void {this.queue.length=0;this.node.remove();}
}

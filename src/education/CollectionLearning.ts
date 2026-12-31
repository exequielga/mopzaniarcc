import type Phaser from 'phaser';
import {CATEGORIES,type Category,type ItemKind} from '../gameplay/types';
import {objectDefinition,objectUrl} from './ObjectCatalog';
import {controlMode} from '../input/InputManager';
import './hormigon-guide.css';

import {benefits} from './WorkBenefits';
const lessons:Record<Category,string>={
 profesionales:'Los profesionales saben cómo hacer la obra.',
 experiencia:'Las obras anteriores muestran lo que sabe hacer tu equipo.',
 recursos:'Con los recursos se compran materiales y herramientas.',
 documentos:'El Registro revisa estos papeles para conocer a tu empresa.'
};
type Counts=Readonly<Record<Category,number>>;
type Item={readonly active:boolean;readonly x:number;readonly physicalY:number;readonly radius:number};
type Tip={id:string;title:string;body:string;happy?:boolean;expires?:number};

/** One reusable, non-modal guide driven only by active gameplay time. */
export class CollectionLearning {
 private readonly node=document.createElement('aside');
 private readonly portrait=document.createElement('canvas');
 private readonly icon=document.createElement('img');
 private avoid=false;
 private duration=0;
 private readonly title=document.createElement('strong');
 private readonly body=document.createElement('p');
 private readonly seen=new Set<Category>();
 private readonly completed=new Set<Category>();
 private readonly queue:Tip[]=[];
 private readonly observer:ResizeObserver|undefined;
 private readonly world:HTMLCanvasElement|null;
 private area:{left:number;right:number;top:number;bottom:number}|undefined;
 private current:Tip|undefined;
 private now=0;
 private since=0;
 private visibleMs=0;
 private nextAt=850;
 private lastError=-15000;
 private reminder=false;
 private introduced=false;
 private finished=false;
 private closed=false;

 constructor(private readonly scene:Phaser.Scene,root:HTMLElement,work:keyof typeof benefits='bridge'){
  this.node.className='capture-meaning hormigon-guide';
  this.node.hidden=true;
  this.node.dataset.benefit=benefits[work];
  this.node.setAttribute('role','status');
  this.node.setAttribute('aria-atomic','true');
  this.portrait.width=this.portrait.height=144;
  this.portrait.setAttribute('aria-hidden','true');
  this.icon.alt='';this.icon.hidden=true;
  this.node.append(this.portrait,this.icon,this.title,this.body);
  root.append(this.node);
  this.world=document.querySelector<HTMLCanvasElement>('#game canvas');
  this.observer=typeof ResizeObserver==='undefined'?undefined:new ResizeObserver(()=>this.measure());
  this.observer?.observe(this.node);
  this.observer?.observe(root);
  if(this.world)this.observer?.observe(this.world);
 }
 private measure():void{
  if(!this.world||this.node.hidden||this.closed)return;
  const w=this.world.getBoundingClientRect(),r=this.node.getBoundingClientRect();
  if(w.width&&w.height)this.area={left:(r.left-w.left)*1920/w.width,right:(r.right-w.left)*1920/w.width,
   top:(r.top-w.top)*1080/w.height,bottom:(r.bottom-w.top)*1080/w.height};
 }
 private draw(happy:boolean):void{
  const pose=happy?'celebrate':'idle',key='bridge42-hero-'+pose;
  const frame=this.scene.textures.exists(key)?this.scene.textures.getFrame(key,'hero-'+pose+'-00'):null;
  const ctx=this.portrait.getContext('2d');
  this.portrait.hidden=!frame||!ctx;
  if(!frame||!ctx)return;
  const size=frame.cutWidth*.5;
  ctx.clearRect(0,0,144,144);
  ctx.drawImage(frame.source.image as CanvasImageSource,frame.cutX+frame.cutWidth*.24,
   frame.cutY+frame.cutHeight*(happy ? .35 : .29),size,size,0,0,144,144);
 }
 private show(tip:Tip):void{
  this.current=tip;this.since=this.now;this.visibleMs=0;
  this.node.dataset.kind=tip.id;
  this.node.dataset.mood=tip.happy?'happy':'help';
  this.icon.hidden=true;
  this.draw(!!tip.happy);
  this.duration=Math.min(8500,Math.max(4400,tip.body.split(/\s+/).length*650));
  if(tip.id==='avoid')this.node.dataset.lastAdvice=tip.body;
  if(tip.id!=='goal'&&tip.id!=='avoid'){
   const memory=document.createElement('span');
   memory.hidden=true;memory.className='guide-memory';memory.textContent=tip.body;
   this.node.append(memory);
  }
  this.title.textContent='Hormigón · '+tip.title;
  this.body.textContent=tip.body;
  this.node.hidden=false;
  this.measure();
 }
 private hide():void{
  this.node.hidden=true;this.current=undefined;this.nextAt=this.now+1250;
 }
 collected(id:Category,done=false):void{
  if(this.closed||this.finished)return;
  const label=objectDefinition(id).childName;
  if(!this.seen.has(id)){
   this.seen.add(id);
   this.queue.push({id,title:label,body:lessons[id]});
  }
  if(done&&!this.completed.has(id)){
   this.completed.add(id);
   if(this.completed.size===1)this.queue.unshift({id:'ready',title:'¡Muy bien!',body:'¡Completaste '+label.toLowerCase()+'!',happy:true,expires:this.now+6500});
  }
 }
 mistake(kind:ItemKind):void{
  if(this.closed||this.finished||this.now-this.lastError<13000)return;
  this.lastError=this.now;
  this.avoid=true;
  this.node.dataset.lastAdvice='Deja pasar '+objectDefinition(kind).childName.toLowerCase()+'. Busca un requisito pendiente.';

 }
 update(now:number,remaining:number,counts:Counts,targets:Counts,items:readonly Item[]):void{
  if(this.closed)return;
  const delta=Math.max(0,now-this.now);
  this.now=now;
  if(remaining<=2200){if(this.current)this.hide();return;}
  if(!this.introduced&&now>=850){
   this.introduced=true;
   this.queue.unshift({id:'move',title:'¡Vamos!',body:controlMode()==='TOUCH'?'Mantén una flecha pulsada para moverte.':'Usa las flechas ← → o A y D.'},
    {id:'registry',title:'Registro MOP',body:'El Registro del MOP revisa los requisitos de tu empresa.'},
    {id:'roles',title:'El equipo',body:'Los consultores diseñan la obra. Los contratistas la construyen.'});
  }
  if(!this.finished&&this.completed.size===CATEGORIES.length){
   this.finished=true;this.queue.length=0;
   this.show({id:'benefit',title:'¡Equipo listo!',body:'¡Reuniste los cuatro requisitos!',happy:true});
  }else if(!this.finished){
   const correcting=this.avoid||this.current?.id==='avoid';
   const pending=correcting||this.current?.id==='goal'||(!this.reminder&&remaining<=15000);
   if(pending){
    this.avoid=false;
    const key=CATEGORIES.find(k=>counts[k]<targets[k]);
    if(key){
     const left=targets[key]-counts[key],label=objectDefinition(key).childName;
     const body=correcting?'Deja pasar ese objeto. Busca '+label.toLowerCase()+'.':
      label+' · '+(left===1?'falta 1 objeto.':'faltan '+left+' objetos.');
     if(!correcting){this.reminder=true;this.queue.length=0;}
     if(body!==this.current?.body){
      this.show({id:correcting?'avoid':'goal',title:correcting?'¡Tú puedes!':'¡Vamos!',body});
      this.portrait.hidden=true;
      this.icon.src=objectUrl(key);this.icon.hidden=false;
     }
    }
   }
  }
  if(!this.current&&now>=this.nextAt){
   while(this.queue.length){
    const tip=this.queue.shift()!;
    if(tip.expires!==undefined&&tip.expires<now)continue;
    this.show(tip);break;
   }
  }
  if(!this.current)return;
  // Yield to falling objects. The cached rectangle is in Phaser world units.
  const a=this.area;
  let covered=false;
  if(a)for(const item of items){
   if(!item.active)continue;
   const pad=item.radius+8;
   if(item.x+pad>=a.left&&item.x-pad<=a.right&&item.physicalY+pad>=a.top&&item.physicalY-pad<=a.bottom){covered=true;break;}
  }
  this.node.classList.toggle('guide-covered',covered);
  if(!covered&&this.since!==now)this.visibleMs+=delta;
  if(this.visibleMs>=this.duration||(this.current.id!=='avoid'&&now-this.since>=this.duration+3500))this.hide();
 }
 clear():void{
  this.closed=true;this.observer?.disconnect();this.queue.length=0;this.node.remove();
 }
}

export interface DecodedDrawing {readonly width:number;readonly height:number;close():void}
export interface BitmapWindowOptions {readonly ahead?:2|3|4;readonly budgetBytes?:number;readonly concurrency?:1|2}
interface Job<T> {readonly promise:Promise<T>;readonly resolve:(value:T)=>void;readonly reject:(reason:unknown)=>void;running:boolean}

/** Compressed sources stay with the owner. Only the current drawing, a bounded
 * look-ahead and the verified final drawing are decoded. In-flight reservations
 * count against the same memory budget, including cancelled/stale jobs. */
export class BitmapWindow<T extends DecodedDrawing> {
 private readonly bitmaps=new Map<number,T>();private readonly jobs=new Map<number,Job<T>>();
 private wanted=new Set<number>();private disposed=false;private active=0;
 private readonly slots:number;readonly ahead:number;readonly budgetBytes:number;
 private readonly concurrency:number;private decoded=0;private closed=0;private peak=0;private peakReserved=0;
 private readonly times:{index:number;ms:number}[]=[];
 constructor(private readonly count:number,private readonly bytesPerDrawing:number,private readonly decode:(index:number)=>Promise<T>,options:BitmapWindowOptions={}){
  this.budgetBytes=options.budgetBytes??48*1024*1024;this.concurrency=options.concurrency??2;
  this.slots=Math.floor(this.budgetBytes/bytesPerDrawing);
  if(!Number.isInteger(count)||count<1||!Number.isFinite(bytesPerDrawing)||bytesPerDrawing<=0||!Number.isFinite(this.budgetBytes)||![1,2].includes(this.concurrency)||(options.ahead!==undefined&&![2,3,4].includes(options.ahead))||this.slots<Math.min(count,3))throw new Error('Presupuesto de decodificación insuficiente');
  this.ahead=Math.max(1,Math.min(options.ahead??2,this.slots-2));
 }
 get(index:number):T|undefined{return this.bitmaps.get(index);}
 setWindow(index:number):Promise<void>{
  if(!Number.isInteger(index)||index<0||index>=this.count)return Promise.reject(new Error('Índice de ventana inválido'));
  if(this.disposed)return Promise.reject(new Error('Ventana de dibujos cancelada'));
  this.wanted=new Set([index,...Array.from({length:this.ahead},(_,n)=>index+n+1),this.count-1].filter(i=>i>=0&&i<this.count));
  for(const[i,b]of this.bitmaps)if(!this.wanted.has(i)){b.close();this.closed++;this.bitmaps.delete(i);}
  for(const[i,job]of this.jobs)if(!job.running&&!this.wanted.has(i)){this.jobs.delete(i);job.reject(new Error('Precarga sustituida'));}
  return Promise.all([...this.wanted].map(i=>this.ensure(i))).then(()=>{});
 }
 ensure(index:number):Promise<T>{
  if(this.disposed||!this.wanted.has(index))return Promise.reject(new Error('Dibujo fuera de la ventana activa'));
  const bitmap=this.bitmaps.get(index);if(bitmap)return Promise.resolve(bitmap);
  const existing=this.jobs.get(index);if(existing)return existing.promise;
  let resolve!:(value:T)=>void,reject!:(reason:unknown)=>void;
  const promise=new Promise<T>((yes,no)=>{resolve=yes;reject=no;});
  this.jobs.set(index,{promise,resolve,reject,running:false});this.pump();return promise;
 }
 private pump():void{
  if(this.disposed)return;
  for(const[index,job]of this.jobs){
   if(this.active>=this.concurrency||this.bitmaps.size+this.active>=this.slots)break;
   if(job.running)continue;job.running=true;this.active++;
   this.peakReserved=Math.max(this.peakReserved,this.bitmaps.size+this.active);const began=performance.now();
   void Promise.resolve().then(()=>this.decode(index)).then(bitmap=>{
    this.decoded++;this.times.push({index,ms:performance.now()-began});
    if(this.disposed||!this.wanted.has(index)){bitmap.close();this.closed++;job.reject(new Error('Dibujo decodificado después de cancelación'));}
    else{this.bitmaps.set(index,bitmap);this.peak=Math.max(this.peak,this.bitmaps.size);job.resolve(bitmap);}
   },error=>job.reject(error)).finally(()=>{this.jobs.delete(index);this.active--;this.pump();});
  }
 }
 diagnostics(){return{ahead:this.ahead,budgetBytes:this.budgetBytes,concurrency:this.concurrency,resident:this.bitmaps.size,inFlight:this.active,queued:[...this.jobs.values()].filter(j=>!j.running).length,residentRGBABytes:this.bitmaps.size*this.bytesPerDrawing,peakResident:this.peak,peakReservedRGBABytes:this.peakReserved*this.bytesPerDrawing,decoded:this.decoded,closed:this.closed,decodeTimes:[...this.times],disposed:this.disposed};}
 destroy():void{
  if(this.disposed)return;this.disposed=true;this.wanted.clear();
  for(const bitmap of this.bitmaps.values()){bitmap.close();this.closed++;}this.bitmaps.clear();
  for(const[index,job]of this.jobs)if(!job.running){this.jobs.delete(index);job.reject(new Error('Precarga cancelada'));}
 }
}

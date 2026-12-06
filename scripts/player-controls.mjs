/** Browser-side test driver. Observes snapshots, sends ordinary physical keyboard
 * or CDP touch contacts; never writes game state, position, score or time. */
export class PlayerControls {
 constructor(page){this.page=page;this.held=0;this.mode='KEYBOARD';this.cdp=null;}
 async hold(direction,mode=this.mode){
  if(mode!==this.mode){await this.release();this.mode=mode;}
  if(direction===this.held)return;
  await this.release();
  if(!direction)return;
  if(this.mode==='TOUCH'){
   this.cdp??=await this.page.context().newCDPSession(this.page);
   const b=await this.page.locator(direction<0?'#touch-left':'#touch-right').boundingBox();
   if(!b)throw Error('El control táctil no está visible');
   await this.cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:21,x:b.x+b.width/2,y:b.y+b.height/2}]});
  }else await this.page.keyboard.down(direction<0?'ArrowLeft':'ArrowRight');
  this.held=direction;
 }
 async release(){
  if(!this.held)return;
  if(this.mode==='TOUCH')await this.cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  else await this.page.keyboard.up(this.held<0?'ArrowLeft':'ArrowRight');
  this.held=0;
 }
 async steer(s,target){
  const mode=s.input?.mode??this.mode,delta=Math.max(210,Math.min(1710,target))-s.x;
  const velocity=s.velocity??0,stop=velocity*Math.abs(velocity)/(2*7200);
  const error=delta-stop;
  await this.hold(Math.abs(error)<18+Math.abs(velocity)*.035?0:Math.sign(error),mode);
 }
 async collect(s){
  if(s.missionState!=='PLAYING'||s.state==='finished'){await this.release();return;}
  const item=s.items.filter(i=>!['banana','calcetin','lata','pez'].includes(i.kind)&&i.y+42<s.basket.y-3).sort((a,b)=>a.arrivalAt-b.arrivalAt)[0];
  if(item)await this.steer(s,item.x-(s.basket.x-s.x));else await this.hold(0,s.input?.mode);
 }
}

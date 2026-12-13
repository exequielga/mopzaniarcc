/** Browser-side test driver. Observes snapshots, sends ordinary physical keyboard
 * or CDP touch contacts; never writes game state, position, score or time. */
export class PlayerControls {
 constructor(page){this.page=page;this.held=0;this.mode='KEYBOARD';this.cdp=null;this.lastElapsed=undefined;this.observationSeconds=.04;}
 async hold(direction,mode=this.mode){
  if(mode!==this.mode){await this.release();this.mode=mode;}
  if(direction===this.held)return;
  await this.release();
  if(!direction)return;
  if(this.mode==='TOUCH'){
   this.cdp??=await this.page.context().newCDPSession(this.page);
   const b=await this.page.locator(direction<0?'#touch-left':'#touch-right').boundingBox();
   // A real capture can finish the round between the read-only snapshot and
   // this DOM lookup. The next observation verifies the resulting game state.
   if(!b)return;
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
  if(this.lastElapsed!==undefined&&s.elapsed>this.lastElapsed){const observed=Math.min(.3,(s.elapsed-this.lastElapsed)/1000);this.observationSeconds=this.observationSeconds*.45+observed*.55;}
  else if(this.lastElapsed!==undefined&&s.elapsed<this.lastElapsed)this.observationSeconds=.04;
  this.lastElapsed=s.elapsed;
  const velocity=s.velocity??0,stop=velocity*Math.abs(velocity)/(2*7200);
  const error=delta-stop;
  // Brake using the observed input sampling latency. Browser recording can
  // make a nominal35ms poll take200ms; a fixed deadband overshoots the basket.
  const tolerance=Math.max(14,Math.min(40,s.basket.width/2-12));
  await this.hold(Math.abs(error)<Math.min(tolerance,18+Math.abs(velocity)*(.035+this.observationSeconds*.5))?0:Math.sign(error),mode);
 }
 async collect(s,requirementsOnly=false,categoriesOnly=false){
  if(s.missionState!=='PLAYING'||s.state==='finished'){await this.release();return;}
  const available=s.items.filter(i=>!['banana','calcetin','lata','pez'].includes(i.kind)&&i.y+42<s.basket.y-3).sort((a,b)=>a.arrivalAt-b.arrivalAt);
  // Prioritize the missing categories a visitor needs to finish the work.
  // Optional stars/powers must not pull the acceptance player away from the
  // last required document or professional. All movement remains ordinary input.
  const item=categoriesOnly?available.find(i=>Object.hasOwn(s.requirements,i.kind)):available.find(i=>Object.hasOwn(s.requirements,i.kind)&&s.requirements[i.kind]<3)??(requirementsOnly?undefined:available[0]);
  if(categoriesOnly){
   // A streak inspection must actively step aside from a distractor between
   // two requirements in the same column. Merely ignoring it still catches it.
   const dangers=s.items.filter(i=>['banana','calcetin','lata','pez'].includes(i.kind)&&i.y+42>s.basket.y-210&&i.y+42<s.basket.y+s.basket.height+10),reach=s.basket.width/2+42*.45+24;
   const wanted=item?.x??s.basket.x,candidates=[wanted,210,1710,...dangers.flatMap(i=>[i.x-reach-50,i.x+reach+50])].map(x=>Math.max(210,Math.min(1710,x)));
   const safe=candidates.filter(x=>dangers.every(i=>Math.abs(x-i.x)>reach)).sort((a,b)=>Math.abs(a-wanted)+.1*Math.abs(a-s.basket.x)-Math.abs(b-wanted)-.1*Math.abs(b-s.basket.x));
   if(safe.length)await this.steer(s,safe[0]-(s.basket.x-s.x));else await this.hold(0,s.input?.mode);
   return;
  }
  if(item)await this.steer(s,item.x-(s.basket.x-s.x));else await this.hold(0,s.input?.mode);
 }
 /** Independent input cadence: recording/DOM assertions may be slow, but they
  * must not postpone a real key/touch release. Only read-only QA snapshots and
  * the same ordinary input methods above are used. No browser/game state writes. */
 follow({requirementsOnly=false,distractors=false,categoriesOnly=false}={}){
  let running=true,failure;
  const task=(async()=>{while(running){
   const s=await this.page.evaluate(()=>{const q=window.__MOPZANIA_QA__?.();return q?.state==='playing'?{state:q.state,missionState:q.missionState,x:q.x,velocity:q.velocity,basket:q.basket,requirements:q.requirements,elapsed:q.elapsed,input:q.input,items:q.items}:undefined;});
   if(s&&distractors){const item=s.items.filter(i=>['banana','calcetin','lata','pez'].includes(i.kind)&&i.y+42<s.basket.y-3).sort((a,b)=>a.arrivalAt-b.arrivalAt)[0];if(item)await this.steer(s,item.x-(s.basket.x-s.x));else await this.hold(0,s.input.mode);}
   else if(s)await this.collect(s,requirementsOnly,categoriesOnly);else await this.release();
   await new Promise(done=>setTimeout(done,25));
  }})().catch(error=>{failure=error;running=false;});
  return{get error(){return failure;},stop:async()=>{running=false;await task;await this.release();}};
 }
}

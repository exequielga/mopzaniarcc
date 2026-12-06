import {spawn} from 'node:child_process';
import {access,readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';

/** Actual CDP browser frames, including DOM HUD. One cumulative timestamp grid
 * avoids independently rounding every screencast interval and stretching time.
 * Holds repeat only the last actual captured pixels; no game state is changed. */
export async function captureBrowserVideo(context,page,output){
 const registry=JSON.parse(await readFile(new URL('../node_modules/playwright-core/browsers.json',import.meta.url),'utf8'));
 const revision=registry.browsers.find(b=>b.name==='ffmpeg').revision;
 const executable=resolve(process.env.PLAYWRIGHT_BROWSERS_PATH??resolve(process.env.LOCALAPPDATA,'ms-playwright'),'ffmpeg-'+revision,'ffmpeg-win64.exe');await access(executable);
 const fps=25,client=await context.newCDPSession(page),processVideo=spawn(executable,['-hide_banner','-loglevel','error','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','pipe:0','-an','-c:v','vp8','-deadline','realtime','-speed','8','-crf','8','-b:v','1M','-threads','1','-vf','scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2:color=0x10234d','-y',output],{stdio:['pipe','ignore','pipe'],windowsHide:true});
 let stderr='',failure,first,last,previous,written=0,received=0,stopped=false,queue=Promise.resolve(),result;
 processVideo.stderr.on('data',data=>{stderr=(stderr+data).slice(-8000);});processVideo.stdin.on('error',error=>{failure=error;});
 const closed=new Promise((done,reject)=>{processVideo.once('error',reject);processVideo.once('close',code=>code===0?done():reject(Error('Browser capture encoder: '+stderr)));});closed.catch(error=>{failure=error;});
 const until=stamp=>{
  if(first===undefined||!previous)return;
  const target=Math.max(0,Math.round((stamp-first)*fps)),count=Math.max(0,target-written),buffer=previous;written+=count;
  if(count)queue=queue.then(async()=>{for(let i=0;i<count;i++){if(failure)throw failure;await new Promise((done,reject)=>processVideo.stdin.write(buffer,error=>error?reject(error):done()));}});
  queue.catch(error=>{failure=error;});
 };
 const frame=event=>{
  void client.send('Page.screencastFrameAck',{sessionId:event.sessionId}).catch(()=>{});
  if(stopped)return;
  const stamp=event.metadata.timestamp;assert(Number.isFinite(stamp),'The capture needs real frame timestamps');
  if(last!==undefined&&stamp<last)return;
  if(first===undefined){assert(Math.abs(Date.now()-stamp*1000)<2000,'Frame timestamp must use the same wall clock');first=stamp;}
  until(stamp);last=stamp;previous=Buffer.from(event.data,'base64');received++;
 };
 client.on('Page.screencastFrame',frame);
 await client.send('Page.startScreencast',{format:'jpeg',quality:90,maxWidth:1280,maxHeight:720,everyNthFrame:1});
 return {async stop(){
  if(result)return result;stopped=true;await client.send('Page.stopScreencast');const end=Date.now()/1000;until(end);await queue;processVideo.stdin.end();await closed;client.off('Page.screencastFrame',frame);await client.detach();
  assert(first!==undefined&&written>0&&received>0);
  result={startedAt:first*1000,stoppedAt:end*1000,durationMs:(end-first)*1000,encodedDurationMs:written/fps*1000,fps,receivedFrames:received,encodedFrames:written,method:'Actual full-browser CDP frames on one cumulative timestamp grid; real pixels only. 25FPS evidence, independent of game rendering FPS. No interval-by-interval minimum-frame rounding.'};
  assert(Math.abs(result.encodedDurationMs-result.durationMs)<=1000/fps);return result;
 }};
}

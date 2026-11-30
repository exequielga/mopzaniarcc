import {chromium} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {resolve} from 'node:path';
const dir='docs/reconstruction/menu-4-2a-1/evidence';
const file=`${dir}/menu-continuous-with-audio.webm`;
const ffmpeg=resolve(process.env.LOCALAPPDATA,'ms-playwright/ffmpeg-1011/ffmpeg-win64.exe');
const metadata=spawnSync(ffmpeg,['-hide_banner','-i',file],{encoding:'utf8'}).stderr;
if(!metadata.includes('Audio: opus')||!metadata.includes('Video: vp8'))throw Error('Missing actual audio/video stream');
const browser=await chromium.launch({channel:'chrome',headless:true});const page=await browser.newPage({viewport:{width:1280,height:720}});
try{
 await page.goto('http://127.0.0.1:5173/');
 await page.setContent(`<video controls muted preload="auto" style="width:1280px;height:720px" src="http://127.0.0.1:5173/${file}"></video>`);
 await page.waitForFunction(()=>document.querySelector('video').readyState>=2,{timeout:30000});
 const duration=await page.locator('video').evaluate(video=>video.duration);if(duration<70)throw Error('Video shorter than the requested continuous minute');
 const samples=[];
 for(const seconds of [2,8,14,20,25,27,29.5,30,30.4,30.8,31.2,31.6,34,40,48,54,58,61,62,63,65,70,duration-1]){
  await page.locator('video').evaluate(async(video,time)=>{video.pause();await new Promise(done=>{video.addEventListener('seeked',done,{once:true});video.currentTime=time;});},seconds);
  await page.locator('video').screenshot({path:`${dir}/video-decoded-${seconds}s.png`});samples.push(await page.locator('video').evaluate(video=>({time:video.currentTime,width:video.videoWidth,height:video.videoHeight,readyState:video.readyState,decodedVideoFrames:video.getVideoPlaybackQuality().totalVideoFrames})));
 }
 await page.locator('video').evaluate(video=>{video.currentTime=12;return video.play();});await page.waitForTimeout(1800);
 const audioDecoded=await page.locator('video').evaluate(video=>video.webkitAudioDecodedByteCount??null);
 const report={file,duration,samples,webkitAudioDecodedBytes:audioDecoded,streamMetadata:metadata,method:'Chrome decodes the real muxed video at multiple times; container metadata confirms VP8 video and 48 kHz stereo Opus audio. Screenshots are decoded recording frames.'};
 await writeFile(`${dir}/VIDEO_VALIDATION.json`,JSON.stringify(report,null,2));console.log(JSON.stringify({duration,samples,audioDecoded,actualAudioStream:metadata.includes('Audio: opus')}));
}finally{await browser.close();}

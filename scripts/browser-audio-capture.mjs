export async function captureBrowserAudio(context) {
await context.addInitScript(()=>{
 const connect=AudioNode.prototype.connect,captures=[],armed={value:false};
 AudioNode.prototype.connect=function(destination,...args){
  const result=connect.call(this,destination,...args);
  if(destination instanceof AudioDestinationNode){
   const ctx=this.context,dest=ctx.createMediaStreamDestination(),analyser=ctx.createAnalyser();analyser.fftSize=2048;
   connect.call(this,dest);connect.call(this,analyser);
   const recorder=new MediaRecorder(dest.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:128000}),chunks=[],samples=[];
   const capture={ctx,recorder,chunks,samples,startedAt:null,analyser};captures.push(capture);
   recorder.ondataavailable=event=>{if(event.data.size)chunks.push(event.data);};
   const start=()=>{if(armed.value&&ctx.state==='running'&&recorder.state==='inactive'&&capture.startedAt===null){capture.startedAt=Date.now();recorder.start(1000);}};
   ctx.addEventListener('statechange',start);start();
  }
  return result;
 };
 window.__BRIDGE_CAPTURE__={
  arm(){armed.value=true;for(const c of captures)if(c.ctx.state==='running'&&c.recorder.state==='inactive'&&c.startedAt===null){c.startedAt=Date.now();c.recorder.start(1000);}},
  sample(){for(const c of captures){const data=new Float32Array(c.analyser.fftSize);c.analyser.getFloatTimeDomainData(data);c.samples.push({at:Date.now(),rms:Math.sqrt(data.reduce((n,v)=>n+v*v,0)/data.length),peak:Math.max(...data.map(Math.abs)),context:c.ctx.state});}},
  async finish(){const c=captures.find(c=>c.startedAt!==null);if(!c)throw Error('No actual browser audio recording');await new Promise(done=>{c.recorder.onstop=done;c.recorder.stop();});const blob=new Blob(c.chunks,{type:c.recorder.mimeType});const base64=await new Promise(done=>{const reader=new FileReader();reader.onload=()=>done(reader.result.split(',')[1]);reader.readAsDataURL(blob);});return{base64,startedAt:c.startedAt,samples:c.samples,mime:c.recorder.mimeType,bytes:blob.size};}
 };
});

}

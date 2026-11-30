import {spawn,execFile} from 'node:child_process';
import {readFile,access} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
import http from 'node:http';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
process.chdir(root);
const portArg=process.argv.indexOf('--port'),port=portArg<0?5173:Number(process.argv[portArg+1]);
if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Puerto invalido; use un entero entre 1024 y 65535.');
const url=`http://127.0.0.1:${port}/`;
const [major,minor]=process.versions.node.split('.').map(Number);
const checkOnly=process.argv.includes('--check');
const noBrowser=process.argv.includes('--no-browser');
function fail(message){console.error(`\nERROR: ${message}`);process.exitCode=1;}
async function dependenciesReady(){
 const project=JSON.parse(await readFile('package.json','utf8'));
 for(const [name,version]of Object.entries({...project.dependencies,...project.devDependencies})){
  try{const installed=JSON.parse(await readFile(`node_modules/${name}/package.json`,'utf8'));if(installed.version!==version)return false;}catch{return false;}
 }
 try{await access('node_modules/vite/bin/vite.js');return true;}catch{return false;}
}
function runNpmInstall(){return new Promise((resolveInstall,reject)=>{
 console.log('Instalando dependencias. Esta primera preparacion necesita acceso a npm...');
 const child=process.platform==='win32'?spawn('cmd.exe',['/d','/c','npm.cmd install'],{cwd:root,stdio:'inherit'}):spawn('npm',['install'],{cwd:root,stdio:'inherit'});
 child.once('error',reject);child.once('exit',code=>code===0?resolveInstall():reject(Error(`npm install termino con codigo ${code}. Compruebe su conexion y vuelva a intentarlo.`)));
});}
function probe(){return new Promise(resolveProbe=>{
 const request=http.get(url,response=>{let body='';response.setEncoding('utf8');response.on('data',chunk=>{body+=chunk;});response.on('end',()=>resolveProbe({listening:true,ours:response.statusCode===200&&body.includes('Hormigón · Registro en acción')}));});
 request.setTimeout(1000,()=>request.destroy());request.on('error',()=>resolveProbe({listening:false,ours:false}));
});}
function openBrowser(){
 if(noBrowser)return;
 if(process.platform==='win32')execFile('powershell.exe',['-NoProfile','-Command',`Start-Process '${url}'`],{windowsHide:true},error=>{if(error)console.log(`Abra manualmente ${url}`);});
 else console.log(`Abra el navegador en ${url}`);
}
try{
 if(major<22||(major===22&&minor<12))throw Error(`Node.js ${process.versions.node} no es compatible. Instale 22.12 o superior.`);
 console.log(`Node.js ${process.versions.node}`);
 if(!await dependenciesReady()){if(checkOnly)throw Error('Faltan dependencias o no coinciden con package.json. Ejecute npm install.');await runNpmInstall();if(!await dependenciesReady())throw Error('Las dependencias no quedaron disponibles.');}
 console.log('Dependencias verificadas.');
 if(checkOnly){console.log('Comprobacion correcta.');}
 else{
  const existing=await probe();
  if(existing.listening&&!existing.ours)throw Error(`El puerto ${port} esta ocupado por otra aplicacion. Cierre esa aplicacion o cambie su puerto antes de iniciar el juego.`);
  if(existing.ours){console.log(`El juego ya esta activo: ${url}\nPuede conservar la ventana del servidor existente.`);openBrowser();}
  else{
   const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port',String(port),'--strictPort'],{cwd:root,stdio:'inherit'});
   let ended=false;server.once('exit',code=>{ended=true;if(code&&code!==0)fail(`El servidor termino con codigo ${code}.`);});server.once('error',error=>{ended=true;fail(error.message);});
   const deadline=Date.now()+30000;let ready=false;
   while(!ended&&Date.now()<deadline){if((await probe()).ours){ready=true;break;}await new Promise(resolveWait=>setTimeout(resolveWait,250));}
   if(!ready){server.kill();throw Error('El servidor no respondio en 30 segundos. Revise el error mostrado arriba.');}
   console.log(`\nJUEGO LISTO: ${url}\nMantenga esta ventana abierta. Para detener el servidor, pulse Ctrl+C.\n`);openBrowser();
   // The child process keeps this launcher alive for the entire play session.
   process.once('SIGINT',()=>{server.kill();});process.once('SIGTERM',()=>{server.kill();});
  }
 }
}catch(error){fail(error instanceof Error?error.message:String(error));}

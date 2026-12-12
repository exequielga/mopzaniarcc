import type Phaser from 'phaser';
import type { LocalProgress } from '../progression/StorageAdapter';
import type { Recognition } from '../progression/RecognitionSystem';
import { medalArtwork } from '../passport/PassportModel';
import { preferences } from '../settings';
import { buildGrandVictory, CHAPTER_MS, HERO_ATLAS, HERO_ATLAS_DATA, nextGrandChapter } from './GrandVictoryModel';
import './grand-victory.css';

interface Options { readonly onClose?: () => void;readonly arcade?:{score:number;combo:number;position:number|null;order:readonly string[]}; }
interface AtlasCell { frame: { x: number; y: number; w: number; h: number }; }
const asset = (path: string) => new URL(import.meta.env.BASE_URL + path,document.baseURI).href;
const esc = (value: string) => value.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const medal = (item: Recognition, extra = '') => {
  const art = medalArtwork(item);
  return `<span aria-hidden="true" class="gv-medal ${extra}" style="--gv-art:url('${esc(asset(art.path))}');--gv-size:${art.size};--gv-position:${art.position}"></span>`;
};

/** Presents the original complete illustrations and the existing whole-pose
 * celebration. No award, progress write, new scene, or additional audio loop. */
export function openGrandVictory(scene: Phaser.Scene, root: HTMLElement, progress: Readonly<LocalProgress>, options: Options = {}): boolean {
  const model = buildGrandVictory(progress);
  if (!model || document.querySelector('dialog[open]')) return false;
  const data = model;
  if(options.arcade){data.works.sort((a,b)=>options.arcade!.order.indexOf(a.id)-options.arcade!.order.indexOf(b.id));data.record=options.arcade.score;data.bestCombo=options.arcade.combo;}
  const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const reduced = preferences.reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dialog = document.createElement('dialog');
  dialog.className = 'grand-victory-dialog' + (reduced ? ' gv-reduced' : '');
  dialog.setAttribute('aria-labelledby', 'gv-title');
  dialog.innerHTML = `<header class="gv-header"><div><span class="gv-kicker">HORMIGÓN · REGISTRO EN ACCIÓN</span><h2 id="gv-title">¡JUNTOS CONSTRUIMOS CHILE!</h2></div><button id="grand-victory-close" class="gv-secondary" aria-label="Cerrar gran victoria">Cerrar ✕</button></header>
    <nav class="gv-steps" aria-label="Capítulos de la celebración">${[...data.works.map(w=>w.title), 'Gran medalla'].map((title,i)=>`<button type="button" data-chapter="${i}" aria-label="${esc(title)}" aria-current="${i===0?'step':'false'}"><span>${i===data.total?'★':String(i+1).padStart(2,'0')}</span><b>${esc(title)}</b></button>`).join('')}</nav>
    <div class="gv-stage" aria-live="off"></div>
    <p class="gv-status" role="status" aria-live="polite"></p>
    <footer class="gv-footer"><button id="grand-victory-prev" class="gv-secondary">← ANTERIOR</button><div class="gv-play-controls"><button id="grand-victory-pause" class="gv-secondary" aria-pressed="${reduced}">${reduced?'REPRODUCIR':'PAUSAR'}</button><button id="grand-victory-skip" class="gv-secondary">VER GRAN MEDALLA</button></div><button id="grand-victory-next" class="gv-primary" autofocus>CONTINUAR →</button></footer>`;
  const stage = dialog.querySelector<HTMLElement>('.gv-stage')!;
  if(options.arcade){dialog.classList.add('gv-mopzania');dialog.querySelector('#gv-title')!.textContent='¡ERES UN MAESTRO DE LAS OBRAS DE CHILE!';}
  const status = dialog.querySelector<HTMLElement>('.gv-status')!;
  const prev = dialog.querySelector<HTMLButtonElement>('#grand-victory-prev')!;
  const next = dialog.querySelector<HTMLButtonElement>('#grand-victory-next')!;
  const pause = dialog.querySelector<HTMLButtonElement>('#grand-victory-pause')!;
  const skip = dialog.querySelector<HTMLButtonElement>('#grand-victory-skip')!;
  const controller = new AbortController();
  let index = reduced ? data.total : 0, elapsed = 0, last = 0, raf = 0, paused = reduced, disposed = false, blurred = false, imageReady = false;
  let heroElapsed = 0, heroFrame = -1, heroImage: HTMLImageElement | undefined, heroCells: AtlasCell[] = [];
  let heroFailed = false, heroLoading = false;
  function paintHero(): void {
    const canvas = stage.querySelector<HTMLCanvasElement>('.gv-hero');
    if (!canvas || !heroImage || !heroCells.length) return;
    const frame = reduced ? heroCells.length - 1 : Math.min(heroCells.length - 1, Math.floor(heroElapsed / 100));
    if (frame === heroFrame) return;
    const cell = heroCells[frame]!.frame, ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0,0,512,512);ctx.drawImage(heroImage,cell.x,cell.y,cell.w,cell.h,0,0,512,512);heroFrame=frame;
    canvas.dataset.frame = String(frame);
    canvas.classList.add('gv-hero-ready');
  }
  async function loadHero(): Promise<void> {
    if (heroImage || heroFailed || heroLoading) return;
    heroLoading = true;
    try {
      const image = new Image(); image.src = asset(HERO_ATLAS);
      const response = await fetch(asset(HERO_ATLAS_DATA), { signal: controller.signal });
      if (!response.ok) throw Error('Atlas no disponible');
      const json = await response.json() as {frames: Record<string,AtlasCell>};
      await image.decode();
      if (disposed) return;
      const cells = Array.from({length:12},(_,n)=>json.frames[`hormigon-celebrate-${String(n).padStart(2,'0')}`]);
      if (cells.some(c=>!c || !c.frame || ![c.frame.x,c.frame.y,c.frame.w,c.frame.h].every(Number.isInteger) || c.frame.w!==512 || c.frame.h!==512 || c.frame.x<0 || c.frame.y<0 || c.frame.x+512>image.naturalWidth || c.frame.y+512>image.naturalHeight)) throw Error('Atlas incompatible');
      heroImage=image;heroCells=cells as AtlasCell[];paintHero();
    } catch { if (!disposed) heroFailed=true; } finally { heroLoading=false; }
  }
  function render(chapter: number): void {
    if (disposed || !data) return;
    index=Math.min(data.total,Math.max(0,chapter));elapsed=0;heroElapsed=0;heroFrame=-1;last=0;imageReady=false;
    dialog.dataset.chapter=String(index);
    for (const b of dialog.querySelectorAll<HTMLButtonElement>('[data-chapter]')) b.setAttribute('aria-current',String(Number(b.dataset.chapter)===index?'step':'false'));
    prev.disabled=index===0; pause.hidden=index===data.total; skip.hidden=index===data.total;
    next.textContent=index===data.total?'¡SEGUIR CONSTRUYENDO!':'CONTINUAR →';
    if (index<data.total) {
      const work=data.works[index]!;
      stage.innerHTML=`<article class="gv-shot"><img class="gv-landscape" src="${esc(asset(work.scene))}" alt="${esc(work.title)} terminada" draggable="false"><div class="gv-shot-gradient"></div><div class="gv-shot-copy">${medal(work.recognition)}<div><span class="gv-kicker">OBRA ${index+1} DE ${data.total} · COMPLETADA</span><h3>${esc(work.title)}</h3><p>${esc(work.message)}</p></div></div><span class="gv-complete">✓ OBRA TERMINADA</span></article>`;
      const img=stage.querySelector<HTMLImageElement>('img')!;
      const ready=()=>{if(img.isConnected)imageReady=true;};
      img.addEventListener('load',ready,{once:true});img.addEventListener('error',()=>{if(img.isConnected){img.hidden=true;ready();}},{once:true});
      if(img.complete){if(!img.naturalWidth)img.hidden=true;ready();}
      status.textContent=`Obra ${index+1} de ${data.total}: ${work.title}. ${work.message}`;
    } else {
      stage.innerHTML=`<section class="gv-finale"><div class="gv-gallery" aria-label="Las cuatro obras completadas">${data.works.map(work=>`<figure><img src="${esc(asset(work.scene))}" alt="" draggable="false"><figcaption>${medal(work.recognition)}<span>${esc(work.title)}</span></figcaption></figure>`).join('')}</div><div class="gv-grand-award"><div class="gv-award-art"><canvas class="gv-hero" width="512" height="512" aria-label="Hormigón celebrando"></canvas>${medal(data.guardian,'gv-guardian-medal')}</div><div class="gv-award-copy"><span class="gv-kicker">4 DE 4 OBRAS · RECONOCIMIENTO CONSEGUIDO</span><h3>${esc(data.guardian.name)}</h3><p>¡Gracias por ayudar a Hormigón a construir un Chile mejor!</p><div class="gv-stats"><span><b>${data.record.toLocaleString('es-CL')}</b> mejor récord</span><span><b>${data.bestCombo.toLocaleString('es-CL')}</b> mejor racha</span></div><small>Reconocimiento del videojuego educativo.</small></div></div></section>`;
      for(const img of stage.querySelectorAll<HTMLImageElement>('img')){const fail=()=>{img.hidden=true;};img.addEventListener('error',fail,{once:true});if(img.complete&&!img.naturalWidth)fail();}
      status.textContent='¡Completaste las cuatro obras! Guardián de las Obras de Chile.';
      if(options.arcade){stage.querySelector('.gv-award-copy h3')!.textContent='Maestro de las Obras de Chile';stage.querySelector('.gv-stats')!.innerHTML=`<span><b>${options.arcade.score.toLocaleString('es-CL')}</b> puntos del desafío</span><span><b>${options.arcade.combo}</b> mejor combo</span><span><b>${options.arcade.position??'—'}</b> posición local</span>`;status.textContent='¡Eres un Maestro de las Obras de Chile! Cuatro obras completadas en este desafío.';}
      if(heroImage)paintHero();else void loadHero();
    }
  }
  function finish(restore: boolean): void {
    if(disposed)return;disposed=true;cancelAnimationFrame(raf);controller.abort();scene.events.off('shutdown',shutdown);
    if(dialog.open)dialog.close();dialog.remove();heroImage=undefined;heroCells=[];
    if(restore){if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});options.onClose?.();}
  }
  const shutdown=()=>finish(false);
  function tick(now: number): void {
    if(disposed)return;
    const delta=last?Math.min(100,Math.max(0,now-last)):0;last=now;
    const visible=dialog.open&&!document.hidden&&!blurred&&!document.querySelector('.orientation-dialog[open]');
    if(visible&&index<data.total&&!paused&&imageReady){elapsed+=delta;if(elapsed>=CHAPTER_MS)render(nextGrandChapter(index,data.total));}
    if(visible&&index===data.total&&heroImage){heroElapsed+=delta;paintHero();}
    raf=requestAnimationFrame(tick);
  }
  scene.events.once('shutdown',shutdown);
  dialog.addEventListener('close',()=>finish(true),{once:true});
  dialog.querySelector('#grand-victory-close')!.addEventListener('click',()=>finish(true));
  next.addEventListener('click',()=>index===data.total?finish(true):render(nextGrandChapter(index,data.total)));
  prev.addEventListener('click',()=>render(index-1));
  skip.addEventListener('click',()=>render(data.total));
  pause.addEventListener('click',()=>{paused=!paused;pause.setAttribute('aria-pressed',String(paused));pause.textContent=paused?'REPRODUCIR':'PAUSAR';last=0;});
  for(const b of dialog.querySelectorAll<HTMLButtonElement>('[data-chapter]'))b.addEventListener('click',()=>render(Number(b.dataset.chapter)));
  window.addEventListener('blur',()=>{blurred=true;last=0;},{signal:controller.signal});
  window.addEventListener('focus',()=>{blurred=false;last=0;},{signal:controller.signal});
  document.addEventListener('visibilitychange',()=>{last=0;},{signal:controller.signal});
  root.append(dialog);
  try {dialog.showModal();render(index);raf=requestAnimationFrame(tick);return true;}
  catch(error){finish(false);console.warn('No se pudo presentar la gran victoria',error);return false;}
}

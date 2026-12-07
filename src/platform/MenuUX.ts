/** Reuses the existing menu buttons/listeners and artwork; no new scene or navigation path. */
const paths = {
 play:'<path d="M8 5v14l12-7z" fill="currentColor" stroke="none"/>',
 how:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2.5-3 4m0 3h.01"/>',
 works:'<rect x="3" y="4" width="7" height="7" rx="1"/><rect x="14" y="4" width="7" height="7" rx="1"/><rect x="3" y="15" width="7" height="5" rx="1"/><rect x="14" y="15" width="7" height="5" rx="1"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>',
} as const;
function glyph(key:keyof typeof paths):string{return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths[key]}</svg>`;}
export function prepareMenuUX(ui:HTMLElement):void {
 const nav=ui.querySelector<HTMLElement>('.menu42-actions');
 if(!nav||nav.dataset.uxReady==='true')return;
 const sound=ui.querySelector<HTMLElement>('.menu42-sound'),tools=ui.querySelector<HTMLElement>('.menu42-tools'),medals=ui.querySelector<HTMLElement>('#menu-passport');
 if(!sound||!tools||!medals)return;
 nav.dataset.uxReady='true';
 for(const [id,icon,label] of [['play','play','¡JUGAR!'],['how-to','how','CÓMO JUGAR'],['choose-work','works','ELEGIR OBRA']] as const){
  const button=nav.querySelector<HTMLButtonElement>('#'+id);if(!button)continue;
  const face=document.createElement('span');face.className='menu42-ux-face';face.setAttribute('aria-hidden','true');face.innerHTML=glyph(icon)+`<span>${label}</span>`;button.append(face);
 }
 const soundButton=sound.querySelector('button');
 if(soundButton){const face=document.createElement('span');face.className='menu42-ux-sound';face.innerHTML=glyph('sound');face.setAttribute('aria-hidden','true');soundButton.append(face);}
 const utility=document.createElement('aside');utility.className='menu42-utility';utility.setAttribute('aria-label','Opciones y progreso');
 const row=document.createElement('div');row.className='menu42-utility-row';
 // Move, don't clone: preserve the bound audio, settings, fullscreen and passport actions.
 ui.append(utility);row.append(sound,tools);utility.append(row,medals);
 const intro=document.createElement('p');intro.className='menu42-mobile-intro';intro.textContent='¡Las grandes obras empiezan contigo!';nav.before(intro);
}

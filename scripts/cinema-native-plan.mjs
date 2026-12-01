// Authoring metadata only: actual art is edited with integrated ImageGen.
import {resolve} from 'node:path';
const phases=[
 {stage:1,label:'Fundaciones',end:'key-01-foundations.png',steps:[
  'Replace both concrete footing blocks with shallow EMPTY rectangular timber footing forms at precisely the same footprints. No concrete, shafts or bridge span yet. Excavator lowers its complete bucket toward soil.',
  'Both same footing blocks are only ONE QUARTER filled with fresh concrete inside matching timber forms. Keep exact final footprints. Excavator curls bucket around a small soil scoop.',
  'Both same footing blocks are HALF filled with concrete inside matching timber forms, exact final footprints. Excavator lifts its full loaded bucket slightly.',
  'Both same low footing blocks are filled to final height but timber forms still surround them. Excavator tips its connected bucket, a small amount of soil falls onto real soil.',
  'Both final footing blocks are revealed as the timber forms are being removed; two small timber panels lie flat next to each base. Excavator finishes emptying its bucket.',null]},
 {stage:2,label:'Pilares',end:'key-02-piers.png',steps:[
  'Remove both top caps and upper three quarters of both shafts, restoring the river behind them. Leave quarter-height shaft stubs on the exact existing bases. No girders, deck or rails.',
  'Remove both top caps and upper HALF of both shafts, restoring the river behind them. Keep HALF-height shafts on exact existing bases. No girders, deck or rails.',
  'Remove both top caps and upper QUARTER of both shafts, restoring the river behind them. Keep THREE-QUARTER-height shafts on exact existing bases. No girders, deck or rails.',
  'Remove ONLY both horizontal top caps. Full-height shafts retain exactly their width, position and height below their former caps. No girders, deck or rails.',
  'Both exact top caps are still enclosed in thin timber casting forms; a little fresh concrete is visible in those cap forms. No girders, deck or rails.',null]},
 {stage:3,label:'Vigas',end:'key-03-girders-v2.png',steps:[
  'Remove ALL bridge girders and restore the open road gap; retain the exact complete piers, caps and bases. The complete large blue/yellow crane is entering from the far right SOIL, boom fully folded, only its front half visible at the right edge. Truck and excavator unchanged.',
  'Remove ALL bridge girders, open gap with exact completed piers. Whole crane has reached its existing work pad but boom remains fully lowered/retracted, outriggers not yet deployed.',
  'Remove ALL bridge girders, exact completed piers. Whole crane deploys outriggers and raises its complete connected boom, unloaded hook above the right span.',
  'Only the RIGHT-span girder exists, suspended a little above its final bearings from TWO visible slings connected to the crane cable. Left and middle spans remain OPEN. Exact existing piers fixed.',
  'RIGHT-span girder is seated on both real bearings. LEFT-span girder hangs from two connected slings a little above its final bearings. MIDDLE span remains OPEN. Piers fixed.',
  'RIGHT and LEFT girders are seated. MIDDLE girder hangs level from two visible slings a little above its final bearing level. Exact piers and previous girders fixed.',
  'All girders are seated exactly at their final bearing levels; cable slings still connected to the middle girder but now slack, no deck/asphalt/rails.',null]},
 {stage:4,label:'Tablero',end:'key-04-deck-v2.png',steps:[
  'Only the LEFT QUARTER of the deck has timber shutters and reinforcing steel, no concrete slab yet. Remaining girders are exposed, supported by exact piers. Crane raises a complete concrete skip on connected cable.',
  'Timber deck shutters and reinforcement cover HALF the span; remaining girders exposed, no asphalt or rails. Full crane concrete skip above left deck.',
  'Deck shutters and reinforcement cover the FULL span; concrete fills LEFT QUARTER only. Crane pours a small natural concrete stream from a complete connected skip over that section.',
  'The continuous deck is HALF filled with bare concrete, the rest visible reinforcement/forms. Whole skip advances toward center, connected to full crane.',
  'The deck is THREE QUARTERS filled with bare concrete, only right quarter remains reinforcing/forms. Complete skip advances toward right span, connected to crane.',null]},
 {stage:5,label:'Pavimento',end:'key-05-pavement-v2.png',steps:[
  'Black asphalt covers LEFT QUARTER of bridge deck only, remainder bare gray slab. Remove ALL painted bridge road lines and rails. The same complete small yellow roller is on left paved section, both drums supported by deck.',
  'Black asphalt covers HALF the bridge deck, remainder bare gray. Remove painted bridge center lines and rails. Complete small yellow roller advances to middle on real slab.',
  'Black asphalt covers THREE QUARTERS of bridge deck, right quarter bare gray. No painted bridge centerline yet or rails. Whole small yellow roller near three-quarter point, drums supported.',
  'Black asphalt covers FULL bridge deck; the correct YELLOW dashed centerline is painted across LEFT HALF only, right half still unmarked. Small complete roller reaches right road approach. No rails.',null]},
 {stage:6,label:'Barandas',end:'key-06-finishing-v2.png',steps:[
  'Keep ONLY first LEFT QUARTER of the BACK guardrail, including its properly anchored posts. Remove all other guardrails/posts, restoring scene behind them. Entire front edge still without railing.',
  'Keep first THREE QUARTERS of BACK guardrail, anchored posts; remove last right quarter and ALL front rail/posts, restoring scene behind. Road/support geometry unchanged.',
  'BACK guardrail complete. FRONT guardrail covers LEFT QUARTER only, including its anchored posts. Remove remaining front guardrail/posts.',
  'BACK guardrail complete; FRONT guardrail covers LEFT HALF only including anchored posts. Remove right half front rail/posts.',
  'BACK guardrail complete; FRONT guardrail covers first FIVE SIXTHS, last right section still open. Same correct post design, exact road/bridge geometry.',null]},
 {stage:7,label:'Obra terminada',end:'key-06-finishing-v2.png',steps:[
  'Fasten the last short front-right rail section, completing all railings and connections. Finished bridge EXACTLY matches final geometry. Keep the small road roller on the right road approach around native x1130, rolling gently BACKWARD to the RIGHT. Big crane, excavator and parked dump truck remain absolutely fixed. No through traffic.',
  'All railings are fully fastened and continuous. Move ONLY the complete small yellow roller BACKWARD along the existing right paved approach to native x1320, drums on same real road and behind the near-side guardrail. Its orientation and identity unchanged. All other complete machines stay parked exactly as before, crane does not fold or leave.',
  'All railings fully complete. The same small complete yellow roller continues BACKWARD to the RIGHT to native x1510 along the same actual paved approach, drums grounded and coherent guardrail occlusion. Crane, excavator and parked dump truck remain absolutely unchanged.',
  'All railings fully complete. Small yellow roller nearly exits RIGHT along paved approach: its center native x1680, only front/left portion remains naturally inside frame. Keep its exact identity/orientation and ground contact. Crane, excavator and dump truck remain unchanged. No ordinary traffic yet.',null]}
];
const plan=[{id:0,stage:0,label:'Terreno',source:'terrain-clean.png',anchor:true}];
for(const phase of phases)for(const [i,step] of phase.steps.entries()){
 const id=plan.length,chosen={4:'native-004-v2.png',13:'native-013-v3.png',14:'native-014-v2.png',15:'native-015-v2.png',16:'native-016-v2.png',17:'native-017-v2.png'},source=step===null?(phase.stage===7?'final-master-v3-worksite.png':phase.end):(chosen[id]??`native-${String(id).padStart(3,'0')}.png`);
 const common='Precise LOCAL EDIT of this ONE complete native1672x941 scene. Image1 is the fixed camera and structural geometry authority. Keep every existing footing BASE exactly unchanged in pixel position/size/perspective; piers stay fixed whenever retained. Keep mountain/riverbank/tree/road-end coordinates and lighting absolutely unchanged. Full excavator chassis/TRACKS and parked truck keep the exact same scale and ground contacts unless the requested final departure explicitly moves them. Preserve complete coherent machines, hydraulic connections and grounded wheels/outriggers. No people, mascot, collectibles, UI, words, multiple panels, camera movement, fog, optical warps or pasted structural sprites. ONE FULL opaque scene, same dimensions and crop. Change ONLY the following progress state: ';
 plan.push({id,stage:phase.stage,label:phase.label,source,anchor:step===null,prompt:step===null?null:common+step,refs:[resolve('art-source/bridge42b1/cinema',phase.end)]});
}
const requested=process.argv.find(a=>a.startsWith('--frame='));
console.log(JSON.stringify(requested?plan.find(f=>f.id===Number(requested.slice(8))):plan,null,2));

// Local authoring plan only. Image generation is performed with the integrated
// ImageGen tool; this script never calls an image API or substitutes drawn art.
import {resolve} from 'node:path';
import {existsSync} from 'node:fs';
const phases=[
 {stage:1,label:'Fundaciones',start:'terrain-clean.png',end:'key-01-foundations.png',pairs:[
 ['Shallow neat timber form outlines begin exactly around the two END-reference concrete base footprints; NO concrete, pier shafts, girders or deck yet. Excavator lowers its complete bucket toward soil.','The same rectangular timber forms become complete, same fixed footprints; bucket genuinely contacts soil with a tiny restrained earth puff. Still NO concrete shafts or bridge span.'],
 ['Concrete fills the bottom quarter of the two same footing forms, at the END-reference foundation positions. Full excavator curls bucket around a small scoop.','Concrete fills the same forms halfway; full excavator lifts the filled bucket slightly, chassis/tracks remain grounded and fixed.'],
 ['The same correctly positioned concrete foundation blocks are about three-quarters filled inside the timber forms. Excavator raises its loaded bucket.','Concrete reaches final low footing height and exact END-reference rectangular footprint, form edges still visible. Excavator tips its complete bucket, earth falls naturally onto soil.'],
 ['Timber forms are being removed from the two finished low foundation blocks; no shafts. Excavator finishes emptying its bucket.','Both final low concrete footing bases are fully revealed EXACTLY as the END reference, same shape/position/height, no shafts or span. Excavator settles its empty bucket toward initial pose.']
 ]},
 {stage:2,label:'Pilares',start:'key-01-foundations.png',end:'key-02-piers.png',pairs:[
 ['Small correctly aligned vertical concrete pier bases begin rising from the two EXISTING footing blocks, one-eighth final shaft height. No cap, girder or deck.','Both shaft formworks extend to one-quarter final height, always centered on their same footings. No completed cap or span.'],
 ['The two same shaft formworks are about three-eighths final height; fresh concrete fills them.','The two pier shafts are halfway to the END-reference bearing level, same width/perspective and immovable footings.'],
 ['Both shafts reach three-quarters final height. Keep original concrete widths, no narrowing or shifting.','Both shafts reach their full END-reference height; small temporary top-cap formwork appears in place. No girder yet.'],
 ['Both cap formworks fill with concrete at exact END-reference bearing level; columns and bases stay fixed.','Two complete piers, caps and bases exactly match END-reference geometry, all formwork cleared. Road gap remains unbridged, no girder/deck/rail.']
 ]},
 {stage:3,label:'Vigas',start:'key-02-piers.png',end:'key-03-girders-v2.png',pairs:[
 ['Keep only the completed piers/abutments, NO girders. The complete blue/yellow crane enters from far RIGHT across the LOWER packed-earth apron, its whole chassis approaching the END-reference work pad. Dump truck remains stationary.','Keep no girders. Crane reaches the same lower-right END-reference soil position, with its complete connected boom lowered for setup; wheels and support feet contact real soil.'],
 ['Crane deploys coherent outriggers on the soil and raises its complete boom toward the bridge. No girders seated yet.','Crane cable and TWO visible slings take the first whole right-span concrete girder, lifting it slightly above the right-side bearing approach; load visibly connected, no floating beam.'],
 ['The same whole right-span girder hangs level from visible slings over its intended bearings between pier2 and right abutment, a little above final height.','Right-span girder is seated on both real bearings; crane slings still attached but slack. Other spans remain visibly open.'],
 ['Crane hoists a second whole girder on visible cable/slings toward the LEFT span, previous right-span girder stays seated.','Left-span girder lowers onto left abutment and pier1 bearing, no shifting of piers; middle span still open.'],
 ['Crane hoists the final middle-span girder on visible connected slings over the two piers; left and right spans remain fixed.','Middle-span girder lowers until almost touching both pier caps, no bridge deck/asphalt/rail yet.'],
 ['All supporting girders are now seated continuously on their same bearings, crane hook releases its visible rigging.','Installed girders, piers, bases and machinery match the END reference; exposed girder tops remain before deck casting. Crane hook hangs unloaded, no completed deck/asphalt/rails.']
 ]},
 {stage:4,label:'Tablero',start:'key-03-girders-v2.png',end:'key-04-deck-v2.png',pairs:[
 ['Temporary deck shutters and reinforcing work begin over first quarter of the installed girders. All supports fixed. Crane hook lifts a complete concrete skip on visible cable.','Deck shutters extend across half the girder span; concrete skip moves over the first section, coherent hook connection.'],
 ['Deck shutters/reinforcement span three-quarters; first section receives concrete from the attached skip, not floating material.','Formwork is continuous over all girders; concrete covers half the slab, slab rests on structure.'],
 ['The continuous concrete deck surface is three-quarters filled, bare gray with no asphalt/rails.','Concrete fills the whole continuous deck, finishing surface still visibly fresh, same final slab thickness.'],
 ['Clean cured concrete surface is being finished, crane raises unloaded skip away; no fog/dust veil.','Bare clean continuous deck and all other geometry/machines exactly match END reference, no asphalt/markings/rails.']
 ]},
 {stage:5,label:'Pavimento',start:'key-04-deck-v2.png',end:'key-05-pavement-v2.png',pairs:[
 ['Asphalt covers the left quarter of the completed deck; a SMALL complete yellow roller enters from the existing left road, both drums on real slab. Construction work only, no through traffic.','Asphalt covers the left third; whole roller advances rightward behind the fresh paving, not floating.'],
 ['Asphalt covers half of the bridge slab; the complete roller is near the bridge middle, drums supported.','Asphalt covers three-quarters, roller advances toward right end, other machine positions unchanged.'],
 ['Asphalt is continuous and yellow centerline is being finished to match END reference; roller reaches right approach.','Continuous black pavement, same original yellow dashed line, small complete roller and all machines match END reference. No rails yet.']
 ]},
 {stage:6,label:'Barandas',start:'key-05-pavement-v2.png',end:'key-06-finishing.png',pairs:[
 ['Back-side railing posts begin along first quarter of deck, grounded into real slab; no floating rail.','Back posts reach halfway, first connected pale rail sections installed on them.'],
 ['Back-side pale guardrail continues across three-quarters; front-side posts begin at left edge.','Back guardrail is complete, front posts and rail reach one-third; bridge and road unchanged.'],
 ['Front connected rail reaches halfway, supported by its same posts; no extra bridge parts anywhere.','Front rail reaches three-quarters, same pale metal design as END reference; no people or ordinary traffic.'],
 ['Front rail reaches nearly the right abutment; only its last short final-fastening section remains.','Scene exactly reaches END finishing milestone: same rails except the small right-end fastening gap, same complete machinery and fixed supports.']
 ]},
 {stage:7,label:'Obra terminada',start:'key-06-finishing.png',end:'final-master-v2.png',pairs:[
 ['The last right-front rail section is now installed, both accesses and asphalt fully continuous; same machines still parked. The structure is physically complete; no ordinary traffic.','Final rail/road connection checks are complete, fully finished bridge matches END master geometry, all equipment still on safe ground.'],
 ['With bridge now physically complete, crane retracts its whole boom and outriggers for demobilization; no disconnected mechanical parts.','The complete crane moves toward the far-right soil exit, leaving the bridge fully visible, no driving on river or across unfinished structure.'],
 ['Crane has left naturally off the right edge; complete excavator and construction truck depart to the right on their respective existing soil/road surfaces, after physical completion.','All construction machines have left naturally; the complete final bridge and whole clean landscape exactly match END master. No workers/HUD/mascot/traffic are painted into this frame.']
 ]}
];
const sequence=[];for(const phase of phases)for(const [i,frames]of phase.pairs.entries())sequence.push({id:sequence.length+1,stage:phase.stage,label:phase.label,index:i+1,total:phase.pairs.length,start:phase.start,end:phase.end,frames});
const id=Number(process.argv.find(a=>a.startsWith('--pair='))?.slice(7)??1),item=sequence.find(p=>p.id===id);if(!item)throw Error('Unknown pair');
const common=`Production animation contact sheet: EXACTLY TWO COMPLETE wide16:9 scene frames STACKED VERTICALLY, one above the other, equal panels, overall sheet8:9, a thin white center gutter only. Native maximum resolution, each full panel around1184x666. No captions/letters/numbers, no crop, no camera movement. Reference1 is the START scene, reference2 the END scene of this short construction segment. Preserve their EXACT camera, mountain silhouette, riverbanks, tree canopy, road endpoints, pier/foundation positions, upper-left lighting and whole machine identities. Do not add people/mascot/HUD/collectibles or ordinary road traffic; the reviewed game actors render separately. The parked dump truck never moves until the physically completed final demobilization. Every machine must be a complete coherent illustration with real soil/deck contact and connected hydraulics/cables. Each panel is a NEW FULL scene, fully opaque, not an optical warp, fade or a standalone structural sprite. Never shift a completed pier or footing. Do not copy the END structural completion too early: follow the two requested progress states precisely. Segment ${item.label}, chronological pair ${item.index}/${item.total}. TOP PANEL: ${item.frames[0]} BOTTOM PANEL: ${item.frames[1]}`;
const previous=resolve('art-source/bridge42b1/cinema',`sequence-${String(item.id-1).padStart(2,'0')}-last.png`);
const refs=[existsSync(previous)?previous:resolve('art-source/bridge42b1/cinema',item.start),resolve('art-source/bridge42b1/cinema',item.end)];
const prompt=common+' IMPORTANT: machine chassis/track/tyre contact positions and scale are LOCKED to reference1 through BOTH new frames. Reference2 guides structural completion, never relocation/resizing of machinery. Keep the dump truck stationary in its exact reference1 position until final demobilization.';
console.log(JSON.stringify({...item,prompt,refs,totalPairs:sequence.length},null,2));

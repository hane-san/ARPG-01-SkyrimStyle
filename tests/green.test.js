import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {GREEN_CELL,GREEN_SIZE,GREEN_ARRIVAL,GREEN_ROOF,STREAM,greenReach,greenWorld,greenOpen,greenStep,greenHeight,greenRegions,greenRegionAt,greenResidents,greenProps,greenScenes,greenPlaces,greenParks,greenSlabs,greenHalls,greenWays,greenPads,greenSurface,hallAt,isRoof,isWater,isBuilt,planAt,rimDistance,wayAt} from '../dist/green-map.js';
import {GREEN_TRACKS,readBars,chordLine} from '../dist/green-music.js';
import {TRACKS,RegionMusic} from '../dist/music.js';
import {BAY_TRACKS} from '../dist/bay-music.js';
import {GridWalker} from '../dist/grid.js';
import {ISLANDS} from '../dist/islands.js';

const seen=greenReach(),cells=[...seen.keys()].map(k=>k.split(',').map(Number)),has=(i,j)=>seen.has(i+','+j),SIDES=[[1,0],[-1,0],[0,1],[0,-1]];
const near=(x,z,r)=>cells.some(([i,j])=>Math.hypot(i*GREEN_CELL-x,j*GREEN_CELL-z)<=r);

test('the terrace is one walk from the bus: every park, person, scene and roof',()=>{
 assert.ok(cells.length>2200,String(cells.length));assert.ok(has(GREEN_ARRIVAL.i,GREEN_ARRIVAL.j));
 for(const r of greenResidents){assert.ok(SIDES.some(([a,b])=>has(r.i+a,r.j+b)),r.name);assert.ok(!has(r.i,r.j),r.name+' is not walked through');assert.ok(r.lines.length>=2,r.name);for(const l of r.lines)assert.ok(l.split('\n').length<=2,l);}
 for(const [name,,x,z,r] of greenPlaces)assert.ok(near(x,z,Math.max(r,GREEN_CELL*.8)),name);
 for(const s of greenScenes)assert.ok(near(s.i*GREEN_CELL,s.j*GREEN_CELL,s.radius),s.name);
 assert.equal(new Set(greenPlaces.map(p=>p[0])).size,greenPlaces.length);assert.equal(new Set(greenResidents.map(r=>r.id)).size,greenResidents.length);assert.equal(new Set(greenScenes.map(s=>s.id)).size,greenScenes.length);
 assert.equal(greenParks.length,19);for(const p of greenParks)assert.ok(near(p.i*GREEN_CELL,p.j*GREEN_CELL,GREEN_CELL*2.6),p.name);
 const bus=greenProps.filter(p=>p.to);assert.deepEqual(bus.map(b=>[b.kind,b.to]),[['bus','island']]);assert.ok(!greenOpen(bus[0].i,bus[0].j));assert.ok(SIDES.some(([a,b])=>has(bus[0].i+a,bus[0].j+b)));
});

test('the bicycle sheds, turning circles and trellis of the photograph stand clear of every way',()=>{
 const sheds=greenProps.filter(p=>p.kind==='shed'),circles=greenProps.filter(p=>p.kind==='circle'),trellis=greenProps.filter(p=>p.kind==='trellis');
 assert.ok(sheds.length>=18);assert.equal(circles.length,2);assert.equal(trellis.length,1);
 for(const p of [...sheds,...circles]){
  const under=[];for(let b=0;b<p.d;b++)for(let a=0;a<p.w;a++)under.push([p.i+a,p.j+b]);
  for(const [i,j] of under){assert.ok(!isBuilt(i,j)&&!isWater(i,j),`${p.kind} ${i},${j}`);assert.ok(!has(i,j),'nobody walks through it');assert.equal(greenProps.filter(q=>!q.open&&i>=q.i&&i<q.i+q.w&&j>=q.j&&j<q.j+q.d).length,1,`one thing at ${i},${j}`);}
  assert.ok(under.some(([i,j])=>SIDES.some(([a,b])=>has(i+a,j+b))),`${p.kind} ${p.i},${p.j} can be walked up to`);
 }
 for(let b=0;b<trellis[0].d;b++)assert.ok(has(trellis[0].i,trellis[0].j+b),'the way goes on under the wistaria');
});

test('every step works both ways, never jumps, and nobody walks through a wall or off the rim',()=>{
 for(const [i,j] of cells){
  assert.ok(i>=0&&i<=GREEN_SIZE.i1&&j>=0&&j<=GREEN_SIZE.j1);assert.ok(rimDistance(i,j)>0,`${i},${j} is over the cloud`);
  if(isBuilt(i,j))assert.ok(isRoof(i,j),`${i},${j} ${planAt(i,j)}`);if(isWater(i,j))assert.ok(greenPads.has(i+','+j)||wayAt(i,j)||planAt(i,j)==='='||planAt(i,j)==='.',`${i},${j} is on something`);
  assert.ok(['stone','sand','grass','wood'].includes(greenSurface(i*GREEN_CELL,j*GREEN_CELL)));
  for(const [a,b] of [[1,0],[0,1]]){assert.equal(greenStep(i,j,i+a,j+b),greenStep(i+a,j+b,i,j));if(!greenStep(i,j,i+a,j+b))continue;let last=null;for(let t=0;t<=20;t++){const h=greenHeight((i+a*t/20)*GREEN_CELL,(j+b*t/20)*GREEN_CELL);if(last!==null)assert.ok(Math.abs(h-last)<=.35,`${i},${j}`);last=h;}}
  assert.ok(SIDES.some(([a,b])=>greenStep(i,j,i+a,j+b)),`${i},${j} is no trap`);
 }
});

test('the flats stand as numbered; three roofs are a road in the sky and are reached by walking',()=>{
 assert.ok(greenSlabs.length>=25);assert.equal(new Set(greenSlabs.map(s=>s.name)).size,greenSlabs.length);
 const roofs=cells.filter(([i,j])=>isRoof(i,j));assert.ok(roofs.length>=12);for(const [i,j] of roofs)assert.ok(greenHeight(i*GREEN_CELL,j*GREEN_CELL)>GREEN_ROOF-1);
 assert.deepEqual(greenWays.map(w=>w.id),['snail','bridge','slide','pipe']);assert.ok(cells.some(([i,j])=>j===STREAM.bridge&&i===STREAM.i),'the stream has its bridge');assert.ok(greenPads.size>=6&&[...greenPads].some(k=>seen.has(k)));
 // Rooms are entered by their doors only.
 for(const h of greenHalls)for(let j=h.j0;j<=h.j1;j++)for(let i=h.i0;i<=h.i1;i++)for(const [a,b] of SIDES)if(hallAt(i+a,j+b)!==h&&greenStep(i,j,i+a,j+b))assert.ok(h.doors.some(d=>d.join()===[i,j,i+a,j+b].join()||d.join()===[i+a,j+b,i,j].join()),h.id);
});

test('the ordinary grid walker walks the terrace with the same steps and turns',()=>{
 const walker=new GridWalker(greenWorld,{origin:[0,0],cell:GREEN_CELL,...GREEN_ARRIVAL}),settle=()=>{for(let k=0;k<200&&walker.busy;k++)walker.update(1/60);};
 for(let k=0;k<4;k++){assert.equal(walker.command('forward'),'step');settle();}
 assert.equal(walker.i,GREEN_ARRIVAL.i-4);assert.ok(Math.abs(walker.y-greenHeight(walker.x,walker.z)-1.63)<.35);
 assert.equal(walker.command('turnAround'),'turn');settle();assert.equal(walker.heading,1);
});

test('twelve regions with four seasons among them, each with its own piece and its own sky',()=>{
 const regions=Object.values(greenRegions);assert.equal(regions.length,12);assert.equal(new Set(regions.map(r=>r.track)).size,12);assert.equal(new Set(regions.map(r=>r.name)).size,12);
 const skies=new Set();for(const r of regions){assert.ok(GREEN_TRACKS[r.track],r.id);assert.equal(r.mood.bands.length,4);for(const c of [...r.mood.bands,r.mood.sunColour,r.mood.shade])assert.ok(c.length===3&&c.every(v=>v>=0&&v<=1),r.id);assert.ok(r.mood.light.every(v=>v>=.2&&v<=1.2),r.id+' is lit');skies.add(JSON.stringify(r.mood.bands));}
 assert.equal(skies.size,12);
 for(const [kind,id] of [['snow','winter'],['petals','spring'],['leaves','terminus'],['rain','rain']])assert.ok(greenRegions[id].mood[kind]>.2,id+' has its weather');
 assert.equal(new Set(cells.map(([i,j])=>greenRegionAt(i*GREEN_CELL,j*GREEN_CELL).id)).size,12,'every region can be entered');
});

test('twelve new pieces, written out by note and chord, with no strong beat left rubbing',()=>{
 const ids=Object.keys(GREEN_TRACKS);assert.equal(ids.length,12);const tunes=new Set(),voices=new Set();
 for(const id of ids){
  assert.ok(!TRACKS[id]&&!BAY_TRACKS[id],id);const t=GREEN_TRACKS[id],bars=readBars(t.bars),line=chordLine(t);assert.equal(t.chords.split('|').length,bars.length,id);assert.ok(bars.length>=16,id);
  let beat=0;for(const bar of bars){assert.equal(bar.reduce((s,n)=>s+n.beats,0),t.meter,id+' keeps its bar lines');for(const n of bar){
   // A long or accented note never sits a semitone above a note of its chord, unless it belongs to the chord.
   if(n.midi!==null&&(beat%t.meter===0&&n.beats>=1||n.beats>=1.5)){const c=line.findLast(q=>q.beat<=beat+1e-6).chord,pc=n.midi%12;assert.ok(c.tones.includes(pc)||!c.tones.some(x=>(pc-x+12)%12===1),`${id}: ${n.midi} on ${c.name}`);}
   beat+=n.beats;}}
  assert.ok(new Set(bars.flat().map(n=>n.midi)).size>=8,id);tunes.add(t.bars);
  const {events,length,melodyBeats}=t.compose();assert.equal(melodyBeats,beat);assert.equal(length,beat*t.passes.length);assert.ok(t.passes.length>=2,id+' is dressed differently the second time');
  let last=0;for(const e of events){voices.add(e.voice);assert.ok(e.beat>=last&&e.beat<length&&e.beats>0&&e.gain>0&&e.gain<=1.4,id);last=e.beat;if(!['drum','tick','brush'].includes(e.voice))assert.ok(e.midi>=28&&e.midi<=104,id+' '+e.midi);}
  assert.ok(events.length/(length*60/t.bpm)<18,id+' leaves the machine room to breathe');
 }
 assert.equal(tunes.size,12);for(const v of ['ocarina','epiano','celesta','choir','lead','strings'])assert.ok(voices.has(v),v);
});

test('the pieces play through the same player as the others, and the way home keeps its music',()=>{
 const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},cancelScheduledValues(){},setTargetAtTime(v){assert.ok(v>=.1&&v<=.5);}});
 const node=()=>({gain:param(),frequency:param(),Q:param(),delayTime:param(),connect(){},disconnect(){},start(){},stop(){}});
 const ctx={currentTime:0,createGain:node,createDelay:node,createBiquadFilter:node,createOscillator:node},music=new RegionMusic(ctx,node());
 assert.equal(music.play('lastStop'),false);music.add(GREEN_TRACKS);
 for(const id of Object.keys(GREEN_TRACKS)){assert.equal(music.play(id),true);for(let k=0;k<60;k++){ctx.currentTime+=.2;music.tick();}}
 assert.equal(music.play('shore'),true);
});

test('the terrace is only fetched by the bus, says where its map comes from, and travels in the single file',async()=>{
 const source=name=>readFile(new URL('../dist/'+name,import.meta.url),'utf8'),[island,single]=await Promise.all(['island.js','nagi-standalone.html'].map(source)),shown=ISLANDS.find(i=>i.id==='green').book.credit[1];
 assert.ok(island.split('\n').filter(l=>/^const \{.*\}=await import\(/.test(l)).every(l=>!/green|stage/.test(l)));
 assert.equal(island.match(/import\('\.\/'\+id\+'\.js'/g).length,1);assert.ok(!single.includes("import('./green"));assert.ok(!single.includes("import('./stage"));
 for(const name of ['stage.js','green-map.js','green-parks.js','green-scenery.js','green-look.js','green-music.js','green.js'])assert.equal(single.split(' bay['+JSON.stringify(name)+']=').length,2,name+' once');
 for(const credit of ['© OpenStreetMap contributors','ODbL','Overture Maps','標高データ'])assert.ok(shown.includes(credit),credit);assert.ok(single.includes(shown));
});

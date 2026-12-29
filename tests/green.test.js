import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {GREEN_CELL,GREEN_SIZE,GREEN_ARRIVAL,GREEN_ROOF,STREAM,greenReach,greenWorld,greenOpen,greenStep,greenHeight,greenRegions,greenRegionAt,greenResidents,greenProps,greenScenes,greenPlaces,greenParks,greenSecrets,greenTrails,greenSlabs,FLAT_DEPTH,greenHalls,greenWays,greenPads,greenSurface,greenCorners,greenThickets,GREEN_PLAN,STEEP,POOL_LEVEL,pondDepth,hallAt,isRoof,isWater,isBuilt,planAt,rimDistance,wayAt} from '../dist/green-map.js';
import {levelAt,landHeight,LAND_STEP} from '../dist/green-land.js';
import {GREEN_TRACKS,readBars,chordLine} from '../dist/green-music.js';
import {TRACKS,RegionMusic} from '../dist/music.js';
import {BAY_TRACKS} from '../dist/bay-music.js';
import {GridWalker} from '../dist/grid.js';
import {ISLANDS} from '../dist/islands.js';
import {onPaper} from './weigh.js';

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

test('the ground is the real one: a level table of streets, a hollow far below them and a school one step down',()=>{
 const at=(i,j)=>greenHeight(i*GREEN_CELL,j*GREEN_CELL),mean=list=>list.reduce((s,v)=>s+v,0)/list.length,row=(i0,i1,j)=>Array.from({length:i1-i0+1},(_,k)=>levelAt(i0+k,j));
 // Eye level never leaves the table: an open cell with nothing built on it lies exactly where the elevation tiles put it.
 // Only the bank of the footprint is scooped out below it, down to the water at the lowest.
 let plain=0,shore=0;for(const [i,j] of cells){if(wayAt(i,j)||isRoof(i,j)||hallAt(i,j)||isWater(i,j)||greenPads.has(i+','+j))continue;if(pondDepth(i,j)>-1){shore++;assert.ok(at(i,j)>=.2-1e-9&&at(i,j)<=levelAt(i,j)+.01,`shore ${i},${j}`);continue;}assert.ok(Math.abs(at(i,j)-levelAt(i,j))<.35,`${i},${j} ${at(i,j)} ${levelAt(i,j)}`);plain++;}
 assert.ok(plain>2300,String(plain));assert.ok(shore>4&&shore<60,String(shore));
 // The hollow: four metres under the car park beside it and five under the avenue, with one flight of steps and one ramp down.
 assert.ok(levelAt(24,45)-levelAt(24,50)>4);assert.ok(levelAt(38,51)-levelAt(28,51)>5);for(const [i,j] of [[24,46],[24,47],[35,51],[32,51]])assert.ok(has(i,j),`${i},${j}`);
 // The rows of flats step down gently from the north-east to the west, and the school lies below them all.
 assert.ok(mean(row(48,58,18))>mean(row(24,36,42)));assert.ok(levelAt(26,64)<levelAt(38,64)-1.5,'the school yard is two metres under the avenue');assert.ok(POOL_LEVEL<levelAt(33,60)+1);
 for(const s of greenSlabs)assert.ok(Math.abs(s.y-levelAt(s.i0,s.j0))<1e-9,s.name+' stands on its own ground');assert.ok(new Set(greenSlabs.map(s=>s.y)).size>=10,'not all on one level');
 // Middles are flat and the land between two cells never overshoots them.
 for(const [i,j] of cells)for(const [a,b] of [[1,0],[0,1]]){const lo=Math.min(levelAt(i,j),levelAt(i+a,j+b))-1e-6,hi=Math.max(levelAt(i,j),levelAt(i+a,j+b))+1e-6;for(let t=0;t<=10;t++){const h=landHeight(i+a*t/10,j+b*t/10);assert.ok(h>=lo&&h<=hi,`${i},${j}`);}}
 assert.equal(levelAt(24,50),Math.round(levelAt(24,50)/LAND_STEP)*LAND_STEP);
});

test('a bank too steep to climb is one from both sides, and none of them shuts anything in',()=>{
 let banks=0;for(const [i,j] of cells)for(const [a,b] of SIDES){const u=i+a,v=j+b;if(!has(u,v)||wayAt(i,j)||wayAt(u,v)||isRoof(i,j)||isRoof(u,v))continue;const drop=Math.abs(levelAt(i,j)-levelAt(u,v));if(drop>STEEP){assert.ok(!greenStep(i,j,u,v)&&!greenStep(u,v,i,j),`${i},${j} > ${u},${v}`);banks++;}}
 assert.ok(banks>=0);assert.equal(greenThickets.length,0,'no open cell is cut off: '+JSON.stringify(greenThickets));
});

test('trees and cars stand where the photograph of 2008 shows them, and take no way from anybody',()=>{
 const wild=greenProps.filter(p=>p.wild),trees=wild.filter(p=>p.grown);assert.ok(trees.length>=230,String(trees.length));for(const p of wild){assert.ok('fs'.includes(planAt(p.i,p.j)),p.kind+' '+p.i+','+p.j);assert.ok(!has(p.i,p.j));}
 // Corner trees: never on the line between two cell centres, never in a wall, a road, a bay or the water.
 assert.ok(greenCorners.length>=90);assert.equal(new Set(greenCorners.map(t=>t.i+','+t.j)).size,greenCorners.length);
 for(const t of greenCorners){assert.ok(Number.isInteger(t.i)&&Number.isInteger(t.j));const four=[[0,0],[1,0],[0,1],[1,1]].map(([a,b])=>[t.i+a,t.j+b]);for(const [i,j] of four){assert.ok(!isBuilt(i,j)&&!isWater(i,j)&&!hallAt(i,j)&&!wayAt(i,j),`${t.kind} ${t.i},${t.j}`);assert.ok(rimDistance(i,j)>0);}assert.ok(!four.every(([i,j])=>planAt(i,j)==='='),'not in the middle of a road');}
 // The greenway is an avenue: from the plaza of the flowers to the glasshouse nobody walks three cells without a crown overhead or beside.
 for(let j=16;j<29;j++)assert.ok([...trees,...greenCorners.map(t=>({i:t.i+.5,j:t.j+.5}))].some(t=>Math.hypot(t.i-38,t.j-j)<2.3),'an avenue at '+j);
 // The school yard and the north field lie in a ring of trees: along each side that has one, most of the way.
 const wooded=(i,j)=>trees.some(t=>Math.hypot(t.i-i,t.j-j)<1.6),share=list=>list.filter(([i,j])=>wooded(i,j)).length/list.length,line=(n,f)=>Array.from({length:n},(_,k)=>f(k));
 assert.ok(share(line(14,k=>[22+k,73]))>=.85,'south of the school yard');assert.ok(share(line(6,k=>[22,68+k]))>=.85,'west of it');assert.ok(share(line(13,k=>[39,1+k]))>=.85,'west of the north field');
 // Bays are never walked through, and every row of them can be driven into.
 let bays=0;GREEN_PLAN.forEach((r,j)=>[...r].forEach((c,i)=>{if(c!=='P')return;bays++;assert.ok(!greenOpen(i,j)||wayAt(i,j),`${i},${j}`);assert.ok(SIDES.some(([a,b])=>'=.'.includes(planAt(i+a,j+b))&&planAt(i+a,j+b)!==' ')||SIDES.some(([a,b])=>planAt(i+a,j+b)==='P'),`${i},${j}`);}));assert.ok(bays>=140,String(bays));
});

test('the flats stand as numbered; three roofs are a road in the sky and are reached by walking',()=>{
 assert.ok(greenSlabs.length>=25);assert.equal(new Set(greenSlabs.map(s=>s.name)).size,greenSlabs.length);
 const roofs=cells.filter(([i,j])=>isRoof(i,j));assert.ok(roofs.length>=12);for(const [i,j] of roofs)assert.ok(greenHeight(i*GREEN_CELL,j*GREEN_CELL)>GREEN_ROOF-1);
 assert.deepEqual(greenWays.map(w=>w.id),['snail','bridge','slide','pipe']);assert.ok(cells.some(([i,j])=>j===STREAM.bridge&&i===STREAM.i),'the stream has its bridge');assert.ok(greenPads.size>=6&&[...greenPads].some(k=>seen.has(k)));
 // Rooms are entered by their doors only.
 for(const h of greenHalls)for(let j=h.j0;j<=h.j1;j++)for(let i=h.i0;i<=h.i1;i++)for(const [a,b] of SIDES)if(hallAt(i+a,j+b)!==h&&greenStep(i,j,i+a,j+b))assert.ok(h.doors.some(d=>d.join()===[i,j,i+a,j+b].join()||d.join()===[i+a,j+b,i,j].join()),h.id);
});

test('the blocks are the recorded ones: forty of them, a hundred and sixty staircases, some stepped halfway along',()=>{
 assert.equal(greenSlabs.length,40);assert.equal(greenSlabs.reduce((n,s)=>n+s.stairs,0),160);
 for(const s of greenSlabs){
  assert.ok(s.bodies.length===1||s.bodies.length===2,s.name);assert.equal(s.bodies.reduce((n,b)=>n+b.stairs,0),s.stairs,s.name);
  // A block keeps its measured length, so an end may stand a little way into the next cell, but well clear of whoever walks there.
  const ends=s.bodies.flatMap(b=>[b.u0,b.u1]),cells=(s.along?s.i1-s.i0+1:s.j1-s.j0+1)*GREEN_CELL;assert.ok((Math.max(...ends)-Math.min(...ends)-cells)/2<=1.25,s.name+' leaves 2.5 m to the middle of the next cell');
  for(const b of s.bodies)assert.ok(Math.abs((b.u1-b.u0)-b.stairs*s.bay*4)<1e-6&&Math.abs(b.v)+FLAT_DEPTH/2<=s.wide/2+1e-6,s.name);
 }
});

test('the splashing pond lies at the head of the stream, in water nobody walks into, and the path goes by',()=>{
 for(const [i,j] of STREAM.pond){assert.ok(isWater(i,j));assert.ok(!greenOpen(i,j));}
 assert.equal(greenProps.filter(p=>p.kind==='jabu').length,1);for(const j of [33,34,35,36])assert.ok(has(38,j),'the greenway at '+j);
});

test('paintings, open rooms and sheds: each picture hangs once, every torn gable has its ten rooms, long sheds lie along their cells',async()=>{
 await onPaper(async()=>{
  const {MURALS}=await import('../dist/green-murals.js'),{buildGreenScenery,OPENED,PAINTED}=await import('../dist/green-scenery.js'),names=new Set(greenSlabs.map(s=>s.name));
  for(const n of [...Object.keys(OPENED),...Object.keys(PAINTED)])assert.ok(names.has(n),n);
  assert.deepEqual(Object.values(PAINTED).map(p=>p[1]).sort(),Object.keys(MURALS).sort());assert.ok(!Object.keys(OPENED).some(n=>PAINTED[n]),'a wall is either painted or gone');
  for(const [,rooms] of Object.values(OPENED)){assert.equal(rooms.length,10);assert.ok(new Set(rooms).size>=8);}
  const {chunks}=buildGreenScenery(),points=[];for(const {data,count} of chunks){const read=new DataView(data.buffer,data.byteOffset,data.byteLength);for(let v=0;v<count;v++){const x=read.getFloat32(v*24,true),y=read.getFloat32(v*24+4,true),z=read.getFloat32(v*24+8,true);points.push([x,y,z]);}}
  // A shed longer from north to south used to be turned twice, and lay across the way beside it.
  for(const p of greenProps.filter(p=>p.kind==='shed')){const half=(Math.max(p.w,p.d)*GREEN_CELL-1.2)/2,deep=p.d>p.w,y=greenHeight(p.x,p.z);for(const e of [-1,1]){const x=p.x+(deep?0:e*half),z=p.z+(deep?e*half:0);assert.ok(points.some(q=>Math.abs(q[1]-y-2.3)<.4&&Math.hypot(q[0]-x,q[2]-z)<2.4),`${p.i},${p.j}`);}}
 });
});

test('the parks whose names the records keep are marked so, and the rest stay stand-ins',()=>{
 const sure=greenParks.filter(p=>p.sure).map(p=>p.name).sort();
 assert.deepEqual(sure,['かたつむり公園','二街区のトリム広場','四街区のトリム広場','多目的広場','新磯野公園','新磯野西公園','林間広場','緑道公園'].sort());
 for(const [kind,park] of [['slabRing',1],['trim',3],['trim',7],['tentFrame',10],['kamado',10],['lanternRing',10],['tallSlide',19],['drums',19],['winterKeyaki',19],['nameStone',19]]){
  const q=greenParks.find(p=>p.n===park);assert.ok(greenProps.some(p=>p.kind===kind&&Math.hypot(p.i-q.i,p.j-q.j)<9),kind+' stands in park '+park);}
 assert.equal(greenProps.filter(p=>p.kind==='orangeShell').length,1);
});

test('twenty-four secrets wait where a way ends: one way in, the wonder straight ahead, words of their own, and marks that lead there',()=>{
 assert.equal(greenSecrets.length,24);const HEADS=[[0,-1],[1,0],[0,1],[-1,0]];
 for(const key of ['id','name','words'])assert.equal(new Set(greenSecrets.map(s=>s[key])).size,24,key);
 assert.ok(new Set(greenSecrets.map(s=>greenRegionAt(s.i*GREEN_CELL,s.j*GREEN_CELL).id)).size>=10,'they lie all over the estate');
 for(const s of greenSecrets){
  assert.ok(has(s.i,s.j),s.id);const ways=HEADS.map(([x,y],h)=>greenStep(s.i,s.j,s.i+x,s.j+y)?h:-1).filter(h=>h>=0);
  assert.equal(ways.length,1,s.id+' is the end of its way');assert.equal((ways[0]+2)%4,s.heading,s.id+' stands straight ahead of whoever comes in');
  assert.ok(greenScenes.some(q=>q.id==='secret:'+s.id),s.id+' has its words');
  const marks=greenTrails.filter(t=>t.id===s.id);assert.ok(marks.length>=1,s.id+' has a mark');
  // Whoever follows the marks, and then the ways that have only one side left, comes nearer with every one of them.
  const far=new Map([[s.i+','+s.j,0]]),line=[[s.i,s.j]];for(const [i,j] of line)for(const [x,y] of HEADS){const k=(i+x)+','+(j+y);if(!far.has(k)&&greenStep(i,j,i+x,j+y)){far.set(k,far.get(i+','+j)+1);line.push([i+x,j+y]);}}
  for(const t of marks){assert.ok(has(t.i,t.j)&&!wayAt(t.i,t.j),'the mark lies on the ground');const [x,y]=HEADS[t.heading],here=far.get(t.i+','+t.j);assert.ok(here<=14,s.id);assert.equal(far.get((t.i+x)+','+(t.j+y)),here-1,s.id+' lies that way');assert.ok(t.seen>=0&&t.seen<4);}
 }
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
 for(const name of ['stage.js','green-land.js','green-map.js','green-parks.js','green-secrets.js','green-wonders.js','green-roadside.js','green-scenery.js','green-look.js','green-music.js','green.js'])assert.equal(single.split(' bay['+JSON.stringify(name)+']=').length,2,name+' once');
 for(const credit of ['© OpenStreetMap contributors','ODbL','Overture Maps','標高データ'])assert.ok(shown.includes(credit),credit);assert.ok(single.includes(shown));
});

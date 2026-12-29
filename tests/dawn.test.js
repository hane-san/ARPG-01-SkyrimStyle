import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {DAWN_CELL,DAWN_SIZE,DAWN_ARRIVAL,CROWN,HEAVEN,planAt,wayAt,dawnReach,dawnWorld,dawnOpen,dawnEver,dawnStep,dawnHeight,dawnHeld,dawnCount,dawnHold,dawnForget,dawnTouch,dawnNext,dawnShut,dawnTrail,dawnGoals,dawnThreads,dawnGates,dawnWays,dawnResidents,dawnRegions,dawnRegionAt,dawnPlaces,dawnScenes,dawnSurface,dawnZone,dawnSecrets,dawnMarks,dawnEverStep} from '../dist/dawn-map.js';
import {DAWN_TRACKS} from '../dist/dawn-music.js';
import {dawnTales} from '../dist/dawn-myth.js';
import {readBars,chordLine,GREEN_TRACKS} from '../dist/green-music.js';
import {TRACKS,RegionMusic} from '../dist/music.js';
import {BAY_TRACKS} from '../dist/bay-music.js';
import {GridWalker} from '../dist/grid.js';
import {ISLANDS} from '../dist/islands.js';

const SIDES=[[1,0],[-1,0],[0,1],[0,-1]],key=(i,j)=>i+','+j,ALL=dawnGoals.map(g=>g.id),seen=dawnReach(new Set(ALL)),cells=[...seen].map(k=>k.split(',').map(Number)),has=(i,j)=>seen.has(key(i,j));
const near=(x,z,r)=>cells.some(([i,j])=>Math.hypot(i*DAWN_CELL-x,j*DAWN_CELL-z)<=r);
// What can be found next from the landing when these have been found: seven threads for the bridge, the bridge for the birth.
const ripe=(g,held)=>!held.has(g.id)&&(g.id!=='woven'||dawnThreads.every(t=>held.has(t)))&&(g.id!=='born'||held.has('woven'));

test('from the jetty the island opens little by little, and in the end all of it can be walked',()=>{
 dawnForget();const held=new Set(),sizes=[dawnReach(held).size];
 for(const g of dawnGoals){
  const reach=dawnReach(held);assert.ok(reach.has(key(g.i,g.j)),g.id+' can be walked to in its turn');
  held.add(g.id);const after=dawnReach(held);for(const k of reach)assert.ok(after.has(k),g.id+' closes nothing');sizes.push(after.size);
 }
 assert.ok(sizes[0]>200&&sizes[0]<sizes.at(-1)*.25,'a beginning, not everything at once: '+sizes);assert.ok(sizes.at(-1)>1300,String(sizes));
 assert.ok(dawnThreads.every(id=>dawnGoals.some(g=>g.id===id)));assert.equal(dawnThreads.length,7);
});

test('whatever is found first, nobody is ever shut in: there is always a next thing until everything is found',()=>{
 const states=new Map([['',new Set()]]);let orders=0,wide=0;
 for(const [,held] of states){
  const reach=dawnReach(held),next=dawnGoals.filter(g=>ripe(g,held)&&reach.has(key(g.i,g.j)));if(held.size<dawnGoals.length)assert.ok(next.length,'stuck with '+[...held]);if(next.length>1)wide++;
  assert.ok(reach.has(key(DAWN_ARRIVAL.i,DAWN_ARRIVAL.j)));
  for(const g of next){const more=new Set([...held,g.id]),id=[...more].sort().join();orders++;if(!states.has(id))states.set(id,more);}
 }
 assert.ok(states.size>dawnGoals.length&&wide>=1,'some of it is the walker\'s own choice: '+states.size);assert.ok(orders>=states.size-1);
});

test('at every stage each step works both ways, never jumps and never leads onto a closed way',()=>{
 dawnForget();
 for(let n=0;n<=ALL.length;n++){
  const reach=dawnReach();
  for(const k of reach){const [i,j]=k.split(',').map(Number);assert.ok(i>=0&&i<=DAWN_SIZE.i1&&j>=0&&j<=DAWN_SIZE.j1);assert.ok(dawnOpen(i,j)&&!dawnShut(i,j),k);
   for(const [a,b] of [[1,0],[0,1]]){const to=dawnStep(i,j,i+a,j+b);assert.equal(to,dawnStep(i+a,j+b,i,j),k);if(!to||n<ALL.length)continue;let last=null;for(let t=0;t<=20;t++){const h=dawnHeight((i+a*t/20)*DAWN_CELL,(j+b*t/20)*DAWN_CELL);if(last!==null)assert.ok(Math.abs(h-last)<=.75,`${k} to ${i+a},${j+b}: ${last} ${h}`);last=h;}}
   assert.ok(SIDES.some(([a,b])=>dawnStep(i,j,i+a,j+b)),k+' is no trap');
  }
  if(n<ALL.length)dawnHold(ALL[n]);
 }
 dawnForget();
});

test('a goal gives its thread once; its knots come undone; closed ways say what they wait for',()=>{
 dawnForget();assert.equal(dawnNext().id,'tide');
 for(const g of dawnGates){const [i,j]=g.cells[Math.floor(g.cells.length/2)],shut=dawnShut(i,j);assert.ok(shut&&!dawnOpen(i,j),g.id);assert.equal(shut.needs,g.needs);assert.ok(shut.words.split('\n').length<=2&&shut.title,g.id);}
 const early=dawnGoals.find(g=>g.id==='woven');assert.equal(dawnTouch(early.i,early.j),null,'the bridge waits for seven threads');const last=dawnGoals.find(g=>g.id==='born');assert.equal(dawnTouch(last.i,last.j),null);
 for(const g of dawnGoals){
  assert.equal(dawnNext()?.id,g.id,'the birds circle over '+g.id);const got=dawnTouch(g.i,g.j);assert.equal(got?.id,g.id);assert.ok(got.words.split('\n').length<=2);assert.equal(dawnTouch(g.i,g.j),null,'once');assert.ok(dawnHeld(g.id));
  for(const gate of dawnGates)if(gate.needs===g.id)for(const [i,j] of gate.cells){assert.equal(dawnShut(i,j),null,gate.id);assert.ok(dawnOpen(i,j),gate.id);}
 }
 assert.equal(dawnCount(),7);assert.equal(dawnNext(),null);dawnForget();assert.equal(dawnCount(),0);
});

test('the footprints of the two run from one goal to the next over ground that is open at that time',()=>{
 for(const [n,g] of dawnGoals.entries()){
  const way=dawnTrail(g.id),reach=dawnReach(new Set(ALL.slice(0,n))),from=n?dawnGoals[n-1]:DAWN_ARRIVAL;assert.deepEqual(way[0],[from.i,from.j]);assert.deepEqual(way.at(-1),[g.i,g.j]);
  for(const [k,[i,j]] of way.entries()){assert.ok(reach.has(key(i,j)),g.id);if(k)assert.equal(Math.abs(i-way[k-1][0])+Math.abs(j-way[k-1][1]),1);}
 }
});

test('the quiet garden is never entered, and people, places and small scenes can all be reached',()=>{
 let garden=0;for(let j=0;j<=DAWN_SIZE.j1;j++)for(let i=0;i<=DAWN_SIZE.i1;i++)if(planAt(i,j)==='G'){garden++;assert.ok(!dawnEver(i,j)&&!dawnShut(i,j),'no thread opens it');}assert.ok(garden>=6);
 for(const r of dawnResidents){assert.ok(SIDES.some(([a,b])=>has(r.i+a,r.j+b)),r.name);assert.ok(!has(r.i,r.j),r.name+' is not walked through');assert.ok(r.lines.length>=2,r.name);for(const l of r.lines)assert.ok(l.split('\n').length<=2,l);}
 for(const [name,,x,z,r] of dawnPlaces)assert.ok(near(x,z,Math.max(r,DAWN_CELL*.8)),name);
 for(const s of dawnScenes){assert.ok(near(s.i*DAWN_CELL,s.j*DAWN_CELL,s.radius),s.name);assert.ok(s.words.split('\n').length<=2,s.id);}
 for(const l of [dawnPlaces.map(p=>p[0]),dawnResidents.map(r=>r.id),dawnScenes.map(s=>s.id)])assert.equal(new Set(l).size,l.length);
 for(const [i,j] of cells)assert.ok(['stone','sand','grass','wood'].includes(dawnSurface(i*DAWN_CELL,j*DAWN_CELL)));
 // The story can be followed in things: two makers, the land beyond the sea, the fire and the five grains.
 const told=JSON.stringify([dawnGoals,dawnResidents,dawnScenes]);for(const word of ['アマミチュー','シルミチュー','ニライカナイ','天の槍矛','五つの'])assert.ok(told.includes(word),word);assert.ok(Object.keys(dawnTales).length>=7);
});

test('five ways hang above or below the ground, from the great tree up to heaven',()=>{
 assert.deepEqual(dawnWays.map(w=>w.id),['spiral','root','stair','arch','descent']);
 for(const w of dawnWays)for(const [k,[i,j]] of w.cells.entries()){assert.ok(has(i,j),w.id);if(k&&k<w.cells.length-1)assert.equal(wayAt(i,j)?.way.id,w.id);}
 const heights=cells.map(([i,j])=>dawnHeight(i*DAWN_CELL,j*DAWN_CELL));assert.ok(Math.max(...heights)>=HEAVEN-.5&&Math.min(...heights)<=-14,'from heaven to the floor of the sea');assert.ok(cells.some(([i,j])=>planAt(i,j)==='K'&&Math.abs(dawnHeight(i*DAWN_CELL,j*DAWN_CELL)-CROWN)<.6));
});

test('the ordinary grid walker walks the island with the same steps and turns',()=>{
 dawnForget();const walker=new GridWalker(dawnWorld,{origin:[0,0],cell:DAWN_CELL,...DAWN_ARRIVAL}),settle=()=>{for(let k=0;k<200&&walker.busy;k++)walker.update(1/60);};
 for(let k=0;k<4;k++){assert.equal(walker.command('forward'),'step');settle();}
 assert.equal(walker.j,DAWN_ARRIVAL.j-4);assert.ok(Math.abs(walker.y-dawnHeight(walker.x,walker.z)-1.63)<.35);assert.equal(walker.command('turnAround'),'turn');settle();assert.equal(walker.heading,2);
 // The knot at the north gate stops the walker until the red thread is found.
 Object.assign(walker,{i:32,j:44,heading:0,yaw:0,action:null});[walker.x,walker.z]=walker.center(32,44);assert.equal(walker.command('forward'),'blocked');settle();dawnHold('red');walker.edges.clear(); // as the stage does when something is found
 assert.equal(walker.command('forward'),'step');settle();assert.equal(walker.j,43);dawnForget();
});

test('thirteen regions run from noon through night to a new morning, each with its own piece and sky',()=>{
 const regions=Object.values(dawnRegions);assert.equal(regions.length,13);for(const pick of [r=>r.track,r=>r.name,r=>JSON.stringify(r.mood.bands)])assert.equal(new Set(regions.map(pick)).size,13);
 for(const r of regions){assert.ok(DAWN_TRACKS[r.track],r.id);assert.equal(r.mood.bands.length,4);for(const c of [...r.mood.bands,r.mood.sunColour,r.mood.shade])assert.ok(c.length===3&&c.every(v=>v>=0&&v<=1),r.id);assert.ok(r.mood.light.every(v=>v>=.2&&v<=1.2),r.id+' is lit');}
 dawnForget();const before=new Set(cells.map(([i,j])=>dawnRegionAt(i*DAWN_CELL,j*DAWN_CELL).id));assert.equal(before.size,12);assert.ok(!before.has('dawn'));
 dawnHold(...ALL);const after=new Set(cells.map(([i,j])=>dawnRegionAt(i*DAWN_CELL,j*DAWN_CELL).id));assert.ok(after.has('dawn')&&!after.has('cape'),'the cape that waited has its morning');dawnForget();
 assert.ok(cells.every(([i,j])=>dawnRegions[dawnZone(i,j)]));
});

test('thirteen new pieces, written out by note and chord, with no strong beat left rubbing',()=>{
 const ids=Object.keys(DAWN_TRACKS);assert.equal(ids.length,13);const tunes=new Set(),voices=new Set();
 for(const id of ids){
  assert.ok(!TRACKS[id]&&!BAY_TRACKS[id]&&!GREEN_TRACKS[id],id);const t=DAWN_TRACKS[id],bars=readBars(t.bars),line=chordLine(t);assert.equal(t.chords.split('|').length,bars.length,id);assert.ok(bars.length>=16,id);
  let beat=0;for(const bar of bars){assert.equal(bar.reduce((s,n)=>s+n.beats,0),t.meter,id+' keeps its bar lines');for(const n of bar){
   if(n.midi!==null&&(beat%t.meter===0&&n.beats>=1||n.beats>=1.5)){const c=line.findLast(q=>q.beat<=beat+1e-6).chord,pc=n.midi%12;assert.ok(c.tones.includes(pc)||!c.tones.some(x=>(pc-x+12)%12===1),`${id}: ${n.midi} on ${c.name}`);}
   beat+=n.beats;}}
  assert.ok(new Set(bars.flat().map(n=>n.midi)).size>=7,id);tunes.add(t.bars);
  const {events,length,melodyBeats}=t.compose();assert.equal(melodyBeats,beat);assert.equal(length,beat*t.passes.length);assert.ok(t.passes.length>=2,id+' is dressed differently the second time');
  let last=0;for(const e of events){voices.add(e.voice);assert.ok(e.beat>=last&&e.beat<length&&e.beats>0&&e.gain>0&&e.gain<=1.4,id);last=e.beat;}
  assert.ok(events.length/(length*60/t.bpm)<20,id+' leaves the machine room to breathe');
 }
 assert.equal(tunes.size,13);for(const v of ['sanshin','shima','sanba'])assert.ok(voices.has(v),v);
});

test('the pieces play through the same player as the others, and the way home keeps its music',()=>{
 const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},cancelScheduledValues(){},setTargetAtTime(v){assert.ok(v>=.1&&v<=.5);}});
 const node=()=>({gain:param(),frequency:param(),Q:param(),delayTime:param(),connect(){},disconnect(){},start(){},stop(){}});
 const ctx={currentTime:0,createGain:node,createDelay:node,createBiquadFilter:node,createOscillator:node},music=new RegionMusic(ctx,node());
 assert.equal(music.play('noon'),false);music.add(DAWN_TRACKS);
 for(const id of Object.keys(DAWN_TRACKS)){assert.equal(music.play(id),true);for(let k=0;k<60;k++){ctx.currentTime+=.2;music.tick();}}
 assert.equal(music.play('shore'),true);
});

test('the island is only fetched by the plank boat, says it is imagined, stores nothing, and travels in the single file',async()=>{
 const source=name=>readFile(new URL('../dist/'+name,import.meta.url),'utf8'),names=['dawn-map.js','dawn-land.js','dawn-folk.js','dawn-myth.js','dawn-scenery.js','dawn-look.js','dawn-music.js','dawn.js'],[island,single,...parts]=await Promise.all(['island.js','nagi-standalone.html',...names].map(source)),shown=ISLANDS.find(i=>i.id==='dawn').book.credit[1];
 assert.ok(island.split('\n').filter(l=>/^const \{.*\}=await import\(/.test(l)).every(l=>!/dawn|stage/.test(l)));
 assert.equal(island.match(/import\('\.\/'\+id\+'\.js'/g).length,1);assert.ok(!single.includes("import('./dawn"));
 for(const [k,name] of names.entries()){assert.equal(single.split(' bay['+JSON.stringify(name)+']=').length,2,name+' once');assert.ok(!/localStorage|sessionStorage|document\.cookie|fetch\(/.test(parts[k]),name);}
 assert.ok(shown.includes('琉球の神話')&&shown.includes('架空の島')&&shown.includes('実在の聖地'));assert.ok(single.includes(shown));
});

test('twenty-three places wait where a way ends, straight ahead of whoever comes in, and white shells point toward them (D046)',()=>{
 assert.equal(dawnSecrets.length,23);assert.equal(new Set(dawnSecrets.map(s=>s.id)).size,23);assert.equal(new Set(dawnSecrets.map(s=>s.name)).size,23);
 const TURN=[[0,-1],[1,0],[0,1],[-1,0]],ways=(i,j)=>SIDES.filter(([a,b])=>dawnEverStep(i,j,i+a,j+b));
 for(const s of dawnSecrets){
  assert.ok(has(s.i,s.j),s.id+' can be walked to');const open=ways(s.i,s.j),[a,b]=TURN[s.heading];assert.equal(open.length,1,s.id+' is where a way ends');
  assert.deepEqual([open[0][0]+a,open[0][1]+b].map(Math.abs),[0,0],s.id+' is seen straight ahead on coming in');
  const scene=dawnScenes.find(q=>q.id==='secret:'+s.id);assert.ok(scene&&scene.words===s.words,s.id);
  // Words come to whoever looks at the thing, from the last cell only: the middle of a scene is ahead of the walker.
  const ahead=[scene.i-s.i,scene.j-s.j],d=Math.hypot(...ahead)*DAWN_CELL;assert.ok(ahead[0]*a+ahead[1]*b>.3&&d<scene.radius&&d+DAWN_CELL>scene.radius,s.id+' is told where it is seen');assert.ok(s.words.split('\n').length<=2&&s.words.length<=44,s.id+' has too many words: '+s.words.length);
  assert.ok(!dawnGoals.some(g=>g.i===s.i&&g.j===s.j),s.id+' is not one of the threads');
 }
 assert.ok(dawnMarks.length>=15&&dawnMarks.length<=46,String(dawnMarks.length));
 for(const m of dawnMarks){
  const [a,b]=TURN[m.heading];assert.ok(dawnEverStep(m.i,m.j,m.i+a,m.j+b),m.id+': the shells point along a way');assert.ok(ways(m.i,m.j).length>=3,m.id+': only where ways part');
  // From there on, the way it points to is the shorter one.
  const s=dawnSecrets.find(q=>q.id===m.id),far=new Map([[key(s.i,s.j),0]]),queue=[[s.i,s.j]];for(const [i,j] of queue)for(const [c,d] of ways(i,j)){const k=key(i+c,j+d);if(!far.has(k)){far.set(k,far.get(key(i,j))+1);queue.push([i+c,j+d]);}}
  assert.equal(far.get(key(m.i+a,m.j+b)),far.get(key(m.i,m.j))-1,m.id+' is that way');
 }
});

test('the orange thread really opens the way from the castle to the field of stars',()=>{
 dawnForget();const held=new Set();for(const g of dawnGoals){held.add(g.id);if(g.id==='orange')break;}
 const reach=dawnReach(held);assert.ok(reach.has(key(13,16))&&reach.has(key(13,15))&&reach.has(key(13,14)),'one walks straight through the north gate');
 assert.ok(dawnStep(13,16,13,15)===false,'and before that it is shut');dawnHold(...held);assert.ok(dawnStep(13,16,13,15)&&dawnStep(13,15,13,14));dawnForget();
});

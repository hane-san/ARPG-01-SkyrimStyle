import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {BAY_CELL,BAY_SIZE,BAY_ARRIVAL,BAY_LANDING,BAY_REGIONS,BRIDGE,bayDecks,bayFloods,bayHeight,bayMarks,bayOpen,bayPlaces,bayProps,bayReach,bayRegionAt,bayResidents,bayRoads,bayScenes,baySecrets,bayStep,bayWorld,baySurface,deckAt,shoreDistance} from '../dist/bay-map.js';
import {BAY_TRACKS} from '../dist/bay-music.js';
import {TRACKS,parseMelody,trackEvents,degreeToMidi,RegionMusic} from '../dist/music.js';
import {GridWalker} from '../dist/grid.js';
import {ISLANDS} from '../dist/islands.js';

const seen=bayReach(),cells=[...seen.keys()].map(k=>k.split(',').map(Number)),has=(i,j)=>seen.has(i+','+j);
const near=(x,z,r)=>cells.some(([i,j])=>Math.hypot(i*BAY_CELL-x,j*BAY_CELL-z)<=r);

test('the whole bay is one walk from the pier: people, places, scenes and both ferries',()=>{
 assert.ok(cells.length>2800,String(cells.length));
 assert.ok(has(BAY_LANDING.i,BAY_LANDING.j));
 for(const r of bayResidents){assert.ok(near(r.i*BAY_CELL,r.j*BAY_CELL,BAY_CELL+.8),r.name);assert.ok(r.lines.length>=2,r.name);for(const l of r.lines)assert.ok(l.split('\n').length<=2,l);}
 for(const [name,,x,z,r] of bayPlaces)assert.ok(near(x,z,Math.max(r,BAY_CELL*.8)),name);
 for(const s of bayScenes)assert.ok(near(s.i*BAY_CELL,s.j*BAY_CELL,s.radius),s.name);
 assert.equal(new Set(bayPlaces.map(p=>p[0])).size,bayPlaces.length);assert.equal(new Set(bayResidents.map(p=>p.id)).size,12);
 const boats=bayProps.filter(p=>p.kind==='boat');assert.deepEqual(boats.map(b=>b.to).sort(),['island','point']);
 // Each boat lies beside a cell you can stand on, and nobody can walk into it.
 for(const b of boats){assert.ok(!bayOpen(b.i,b.j));assert.ok([[1,0],[-1,0],[0,1],[0,-1]].some(([a,c])=>has(b.i+a,b.j+c)),b.to);}
});

test('the great bridge carries the walk from the battery shore to the loop garden, and nothing but the deck crosses the water',()=>{
 const i=Math.round(BRIDGE.x);let deck=0;
 for(let j=Math.ceil(BRIDGE.towers[1]);j<=Math.floor(BRIDGE.towers[0]);j++){assert.ok(has(i,j)||has(i-1,j),'deck '+j);const at=deckAt(i,j);assert.ok(at&&at.height>6,'high above the bay at '+j);deck++;}
 assert.ok(deck>=15);
 // Without the bridge the northern shore can not be reached on foot: every cell over deep water belongs to a deck or pier.
 for(const [a,b] of cells){const wet=shoreDistance(a,b)<0;if(wet)assert.ok(deckAt(a,b),a+','+b+' stands on something');}
 assert.ok(bayDecks.length>=5);assert.ok(bayFloods.length>=1);
});

test('every step works both ways, is level enough to walk, and stays inside the map',()=>{
 for(const [i,j] of cells){
  assert.ok(i>=BAY_SIZE.i0&&i<=BAY_SIZE.i1&&j>=BAY_SIZE.j0&&j<=BAY_SIZE.j1);assert.ok(Number.isFinite(bayHeight(i*BAY_CELL,j*BAY_CELL)));
  for(const [a,b] of [[1,0],[0,1]]){assert.equal(bayStep(i,j,i+a,j+b),bayStep(i+a,j+b,i,j));if(bayStep(i,j,i+a,j+b))assert.ok(Math.abs(bayHeight(i*BAY_CELL,j*BAY_CELL)-bayHeight((i+a)*BAY_CELL,(j+b)*BAY_CELL))<3.3,`${i},${j}`);}
  assert.ok(['stone','sand','grass'].includes(baySurface(i*BAY_CELL,j*BAY_CELL)));
 }
 // A dead end is a place, never a trap: a walker put on any road cell can leave it.
 for(const k of bayRoads){if(!seen.has(k))continue;const [i,j]=k.split(',').map(Number);assert.ok([[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>bayStep(i,j,i+a,j+b)),k);}
});

test('the ordinary grid walker walks the bay with the same steps, turns and bumps',()=>{
 const walker=new GridWalker(bayWorld,{origin:[0,0],cell:BAY_CELL,...BAY_ARRIVAL}),settle=()=>{for(let k=0;k<200&&walker.busy;k++)walker.update(1/60);};
 assert.equal(walker.command('forward'),'blocked');settle();
 assert.equal(walker.command('turnAround'),'turn');settle();assert.equal(walker.heading,1);
 for(let k=0;k<3;k++){assert.equal(walker.command('forward'),'step');settle();}
 assert.equal(walker.i,BAY_ARRIVAL.i+3);assert.ok(Math.abs(walker.y-bayHeight(walker.x,walker.z)-1.63)<.35);
});

test('thirteen districts, each with its own piece and its own evening; neighbours never share one',()=>{
 assert.equal(BAY_REGIONS.length,13);assert.equal(new Set(BAY_REGIONS.map(r=>r.track)).size,13);assert.equal(new Set(BAY_REGIONS.map(r=>r.name)).size,13);
 const skies=new Set(),used=new Set();
 for(const r of BAY_REGIONS){assert.ok(BAY_TRACKS[r.track],r.id);assert.equal(r.mood.bands.length,4);for(const c of [...r.mood.bands,r.mood.sunColour,r.mood.light,r.mood.shade])assert.ok(c.length===3&&c.every(v=>v>=0&&v<=1),r.id);skies.add(JSON.stringify(r.mood.bands));}
 assert.equal(skies.size,13);
 for(const [i,j] of cells)used.add(bayRegionAt(i*BAY_CELL,j*BAY_CELL).id);
 assert.equal(used.size,13,'every district can be entered');
});

test('the bay has thirteen new, complete pieces, none of them a first-island tune',()=>{
 const ids=Object.keys(BAY_TRACKS);assert.equal(ids.length,13);
 const line=t=>parseMelody(t.melody).filter(n=>n.degree!==null).map(n=>n.degree+':'+n.beats).join(' '),old=new Set(Object.values(TRACKS).map(line)),signatures=new Set();
 for(const id of ids){
  const t=BAY_TRACKS[id],{events,length,melodyBeats}=trackEvents(t),notes=parseMelody(t.melody);
  assert.equal(melodyBeats,length,id);assert.equal(length,16*t.meter,id+' has two strains');assert.ok(!old.has(line(t)),id);
  let beat=0;for(const n of notes){assert.equal(Math.floor(beat/t.meter+1e-9),Math.floor((beat+n.beats)/t.meter-1e-9),id+' keeps its bar lines');beat+=n.beats;}
  assert.ok(new Set(notes.map(n=>n.degree)).size>=6,id);assert.ok(notes.at(-1).degree===null||notes.at(-1).beats>=1,id);
  for(const e of events){assert.ok(e.beat>=0&&e.beat<length&&e.beats>0&&e.gain>0&&e.gain<=1,id);if(e.voice!=='drum')assert.ok(e.midi>=24&&e.midi<=100,id+' '+e.midi);}
  signatures.add([t.bpm,t.meter,t.scale,t.lead].join('/'));assert.notEqual(TRACKS[id],t);
 }
 assert.equal(signatures.size,13);
 // The raised seventh of the minor pieces really is raised.
 assert.equal(degreeToMidi(BAY_TRACKS.bayWheel,6)-BAY_TRACKS.bayWheel.root,11);
});

test('a crossing rests the music, then the new pieces join the library',()=>{
 const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},cancelScheduledValues(){}});
 const node=()=>({gain:param(),frequency:param(),delayTime:param(),connect(){},disconnect(){},start(){},stop(){}});
 const ctx={currentTime:0,createGain:node,createDelay:node,createBiquadFilter:node,createOscillator:node};
 const music=new RegionMusic(ctx,node());
 assert.equal(music.play('bayPoint'),false);assert.equal(music.play('shore'),true);
 music.rest();assert.equal(music.trackId,null);assert.equal(music.fading.length,1);music.tick();
 music.add(BAY_TRACKS);assert.equal(music.play('bayPoint'),true);assert.equal(music.trackId,'bayPoint');
 for(const id of Object.keys(BAY_TRACKS)){music.play(id);for(let k=0;k<40;k++){ctx.currentTime+=.2;music.tick();}}
 assert.equal(music.play('shore'),true,'and the way home still has its own');
});

test('the second island is only fetched by the ferry, and the single file carries it in its own scope',async()=>{
 const source=name=>readFile(new URL('../dist/'+name,import.meta.url),'utf8'),island=await source('island.js'),single=await source('nagi-standalone.html');
 const awaited=island.split('\n').filter(l=>/^const \{.*\}=await import\(/.test(l));assert.ok(awaited.length>=8);assert.ok(awaited.every(l=>!l.includes('bay')));
 // One line fetches any far island, and only by the name of the ride boarded (D032).
 assert.equal(island.match(/import\('\.\/'\+id\+'\.js'/g).length,1);assert.ok(!/import\('\.\/(bay|green|dawn|stage)/.test(island));
 assert.ok(!single.includes("import('./bay"));assert.ok(!/^export /m.test(single));
 for(const name of ['bay-map.js','bay-mesh.js','birds.js','bay-landmarks.js','bay-secrets.js','bay-roadside.js','bay-scenery.js','bay-render.js','bay-signs.js','bay-music.js','bay.js'])assert.ok(single.includes(' bay['+JSON.stringify(name)+']='),name);
 const credit=ISLANDS.find(i=>i.id==='bay').book.credit[1];assert.ok(credit.includes('国土数値情報（行政区域）')&&credit.includes('国土交通省'));assert.ok(single.includes(credit));
});

test('twenty-five places wait where a way ends, straight ahead of whoever comes in, and three small lamps point toward them (D047)',()=>{
 assert.equal(baySecrets.length,25);for(const what of ['id','name','words'])assert.equal(new Set(baySecrets.map(s=>s[what])).size,25,what);
 const TURN=[[0,-1],[1,0],[0,1],[-1,0]],ways=(i,j)=>TURN.filter(([a,b])=>bayStep(i,j,i+a,j+b)),key=(i,j)=>i+','+j;
 for(const s of baySecrets){
  assert.ok(has(s.i,s.j),s.id+' can be walked to');const open=ways(s.i,s.j),[a,b]=TURN[s.heading];assert.equal(open.length,1,s.id+' is where a way ends');
  assert.deepEqual([open[0][0]+a,open[0][1]+b].map(Math.abs),[0,0],s.id+' is seen straight ahead on coming in');
  const scene=bayScenes.find(q=>q.id==='secret:'+s.id);assert.ok(scene&&scene.words===s.words,s.id);
  const ahead=[scene.i-s.i,scene.j-s.j],d=Math.hypot(...ahead)*BAY_CELL;assert.ok(ahead[0]*a+ahead[1]*b>.3&&d<scene.radius&&d+BAY_CELL>scene.radius,s.id+' is told where it is seen');assert.ok(s.words.split('\n').length<=2&&s.words.length<=44,s.id+' has too many words: '+s.words.length);
  // No other scene speaks at the same spot, and nobody stands in the way.
  assert.ok(!bayResidents.some(r=>r.i===s.i&&r.j===s.j),s.id);
 }
 assert.ok(bayMarks.length>=25&&bayMarks.length<=60,String(bayMarks.length));assert.equal(new Set(bayMarks.map(m=>m.id)).size,25,'every place has a mark');
 for(const m of bayMarks){
  const [a,b]=TURN[m.heading];assert.ok(bayStep(m.i,m.j,m.i+a,m.j+b),m.id+': the lamps point along a way');assert.ok(ways(m.i,m.j).length>=3,m.id+': only where ways part');
  const s=baySecrets.find(q=>q.id===m.id),far=new Map([[key(s.i,s.j),0]]),queue=[[s.i,s.j]];for(const [i,j] of queue)for(const [c,d] of ways(i,j)){const k=key(i+c,j+d);if(!far.has(k)){far.set(k,far.get(key(i,j))+1);queue.push([i+c,j+d]);}}
  assert.ok(far.get(key(m.i+a,m.j+b))<far.get(key(m.i,m.j)),m.id+': the way it points to is the nearer one');
 }
});

test('nothing of what was met in the bay is stored, fetched or listed (D047)',async()=>{
 for(const name of ['bay-secrets.js','bay-roadside.js','spots.js','birds.js']){const text=await readFile(new URL('../dist/'+name,import.meta.url),'utf8');assert.ok(!/localStorage|sessionStorage|document\.|fetch\(|XMLHttpRequest/.test(text),name);}
});

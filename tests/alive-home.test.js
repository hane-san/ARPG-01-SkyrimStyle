import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createAnswers} from '../dist/answers.js';
import {createTracks,shining,homeKit} from '../dist/homeside.js';
// What answers on the first island is asked in the browser (tests/alive_home.py), where the island is laid out. Here is what
// can be known without it.
test('prints fall at the length of a stride, left and right in turn, and the oldest gives its place',()=>{
 const t=createTracks({most:6,stride:.8,wide:.1}),laid=[],lay=(slot,x,z,dx,dz,foot)=>laid.push({slot,x,z,dx,dz,foot}),walk=(x0,x1,n,soft=()=>true)=>{for(let k=0;k<=n;k++)t.walk(x0+(x1-x0)*k/n,5,soft,lay);};
 walk(0,4.1,77);assert.equal(laid.length,5,'one for each .8 m, however the steps of the clock fall');
 laid.forEach((p,k)=>{assert.ok(Math.abs(p.x-.8*(k+1))<1e-6,String(p.x));assert.ok(Math.abs(Math.abs(p.z-5)-.1)<1e-9);assert.equal(p.foot,k%2?1:-1);assert.deepEqual([p.dx,p.dz],[1,0]);assert.equal(p.slot,k);});
 assert.ok(laid[0].z*laid[1].z>0&&laid[0].z!==laid[1].z,'on both sides of the way');walk(4.1,8.1,33);assert.deepEqual(laid.slice(5).map(p=>p.slot),[5,0,1,2,3],'round and round in the same six');
 const before=laid.length;walk(8.1,30,400,()=>false);assert.equal(laid.length,before,'none where the ground is hard');
 // Set down somewhere else, or after a voyage: no print half way between.
 t.walk(300,5,()=>true,lay);assert.equal(laid.length,before);t.forget();t.walk(400,5,()=>true,lay);t.walk(400,5,()=>true,lay);assert.equal(laid.length,before);
});

test('the cells of the first island are counted from its own corner',()=>{
 const A=createAnswers({cell:7.5,origin:[8,30]}),t=A.answer({x:15.5,z:22.5,cells:['1,-1']}),at=(x,z)=>{for(let k=0;k<60;k++)A.update(1/60,x,1.6,z,0);};
 at(8,30);assert.deepEqual([A.who.i,A.who.j],[0,0]);assert.ok(!t.on);at(15.5,22.5);assert.deepEqual([A.who.i,A.who.j],[1,-1]);assert.ok(t.on);assert.deepEqual([A.trail[0].x,A.trail[0].z],[15.5,22.5]);
});

// The parts both files are made of, with a pen that only listens.
const kit=()=>{const A=createAnswers({cell:7.5}),none=()=>{},moved=[];return {A,moved,...homeKit({answers:A,made:build=>{build();return {};},move:(mesh,x,y,z,r,range,place)=>moved.push({x,y,z,r,range,place}),ground:()=>0,hex:h=>[0,2,4].map(k=>parseInt(h.slice(k,k+2),16)/255),tri:none,box:none,cone:none,sphere:none,branch:none,quad:none,C:7.5,centre:(i,j)=>[i*7.5,j*7.5]})};};

test('a thread runs from one point to the other whichever way it goes, and is as thin everywhere',()=>{
 const {along}=kit();
 for(const v of [[0,3,0],[0,-3,0],[4,0,0],[0,0,-2],[1,2,3],[-2,-5,.4],[.01,-7,-.02]]){
  const q=along(v,.02),cols=[q.slice(0,3),q.slice(3,6),q.slice(6)],dot=(a,b)=>a.reduce((s,n,k)=>s+n*b[k],0);assert.deepEqual(cols[1],v);
  for(const c of [cols[0],cols[2]]){assert.ok(Math.abs(Math.hypot(...c)-.02)<1e-9,v+' '+c);assert.ok(Math.abs(dot(c,v))<1e-9);}assert.ok(Math.abs(dot(cols[0],cols[2]))<1e-9);
 }
});

test('a thing that turns behind the back does so once for every look away, and never for a stranger',()=>{
 const {A,behind}=kit(),s=behind(0,0,12),stay=(z,yaw,n=30)=>{for(let k=0;k<n;k++)A.update(1/60,0,1.6,z,yaw);};
 stay(8,Math.PI,60);assert.equal(s.at,0,'nobody had seen it yet');stay(8,0,60);assert.equal(s.at,0,'under the eyes');stay(8,Math.PI,90);assert.equal(s.at,1);stay(8,0);stay(8,Math.PI);assert.equal(s.at,2);
 stay(8,0);stay(60,Math.PI);assert.equal(s.at,2,'from far away it is forgotten');A.who.reduced=true;stay(8,0);stay(8,Math.PI);assert.equal(s.at,2,'and not under reduced motion');
});

test('a flock sits at rest, is never culled away, and gives way to whoever stands among it',()=>{
 const {A,moved,flock,paperBird}=kit(),seats=[[1,0,2],[-3,1,14],[20,0,0]];flock(0,0,0,3,paperBird(),{perch:k=>seats[k],near:9});
 for(const m of moved)assert.ok(m.r>=Math.max(...seats.map(p=>Math.hypot(p[0],p[2])))+1);
 const spots=()=>{const out=[];for(const m of moved)m.place(0,(o,q)=>{assert.ok([...o,...q].every(Number.isFinite));out.push(o);});return out;};A.forget();assert.deepEqual(spots().slice(0,3),seats);
 for(let k=0;k<400;k++)A.update(1/60,1,.4,2,0);for(const [x,y,z] of spots())assert.ok(Math.hypot(x-1,y-.4,z-2)>1.1);
});

test('what shines by itself is told by its green, and in the single file every new part keeps its names to itself',async()=>{
 const [r,g,b]=shining([.4,.5,.6]);assert.deepEqual([r,g,b],[.4,1.5,.6]);
 const read=name=>readFile(new URL('../dist/'+name,import.meta.url),'utf8'),[island,single,home,far]=await Promise.all(['island.js','nagi-standalone.html','homeside.js','farside.js'].map(read));
 assert.ok(/vC\.g>1\.2/.test(island));for(const name of ['spots.js','homeside.js','farside.js'])assert.equal(single.split(` bay["${name}"]=(()=>{`).length,2,name);
 assert.ok(!/await import/.test(single.slice(single.indexOf(' bay["homeside.js"]=('),single.indexOf(' bay["farside.js"]=('))));
 // Found by wandering: nothing here is counted, listed, written down or put on a map, and nothing is built that would block a way.
 for(const text of [home,far])assert.ok(!/localStorage|sessionStorage|indexedDB|document\.|addCircle|addBox|claimCell|Math\.random|\brnd\(/.test(text));
});

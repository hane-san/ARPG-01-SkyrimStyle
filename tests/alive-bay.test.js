// The hidden places and the roadside of the ruined bay (D047), met by somebody on foot.
import test from 'node:test';
import assert from 'node:assert/strict';
import {placesStill,placesWake,strollEverywhere,wander} from './alive.js';
const HEADS=[[0,-1],[1,0],[0,1],[-1,0]],C=7.5;

// One visit for all of them: building the island takes longer than walking it.
let visit=null;const met=async()=>{const W=await(visit??=wander('bay'));W.answers.forget();W.answers.who.reduced=false;W.calls.length=0;W.nearest();return W;};

test('bay: every hidden place wakes for whoever comes and waits, rests again when they leave, and keeps out of their eyes',async()=>{
 const W=await met();placesWake(W,W.map.baySecrets,{most:150});
});

test('bay: on every step of the island, whatever moves gives the walker room',async t=>{
 const W=await met(),A=W.answers,near=strollEverywhere(W,W.map.BAY_ARRIVAL,W.map.bayStep);t.diagnostic(JSON.stringify(near));assert.ok(near.steps>4000);
 assert.ok(near.gap>.32,'something that moves passes through the eye: '+JSON.stringify(near));assert.ok(A.things.length>120);assert.ok(A.things.every(q=>q.a>=0&&q.a<=1));
});

test('bay: whoever asked for less motion finds every hidden place still, lit all the same',async()=>{
 const W=await met(),shone=placesStill(W,W.map.baySecrets,{comes:true});assert.ok(shone>=16,String(shone));
});

test('bay: birds sit until somebody is near, are all in the air when they pass, and come back afterwards',async()=>{
 const W=await met(),{walker,answers:A}=W,{bayFlocks}=await import('../dist/bay-roadside.js');
 for(const [i,j,n] of bayFlocks){
  const open=HEADS.findIndex(([a,b])=>W.map.bayStep(i,j,i+a,j+b));assert.ok(open>=0,'a flock sits where one can walk: '+[i,j]);const [a,b]=HEADS[open],x=i*C,z=j*C,ground=W.map.bayHeight(x,z),m=W.scenery.movers.find(q=>q.x===x&&q.z===z&&q.r===9),birds=()=>{const l=[];m.place(A.who.time,o=>l.push(o[1]-ground));return l;};
  A.forget();W.tick(x+a*40,ground+1.6,z+b*40,0);assert.equal(birds().length,n);assert.ok(birds().every(h=>h<.01),[i,j]+' sits');
  for(let k=0;k<90;k++)W.tick(x+a*8,walker.eyeHeight(x+a*8,z+b*8),z+b*8,0);assert.ok(birds().every(h=>h>5),[i,j]+' flies');
  for(let k=0;k<30*9;k++)W.tick(x+a*40,ground+1.6,z+b*40,0);assert.ok(birds().every(h=>h<.01),[i,j]+' is back');
 }
});

test('bay: the telephone rings from afar and has stopped before anybody can answer; the crossing plays each stripe once',async()=>{
 const W=await met(),phone=W.scenery.answers&&(await import('../dist/bay-map.js')).bayProps.find(p=>p.kind==='phone'),y=4;
 for(let k=0;k<30*6;k++)W.tick(phone.x,y,phone.z+20,0);const far=W.calls.filter(c=>c.voice==='bell'&&c.x===phone.x).length;assert.ok(far>=20,String(far));
 W.calls.length=0;for(let k=0;k<30*6;k++)W.tick(phone.x,y,phone.z+7.5,0);assert.equal(W.calls.filter(c=>c.voice==='bell'&&c.x===phone.x).length,0);
 W.calls.length=0;for(let k=0;k<30*4;k++)W.tick(74*C,y,57*C,0);const notes=W.calls.filter(c=>c.voice==='pluck'&&c.x===74.5*C).map(c=>c.note);
 assert.ok(notes.length>=5&&notes.length<=9);assert.deepEqual(notes,[...new Set(notes)].sort((p,q)=>p-q));
});

test('bay: the sweepers of the covered street keep out of the middle, and stop for whoever is near',async()=>{
 const W=await met(),z=60*C,sweepers=W.scenery.movers.filter(m=>Math.abs(m.z-z)<3&&Math.abs(m.z-z)>2&&m.range===95&&m.x===83*C),at=m=>{let p=null;m.place(W.answers.who.time,o=>{p=o;});return p;};assert.equal(sweepers.length,2);
 for(let k=0;k<300;k++)W.tick(70*C,4,z,0);const from=sweepers.map(at);for(let k=0;k<60;k++)W.tick(70*C,4,z,0);sweepers.forEach((m,k)=>assert.ok(Math.abs(at(m)[0]-from[k][0])>.8,'it goes on sweeping'));
 for(const m of sweepers){const x=at(m)[0];for(let k=0;k<12;k++)W.tick(x,4,z,0);const [a,,b]=at(m);for(let k=0;k<90;k++)W.tick(x,4,z,0);assert.deepEqual([at(m)[0],at(m)[2]],[a,b],'it waits');assert.ok(Math.abs(b-z)>2.3);}
});

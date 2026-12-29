// The hidden places and the ways of the terrace of green rain (D048), met by somebody on foot.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {placesStill,placesWake,strollEverywhere,wander} from './alive.js';
const HEADS=[[0,-1],[1,0],[0,1],[-1,0]],C=7.5;

// One visit for all of them: building the island takes longer than walking it.
let visit=null;const met=async()=>{const W=await(visit??=wander('green'));W.answers.forget();W.answers.who.reduced=false;W.calls.length=0;W.nearest();return W;};
const drawn=(W,m,t=W.answers.who.time)=>{const l=[];m.place(t,(o,q=[1,0,0,0,1,0,0,0,1])=>l.push([...o,...q]));return l;};

test('green: every hidden place wakes for whoever comes and waits, rests again when they leave, and keeps out of their eyes',async()=>{
 const W=await met();placesWake(W,W.map.greenSecrets,{most:150});
});

test('green: on every step of the island, whatever moves gives the walker room',async t=>{
 const W=await met(),A=W.answers,near=strollEverywhere(W,W.map.GREEN_ARRIVAL,W.map.greenStep);t.diagnostic(JSON.stringify(near));assert.ok(near.steps>4000);
 assert.ok(near.gap>.32,'something that moves passes through the eye: '+JSON.stringify(near));assert.ok(A.things.length>200);assert.ok(A.things.every(q=>q.a>=0&&q.a<=1));
});

test('green: whoever asked for less motion finds every hidden place still, lit all the same',async()=>{
 const W=await met(),shone=placesStill(W,W.map.greenSecrets,{comes:true});assert.ok(shone>=16,String(shone));
});

test('green: nor does anything along the ways move for them',async()=>{
 const W=await met(),{greenProps,greenOpen}=W.map,seen=new Set(),spots=[];
 for(const p of greenProps){if(seen.has(p.kind)&&!['mailbox','leafPile'].includes(p.kind))continue;const at=HEADS.flatMap(([a,b],h)=>[1,2,3].map(k=>({i:Math.round(p.x/C)-a*k,j:Math.round(p.z/C)-b*k,heading:h,id:p.kind}))).filter(s=>greenOpen(s.i,s.j))[0];if(at){seen.add(p.kind);spots.push(at);}}
 assert.ok(seen.size>60,String(seen.size));placesStill(W,spots,{comes:true});
});

test('green: the black cat waits at a mark, runs ahead of whoever follows, and stops at the hidden place itself',async()=>{
 const W=await met(),{catWays}=await import('../dist/green-roadside.js'),parts=W.scenery.movers.filter(m=>m.r===400),A=W.answers;assert.ok(parts.length>=6);
 const cat=()=>{for(const m of parts){const l=drawn(W,m);if(l.length)return l[0];}return null;},go=(x,z,yaw,n=1)=>{for(let k=0;k<n;k++)W.tick(x,W.walker.eyeHeight(x,z),z,yaw);};
 assert.equal(new Set(catWays.map(w=>w.id)).size,24);let led=0;
 for(const s of W.map.greenSecrets){
  const w=catWays.filter(q=>q.id===s.id).sort((a,b)=>b.way.length-a.way.length)[0];for(let k=1;k<w.way.length;k++)assert.ok(W.map.greenStep(...w.way[k-1],...w.way[k]),s.id);assert.ok(w.way.length<=16,s.id);
  if(w.way.length<4)continue;const [i,j]=w.way[0],next=w.way[1],h=HEADS.findIndex(([a,b])=>a===next[0]-i&&b===next[1]-j),yaw=-h*Math.PI/2;
  // Far away first, so that no other mark is nearer; then from the mark along the way, at the pace of a held key.
  A.forget();go(-900,-900,0,90);go(i*C,j*C,yaw+Math.PI,20);go(i*C,j*C,yaw,40);const sits=cat();assert.ok(sits,s.id+': it is there');let was=sits;
  const way=w.way;let closest=99;for(let k=1;k<way.length;k++){const [a,b]=way[k-1],[c,d]=way[k],face=-HEADS.findIndex(([x,z])=>x===c-a&&z===d-b)*Math.PI/2;for(let q=1;q<=9;q++){const x=(a+(c-a)*q/9)*C,z=(b+(d-b)*q/9)*C;W.tick(x,W.walker.eyeHeight(x,z),z,face,1/22);const p=cat();assert.ok(p,s.id+': it does not vanish on the way');assert.ok(Math.hypot(p[0]-was[0],p[2]-was[2])<1.4,s.id+': it runs, it does not jump');was=p;closest=Math.min(closest,Math.hypot(p[0]-x,p[2]-z));}}
  assert.ok(closest>1.2,s.id+': it keeps to its side '+closest);go(s.i*C,s.j*C,-s.heading*Math.PI/2,90);const end=cat();assert.ok(end&&Math.hypot(end[0]-s.i*C,end[2]-s.j*C)<3.2,s.id+': it sits by the place: '+end?.slice(0,3));led++;
 }
 assert.ok(led>=20,String(led));assert.ok(W.calls.some(c=>c.voice==='mew'));
 // With less motion it only sits.
 A.who.reduced=true;const w=catWays.find(q=>q.id==='boots'&&q.way.length>3);A.forget();go(-900,-900,0,60);go(w.i*C,w.j*C,0,20);go(w.i*C,w.j*C,Math.PI,20);const first=parts.map(m=>drawn(W,m,0));go(w.i*C,(w.j+1)*C,Math.PI,60);parts.slice(0,1).forEach((m,k)=>assert.deepEqual(drawn(W,m,0),first[k]));A.who.reduced=false;
});

test('green: stairs light up from the ground floor, one after another, and go dark again',async()=>{
 const W=await met(),lamps=W.answers.things.filter(t=>t.with==='click'&&t.beat===.31);assert.equal(lamps.length,160);
 for(const w of lamps.filter((_,k)=>k%16===0)){
  const e=W.scenery.embers.find(q=>q.x===w.x&&q.z===w.z&&q.r===7),lit=()=>{let n=0,low=99,last=-99;e.light(W.answers.who.time,(x,y,z,size)=>{if(size>8){n++;assert.ok(y>last);last=y;low=Math.min(low,y);}});return n;};
  W.answers.forget();for(let k=0;k<20;k++)W.tick(w.x+60,w.y+1.6,w.z,0);assert.equal(lit(),0);const seen=[];for(let k=0;k<75;k++){W.tick(w.x+8,w.y+1.6,w.z,0);seen.push(lit());}
  assert.ok(seen[4]<=1);assert.equal(seen.at(-1),5);assert.ok(seen.every((n,k)=>!k||n>=seen[k-1]));for(let k=0;k<200;k++)W.tick(w.x+60,w.y+1.6,w.z,0);assert.equal(lit(),0);
 }
});

test('green: the beasts of the playgrounds turn round only behind the walker’s back, and somebody puts the hats on unseen',async()=>{
 const W=await met(),p=W.map.greenProps.find(q=>q.kind==='panda'),y=W.map.greenHeight(p.x,p.z),beast=W.scenery.movers.find(m=>Math.abs(m.x-p.x+1.5)<.01&&Math.abs(m.z-p.z-.6)<.01&&m.range===150);assert.ok(beast);
 const from=(a,yaw,n=30)=>{const x=p.x-1.5+Math.sin(a)*12,z=p.z+.6+Math.cos(a)*12;for(let k=0;k<n;k++)W.tick(x,y+1.6,z,yaw(a));return drawn(W,beast,0)[0].slice(3).map(n=>+n.toFixed(4)).join();},to=a=>a,off=a=>a+Math.PI;
 for(let k=0;k<30;k++)W.tick(p.x+60,y+1.6,p.z,0);const rest=from(0,to),still=from(1.2,to);assert.equal(still,rest,'while one looks it is a thing of concrete');const turned=from(1.2,off,5);assert.notEqual(turned,rest);assert.equal(from(1.2,to),turned);
 const j=W.map.greenProps.find(q=>q.kind==='jizo'),hats=W.scenery.movers.find(m=>Math.abs(m.x-j.x)<.01&&Math.abs(m.z-j.z)<.01&&m.range===80),g=W.map.greenHeight(j.x,j.z);assert.ok(hats);
 W.answers.forget();for(let k=0;k<60;k++)W.tick(j.x,g+1.6,j.z+9,0);assert.equal(drawn(W,hats).length,0);for(let k=0;k<20;k++)W.tick(j.x,g+1.6,j.z+9,Math.PI);W.tick(j.x,g+1.6,j.z+9,0);assert.equal(drawn(W,hats).length,5);
});

test('green: balls roll down to the foot of their slopes, on the ground, and are at the top again only when nobody looks',async()=>{
 const W=await met(),balls=W.scenery.movers.filter(m=>m.r===26&&m.range===120);assert.equal(balls.length,3);
 for(const m of balls){
  const at=()=>drawn(W,m)[0],x=m.x,z=m.z,y=W.map.greenHeight(x,z)+1.6,along=m.z<49*C;W.answers.forget();for(let k=0;k<30;k++)W.tick(x+90,y,z+90,0);const top=at();let low=top[1],last=top;
  for(let k=0;k<30*14;k++){W.tick(x+(along?0:9),y,z+(along?9:0),0);const p=at();assert.ok(p[1]>=W.map.greenHeight(p[0],p[2])+.1,'it stays above the ground');assert.ok(p[1]<=W.map.greenHeight(p[0],p[2])+1.6);assert.ok(Math.hypot(p[0]-last[0],p[2]-last[2])<.6);last=p;low=Math.min(low,p[1]);}
  assert.ok(top[1]-low>1.5,'it rolls down: '+(top[1]-low));const foot=at();for(let k=0;k<30;k++)W.tick(x,y,z+60,0);assert.deepEqual(at().slice(0,3).map(Math.round),foot.slice(0,3).map(Math.round));
  for(let k=0;k<30;k++)W.tick(x,y,z+60,Math.PI);assert.ok(Math.abs(at()[1]-top[1])<.3,'and is back');
 }
});

test('green: sparrows sit where one can walk, and are in the air when one does',async()=>{
 const W=await met(),{greenFlocks}=await import('../dist/green-roadside.js');
 for(const [i,j,n] of greenFlocks){
  const open=HEADS.findIndex(([a,b])=>W.map.greenStep(i,j,i+a,j+b));assert.ok(W.map.greenOpen(i,j)&&open>=0,'a flock sits where one can walk: '+[i,j]);const [a,b]=HEADS[open],x=i*C,z=j*C,ground=W.map.greenHeight(x,z),m=W.scenery.movers.find(q=>q.x===x&&q.z===z&&q.r===9),birds=()=>drawn(W,m).map(o=>o[1]-ground);
  W.answers.forget();W.tick(x+a*40,ground+1.6,z+b*40,0);assert.equal(birds().length,n);assert.ok(birds().every(h=>Math.abs(h)<.6),[i,j]+' sits');for(let k=0;k<90;k++)W.tick(x+a*8,ground+1.6,z+b*8,0);assert.ok(birds().every(h=>h>4),[i,j]+' flies');
 }
});

test('nothing of what was met on the terrace is stored, fetched or listed (D048)',async()=>{
 for(const name of ['green-secrets.js','green-wonders.js','green-roadside.js','birds.js']){const text=await readFile(new URL('../dist/'+name,import.meta.url),'utf8');assert.ok(!/localStorage|sessionStorage|document\.|fetch\(|XMLHttpRequest/.test(text),name);}
});

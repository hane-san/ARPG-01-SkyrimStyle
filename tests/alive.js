// What answers the walker (D046), checked without a browser: the real scenery, somebody who walks it, and a pen that only
// measures. Nothing that moves may come into the walker's eye, and nothing may be drawn at a place that is no place.
import {ISLANDS} from '../dist/islands.js';
import {GridWalker} from '../dist/grid.js';
import {createSight} from '../dist/sight.js';
import {onPaper,standInCard} from './weigh.js';
import assert from 'node:assert/strict';
const HEADS=[[0,-1],[1,0],[0,1],[-1,0]],C=7.5;
// Opens an island's scenery and hands back what is needed to be there: `go` walks from cell to cell, `stand` waits, and
// `look` tells of everything that moves near the eye what comes nearest to it.
export async function wander(id,{ready,state,cell=7.5}={}){
 return onPaper(async()=>{
  const map=await import('../dist/'+id+'-map.js');if(ready)ready(map);
  const made=await import('../dist/'+id+'-scenery.js'),build=made[Object.keys(made).find(name=>/^build\w+Scenery$/.test(name))],scenery=build(state),A=scenery.answers;
  const walker=(await import('../dist/'+id+'.js'))[ISLANDS.find(i=>i.id===id).create]({gl:standInCard(),reduced:false,GridWalker,visible:createSight(68).visible}).walker;
  const shapes=new Map(),points=m=>{
   let list=shapes.get(m.data);if(list)return list;const read=new DataView(m.data.buffer,m.data.byteOffset,m.data.byteLength),seen=new Set();list=[];
   for(let v=0;v<m.count;v++){const p=[0,4,8].map(o=>read.getFloat32(v*24+o,true)),k=p.map(n=>n.toFixed(2)).join();if(!seen.has(k)){seen.add(k);list.push(p);}}
   list.reach=Math.max(...list.map(p=>Math.hypot(...p)));shapes.set(m.data,list);return list;
  };
  const eye=[0,0,0],calls=[];let nearest={gap:99};
  const look=()=>{
   for(const m of scenery.movers){
    if(Math.hypot(m.x-eye[0],m.z-eye[2])>m.r+3)continue;const list=points(m);
    m.place(A.who.time,(o,q=[1,0,0,0,1,0,0,0,1])=>{
     if(![...o,...q].every(Number.isFinite))throw Error(`something at ${Math.round(m.x/cell)},${Math.round(m.z/cell)} is drawn nowhere: ${o} ${q}`);
     const size=Math.max(Math.hypot(q[0],q[1],q[2]),Math.hypot(q[3],q[4],q[5]),Math.hypot(q[6],q[7],q[8]));if(Math.hypot(o[0]-eye[0],o[1]-eye[1],o[2]-eye[2])>list.reach*size+nearest.gap)return;
     for(const p of list){const x=o[0]+q[0]*p[0]+q[3]*p[1]+q[6]*p[2]-eye[0],y=o[1]+q[1]*p[0]+q[4]*p[1]+q[7]*p[2]-eye[1],z=o[2]+q[2]*p[0]+q[5]*p[1]+q[8]*p[2]-eye[2],gap=Math.hypot(x,y,z);if(gap<nearest.gap)nearest={gap:+gap.toFixed(3),thing:[m.x/cell,m.z/cell].map(n=>+n.toFixed(1)),walker:[eye[0]/cell,eye[2]/cell].map(n=>+n.toFixed(2)),time:+A.who.time.toFixed(1)};}
    });
   }
   for(const e of scenery.embers)if(Math.hypot(e.x-eye[0],e.z-eye[2])<e.range+e.r)e.light(A.who.time,(x,y,z,size,colour,bright)=>{if(![x,y,z,size,bright,...colour].every(Number.isFinite)||size<0||bright<-1e-6)throw Error('a light is nowhere: '+[x,y,z,size,bright,colour]);});
  };
  const tick=(x,y,z,yaw,dt=1/30)=>{A.update(dt,x,y,z,yaw);eye[0]=x;eye[1]=y;eye[2]=z;calls.push(...A.take());};
  return {map,walker,scenery,answers:A,calls,look,tick,nearest:()=>{const n=nearest;nearest={gap:99};return n;},eye};
 });
}

// Every hidden place wakes for whoever comes and waits, says something but not too much, rests again when they leave, and
// keeps `room` metres out of their eyes. `alone`: places that answer by rules of their own.
export function placesWake(W,places,{alone=[],room=.62,most=120}={}){
 const {walker,answers:A}=W;
 for(const s of places){
  const [fx,fz]=HEADS[s.heading],yaw=-s.heading*Math.PI/2,own=A.things.filter(t=>t.place===s.id);assert.ok(own.length||alone.includes(s.id),s.id+' has nothing that answers');
  A.forget();W.calls.length=0;let y=0;
  for(let k=-30;k<=0;k++){const x=s.i*C+fx*k*.5,z=s.j*C+fz*k*.5;y=walker.eyeHeight(x,z);W.tick(x,y,z,yaw);if(k%3===0)W.look();}
  let woke=0;for(let k=0;k<30*16;k++){W.tick(s.i*C,y,s.j*C,yaw);if(k%4===0)W.look();woke=Math.max(woke,...own.map(t=>t.a));}
  const near=W.nearest();assert.ok(near.gap>room,s.id+' comes too near the eye: '+JSON.stringify(near));
  if(own.length)assert.ok(woke>.95,s.id+' did not wake: '+woke);assert.ok(W.calls.length>0,s.id+' says nothing');assert.ok(W.calls.length<most,s.id+' says too much: '+W.calls.length);
  assert.ok(W.calls.every(c=>c.level>0&&c.level<=.2),s.id+' is too loud');
  // Away again, out of reach: everything of this place lies down.
  for(let k=0;k<30*12;k++)W.tick(s.i*C-fx*60,y,s.j*C-fz*60,yaw);assert.ok(own.every(t=>t.a===0),s.id+' does not go back to rest');
 }
}

// There and back again along every way there is, at the pace of a held key: how many steps, and what came nearest.
export function strollEverywhere(W,start,step){
 const {walker}=W,seen=new Set(),line=[],from=[[start.i,start.j]];seen.add(from[0].join());
 while(from.length){const [i,j]=from[from.length-1];line.push([i,j]);const next=HEADS.map(([a,b])=>[i+a,j+b]).find(([a,b])=>!seen.has(a+','+b)&&step(i,j,a,b));if(next){seen.add(next.join());from.push(next);}else from.pop();}
 let n=0;for(let k=1;k<line.length;k++){const [i,j]=line[k-1],[a,b]=line[k],h=HEADS.findIndex(([x,z])=>x===a-i&&z===b-j);if(h<0)continue;for(let q=1;q<=9;q++){const x=(i+(a-i)*q/9)*C,z=(j+(b-j)*q/9)*C;W.tick(x,walker.eyeHeight(x,z),z,-h*Math.PI/2,1/22);if(n++%2===0)W.look();}}
 return {steps:line.length,calls:W.calls.length,...W.nearest()};
}

// Under reduced motion a place may shine, but nothing in it moves, grows or turns. `comes`: something that shines may come
// on or go out all at once, where it is; whatever changes its place, or its size, does both at the same moment.
export function placesStill(W,places,{comes=false}={}){
 const {walker,answers:A}=W;A.who.reduced=true;let shone=0;
 for(const s of places){
  const [fx,fz]=HEADS[s.heading],yaw=-s.heading*Math.PI/2,x=s.i*C,z=s.j*C,y=walker.eyeHeight(x,z);A.forget();
  const near=W.scenery.movers.filter(m=>Math.hypot(m.x-x-fx*4,m.z-z-fz*4)<9),pose=()=>near.map(m=>{const out=[];m.place(0,(o,q=[1,0,0,0,1,0,0,0,1])=>out.push([...o,...q].map(n=>+n.toFixed(4)).join()));return out;});
  for(let k=0;k<20;k++)W.tick(x-fx*.01*(20-k),y,z-fz*.01*(20-k),yaw);W.tick(x,y,z,yaw);W.tick(x,y,z,yaw);let first=pose();
  for(let k=0;k<30*9;k++){
   W.tick(x,y,z,yaw);if(k%(comes?6:40)!==0)continue;const now=pose();if(!comes){assert.deepEqual(now,first,s.id+' moves');continue;}
   now.forEach((list,m)=>{const gone=first[m].filter(p=>!list.includes(p)),come=list.filter(p=>!first[m].includes(p));assert.ok(!gone.length||!come.length,s.id+' moves: '+gone[0]+' to '+come[0]);});first=now;
  }
  shone+=A.things.some(t=>t.place===s.id&&t.light&&t.a===1);
 }
 A.who.reduced=false;A.forget();W.calls.length=0;return shone;
}

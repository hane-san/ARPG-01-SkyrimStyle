// What answers the walker (D046), checked without a browser: the real scenery, somebody who walks it, and a pen that only
// measures. Nothing that moves may come into the walker's eye, and nothing may be drawn at a place that is no place.
import {ISLANDS} from '../dist/islands.js';
import {GridWalker} from '../dist/grid.js';
import {createSight} from '../dist/sight.js';
import {onPaper,standInCard} from './weigh.js';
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
    m.place(A.who.time,(o,q)=>{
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

// Nothing solid passes through the walker's eye (#18), checked without a browser: the real scenery of a far island, the
// real walker, every step there is.
import test from 'node:test';
import assert from 'node:assert/strict';
import {ISLANDS} from '../dist/islands.js';
import {GridWalker} from '../dist/grid.js';
import {createSight} from '../dist/sight.js';
import {onPaper,standInCard} from './weigh.js';
import {Drawn,eyeways} from './eyeway.js';
import {Mesh} from '../dist/bay-mesh.js';
// A thing is drawn round its own middle once its mesh has been told where that is (`at`). Whoever then gives places on the
// island lands about twice as far away: the triangles that end up far from the middle they were given for are counted.
function strays(build){
 const put=Mesh.prototype.put,found=[];
 Mesh.prototype.put=function(...given){
  put.apply(this,given);if(!this.t)return;
  const k=(this.n-1)*6,x=this.f[k],z=this.f[k+2],[ox,oz]=[this.t[9],this.t[11]];
  if(Math.hypot(x-ox,z-oz)>45&&!found.some(p=>Math.hypot(p.x-x,p.z-z)<20))found.push({x:Math.round(x),z:Math.round(z),drawnFor:[Math.round(ox),Math.round(oz)]});
 };
 try{return [build(),found];}finally{Mesh.prototype.put=put;}
}
// Walks the whole island. `ready(map)` may open its ways first; `state` is what a scenery that changes with the finds asks for.
// What is made of light (`sheer`, `glass`) and what moves is left out: one is meant to be walked through, the other steps aside.
export async function walkThrough(id,{ready,state}={}){
 return onPaper(async()=>{
  const island=ISLANDS.find(i=>i.id===id),map=await import('../dist/'+id+'-map.js');if(ready)ready(map);
  const made=await import('../dist/'+id+'-scenery.js'),build=made[Object.keys(made).find(name=>/^build\w+Scenery$/.test(name))],[scenery,lost]=strays(()=>build(state)),drawn=new Drawn();
  const walker=(await import('../dist/'+id+'.js'))[island.create]({gl:standInCard(),reduced:false,GridWalker,visible:createSight(68).visible}).walker;
  for(const {data,count,layer} of scenery.chunks){
   const read=new DataView(data.buffer,data.byteOffset,data.byteLength),at=v=>[0,4,8].map(o=>read.getFloat32(v*24+o,true));
   for(let v=0;v+2<count;v+=3)drawn.add(at(v),at(v+1),at(v+2),{layer,colour:[16,17,18].map(o=>read.getUint8(v*24+o))});
  }
  return {...eyeways(walker,drawn,.22),lost};
 });
}
// The whole of a tests/clear-<island>.test.js.
export function staysClear(id,options){
 test(`clear: ${id}, nothing solid stands in the walker's eye, on every step`,async t=>{
  const {places,lost,...walked}=await walkThrough(id,options);t.diagnostic(JSON.stringify(walked));
  assert.ok(walked.cells>1000&&walked.looks>100000&&walked.triangles>300000,'the island was really walked: '+JSON.stringify(walked));
  assert.equal(places.length,0,`${places.length} places. Stand there (?stage=${id}) and put the thing beside the line with lanes.off (createLanes in dist/grid.js):\n`+places.slice(0,20).map(p=>JSON.stringify(p)).join('\n'));
  assert.deepEqual(lost,[],'drawn inside a mesh.at(...) with places on the island instead of offsets from its middle');
 });
}

// How heavy a far island is to look at, without a browser (D033). The real scenery, the real renderer and the real culling
// run in Node; only the graphics card is a stand-in that agrees to everything and draws nothing.
import test from 'node:test';
import assert from 'node:assert/strict';
import {ISLANDS} from '../dist/islands.js';
import {GridWalker} from '../dist/grid.js';
import {createSight} from '../dist/sight.js';
// The ceiling of docs/bay-ruins.md for a phone held upright: more vertices than this in one picture, mirror included, and
// phones begin to stutter. The widest picture there is, three to four (D034), is a tablet's or a desktop's and may carry a
// little more.
export const HEAVIEST=1750000,HEAVIEST_WIDEST=1900000,PHONE=390/844,WIDEST=3/4;
const answers={getShaderParameter:()=>true,getProgramParameter:(program,what)=>what==='LINK_STATUS'?true:0,getExtension:()=>null,getError:()=>0,getParameter:()=>4096,checkFramebufferStatus:()=>'FRAMEBUFFER_COMPLETE'};
export const standInCard=()=>new Proxy({},{get:(_,name)=>answers[name]||(/^[A-Z0-9_]+$/.test(name)?name:/^create/.test(name)?()=>({}):()=>null)});
// And a sheet of paper that takes any stroke, for the signs and the chart.
function paper(){
 const sheet={width:300,height:150},pixels=(...size)=>{const [w,h]=size.slice(-2);return {width:w,height:h,data:new Uint8ClampedArray(w*h*4)};};
 const own={canvas:sheet,measureText:()=>({width:20}),createImageData:pixels,getImageData:pixels};
 sheet.getContext=()=>new Proxy(own,{get:(o,name)=>name in o?o[name]:/^create/.test(String(name))?()=>({addColorStop(){}}):()=>undefined});return sheet;
}
export async function onPaper(work){const had=globalThis.document;globalThis.document={createElement:paper};try{return await work();}finally{globalThis.document=had;}}
// Every open cell, looking eight ways round. `ready(map)` may change the island first (open all of its ways, say).
// Returns the heaviest view: its vertices, how many of them are the mirror's, and where to stand to see it.
export async function weigh(id,{ready,aspect=PHONE,ways=8}={}){
 return onPaper(async()=>{
  const island=ISLANDS.find(i=>i.id===id),map=await import('../dist/'+id+'-map.js'),module=await import('../dist/'+id+'.js');if(ready)ready(map);
  const size=map[id.toUpperCase()+'_SIZE'],sight=createSight(68),stage=module[island.create]({gl:standInCard(),reduced:false,GridWalker,visible:sight.visible}),tangent=Math.tan(34*Math.PI/180),cell=stage.walker.cell;
  let worst={vertices:0},views=0,time=1000;
  for(let j=0;j<=size.j1;j++)for(let i=0;i<=size.i1;i++){
   if(!stage.open(i,j))continue;const x=i*cell,z=j*cell,y=stage.walker.eyeHeight(x,z);
   for(let k=0;k<ways;k++){
    const eye={x,y,z,yaw:-k*2*Math.PI/ways};sight.face(eye,aspect);
    const drawn=stage.render({...eye,zoom:1,anchor:[0,0],shift:.16,tangent},time+=1,Math.round(844*aspect),844,0);views++;
    if(drawn.vertices>worst.vertices)worst={vertices:drawn.vertices,mirrored:drawn.mirrored,calls:drawn.calls,i,j,degrees:k*360/ways};
   }
  }
  return {...worst,views};
 });
}
// The whole of a tests/weight-<island>.test.js. Each island is a file of its own because node runs files side by side.
export function holds(id,states={'as it is':()=>{}}){
 for(const [state,ready] of Object.entries(states))for(const [way,aspect,most] of [['an upright phone',PHONE,HEAVIEST],['the widest picture',WIDEST,HEAVIEST_WIDEST]])
  test(`weight: ${id}, ${state}, ${way}, every cell and all round`,async t=>{
   const heaviest=await weigh(id,{ready,aspect});t.diagnostic(JSON.stringify(heaviest));
   assert.ok(heaviest.views>5000&&heaviest.vertices>300000,'the island was really weighed: '+JSON.stringify(heaviest));
   assert.ok(heaviest.vertices<most,`too heavy for ${most} vertices: ${JSON.stringify(heaviest)}. Stand there (?stage=${id}) and thin out what is behind the front row.`);
  });
}

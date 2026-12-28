// How the far islands are painted (D042), read from the real scenery and the real shaders with a stand-in graphics card.
// A shader that may say `discard` anywhere makes a phone paint everything that is hidden behind it, so only the cut-out leaves
// (and the mirror, which is cut off at the water) may have one, and the sky fills what is left when everything else is there.
import test from 'node:test';
import assert from 'node:assert/strict';
import {ISLANDS} from '../dist/islands.js';
import {GridWalker} from '../dist/grid.js';
import {createSight} from '../dist/sight.js';
import {byMaterial,MATERIAL_ORDER} from '../dist/bay-render.js';
import {BAY_STRIDE} from '../dist/bay-render.js';
import {onPaper,standInCard} from './weigh.js';

// What is left of a shader after its #define and #ifdef lines, and what its helper words stand for.
function preprocess(source){
 const known=new Map(),out=[],open=[];
 for(const line of source.split('\n')){
  const [,word,name,rest]=/^\s*#(\w+)\s*(\w*)\s*(.*)$/.exec(line)||[],on=open.every(Boolean);
  if(word==='ifdef')open.push(known.has(name));else if(word==='ifndef')open.push(!known.has(name));else if(word==='else')open.push(!open.pop());else if(word==='endif')open.pop();
  else if(on){if(word==='define')known.set(name,rest);else out.push(line);}
 }
 assert.equal(open.length,0);return {text:out.join('\n').replace(/\/\/.*$/gm,''),known};
}
// A card that remembers its programs and what is drawn with them, in order.
function rememberingCard(){
 const base=standInCard(),drawn=[];let current=null;
 let buffer=null,turns=0;const uploads=[],own={createBuffer:()=>({}),bindBuffer:(_,b)=>{buffer=b;},bufferData:(_,data)=>{if(buffer)buffer.data=data;if(data instanceof Uint8Array)uploads.push(data);},uniformMatrix3fv:()=>{turns++;},createShader:()=>({}),shaderSource:(s,text)=>{s.text=text;},createProgram:()=>({parts:[]}),attachShader:(p,s)=>p.parts.push(s),useProgram:p=>{current=p;turns=0;},drawArrays:(mode,first,count)=>drawn.push({program:current,first,count,buffer,still:turns===1})};
 return {gl:new Proxy({},{get:(_,name)=>own[name]||base[name]}),drawn,uploads};
}

// How far the middle of a batch is from the eye, from its own corners.
const middles=new WeakMap();
function middle({data}){if(middles.has(data))return middles.get(data);const f=new Float32Array(data.buffer,data.byteOffset,data.byteLength>>2),b=[1e9,-1e9,1e9,-1e9];for(let k=0;k<f.length;k+=BAY_STRIDE/4){b[0]=Math.min(b[0],f[k]);b[1]=Math.max(b[1],f[k]);b[2]=Math.min(b[2],f[k+2]);b[3]=Math.max(b[3],f[k+2]);}const m=[(b[0]+b[1])/2,(b[2]+b[3])/2];middles.set(data,m);return m;}

test('render: sorting a batch by material keeps every triangle and never mixes two in one draw',()=>{
 const T=BAY_STRIDE*3,n=400,data=new Uint8Array(n*T);let q=7;
 for(let k=0;k<n;k++){for(let b=0;b<T;b++)data[k*T+b]=(q=q*75%65537)&255;const kind=[0,1,2,3,3,4,5][q%7],sheet=q%2?0:90;for(let v=0;v<3;v++){data[k*T+v*BAY_STRIDE+20]=kind;data[k*T+v*BAY_STRIDE+21]=sheet;data[k*T+v*BAY_STRIDE+22]=0;}}
 const {data:sorted,parts}=byMaterial(data),lines=d=>{const bytes=new Uint8Array(d.buffer,d.byteOffset,d.byteLength);return Array.from({length:n},(_,k)=>Buffer.from(bytes.subarray(k*T,k*T+T)).toString('latin1'));};
 assert.deepEqual(lines(sorted).sort(),lines(data).sort());assert.deepEqual(parts.map(p=>p.material),MATERIAL_ORDER);
 let at=0;for(const p of parts){assert.equal(p.first,at);at+=p.count;for(let k=p.first/3;k<at/3;k++){const kind=sorted[k*T+20],cut=sorted[k*T+21]>0;assert.equal(p.material,kind===1?'wall':kind===2?'ground':kind===3&&cut?'spray':'solid');}}
 assert.equal(at,n*3);
});
for(const {id,create} of ISLANDS)test(`render: ${id} paints what hides before what is hidden, and only leaves have holes`,async()=>{
 await onPaper(async()=>{
  const module=await import('../dist/'+id+'.js'),{gl,drawn,uploads}=rememberingCard(),sight=createSight(68),stage=module[create]({gl,reduced:false,GridWalker,visible:sight.visible});
  // Every corner of every shape is a real place: a beam of no length once gave the fourth island 48 that were not (D043).
  assert.ok(uploads.length>300,String(uploads.length));for(const data of uploads){assert.equal(data.byteLength%(BAY_STRIDE*3),0);const [x,z]=middle({data});assert.ok(Number.isFinite(x)&&Number.isFinite(z),'a shape without a place');}
  // Everything is painted once in a corner while the mist is up, so no turn has to wait for a shader later.
  const warmed=new Set(drawn.map(d=>d.program));assert.ok(drawn.length>6,'the first picture is painted at once: '+drawn.length);drawn.length=0;
  const programs=new Map(),nameOf=p=>{if(!programs.has(p)){const {text,known}=preprocess(p.parts[1].text);programs.set(p,{text,known,name:known.has('KIND')?(known.has('MIRRORED')?'whole':known.has('SPRAY')?'spray':known.get('WALL')==='true'?'wall':known.get('GROUND')==='true'?'ground':'solid'):p.parts[0].text.includes('gl_Position=vec4(a,1.,1.)')?'sky':'other'});}return programs.get(p);};
  const {walker}=stage,eye={x:walker.x,y:walker.y,z:walker.z},seen=new Set();
  for(let k=0;k<8;k++){
   sight.face({...eye,yaw:k*Math.PI/4},390/844);drawn.length=0;stage.render({...eye,yaw:k*Math.PI/4,zoom:1,anchor:[0,0],shift:.16,tangent:Math.tan(34*Math.PI/180),mirror:false},1000+k,390,844);
   const order=drawn.map(d=>nameOf(d.program).name).filter((name,n,all)=>name!==all[n-1]),solid=order.filter(n=>n!=='other');order.forEach(n=>seen.add(n));
   assert.deepEqual(solid,[...MATERIAL_ORDER,'sky'].filter(n=>solid.includes(n)),'each paint once, the sky after all of them: '+order);assert.ok(solid.includes('sky'));
   // Within one paint the nearest batch comes first (D043), so whatever it hides is never worked out.
   for(const material of MATERIAL_ORDER){const away=drawn.filter(d=>d.still&&nameOf(d.program).name===material).map(d=>{const [x,z]=middle(d.buffer);return Math.hypot(x-eye.x,z-eye.z);});for(let n=1;n<away.length;n++)assert.ok(away[n]>=away[n-1]-.05,material+' '+away[n-1]+' before '+away[n]);}
   for(const d of drawn)assert.ok(warmed.has(d.program),'first used after the mist: '+nameOf(d.program).name);
  }
  assert.ok(seen.has('solid')&&seen.has('ground'),[...seen].join());
  for(const {text,name} of programs.values())if(name==='wall'||name==='solid'||name==='ground')assert.ok(!/\bdiscard\b/.test(text),name+' may not have holes');
 });
});

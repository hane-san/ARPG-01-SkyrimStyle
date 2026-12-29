// The hidden places and the roadside of the island of the dawn flower (D046), met by somebody on foot.
import test from 'node:test';
import assert from 'node:assert/strict';
import {wander} from './alive.js';
const opened={ready:map=>map.dawnHold(...map.dawnGoals.map(goal=>goal.id)),state:{amount:()=>1,next:()=>null}},HEADS=[[0,-1],[1,0],[0,1],[-1,0]],C=7.5;

test('dawn: every hidden place wakes for whoever comes and waits, rests again when they leave, and keeps out of their eyes',async()=>{
 const W=await wander('dawn',opened),{walker,answers:A}=W;
 for(const s of W.map.dawnSecrets){
  const [fx,fz]=HEADS[s.heading],yaw=-s.heading*Math.PI/2,own=A.things.filter(t=>t.place===s.id);assert.ok(own.length||['eels','frogs','peek'].includes(s.id),s.id+' has nothing that answers');
  A.forget();W.calls.length=0;let y=0;
  for(let k=-30;k<=0;k++){const x=s.i*C+fx*k*.5,z=s.j*C+fz*k*.5;y=walker.eyeHeight(x,z);W.tick(x,y,z,yaw);if(k%3===0)W.look();}
  let woke=0;for(let k=0;k<30*16;k++){W.tick(s.i*C,y,s.j*C,yaw);if(k%4===0)W.look();woke=Math.max(woke,...own.map(t=>t.a));}
  const near=W.nearest();assert.ok(near.gap>.62,s.id+' comes too near the eye: '+JSON.stringify(near));
  if(own.length)assert.ok(woke>.95,s.id+' did not wake: '+woke);assert.ok(W.calls.length>0,s.id+' says nothing');assert.ok(W.calls.length<120,s.id+' says too much: '+W.calls.length);
  assert.ok(W.calls.every(c=>c.level>0&&c.level<=.2),s.id+' is too loud');
  // Away again, out of reach: everything of this place lies down.
  for(let k=0;k<30*12;k++)W.tick(s.i*C-fx*60,y,s.j*C-fz*60,yaw);assert.ok(own.every(t=>t.a===0),s.id+' does not go back to rest');
 }
});

test('dawn: on every step of the island, whatever moves gives the walker room',async t=>{
 const W=await wander('dawn',opened),{walker,answers:A}=W,start=W.map.DAWN_ARRIVAL,seen=new Set(),line=[];
 // There and back again along every way there is, at the pace of a held key.
 const from=[[start.i,start.j]];seen.add(from[0].join());
 while(from.length){const [i,j]=from[from.length-1];line.push([i,j]);const next=HEADS.map(([a,b])=>[i+a,j+b]).find(([a,b])=>!seen.has(a+','+b)&&W.map.dawnEverStep(i,j,a,b));if(next){seen.add(next.join());from.push(next);}else from.pop();}
 let last=null,n=0;for(let k=1;k<line.length;k++){const [i,j]=line[k-1],[a,b]=line[k],h=HEADS.findIndex(([x,z])=>x===a-i&&z===b-j);if(h<0)continue;for(let q=1;q<=9;q++){const x=(i+(a-i)*q/9)*C,z=(j+(b-j)*q/9)*C;last=walker.eyeHeight(x,z);W.tick(x,last,z,-h*Math.PI/2,1/22);if(n++%2===0)W.look();}}
 const near=W.nearest();t.diagnostic(JSON.stringify({steps:line.length,calls:W.calls.length,...near}));assert.ok(line.length>2500);
 assert.ok(near.gap>.32,'something that moves passes through the eye: '+JSON.stringify(near));assert.ok(A.things.length>80);
 assert.ok(A.things.every(q=>q.a>=0&&q.a<=1));
});

test('dawn: whoever asked for less motion finds every hidden place still, lit all the same',async()=>{
 const W=await wander('dawn',opened),{walker,answers:A}=W;A.who.reduced=true;let shone=0;
 for(const s of W.map.dawnSecrets){
  const [fx,fz]=HEADS[s.heading],yaw=-s.heading*Math.PI/2,x=s.i*C,z=s.j*C,y=walker.eyeHeight(x,z);A.forget();
  const pose=()=>{const out=[];for(const m of W.scenery.movers)if(Math.hypot(m.x-x-fx*4,m.z-z-fz*4)<9)m.place(0,(o,q)=>out.push([...o,...q].map(n=>+n.toFixed(4)).join()));return out;};
  for(let k=0;k<20;k++)W.tick(x-fx*.01*(20-k),y,z-fz*.01*(20-k),yaw);W.tick(x,y,z,yaw);W.tick(x,y,z,yaw);const first=pose();
  for(let k=0;k<30*9;k++){W.tick(x,y,z,yaw);if(k%40===0)assert.deepEqual(pose(),first,s.id+' moves');}
  shone+=A.things.some(t=>t.place===s.id&&t.light&&t.a===1);
 }
 assert.ok(shone>=8,String(shone));
});

test('dawn: the small lion follows behind, and never moves while it could be seen',async()=>{
 const W=await wander('dawn',opened),{walker,answers:A}=W,lion=W.scenery.movers.find(m=>m.range===900&&m.r===160),at=()=>{let p=null;lion.place(0,o=>{p=o;});return p;};assert.ok(lion);
 let last=null,moves=0,close=99;const open=(i,j,a,b)=>W.map.dawnEverStep(i,j,a,b);
 // Round and round in the castle: at every parting of the ways another one.
 let i=13,j=17,h=1;for(let n=0;n<160;n++){
  const next=[h,(h+1)%4,(h+3)%4,(h+2)%4].sort((a,b)=>((a+n)%3)-((b+n)%3)).find(k=>open(i,j,i+HEADS[k][0],j+HEADS[k][1])&&W.map.dawnZone(i+HEADS[k][0],j+HEADS[k][1])==='castle');if(next===undefined)break;h=next;const [dx,dz]=HEADS[h];
  for(let q=0;q<=20;q++){const f=Math.min(1,q/9),x=(i+dx*f)*C,z=(j+dz*f)*C;W.tick(x,walker.eyeHeight(x,z),z,-h*Math.PI/2,1/20);const p=at();if(p&&last&&Math.hypot(p[0]-last[0],p[2]-last[2])>.01){moves++;for(const o of [p,last]){const ax=o[0]-x,az=o[2]-z,d=Math.hypot(ax,az),ahead=ax*dx+az*dz;assert.ok(d>2&&ahead<=d*.63,'seen while it moves: '+[ahead,d]);}}if(p){last=p;if(moves)close=Math.min(close,Math.hypot(p[0]-x,p[2]-z));}}
  i+=dx;j+=dz;
 }
 assert.ok(moves>5,'it follows: '+moves);assert.ok(close>1.5&&close<15,String(close));
});

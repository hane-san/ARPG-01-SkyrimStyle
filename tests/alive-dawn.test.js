// The hidden places and the roadside of the island of the dawn flower (D046), met by somebody on foot.
import test from 'node:test';
import assert from 'node:assert/strict';
import {placesStill,placesWake,strollEverywhere,wander} from './alive.js';
const opened={ready:map=>map.dawnHold(...map.dawnGoals.map(goal=>goal.id)),state:{amount:()=>1,next:()=>null}},HEADS=[[0,-1],[1,0],[0,1],[-1,0]],C=7.5;

// One visit for all of them: building the island takes longer than walking it.
let visit=null;const met=async()=>{const W=await(visit??=wander('dawn',opened));W.answers.forget();W.answers.who.reduced=false;W.calls.length=0;W.nearest();return W;};

test('dawn: every hidden place wakes for whoever comes and waits, rests again when they leave, and keeps out of their eyes',async()=>{
 const W=await met();placesWake(W,W.map.dawnSecrets,{alone:['eels','frogs','peek']});
});

test('dawn: on every step of the island, whatever moves gives the walker room',async t=>{
 const W=await met(),A=W.answers,near=strollEverywhere(W,W.map.DAWN_ARRIVAL,W.map.dawnEverStep);t.diagnostic(JSON.stringify(near));assert.ok(near.steps>2500);
 assert.ok(near.gap>.32,'something that moves passes through the eye: '+JSON.stringify(near));assert.ok(A.things.length>80);
 assert.ok(A.things.every(q=>q.a>=0&&q.a<=1));
});

test('dawn: whoever asked for less motion finds every hidden place still, lit all the same',async()=>{
 const W=await met(),shone=placesStill(W,W.map.dawnSecrets);assert.ok(shone>=8,String(shone));
});

test('dawn: the small lion follows behind, and never moves while it could be seen',async()=>{
 const W=await met(),{walker,answers:A}=W,lion=W.scenery.movers.find(m=>m.range===900&&m.r===160),at=()=>{let p=null;lion.place(0,o=>{p=o;});return p;};assert.ok(lion);
 let last=null,moves=0,close=99;const open=(i,j,a,b)=>W.map.dawnEverStep(i,j,a,b);
 // Round and round in the castle: at every parting of the ways another one.
 let i=13,j=17,h=1;for(let n=0;n<160;n++){
  const next=[h,(h+1)%4,(h+3)%4,(h+2)%4].sort((a,b)=>((a+n)%3)-((b+n)%3)).find(k=>open(i,j,i+HEADS[k][0],j+HEADS[k][1])&&W.map.dawnZone(i+HEADS[k][0],j+HEADS[k][1])==='castle');if(next===undefined)break;h=next;const [dx,dz]=HEADS[h];
  for(let q=0;q<=20;q++){const f=Math.min(1,q/9),x=(i+dx*f)*C,z=(j+dz*f)*C;W.tick(x,walker.eyeHeight(x,z),z,-h*Math.PI/2,1/20);const p=at();if(p&&last&&Math.hypot(p[0]-last[0],p[2]-last[2])>.01){moves++;for(const o of [p,last]){const ax=o[0]-x,az=o[2]-z,d=Math.hypot(ax,az),ahead=ax*dx+az*dz;assert.ok(d>2&&ahead<=d*.63,'seen while it moves: '+[ahead,d]);}}if(p){last=p;if(moves)close=Math.min(close,Math.hypot(p[0]-x,p[2]-z));}}
  i+=dx;j+=dz;
 }
 assert.ok(moves>5,'it follows: '+moves);assert.ok(close>1.5&&close<15,String(close));
});

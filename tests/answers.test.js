import test from 'node:test';
import assert from 'node:assert/strict';
import {createAnswers,softly} from '../dist/answers.js';
import {VOICES,createVoices} from '../dist/voices.js';
import {ISLANDS} from '../dist/islands.js';
import {GridWalker} from '../dist/grid.js';
import {createSight} from '../dist/sight.js';
import {onPaper,standInCard} from './weigh.js';

const run=(A,seconds,x,z,yaw=0)=>{for(let k=0;k<Math.round(seconds*60);k++)A.update(1/60,x,1.6,z,yaw);};

test('whoever comes near sets a thing off, and it lets go a little further away than where it began',()=>{
 const A=createAnswers(),t=A.answer({x:0,z:0,near:10,far:14,up:1,down:2,voice:['bell',3,.05],bye:'wood'});
 run(A,1,0,30);assert.equal(t.a,0);assert.equal(A.take().length,0,'nothing to hear from afar');
 run(A,.5,0,9);assert.ok(t.on&&t.a>.45&&t.a<.55,String(t.a));assert.deepEqual(A.take(),[{voice:'bell',note:3,level:.05,x:0,z:0}]);
 run(A,1,0,12);assert.equal(t.a,1,'still on between the two');run(A,1,0,20);assert.ok(!t.on&&Math.abs(t.a-.5)<.02,String(t.a));
 assert.deepEqual(A.take().map(c=>c.voice),['wood']);run(A,2,0,20);assert.equal(t.a,0);
 A.forget();assert.equal(t.since,99);assert.equal(A.trail.length,0);
});

test('a shy thing comes only to somebody who stands still, and the next step sends it home',()=>{
 const A=createAnswers(),t=A.answer({x:0,z:0,near:10,wait:1.5,up:1,down:1});
 for(let k=0;k<120;k++)A.update(1/60,0,1.6,9-k*.02,0);assert.equal(t.a,0,'not to somebody who walks by');
 run(A,1.4,0,5);assert.equal(t.a,0);run(A,1.4,0,5);assert.equal(t.a,1);
 A.update(1/60,0,1.6,4.8,0);assert.ok(!t.on);run(A,.2,0,4.8);assert.ok(t.a<.9);
});

test('what must not be seen moving moves behind the back only',()=>{
 const A=createAnswers(),t=A.answer({x:0,z:0,near:10,unseen:true});
 run(A,2,0,8,0);assert.equal(t.a,0,'in full view');run(A,2,0,8,Math.PI);assert.equal(t.a,1,'and behind the back');
 assert.ok(A.seen(0,0)===false);run(A,.1,0,8,0);assert.ok(A.seen(0,0));
});

test('a tune goes round, note by note, with a rest between; one that has no rest is played once',()=>{
 const A=createAnswers(),round=A.answer({x:0,z:0,tune:[0,null,7],beat:.2,again:1,with:'glass'}),once=A.answer({x:0,z:0,tune:[1,2],beat:.2,with:'drop'});
 const heard=[];for(let k=0;k<60*4;k++){A.update(1/60,0,1.6,3,0);for(const c of A.take())heard.push([c.voice,c.note]);}
 assert.deepEqual(heard.filter(h=>h[0]==='drop'),[['drop',1],['drop',2]]);
 const g=heard.filter(h=>h[0]==='glass').map(h=>h[1]);assert.ok(g.length>=4&&g.length<=6,String(g));assert.deepEqual(g.slice(0,4),[0,7,0,7]);assert.ok(round.k<3&&once.k===2);
});

test('under reduced motion only light answers, and what is told once is told once',()=>{
 const A=createAnswers();A.who.reduced=true;const moves=A.answer({x:0,z:0}),shines=A.answer({x:0,z:0,light:true});run(A,3,0,4);
 assert.equal(moves.a,0);assert.equal(shines.a,1);
 for(let k=0;k<200;k++)A.say('click',{x:0,z:0});assert.ok(A.take().length<=24,'never a flood');assert.equal(A.take().length,0);
});

test('the last few steps are remembered, and a leap forgets them',()=>{
 const A=createAnswers({cell:7.5,steps:5});for(let k=0;k<9;k++)A.update(1/60,k*7.5,1.6,0,0);
 assert.deepEqual(A.trail.map(p=>p.i),[8,7,6,5,4]);A.update(1/60,400,1.6,0,0);assert.equal(A.trail.length,1);
});

test('something small on the way flutters round the head and never through the eye',()=>{
 const A=createAnswers();A.update(1/60,10,3,20,0);for(let k=0;k<400;k++){const a=k*2.4,r=k/100,p=[10+Math.cos(a)*r,3+Math.sin(k)*r*.5,20+Math.sin(a)*r],q=A.aside(p),d=Math.hypot(q[0]-10,q[1]-3,q[2]-20);assert.ok(d>=1.19,String(d));if(Math.hypot(p[0]-10,p[1]-3,p[2]-20)>2.05)assert.deepEqual(q,p);}
});

test('softly starts and ends at rest',()=>{assert.deepEqual([-1,0,.5,1,2].map(softly),[0,0,.5,1,1]);});

// A stand-in for the browser's own sound: it writes down what was connected, started and let go of.
function silentSound(){
 const alive=new Set(),peaks=[];let made=0;
 const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(v){peaks.push(v);assert.ok(Number.isFinite(v));},exponentialRampToValueAtTime(v){assert.ok(v>0&&Number.isFinite(v),'an exponential ramp never reaches nothing: '+v);}});
 const node=more=>{const n={connect(to){assert.ok(to);alive.add(n);return to;},disconnect(){alive.delete(n);},...more};made++;return n;};
 const ends=[],source=more=>{const n=node({...more,start(){},stop(at){ends.push([at,n]);}});return n;};
 const ctx={currentTime:1,sampleRate:8000,state:'running',createGain:()=>node({gain:param()}),createStereoPanner:()=>node({pan:param()}),createBiquadFilter:()=>node({Q:param(),frequency:param()}),createOscillator:()=>source({frequency:param()}),createBufferSource:()=>source({}),createBuffer:(c,n)=>({getChannelData:()=>new Float32Array(n)})};
 return {ctx,alive,peaks,made:()=>made,finish(){for(const [,n] of ends.splice(0).sort((a,b)=>a[0]-b[0]))n.onended();}};
}
test('every voice can be sung high and low, stays faint, and leaves nothing behind',()=>{
 for(const name of Object.keys(VOICES))for(const note of [-12,0,12]){
  const s=silentSound(),v=createVoices(s.ctx,{});assert.ok(v.sing(name,note,.1,1,.4),name);assert.ok(v.sounding>0);assert.ok(s.alive.size>0);
  assert.ok(Math.max(...s.peaks)<=.25,name+' is too loud: '+Math.max(...s.peaks));s.finish();assert.equal(v.sounding,0,name);assert.equal(s.alive.size,0,name+' leaves nodes connected');
 }
});
test('a crowd stays a crowd: only so many at once, none from too far away, none while the sound rests',()=>{
 const s=silentSound(),v=createVoices(s.ctx,{});assert.equal(v.sing('bell',0,.1,0),false);assert.equal(v.sing('nobody',0,.1),false);
 for(let k=0;k<60;k++)v.sing('frog',0,.1);assert.ok(v.sounding<=34,String(v.sounding));s.finish();s.ctx.state='suspended';assert.equal(v.sing('bell',0,.1),false);
});

test('every far island hands the wish for less motion on to what answers there',async()=>{
 await onPaper(async()=>{
  for(const island of ISLANDS){
   const map=await import('../dist/'+island.id+'-map.js');if(map.dawnHold)map.dawnHold(...map.dawnGoals.map(goal=>goal.id));
   const make=(await import('../dist/'+island.id+'.js'))[island.create];
   for(const reduced of [true,false]){const {answers}=make({gl:standInCard(),reduced,GridWalker,visible:createSight(68).visible});if(answers)assert.equal(answers.who.reduced,reduced,island.id);}
  }
 });
});

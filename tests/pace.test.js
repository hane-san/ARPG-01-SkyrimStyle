// The picture follows the machine (D042). A machine is played here as the time one full picture takes to paint, how much of
// that shrinks with the picture, and how often its screen can change.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createPace,PACE_STEPS} from '../dist/pace.js';

function play(pace,{pixels,fixed=0,screen=60,seconds=60}){
 const beat=1/screen,seen=[];let time=0,late=0,frames=0,lastLate=0,lastFrames=0;
 while(time<seconds){
  const paint=fixed+pixels*PACE_STEPS[pace.level].scale**2,dt=Math.max(1,Math.ceil(paint/beat-1e-6))*beat;
  pace.frame(dt);time+=dt;frames++;const slow=dt>1/50;if(slow)late++;
  if(time>seconds*.75){lastFrames++;if(slow)lastLate++;}
  if(seen.at(-1)!==pace.level)seen.push(pace.level);
 }
 return {seen,late:late/frames,atLast:lastLate/lastFrames};
}
test('pace: a machine that keeps up is never touched',()=>{
 const pace=createPace(),r=play(pace,{pixels:.012,fixed:.003});assert.deepEqual(r.seen,[0]);assert.equal(pace.scale,1);assert.equal(pace.mirror,true);
 assert.deepEqual(play(createPace(),{pixels:.005,screen:120}).seen,[0]);
});
test('pace: a picture that is a little too slow becomes smooth within seconds, one step at a time',()=>{
 for(const pixels of [.018,.022,.027,.034]){
  const pace=createPace(),r=play(pace,{pixels,fixed:.001,seconds:12});
  r.seen.slice(1).forEach((level,k)=>assert.equal(Math.abs(level-r.seen[k]),1,'one step at a time: '+r.seen));
  assert.equal(r.atLast,0,`painting ${pixels*1000} ms: no late frames any more, ${JSON.stringify(r)}`);assert.ok(pace.level>0);
 }
});
test('pace: a screen that shows thirty pictures a second keeps the whole picture',()=>{
 const pace=createPace(),r=play(pace,{pixels:.008,screen:30,seconds:40});
 assert.equal(pace.level,0,'back to the full picture: '+r.seen);assert.equal(r.seen.filter(l=>l===0).length,2,'and it was tried once only: '+r.seen);
});
test('pace: where sharpness is not the reason it is given back for good',()=>{
 const pace=createPace(),r=play(pace,{pixels:.001,fixed:.045,seconds:60});assert.equal(pace.level,0);assert.equal(r.seen.filter(l=>l===0).length,2,String(r.seen));
});
test('pace: sharpness comes back when there is room, and it does not swing to and fro where there is none',()=>{
 const pace=createPace();play(pace,{pixels:.022,seconds:10});assert.ok(pace.level>0);
 play(pace,{pixels:.009,seconds:60});assert.equal(pace.level,0,'a lighter place');
 const tight=createPace(),r=play(tight,{pixels:.020,fixed:.001,seconds:300});
 assert.ok(r.seen.length<=8,'few changes in five minutes: '+r.seen);assert.ok(r.late<.04,'hardly a late frame: '+r.late);
});
test('pace: arriving somewhere, a long stop and a first hitch say nothing',()=>{
 const pace=createPace();pace.frame(NaN);pace.frame(-1);pace.frame(4);for(let k=0;k<200;k++)pace.frame(1/60);
 pace.arrive();for(let k=0;k<12;k++)pace.frame(1/15);for(let k=0;k<300;k++)pace.frame(1/60);assert.equal(pace.level,0);
});

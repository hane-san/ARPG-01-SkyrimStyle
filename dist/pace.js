// The picture follows what the machine can keep up with (D042): when frames come late it gives up a little sharpness, one
// step at a time, and takes it back when there is room again. It is asked before each picture, for every island.
// No DOM, WebGL or audio, so tests/pace.test.js can play a slow phone, a fast one and one that is saving its battery.
const {exp,min}=Math;
// `mirror`: whether still water shows the land in it. Beyond the second step the reflection goes as well.
export const PACE_STEPS=Object.freeze([{scale:1,mirror:true},{scale:.87,mirror:true},{scale:.76,mirror:false},{scale:.66,mirror:false}].map(Object.freeze));
const MEMORY=.7,LATE=1.45,OFTEN=.28,RARELY=.05,LISTEN=1.1;
export function createPace(){
 // beat: the time a frame should take. mean, late: how long frames take and how many are late, over the last second or so.
 const q={level:0,beat:1/60,mean:1/60,late:0,wait:LISTEN,calm:0,patience:14,start:0,climbing:false,given:false,get scale(){return PACE_STEPS[q.level].scale;},get mirror(){return PACE_STEPS[q.level].mirror;}};
 const go=level=>{q.level=level;q.late=0;q.calm=0;q.wait=LISTEN;};
 // A new place has its own first moments, which say nothing about the ones after.
 q.arrive=()=>{q.late=0;q.calm=0;q.mean=q.beat;q.wait=LISTEN;};
 q.frame=dt=>{
  if(!(dt>0)||dt>=.3)return q;
  const k=1-exp(-dt/MEMORY);q.mean+=(dt-q.mean)*k;
  // Right after a change or an arrival it only waits: the first pictures there are always late.
  if(q.wait>0){q.wait-=dt;return q;}
  q.late+=((dt>q.beat*LATE?1:0)-q.late)*k;
  if(q.late>OFTEN){
   if(q.climbing){q.climbing=false;q.patience=min(240,q.patience*2.5);go(q.level+1);return q;}
   if(q.given)return q;
   if(q.level===0)q.start=q.mean;
   if(q.level<PACE_STEPS.length-1){go(q.level+1);return q;}
   // At the last step and still late. If it has not helped at all, sharpness was not the reason: a screen that shows thirty
   // pictures a second to save its battery, or a machine that is busy elsewhere. Then the whole picture comes back for good.
   if(q.mean>q.start*.88){if(q.mean>.030&&q.mean<.037)q.beat=1/30;else q.given=true;go(0);}
   return q;
  }
  if(q.level===0)return q;
  if(q.late>RARELY){q.calm=0;return q;}
  q.calm+=dt;if(q.climbing&&q.calm>4){q.climbing=false;q.calm=0;}
  if(q.calm>=q.patience){q.climbing=true;go(q.level-1);}
  return q;
 };
 return q;
}

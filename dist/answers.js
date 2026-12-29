// Things that answer whoever walks by (D046): crabs that go home, frogs that hush, a stone that rings under the foot, a
// small lion that only moves while nobody looks. The scenery says where a thing is and what sets it off, the stage says
// sixty times a second where the walker is, and whoever paints the thing reads how far it has come.
// Nothing found here is written down, counted or listed. A turn of the head costs one product for each thing that minds it.
// No DOM, WebGL or audio.
//
// The cells are counted from `origin`, which only the first island moves.
//
// const crab=answers.answer({x,z,near:9,voice:'click'});   ... place:(t,draw)=>{ use crab.a }
// x, z    where it is (y as well, where one way passes over another)
// near    how many metres away the walker sets it off; far: how many it takes to let go again
// cells   instead of near: the cells that set it off, underfoot, as ['12,30', ...]
// wait    seconds the walker must have stood still first. Such a thing is shy: the next step sends it back
// unseen  it changes only while it is out of the walker's sight
// up,down seconds it takes to come, and to go back
// light   it only shines, moves nothing, and so answers under reduced motion too
// voice   what is heard when it is set off, and bye when it lets go: [name of a voice, note, how loud]
// tune    notes played one after another while it is on, one every `beat` seconds, again after a rest of `again` seconds
// What it hands back: a (0 at rest, 1 fully come), on, go (on, and allowed to move: never under reduced motion), since
// (seconds on or off), k and hit (which note of its tune was
// struck last, and how many seconds ago).
export const softly=a=>a<=0?0:a>=1?1:a*a*(3-2*a);
const AT_REST={near:12,far:0,wait:0,unseen:false,up:1,down:2.5,light:false,voice:null,bye:null,tune:null,beat:.3,again:0,level:.1};
export function createAnswers({cell=7.5,steps=14,origin:[ox,oz]=[0,0]}={}){
 const {hypot,abs,sin,cos,max,min,round}=Math;
 const things=[],embers=[],calls=[],own=[],trail=[],who={x:1e6,y:0,z:1e6,yaw:0,i:1e6,j:1e6,still:0,reduced:false,time:0};
 const say=(what,thing)=>{if(!what||calls.length>=24)return;const [voice,note=0,level=.1]=typeof what==='string'?[what]:what;calls.push({voice,note,level,x:thing.x,z:thing.z});};
 // Out of sight: behind the edges of the widest picture there is, with something to spare.
 const seen=(x,z,room=1)=>{const dx=x-who.x,dz=z-who.z,d=hypot(dx,dz);return d<room||(-sin(who.yaw)*dx-cos(who.yaw)*dz)>d*.62;};
 function answer(spec){
  const t={...AT_REST,...spec,a:0,on:false,go:false,since:99,k:-1,hit:99};t.far=t.far||t.near+3;if(t.cells)t.cells=new Set(t.cells);things.push(t);return t;
 }
 function turnTo(t,on){if(t.on===on)return;t.on=on;t.go=on&&!who.reduced;t.since=0;if(on){t.k=-1;t.rest=0;}say(on?t.voice:t.bye,t);}
 return {
  who,trail,embers,things,seen,answer,say:(voice,thing)=>say(voice,thing),
  // A light that comes, goes or wanders: light(time,put) calls put(x,y,z,size,[r,g,b],how bright) for every one of its points.
  ember(x,z,r,light,range=120){embers.push({x,z,r,range,light});},
  // Where something small and flying is, if it keeps out of the walker's face: a butterfly on the way flutters round the head.
  aside([x,y,z],room=1.2){
   const dx=x-who.x,dy=y-who.y,dz=z-who.z,d=hypot(dx,dy,dz),out=room*1.7;if(d>=out)return [x,y,z];
   if(d<.001)return [x,y+room,z];const k=(room+(out-room)*d/out)/d;return [who.x+dx*k,who.y+dy*k,who.z+dz*k];
  },
  // Something with rules of its own: run(dt,who) on every step of the simulation.
  each(run){own.push(run);},
  // What was called out since it was last asked, for whoever makes the sounds.
  take(){return calls.length?calls.splice(0):calls;},
  // Off the boat, or back on it: whatever was awake here lies down again.
  forget(){who.x=who.z=1e6;who.i=who.j=1e6;who.still=0;trail.length=calls.length=0;for(const t of things)Object.assign(t,{a:0,on:false,go:false,since:99,k:-1,hit:99});},
  update(dt,x,y,z,yaw){
   const moved=hypot(x-who.x,z-who.z);who.time+=dt;who.still=moved>.002?0:who.still+dt;who.x=x;who.y=y;who.z=z;who.yaw=yaw;
   const i=round((x-ox)/cell),j=round((z-oz)/cell);
   if(i!==who.i||j!==who.j){if(abs(i-who.i)+abs(j-who.j)>2)trail.length=0;who.i=i;who.j=j;trail.unshift({i,j,x:ox+i*cell,z:oz+j*cell,y,at:who.time});if(trail.length>steps)trail.pop();}
   for(const t of things){
    const d=hypot(t.x-x,t.z-z),level=t.y===undefined||abs(y-1.6-t.y)<4.5,here=level&&(t.cells?t.cells.has(i+','+j):d<(t.on?t.far:t.near));
    t.since+=dt;t.hit+=dt;if(!here&&!t.on&&t.a===0)continue;
    if(t.unseen&&seen(t.x,t.z))continue;
    turnTo(t,here&&(t.wait?t.on?who.still>0:who.still>=t.wait:true));
    const still=who.reduced&&!t.light;t.a=still?0:max(0,min(1,t.a+(t.on?dt/t.up:-dt/t.down)));
    if(t.on&&t.tune&&t.since>=(t.k+1)*t.beat+(t.rest||0)){t.k++;if(t.k>=t.tune.length){if(t.again){t.k=-1;t.rest=t.since+t.again;}else t.k=t.tune.length;}else{t.hit=0;const n=t.tune[t.k];if(n!==null)say([t.with||'bell',n,t.level],t);}}
   }
   for(const run of own)run(dt,who);
  }
 };
}

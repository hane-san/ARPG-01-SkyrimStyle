const {FEEL}=await import('./feel.js'+new URL(import.meta.url).search);
// Grid travel (the default dungeon-crawler mode): one cell per step, quarter turns.
// No DOM, WebGL or audio. The world supplies walkable(), height() and the swept move() of CollisionWorld.
// 7.5 m cells. A held walk glides through cells at a constant 18.75 m/s (Shift: about 26 m/s);
// it eases in from rest and eases out when the finger or key lets go, instead of pausing at every cell.
// How long everything takes is set in feel.js, and read there at the moment it is used (D032). The names below are the
// values as shipped, for the checks.
export const CELL=7.5,GRID_ORIGIN=Object.freeze([8,30]),STROLL_STEP_SECONDS=.52,SIDE_STEP_SECONDS=.46,EYE_SPREAD=2.6;
// However steep the ground, the eye never comes closer to it than this much under its usual height.
const EYE_DROP=.23;
export const {glide:STEP_SECONDS,quick:QUICK_STEP_SECONDS,flick:SLOW_STEP_SECONDS,rest:SLOW_REST_SECONDS,bump:BUMP_SECONDS}=FEEL.walk;
export const {quarter:TURN_SECONDS,about:TURN_AROUND_SECONDS,pause:TURN_REPEAT_PAUSE,chain:TURN_CHAIN}=FEEL.turn;
export const {height:EYE_HEIGHT,settle:EYE_SETTLE_SECONDS}=FEEL.eye;
// Headings are compass quarters: 0 north (-z), 1 east (+x), 2 south (+z), 3 west (-x).
// A grid cell keeps this much room around the body at its centre, so no step stops with your nose on a rock (D018).
export const GRID_CLEARANCE=1.2;
export const HEADINGS=Object.freeze([[0,-1],[1,0],[0,1],[-1,0]]);
export const HEADING_NAMES=Object.freeze(['北','東','南','西']);
export const headingYaw=h=>-((h%4+4)%4)*Math.PI/2;
export function nearestHeading(yaw){return ((Math.round(-yaw/(Math.PI/2))%4)+4)%4;}
// A turn moves like a head and body turning (D020, D022): it picks up speed almost at once, with no jolt (the speed
// rises continuously from zero, as t^0.8), peaks early and then slows down gently over a long second part, coming to
// rest with zero speed and zero deceleration. Speed profile t^0.8 (1-t)^2.4 over 0.7 s, integrated into a lookup table:
// half-way after about 0.23 s (as quick to answer as before), 90% at 0.43 s, then a slow, soft settle.
// The two exponents are turn.rise and turn.settle in feel.js; the table is worked out again only when they change.
let turnProfile=null,profiledFor=null;
function profile(){
 const {rise,settle}=FEEL.turn,key=rise+','+settle;if(key===profiledFor)return turnProfile;
 const n=512,out=new Float64Array(n+1),v=t=>Math.pow(t,rise)*(1-t)**settle;let sum=0;
 for(let k=1;k<=n;k++){sum+=(v((k-1)/n)+v(k/n))/2;out[k]=sum;}for(let k=0;k<=n;k++)out[k]/=sum;
 profiledFor=key;return turnProfile=out;
}
const turnEase=t=>{if(t<=0)return 0;if(t>=1)return 1;const p=profile(),f=t*(p.length-1),k=Math.floor(f);return p[k]+(p[k+1]-p[k])*(f-k);};
// Cubic Hermite from 0 to 1 with start/end slopes m0/m1 (in units of the whole move per duration).
export function hermite(w,m0,m1){const w2=w*w,w3=w2*w;return (w3-2*w2+w)*m0+(-2*w3+3*w2)+(w3-w2)*m1;}
export function hermiteSlope(w,m0,m1){return (3*w*w-4*w+1)*m0+(6*w-6*w*w)+(3*w*w-2*w)*m1;}
export const COMMANDS=Object.freeze(['forward','back','strafeLeft','strafeRight','turnLeft','turnRight','turnAround']);
export const TURN_COMMANDS=Object.freeze(new Set(['turnLeft','turnRight','turnAround']));
// Touch commands that act once per slide rather than repeating while the finger is held.
export const ONE_SHOT=Object.freeze(new Set(['back','turnLeft','turnRight','turnAround']));
// Movement direction relative to the current heading, in quarter turns.
const MOVE_OFFSET={forward:0,strafeRight:1,back:2,strafeLeft:3};

// Where the walker's head passes: the straight lines between the middles of cells that can be stepped between. Something
// drawn there that is not solid goes right through the eye (#18), so every maker of scenery asks here first.
//   on(x,z,r)    does a line pass within r of this point?
//   off(x,z,r)   the point itself, or the one beside the line at r from it, on the side where it stood
// `r` is the thing's own half width and about 0.4 m more. Good up to 3.4 m, a little less than half a cell.
export function createLanes({cell=CELL,origin=[0,0],open,step}){
 const near=(x,z,r)=>{
  const i=Math.round((x-origin[0])/cell),j=Math.round((z-origin[1])/cell),u=x-origin[0]-i*cell,v=z-origin[1]-j*cell;if(!open(i,j))return null;
  const eastWest=Math.abs(v)<r&&(Math.abs(u)<r||step(i,j,i+(u<0?-1:1),j)),northSouth=Math.abs(u)<r&&(Math.abs(v)<r||step(i,j,i,j+(v<0?-1:1)));
  return eastWest||northSouth?{i,j,u,v,eastWest,northSouth}:null;
 };
 return {
  on:(x,z,r)=>near(x,z,r)!==null,
  off(x,z,r){const n=near(x,z,r);return n?[origin[0]+n.i*cell+(n.northSouth?(n.u<0?-r:r):n.u),origin[1]+n.j*cell+(n.eastWest?(n.v<0?-r:r):n.v)]:[x,z];}
 };
}

export class GridWalker {
 constructor(world,{origin=GRID_ORIGIN,cell=CELL,i=0,j=0,heading=0,clearance=0,exempt=null,barrier=null}={}){
  this.world=world;this.clearance=clearance;this.exempt=exempt;this.barrier=barrier;this.origin=origin;this.cell=cell;this.i=i;this.j=j;this.heading=(heading%4+4)%4;
  const [x,z]=this.center(i,j);this.x=x;this.z=z;this.y=this.eyeHeight(x,z);this.yaw=headingYaw(this.heading);
  this.action=null;this.cooldown=0;this.rest=0;this.tail=null;this.steps=0;this.turns=0;this.bumps=0;this.travelled=0;this.speed=0;this.carry=null;
  this.edges=new Map();this.visited=new Set([this.key(i,j)]);
 }
 key(i,j){return i+','+j;}
 // The eye rides an averaged ground (nine samples up to 2.6 m away), so gliding over the terrain's straight triangle
 // edges never jolts the view; a short exponential settle smooths what is left. On a narrow floor built over the land the
 // gorge or the water beside it is no ground under the feet, and does not pull the eye down (D039).
 eyeHeight(x,z){
  const land=this.world.height,own=this.world.floor?.(x,z)?land(x,z):null,h=own===null?land:(a,b)=>Math.max(own,land(a,b)),r=EYE_SPREAD;let sum=h(x,z)*2,weight=2;
  for(const k of [1,.5])for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const w=k===1?.6:1;sum+=h(x+dx*r*k,z+dz*r*k)*w;weight+=w;}
  return sum/weight+FEEL.eye.height;
 }
 center(i,j){return [this.origin[0]+i*this.cell,this.origin[1]+j*this.cell];}
 cellOf(x,z){return [Math.round((x-this.origin[0])/this.cell),Math.round((z-this.origin[1])/this.cell)];}
 get busy(){return this.action!==null||this.tail!==null||this.cooldown>0||this.rest>0;}
 // A step is legal only when the swept body reaches the next centre exactly: no water, no props, no sliding, and the
// centre keeps `clearance` metres of room around the body (GRID_CLEARANCE in the game).
 canStep(i,j,ni,nj){
  // An area border or a maze hedge (D025) blocks the edge whatever the ground; it is checked outside the cache because gates
  // are planned after the ground is known.
  if(this.barrier&&this.barrier(i,j,ni,nj))return false;
  const id=i+','+j+'>'+ni+','+nj;let ok=this.edges.get(id);
  if(ok===undefined){
   const [ax,az]=this.center(i,j),[bx,bz]=this.center(ni,nj);
   // A cell whose centre would put your nose against a rock or a wall is not a place to stand (D018); roads are exempt,
   // since a road may pass deliberately through a gate.
   ok=this.world.walkable(bx,bz)&&!(this.clearance>0&&this.world.clearanceNear&&!(this.exempt&&this.exempt(ni,nj))&&this.world.clearanceNear(bx,bz,this.clearance+1)<this.clearance)&&(()=>{const r=this.world.move(ax,az,bx-ax,bz-az);return Math.hypot(r.x-bx,r.z-bz)<.01;})();
   this.edges.set(id,ok);
  }
  return ok;
 }
 // The last part of a turn only settles and the last part of a step only slows down, and both used to hold back whatever came
 // next (D042). A step may set out while the view is still settling, and a turn may begin while the feet come to rest: the
 // older movement plays on to its end as the `tail` beside the new one. Cells and headings change at once, as ever, and the
 // body never leaves the line between two cell centres. Two steps or two turns never overlap here (`chain` is for turns).
 blends(name){
  const a=this.action;if(!a||this.tail||!COMMANDS.includes(name))return false;const turning=TURN_COMMANDS.has(name);
  return a.kind==='turn'?!turning&&a.t>=a.duration*FEEL.turn.stride:a.kind==='step'&&turning&&a.m1===0&&a.t>=a.duration*FEEL.walk.swing;
 }
 // Starts a command. Returns 'step', 'turn', 'blocked', or null while a previous action is still playing.
 // hold: the input is still held, so the step leaves its cell at full speed instead of slowing to a stop.
 // slow: one eased cell (a flicked side-step or step back), with a short rest before the next one.
 // run: a held flick on a far island, once it has broken into a run (D029).
 // stroll: the held-press walk forward, gliding without stops at a gentler pace.
 // look: the current look-around offset (radians); a turn starts from where the view already is and lands on the heading.
 // side: a flicked side-step; held, it glides on sideways like the walk forward, at a calmer pace.
 // chain: a fresh turn asked for during the last part of a turn (TURN_CHAIN) carries straight on from where the view is,
 // instead of waiting for the landing and the pause (D022).
 command(name,{quick=false,hold=false,slow=false,run=false,stroll=false,side=false,look=0,chain=false}={}){
  const chaining=chain&&this.action!==null&&this.action.kind==='turn'&&TURN_COMMANDS.has(name)&&this.action.t>=this.action.duration*FEEL.turn.chain;
  // The pause after a turn only spaces out repeated turns: a step may start straight away.
  const blending=this.blends(name);
  if((this.action!==null&&!chaining&&!blending)||!COMMANDS.includes(name)||(this.cooldown>0&&TURN_COMMANDS.has(name))||(slow&&this.rest>0))return null;
  const carry=this.carry;this.carry=null;if(blending)this.tail=this.action;else if(!this.action)this.tail=null;
  if(name==='turnLeft'||name==='turnRight'||name==='turnAround'){
   const quarters=name==='turnRight'?1:name==='turnLeft'?-1:2,from=this.yaw+look,target=chaining?this.action.fromYaw+this.action.deltaYaw:this.tail?.kind==='turn'?this.tail.fromYaw+this.tail.deltaYaw:this.yaw;if(this.tail?.kind==='turn')this.tail=null;
   // An about-face always turns to the right, through a full half turn.
   // The yaw stays continuous (it may pass beyond ±2π): snapping it back to headingYaw() at the end of a turn
   // jumped a full circle, and the camera, interpolating between frames, drew one frame facing elsewhere.
   const delta=target-quarters*Math.PI/2-from,base=quarters===2?FEEL.turn.about:FEEL.turn.quarter;
   this.heading=(this.heading+quarters+4)%4;this.turns++;this.yaw=from;
   this.action={kind:'turn',t:0,duration:Math.max(.22,base*Math.abs(delta)/(Math.abs(quarters)*Math.PI/2)),fromYaw:from,deltaYaw:delta};return 'turn';
  }
  const [dx,dz]=HEADINGS[(this.heading+MOVE_OFFSET[name])%4],ni=this.i+dx,nj=this.j+dz;
  const [ax,az]=this.center(this.i,this.j),[bx,bz]=this.center(ni,nj);
  if(!this.canStep(this.i,this.j,ni,nj)){
   this.bumps++;this.action={kind:'bump',t:0,duration:FEEL.walk.bump,ax,az,dx,dz};return 'blocked';
  }
  this.i=ni;this.j=nj;this.visited.add(this.key(ni,nj));this.steps++;
  const {flick,quick:hurry,run:running,glide}=FEEL.walk,duration=slow?flick:side?SIDE_STEP_SECONDS:stroll?STROLL_STEP_SECONDS:quick?hurry:run?running:glide;
  // Arriving speed carries into a step in the same direction, so a held walk never pauses between cells.
  const m0=!slow&&carry&&carry.dx===dx&&carry.dz===dz?Math.min(1.6,carry.speed*duration/this.cell):0;
  this.action={kind:'step',t:0,duration,ax,az,bx,bz,dx,dz,s0:0,m0,m1:hold&&!slow?1:0,slow};
  // A chained step also uses the part of this frame left over after landing, so the glide never hitches.
  if(m0>0&&carry.spare>0){
   const a=this.action;a.t=Math.min(duration,carry.spare);const s=hermite(a.t/duration,m0,a.m1),px=this.x,pz=this.z;
   this.x=ax+(bx-ax)*s;this.z=az+(bz-az)*s;
   this.travelled+=Math.hypot(this.x-px,this.z-pz);this.speed=this.travelled/carry.frame;
  }
  return 'step';
 }
 // Looking around re-aims the heading without moving the view: the heading becomes the nearest quarter of where the
 // view points, and the yaw takes the same quarter so the camera (heading yaw + look) stays exactly where it was.
 reaim(quarters){
  if(this.action&&this.action.kind==='turn')return false;
  this.heading=(this.heading+quarters+4)%4;this.yaw-=quarters*Math.PI/2;this.turns++;return true;
 }
 // The held input ended or changed: finish the current step by slowing to a stop on its cell.
 easeOut(){
  const a=this.action;if(!a||a.kind!=='step'||a.m1===0)return;
  const w=a.t/a.duration,s=a.s0+(1-a.s0)*hermite(w,a.m0,a.m1),rest=a.duration-a.t;
  if(1-s<1e-4||rest<1e-4){a.m1=0;return;}
  const velocity=(1-a.s0)*hermiteSlope(w,a.m0,a.m1)/a.duration;
  Object.assign(a,{t:0,duration:rest,s0:s,m0:Math.min(3,velocity*rest/(1-s)),m1:0});
 }
 // A first-order settle toward the averaged ground, fed forward by the ground's own rate of change: a steady slope is
 // tracked without lagging below it, while the averaging removes the jolts at triangle edges. A floor keeps the eye
 // clear of crests; it is part of the target, so it is eased in rather than snapped.
 followGround(dt){
  const target=Math.max(this.eyeHeight(this.x,this.z),this.world.height(this.x,this.z)+FEEL.eye.height-EYE_DROP);
  const settle=FEEL.eye.settle,k=1-Math.exp(-dt/settle),raw=this.groundTarget===undefined?0:(target-this.groundTarget)/dt;this.groundTarget=target;
  this.groundRate=(this.groundRate||0)+(raw-(this.groundRate||0))*k;
  this.y+=(target+this.groundRate*settle-this.y)*k;
 }
 // Advances the current animation. Returns the action kind that finished during this update, if any.
 update(dt){
  this.travelled=0;this.speed=0;
  if(!(dt>0&&Number.isFinite(dt)))return null;
  if(!this.action){this.carry=this.tail=null;this.cooldown=Math.max(0,this.cooldown-dt);this.rest=Math.max(0,this.rest-dt);this.followGround(dt);return null;}
  const px=this.x,pz=this.z;
  if(this.tail&&this.play(this.tail,dt))this.tail=null;
  const a=this.action,spare=a.t+dt-a.duration,done=this.play(a,dt);
  this.followGround(dt);
  if(a.kind==='step'||this.x!==px||this.z!==pz){this.travelled=a.kind==='bump'&&!this.tail?0:Math.hypot(this.x-px,this.z-pz);this.speed=this.travelled/dt;}
  if(!done)return null;
  if(a.kind==='turn')this.cooldown=FEEL.turn.pause;else if(a.slow)this.rest=FEEL.walk.rest;
  if(a.kind==='step'&&a.m1>0)this.carry={dx:a.dx,dz:a.dz,speed:(1-a.s0)*a.m1*this.cell/a.duration,spare:Math.max(0,spare),frame:dt};
  // A step so quick that the turn before it is still settling hands the view back to it.
  this.action=this.tail;this.tail=null;return a.kind;
 }
 // Moves one movement on by dt; true when it has landed, exactly on the grid: no accumulated drift after hundreds of steps.
 play(a,dt){
  a.t=Math.min(a.duration,a.t+dt);const w=a.t/a.duration,done=a.t>=a.duration;
  if(a.kind==='turn')this.yaw=done?Math.round((a.fromYaw+a.deltaYaw)/(Math.PI/2))*(Math.PI/2):a.fromYaw+a.deltaYaw*turnEase(w);
  else if(done)[this.x,this.z]=a.kind==='step'?[a.bx,a.bz]:[a.ax,a.az];
  else if(a.kind==='step'){const s=a.s0+(1-a.s0)*hermite(w,a.m0,a.m1);this.x=a.ax+(a.bx-a.ax)*s;this.z=a.az+(a.bz-a.az)*s;}
  else{const push=Math.sin(Math.PI*w)**2*.12;this.x=a.ax+a.dx*push;this.z=a.az+a.dz*push;}
  return done;
 }
}

// Roads follow the grid: each route vertex snaps to its cell, and each leg becomes 4-connected cells. Diagonal legs are
// split into pieces of at most ROAD_RUN cells along their longer axis, each laid as one straight run and one turn, so a
// road reads as calm straight stretches rather than a zigzag, and stays within a few cells of the original line.
export const ROAD_RUN=3;
export function gridCells(points,origin=GRID_ORIGIN,cell=CELL,walkable=null){
 const toCell=([x,z])=>{
  const u=(x-origin[0])/cell,v=(z-origin[1])/cell,round=[Math.round(u),Math.round(v)];
  if(!walkable)return round;
  const options=[[Math.floor(u),Math.floor(v)],[Math.ceil(u),Math.floor(v)],[Math.floor(u),Math.ceil(v)],[Math.ceil(u),Math.ceil(v)]].sort((a,b)=>Math.hypot(a[0]-u,a[1]-v)-Math.hypot(b[0]-u,b[1]-v));
  return options.find(([i,j])=>walkable(origin[0]+i*cell,origin[1]+j*cell))||round;
 };
 const dry=([i,j])=>!walkable||walkable(origin[0]+i*cell,origin[1]+j*cell);
 const stair=(a,b)=>{const out=[],di=Math.abs(b[0]-a[0]),dj=Math.abs(b[1]-a[1]),si=Math.sign(b[0]-a[0]),sj=Math.sign(b[1]-a[1]);let i=0,j=0;while(i<di||j<dj){if(j>=dj||(i<di&&(i+.5)/di<(j+.5)/dj))i++;else j++;out.push([a[0]+si*i,a[1]+sj*j]);}return out;};
 const ell=(a,b,iFirst)=>{const out=[],si=Math.sign(b[0]-a[0]),sj=Math.sign(b[1]-a[1]);let [i,j]=a;
  const goI=()=>{while(i!==b[0]){i+=si;out.push([i,j]);}},goJ=()=>{while(j!==b[1]){j+=sj;out.push([i,j]);}};
  if(iFirst){goI();goJ();}else{goJ();goI();}return out;};
 const cells=[toCell(points[0])];
 for(let k=1;k<points.length;k++){
  const a=cells[cells.length-1],b=toCell(points[k]),di=b[0]-a[0],dj=b[1]-a[1],pieces=Math.max(1,Math.ceil(Math.max(Math.abs(di),Math.abs(dj))/ROAD_RUN));
  let from=a;
  for(let p=1;p<=pieces;p++){
   const to=p===pieces?b:[a[0]+Math.round(di*p/pieces),a[1]+Math.round(dj*p/pieces)];
   const iFirst=Math.abs(di)>=Math.abs(dj),first=ell(from,to,iFirst),second=ell(from,to,!iFirst);
   cells.push(...(first.every(dry)?first:second.every(dry)?second:stair(from,to)));
   from=to;
  }
 }
 return cells;
}
// The same staircase as a polyline through cell centres, merging straight runs.
export function gridRoute(points,origin=GRID_ORIGIN,cell=CELL,walkable=null){
 const cells=gridCells(points,origin,cell,walkable),out=[cells[0]];
 for(let k=1;k<cells.length;k++){
  const last=out[out.length-1],prev=out.length>1?out[out.length-2]:null,c=cells[k];
  if(c[0]===last[0]&&c[1]===last[1])continue;
  if(prev&&(prev[0]===last[0]&&last[0]===c[0]||prev[1]===last[1]&&last[1]===c[1]))out[out.length-1]=c;else out.push(c);
 }
 return out.map(([i,j])=>[origin[0]+i*cell,origin[1]+j*cell]);
}

// Keyboard: W/S or ↑/↓ step, A/D side-step, Q/E or ←/→ turn a quarter. The newest held key wins.
const KEY_COMMANDS={KeyX:'turnAround',KeyW:'forward',ArrowUp:'forward',KeyS:'back',ArrowDown:'back',KeyA:'strafeLeft',KeyD:'strafeRight',KeyQ:'turnLeft',ArrowLeft:'turnLeft',KeyE:'turnRight',ArrowRight:'turnRight'};
export function keyCommand(code){return KEY_COMMANDS[code]||null;}

// Touch: one finger (D016, D019, D022, D049). A flick acts at once; a press-in then slide only looks. Flicks and taps act in
// the lower half only; a press-in works anywhere on the screen.
// - A flick (a slide the finger did not rest before, quick or slow): up steps forward (held on, it walks on one eased cell
//   at a time), down steps back once, left/right turn a quarter that way as soon as the slide is seen, smoothly, one per
//   flick. Nothing waits for the finger to lift.
// - A press-in (a finger that has lain still for HOLD_SECONDS, and for a little longer while the walk is on or has only just
//   ended) zooms in on the spot under it (D021, D024). Keeping the finger down and sliding sideways then moves the eyes from
//   there (the view follows the finger, LOOK_PIXELS_PER_QUARTER per 90 degrees at first, easing into 45 degrees either way:
//   a natural glance). Lifting the finger settles the view back on the heading. Looking never turns. Then up / down steps.
// - Walking forward and then sliding plainly sideways in the same touch looks too, without the zoom: that belongs to the
//   press-in alone, so a walking thumb never sets it off.
// - Side-steps are not gestures: the page's two faint corner buttons do them.
// A flick that lands while a step is still playing is kept and acted on next. A short still tap is one step forward.
export const {swipe:SWIPE_DISTANCE,still:TAP_DISTANCE}=FEEL.touch,{hold:HOLD_SECONDS,slide:LOOK_PIXELS_PER_QUARTER,limit:LOOK_LIMIT_QUARTERS}=FEEL.look;
const FLICK={up:'forward',down:'back',left:'turnLeft',right:'turnRight'},HELD={up:'forward',down:'back',left:'look',right:'look'};
export function swipeDirection(dx,dy){
 if(Math.hypot(dx,dy)<FEEL.touch.swipe)return null;
 return Math.abs(dy)>=Math.abs(dx)?(dy<0?'up':'down'):(dx<0?'left':'right');
}
export function swipeCommand(dx,dy,held=false){const d=swipeDirection(dx,dy);return d?(held?HELD:FLICK)[d]:null;}
// A press-in also needs the finger seen at rest in this many pictures (D051). While one picture takes longer than the hold
// itself, a finger that has long moved on or lifted still looks at rest; and Chromium paints three pictures after such a hang
// before it hands over what the finger did meanwhile. From twenty-two pictures a second on, the hold alone decides.
export const REST_PICTURES=6;
export class GridGesture {
 constructor(){this.contacts=new Set();this.rest={x:0,y:0,since:0,pictures:0};this.patience=0;this.pressed=false;this.walked=false;this.grip=false;this.near=false;this.id=null;this.origin=null;this.lookOrigin=0;this.x=0;this.started=0;this.command=null;this.careful=false;this.blocked=false;this.moved=false;this.segment=null;this.armed=false;this.taken=null;this.acted=false;this.looking=false;this.aim=0;}
 get held(){return this.id!==null;}
 clearOwner(){const id=this.id;this.id=null;this.origin=null;this.command=null;this.careful=false;this.moved=false;this.segment=null;this.armed=false;this.aim=0;this.taken=null;this.acted=false;this.looking=false;this.lookOnly=false;this.pressed=false;this.walked=false;this.grip=false;this.near=false;this.patience=0;return id;}
 // The command to act on now: a one-shot (a turn, the step back) is offered once per slide. Looking is not a command.
 available(){if(this.command==='look')return null;return this.command&&!(ONE_SHOT.has(this.command)&&this.taken===this.command)?this.command:null;}
 take(command){this.acted=true;if(command==='forward')this.walked=true;if(ONE_SHOT.has(command))this.taken=command;}
 // How far the eyes have turned, in quarters (positive = right), always inside LOOK_LIMIT_QUARTERS either way.
 // A glance, not a turn (D017): it follows the finger one to one at first and then leans softly into the limit, like a
 // head turning as far as is comfortable, so it never reaches the next direction. Only a flick turns.
 get look(){if(!this.glancing)return 0;const q=this.aim+(this.command==='look'?(this.x-this.lookOrigin)/FEEL.look.slide:0),limit=FEEL.look.limit;return limit*Math.tanh(q/limit);}
 // A glance is under way from the press-in click (still, or sliding sideways) until the finger lifts or starts to walk.
 get glancing(){return this.held&&(this.command==='look'||(this.armed&&this.command===null));}
 // Only a press-in magnifies (D049). A walking finger that slides aside looks round, and the picture keeps its size.
 get zooming(){return this.armed&&this.glancing;}
 // Has the finger lain still long enough by now? What counts is how long it has rested, not how long it has touched: a slow
 // flick is still a flick. Fingers that wrap round the phone's edge never press in.
 restedAt(now){return !this.grip&&now-this.rest.since>=FEEL.look.hold+this.patience;}
 reset(){const id=this.clearOwner();this.contacts.clear();this.blocked=false;return id;}
 // patience: how much longer than usual a press-in takes just now, because the walk is still on or has only just ended.
 // near: the finger has just missed a button. A flick from there is a flick, but a tap was meant for the button.
 begin(e,bounds,now,patience=0,near=false){
  if(e.button>0)return false;
  if(e.pointerType==='touch'){
   this.contacts.add(e.pointerId);
   if(this.contacts.size>1||e.isPrimary===false){this.blocked=true;this.clearOwner();return false;}
   if(this.blocked)return false;
  }
  if(this.held)return false;
  // The upper half only glances (D022): a press-in there zooms toward the spot and a held slide looks, but nothing walks or
  // turns from there, so a touch near the map or the travel book never moves you.
  const upper=e.clientY-bounds.top<bounds.height*.5;
  this.clearOwner();this.id=e.pointerId;this.origin={x:e.clientX,y:e.clientY};this.x=e.clientX;this.lookOrigin=e.clientX;this.started=now;this.lookOnly=upper;this.patience=patience;
  this.rest={x:e.clientX,y:e.clientY,since:now,pictures:0};this.near=near;const {edge}=FEEL.touch;
  this.grip=near||e.pointerType==='touch'&&(e.clientX-bounds.left<edge||bounds.right-e.clientX<edge||bounds.top+bounds.height-e.clientY<edge);return true;
 }
 // The page says so once for every picture it paints.
 painted(){this.rest.pictures++;}
 // A finger that has rested for HOLD_SECONDS arms the held mode. Returns true once, when it arms (time to click).
 // aim: where the finger rests, as a look in quarters (the page measures it), so the glance leans toward that spot.
 // pictures: in how many pictures the finger has been seen at rest.
 arm(now,aim=0,pictures=Infinity){
  if(!this.held||this.armed||pictures<REST_PICTURES||!(this.pressed?this.command===null||this.command==='look':!this.moved&&!this.command&&this.restedAt(now)))return false;
  this.armed=true;this.aim=aim;this.lookOrigin=this.x;return true;
 }
 move(e,now){
  if(e.pointerId!==this.id)return false;
  if(e.pointerType==='mouse'&&(e.buttons&1)===0){this.end(e,now);return false;}
  // Judged on the events' own times, before this movement counts: a press-in is what came before the slide.
  if(!this.pressed&&!this.moved&&!this.command&&this.restedAt(now))this.pressed=true;
  if(Math.hypot(e.clientX-this.rest.x,e.clientY-this.rest.y)>FEEL.touch.calm)this.rest={x:e.clientX,y:e.clientY,since:now,pictures:0};
  const dx=e.clientX-this.origin.x,dy=e.clientY-this.origin.y;
  if(Math.hypot(dx,dy)>FEEL.touch.still)this.moved=true;
  let direction=swipeDirection(dx,dy);const across=()=>direction==='left'||direction==='right';
  // A thumb that walks wanders to the side: only a slide that is plainly sideways ends the walk (D049).
  if(this.walked&&!this.looking&&across()&&Math.abs(dx)<FEEL.touch.stray*Math.max(Math.abs(dy),FEEL.touch.swipe))direction=dy<=-FEEL.touch.swipe?'up':null;
  // Each new slide direction decides once: after a press-in it is held, or else it is a flick, however slow.
  if(direction!==this.segment){this.segment=direction;this.careful=!!direction&&(this.pressed||this.walked);}
  const sideways=across();
  // A sideways slide after a press-in looks (a quick one turns, below). From a still start the look is measured from the
  // touch origin, after a walk from where the finger is then, so the view never jumps.
  // Once looking, the look goes on (even back through the origin) until the finger lifts.
  if(!this.looking&&this.careful&&sideways){this.looking=true;this.lookOrigin=this.command?e.clientX:this.origin.x;}
  this.x=e.clientX;
  let command=this.looking?'look':direction?(this.careful?HELD:FLICK)[direction]:null;
  if(this.lookOnly&&command!=='look')command=null;
  if(command!==this.command){this.command=command;this.acted=false;}
  if(this.command!==this.taken)this.taken=null;
  return true;
 }
 // Returns 'tap' when the release was a short, still press ('near' when it only just missed a button); a command when a
 // flick ended before it could act (the page queues it, so quick flicks are never lost); otherwise true/false for ownership.
 // Judged on the events' own times: a busy frame that delays the release never turns a quick tap into a press.
 end(e,now){
  this.contacts.delete(e.pointerId);if(!this.contacts.size)this.blocked=false;
  if(e.pointerId!==this.id)return false;
  // A quick sideways flick turns, decided only now that the finger has lifted.
  const {near}=this,tap=!this.lookOnly&&(near||!this.grip)&&!this.moved&&!this.command&&now-this.started<FEEL.look.hold+this.patience,unacted=this.command&&this.command!=='look'&&!this.acted?this.command:null;
  this.clearOwner();return tap?near?'near':'tap':unacted||true;
 }
 // The system took the touch away (a swipe from the edge, a call coming in): nothing was meant by it.
 cancel(e){this.contacts.delete(e.pointerId);if(!this.contacts.size)this.blocked=false;if(e.pointerId!==this.id)return false;this.clearOwner();return true;}
}

// Areas (D025): the world is laid out in districts of AREA_SIZE x AREA_SIZE cells, as a dungeon is laid out in floors.
// Area (0,0) is the first island: cells i -10..9, j -19..0 (the landing (0,0) sits in its southern row).
export const AREA_SIZE=20,AREA_ORIGIN=Object.freeze([-10,-19]);
export const areaOf=(i,j)=>[Math.floor((i-AREA_ORIGIN[0])/AREA_SIZE),Math.floor((j-AREA_ORIGIN[1])/AREA_SIZE)];
export const areaKey=(i,j)=>{const [a,b]=areaOf(i,j);return a+','+b;};
export const areaStart=(ai,aj)=>[AREA_ORIGIN[0]+ai*AREA_SIZE,AREA_ORIGIN[1]+aj*AREA_SIZE];
export const edgeKey=(i,j,ni,nj)=>i+','+j+'>'+ni+','+nj;
// Gates through area borders. Borders are closed except at gates; the planner opens as few as keep everything reachable:
// starting from `start`, it walks every open edge (canStep), and whenever the reachable ground can grow only across a border
// (crosses), it opens the best such edge (lowest score) and carries on. Every cell reachable without borders stays
// reachable; `initial` gates (where roads cross) are open from the start.
export function planGates(start,canStep,crosses,score,initial=[]){
 const gates=new Set(),open=(i,j,ni,nj)=>{gates.add(edgeKey(i,j,ni,nj));gates.add(edgeKey(ni,nj,i,j));};
 for(const e of initial)open(...e);
 const seen=new Set([start.join(',')]),queue=[start],candidates=[];
 const visit=()=>{while(queue.length){const [i,j]=queue.pop();for(const [dx,dz] of HEADINGS){const ni=i+dx,nj=j+dz,k=ni+','+nj;if(seen.has(k)||!canStep(i,j,ni,nj))continue;if(crosses(i,j,ni,nj)&&!gates.has(edgeKey(i,j,ni,nj))){candidates.push([i,j,ni,nj]);continue;}seen.add(k);queue.push([ni,nj]);}}};
 visit();
 for(;;){
  let best=null,low=Infinity;
  for(const c of candidates){if(seen.has(c[2]+','+c[3]))continue;const v=score(...c);if(v<low){low=v;best=c;}}
  if(!best)break;
  open(...best);seen.add(best[2]+','+best[3]);queue.push([best[2],best[3]]);visit();
 }
 return {gates,seen};
}
// A perfect maze (one path between any two cells) over a w x h block, carved by a seeded depth-first walk. Returns the
// set of internal walls as edge keys between block cells, given the block's first cell (i0,j0).
export function carveMaze(i0,j0,w,h,seed=1){
 let s=seed>>>0||1;const rnd=n=>{s=(1664525*s+1013904223)>>>0;return s%n;};
 const walls=new Set(),seen=new Set(['0,0']),stack=[[0,0]];
 for(let a=0;a<w;a++)for(let b=0;b<h;b++){if(a+1<w){walls.add(edgeKey(i0+a,j0+b,i0+a+1,j0+b));walls.add(edgeKey(i0+a+1,j0+b,i0+a,j0+b));}if(b+1<h){walls.add(edgeKey(i0+a,j0+b,i0+a,j0+b+1));walls.add(edgeKey(i0+a,j0+b+1,i0+a,j0+b));}}
 while(stack.length){
  const [a,b]=stack[stack.length-1],next=HEADINGS.map(([dx,dz])=>[a+dx,b+dz]).filter(([x,y])=>x>=0&&y>=0&&x<w&&y<h&&!seen.has(x+','+y));
  if(!next.length){stack.pop();continue;}
  const [x,y]=next[rnd(next.length)];walls.delete(edgeKey(i0+a,j0+b,i0+x,j0+y));walls.delete(edgeKey(i0+x,j0+y,i0+a,j0+b));seen.add(x+','+y);stack.push([x,y]);
 }
 return walls;
}

// Automap: visited cells around the walker, drawn by the page. Pure data for testing.
export function automapCells(walker,radius){
 const cells=[];
 for(const k of walker.visited){const [i,j]=k.split(',').map(Number);if(Math.abs(i-walker.i)<=radius&&Math.abs(j-walker.j)<=radius)cells.push([i-walker.i,j-walker.j]);}
 return cells;
}

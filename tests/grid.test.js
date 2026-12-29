import test from 'node:test';
import assert from 'node:assert/strict';
import {height,walkable,landmarks} from '../dist/terrain.js';
import {CollisionWorld,circleCollider} from '../dist/movement.js';
import {routes} from '../dist/terrain.js';
import {FEEL} from '../dist/feel.js';
import {GRID_CLEARANCE,EYE_HEIGHT,LOOK_LIMIT_QUARTERS,LOOK_PIXELS_PER_QUARTER,SIDE_STEP_SECONDS,STROLL_STEP_SECONDS,ONE_SHOT,TURN_AROUND_SECONDS,CELL,GRID_ORIGIN,STEP_SECONDS,TURN_SECONDS,HOLD_SECONDS,HEADINGS,headingYaw,nearestHeading,hermite,GridWalker,GridGesture,keyCommand,swipeCommand,automapCells,gridCells,gridRoute,createLanes} from '../dist/grid.js';

const flat=(obstacles=[],dry=()=>true)=>new CollisionWorld(obstacles,{height:()=>1,walkable:dry});
const run=(w,seconds)=>{for(let t=0;t<seconds;t+=1/60)w.update(1/60);};

test('headings and yaw agree with the free-walk forward vector',()=>{
 for(let h=0;h<4;h++){const yaw=headingYaw(h),[dx,dz]=HEADINGS[h];assert.ok(Math.abs(-Math.sin(yaw)-dx)<1e-9&&Math.abs(-Math.cos(yaw)-dz)<1e-9);assert.equal(nearestHeading(yaw),h);}
});

test('one command moves exactly one cell and lands on the grid without drift',()=>{
 const w=new GridWalker(flat());
 for(let n=0;n<200;n++){assert.equal(w.command('forward'),'step');run(w,STEP_SECONDS+.05);}
 assert.deepEqual(GRID_ORIGIN,[8,30]);assert.equal(w.j,-200);assert.equal(w.x,8);assert.equal(w.z,30-200*CELL);assert.equal(w.steps,200);
});

test('a command is refused while an action plays, then accepted',()=>{
 const w=new GridWalker(flat(),{origin:[0,0]});
 assert.equal(w.command('forward'),'step');assert.equal(w.command('forward'),null);
 run(w,STEP_SECONDS/2);assert.ok(w.z<0&&w.z>-CELL);
 run(w,STEP_SECONDS);assert.equal(w.busy,false);assert.equal(w.command('back'),'step');
});

test('quarter turns rotate in place and side-steps follow the heading',()=>{
 const w=new GridWalker(flat(),{origin:[0,0]});
 assert.equal(w.command('turnRight'),'turn');run(w,TURN_SECONDS+.35);
 assert.equal(w.heading,1);assert.equal(w.x,0);assert.equal(w.z,0);assert.ok(Math.abs(w.yaw-headingYaw(1))<1e-12);
 w.command('forward');run(w,STEP_SECONDS+.05);assert.deepEqual([w.i,w.j],[1,0]);
 w.command('strafeRight');run(w,STEP_SECONDS+.05);assert.deepEqual([w.i,w.j],[1,1]);
 w.command('strafeLeft');run(w,STEP_SECONDS+.05);w.command('back');run(w,STEP_SECONDS+.05);assert.deepEqual([w.i,w.j],[0,0]);
 for(let n=0;n<3;n++){w.command('turnLeft');run(w,TURN_SECONDS+.35);}assert.equal(w.heading,2);
});

test('water and props block a step; a blocked step bumps back without travelling',()=>{
 const sea=new GridWalker(flat([],(x,z)=>z>-2),{origin:[0,0]});
 assert.equal(sea.command('forward'),'blocked');let travelled=0;
 for(let t=0;t<.3;t+=1/60){sea.update(1/60);travelled+=sea.travelled;}
 assert.equal(travelled,0);assert.deepEqual([sea.i,sea.j,sea.x,sea.z],[0,0,0,0]);assert.equal(sea.bumps,1);assert.equal(sea.steps,0);
 // A post between two centres blocks the edge; a sliding contact never counts as arriving.
 const post=new GridWalker(flat([circleCollider(.3,-CELL/2,.2)]),{origin:[0,0]});
 assert.equal(post.command('forward'),'blocked');
 const clear=new GridWalker(flat([circleCollider(CELL/2,-CELL/2,.2)]),{origin:[0,0]});
 assert.equal(clear.command('forward'),'step');
});

test('every landmark on the real island is reachable on the 3 m grid from the landing',()=>{
 const world=new CollisionWorld([],{height,walkable}),w=new GridWalker(world);
 const seen=new Set(['0,0']),queue=[[0,0]];
 while(queue.length){const [i,j]=queue.pop();for(const [dx,dz] of HEADINGS){const k=(i+dx)+','+(j+dz);if(!seen.has(k)&&w.canStep(i,j,i+dx,j+dz)){seen.add(k);queue.push([i+dx,j+dz]);}}}
 const cells=[...seen].map(k=>k.split(',').map(Number));
 for(const [name,,x,z,r] of landmarks)assert.ok(cells.some(([i,j])=>Math.hypot(8+i*CELL-x,30+j*CELL-z)<r),name);
 assert.ok(cells.every(([i,j])=>walkable(8+i*CELL,30+j*CELL)));
});

test('keys and slides map to the same six commands',()=>{
 assert.equal(keyCommand('KeyW'),'forward');assert.equal(keyCommand('ArrowDown'),'back');assert.equal(keyCommand('KeyA'),'strafeLeft');
 assert.equal(keyCommand('KeyE'),'turnRight');assert.equal(keyCommand('ArrowLeft'),'turnLeft');assert.equal(keyCommand('ShiftLeft'),null);
 assert.equal(swipeCommand(0,-10),null);assert.equal(swipeCommand(4,-40),'forward');assert.equal(swipeCommand(-3,40),'back');assert.equal(swipeCommand(-3,40,true),'back');assert.equal(swipeCommand(-40,10,true),'look');assert.equal(swipeCommand(4,-40,true),'forward');
 // D019: a quick sideways flick turns at once; after a press-in, sideways only looks. Side-steps are the corner buttons.
 assert.equal(swipeCommand(-40,10),'turnLeft');assert.equal(swipeCommand(40,-10),'turnRight');assert.equal(swipeCommand(40,-10,true),'look');
});

test('gesture: moves in the lower half, glances anywhere; tap is one step, multitouch and release clear input',()=>{
 const g=new GridGesture(),b={top:0,height:800},touch=(id,x,y,extra={})=>({pointerId:id,pointerType:'touch',clientX:x,clientY:y,button:0,buttons:1,isPrimary:true,...extra});
 // D022: the upper half only glances. A flick or a tap there does nothing; a press-in there glances and zooms.
 assert.equal(g.begin(touch(1,100,200),b,0),true);g.move(touch(1,100,140),.05);assert.equal(g.command,null);assert.equal(g.available(),null);assert.equal(g.end(touch(1,100,140),.1),true);
 g.begin(touch(11,100,200),b,0);g.move(touch(11,160,200),.05);assert.equal(g.available(),null);assert.equal(g.end(touch(11,160,200),.1),true);
 g.begin(touch(12,100,200),b,0);assert.equal(g.end(touch(12,100,200),.05),true,'no tap step from the upper half');
 g.begin(touch(13,100,200),b,0);assert.equal(g.arm(HOLD_SECONDS+.01,.1),true);assert.equal(g.glancing,true);assert.ok(g.look>0);
 g.move(touch(13,160,202),HOLD_SECONDS+.1);assert.equal(g.command,'look');g.move(touch(13,160,140),HOLD_SECONDS+.2);assert.equal(g.available(),null);assert.equal(g.end(touch(13,160,140),1),true);
 assert.equal(g.begin(touch(2,100,600),b,0),true);assert.equal(g.end(touch(2,101,601),.1),'tap');
 assert.equal(g.begin(touch(3,100,600),b,0),true);g.move(touch(3,100,560),.05);assert.equal(g.command,'forward');
 g.move(touch(3,160,565),.1);assert.equal(g.command,'turnRight');
 // A flick that ends before it could act is handed back, so the page queues it rather than losing it.
 assert.equal(g.end(touch(3,140,560),1),'turnRight');assert.equal(g.held,false);assert.equal(g.command,null);
 // A flick up that ends before it could act is handed back too, rather than lost.
 g.begin(touch(33,100,600),b,0);g.move(touch(33,100,540),.05);assert.equal(g.end(touch(33,100,540),.1),'forward');
 g.begin(touch(31,100,600),b,0);g.move(touch(31,100,540),.05);g.take('forward');assert.equal(g.end(touch(31,100,540),.3),true);
 assert.equal(g.begin(touch(4,100,600),b,0),true);g.move(touch(4,100,550),.05);
 assert.equal(g.begin(touch(5,200,600,{isPrimary:false}),b,0),false);assert.equal(g.held,false);assert.equal(g.command,null);
 g.end(touch(4,100,550),.1);g.end(touch(5,200,600),.1);assert.equal(g.begin(touch(6,100,600),b,0),true);
 // A long, still press is not a tap.
 assert.equal(g.end(touch(6,100,600),2),true);
});

test('automap lists only visited cells around the walker',()=>{
 const w=new GridWalker(flat(),{origin:[0,0]});
 for(let n=0;n<4;n++){w.command('forward');run(w,STEP_SECONDS+.05);}
 assert.equal(w.visited.size,5);
 assert.deepEqual(automapCells(w,2).sort((a,b)=>a[1]-b[1]),[[0,0],[0,1],[0,2]]);
});

test('a held walk glides between cells at constant speed and eases out on release',()=>{
 assert.equal(hermite(0,0,1),0);assert.equal(hermite(1,0,1),1);assert.ok(Math.abs(hermite(.5,1,1)-.5)<1e-12);
 const w=new GridWalker(flat(),{origin:[0,0]}),dt=1/240,speeds=[];
 assert.equal(w.command('forward',{hold:true}),'step');
 // Chain held steps the way the page does: the next command starts in the same update that lands.
 for(let tick=0;w.steps<4||w.action;tick++){
  w.update(dt);if(!w.action&&w.steps<4)w.command('forward',{hold:true});
  if(w.steps>=2&&w.steps<4)speeds.push(w.speed);
 }
 assert.equal(w.j,-4);
 const cruise=CELL/STEP_SECONDS;
 for(const v of speeds.slice(2,-2))assert.ok(Math.abs(v-cruise)<cruise*.02,v);
 // Release halfway through a held step: it still lands exactly on the next cell, slowing to rest without overshoot.
 const r=new GridWalker(flat(),{origin:[0,0]});r.command('forward',{hold:true});
 for(let t=0;t<STEP_SECONDS*.5;t+=dt)r.update(dt);
 r.easeOut();let last=r.z,back=false;
 while(r.action){r.update(dt);if(r.z>last+1e-9)back=true;if(r.z<-CELL-1e-9)back=true;last=r.z;}
 assert.equal(back,false);assert.equal(r.z,-CELL);
});

test('a sideways flick turns at once, once; a press-in then sideways slide only glances, easing into 45 degrees',()=>{
 const g=new GridGesture(),b={top:0,height:800},touch=(id,x,y)=>({pointerId:id,pointerType:'touch',clientX:x,clientY:y,button:0,buttons:1,isPrimary:true});
 assert.ok(ONE_SHOT.has('turnLeft')&&ONE_SHOT.has('turnRight')&&ONE_SHOT.has('back')&&!ONE_SHOT.has('forward'));
 // A sideways flick turns as soon as the slide is seen, with no wait for the finger to lift, and only once however long
 // it stays down. It never glances.
 g.begin(touch(1,200,600),b,0);g.move(touch(1,250,600),.08);assert.equal(g.available(),'turnRight');assert.equal(g.careful,false);assert.equal(g.look,0);
 g.take('turnRight');assert.equal(g.available(),null);g.move(touch(1,300,600),.5);assert.equal(g.available(),null);assert.equal(g.end(touch(1,300,600),.6),true);
 g.begin(touch(11,200,600),b,0);g.move(touch(11,150,600),.08);assert.equal(g.available(),'turnLeft');g.end(touch(11,150,600),.1);
 // After the press-in, even a quick slide only glances: lifting the finger never turns.
 g.begin(touch(13,200,600),b,0);assert.equal(g.arm(HOLD_SECONDS+.01),true);g.move(touch(13,260,600),HOLD_SECONDS+.02);assert.equal(g.command,'look');assert.equal(g.end(touch(13,270,600),.25),true);
 // The click is a cue only, judged like a tap on the events' own times: a quick flick still turns even if a slow frame
 // clicked before the slide arrived.
 g.begin(touch(14,200,600),b,0);g.arm(1);g.move(touch(14,260,600),.05);assert.equal(g.available(),'turnRight');g.end(touch(14,270,600),.12);
 // Down steps back once per slide; up walks forward and keeps offering a step while held (one eased cell at a time).
 g.begin(touch(2,200,600),b,0);g.move(touch(2,200,660),.08);assert.equal(g.available(),'back');g.take('back');assert.equal(g.available(),null);g.end(touch(2,200,690),1.1);
 g.begin(touch(21,200,600),b,0);g.move(touch(21,200,540),.06);assert.equal(g.available(),'forward');g.take('forward');assert.equal(g.available(),'forward');g.end(touch(21,200,540),1);
 // Held then down is a step back too: nothing spins you round by accident.
 g.begin(touch(3,200,600),b,0);g.move(touch(3,200,660),.5);assert.equal(g.available(),'back');g.end(touch(3,200,660),.6);
 // Held press arms once; a sideways slide then only looks, from where the look began: one to one at first, then easing
 // softly into 45 degrees either way (a natural glance), never reaching the next direction.
 assert.equal(LOOK_LIMIT_QUARTERS,.5);
 g.begin(touch(4,200,600),b,0);assert.equal(g.arm(HOLD_SECONDS-.01),false);assert.equal(g.arm(HOLD_SECONDS+.01),true);
 g.move(touch(4,230,602),HOLD_SECONDS+.1);assert.equal(g.command,'look');assert.equal(g.available(),null);
 // From a still start the glance is measured from where the finger first touched.
 g.move(touch(4,200+LOOK_PIXELS_PER_QUARTER/10,602),.35);assert.ok(Math.abs(g.look-.1)<.002,g.look);
 g.move(touch(4,200+LOOK_PIXELS_PER_QUARTER/2,602),.4);assert.ok(g.look>.35&&g.look<.4,g.look);
 let previous=0;for(let px=0;px<=2000;px+=25){g.move(touch(4,200+px,602),.45);assert.ok(g.look>=previous&&g.look<=LOOK_LIMIT_QUARTERS);previous=g.look;}
 assert.ok(previous>LOOK_LIMIT_QUARTERS*.99);assert.equal(g.available(),null,'looking never turns');
 // Swinging back through the origin keeps looking (now to the left); sliding up while looking does not walk.
 g.move(touch(4,150,602),.6);assert.equal(g.command,'look');assert.ok(g.look<0);
 g.move(touch(4,150,540),.7);assert.equal(g.command,'look');assert.equal(g.available(),null);
 g.move(touch(4,-900,540),.75);assert.ok(g.look>-LOOK_LIMIT_QUARTERS&&g.look<-LOOK_LIMIT_QUARTERS*.99);
 // A look is not a lost command on release.
 assert.equal(g.end(touch(4,-900,540),.8),true);assert.equal(g.look,0);
 // Walking forward and then sliding plainly sideways looks: a glance aside while walking on, and the picture keeps its size (D049).
 g.begin(touch(5,200,600),b,0);g.move(touch(5,200,540),.05);assert.equal(g.available(),'forward');assert.equal(g.careful,false);g.take('forward');
 g.move(touch(5,290,560),.8);assert.equal(g.command,'look');assert.equal(g.glancing,true);assert.equal(g.zooming,false);g.end(touch(5,290,560),.9);
 // A tap is a quick still press; a press that moves first never clicks.
 g.begin(touch(6,200,600),b,0);assert.equal(g.end(touch(6,200,600),.08),'tap');
 g.begin(touch(7,200,600),b,0);g.move(touch(7,200,560),.05);assert.equal(g.arm(1),false);g.end(touch(7,200,560),1.1);
});

test('re-aiming the heading by looking keeps the camera exactly where it was',()=>{
 const w=new GridWalker(flat(),{origin:[0,0]}),look=-Math.PI/4-.05,view=w.yaw+look;
 assert.equal(w.reaim(1),true);assert.equal(w.heading,1);assert.ok(Math.abs((w.yaw+look+Math.PI/2)-view)<1e-12);
 assert.equal(w.command('forward'),'step');run(w,STEP_SECONDS+.05);assert.deepEqual([w.i,w.j],[1,0],'walks the new heading');
 w.command('turnLeft');w.update(1/60);assert.equal(w.reaim(1),false,'no re-aim during a keyboard turn');
});

test('a held side-step glides on at a calm, steady pace',()=>{
 const w=new GridWalker(flat(),{origin:[0,0]}),speeds=[];
 for(let tick=0;w.steps<4||w.action;tick++){w.update(1/240);if(!w.action&&w.steps<4)w.command('strafeRight',{side:true,hold:true});if(w.steps>=2&&w.steps<4)speeds.push(w.speed);}
 assert.equal(w.i,4);const cruise=CELL/SIDE_STEP_SECONDS;for(const v of speeds.slice(2,-2))assert.ok(Math.abs(v-cruise)<cruise*.02,v);
});

test('a turn from a look starts where the view is and lands exactly on the heading, in proportion of the time',()=>{
 const w=new GridWalker(flat(),{origin:[0,0]}),look=-Math.PI/4;
 assert.equal(w.command('turnRight',{look}),'turn');
 // The yaw takes the glance at once, so the camera (yaw, with the glance handed over) never snaps back for a frame.
 assert.ok(Math.abs(w.yaw-look)<1e-12);
 // It continues from the looked-at direction and is already moving in its first frame (no wind-up), without a jump.
 w.update(1/240);const first=look-w.yaw;assert.ok(first>0&&first<.03,first);
 let t=1/240;while(w.action){w.update(1/240);t+=1/240;}
 assert.ok(Math.abs(w.yaw+Math.PI/2)<1e-12);assert.equal(w.heading,1);assert.ok(t<TURN_SECONDS*.7,t);
});

test('the held walk forward strolls without stopping, more gently than the flicked walk',()=>{
 assert.ok(STROLL_STEP_SECONDS>STEP_SECONDS);
 const w=new GridWalker(flat(),{origin:[0,0]}),speeds=[];
 for(let tick=0;w.steps<4||w.action;tick++){w.update(1/240);if(!w.action&&w.steps<4)w.command('forward',{stroll:true,hold:true});if(w.steps>=2&&w.steps<4)speeds.push(w.speed);}
 const cruise=CELL/STROLL_STEP_SECONDS;for(const v of speeds.slice(2,-2))assert.ok(Math.abs(v-cruise)<cruise*.02,v);
});

test('a careful step eases in and out over a longer time and rests before the next one',()=>{
 const w=new GridWalker(flat(),{origin:[0,0]});assert.equal(w.command('forward',{slow:true,hold:true}),'step');
 run(w,STEP_SECONDS+.02);assert.ok(w.action,'a careful step takes longer than a glide step');
 while(w.action)w.update(1/120);assert.equal(w.z,-CELL);
 assert.equal(w.command('forward',{slow:true}),null,'a short rest between careful steps');
 assert.equal(w.command('turnRight'),'turn','turning is not held up by the rest');
});

test('roads lie on the grid as 4-connected cells and stay walkable from end to end',()=>{
 const world=new CollisionWorld([],{height,walkable}),w=new GridWalker(world);
 // A diagonal leg is laid as a straight run and one turn, not a zigzag.
 assert.deepEqual(gridCells([[8,30],[8+CELL*3,30-CELL*2]]),[[0,0],[1,0],[2,0],[3,0],[3,-1],[3,-2]]);
 for(const points of routes){
  const cells=gridCells(points,GRID_ORIGIN,CELL,walkable);
  for(let k=1;k<cells.length;k++){
   const [a,b]=[cells[k-1],cells[k]];assert.equal(Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]),1);
   assert.ok(w.canStep(a[0],a[1],b[0],b[1]),'road step '+a+' -> '+b);
  }
  // Straight runs merge; every corner is a right angle.
  const line=gridRoute(points,GRID_ORIGIN,CELL,walkable);for(let k=1;k<line.length;k++)assert.ok(line[k][0]===line[k-1][0]||line[k][1]===line[k-1][1]);
 }
});

test('a quarter turn is unhurried and a held turn pauses between quarters; a short hold is enough to look around',()=>{
 const w=new GridWalker(flat(),{origin:[0,0]});
 assert.ok(TURN_SECONDS>=.5);w.command('turnRight');run(w,.2);assert.ok(w.busy&&w.yaw>-Math.PI/2+.05,'still turning after 0.2 s');
 run(w,TURN_SECONDS-.2+.01);assert.equal(w.command('turnRight'),null,'a held turn waits before the next quarter');
 // Long enough that no tap and no slow flick is taken for a press-in, short enough not to be waited for (D049).
 assert.ok(HOLD_SECONDS>=.24&&HOLD_SECONDS<=.32,HOLD_SECONDS);
 const g=new GridGesture(),b={top:0,height:800},touch=(x,y)=>({pointerId:9,pointerType:'touch',clientX:x,clientY:y,button:0,buttons:1,isPrimary:true});
 g.begin(touch(200,600),b,0);g.move(touch(260,600),HOLD_SECONDS+.01);assert.equal(g.command,'look');
});

test('gliding over real hills, the eye stays smooth and clear of the ground',()=>{
 const world=new CollisionWorld([],{height,walkable}),cells=gridCells(routes[2],GRID_ORIGIN,CELL,walkable),w=new GridWalker(world,{i:cells[0][0],j:cells[0][1]});
 const raw=[],eye=[];let k=1;
 for(let f=0;f<6000&&k<cells.length;f++){
  w.update(1/60);
  if(!w.action){const [di,dj]=[cells[k][0]-w.i,cells[k][1]-w.j];w.heading=HEADINGS.findIndex(([a,b])=>a===di&&b===dj);w.yaw=headingYaw(w.heading);w.command('forward',{hold:true});k++;}
  raw.push(height(w.x,w.z)+EYE_HEIGHT);eye.push(w.y);
 }
 const jolt=a=>{let m=0;for(let i=2;i<a.length;i++)m=Math.max(m,Math.abs(a[i]-2*a[i-1]+a[i-2]));return m;};
 // The bare triangle surface jolts the view at its edges; the eye's path is several times smoother.
 assert.ok(jolt(eye)<jolt(raw)/3,[jolt(eye),jolt(raw)]);
 assert.ok(Math.min(...eye.map((y,i)=>y-(raw[i]-EYE_HEIGHT)))>1.15);
 assert.ok(Math.max(...eye.map((y,i)=>Math.abs(y-raw[i])))<.6);
});

test('an about-face turns right round, slower than a quarter turn, and lands exactly',()=>{
 const w=new GridWalker(flat(),{origin:[0,0]});assert.equal(w.command('turnAround'),'turn');
 run(w,TURN_SECONDS);assert.ok(w.busy);run(w,TURN_AROUND_SECONDS);assert.equal(w.heading,2);assert.ok(Math.abs(w.yaw-headingYaw(2))<1e-12);
 assert.equal(keyCommand('KeyX'),'turnAround');assert.ok(ONE_SHOT.has('turnAround')&&ONE_SHOT.has('back'));
});

test('a bump is a small, soft nudge that returns exactly to the cell',()=>{
 const w=new GridWalker(flat([],(x,z)=>z>-2),{origin:[0,0]});w.command('forward');let far=0;
 while(w.action){w.update(1/120);far=Math.max(far,-w.z);}
 assert.ok(far>.05&&far<=.13,far);assert.equal(w.z,0);
});

test('turning never jumps the view: the yaw moves smoothly through every quarter, north included',()=>{
 const w=new GridWalker(flat(),{origin:[0,0]});let prev=w.yaw,jump=0;
 for(const c of ['turnRight','turnRight','turnRight','turnRight','turnRight','turnLeft','turnLeft','turnLeft','turnLeft','turnLeft','turnLeft','turnAround','turnAround','turnAround']){
  assert.equal(w.command(c),'turn');while(w.busy){w.update(1/60);jump=Math.max(jump,Math.abs(w.yaw-prev));prev=w.yaw;}
  assert.equal(nearestHeading(w.yaw),w.heading);
 }
 // The fastest a smootherstep quarter can move in one 60 Hz frame is about 0.09 rad; a full-circle snap was 6.28.
 assert.ok(jump<.12,jump);
});

test('a step can start right after a turn; only a repeated turn waits',()=>{
 const w=new GridWalker(flat(),{origin:[0,0]});
 w.command('turnRight');while(w.action)w.update(1/60);
 assert.ok(w.cooldown>0);assert.equal(w.command('turnRight'),null);assert.equal(w.command('forward'),'step');
});

test('a cell that would put your nose against a rock is not a place to stand; open cells beside it still are',()=>{
 assert.ok(GRID_CLEARANCE>=1);
 // A big rock whose surface comes within 0.6 m of the next cell centre blocks that cell, but only with clearance on.
 const rock=[circleCollider(0,-CELL-2.2,1.6)],loose=new GridWalker(flat(rock),{origin:[0,0]}),careful=new GridWalker(flat(rock),{origin:[0,0],clearance:GRID_CLEARANCE});
 assert.equal(loose.canStep(0,0,0,-1),true);assert.equal(careful.canStep(0,0,0,-1),false);
 assert.equal(careful.canStep(0,0,1,0),true);assert.equal(careful.command('forward'),'blocked');
 // An exempt cell (a road through a gate) stays open.
 const gate=new GridWalker(flat(rock),{origin:[0,0],clearance:GRID_CLEARANCE,exempt:(i,j)=>i===0&&j===-1});assert.equal(gate.canStep(0,0,0,-1),true);
 // Farther away it does not matter.
 const far=new GridWalker(flat([circleCollider(0,-CELL-4,1.6)]),{origin:[0,0],clearance:GRID_CLEARANCE});assert.equal(far.canStep(0,0,0,-1),true);
});

test('a quarter turn answers at once and still settles softly',()=>{
 const w=new GridWalker(flat(),{origin:[0,0]}),dt=1/60;w.command('turnRight');
 // Within two frames the view has visibly begun to turn (a smootherstep would barely have moved: under 0.3 degrees).
 w.update(dt);w.update(dt);assert.ok(-w.yaw>.012,w.yaw);
 // It never overshoots and lands with almost no speed.
 let prev=w.yaw,last=0,over=false;while(w.action){w.update(dt);if(w.yaw<-Math.PI/2-1e-9)over=true;last=prev-w.yaw;prev=w.yaw;}
 assert.equal(over,false);assert.ok(last<.01,last);assert.equal(w.yaw,-Math.PI/2);
});

test('a press-in at once glances toward the pressed spot; holding on and sliding sideways looks on from there',()=>{
 const g=new GridGesture(),b={top:0,height:800},touch=(id,x,y)=>({pointerId:id,pointerType:'touch',clientX:x,clientY:y,button:0,buttons:1,isPrimary:true});
 // Before the click nothing glances; at the click the glance leans toward the spot under the finger (here right of centre).
 g.begin(touch(1,300,600),b,0);assert.equal(g.glancing,false);assert.equal(g.look,0);
 assert.equal(g.arm(HOLD_SECONDS+.01,.1),true);assert.equal(g.glancing,true);assert.ok(Math.abs(g.look-.1)<.01,g.look);
 // Sliding sideways adds to that lean, within the same 45-degree limit; it never turns.
 g.move(touch(1,300+LOOK_PIXELS_PER_QUARTER/5,600),HOLD_SECONDS+.1);assert.equal(g.command,'look');assert.ok(g.look>.25&&g.look<LOOK_LIMIT_QUARTERS,g.look);assert.equal(g.available(),null);
 assert.equal(g.end(touch(1,330,600),1),true);assert.equal(g.glancing,false);assert.equal(g.look,0);
 // Walking on after the click ends the glance: held then up steps forward with the view straight ahead.
 g.begin(touch(2,100,600),b,0);g.arm(HOLD_SECONDS+.01,-.1);assert.ok(g.look<0);
 g.move(touch(2,100,540),HOLD_SECONDS+.1);assert.equal(g.available(),'forward');assert.equal(g.glancing,false);assert.equal(g.look,0);g.end(touch(2,100,540),1);
 // A quick flick never glances, even if a slow frame clicked first: the turn takes over.
 g.begin(touch(3,200,600),b,0);g.arm(1,.05);g.move(touch(3,260,600),.05);assert.equal(g.available(),'turnRight');assert.equal(g.glancing,false);g.end(touch(3,260,600),.1);
});

// D051: on a machine that stops for a moment, the time alone says nothing: what the finger did meanwhile is still on its way.
test('a picture that takes longer than the hold does not press in; a finger that stays does, a few pictures later',()=>{
 const box={left:0,right:390,top:0,height:800},touch=(id,x,y)=>({pointerId:id,pointerType:'touch',clientX:x,clientY:y,button:0,buttons:1,isPrimary:true}),asked=(g,t)=>{g.painted();return g.arm(t,0,g.rest.pictures);};
 // One picture hangs; three more are painted at once before the page hears what the finger did meanwhile (seen in Chromium).
 for(const slow of [.3,.5,1.5]){
  const g=new GridGesture(),hang=t=>{for(const k of [0,slow,slow+.006,slow+.012])assert.equal(asked(g,t+k),false,slow+' '+k);};
  g.begin(touch(1,200,600),box,0);hang(.01);assert.equal(g.end(touch(1,200,600),.1),'tap');
  // A flick whose movement arrives after the long picture is a flick.
  g.begin(touch(2,200,600),box,0);hang(.01);g.move(touch(2,290,600),.1);assert.equal(g.available(),'turnRight');assert.equal(g.zooming,false);g.end(touch(2,290,600),.12);
  // A finger that has only just come to rest is counted from there; one that stays presses in a few pictures later.
  g.begin(touch(3,200,600),box,0);asked(g,.01);asked(g,.02);g.move(touch(3,205,600),.03);hang(.04);
  let k=0;while(!asked(g,.06+slow+k/60))k++;assert.ok(k<4,k);g.end(touch(3,205,600),5);
 }
 // At thirty pictures a second, and at sixty, it is the time that decides.
 for(const rate of [30,60]){const g=new GridGesture();g.begin(touch(1,200,600),box,0);let t=0;while(!asked(g,t))t+=1/rate;assert.ok(t>=HOLD_SECONDS&&t<HOLD_SECONDS+1/rate+1e-9,rate+': '+t);}
});

// D049: the picture is magnified by a finger laid down on purpose and by nothing else.
test('no accidental zoom: slow flicks, taps, a walking thumb, a gripping hand and a touch taken away never magnify',()=>{
 const box={left:0,right:390,top:0,height:800},touch=(id,x,y)=>({pointerId:id,pointerType:'touch',clientX:x,clientY:y,button:0,buttons:1,isPrimary:true});
 // Plays a touch as the page does: every movement at its own time, and the page asking at each picture whether to press in.
 const play=(path,{patience=0,near=false,walk=false}={})=>{
  const g=new GridGesture(),[[t0,x0,y0]]=path,out={zoomed:null,commands:[]};g.begin(touch(1,x0,y0),box,t0,patience,near);let k=1;
  for(let t=t0;t<=path.at(-1)[0]+1e-9;t+=1/60){
   while(k<path.length&&path[k][0]<=t+1e-9){g.move(touch(1,path[k][1],path[k][2]),path[k][0]);k++;}
   if(k===path.length&&t>=path.at(-1)[0]-1e-9)break;
   g.painted();g.arm(t,0,g.rest.pictures);if(g.zooming&&out.zoomed===null)out.zoomed=t-t0;const c=g.available();if(c){out.commands.push(c);if(c!=='forward'||walk)g.take(c);}
  }
  const [t,x,y]=path.at(-1);out.end=g.end(touch(1,x,y),t);return out;
 };
 const line=(t0,t1,[x0,y0],[x1,y1],n=12)=>Array.from({length:n+1},(_,k)=>[t0+(t1-t0)*k/n,x0+(x1-x0)*k/n,y0+(y1-y0)*k/n]);
 // A finger laid down: the lens opens after the hold, from a perfectly still finger and from one that trembles.
 assert.ok(Math.abs(play([[0,200,600],[.7,200,600]]).zoomed-HOLD_SECONDS)<.03);
 const tremble=play([...Array.from({length:40},(_,k)=>[k*.02,200+Math.sin(k*2.1)*1.5,600+Math.cos(k*1.7)*1.5])]);assert.ok(tremble.zoomed>=HOLD_SECONDS-.01&&tremble.zoomed<HOLD_SECONDS+.05,tremble.zoomed);
 // Slow flicks, up to a second long, turn or walk. They used to be taken for a press-in after an eighth of a second.
 for(const seconds of [.1,.2,.4,.7,1])for(const [to,command] of [[[110,604],'turnLeft'],[[290,596],'turnRight'],[[204,500],'forward'],[[197,700],'back']]){
  const flick=play(line(0,seconds,[200,600],to));assert.equal(flick.zoomed,null,command+' in '+seconds);assert.ok(flick.commands[0]===command&&flick.commands.every(c=>c===command),command+' in '+seconds);
 }
 // A finger that waits a moment before it flicks still flicks; one that has plainly rested looks round instead.
 const waited=play([[0,200,600],...line(.2,.35,[200,600],[290,600])]);assert.deepEqual([waited.zoomed,waited.commands[0]],[null,'turnRight']);
 // What counts is how long it has rested, not how long it has touched: a flick that creeps before it goes is a flick.
 const creeping=play([...line(0,.36,[200,600],[209,601]),...line(.38,.5,[212,601],[290,602])]);assert.deepEqual([creeping.zoomed,creeping.commands[0]],[null,'turnRight']);
 const rested=play([[0,200,600],...line(.5,.7,[200,600],[290,600])]);assert.ok(rested.zoomed!==null);assert.deepEqual(rested.commands,[]);
 // Taps of an unhurried hand step, and nothing is magnified.
 for(const t of [.05,.15,.25])assert.deepEqual(play([[0,200,600],[t,201,601]]),{zoomed:null,commands:[],end:'tap'});
 // While the walk is on, and just after it, a resting thumb needs longer still; a tap may take as long.
 const later=play([[0,200,600],[.9,200,600]],{patience:FEEL.look.patience}).zoomed;assert.ok(Math.abs(later-HOLD_SECONDS-FEEL.look.patience)<.03,later);
 assert.equal(play([[0,200,600],[.42,200,600]],{patience:FEEL.look.patience}).end,'tap');
 // A thumb that holds the walk wanders a good way to the side, and walks on. Only a slide plainly sideways looks, unmagnified.
 const wander=play([...line(0,.1,[200,650],[200,590]),...line(.2,2.5,[200,590],[262,602],60)],{walk:true});
 assert.equal(wander.zoomed,null);assert.ok(wander.commands.length>135&&wander.commands.every(c=>c==='forward'),'walks to the very end: '+wander.commands.length);
 // A hand wrapped round the phone, at its sides or its lower edge, never presses in and never taps; a flick from there is a flick.
 for(const [x,y] of [[5,600],[386,600],[200,792]]){
  assert.deepEqual(play([[0,x,y],[1.2,x,y]]),{zoomed:null,commands:[],end:true});assert.equal(play([[0,x,y],[.1,x,y]]).end,true);
  assert.equal(play(line(0,.15,[x,y],[x<195?x+80:x-80,y])).commands[0],x<195?'turnRight':'turnLeft');
 }
 // A tap that just misses a button belongs to the button; a flick from there does not.
 assert.equal(play([[0,120,700],[.1,120,700]],{near:true}).end,'near');assert.equal(play([[0,120,700],[1,120,700]],{near:true}).zoomed,null);
 assert.equal(play(line(0,.12,[120,700],[120,620]),{near:true}).commands[0],'forward');
 // A touch the system takes away meant nothing, whatever it had begun.
 const g=new GridGesture();g.begin(touch(1,200,600),box,0);g.move(touch(1,200,540),.05);assert.equal(g.command,'forward');assert.equal(g.cancel(touch(1,200,540)),true);
 assert.deepEqual([g.held,g.command,g.available(),g.look],[false,null,null,0]);assert.equal(g.begin(touch(2,200,600),box,1),true);assert.equal(g.end(touch(2,200,600),1.1),'tap');
});

test('a turn is unhurried but answers at once, and a second turn asked for near its end chains straight on',()=>{
 assert.ok(TURN_SECONDS>=.65&&TURN_SECONDS<=.8);
 const w=new GridWalker(flat(),{origin:[0,0]}),dt=1/60;assert.equal(w.command('turnRight'),'turn');
 // Half-way within a quarter second (as quick to answer as before); the rest is a slow, soft settle.
 let t=0;while(-w.yaw<Math.PI/4){w.update(dt);t+=dt;}assert.ok(t<.27,t);
 // Too early for the next turn: it is refused (the page keeps it queued).
 assert.equal(w.command('turnRight',{chain:true}),null);
 while(w.action.t<w.action.duration*.85)w.update(dt);
 // Near the end it chains on from where the view is: no jump, and it lands on the heading after next.
 const before=w.yaw;assert.equal(w.command('turnRight',{chain:true}),'turn');assert.equal(w.yaw,before);assert.equal(w.heading,2);
 let prev=w.yaw,jump=0;while(w.action){w.update(dt);jump=Math.max(jump,Math.abs(w.yaw-prev));prev=w.yaw;}
 assert.ok(jump<.12,jump);assert.ok(Math.abs(w.yaw+Math.PI)<1e-12,w.yaw);
 // Without chain (a held key), the next quarter still waits for the landing and the pause.
 const k=new GridWalker(flat(),{origin:[0,0]});k.command('turnLeft');while(k.action.t<k.action.duration*.9)k.update(dt);assert.equal(k.command('turnLeft'),null);
});

test('districts of 20 x 20 cells: the first island is district (0,0) with the landing in its southern row',async()=>{
 const {AREA_SIZE,areaOf,areaKey,areaStart}=await import('../dist/grid.js');
 assert.equal(AREA_SIZE,20);assert.deepEqual(areaOf(0,0),[0,0]);assert.deepEqual(areaOf(-10,-19),[0,0]);assert.deepEqual(areaOf(9,0),[0,0]);
 assert.deepEqual(areaOf(10,0),[1,0]);assert.deepEqual(areaOf(0,-20),[0,-1]);assert.deepEqual(areaOf(0,1),[0,1]);
 assert.equal(areaKey(-11,0),'-1,0');assert.deepEqual(areaStart(0,-1),[-10,-39]);
});

test('gates: roads keep theirs, and only as many more open as keep every reachable cell reachable',async()=>{
 const {planGates,areaKey,edgeKey}=await import('../dist/grid.js');
 // A 40 x 20 open field (two districts side by side) with no road: exactly one gate opens, near the middle of the border.
 const inside=(i,j)=>i>=-10&&i<30&&j>=-19&&j<=0,can=(a,b,c,d)=>inside(c,d)&&inside(a,b),crosses=(a,b,c,d)=>areaKey(a,b)!==areaKey(c,d);
 const mid=(a,b,c,d)=>Math.abs(b-(-19)-9.5);
 const one=planGates([0,0],can,crosses,mid);
 assert.equal(one.gates.size,2);assert.equal(one.seen.size,800);
 const [g]=[...one.gates];const j=Number(g.split('>')[0].split(',')[1]);assert.ok(Math.abs(j+9.5)<=1,g);
 // A road crossing is kept as given, and then nothing more is needed.
 const road=planGates([0,0],can,crosses,mid,[[9,-3,10,-3]]);assert.equal(road.gates.size,2);assert.ok(road.gates.has(edgeKey(9,-3,10,-3)));
 // A wall splitting the far district in two needs a second gate into the cut-off half.
 const split=(a,b,c,d)=>can(a,b,c,d)&&!((b<=-10)!==(d<=-10)&&a>=10&&c>=10);
 assert.equal(planGates([0,0],split,crosses,mid).gates.size,4);
});

test('a carved maze is perfect: every cell reachable, exactly one path (cells - 1 open inner edges)',async()=>{
 const {carveMaze,edgeKey,HEADINGS:H}=await import('../dist/grid.js');
 const w=7,h=7,walls=carveMaze(0,0,w,h,7349);
 let inner=0;for(let a=0;a<w;a++)for(let b=0;b<h;b++){if(a+1<w)inner++;if(b+1<h)inner++;}
 assert.equal(walls.size/2,inner-(w*h-1));
 const seen=new Set(['0,0']),queue=[[0,0]];
 while(queue.length){const [a,b]=queue.pop();for(const [dx,dz] of H){const x=a+dx,y=b+dz;if(x<0||y<0||x>=w||y>=h||seen.has(x+','+y)||walls.has(edgeKey(a,b,x,y)))continue;seen.add(x+','+y);queue.push([x,y]);}}
 assert.equal(seen.size,w*h);
 // The same seed always carves the same maze.
 assert.deepEqual([...carveMaze(0,0,w,h,7349)].sort(),[...walls].sort());
});
test('things drawn on the way are put beside the line between two cells, and stay where they are anywhere else',()=>{
 // Three cells in a row, the middle one also open to the south; nothing leads north.
 const open=(i,j)=>['0,0','1,0','2,0','1,1'].includes(i+','+j),step=(i,j,a,b)=>open(i,j)&&open(a,b),lanes=createLanes({cell:10,open,step});
 assert.deepEqual(lanes.off(4,.2,1),[4,1]);assert.deepEqual(lanes.off(4,-.2,1),[4,-1]);assert.equal(lanes.on(4,.2,1),true);
 assert.deepEqual(lanes.off(4,2,1),[4,2],'beside the line already');assert.equal(lanes.on(4,2,1),false);
 assert.deepEqual(lanes.off(10.3,4,1),[11,4],'along the way south');assert.deepEqual(lanes.off(10.3,-4,1),[10.3,-4],'no way leads north');
 assert.deepEqual(lanes.off(-4,.2,1),[-4,.2],'past the last cell');assert.deepEqual(lanes.off(30,.2,1),[30,.2],'a closed cell');
 // In the middle of a cell the eye stands and turns, so both sides count; the thing goes to the corner.
 assert.deepEqual(lanes.off(.1,-.3,1),[1,-1]);assert.deepEqual(createLanes({cell:10,origin:[5,7],open,step}).off(9,7.2,1),[9,8]);
 for(let k=0;k<400;k++){const x=k*.61%26-3,z=k*.37%16-3,[a,b]=lanes.off(x,z,1.2);assert.equal(lanes.on(a,b,1.19),false,`${x},${z} went to ${a},${b}`);}
});

test('a step may set out while a turn settles, and a turn begin while a step comes to rest (D042)',()=>{
 const dt=1/60,play=(w,watch=()=>{})=>{let n=0;while(w.action&&n++<200){w.update(dt);watch(w);}};
 // Forward asked for right behind a turn: it is refused while the view still swings, and taken long before it has landed.
 const w=new GridWalker(flat(),{origin:[0,0]});w.command('turnRight');let t=0;
 while(w.command('forward',{slow:true})===null){w.update(dt);t+=dt;assert.ok(t<TURN_SECONDS);}
 assert.ok(t>TURN_SECONDS*.4&&t<TURN_SECONDS*.62,`sets out ${t.toFixed(2)} s after the flick, not ${TURN_SECONDS}`);
 assert.ok(Math.abs(w.yaw+Math.PI/2)<.4,'the view has all but arrived: '+w.yaw);
 // From there both go on together: the view keeps its own soft landing, and the feet keep to the line between the two cells.
 let yaw=w.yaw,x=w.x,back=false;play(w,()=>{if(w.yaw>yaw+1e-9||w.x<x-1e-9)back=true;yaw=w.yaw;x=w.x;assert.equal(w.z,0);});
 assert.equal(back,false);assert.deepEqual([w.i,w.j,w.x,w.z],[1,0,CELL,0]);assert.ok(Math.abs(w.yaw+Math.PI/2)<1e-12);assert.equal(w.tail,null);assert.deepEqual([w.steps,w.turns],[1,1]);
 // The other way round: a turn during the last part of a step, which still lands on its cell to the millimetre.
 const s=new GridWalker(flat(),{origin:[0,0]});s.command('forward',{slow:true});t=0;
 while(s.command('turnLeft')===null){s.update(dt);t+=dt;assert.ok(t<.45);}
 assert.ok(t<.45*.7,'turns '+t.toFixed(2)+' s into the step');play(s);assert.deepEqual([s.x,s.z,s.yaw,s.heading],[0,-CELL,Math.PI/2,3]);
 // Turning on from there chains as before, and nothing ever overlaps with a third movement.
 const c=new GridWalker(flat(),{origin:[0,0]});c.command('turnRight');while(c.command('forward')===null)c.update(dt);assert.equal(c.command('turnRight'),null);assert.equal(c.command('forward'),null);play(c);assert.deepEqual([c.i,c.heading],[1,1]);
 // Against a wall it only bumps, and the view still arrives.
 const b=new GridWalker(flat([],x=>x<3),{origin:[0,0]});b.command('turnRight');let said=null;while((said=b.command('forward'))===null)b.update(dt);assert.equal(said,'blocked');play(b);assert.deepEqual([b.i,b.x,b.z],[0,0,0]);assert.ok(Math.abs(b.yaw+Math.PI/2)<1e-12);
 // A walk that is still gliding on to the next cell is not turned out of; it has to be let go first.
 const g=new GridWalker(flat(),{origin:[0,0]});g.command('forward',{hold:true});for(let k=0;k<20;k++)g.update(dt);assert.equal(g.command('turnLeft'),null);g.easeOut();assert.equal(g.command('turnLeft'),null);
 // Being set down somewhere else forgets what was still playing.
 const m=new GridWalker(flat(),{origin:[0,0]});m.command('turnRight');while(m.command('forward')===null)m.update(dt);Object.assign(m,{action:null,i:5,j:5,x:5*CELL,z:5*CELL,heading:0,yaw:0});m.command('forward');play(m);assert.deepEqual([m.x,m.z,m.yaw],[5*CELL,4*CELL,0]);
});

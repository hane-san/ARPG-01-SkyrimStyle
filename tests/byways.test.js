// The byways of the small first island (Issue #21, D036), built on paper: what they close, what they weigh, where they stand.
import test from 'node:test';
import assert from 'node:assert/strict';
import {BYWAYS,WHEEL_RATE,buildByways,cloudShade,bowlShade} from '../dist/byways.js';
import {CELL,GRID_ORIGIN,GRID_CLEARANCE,GridWalker} from '../dist/grid.js';
import {CollisionWorld,circleCollider,boxCollider} from '../dist/movement.js';
import {useGridTerrain,terrainHeight,height,walkable} from '../dist/terrain.js';
useGridTerrain(GRID_ORIGIN,CELL);
const cellCentre=(i,j)=>[GRID_ORIGIN[0]+i*CELL,GRID_ORIGIN[1]+j*CELL];
// Every shape hands its outline to `put`; only size and place matter here, not the exact triangles of the game.
function onPaper(){
 const solids=[],batches=[],hung=[],turning=[],falling=[];let points=[],corners=0;
 const put=(list,n)=>{for(const p of list){assert.ok(p.every(Number.isFinite),'a corner at '+p);points.push(p);}corners+=n;};
 const around=(x,y,z,a,b,c)=>[[x-a,y-b,z-c],[x+a,y+b,z+c]];
 buildByways({hex:s=>[0,2,4].map(k=>parseInt(s.slice(k,k+2),16)/255),height:terrainHeight,cellCentre,CELL,
  tri:(a,b,c)=>put([a,b,c],3),quad:(a,b,c,d)=>put([a,b,c,d],6),branch:(a,b,r)=>put([a,b].flatMap(p=>around(...p,r,r,r)),36),
  box:(x,y,z,w,h,d)=>put([[x-w/2,y,z-d/2],[x+w/2,y+h,z+d/2]],36),sphere:(x,y,z,a,b,c,_,seg=10,rings=6)=>put(around(x,y,z,a,b,c),seg*rings*6),cone:(x,y,z,a,b,h,_,seg=9)=>put([[x-a,y,z-a],[x+a,y+h,z+a]],seg*9),
  addBox:(x,z,hx,hz,kind)=>solids.push(boxCollider(x,z,hx,hz,kind)),addCircle:(x,z,r,kind)=>solids.push(circleCollider(x,z,r,kind)),
  sceneryBatch(x,z,r,decal=false){batches.push({x,z,r:r+CELL,decal,far:Math.max(...points.map(p=>Math.hypot(p[0]-x,p[2]-z))),low:Math.min(...points.map(p=>p[1]-terrainHeight(p[0],p[2]))),corners,first:points[0]});points=[];corners=0;},
  hang(x,y,z,phase,yaw=0,swing=1){hung.push({x,y,z,phase,yaw,swing,corners,low:Math.min(...points.map(p=>p[1])),far:Math.max(...points.map(p=>Math.hypot(...p)))});points=[];corners=0;},
  turn(x,y,z,r,rate){turning.push({x,y,z,r,rate,corners,far:Math.max(...points.map(p=>Math.hypot(p[0],p[1])))});points=[];corners=0;},
  fall(x,y,z,period,speed,r){falling.push({x,y,z,period,speed,r,corners,low:Math.min(...points.map(p=>p[1])),high:Math.max(...points.map(p=>p[1])),points});points=[];corners=0;}});
 assert.equal(points.length,0,'something was drawn and never kept');
 return {solids,batches,hung,turning,falling};
}
const made=onPaper();
const steps=solids=>{const walker=new GridWalker(new CollisionWorld(solids,{height,walkable}),{origin:GRID_ORIGIN,cell:CELL,clearance:GRID_CLEARANCE}),open=new Set();
 for(let j=-20;j<=1;j++)for(let i=-11;i<=10;i++)for(const [a,b] of [[1,0],[0,1],[-1,0],[0,-1]])if(walker.canStep(i,j,i+a,j+b))open.add(i+','+j+'>'+(i+a)+','+(j+b));return open;};
test('the byways close only the sides that a wall or a rock stands on',()=>{
 const before=steps([]),after=steps(made.solids),lost=[...before].filter(s=>!after.has(s)),both=list=>new Set(list.flatMap(s=>{const [a,b]=s.split('>');return [s,b+'>'+a];}));
 const [ci,cj]=BYWAYS.cloister,passage=[-1,1].map(d=>`${ci},${cj}>${ci},${cj+d}`),bench='2,-13>2,-14',expected=both([...BYWAYS.faced,...passage,bench]);
 // The bench of the hut stands before the olive tree of the next cell. Behind its face the rock may take the ground of cells that a tree already stands on; nobody could walk there.
 const taken=new Set(['-5,-9','-3,-10','-4,-11','-5,-11','-6,-11']),stray=lost.filter(s=>!expected.has(s)&&!s.split('>').some(c=>taken.has(c)));
 assert.deepEqual(stray,[]);
 for(const s of both(BYWAYS.faced))assert.ok(!after.has(s),'the rock can be walked through at '+s);
});
test('the ways through the byways are open in both directions',()=>{
 const open=steps(made.solids),way=list=>{for(let k=1;k<list.length;k++)for(const s of [list[k-1]+'>'+list[k],list[k]+'>'+list[k-1]])assert.ok(open.has(s),s);};
 way(['-1,-3','-2,-3','-3,-3','-4,-3','-5,-3']);way(['-4,-3','-4,-4']);way(['-1,-1','-2,-1','-3,-1','-4,-1','-5,-1','-6,-1','-7,-1']);
 // Under the aqueduct twice, past the wheel, between the legs of the bowl, before the columns and under the washing.
 way(['1,-16','2,-16','2,-15','3,-15','4,-15']);way(['6,-14','6,-13','6,-12']);way(['1,-9','1,-10','1,-11']);way(['-1,-17','0,-17','0,-18']);way(['-2,-6','-1,-6','0,-6']);
 way(['-3,-9','-4,-9','-4,-10','-5,-10','-6,-10']);way(['1,-13','2,-13','3,-13']);way(['2,-13','2,-12']);
});
test('each piece lies inside the circle it is culled by, near the ground and light',()=>{
 for(const b of made.batches)assert.ok(b.far<=b.r,JSON.stringify(b));
 const weight=made.batches.reduce((n,b)=>n+b.corners,0)+made.hung.reduce((n,h)=>n+h.corners,0);
 assert.ok(weight>20000&&weight<90000,weight+' corners');
 // What hangs under the eaves hangs beside the ways through, never over them.
 const [hx,hz]=cellCentre(...BYWAYS.hut),vessels=made.hung.filter(h=>Math.hypot(h.x-hx,h.z-hz)<CELL),washing=made.hung.filter(h=>!vessels.includes(h));assert.equal(vessels.length,6);assert.equal(washing.length,12);
 for(const h of vessels){assert.ok(h.y+h.low>terrainHeight(hx,hz)+1.4,h.y+h.low+' m');assert.ok(Math.abs(h.x-hx)>1.2&&Math.abs(h.z-hz)>1.2);}
 // The washing does hang over the way: well above the eyes (1.63 m), however far it swings, and inside its own circle.
 for(const h of washing){assert.ok(h.y+h.low>terrainHeight(h.x,h.z)+2.2,h.y+h.low+' m');assert.ok(h.far<2);}
});
test('the water falls without a seam, and the wheel stands free of the ground beside the way',()=>{
 assert.equal(made.falling.length,5);
 for(const f of made.falling){
  assert.ok(f.period>0&&f.speed>0);assert.ok(f.y+f.high<=f.y+.01,'nothing starts above the spout');assert.ok(f.high-f.low<=f.r,'a fall is longer than its circle');
  // One period further down the picture is the same, or it would jump each time it starts again.
  const has=new Set(f.points.map(p=>p.map(v=>v.toFixed(3)).join())),lower=f.points.filter(p=>p[1]-f.period>f.low+f.period);assert.ok(lower.length>0||f.high-f.low<2*f.period);
  for(const [x,y,z] of lower)assert.ok([0,.001,-.001].some(e=>has.has([x,y-f.period+e,z].map(v=>v.toFixed(3)).join())),'a drop without its follower at '+[x,y,z]);
 }
 const [wheel]=made.turning,[wx,wz]=cellCentre(...BYWAYS.wheel),[px]=cellCentre(6,-13);assert.equal(made.turning.length,1);assert.equal(wheel.rate,WHEEL_RATE);
 for(const d of [-1,0,1])assert.ok(wheel.y-wheel.far>terrainHeight(wx+d*.4,wz)-.02,'the wheel cuts the ground');
 assert.ok(wheel.far<=wheel.r);assert.ok(px-(wx+wheel.far)>1.5,'the wheel reaches into the way');
});
test('the water runs downhill from the spring to the sea',()=>{
 const spring=cellCentre(...BYWAYS.aqueduct[0]),crest=cellCentre(...BYWAYS.aqueduct[4]),[wx,wz]=cellCentre(...BYWAYS.wheel),h=(x,z)=>terrainHeight(x,z);
 assert.ok(h(spring[0]-2.3,spring[1]-1.15)>h(...crest)+2);
 // The old channel, from the crest of the terraces to the wheel, and the race below it.
 const bed=[];for(let x=27.5;x<=47;x+=1.5)bed.push(h(x,-65.4+Math.sin(x*.25)*.45));for(const p of [[wx,wz],[52,-64.6],[55,-62.4],[55.5,-60.3],[55.6,-56.2]])bed.push(h(...p));
 for(let k=1;k<bed.length;k++)assert.ok(bed[k]<bed[k-1]+.12,k+': '+bed.map(v=>v.toFixed(2)));assert.ok(bed.at(-1)<.3);
});
test('building twice gives the same place, and the shade of the clouds is one GLSL function',()=>{
 assert.deepEqual(onPaper(),made);
 assert.match(cloudShade,/^float cloudShade\(vec2 at,float clock\)\{[\s\S]*\}$/);assert.ok(!cloudShade.includes('`'));
 assert.match(bowlShade(...cellCentre(...BYWAYS.bowl)),/^float bowlShade\(vec3 p\)\{[^`]*vec2\(\d+\.\d+,-\d+\.\d+\)[^`]*\}$/);
});

// The ground of the northern byways (Issue #21, D039): what changed, that nothing else did, and what one sees from it.
import test from 'node:test';
import assert from 'node:assert/strict';
import {CELL,GRID_ORIGIN,GridWalker} from '../dist/grid.js';
import {CollisionWorld} from '../dist/movement.js';
import {NORTHLAND} from '../dist/northland.js';
import {NORTHWAYS,POOL_POSTS,stillWater,buildNorthways} from '../dist/northways.js';
import {terrainHeight,terrainStep,height,walkable,northGround,onFloor} from '../dist/terrain.js';
import {cellCentre,onPaper,steps} from './paper.js';
// The same island as free walking sees it: another copy of the module that nobody has asked for grid terrain.
const free=await import('../dist/terrain.js?free'),north=northGround(),EYE=1.63;
const [X0,X1,Z0,Z1]=NORTHLAND.fine,[hx,hz]=cellCentre(...NORTHLAND.hollow.at);
const changed=(x,z)=>x>X0&&x<X1&&z>Z0&&z<-104,firstIsland=(x,z)=>x>=-64&&x<=64&&z>=-128&&z<=64;
test('free walking keeps the old land, and so does everything outside the one block',()=>{
 assert.equal(free.northGround(),null);assert.equal(free.terrainStep(hx,hz),8);assert.equal(terrainStep(hx,hz),2);
 for(const [i,j] of [NORTHLAND.hollow.at,[21,-22],[-5,-50]]){const [x,z]=cellCentre(i,j);assert.equal(free.height(x,z),free.terrainHeight(x,z));assert.ok(Math.abs(height(x,z)-free.height(x,z))>.3);}
 let looked=0;for(let z=-1000;z<-118;z+=9.7)for(let x=-500;x<1270;x+=11.3){if(changed(x,z)||firstIsland(x,z))continue;looked++;assert.equal(terrainHeight(x,z),free.terrainHeight(x,z),'the land moved at '+[x,z]);}assert.ok(looked>12000);
 // Not even the corners of the coarse squares round the block have moved: what is drawn there takes its random numbers from them.
 for(let x=X0-8;x<=X1+8;x+=8)for(const z of [Z0-8,Z0])assert.equal(terrainHeight(x,z),free.terrainHeight(x,z));
 for(let z=Z0;z<=-104;z+=8)for(const x of [X0-8,X0,X1,X1+8])assert.equal(terrainHeight(x,z),free.terrainHeight(x,z),'the edge moved at '+[x,z]);
});
test('no seam opens round the finer block',()=>{
 const e=1e-6;for(let x=X0;x<=X1;x+=.37)for(const z of [Z0,Z1])assert.ok(Math.abs(terrainHeight(x,z-e)-terrainHeight(x,z+e))<1e-4,'at '+[x,z]);
 for(let z=Z0;z<=Z1;z+=.37)for(const x of [X0,X1])assert.ok(Math.abs(terrainHeight(x-e,z)-terrainHeight(x+e,z))<1e-4,'at '+[x,z]);
});
test('every cell one could stand on is still there, and the pool has added some',()=>{
 const gained=[];for(let j=-31;j<=-17;j++)for(let i=14;i<=28;i++){const c=cellCentre(i,j),was=free.walkable(...c),is=walkable(...c);assert.ok(!was||is,'lost '+[i,j]);if(is&&!was)gained.push(i+','+j);}
 for(const c of NORTHLAND.stones.way.slice(1,-1))assert.ok(gained.includes(c.join()),c.join());assert.ok(gained.length>=14,gained.join(' '));
 // The spit does not touch the island across the water, whose shore keeps its own ways in.
 for(let i=14;i<=25;i++)assert.ok(!walkable(...cellCentre(i,-20)),'bridged at '+i);
});
test('the stones carry one along without a jump, and nowhere else',()=>{
 const way=NORTHLAND.stones.way,open=steps([],[14,28,-31,-17]);
 for(let k=1;k<way.length;k++){const [a,b]=[way[k-1],way[k]];assert.ok(open.has(a+'>'+b)&&open.has(b+'>'+a),a+'>'+b);const p=cellCentre(...a),q=cellCentre(...b);let last=null;for(let t=0;t<=1.0001;t+=.01){const y=height(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t);assert.ok(y>=NORTHLAND.stones.level-1e-9||t===0||t>.99,'gap at '+a+' '+t+' '+y);if(last!==null)assert.ok(Math.abs(y-last)<.08,'a step of '+(y-last)+' at '+a);last=y;}}
 // From a stone one can only go on to the next one or back: everywhere else there is water, or water before the sand.
 for(let k=1;k<way.length-1;k++)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=[way[k][0]+a,way[k][1]+b].join();assert.equal(open.has(way[k]+'>'+n),n===way[k-1].join()||n===way[k+1].join(),way[k]+'>'+n);}
 // Every stretch has a stone under the foot: the longest gap between two stones is a stride.
 const made=onPaper(buildNorthways),S=NORTHLAND.stones.level,tops=made.faces.filter(f=>f[0][1]===S&&f[1][1]===S-.05).map(f=>f[0]);
 for(let k=1;k<way.length;k++){const p=cellCentre(...way[k-1]),q=cellCentre(...way[k]);for(let t=0;t<=1;t+=.02){const x=p[0]+(q[0]-p[0])*t,z=p[1]+(q[1]-p[1])*t;if(terrainHeight(x,z)>S-.1)continue;assert.ok(tops.some(s=>Math.hypot(s[0]-x,s[2]-z)<.95),'nothing to stand on at '+[way[k-1],t]);}}
});
test('in the hollow the near ground hides the far land on every side; on its rim everything is there again',()=>{
 const rise=(x,z,y,from,to)=>{let worst=Infinity;for(let a=0;a<360;a+=3){let best=-Infinity;for(let d=from;d<=to;d+=1){const X=x+Math.cos(a*Math.PI/180)*d,Z=z+Math.sin(a*Math.PI/180)*d;best=Math.max(best,(Math.max(0,terrainHeight(X,Z))-y)/d);}worst=Math.min(worst,best);}return Math.atan(worst)*180/Math.PI;};
 const eye=terrainHeight(hx,hz)+EYE;assert.ok(rise(hx,hz,eye,3,18)>4,'the rim is only '+rise(hx,hz,eye,3,18));
 // The land across the water, straight south, is gone from the floor and back from the rim.
 const over=(x,z)=>{const y=terrainHeight(x,z)+EYE;let near=-Infinity,far=-Infinity;for(let d=2;d<=170;d+=1){const s=(Math.max(0,terrainHeight(x,z+d))-y)/d;if(z+d<hz+25)near=Math.max(near,s);else far=Math.max(far,s);}return far-near;};
 assert.ok(over(hx,hz)<-.03);assert.ok(over(...cellCentre(22,-27))>.02);
});
test('the lookout starts level with the rim, stands over a real drop, and has a rail on every open side',()=>{
 const {deck}=north,made=onPaper(buildNorthways),open=steps(made.solids,[-9,2,-53,-38]),row=NORTHLAND.deck.row,floor=(i)=>height(...cellCentre(i,row));
 assert.ok(Math.abs(terrainHeight(deck.x0,deck.z)-deck.level)<1e-9);assert.deepEqual([-6,-5,-4].map(floor),[deck.level,deck.level,deck.level]);
 for(let x=deck.x0-6;x<deck.x1-.2;x+=.1)assert.ok(Math.abs(height(x,deck.z)-height(x+.1,deck.z))<.14,'a step at '+x);
 const [tip]=cellCentre(...NORTHWAYS.lookout),under=deck.level-terrainHeight(tip,deck.z);let bottom=Infinity;for(let x=tip;x<tip+45;x++)bottom=Math.min(bottom,terrainHeight(x,deck.z));
 assert.ok(under>10,'only '+under+' over the slope');assert.ok(deck.level-bottom>28,'only '+(deck.level-bottom)+' over the valley floor');
 // One can walk there from the road along the rim, and back; from the planks one can only go back.
 const [a,b,c]=NORTHWAYS.rim,way=[];for(let j=a[1];j>=b[1];j--)way.push([a[0],j]);for(let i=b[0]+1;i<=NORTHWAYS.lookout[0];i++)way.push([i,row]);assert.deepEqual(c,[b[0]+1,row]);
 for(let k=1;k<way.length;k++)assert.ok(open.has(way[k-1]+'>'+way[k])&&open.has(way[k]+'>'+way[k-1]),way[k-1]+'>'+way[k]);
 for(const i of [-6,-5,-4])for(const [dx,dz] of [[0,-1],[0,1],[1,0]])if(dz||i===-4)assert.ok(!open.has(`${i},${row}>${i+dx},${row+dz}`)&&!open.has(`${i+dx},${row+dz}>${i},${row}`),'one can fall from '+i);
 // No cell beside it is cut off: each still has a way round.
 for(const i of [-6,-4])for(const j of [row-1,row+1])assert.ok([[1,0],[-1,0],[0,1],[0,-1]].some(([x,z])=>open.has(`${i+x},${j+z}>${i},${j}`)),'cut off '+[i,j]);
});
test('over the planks and the stones the eye stays as high as anywhere, and it goes on and off them without a jolt',()=>{
 const eye=floor=>new GridWalker(new CollisionWorld([],{height,walkable,...floor}),{origin:GRID_ORIGIN,cell:CELL}),on=eye({floor:onFloor}),off=eye({});
 const over=(list)=>{let last=null,low=Infinity,high=0,jolt=0;for(let k=1;k<list.length;k++){const p=cellCentre(...list[k-1]),q=cellCentre(...list[k]);for(let t=0;t<1;t+=.01){const x=p[0]+(q[0]-p[0])*t,z=p[1]+(q[1]-p[1])*t,y=on.eyeHeight(x,z);if(onFloor(x,z)&&height(x,z)>terrainHeight(x,z)){low=Math.min(low,y-height(x,z));high=Math.max(high,y-height(x,z));}if(last!==null)jolt=Math.max(jolt,Math.abs(y-last));last=y;}}return [low,high,jolt];};
 for(const list of [[[-8,-50],[-7,-50],[-6,-50],[-5,-50],[-4,-50]],[[20,-25],...NORTHLAND.stones.way]]){const [low,high,jolt]=over(list);assert.ok(low>EYE-.03&&high<EYE+.35&&jolt<.2,[low,high,jolt].join());}
 // Without being told of the floor it would sink through the planks; and where there is no floor nothing is different.
 const [x,z]=cellCentre(...NORTHWAYS.lookout);assert.ok(off.eyeHeight(x,z)<height(x,z));
 for(const [i,j] of [[0,0],[3,-30],[22,-29],[-7,-46],[9,-31]]){const c=cellCentre(i,j);assert.equal(on.eyeHeight(...c),off.eyeHeight(...c));}
});
test('the mirror in the pool names every post, and the posts stand in deep water beside the way',()=>{
 const code=stillWater(north);assert.equal(code.match(/mirrored\(p,up,vec4/g).length,POOL_POSTS.length);assert.ok(!/NaN|undefined|Infinity/.test(code));assert.match(stillWater(null),/^vec3 stillWater\(/);
 const way=NORTHLAND.stones.way.map(c=>cellCentre(...c));for(const [i,j,r] of POOL_POSTS){const [x,z]=cellCentre(i,j);assert.ok(terrainHeight(x,z)<-.05,'a post on dry land '+[i,j]);assert.ok(north.beyondPool(x,z)<0);
  for(let k=1;k<way.length;k++){const [p,q]=[way[k-1],way[k]],dx=q[0]-p[0],dz=q[1]-p[1],t=Math.max(0,Math.min(1,((x-p[0])*dx+(z-p[1])*dz)/(dx*dx+dz*dz)));assert.ok(Math.hypot(x-p[0]-dx*t,z-p[1]-dz*t)>1.2+r,'a post in the way '+[i,j]);}}
 assert.ok(onFloor(...way[2])&&!onFloor(way[2][0]+2,way[2][1]+2)&&CELL===7.5&&GRID_ORIGIN[0]===8);
});

// The byways are built on paper here: every shape hands its outline to `put`. Size and place matter, not the exact triangles
// of round things; what is given as a quad or a triangle is kept as it is, so a test can look through a cleft or an arch.
import assert from 'node:assert/strict';
import {CELL,GRID_ORIGIN,GRID_CLEARANCE,GridWalker} from '../dist/grid.js';
import {CollisionWorld,circleCollider,boxCollider} from '../dist/movement.js';
import {useGridTerrain,terrainHeight,height,walkable,northGround} from '../dist/terrain.js';
useGridTerrain(GRID_ORIGIN,CELL);
export const cellCentre=(i,j)=>[GRID_ORIGIN[0]+i*CELL,GRID_ORIGIN[1]+j*CELL];
export function onPaper(build){
 const solids=[],batches=[],hung=[],turning=[],falling=[],faces=[];let points=[],corners=0;
 const put=(list,n)=>{for(const p of list){assert.ok(p.every(Number.isFinite),'a corner at '+p);points.push(p);}corners+=n;};
 const face=(col,...list)=>Object.assign(list,{col});
 const around=(x,y,z,a,b,c)=>[[x-a,y-b,z-c],[x+a,y+b,z+c]];
 build({hex:s=>[0,2,4].map(k=>parseInt(s.slice(k,k+2),16)/255),height:terrainHeight,cellCentre,CELL,origin:GRID_ORIGIN,north:northGround(),
  tri:(a,b,c,col)=>{put([a,b,c],3);faces.push(face(col,a,b,c));},quad:(a,b,c,d,col)=>{put([a,b,c,d],6);faces.push(face(col,a,b,c),face(col,a,c,d));},branch:(a,b,r)=>put([a,b].flatMap(p=>around(...p,r,r,r)),36),
  box:(x,y,z,w,h,d)=>put([[x-w/2,y,z-d/2],[x+w/2,y+h,z+d/2]],36),sphere:(x,y,z,a,b,c,_,seg=10,rings=6)=>put(around(x,y,z,a,b,c),seg*rings*6),cone:(x,y,z,a,b,h,_,seg=9)=>put([[x-a,y,z-a],[x+a,y+h,z+a]],seg*9),
  addBox:(x,z,hx,hz,kind)=>solids.push(boxCollider(x,z,hx,hz,kind)),addCircle:(x,z,r,kind)=>solids.push(circleCollider(x,z,r,kind)),
  sceneryBatch(x,z,r,decal=false){batches.push({x,z,r:r+CELL,decal,far:Math.max(...points.map(p=>Math.hypot(p[0]-x,p[2]-z))),low:Math.min(...points.map(p=>p[1]-terrainHeight(p[0],p[2]))),corners,first:points[0]});points=[];corners=0;},
  hang(x,y,z,phase,yaw=0,swing=1,r=2){hung.push({x,y,z,phase,yaw,swing,r,corners,low:Math.min(...points.map(p=>p[1])),far:Math.max(...points.map(p=>Math.hypot(...p)))});points=[];corners=0;},
  turn(x,y,z,r,rate){turning.push({x,y,z,r,rate,corners,far:Math.max(...points.map(p=>Math.hypot(p[0],p[1])))});points=[];corners=0;},
  fall(x,y,z,period,speed,r){falling.push({x,y,z,period,speed,r,corners,low:Math.min(...points.map(p=>p[1])),high:Math.max(...points.map(p=>p[1])),points});points=[];corners=0;}});
 assert.equal(points.length,0,'something was drawn and never kept');
 return {solids,batches,hung,turning,falling,faces};
}
// Every step that is open between two cells of a block of the map, with these solids in it.
export const steps=(solids,[i0,i1,j0,j1])=>{const walker=new GridWalker(new CollisionWorld(solids,{height,walkable}),{origin:GRID_ORIGIN,cell:CELL,clearance:GRID_CLEARANCE}),open=new Set();
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)for(const [a,b] of [[1,0],[0,1],[-1,0],[0,-1]])if(walker.canStep(i,j,i+a,j+b))open.add(i+','+j+'>'+(i+a)+','+(j+b));return open;};
export const bothWays=list=>new Set(list.flatMap(s=>{const [a,b]=s.split('>');return [s,b+'>'+a];}));

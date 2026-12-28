// The last byways of the north (Issue #21, D040), built on paper: where it is evening and where it never is, the lamps across the
// water, the reeds before the sun, and the house in the air with the shadow it really would throw.
import test from 'node:test';
import assert from 'node:assert/strict';
import {NORTHLIGHT,SUNSET,LAMP,REEDS,eveningAt,sunLight,eveningWater,houseAt,houseShade,buildNorthlight} from '../dist/northlight.js';
import {NORTHWAYS,buildNorthways} from '../dist/northways.js';
import {BYWAYS,SHADOW} from '../dist/byways.js';
import {CELL,GRID_ORIGIN} from '../dist/grid.js';
import {height,terrainHeight,walkable} from '../dist/terrain.js';
import {cellCentre,onPaper,steps} from './paper.js';
const made=onPaper(buildNorthlight),rock=onPaper(buildNorthways),evening=eveningAt(GRID_ORIGIN,CELL),dusk=(i,j)=>evening(...cellCentre(i,j)),open=steps(rock.solids,[-8,26,-39,-18]);
const eyeAt=(i,j)=>{const [x,z]=cellCentre(i,j);return [x,height(x,z)+1.63,z];};
// What a straight look meets first among these faces, as a distance; Infinity when it meets nothing.
function look([x,y,z],[dx,dy,dz],faces){
 let best=Infinity;const l=Math.hypot(dx,dy,dz),d=[dx/l,dy/l,dz/l];
 for(const [a,b,c] of faces){
  const e=b.map((v,k)=>v-a[k]),f=c.map((v,k)=>v-a[k]),h=[d[1]*f[2]-d[2]*f[1],d[2]*f[0]-d[0]*f[2],d[0]*f[1]-d[1]*f[0]],n=e[0]*h[0]+e[1]*h[1]+e[2]*h[2];if(Math.abs(n)<1e-12)continue;
  const s=[x-a[0],y-a[1],z-a[2]],u=(s[0]*h[0]+s[1]*h[1]+s[2]*h[2])/n;if(u<0||u>1)continue;
  const q=[s[1]*e[2]-s[2]*e[1],s[2]*e[0]-s[0]*e[2],s[0]*e[1]-s[1]*e[0]],v=(d[0]*q[0]+d[1]*q[1]+d[2]*q[2])/n;if(v<0||u+v>1)continue;
  const t=(f[0]*q[0]+f[1]*q[1]+f[2]*q[2])/n;if(t>.2&&t<best)best=t;}
 return best;
}
test('it is evening at the edge of the bay, and the rest of the island keeps its day',()=>{
 for(const [i,j] of [...NORTHWAYS.views,[4,-22],[17,-23],[21,-23],[22,-22]])assert.ok(dusk(i,j)>.99,`${[i,j]}: ${dusk(i,j)}`);
 // Not at the landing, on the small island, by the strata, among the flowers, on the lookout, at the columns, under the house.
 for(const [i,j] of [[0,0],BYWAYS.hut,BYWAYS.bowl,[-2,-29],[22,-29],NORTHWAYS.lookout,NORTHWAYS.roots,[-1,-17],[17,-32],[16,-32]])assert.equal(dusk(i,j),0,'evening at '+[i,j]);
 let all=0,some=0,most=0;for(let j=-130;j<=5;j++)for(let i=-53;i<=161;i++){if(!walkable(...cellCentre(i,j)))continue;all++;const d=dusk(i,j);if(d>0)some++;if(d>.5)most++;
  // One step never brings it down at once.
  for(const [a,b] of [[1,0],[0,1]])assert.ok(Math.abs(d-dusk(i+a,j+b))<.6,'sudden at '+[i,j]);}
 assert.ok(all>14000&&some<=240&&most<=150,`evening on ${some} and mostly on ${most} of ${all} cells`);
});
test('one low sun over the western shore, the same for the sky, the water and the reeds',()=>{
 assert.ok(Math.abs(Math.hypot(...SUNSET)-1)<1e-9&&SUNSET[0]<-.9&&SUNSET[1]>.08&&SUNSET[1]<.2);
 assert.ok(sunLight.includes(`const vec3 SUNSET=vec3(${SUNSET.map(v=>v.toFixed(5)).join(',')})`));
 // From the beach and from the stones one looks straight into it; the reeds stand close beside it, and on the last stone before it.
 const nearSun=(i,j)=>{const e=eyeAt(i,j);return made.faces.filter(f=>f.every(p=>Math.hypot(p[0]-e[0],p[2]-e[2])<30)).flat().map(p=>{const d=p.map((v,k)=>v-e[k]);return Math.acos((d[0]*SUNSET[0]+d[1]*SUNSET[1]+d[2]*SUNSET[2])/Math.hypot(...d))*180/Math.PI;}).reduce((a,b)=>Math.min(a,b),180);};
 for(const [i,j] of [[17,-23],[17,-24],[21,-23]])assert.equal(look(eyeAt(i,j),SUNSET,[...rock.faces,...made.faces]),Infinity,'no sun at '+[i,j]);
 for(const [i,j,near] of [[21,-23,7],[22,-22,4]])assert.ok(nearSun(i,j)<near,`the reeds are ${nearSun(i,j)} degrees from the sun at ${[i,j]}`);
});
test('three houses with a lamp in the window stand in the water, seen from the far shore and reached on foot',()=>{
 const lamps=made.faces.filter(f=>f.col&&f.col[0]>1.2);assert.ok(lamps.length>=2*3*3);for(const f of lamps)assert.deepEqual(f.col,LAMP);
 for(const f of made.faces)assert.ok(f.col[1]<=1&&f.col[2]<=1&&(f.col===LAMP||f.col[0]<=1.2),'a colour that would light up: '+f.col);
 const mid=f=>[0,1,2].map(k=>(f[0][k]+f[1][k]+f[2][k])/3);
 NORTHLIGHT.boathouses.forEach(([mx,mz,w,d],n)=>{
  const x=GRID_ORIGIN[0]+mx,z=GRID_ORIGIN[1]+mz,own=lamps.map(mid).filter(p=>Math.abs(p[0]-x)<w/2+.1&&Math.abs(p[2]-z)<d/2+.1),front=own.filter(p=>p[0]>x+w/2);assert.ok(front.length>=2,'house '+n+' is dark towards the water');
  for(const a of [-1,1])for(const b of [-1,1])assert.ok(terrainHeight(x+a*w/2,z+b*d/2)<.35,'house '+n+' stands on land');
  // Somewhere on the beach across the bay there is nothing between the eye and the window.
  assert.ok([[17,-23],[17,-24],[16,-25],[18,-21]].some(([i,j])=>{const e=eyeAt(i,j);return front.some(p=>{const v=p.map((c,k)=>c-e[k]),far=Math.hypot(...v);return look(e,v,[...rock.faces,...made.faces])>far-.3;});}),'house '+n+' is hidden');
 });
 const [,z]=cellCentre(4,-22),[x]=cellCentre(4,-22),door=GRID_ORIGIN[0]+NORTHLIGHT.boathouses[1][0]-NORTHLIGHT.boathouses[1][2]/2;assert.ok(door-x>1.2&&door-x<9&&Math.abs(GRID_ORIGIN[1]+NORTHLIGHT.boathouses[1][1]-z)<1.2);
 assert.ok(open.has('4,-23>4,-22')&&open.has('4,-22>4,-23'));
 // Every road of light on the water begins under a window.
 const roads=[...eveningWater(GRID_ORIGIN).matchAll(/vec2 w=vec2\((-?[\d.]+),(-?[\d.]+)\)-p\.xz/g)].map(m=>[+m[1],+m[2]]);assert.equal(roads.length,4);
 for(const [a,b] of roads)assert.ok(lamps.map(mid).some(p=>Math.abs(p[0]-a)<.1&&Math.abs(p[2]-b)<.8),'light without a lamp at '+[a,b]);
});
test('the reeds stand in the shallows, clear of every way, and only some of them sway',()=>{
 const swaying=REEDS.filter(r=>r[5]);assert.equal(made.hung.length,swaying.length);assert.ok(swaying.length>=3&&swaying.length<=7);for(const h of made.hung)assert.ok(h.far<=h.r,'a clump reaches out of its circle: '+h.far);
 assert.ok(REEDS.reduce((n,r)=>n+r[2],0)<300);
 for(const [i,j,,spread] of REEDS){
  const [x,z]=cellCentre(i,j),bed=terrainHeight(x,z);assert.ok(bed>-1.6&&bed<1,'reeds at a height of '+bed);
  for(const s of open){const [a,b]=s.split('>').map(c=>cellCentre(...c.split(',').map(Number))),dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz))),gx=Math.max(0,Math.abs(x-a[0]-dx*t)-spread),gz=Math.max(0,Math.abs(z-a[1]-dz*t)-spread*1.5);assert.ok(Math.hypot(gx,gz)>.7,`reeds at ${[i,j]} lean into ${s}`);}
 }
});
test('the house hangs over the meadow, and its shadow is the one it would throw',()=>{
 const [x,y,z]=houseAt(GRID_ORIGIN,CELL,terrainHeight),glsl=houseShade([x,y,z]),n=(re)=>re.exec(glsl).slice(1).map(Number);
 const house=made.faces.filter(f=>f.every(p=>Math.hypot(p[0]-x,p[2]-z)<9&&p[1]>y-2.6)),low=Math.min(...house.flat().map(p=>p[1]-terrainHeight(p[0],p[2])));assert.ok(house.length>150&&low>8,'it hangs '+low+' over the grass');
 assert.equal(made.solids.length,0);
 // The numbers out of the shader itself.
 const [top]=n(/up=(-?[\d.]+)-p\.y/),[cx,cz,sx,sz]=n(/p\.xz-vec2\((-?[\d.]+),(-?[\d.]+)\)-vec2\((-?[\d.]+),(-?[\d.]+)\)\*up/),[a,b]=n(/abs\(q\)\/vec2\(([\d.]+),([\d.]+)\)/),[ox,oz,rx,rz]=n(/abs\(q-vec2\((-?[\d.]+),(-?[\d.]+)\)\)-vec2\(([\d.]+),([\d.]+)\)/);
 assert.ok(sx===SHADOW[0]&&sz===SHADOW[1]&&Math.abs(top-y)<.001);
 const shaded=(X,Z)=>{const up=top-terrainHeight(X,Z),p=X-cx-sx*up,q=Z-cz-sz*up;return (Math.abs(p)/a)**2.4+(Math.abs(q)/b)**2.4<1||Math.max(Math.abs(p-ox)-rx,Math.abs(q-oz)-rz)<0;};
 // From each spot of the grass, look back along the light: is the house in the way?
 let same=0,all=0,dark=0;for(let X=x-6;X<x+18;X+=.6)for(let Z=z-13;Z<z+7;Z+=.6){const real=look([X,terrainHeight(X,Z),Z],[-SHADOW[0],1,-SHADOW[1]],house)<Infinity;all++;if(real)dark++;if(real===shaded(X,Z))same++;}
 assert.ok(dark*.36>25&&dark*.36<75,'a shadow of '+dark*.36+' square metres');assert.ok((all-same)/dark<.12,`${all-same} of ${dark} spots differ`);
 // One walks from the light into it.
 const on=[];for(let j=-34;j<=-30;j++)for(let i=14;i<=20;i++)if(shaded(...cellCentre(i,j)))on.push([i,j]);assert.ok(on.length>0&&on.length<=3&&on.every(([i,j])=>[[1,0],[-1,0]].some(([k])=>open.has(i+','+j+'>'+(i+k)+','+j))),'shaded cells: '+on);
});

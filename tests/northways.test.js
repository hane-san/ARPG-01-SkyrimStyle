// The byways of the wide district north of the small island (Issue #21, D038), built on paper: what they close, what one can see
// through them, and whether the cape is really another shape from every shore.
import test from 'node:test';
import assert from 'node:assert/strict';
import {NORTHWAYS,CAPE_SHAPES,buildNorthways,leafShade} from '../dist/northways.js';
import {CELL} from '../dist/grid.js';
import {circleCollider} from '../dist/movement.js';
import {terrainHeight} from '../dist/terrain.js';
import {cellCentre,onPaper,steps,bothWays} from './paper.js';
const made=onPaper(buildNorthways),BLOCK=[-8,18,-39,-18],EYE=1.63,sign=circleCollider(...cellCentre(-1,-29),.4,'prop'),open=steps([sign,...made.solids],BLOCK);
// Whatever a straight look meets first, up to `far` metres on; Infinity when it meets nothing.
function look([x,y,z],[dx,dy,dz],far=1e3){
 let best=Infinity;const l=Math.hypot(dx,dy,dz),d=[dx/l,dy/l,dz/l];
 for(const [a,b,c] of made.faces){
  const e=b.map((v,k)=>v-a[k]),f=c.map((v,k)=>v-a[k]),h=[d[1]*f[2]-d[2]*f[1],d[2]*f[0]-d[0]*f[2],d[0]*f[1]-d[1]*f[0]],n=e[0]*h[0]+e[1]*h[1]+e[2]*h[2];if(Math.abs(n)<1e-12)continue;
  const s=[x-a[0],y-a[1],z-a[2]],u=(s[0]*h[0]+s[1]*h[1]+s[2]*h[2])/n;if(u<0||u>1)continue;
  const q=[s[1]*e[2]-s[2]*e[1],s[2]*e[0]-s[0]*e[2],s[0]*e[1]-s[1]*e[0]],v=(d[0]*q[0]+d[1]*q[1]+d[2]*q[2])/n;if(v<0||u+v>1)continue;
  const t=(f[0]*q[0]+f[1]*q[1]+f[2]*q[2])/n;if(t>.2&&t<best)best=t;}
 return best<far?best:Infinity;
}
const eyeAt=(i,j)=>{const [x,z]=cellCentre(i,j);return [x,terrainHeight(x,z)+EYE,z];};
test('the wall closes one side that a fence closed before, and nothing else',()=>{
 // A signpost has always stood in the cell behind the wall.
 const before=steps([sign],BLOCK),lost=[...before].filter(s=>!open.has(s)),expected=bothWays(NORTHWAYS.faced);
 assert.deepEqual(lost.filter(s=>!expected.has(s)),[]);for(const s of expected)assert.ok(!open.has(s),'the wall can be walked through at '+s);
});
test('the roads through the clefts and under the roots are open both ways, and the shore leads round the bay',()=>{
 const way=list=>{for(let k=1;k<list.length;k++)for(const s of [list[k-1]+'>'+list[k],list[k]+'>'+list[k-1]])assert.ok(open.has(s),s);};
 way(['-4,-28','-3,-28','-2,-28','-1,-28','0,-28']);way(['-2,-28','-2,-29','-2,-30','-1,-30','-1,-31','-1,-32']);way(['-2,-31','-1,-31']);way(['-2,-27','-1,-27']);
 way(['4,-36','5,-36','6,-36','7,-36','8,-36','9,-36']);for(const i of [5,6,7,8])way([i+',-37',i+',-36',i+',-35']);
 // From the road to each of the three shores in turn, along the beach and through the gate.
 const reach=(from,to)=>{const seen=new Set([from]),queue=[from];for(const c of queue){const [i,j]=c.split(',').map(Number);for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=(i+a)+','+(j+b);if(!seen.has(n)&&open.has(c+'>'+n)){seen.add(n);queue.push(n);}}}return seen.has(to);};
 const [w,n,e]=NORTHWAYS.views.map(v=>v.slice(0,2).join()),[a,b,c,d]=NORTHWAYS.gate;
 assert.ok(reach('0,-21',w)&&reach(w,n)&&reach(n,e));assert.equal(a+','+b,n);assert.ok(open.has(a+','+b+'>'+c+','+d));
});
test('three clefts of three widths, and the sky behind the thinnest',()=>{
 const [X]=cellCentre(NORTHWAYS.wall,0),width=NORTHWAYS.clefts.map(j=>{const [,y,z]=eyeAt(-2,j),free=o=>look([X-3,y+1.2,z+o],[1,0,0],7)===Infinity;assert.ok(free(0),'closed at '+j);let a=0,b=0;while(free(a-.05))a-=.05;while(free(b+.05))b+=.05;return b-a;});
 const [path,thin,road]=width;assert.ok(thin>.25&&thin<.8,'thin '+thin);assert.ok(path>2.6&&path<4.6,'path '+path);assert.ok(road>path+.8&&road<7,'road '+road);
 // Standing before the thin one: rock at both sides close by, and between them nothing at all.
 const eye=eyeAt(-2,NORTHWAYS.clefts[1]);assert.equal(look(eye,[1,.02,0]),Infinity);for(const s of [-1,1])assert.ok(look(eye,[1,.02,s*.3])<4.5);
 // Below the hip the wall is one, so no foot looks for a way there.
 const x=X-1.9;assert.ok(look([x,terrainHeight(x,eye[2])+.6,eye[2]],[1,0,0])<3);
});
test('nothing hangs into the way under the roots',()=>{
 const [x,z]=cellCentre(...NORTHWAYS.roots);
 for(let u=-11;u<=11;u+=.25)for(const v of [-.6,0,.6]){const g=terrainHeight(x+u,z+v);assert.ok(look([x+u,g+.3,z+v],[0,1,0])>2.1,'over the way at '+[u,v]);}
 for(const f of NORTHWAYS.feet){const [a,b]=cellCentre(...f);assert.ok(made.solids.some(s=>s.kind==='byway-root'&&Math.hypot(s.x-a,s.z-b)<.01));}
});
test('the cape is another shape from every shore, and the plates tell the truth',()=>{
 // What a walker on each shore sees of it, as a picture of 48 by 16: where there is rock before the sky and the sea.
 const seen=NORTHWAYS.views.map(([i,j,h])=>{
  const eye=eyeAt(i,j),f=[[0,-1],[1,0],[0,1],[-1,0]][h],r=[-f[1],f[0]],[cx]=cellCentre(9,0),rock=p=>Math.hypot(p[0]-cx,p[2]+152)<20;
  const on=made.faces.filter(t=>t.every(rock)).flat().map(p=>{const a=p[0]-eye[0],b=p[2]-eye[2],d=a*f[0]+b*f[1];return [(a*r[0]+b*r[1])/d,(p[1]-eye[1])/d];}).filter(p=>p[1]>0),us=on.map(p=>p[0]).sort((a,b)=>a-b),lo=us[us.length*.002|0],hi=us[us.length*.998|0],top=Math.max(...on.map(p=>p[1]))/1.03;
  // It fits into the picture of a phone: 17 degrees to either side.
  assert.ok(lo>-Math.tan(.33)&&hi<Math.tan(.33),'too wide: '+[lo,hi]);
  const grid=[];for(let b=0;b<16;b++)for(let a=0;a<48;a++){const u=lo+(hi-lo)*(a+.5)/48,v=top*(b+.5)/16;grid.push(look(eye,[f[0]+r[0]*u,v,f[1]+r[1]*u])<Infinity);}return grid;});
 const same=(p,q)=>p.filter((v,k)=>v===q[k]).length/p.length,mirror=g=>g.map((_,k)=>g[(k/48|0)*48+47-k%48]);
 for(const [a,b] of [[0,1],[1,2],[0,2]]){assert.ok(same(seen[a],seen[b])<.93,`${a} and ${b} look alike: ${same(seen[a],seen[b])}`);assert.ok(same(seen[a],mirror(seen[b]))<.93,`${a} is ${b} in a mirror: ${same(seen[a],mirror(seen[b]))}`);}
 // An arch is a hole with rock over it; the west does not know of it, and the east does not know of the fin.
 const arch=g=>{let n=0;for(let a=2;a<46;a++)if(!g[a]&&!g[48+a]&&[...Array(12)].some((_,b)=>g[(b+3)*48+a]))n++;return n;},alone=g=>{for(let b=9;b<13;b++){const row=g.slice(b*48,b*48+48).map(Number).join('');if(/1{6}0{2,}1{1,}/.test(row)&&/1{3}0{2,}1+0*$/.test(row))return true;}return false;};
 assert.deepEqual(seen.map(g=>arch(g)>=3),[false,true,true],seen.map(arch));assert.deepEqual(seen.map(alone),[true,true,false]);
 CAPE_SHAPES.forEach(({line,hole},n)=>{const top=u=>{for(let k=1;k<line.length;k++){const [a,p]=line[k-1],[b,q]=line[k];if(u>=a&&u<=b)return p+(q-p)*(u-a)/((b-a)||1);}return 0;},drawn=[];
  for(let b=0;b<16;b++)for(let a=0;a<48;a++){const u=(a+.5)/48,v=(b+.5)/16;drawn.push(v<top(u)&&!(hole&&u>hole[0]&&u<hole[1]&&v<hole[2]*Math.sin((u-hole[0])/(hole[1]-hole[0])*Math.PI)**.55));}
  const s=same(drawn,seen[n]);assert.ok(s>.9,'plate '+n+' '+s);});
});
test('each piece lies inside the circle it is culled by, and all of it is light',()=>{
 for(const b of made.batches)assert.ok(b.far<=b.r,JSON.stringify(b));const weight=made.batches.reduce((n,b)=>n+b.corners,0);// Six places by now (D039), and none of them heavier than the lookout or the hollow.
 assert.ok(weight>30000&&weight<130000,weight+' corners');for(const b of made.batches)assert.ok(b.corners<40000,JSON.stringify(b));
 assert.equal(made.hung.length+made.turning.length+made.falling.length,0);
});
test('building twice gives the same place, and the shade of the leaves is one GLSL function',()=>{
 assert.deepEqual(onPaper(buildNorthways),made);const [x,z]=cellCentre(...NORTHWAYS.roots);
 assert.match(leafShade(x,z,terrainHeight(x,z)+5.2),/^float leafShade\(vec3 p,float clock\)\{[^`]*vec2\(\d+\.\d+,-\d+\.\d+\)[^`]*p\.y>\d+\.\d+[^`]*\}$/);assert.ok(CELL===7.5);
});

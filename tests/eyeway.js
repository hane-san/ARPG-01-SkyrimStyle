// Does anything drawn pass through the walker's eye (#18)? The screen cuts away whatever is nearer than the near plane, so a
// post on the way opens like a paper wall. Used by Node for the far islands (tests/clear.js) and inside the browser for the
// first one (tests/grid-check.py), so it imports nothing.
const less=(u,v)=>[u[0]-v[0],u[1]-v[1],u[2]-v[2]],dot=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2],cross=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
// How far a point is from a triangle, squared (the usual walk round its corners, sides and face).
function distance2(p,a,b,c){
 const gap=(q,k,u,l=0,v=null)=>{let s=0;for(let n=0;n<3;n++){const d=p[n]-q[n]-u[n]*k-(v?v[n]*l:0);s+=d*d;}return s;},still=[0,0,0];
 const ab=less(b,a),ac=less(c,a),ap=less(p,a),d1=dot(ab,ap),d2=dot(ac,ap);if(d1<=0&&d2<=0)return gap(a,0,still);
 const bp=less(p,b),d3=dot(ab,bp),d4=dot(ac,bp);if(d3>=0&&d4<=d3)return gap(b,0,still);
 const vc=d1*d4-d3*d2;if(vc<=0&&d1>=0&&d3<=0)return gap(a,d1/(d1-d3),ab);
 const cp=less(p,c),d5=dot(ab,cp),d6=dot(ac,cp);if(d6>=0&&d5<=d6)return gap(c,0,still);
 const vb=d5*d2-d1*d6;if(vb<=0&&d2>=0&&d6<=0)return gap(a,d2/(d2-d6),ac);
 const va=d3*d6-d5*d4;if(va<=0&&d4-d3>=0&&d5-d6>=0)return gap(b,(d4-d3)/((d4-d3)+(d5-d6)),less(c,b));
 const m=1/(va+vb+vc);return gap(a,vb*m,ab,vc*m,ac);
}
// Does the straight line from p to q go through the triangle?
function pierces(p,q,a,b,c){
 const d=less(q,p),e=less(b,a),f=less(c,a),h=cross(d,f),n=dot(e,h);if(Math.abs(n)<1e-12)return false;
 const s=less(p,a),u=dot(s,h)/n;if(u<0||u>1)return false;const k=cross(s,e),v=dot(d,k)/n;if(v<0||u+v>1)return false;const t=dot(f,k)/n;return t>=0&&t<=1;
}
// Every triangle that may come near an eye, filed under the four-metre squares it touches.
const SQUARE=4;
export class Drawn{
 constructor(){this.squares=new Map();this.count=0;}
 add(a,b,c,more){
  const t={a,b,c,...more,low:Math.min(a[1],b[1],c[1]),high:Math.max(a[1],b[1],c[1])},from=n=>Math.floor((Math.min(a[n],b[n],c[n])-.35)/SQUARE),to=n=>Math.floor((Math.max(a[n],b[n],c[n])+.35)/SQUARE),x0=from(0),x1=to(0),z0=from(2),z1=to(2);
  // The sea and the sky's own sheets are a whole island wide.
  if((x1-x0+1)*(z1-z0+1)>900)return;this.count++;
  for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const key=x+','+z,list=this.squares.get(key);if(list)list.push(t);else this.squares.set(key,[t]);}
 }
 at(x,z){return this.squares.get(Math.floor(x/SQUARE)+','+Math.floor(z/SQUARE))||[];}
}
// The eye goes along every step the walker can ever take, a hand's breadth at a time, stands in every cell looking all round,
// and bumps against everything that blocks it. `near` is the near plane of that island's picture. Answers with the places
// where something drawn lies between the eye and the near plane, one line for each place.
export function eyeways(walker,drawn,near){
 const across=Math.tan(34*Math.PI/180),tall=across*1.16,wide=across*.75,reach=near*Math.hypot(1,wide,tall),found=[];let looks=0;
 const look=(x,z,what,i,j,turns)=>{
  looks++;const eye=[x+.013,walker.eyeHeight(x,z),z+.017],close=[];
  for(const t of drawn.at(x,z))if(t.low<eye[1]+reach&&t.high>eye[1]-reach&&distance2(eye,t.a,t.b,t.c)<reach*reach)close.push(t);
  if(!close.length)return;
  for(let k=0;k<turns;k++){
   const yaw=k*2*Math.PI/turns,f=[-Math.sin(yaw),-Math.cos(yaw)],r=[-f[1],f[0]];
   for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){
    const o=near*wide*a/4,p=[eye[0]+f[0]*near+r[0]*o,eye[1]+near*tall*b/4,eye[2]+f[1]*near+r[1]*o],t=close.find(t=>pierces(eye,p,t.a,t.b,t.c));
    if(t){found.push({what,i,j,x:+x.toFixed(2),z:+z.toFixed(2),degrees:Math.round(k*360/turns),layer:t.layer,colour:t.colour.join(',')});return;}
   }
  }
 };
 const first=[walker.i,walker.j],seen=new Set([first.join()]),queue=[first];
 for(const [i,j] of queue){
  const [x,z]=walker.center(i,j);look(x,z,'standing',i,j,24);
  for(const [di,dj] of [[1,0],[0,1],[-1,0],[0,-1]]){
   if(!walker.canStep(i,j,i+di,j+dj)){look(x+di*.12,z+dj*.12,'bumping',i,j,24);continue;}
   // Each step once, from its north or west end; the four headings are the ones a step is taken with.
   if(di+dj>0||!walker.canStep(i+di,j+dj,i,j))for(let s=.08;s<walker.cell;s+=.08)look(x+di*s,z+dj*s,'walking',i,j,4);
   const key=(i+di)+','+(j+dj);if(!seen.has(key)){seen.add(key);queue.push([i+di,j+dj]);}
  }
 }
 const places=[];for(const f of found)if(!places.some(p=>Math.abs(p.x-f.x)<1.2&&Math.abs(p.z-f.z)<1.2))places.push(f);
 return {cells:seen.size,looks,triangles:drawn.count,places};
}

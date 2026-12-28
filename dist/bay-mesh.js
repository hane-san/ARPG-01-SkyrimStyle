// A small modelling kit for the bay: packed vertices (24 bytes), a transform stack and a few honest primitives.
// Pure arithmetic, no DOM or WebGL, so the whole island can also be built and measured in Node.
const {sin,cos,hypot,PI,max,min,round,floor}=Math;
export const hex=h=>[parseInt(h.slice(0,2),16)/255,parseInt(h.slice(2,4),16)/255,parseInt(h.slice(4,6),16)/255];
export const blend=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
export const tone=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
const byte=v=>v<=0?0:v>=1?255:round(v*255);
// Kinds match the fragment shader: 0 painted, 1 windows, 2 ground, 3 leaves, 4 shining, 5 polished panels, 6 mosaic.
export const PAINT=0,WINDOWS=1,GROUND=2,LEAF=3,SHINE=4,PANEL=5,MOSAIC=6;
export class Mesh{
 constructor(capacity=1536){this.reserve(capacity);this.n=0;this.rgb=[.7,.7,.7];this.glow=0;this.k=0;this.a=0;this.b=0;this.s=0;this.sway=0;this.t=null;this.stack=[];this.x0=this.y0=this.z0=Infinity;this.x1=this.y1=this.z1=-Infinity;}
 reserve(capacity){const old=this.bytes;this.cap=capacity;this.buffer=new ArrayBuffer(capacity*24);this.f=new Float32Array(this.buffer);this.bytes=new Uint8Array(this.buffer);this.i=new Int8Array(this.buffer);if(old)this.bytes.set(old.subarray(0,min(old.length,this.bytes.length)));}
 col(c,glow=0){this.rgb=c;this.glow=glow;return this;}
 mat(kind=0,a=0,b=0,s=0){this.k=kind;this.a=a;this.b=b;this.s=s&255;return this;}
 at(x,y,z,yaw=0,scale=1,pitch=0,roll=0){
  const cy=cos(yaw)*1,sy=sin(yaw),cp=cos(pitch),sp=sin(pitch),cr=cos(roll),sr=sin(roll),u=this.t;
  // Roll about z, then pitch about x, then yaw about y.
  const r=[cy*cr+sy*sp*sr,-cy*sr+sy*sp*cr,sy*cp, cp*sr,cp*cr,-sp, -sy*cr+cy*sp*sr,sy*sr+cy*sp*cr,cy*cp].map(v=>v*scale);
  const m=[...r,x,y,z];this.stack.push(u);
  if(u){const o=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)o.push(u[i*3]*m[j]+u[i*3+1]*m[3+j]+u[i*3+2]*m[6+j]);for(let i=0;i<3;i++)o.push(u[i*3]*x+u[i*3+1]*y+u[i*3+2]*z+u[9+i]);this.t=o;}else this.t=m;
  return this;
 }
 end(){this.t=this.stack.pop();return this;}
 go(p){const t=this.t;return t?[t[0]*p[0]+t[1]*p[1]+t[2]*p[2]+t[9],t[3]*p[0]+t[4]*p[1]+t[5]*p[2]+t[10],t[6]*p[0]+t[7]*p[1]+t[8]*p[2]+t[11]]:p;}
 turn(n){const t=this.t;return t?[t[0]*n[0]+t[1]*n[1]+t[2]*n[2],t[3]*n[0]+t[4]*n[1]+t[5]*n[2],t[6]*n[0]+t[7]*n[1]+t[8]*n[2]]:n;}
 put(p,n,k=1,c=this.rgb,sway=this.sway){
  if(this.n>=this.cap)this.reserve(this.cap*2);
  const o=this.n*6,b=this.n*24,l=hypot(n[0],n[1],n[2])||1;this.f[o]=p[0];this.f[o+1]=p[1];this.f[o+2]=p[2];
  this.i[b+12]=round(n[0]/l*127);this.i[b+13]=round(n[1]/l*127);this.i[b+14]=round(n[2]/l*127);this.i[b+15]=round(max(0,min(1,sway))*127);
  this.bytes[b+16]=byte(c[0]*k);this.bytes[b+17]=byte(c[1]*k);this.bytes[b+18]=byte(c[2]*k);this.bytes[b+19]=byte(this.glow);
  this.bytes[b+20]=this.k;this.bytes[b+21]=max(0,min(255,round(this.a)));this.bytes[b+22]=max(0,min(255,round(this.b)));this.bytes[b+23]=this.s;this.n++;
  if(p[0]<this.x0)this.x0=p[0];if(p[0]>this.x1)this.x1=p[0];if(p[1]<this.y0)this.y0=p[1];if(p[1]>this.y1)this.y1=p[1];if(p[2]<this.z0)this.z0=p[2];if(p[2]>this.z1)this.z1=p[2];
 }
 tri(a,b,c,k=1,sway=null){a=this.go(a);b=this.go(b);c=this.go(c);const n=[(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])],s=sway||[this.sway,this.sway,this.sway],q=Array.isArray(k)?k:[k,k,k];this.put(a,n,q[0],this.rgb,s[0]);this.put(b,n,q[1],this.rgb,s[1]);this.put(c,n,q[2],this.rgb,s[2]);return this;}
 quad(a,b,c,d,k=1){a=this.go(a);b=this.go(b);c=this.go(c);d=this.go(d);const u=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],v=[d[0]-b[0],d[1]-b[1],d[2]-b[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],q=Array.isArray(k)?k:[k,k,k,k];
  this.put(a,n,q[0]);this.put(b,n,q[1]);this.put(c,n,q[2]);this.put(a,n,q[0]);this.put(c,n,q[2]);this.put(d,n,q[3]);return this;}
 // y is the underside. `foot` darkens the bottom edge a little, as if light fell off toward the ground.
 box(x,y,z,w,h,d,foot=.84,lid=null){
  const a=x-w/2,b=x+w/2,c=y,e=y+h,f=z-d/2,g=z+d/2,k=[foot,foot,1,1];
  this.quad([a,c,g],[b,c,g],[b,e,g],[a,e,g],k);this.quad([b,c,f],[a,c,f],[a,e,f],[b,e,f],k);this.quad([b,c,g],[b,c,f],[b,e,f],[b,e,g],k);this.quad([a,c,f],[a,c,g],[a,e,g],[a,e,f],k);
  const was=[this.k,this.rgb,this.glow];if(lid){this.k=0;this.rgb=lid;this.glow=0;}this.quad([a,e,g],[b,e,g],[b,e,f],[a,e,f]);if(y>.6)this.quad([a,c,f],[b,c,f],[b,c,g],[a,c,g],foot*.86);[this.k,this.rgb,this.glow]=was;return this;
 }
 // A square beam between two points.
 strut(p,q,r=.1,r2=r){
  const d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=hypot(...d);if(l<1e-6)return this; // the ridge of a square roof is a point: no beam (D043)
  let u=Math.abs(d[1])>l*.9?[1,0,0]:[0,1,0];
  let s=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];const sl=hypot(...s);s=s.map(v=>v/sl);const t=[(s[1]*d[2]-s[2]*d[1])/l,(s[2]*d[0]-s[0]*d[2])/l,(s[0]*d[1]-s[1]*d[0])/l];
  const ring=(c,w)=>[[1,1],[1,-1],[-1,-1],[-1,1]].map(([a,b])=>[c[0]+(s[0]*a+t[0]*b)*w,c[1]+(s[1]*a+t[1]*b)*w,c[2]+(s[2]*a+t[2]*b)*w]),A=ring(p,r),B=ring(q,r2);
  for(let k=0;k<4;k++)this.quad(A[k],A[(k+1)%4],B[(k+1)%4],B[k]);return this;
 }
 path(points,r=.1,closed=false){for(let k=1;k<points.length;k++)this.strut(points[k-1],points[k],r);if(closed)this.strut(points[points.length-1],points[0],r);return this;}
 // Smooth turned shape: profile is [[radius,height],...] from the bottom.
 lathe(x,y,z,profile,seg=12,from=0,to=PI*2,squash=1){
  const nrm=[];for(let k=0;k<profile.length;k++){const a=profile[max(0,k-1)],b=profile[min(profile.length-1,k+1)],dr=b[0]-a[0],dy=b[1]-a[1];nrm.push([dy,-dr]);}
  const p=(k,t)=>[x+cos(t)*profile[k][0],y+profile[k][1],z+sin(t)*profile[k][0]*squash],n=(k,t)=>[cos(t)*nrm[k][0],nrm[k][1],sin(t)*nrm[k][0]];
  for(let i=0;i<seg;i++){const t0=from+(to-from)*i/seg,t1=from+(to-from)*(i+1)/seg;for(let k=0;k+1<profile.length;k++){
   const A=this.go(p(k,t0)),B=this.go(p(k,t1)),C=this.go(p(k+1,t1)),D=this.go(p(k+1,t0)),a=this.turn(n(k,t0)),b=this.turn(n(k,t1)),c=this.turn(n(k+1,t1)),d=this.turn(n(k+1,t0));
   if(profile[k][0]>1e-4){this.put(A,a);this.put(B,b);this.put(C,c);}if(profile[k+1][0]>1e-4){this.put(A,a);this.put(C,c);this.put(D,d);}}}
  return this;
 }
 ball(x,y,z,rx,ry=rx,rz=rx,seg=10,rows=6){
  const p=(i,j)=>{const a=i/seg*PI*2,b=(j/rows-.5)*PI;return [cos(a)*cos(b),sin(b),sin(a)*cos(b)];};
  for(let j=0;j<rows;j++)for(let i=0;i<seg;i++){const q=[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)],P=q.map(v=>this.go([x+v[0]*rx,y+v[1]*ry,z+v[2]*rz])),N=q.map(v=>this.turn([v[0]/rx,v[1]/ry,v[2]/rz]));
   if(j>0){this.put(P[0],N[0]);this.put(P[1],N[1]);this.put(P[2],N[2]);}if(j<rows-1){this.put(P[0],N[0]);this.put(P[2],N[2]);this.put(P[3],N[3]);}}
  return this;
 }
 // Skin between rings of equal length; each ring is a list of points.
 loft(rings,closed=true){for(let r=1;r<rings.length;r++){const A=rings[r-1],B=rings[r],n=A.length;for(let k=0;k<(closed?n:n-1);k++)this.quad(A[k],A[(k+1)%n],B[(k+1)%n],B[k]);}return this;}
 fan(points,k=1){for(let i=2;i<points.length;i++)this.tri(points[0],points[i-1],points[i],k);return this;}
 torus(x,y,z,R,r,seg=36,sides=6,axis='y',keep=null){
  const at=(a,b)=>{const c=R+r*cos(b),u=cos(a),v=sin(a),h=r*sin(b);return axis==='y'?[[x+u*c,y+h,z+v*c],[u*cos(b),sin(b),v*cos(b)]]:axis==='x'?[[x+h,y+v*c,z+u*c],[sin(b),v*cos(b),u*cos(b)]]:[[x+u*c,y+v*c,z+h],[u*cos(b),v*cos(b),sin(b)]];};
  for(let i=0;i<seg;i++){if(keep&&!keep(i))continue;for(let j=0;j<sides;j++){const q=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([p,s])=>at(p/seg*PI*2,s/sides*PI*2)),P=q.map(v=>this.go(v[0])),N=q.map(v=>this.turn(v[1]));for(const k of [0,1,2,0,2,3])this.put(P[k],N[k]);}}
  return this;
 }
 // One rectangle carrying leaf picture `cell` (four across, two down); its corners go round from the lower left.
 spray(corners,normal,cell=7){const u=cell%4*64+2,v=floor(cell/4)*128+4,a=this.a,b=this.b;for(const i of [0,1,2,0,2,3]){this.a=u+(i===1||i===2?60:0);this.b=v+(i>1?120:0);this.put(corners[i],normal,1,this.rgb,.35+.65*(i%2));}this.a=a;this.b=b;return this;}
 // Leaves: loose rhombs scattered over an ellipsoid, facing outward, swaying at the rim. A mesh with `sprays` set lays whole
 // rectangles instead, addressed to one of the eight leaf pictures its look has painted (`colours.leaf`).
 leaves(rnd,x,y,z,rx,ry,rz,count,size,colours){
  for(let k=0;k<count;k++){
   const u=rnd()*PI*2,v=Math.asin(rnd()*2-1),d=.72+.34*rnd(),n=[cos(u)*cos(v),sin(v),sin(u)*cos(v)],p=[x+n[0]*rx*d,y+n[1]*ry*d,z+n[2]*rz*d],s=size*(.65+.7*rnd()),w=rnd()*PI*2;
   const a=[-sin(u),0,cos(u)],b=[-cos(u)*sin(v),cos(v),-sin(u)*sin(v)],e=[0,1,2].map(i=>(a[i]*cos(w)+b[i]*sin(w))*s+n[i]*s*.3*(rnd()-.5)),f=[0,1,2].map(i=>(-a[i]*sin(w)+b[i]*cos(w))*s*.62+n[i]*s*.45*(rnd()-.5));
   const c=colours[floor(rnd()*colours.length)],m=.78+.26*(n[1]*.5+.5)+.1*rnd();this.rgb=tone(c,m);
   if(this.sprays){const N=this.turn([n[0],n[1]+.35,n[2]]),Q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([g,h])=>this.go([p[0]+(e[0]*g+f[0]*h*1.5)*.86,p[1]+(e[1]*g+f[1]*h*1.5)*.86,p[2]+(e[2]*g+f[2]*h*1.5)*.86]));
    this.spray(Q,N,colours.leaf);continue;}
   const P=[[p[0]-e[0],p[1]-e[1],p[2]-e[2]],[p[0]-f[0],p[1]-f[1],p[2]-f[2]],[p[0]+e[0],p[1]+e[1],p[2]+e[2]],[p[0]+f[0],p[1]+f[1],p[2]+f[2]]].map(q=>this.go(q)),N=this.turn([n[0],n[1]+.35,n[2]]);
   for(const i of [0,1,2,0,2,3])this.put(P[i],N,1,this.rgb,.35+.65*(i%2));
  }
  return this;
 }
 done(){const x=(this.x0+this.x1)/2,y=(this.y0+this.y1)/2,z=(this.z0+this.z1)/2;return {data:new Uint8Array(this.buffer,0,this.n*24),count:this.n,x,y,z,r:this.n?hypot(this.x1-this.x0,this.y1-this.y0,this.z1-this.z0)/2:0};}
}

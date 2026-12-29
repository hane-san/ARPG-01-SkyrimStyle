// Birds on the ground that fly up when somebody comes, circle, and settle again behind them (D047, D048): pigeons on the
// squares, gulls by the water, sparrows between the houses. For all the far islands. Geometry only.
const {Mesh,hex,tone,PAINT}=await import('./bay-mesh.js'+new URL(import.meta.url).search);
const {softly}=await import('./answers.js'+new URL(import.meta.url).search);
const {clamp,mix,pose,both}=await import('./spots.js'+new URL(import.meta.url).search);
const {sin,cos,max,min}=Math;
// Colours of the body, the wings and the neck; the beak; how large, how wide the wings, how fast they beat, how high and how far
// round they fly, how near they let one come, from how far they are seen, and what is heard as they leave and as they return.
const KINDS={
 pigeon:{c:['8f97ad','6d7590','5fa08a'],size:1.4,wing:1.5,beat:15,high:9.2,round:5.2,near:10.5,range:110,bye:['coo',0,.02]},
 gull:{c:['f4f1e8','b9c3cc','f4f1e8'],beak:1,size:1.4,wing:2,beat:9,high:11,round:5.2,near:10.5,range:130,bye:['squeal',0,.02]},
 sparrow:{c:['b98a63','8a5f42','efe3cf'],size:.92,wing:.8,beat:23,high:6.4,round:4.2,near:9.4,range:80,quick:1.6,bye:null}
};
export function createBirds({answers,move,P}){
 const made=(build,n)=>{const m=new Mesh(n);build(m);return m;};
 const shapes=k=>{const [c,c2,neck]=k.c.map(hex);return [
  made(m=>{m.mat(PAINT,0,0,1).col(c).ball(0,.13,-.01,.066,.062,.125,9,6);m.col(neck).strut([0,.15,.07],[0,.235,.105],.045,.032);m.col(c2).ball(0,.250,.118,.034,.033,.040,7,5);m.col(k.beak?P.mustard:P.ink).strut([0,.246,.15],[0,.238,.185],.010,.003);m.col(c2);m.quad([-.035,.135,-.11],[.035,.135,-.11],[.045,.125,-.225],[-.045,.125,-.225]);m.quad([-.045,.123,-.225],[.045,.123,-.225],[.035,.13,-.11],[-.035,.13,-.11]);m.col(P.coral);for(const e of [-1,1])m.strut([e*.025,.085,0],[e*.028,0,.012],.006);},1024),
  made(m=>{m.mat(PAINT,0,0,1).col(c2);for(const e of [-1,1])m.ball(e*.055,.145,-.045,.018,.045,.12,6,4);},256),
  made(m=>{m.mat(PAINT,0,0,1).col(c2);both(m,[[0,0,.07],[.17,.02,.055],[.34,0,-.03],[.16,0,-.075],[0,0,-.06]]);m.col(tone(c,1.05));},64)];};
 const flock=(x,y,z,n,kind,q=0)=>{
  const K=KINDS[kind],[body,folded,spread]=shapes(K),w=answers.answer({x,z,near:K.near,far:K.near+6.5,up:2.1/(K.quick||1),down:6.5,voice:['wings',K.quick?7:0,K.quick?.05:.09],bye:K.bye});
  const birds=[...Array(n)].map((_,k)=>{const a=k*2.4+q,r=.5+1.5*((k*5)%n)/n;return {x:cos(a)*r,z:sin(a)*r,face:a*1.7,k,late:((k*3)%n)/n*.35};});
  const fly=(b,t)=>{const u=clamp((w.a-b.late*.5)/(1-b.late*.5)),s=softly(u),a=t*(.75+.05*(b.k%3))+b.k*.55,R=K.round+1.1*sin(b.k*2.1);return [mix(x+b.x,x+cos(a)*R,s),y+K.high*s+(s>0?.7*sin(t*1.1+b.k)*s:0),mix(z+b.z,z+sin(a)*R,s),s,a];};
  // On the ground they peck; sparrows hop as well.
  const each=(t,run)=>{for(const b of birds){const [X,Y,Z,s,a]=fly(b,t);if(s<=0){const e=t*.9+b.k*1.9,nod=max(0,sin(e*2.3))*max(0,sin(e*.7)),hop=K.quick?.09*max(0,sin(e*7.1))*max(0,sin(e*.53+1)):0;run(b,[X,y+hop,Z],b.face+.5*sin(e*.21),t?.9*nod:.0,0,0);}else{const yaw=mix(b.face,-a,min(1,s*3));run(b,answers.aside([X,Y,Z]),yaw,-.35*(w.on?1-s:0),.28*s,s);}}};
  move(body,x,y+4,z,9,K.range,(t,dr)=>each(t,(b,p,yaw,nod,lean)=>dr(p,pose(yaw,nod,lean,K.size))),true);
  move(folded,x,y+1,z,5,min(70,K.range),(t,dr)=>each(t,(b,p,yaw,nod,lean,s)=>{if(s<=0)dr(p,pose(yaw,nod,lean,K.size));}));
  move(spread,x,y+4,z,9,K.range,(t,dr)=>each(t,(b,p,yaw,nod,lean,s)=>{if(s<=0)return;const f=(.15+.85*(w.on?1-.55*s:.5))*sin(t*K.beat+b.k*1.3)+.15,g=K.wing,c=cos(yaw),d=sin(yaw);for(const e of [1,-1])dr([p[0],p[1]+.15*K.size,p[2]],[e*c*cos(f)*g,sin(f)*g,-e*d*cos(f)*g,0,g,0,d*g,0,c*g]);}),true);
  return w;
 };
 return {flock};
}

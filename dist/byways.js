// Byways of the small first island (Issue #21, D036, D037): places where one step, one turn or a roof overhead changes what
// is seen. Grid travel only. Everything stands on cells that were taken already, on the borders between cells or overhead,
// so no step that was possible is lost. Own seed: the older seeded layout keeps every position.
// The light comes from the south-west, so what is drawn as a shadow lies to the north-east.
export const SHADOW=Object.freeze([.47,-.35]);
// The cells this module needs to know by name; the island asks for some of them before anything is built.
export const BYWAYS=Object.freeze({cloister:[-2,-3],glasshouse:[-4,-3],tree:[-2,-13],hut:[2,-13],
 frames:[[-2.5,-1],[-4.5,-1],[-7.65,-1]],
 // The bend cut into the pinwheel hill, as the lines its rock faces follow (in cells; the rock lies to the left).
 cutting:[[[-4.5,-8.45],[-4.5,-9.5],[-5.55,-9.5]],[[-5.6,-10.5],[-3.5,-10.5],[-3.5,-9.5],[-2.45,-9.5]]],
 // The water of the terraces: corners the aqueduct stands on (in cells), the wheel at the end of the channel and, further off,
 // the bowl on four legs, the row of columns and the back lane of the hamlet.
 aqueduct:[[.5,-15.5],[1.5,-15.5],[2.5,-15.5],[2.5,-14.5],[2.5,-13.68]],wheel:[5.46,-12.74],bowl:[1,-10],columns:-17.5,lane:[0,-6],
 // Sides of road cells the rock takes, so no fence is set there.
 faced:['-4,-10>-3,-10','-4,-10>-4,-11','-4,-9>-5,-9','-5,-10>-5,-9','-5,-10>-5,-11','-3,-9>-3,-10']});
// How fast the wheel at the end of the channel turns, in radians a second.
export const WHEEL_RATE=.32;
// The shadow of the clouds at a spot of the ground, 0 to 1: broad patches about fifty metres wide that drift with the wind.
// With reduced motion the clock stands still, and so do they.
export const cloudShade=`float cloudShade(vec2 at,float clock){
 vec2 w=at*.031+clock*vec2(.062,-.041);
 float c=sin(w.x+1.3*sin(w.y*.83+.4))+sin(w.y*1.21-.9*sin(w.x*.61))+.45*sin((w.x+w.y)*2.1);
 return smoothstep(.35,1.45,c);
}`;
// The one shade that stays: under the great bowl, thrown to the north-east over road, sand and bench alike. Only what lies
// lower than the bowl is in it.
export const bowlShade=(x,z)=>`float bowlShade(vec3 p){
 return p.y<3.4?1.-smoothstep(3.1,4.5,length(p.xz-vec2(${(x+SHADOW[0]*2.4).toFixed(2)},${(z+SHADOW[1]*2.4).toFixed(2)}))):0.;
}`;
// What every byway is made with, here and further north: colours, leaves, climbers, and a row of random numbers of its own.
export function bywayKit({tri,branch,height,hex},seed){
 const rnd=(a,b)=>{seed=(1664525*seed+1013904223)>>>0;return a+(b-a)*seed/4294967296;};
 const {sin,cos,PI,min,hypot}=Math,blend=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t),tone=(c,t)=>c.map(v=>min(1,v*t));
 const LIME=hex('d5d0bf'),OLD=hex('b3b2a4'),SHADE=hex('6d7573'),MOSS=hex('93a285'),WOOD=hex('8c7b66'),PALE=hex('b9ab92'),CREAM=hex('ece4d0'),LEAF=[hex('7f9d78'),hex('93ae83'),hex('a9bd8b'),hex('6f8f77')],BRASS=hex('c3a56c');
 // A leaf is two triangles bent along its rib.
 const leaf=(x,y,z,yaw,pitch,l,w,c)=>{const dx=cos(yaw),dz=sin(yaw),m=[x+dx*l*.5*cos(pitch),y+sin(pitch)*l*.5,z+dz*l*.5*cos(pitch)],t=[x+dx*l*cos(pitch),y+sin(pitch)*l-l*.16,z+dz*l*cos(pitch)];tri([x,y,z],[m[0]-dz*w,m[1]-w*.2,m[2]+dx*w],t,c);tri([x,y,z],t,[m[0]+dz*w,m[1]-w*.2,m[2]-dx*w],tone(c,.94));};
 const spray=(x,y,z,n,l,w,up=.5)=>{for(let k=0;k<n;k++)leaf(x,y,z,k/n*PI*2+rnd(-.3,.3),up+rnd(-.35,.35),l*rnd(.7,1.15),w,LEAF[(rnd(0,4)|0)%4]);};
 const vine=(points,every=.34,size=.3)=>{for(let k=1;k<points.length;k++){const a=points[k-1],b=points[k],l=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);branch(a,b,.022,hex('7c8a68'));for(let s=0;s<l;s+=every){const t=s/l,p=a.map((v,q)=>v+(b[q]-v)*t+rnd(-.09,.09));for(let q=0;q<2;q++)leaf(...p,rnd(0,PI*2),rnd(-.5,.7),size*rnd(.7,1.3),size*.32,LEAF[(rnd(0,4)|0)%4]);}}};
 const ground=(x,z,lift=.035)=>[x,height(x,z)+lift,z];
 return {rnd,blend,tone,leaf,spray,vine,ground,LIME,OLD,SHADE,MOSS,WOOD,PALE,CREAM,LEAF,BRASS};
}
export function buildByways({box,cone,sphere,branch,quad,tri,height,hex,sceneryBatch,addBox,addCircle,cellCentre,CELL:C,hang,turn,fall}){
 const {rnd,blend,tone,leaf,spray,vine,ground,LIME,OLD,SHADE,MOSS,WOOD,PALE,CREAM,LEAF,BRASS}=bywayKit({tri,branch,height,hex},771203),{sin,cos,PI,min,max,hypot,abs}=Math;

 // 10, 11, 12. The glass house can be entered again: through the cloister in the east, and by a door in its north side.
 // The frame overhead lies on the floor as light and shade, some panes are clouded, and the plants are on their way out.
 {
  const [gx,gz]=cellCentre(...BYWAYS.glasshouse),zB=gz+C,x0=gx-1.5*C,x1=gx+1.5*C,z0=gz-C/2,z1=zB+C/2,zm=(z0+z1)/2,y=height(gx,zm),wall=3.4,ridge=5.8,FRAME=hex('eef0e6');
  // The floor: strips between the shadows of the rafters, cut again by the shadows of the ridge and the wall plate. No
  // two pieces lie on one another, so none can flicker.
  const lit=hex('e3dbc8'),dim=hex('c8c5b8'),skew=SHADOW[1]/SHADOW[0],xs=[],zs=[z0+.12];
  for(let x=x0+.7;x<x1-.5;x+=1.5)xs.push(x,x+.24);
  const lines=[z0+wall*SHADOW[1]+C*.42,z0+C*.31,z0+C*.62,z0+C*.86].filter(z=>z>z0+.3&&z<zm-.3).sort((a,b)=>a-b);for(const z of lines)zs.push(z-.05,z+.05);zs.push(zm-.35);
  const edge=[x0+.15,...xs,x1-.15],slide=z=>(z-gz)/skew*.32,at=(x,z,k)=>k===0||k===edge.length-1?x:min(x1-.15,max(x0+.15,x+slide(z)));
  for(let q=0;q+1<zs.length;q++)for(let k=0;k+1<edge.length;k++){
   const dark=k%2===1||q%2===1,steps=max(1,Math.ceil((edge[k+1]-edge[k])/.8));
   for(let s=0;s<steps;s++){const a=k+s/steps,b=k+(s+1)/steps,X=(u,z)=>{const i=Math.floor(u),t=u-i;return i>=edge.length-1?at(edge[i],z,i):at(edge[i],z,i)*(1-t)+at(edge[i+1],z,i+1)*t;};
    quad(ground(X(a,zs[q]),zs[q]),ground(X(a,zs[q+1]),zs[q+1]),ground(X(b,zs[q+1]),zs[q+1]),ground(X(b,zs[q]),zs[q]),dark?dim:lit);}
  }
  sceneryBatch(gx,gz,1.5*C+2,true);
  // The door in the north side.
  for(const s of [-1,1]){branch([gx+s*1.55,height(gx+s*1.55,z0)-.1,z0],[gx+s*1.55,y+2.7,z0],.06,FRAME);addCircle(gx+s*1.55,z0,.07,'byway-greenhouse-post');}
  branch([gx-1.55,y+2.7,z0],[gx+1.55,y+2.7,z0],.06,FRAME);box(gx,height(gx,z0)-.12,z0,3,.16,1.1,OLD);
  // Clouded panes, with the shapes of leaves pressed against them; between them the sea stays clear.
  const pane=(x,z,face,k)=>{const b=height(x,z)+.56,t=y+(k%3?2.5:2.95),milk=blend(hex('e4ebe4'),hex('cfdcd6'),(k%4)/4);quad([x-.42,b,z],[x+.42,b,z],[x+.42,t,z],[x-.42,t,z],milk);
   for(let q=0;q<3;q++){const u=x+rnd(-.26,.26),v=rnd(b+.1,t-.75),h=rnd(.35,.7),w=rnd(.05,.1),tilt=rnd(-.14,.14),c=blend(milk,LEAF[q],.42);for(const s of [-.012,.012])tri([u,v,z+s],[u+tilt-w,v+h*.6,z+s],[u+tilt*1.6,v+h,z+s],c),tri([u,v,z+s],[u+tilt+w,v+h*.6,z+s],[u+tilt*1.6,v+h,z+s],c);}void face;};
  for(let k=0,x=x0+.85;x<x1-.4;x+=.9,k++){const u=(x-x0)/C;if(u<1.02||u>2.55)pane(x,z1,-1,k);if(u>2.05&&k%5!==3)pane(x,z0,1,k+1);}
  // Broad leaves crowd the corners of the far row and lean out over the sill; a few of their children already stand outside.
  for(const [x,z,n,l] of [[x0+.7,z1-.7,11,1.7],[x1-.75,z1-.75,12,1.9],[gx-C*.5,z1-.6,9,1.4],[gx+C*.5,z1-.6,9,1.5],[x0+.7,zm+.5,8,1.2],[x1-.7,zm+.6,8,1.3]]){const b=height(x,z);branch([x,b,z],[x+.05,b+.9,z],.07,WOOD);spray(x,b+.9,z,n,l,.24,.7);spray(x,b+.55,z,n-3,l*.8,.2,.3);}
  for(const [x,z,s] of [[x1+.9,z1+.5,.8],[x1+1.2,zm+1.3,.6],[gx+2.6,z1+1,.7],[x0-.6,z1+.7,.6],[gx-2.4,z1+1.1,.5]])if(height(x,z)>.3){spray(x,height(x,z)+.05,z,8,1.1*s,.2*s,.75);}
  vine([[x1,height(x1,z1),z1+.1],[x1+.05,y+wall,z1],[x1-.3,y+wall+.9,z1-1.4],[x1-.1,y+ridge-.2,zm+.5],[x1+.1,y+ridge-1,zm+.1],[x1+.25,y+wall-.6,zm+.35]],.24,.34);
  vine([[x0,height(x0,z1),z1],[x0-.05,y+wall,z1-.1],[x0+.6,y+wall+1.3,z1-2.2],[x0+1.6,y+ridge-.3,zm+.6]],.26,.32);
  vine([[gx+C/2,height(gx+C/2,z1),z1],[gx+C/2,y+wall,z1],[gx+C/2-.9,y+wall+.05,z1+.06],[gx+C/2-1.7,y+wall-.7,z1+.12]],.24,.3);
  vine([[gx-1.55,y+2.7,z0],[gx-.4,y+2.75,z0-.06],[gx+.9,y+2.72,z0-.05],[gx+1.55,y+2.2,z0-.08]],.2,.26);
  sceneryBatch(gx,zm,hypot(1.5*C,C)+2.5);
 }

 // 01, 28. A short stone passage leads there from the road. It is dark in the middle, and steps sound twice.
 {
  const [x,z]=cellCentre(...BYWAYS.cloister),L=C/2-.15,W=2.05,T=.62,spring=2.15,N=9,M=8,floor=height(x,z);
  const inside=s=>blend(LIME,SHADE,sin(min(1,max(0,(s+L)/(2*L)))*PI)**.6),arch=(k,r)=>[-cos(k/M*PI)*r,spring+sin(k/M*PI)*r*.86];
  for(let n=0;n<N;n++){
   const a=-L+2*L*n/N,b=-L+2*L*(n+1)/N,c=inside((a+b)/2),opening=n%3===1;
   for(const s of [-1,1]){const w=z+s*W,o=z+s*(W+T);
    // Each side wall has three narrow windows.
    for(const [lo,hi] of opening?[[-.4,.95],[2.0,spring]]:[[-.4,spring]]){const rows=max(1,Math.round((hi-lo)/.4));for(let q=0;q<rows;q++){const u=lo+(hi-lo)*q/rows,v=lo+(hi-lo)*(q+1)/rows;quad([x+a,floor+u,w],[x+b,floor+u,w],[x+b,floor+v,w],[x+a,floor+v,w],tone(c,.95+.1*((n*7+q*5+(s>0?3:0))%4)/3));}}
    for(const [lo,hi] of opening?[[-1.1,.95],[2.0,spring+.55]]:[[-1.1,spring+.55]])quad([x+a,floor+lo,o],[x+b,floor+lo,o],[x+b,floor+hi,o],[x+a,floor+hi,o],n%2?LIME:tone(LIME,.95));
    if(opening){quad([x+a,floor+.95,w],[x+b,floor+.95,w],[x+b,floor+.95,o],[x+a,floor+.95,o],LIME);quad([x+a,floor+2,w],[x+b,floor+2,w],[x+b,floor+2,o],[x+a,floor+2,o],c);for(const e of [a,b])quad([x+e,floor+.95,w],[x+e,floor+2,w],[x+e,floor+2,o],[x+e,floor+.95,o],blend(c,LIME,.6));}
   }
   for(let k=0;k<M;k++){const [p,q]=arch(k,W),[r,t]=arch(k+1,W);quad([x+a,floor+q,z+p],[x+b,floor+q,z+p],[x+b,floor+t,z+r],[x+a,floor+t,z+r],tone(c,(n+k)%2?.93:.98));}
   // The back of the vault is a low roof the grass has taken.
   for(let k=0;k<4;k++){const u=-1+k/2,v=-1+(k+1)/2,h=t=>spring+.55+(1-t*t)*1.75,o=W+T+.12;quad([x+a,floor+h(u),z+u*o],[x+b,floor+h(u),z+u*o],[x+b,floor+h(v),z+v*o],[x+a,floor+h(v),z+v*o],blend(MOSS,LEAF[(n+k)%4],.35));}
  }
  // The two faces, a ring of wedge stones around each opening.
  for(const s of [-1,1]){const X=x+s*L,out=X+s*.13,o=W+T;
   for(let k=0;k<M;k++){const [p,q]=arch(k,W),[r,t]=arch(k+1,W),h=v=>spring+.55+(1-(v/o)**2)*1.75;quad([X,floor+q,z+p],[X,floor+t,z+r],[X,floor+h(r*o/W),z+r*o/W],[X,floor+h(p*o/W),z+p*o/W],LIME);
    const [p2,q2]=arch(k,W+.42),[r2,t2]=arch(k+1,W+.42),c=k%2?CREAM:OLD;quad([out,floor+q,z+p],[out,floor+t,z+r],[out,floor+t2,z+r2],[out,floor+q2,z+p2],c);quad([out,floor+q,z+p],[out,floor+t,z+r],[X,floor+t,z+r],[X,floor+q,z+p],tone(c,.86));}
   for(const e of [-1,1]){quad([X,floor-1,z+e*W],[X,floor+spring+.01,z+e*W],[X,floor+spring+.55,z+e*o],[X,floor-1,z+e*o],LIME);box(out-s*.06,floor-.5,z+e*(W+.24),.2,spring+.5,.5,e>0?CREAM:OLD);}
  }
  for(let k=0;k<26;k++){const u=rnd(-L,L),v=rnd(-1,1)*(W+T),h=floor+spring+.55+(1-(v/(W+T))**2)*1.75;spray(x+u,h-.03,z+v,4,rnd(.25,.6),.05,1);}
  vine([[x+L+.16,floor+4.2,z-1.2],[x+L+.22,floor+3.3,z-2.2],[x+L+.2,floor+1.9,z-2.5],[x+L+.2,floor+.8,z-2.35]],.2,.24);
  vine([[x-L*.3,floor+3,z-W-T-.08],[x-L*.35,floor+1.9,z-W-T-.1],[x-L*.2,floor+.9,z-W-T-.08]],.2,.24);
  for(const s of [-1,1])addBox(x,z+s*(W+T/2),L,T/2,'byway-cloister');
  sceneryBatch(x,z,L+4);
  for(let n=0;n<8;n++)for(let k=0;k<4;k++){const a=-L+2*L*n/8+.03,b=-L+2*L*(n+1)/8-.03,u=-W+W*k/2+.03,v=-W+W*(k+1)/2-.03,c=tone(inside((a+b)/2),.98+rnd(-.05,.06));quad(ground(x+a,z+u),ground(x+a,z+v),ground(x+b,z+v),ground(x+b,z+u),c);}
  sceneryBatch(x,z,L+2,true);
 }

 // 04. The bend cut into the pinwheel hill: two turns between layered rock, and then the whole north lies open.
 {
  const strata=['c9c3b2','b7b6a9','d3cbb8','a9ada4','c2b9a9','bfc0b2'].map(hex);
  const rough=(a,b)=>{const s=sin(a*1.7+b*2.3)*.5+sin(a*.63-b*1.9+1.2)*.35+sin(a*3.1+b*.8)*.15;return s;};
  for(const line of BYWAYS.cutting){
   const pts=line.map(([i,j])=>cellCentre(i,j)),run=[];
   // Points along the face, half a pace apart, each with the way into the rock (to the left of the walk along the line).
   for(let k=0;k+1<pts.length;k++){const [a,b]=[pts[k],pts[k+1]],l=hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(l/.85),dir=[(b[0]-a[0])/l,(b[1]-a[1])/l];for(let s=k?1:0;s<=n;s++){let nx=dir[1],nz=-dir[0];if(s===n&&k+2<pts.length){const c=pts[k+2],m=hypot(c[0]-b[0],c[1]-b[1]);nx+=(c[1]-b[1])/m;nz-=(c[0]-b[0])/m;}run.push([a[0]+dir[0]*l*s/n,a[1]+dir[1]*l*s/n,nx,nz]);}}
   const R=run.length-1,profile=[[0,-.6],[.0,.12],[.06,.27],[.02,.42],[.14,.58],[.12,.74],[.3,.9],[.75,1],[1.7,1.03],[2.7,.86],[3.3,.4],[3.7,-.1]];
   const grid=run.map(([x,z,nx,nz],s)=>{const base=height(x-nx*.5,z-nz*.5),ends=min(1,.42+min(s,R-s)*.2),top=(4.9+.7*rough(x*.4,z*.4))*ends;
    return profile.map(([r,h],k)=>{const wob=k>0&&k<9?.34*rough(x*.9+z*.7,h*7+k):0,q=-.18+r*ends+wob*.55,X=x+nx*q,Z=z+nz*q;return [X,k===0?height(X,Z)-.6:k>=profile.length-1?height(X,Z)-.5:max(base+top*h+(k>5?.25*rough(x*1.3,z*1.3+k):0),k>8?height(X,Z)-.3:-9),Z];});});
   for(let s=0;s<R;s++)for(let k=0;k+1<profile.length;k++){const c=k>=6?blend(MOSS,LEAF[(s+k)%4],.4):tone(strata[k%6],1+.05*rough(s*2.1,k*3.3));quad(grid[s][k],grid[s+1][k],grid[s+1][k+1],grid[s][k+1],c);}
   for(const s of [0,R])for(let k=1;k+2<profile.length;k++)tri(grid[s][0],grid[s][k],grid[s][k+1],strata[k%6]);
   for(let s=1;s<R;s++)if(s%2){const p=grid[s][7];spray(p[0],p[1]-.05,p[2],5,rnd(.35,.8),.06,.9);if(s%4===1){const q=grid[s][6];vine([[q[0],q[1],q[2]],[q[0]-run[s][2]*.16,q[1]-rnd(.6,1.2),q[2]-run[s][3]*.16]],.2,.2);}}
   // The rock is as solid as it looks: a row of short blocks behind the face.
   for(let k=0;k+1<pts.length;k++){const [a,b]=[pts[k],pts[k+1]],along=abs(a[0]-b[0])>abs(a[1]-b[1]),dir=along?Math.sign(b[0]-a[0]):Math.sign(b[1]-a[1]),mx=(a[0]+b[0])/2+(along?0:dir*1.3),mz=(a[1]+b[1])/2+(along?-dir*1.3:0);addBox(mx,mz,along?abs(b[0]-a[0])/2:1.15,along?1.15:abs(b[1]-a[1])/2,'byway-cutting');}
  }
  const [cx,cz]=cellCentre(-4,-10);sceneryBatch(cx,cz,17);
 }

 // 15, 29, 30. A roof on the way over the terraces: seen from below, then stood under. Small vessels hang from its eaves and
 // sound when the air moves; someone left a flask, a folded blanket and an open map.
 {
  const [x,z]=cellCentre(...BYWAYS.hut),y=height(x,z),E=3.05,O=3.75,eave=2.95;
  for(const a of [-1,1])for(const b of [-1,1]){const X=x+a*E,Z=z+b*E;box(X,height(X,Z)-.3,Z,.42,.55,.42,OLD);branch([X,height(X,Z)+.2,Z],[X,y+eave+.1,Z],.11,WOOD);branch([X,y+eave-.75,Z],[X-a*.8,y+eave,Z],.05,WOOD);branch([X,y+eave-.75,Z],[X,y+eave,Z-b*.8],.05,WOOD);addCircle(X,Z,.16,'byway-hut-post');}
  for(const s of [-1,1]){branch([x-E,y+eave,z+s*E],[x+E,y+eave,z+s*E],.09,PALE);branch([x+s*E,y+eave,z-E],[x+s*E,y+eave,z+E],.09,PALE);}
  // Four courses of thatch, each a little steeper and paler than the one below.
  const ring=[[O,eave-.12],[O*.76,eave+.62],[O*.5,eave+1.42],[O*.24,eave+2.35],[.14,eave+3]],thatch=['b4a37e','bfae88','cabb97','d3c6a5'].map(hex);
  for(let k=0;k<4;k++){const [r,h]=ring[k],[q,t]=ring[k+1],R=r+.14;for(let s=0;s<4;s++){const u=[[-1,-1],[1,-1],[1,1],[-1,1]],[a,b]=[u[s],u[(s+1)%4]];for(let n=0;n<6;n++){const f=n/6,g=(n+1)/6,m=(p,e)=>p[0]+(b[0]-p[0])*e,l=(p,e)=>p[1]+(b[1]-p[1])*e;quad([x+m(a,f)*R,y+h,z+l(a,f)*R],[x+m(a,g)*R,y+h,z+l(a,g)*R],[x+m(a,g)*q,y+t,z+l(a,g)*q],[x+m(a,f)*q,y+t,z+l(a,f)*q],tone(thatch[k],n%2?1:.95));}
    quad([x+a[0]*R,y+h,z+a[1]*R],[x+b[0]*R,y+h,z+b[1]*R],[x+b[0]*r*.9,y+h+.1,z+b[1]*r*.9],[x+a[0]*r*.9,y+h+.1,z+a[1]*r*.9],tone(thatch[k],.72));}}
  // Seen from within: the dark underside of the roof.
  for(const [a,b] of [[[-1,-1],[1,-1]],[[1,-1],[1,1]],[[1,1],[-1,1]],[[-1,1],[-1,-1]]])tri([x+a[0]*O*.93,y+eave-.02,z+a[1]*O*.93],[x+b[0]*O*.93,y+eave-.02,z+b[1]*O*.93],[x,y+eave+2.5,z],hex('8d8069'));
  cone(x,y+eave+2.9,z,.22,.05,.6,BRASS,8);
  // The bench along the north side and what was left on it.
  const bz=z-E+.45,by=y+.46;box(x,by,bz,4.7,.09,.62,PALE);for(const s of [-2,0,2])box(x+s,y-.1,bz,.14,.58,.5,WOOD);addBox(x,bz,2.4,.32,'byway-bench');
  cone(x+1.75,by+.09,bz,.1,.1,.3,hex('8fa9ad'),10);cone(x+1.75,by+.39,bz,.075,.065,.11,CREAM,10);
  for(let k=0;k<3;k++)box(x-1.7,by+.09+k*.085,bz+.02,.72-k*.03,.08,.46-k*.02,[hex('c58f86'),CREAM,hex('9db2b8')][k]);
  {const c=[hex('eee5cc'),hex('dfe3cf')];for(let k=0;k<4;k++){const a=x-.15+k*.22,h=k%2?.03:0,g=k%2?0:.03;quad([a,by+.1+h,bz-.2],[a,by+.1+h,bz+.22],[a+.22,by+.1+g,bz+.22],[a+.22,by+.1+g,bz-.2],c[k%2]);}branch([x-.05,by+.135,bz+.1],[x+.6,by+.135,bz-.1],.008,hex('b0776d'));sphere(x+.62,by+.13,bz-.02,.05,.035,.05,OLD,6,3);}
  sceneryBatch(x,z,O+4);
  // Six vessels on cords, none of them over the way through.
  for(const [a,b,k] of [[-2.1,3.0,0],[-1.45,3.0,1],[1.5,3.0,2],[2.2,3.0,3],[-3.0,-1.9,4],[3.0,1.9,5]]){
   const r=.13+.03*(k%3),l=.34+.12*((k*2)%3),c=[hex('9fc0c4'),hex('e4d9bd'),hex('d1a69c'),hex('b7c7a6')][k%4];
   branch([0,0,0],[0,-l,0],.008,WOOD);cone(0,-l-r*1.5,0,r,r*.45,r*1.5,c,10);branch([0,-l-r,0],[0,-l-r*2.6,0],.006,WOOD);quad([-.05,-l-r*2.6,0],[.05,-l-r*2.6,0],[.045,-l-r*2.6-.2,0],[-.045,-l-r*2.6-.2,0],CREAM);
   hang(x+a,y+eave-.08,z+b,k*1.7,1);}
 }

 // 19. One tree in the far meadow, bent by the wind, with a low wall of stones on the side the weather comes from. The old
 // pale stone it shares its ground with gives it a size.
 {
  const [mx,mz]=cellCentre(...BYWAYS.tree),x=mx+1.35,z=mz-1.2,y=height(x,z),bark=hex('8b8272'),bough=[[x,y-.3,z],[x+.12,y+1.5,z],[x+.45,y+2.9,z-.1],[x+1.0,y+4.2,z-.2]];
  for(let k=1;k<bough.length;k++)branch(bough[k-1],bough[k],.36-.075*k,bark);
  for(let k=0;k<5;k++){const a=k/5*PI*2;branch([x+cos(a)*.1,y+.5,z+sin(a)*.1],[x+cos(a)*.75,y-.15,z+sin(a)*.75],.11,bark);}
  const crown=[[2.4,5.5,-.3,1.9],[.5,5.9,.7,1.7],[1.1,6.9,-.6,1.75],[-.6,5.2,-.7,1.3],[3.5,6.2,.3,1.35],[2.3,7.2,.4,1.4]];
  for(const [a,h,b,r] of crown){branch(bough[3],[x+a*.8,y+h-.5,z+b*.8],.085,bark);const c=blend(hex('84a184'),hex('a7ba8d'),(h-5)/2.4);sphere(x+a,y+h,z+b,r,r*.62,r*.92,c,9,5);sphere(x+a+.3,y+h+r*.32,z+b-.2,r*.72,r*.42,r*.7,tone(c,1.07),8,4);
   for(let k=0;k<16;k++){const q=rnd(0,PI*2),u=rnd(-.5,.6);leaf(x+a+cos(q)*r*.86,y+h+u*r*.6,z+b+sin(q)*r*.8,q,rnd(-.3,.4),.42,.12,LEAF[k%4]);}}
  addCircle(x,z,.34,'byway-tree');
  for(let k=0;k<15;k++){const a=PI*.62+k/14*PI*.95,X=mx+cos(a)*2.75,Z=mz+sin(a)*2.75;for(let q=0;q<3;q++)sphere(X+rnd(-.12,.12),height(X,Z)+.12+q*.23,Z+rnd(-.1,.1),.36-.05*q,.16,.3-.03*q,[OLD,LIME,hex('a6aca3')][(k+q)%3],6,3);}
  sceneryBatch(mx,mz,9);
  // Its shade, thrown over the grass to the north-east.
  for(const [a,h,b,r] of crown){void h;const X=x+a*.8+1.6,Z=z+b-1.3;for(let k=0;k<9;k++){const p=k/9*PI*2,q=(k+1)/9*PI*2;if(r>1.6)tri(ground(X,Z,.03),ground(X+cos(p)*r*.8,Z+sin(p)*r*.55,.03),ground(X+cos(q)*r*.8,Z+sin(q)*r*.55,.03),hex('93a488'));}break;}
  sceneryBatch(mx,mz,6,true);
 }

 // 02, 25. Three frames on the sandbar stand one inside the other from the shore, and come apart as you walk; the last is
 // a window left open on the sea.
 {
  const [a,b,c]=BYWAYS.frames.map(([i,j])=>cellCentre(i,j)),post=(x,z,h,w,col)=>{const y=height(x,z);box(x,y-.7,z,w,h+.7+max(0,.2-y),w,col);addCircle(x,z,w*.6,'byway-frame');};
  {const [x,z]=a,H=3.5,y=height(x,z);for(const s of [-1,1]){post(x,z+s*2.35,H,.5,LIME);box(x,height(x,z+s*2.35)-.6,z+s*2.35,.86,.85,.86,OLD);}box(x,y+H,z,.62,.52,6.1,LIME);box(x,y+H+.52,z,.8,.14,6.5,CREAM);for(let k=0;k<7;k++)box(x+.33,y+H+.13,z-2.4+k*.8,.05,.26,.26,k%2?hex('a9c0c0'):hex('cfa9a0'));sceneryBatch(x,z,7);}
  {const [x,z]=b,H=3.3,y=height(x,z);for(const s of [-1,1]){const Z=z+s*2.3,g=height(x,Z);branch([x-.1*s,g-.6,Z],[x+.12*s,y+H+.35,Z-s*.18],.17,WOOD);branch([x+.12,g-.5,Z+s*.35],[x,y+1.7,Z],.08,WOOD);addCircle(x,Z,.2,'byway-frame');}
   branch([x,y+H,z-2.95],[x+.1,y+H+.14,z+2.9],.15,WOOD);for(const s of [-1,1])for(let k=0;k<4;k++)branch([x-.2,y+H-.17+k*.09,z+s*2.12-.12],[x+.22,y+H-.12+k*.09,z+s*2.12+.14],.028,CREAM);
   for(const [q,l,c2] of [[1.35,.75,hex('9fc3c0')],[1.72,1.05,hex('c7d5c4')],[-1.55,.9,hex('a8bccb')]]){branch([x+.04,y+H,z+q],[x+.04,y+H-l,z+q],.012,CREAM);sphere(x+.04,y+H-l-.17,z+q,.17,.17,.17,c2,9,6);}sceneryBatch(x,z,7);}
  {const [x,z]=c,H=3.3,y=max(.35,height(x,z)),white=hex('f0efe6'),blue=hex('9db8c2'),W=2.0;for(const s of [-1,1]){box(x,min(-.6,height(x,z)-.4),z+s*W,.2,H+y+.6,.2,white);addCircle(x,z+s*W,.16,'byway-frame');}
   box(x,y+H-.2,z,.2,.2,2*W+.2,white);box(x,y+.5,z,.34,.14,2*W+.5,white);box(x,y+2.35,z,.07,.07,2*W,white);box(x,y+.6,z,.07,H-.7,.07,white);
   for(const s of [-1,1]){const d=[.93,s*.36],p=(u,h)=>[x+.1+d[0]*u*1.75,y+h,z+s*(W+.1)+d[1]*u*1.75];quad(p(0,.65),p(1,.65),p(1,3.05),p(0,3.05),blue);for(let k=0;k<9;k++)quad(p(.1,.85+k*.24),p(.9,.85+k*.24),p(.9,.93+k*.24),p(.1,.93+k*.24).map((v,q)=>q===0?v+.01:v),hex('b9cdd2'));}
   {const q=z-1.1,h=y+.64;cone(x,h,q,.1,.15,.22,hex('c58f86'),9);spray(x,h+.24,q,7,.34,.07,.9);sphere(x,h+.55,q,.07,.07,.07,CREAM,6,4);}
   sceneryBatch(x,z,7);}
 }

 // Water that lies on the ground as a ribbon, a little above it, and the stones that hold it.
 const WATER=hex('a8c8c9'),FOAM=hex('e2ece8'),WET=hex('8f9c97'),ribbon=(pts,w,lift=.07,c=WATER)=>{for(let k=1;k<pts.length;k++){const [a,b]=[pts[k-1],pts[k]],l=hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l*w/2,nz=(b[0]-a[0])/l*w/2,n=max(1,Math.round(l/.7));for(let q=0;q<n;q++){const u=[0,1].map(t=>{const e=(q+t)/n,x=a[0]+(b[0]-a[0])*e,z=a[1]+(b[1]-a[1])*e;return [ground(x+nx,z+nz,lift),ground(x-nx,z-nz,lift)];});quad(u[0][0],u[0][1],u[1][1],u[1][0],c);}}};
 // Falling water: a still sheet, and light streaks that slide down before it. A streak that leaves the foot goes on under the ground.
 const cascade=(x,z,top,foot,w,r,alongX=true,speed=2.1)=>{const at=(u,y,o)=>alongX?[x+u,y,z+o]:[x+o,y,z+u];for(const o of [-.03,.03])quad(at(-w/2,top,o),at(w/2,top,o),at(w*.42,foot,o),at(-w*.42,foot,o),o>0?WATER:tone(WATER,1.04));
  sceneryBatch(x,z,r);const P=.52,rows=Math.ceil((top-foot)/P),streaks=[0,1,2,3].map(q=>[(-.38+q*.25+rnd(-.05,.05))*w,((q*7)%4)*P/4,rnd(.16,.3)]);for(let k=0;k<=rows;k++)for(const [u,late,h] of streaks){const y=-k*P-late;for(const o of [-.06,.06])quad(alongX?[u,y,o]:[o,y,u],alongX?[u+.045,y,o]:[o,y,u+.045],alongX?[u+.03,y-h,o]:[o,y-h,u+.03],alongX?[u+.01,y-h,o]:[o,y-h,u+.01],FOAM);}
  fall(x,top,z,P,speed,rows*P+1);};

 // 05. The water of the terraces comes from a spring under the old tree on the headland, high over the road on five piers. The
 // road goes under it twice, first southwards and then to the east, and there it drips.
 {
  const at=BYWAYS.aqueduct.map(([i,j])=>cellCentre(i,j)),BED=[8.72,8.58,8.44,8.3,8.16],H=.5,T=.52,rise=2.15,N=12,stone=[LIME,tone(LIME,.95),OLD,tone(LIME,1.03)];
  for(let k=0;k<at.length;k++){
   const [x,z]=at[k],y=height(x,z),spring=BED[k]-.62-rise;
   // A pier: a broad foot, four courses that grow narrower, a ledge where the arches begin.
   box(x,y-.7,z,1.5,1.05,1.5,OLD);const h=max(.3,spring-y-.35),rows=max(1,Math.round(h/.95));for(let q=0;q<rows;q++)box(x,y+.35+h*q/rows,z,1.04-.0*q,h/rows-.05,1.04,stone[(q+k)%4]),box(x,y+.35+h*(q+1)/rows-.05,z,.98,.05,.98,SHADE);
   box(x,spring,z,1.3,.17,1.3,CREAM);box(x,spring+.17,z,1.04,BED[k]-spring-.17,1.04,stone[k%4]);addBox(x,z,.52,.52,'byway-aqueduct');
   for(let q=0;q<4;q++){const a=rnd(0,PI*2);spray(x+cos(a)*.78,y+rnd(.0,.12)+.3,z+sin(a)*.78,5,rnd(.35,.6),.07,.7);}
  }
  sceneryBatch(...at[2],18);
  for(let k=0;k+1<at.length;k++){
   const [a,b]=[at[k],at[k+1]],l=hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,bed=u=>BED[k]+(BED[k+1]-BED[k])*u/l,P=(u,y,v)=>[a[0]+dx*u-dz*v,y,a[1]+dz*u+dx*v],w=l/2-H;
   const arc=(t,g=0)=>{const q=t/N*PI;return [l/2-cos(q)*(w+g),bed(l/2)-.62-rise+sin(q)*(rise+g)];};
   for(let t=0;t<N;t++){const [u,p]=arc(t),[v,q]=arc(t+1);quad(P(u,p,-T),P(v,q,-T),P(v,q,T),P(u,p,T),tone(SHADE,1.16+.14*sin(t/N*PI)));
    for(const s of [-1,1]){quad(P(u,p,s*T),P(v,q,s*T),P(v,bed(v),s*T),P(u,bed(u),s*T),stone[(t*3+k+(s>0?1:0))%4]);const [u2,p2]=arc(t,.34),[v2,q2]=arc(t+1,.34),o=s*(T+.05);quad(P(u,p,o),P(v,q,o),P(v2,q2,o),P(u2,p2,o),t%2?CREAM:OLD);quad(P(u,p,s*T),P(v,q,s*T),P(v,q,o),P(u,p,o),tone(CREAM,.86));}}
   // The channel on top: a ledge, two low walls and the water between them.
   const strip=(v0,v1,lo,hi,c)=>{const n=6;for(let q=0;q<n;q++){const u=l*q/n,v=l*(q+1)/n;for(const s of [v0,v1])quad(P(u,bed(u)+lo,s),P(v,bed(v)+lo,s),P(v,bed(v)+hi,s),P(u,bed(u)+hi,s),tone(c,q%2?1:.96));quad(P(u,bed(u)+hi,v0),P(v,bed(v)+hi,v0),P(v,bed(v)+hi,v1),P(u,bed(u)+hi,v1),c);quad(P(u,bed(u)+lo,v0),P(v,bed(v)+lo,v0),P(v,bed(v)+lo,v1),P(u,bed(u)+lo,v1),tone(c,.8));}};
   strip(-T-.14,T+.14,0,.13,CREAM);for(const s of [-1,1])strip(s*T-(s>0?.2:0),s*T+(s<0?.2:0),.13,.52,LIME);quad(P(0,bed(0)+.34,-T+.2),P(l,bed(l)+.34,-T+.2),P(l,bed(l)+.34,T-.2),P(0,bed(0)+.34,T-.2),WATER);
   // Where it leaks the stone is dark and small ferns have taken hold.
   for(const [u,s,h] of [[l*.24,1,1.5],[l*.79,-1,1.9],[l*.63,1,.9]]){const o=s*(T+.012),foot=arc(N*(u-H)/(l-2*H))[1]+.4,y=bed(u);quad(P(u-.16,y,o),P(u+.2,y,o),P(u+.09,max(foot,y-h),o),P(u-.03,max(foot,y-h),o),WET);const e=P(u,y+.05,s*(T+.16));spray(...e,6,.42,.06,.1);}
   for(let q=0;q<7;q++){const e=P(rnd(.6,l-.6),bed(l/2)+.5,(q%2?1:-1)*(T-.08));spray(...e,4,rnd(.2,.42),.05,.9);}
   sceneryBatch((a[0]+b[0])/2,(a[1]+b[1])/2,l/2+5);
   // Drops: they gather on the ledge beside the way under the arch and let go, one after another.
   if(k===1||k===2)for(const [u,s] of [[l*.24,1],[l*.79,-1]]){const [x,,z]=P(u,0,s*(T+.17)),g=1.15,n=Math.ceil((bed(u)-height(x,z))/g);for(let q=0;q<=n;q++){const y=-q*g-(q%2)*.4;for(const [p,o] of [[.018,0],[0,.018]])tri([-p,y-.13,-o],[p,y-.13,o],[0,y,0],FOAM);}fall(x,bed(u),z,2*g,3.1,n*g+2);for(let q=0;q<7;q++){const c=q/7*PI*2,e=(q+1)/7*PI*2;tri(ground(x,z,.03),ground(x+cos(c)*.36,z+sin(c)*.3,.03),ground(x+cos(e)*.36,z+sin(e)*.3,.03),blend(WATER,WET,.35));}sceneryBatch(x,z,1,true);}
  }
  // At the turn the water rests in a stone box.
  {const [x,z]=at[2],y=BED[2];box(x,y+.02,z,1.72,.62,1.72,LIME);box(x,y+.64,z,1.5,.03,1.5,WATER);for(const s of [-1,1]){box(x+s*.8,y+.6,z,.2,.18,1.8,CREAM);box(x,y+.6,z+s*.8,1.8,.18,.2,CREAM);}sceneryBatch(x,z,3);}
  // The spring: mossy boulders, and water that wells up between them.
  {const [x,z]=at[0],sx=x-2.3,sz=z-1.15,y=height(sx,sz);for(const [a,b,h,q] of [[-.7,-.5,.75,.8],[.35,-.8,.6,.75],[-.55,.55,.55,.7],[.1,.1,.85,.62],[.75,.5,.3,.55]])sphere(sx+a,y+h*.55,sz+b,q,h*.8,q*.9,blend(OLD,MOSS,.25+.1*q),7,4);
   branch([sx+.2,BED[0]+.42,sz+.1],[x-.4,BED[0]+.36,z-.1],.3,LIME);quad([sx+.1,BED[0]+.74,sz-.1],[sx+.2,BED[0]+.74,sz+.35],[x-.3,BED[0]+.67,z+.1],[x-.35,BED[0]+.67,z-.3],WATER);for(let q=0;q<6;q++)spray(sx+rnd(-.9,.7),y+rnd(.5,1),sz+rnd(-.7,.7),5,rnd(.35,.6),.06,.7);sceneryBatch(x-1,z-.6,4);}
  // The end: it falls into a trough, and a stone gutter takes it over the crest of the road to the old channel.
  {const [x,z]=at[4],y=height(x,z),bz=z+1.15,top=5.92,W=.62;box(x,BED[4]+.13,z+.72,.72,.12,.5,CREAM);quad([x-.25,BED[4]+.34,z],[x+.25,BED[4]+.34,z],[x+.25,BED[4]+.3,z+1.0],[x-.25,BED[4]+.3,z+1.0],WATER);
   box(x,y-.5,bz,1.5,top-y+.32,1.2,OLD);quad([x-.6,top-.1,bz-.45],[x+.6,top-.1,bz-.45],[x+.6,top-.1,bz+.45],[x-.6,top-.1,bz+.45],WATER);for(const s of [-1,1]){box(x+s*.68,top-.2,bz,.16,.26,1.24,CREAM);box(x,top-.2,bz+s*.54,1.5,.26,.16,CREAM);}
   for(let q=0;q<5;q++)spray(x+rnd(-.9,.9),height(x,bz)+.2,bz+(q%2?.75:-.75),6,rnd(.4,.7),.07,.6);
   addBox(x,bz,.75,.62,'byway-trough');cascade(x,z+1.02,BED[4]+.3,top-.12,.5,4);
   // The gutter: level, so it stands clear of the slope at both ends and lies flush where the road goes over it.
   const g=(e)=>max(5.62-.1*(e-bz)/6,0),z1=z+7.35;for(let q=0;q<10;q++){const a=bz+.5+(z1-bz-.5)*q/10,b=bz+.5+(z1-bz-.5)*(q+1)/10,m=(a+b)/2,h=max(g(m),...[a,m,b].map(e=>height(x,e)+.05));for(const s of [-1,1])box(x+s*W*.42,h-.75,m,.16,.79,b-a,q%2?LIME:tone(LIME,.94));box(x,h-.75,m,W*.68,.75,b-a,WATER);}
   sceneryBatch(x,z+4,6.5);}
 }

 // 14. Where the channel leaves the terraces it turns a wheel. A plank leads over the race beside it to a washing place.
 {
  const [x,z]=cellCentre(...BYWAYS.wheel),R=1.42,y=height(x,z)+R+.1,W=.46,wood=hex('9a8468'),dark=hex('7c6a55'),race=[[46.9,-65.73],[48.4,-65.6],[50.4,-65.3],[52,-64.6],[53.6,-64.1],[55,-62.4],[55.5,-60.3],[55.6,-56.2]];
  ribbon(race,.72);sceneryBatch(51,-61.5,9,true);
  for(let k=1;k<race.length-1;k++)for(const s of [-1,1]){const [a,b]=[race[k],race[k+1]],l=hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l;for(let q=0;q<3;q++){const t=(q+.5)/3,X=a[0]+(b[0]-a[0])*t+nx*s*rnd(.46,.6),Z=a[1]+(b[1]-a[1])*t+nz*s*rnd(.46,.6);if(abs(X-53)<1.1)continue;sphere(X,height(X,Z)+.05,Z,rnd(.2,.32),.15,rnd(.18,.28),[OLD,LIME,hex('a6aca3')][(q+k)%3],6,3);if(q===1&&k%2)spray(X+nx*s*.3,height(X,Z),Z+nz*s*.3,6,rnd(.4,.7),.06,.9);}}
  // Frame, axle and the stones it rests on.
  for(const s of [-1,1]){const Z=z+s*(W+.34);for(const e of [-1,1])branch([x+e*1.05,height(x+e*1.05,Z)-.3,Z],[x,y+.1,Z],.085,wood);branch([x-.62,y-.62,Z],[x+.62,y-.62,Z],.06,wood);box(x,y-.02,Z,.34,.24,.22,dark);box(x,height(x,Z)-.4,Z,2.6,.52,.4,OLD);}
  addBox(x,z,1.3,W+.5,'byway-wheel');
  branch([x,y+.1,z-W-.6],[x,y+.1,z+W+.6],.075,dark);
  // The washing place: flat stones at the water, a tub, a folded cloth and one hung over the rail.
  {const bx=51.1,bz=-62.9,q=height(bx,bz);for(const [a,b,w,d] of [[0,0,1.5,.9],[-1.2,.35,.8,.8],[1.0,.7,.7,.75]])box(bx+a,height(bx+a,bz+b)-.25,bz+b,w,.36,d,LIME);cone(bx+.3,q+.11,bz,.34,.4,.34,wood,11);cone(bx+.3,q+.36,bz,.35,.35,.02,WATER,11);cone(bx+.3,q+.2,bz,.385,.395,.05,dark,11);box(bx-.4,q+.11,bz+.05,.46,.1,.32,CREAM);box(bx-.4,q+.21,bz+.05,.42,.08,.28,hex('9db2b8'));
   for(const e of [-1,1])branch([bx+e*1.25-.2,height(bx+e*1.25-.2,bz+1.25)-.2,bz+1.25],[bx+e*1.25-.2,q+1.25,bz+1.25],.05,wood);branch([bx-1.6,q+1.2,bz+1.25],[bx+1.2,q+1.2,bz+1.25],.035,wood);for(const [u,w,h,c] of [[-1.0,.62,.72,hex('d3a9a1')],[-.1,.8,.6,CREAM]])for(const o of [-.05,.05])quad([bx+u,q+1.23,bz+1.25],[bx+u+w,q+1.23,bz+1.25],[bx+u+w-.03,q+1.23-h,bz+1.25+o*1.6],[bx+u+.02,q+1.23-h+.05,bz+1.25+o*1.6],c);}
  // The plank bridge on the way along the shore.
  {const pz=-64.28,h=max(...[-1,0,1].map(e=>height(53,pz+e)))+.09;for(let q=0;q<5;q++)box(52.25+q*.375,h-.05,pz,.34,.09,2.5,tone(wood,1.05+.06*(q%2)));for(const e of [-1,1])box(53,h-.3,pz+e*1.05,1.95,.26,.22,OLD);}
  sceneryBatch(51,-62,9.5);
  // The wheel itself: two rims, eight arms, sixteen paddles.
  const K=16,p=(k,r)=>[cos(k/K*PI*2)*r,sin(k/K*PI*2)*r];
  for(const s of [-1,1]){for(let k=0;k<K;k++){const [a,b]=p(k,R-.06),[c,d]=p(k+1,R-.06),[e,f]=p(k,R-.27),[g,h]=p(k+1,R-.27);quad([a,b,s*W],[c,d,s*W],[g,h,s*W],[e,f,s*W],k%2?wood:tone(wood,1.08));}for(let k=0;k<K;k+=2){const [a,b]=p(k,R-.2);branch([0,0,s*W],[a,b,s*W],.045,wood);}}
  for(let k=0;k<K;k++){const [a,b]=p(k+.5,R),[c,d]=p(k+.5,R-.42);for(const o of [0,.03])quad([a+o,b,-W],[a+o,b,W],[c+o,d,W],[c+o,d,-W],tone(dark,1.1));}
  for(const s of [-1,1])for(let k=0;k<8;k++){const [a,b]=p(k*2,.22),[c,d]=p(k*2+2,.22);tri([0,0,s*(W+.05)],[a,b,s*(W+.05)],[c,d,s*(W+.05)],dark);}
  turn(x,y+.1,z,2,WHEEL_RATE);
 }

 // 17. A bowl on four legs, wide as a room. From the terraces it is a white line above the shore; on the shore road one walks
 // between its legs, under blue rings, and there is a bench with the sea behind it.
 {
  const [x,z]=cellCentre(...BYWAYS.bowl),R=4.3,low=3.86,rim=5.42,glaze=hex('dfe8e4'),blue=hex('7f9cb0'),deep=hex('5f7f98'),S=26,prof=[[0,0],[.16,.004],[.34,.05],[.52,.16],[.68,.32],[.82,.54],[.93,.8],[1,1]],Y=h=>low+(rim-low)*h,ring=(k,r)=>[x+cos(k/S*PI*2)*r*R,z+sin(k/S*PI*2)*r*R];
  const paint=(q,k)=>q===0?deep:q===2?blue:q===4?(k%2?blue:glaze):q===6?deep:glaze;
  for(let q=0;q+1<prof.length;q++)for(let k=0;k<S;k++){const [r,h]=prof[q],[t,g]=prof[q+1],a=ring(k,r),b=ring(k+1,r),c=ring(k+1,t),d=ring(k,t);quad([a[0],Y(h),a[1]],[b[0],Y(h),b[1]],[c[0],Y(g),c[1]],[d[0],Y(g),d[1]],tone(paint(q,k),.96));if(q>4)quad([a[0],Y(h)+.14,a[1]],[b[0],Y(h)+.14,b[1]],[c[0],Y(g)+.02,c[1]],[d[0],Y(g)+.02,d[1]],tone(glaze,1.03));}
  // The lip, once broken and mended with brass.
  for(let k=0;k<S;k++){const a=ring(k,1),b=ring(k+1,1),c=ring(k+1,.955),d=ring(k,.955);quad([a[0],rim+.03,a[1]],[b[0],rim+.03,b[1]],[c[0],rim+.03,c[1]],[d[0],rim+.03,d[1]],k===6||k===7?BRASS:CREAM);}
  {let last=null;for(const [q,k] of [[7,6.6],[6,6.9],[5,6.4],[4,7.1],[3,6.8]]){const [r,h]=prof[q],a=k/S*PI*2,e=[x+cos(a)*r*(R+.03),Y(h)-.03,z+sin(a)*r*(R+.03)];if(last)branch(last,e,.035,BRASS);last=e;}}
  // Rain stands in it, the colour of the sky.
  {const r=.86,y=Y(.66)+.12;for(let k=0;k<S;k++){const a=ring(k,r),b=ring(k+1,r);tri([x,y,z],[a[0],y,a[1]],[b[0],y,b[1]],k%5===1?hex('d3e2e4'):hex('bdd6da'));}}
  for(const a of [-1,1])for(const b of [-1,1]){const X=x+a*C/2,Z=z+b*C/2,g=height(X,Z),top=[x+a*2.25,Y(.44),z+b*2.25];branch([X,g-.4,Z],[X-a*.55,g+(top[1]-g)*.55,Z-b*.55],.2,glaze);branch([X-a*.55,g+(top[1]-g)*.55,Z-b*.55],top,.16,glaze);branch([X-a*.2,g+(top[1]-g)*.2,Z-b*.2],[X-a*.29,g+(top[1]-g)*.29,Z-b*.29],.225,deep);sphere(X,g+.03,Z,.5,.2,.46,OLD,8,3);addCircle(X,Z,.4,'byway-bowl');}
  // The bench between the seaward legs.
  {const X=x+3.05,g=height(X,z);box(X,g+.4,z,.62,.1,3.0,PALE);for(const s of [-1,1])box(X,g-.5,z+s*1.05,.46,.92,.3,LIME);}
  sceneryBatch(x,z,8);
 }

 // 03. A row of columns before the headland. From the road the far snow is seen in slices; one step on, it stands whole.
 {
  const Z=cellCentre(0,BYWAYS.columns)[1],H=4.7,row=[[-2.75,1],[-.55,1],[1.65,1],[3.85,1],[12.15,.62],[14.35,.34]],stone=[LIME,blend(LIME,CREAM,.6),blend(LIME,OLD,.55)],base=height(1,Z);
  row.forEach(([x,s],k)=>{const y=height(x,Z),h=(base+H-y)*s,D=5;box(x,y-.5,Z,1.0,.72,1.0,OLD);box(x,y+.22,Z,.82,.14,.82,CREAM);const n=Math.ceil(D*s);for(let q=0;q<n;q++){const a=.36+(h-.36)*q/n,b=.36+(h-.36)*(q+1)/n,r=.345-.055*(q/D);cone(x+(s<1&&q>1?.03:0),y+a,Z,r,r-.01,b-a-.02,tone(stone[(q+k)%3],1.0),11);}
   if(s===1){cone(x,y+h,Z,.3,.46,.2,CREAM,11);box(x,y+h+.2,Z,.96,.16,.96,LIME);}else for(let q=0;q<4;q++)spray(x+rnd(-.2,.2),y+h-.02,Z+rnd(-.2,.2),4,.4,.05,.9);addCircle(x,Z,.42,'byway-column');});
  // What is left of the beam they carried.
  box(.55,base+H+.36,Z,7.5,.5,.78,LIME);box(.55,base+H+.86,Z,7.8,.16,.98,CREAM);for(let k=0;k<11;k++)box(-2.85+k*.68,base+H+.44,Z+.4,.3,.3,.06,k%2?hex('b9c7c6'):hex('cfb6ab'));
  // A drum that fell lies in the grass.
  {const x=13.6,z=Z+1.5,y=height(x,z);branch([x-.55,y+.3,z],[x+.5,y+.32,z+.25],.34,OLD);}
  for(let k=0;k<12;k++){const x=-3.6+rnd(0,8.6);spray(x,height(x,Z)+.03,Z+rnd(-.75,.75),5,rnd(.3,.55),.05,1);}
  sceneryBatch(5.5,Z,12);
 }

 // 16. The back lane of the hamlet: doors, pots and shelves, and washing on lines from eave to eave, high enough to walk under.
 {
  const [cx,cz]=cellCentre(...BYWAYS.lane),x0=cx-C/2,x1=cx+C/2,g=height(cx,cz),linen=[CREAM,hex('d3a9a1'),hex('a9bfca'),hex('b9c7a4'),hex('e3d3a8')],poles=[[x0,cz-C/2],[x0,cz+C/2]];
  for(const [x,z] of poles){const y=height(x,z);branch([x,y-.4,z],[x,g+4.05,z],.085,WOOD);branch([x,g+3.8,z-.45],[x,g+3.8,z+.45],.05,WOOD);addCircle(x,z,.09,'byway-pole');}
  // The lines sag a little; what hangs on them swings in the wind.
  const line=(a,b,sag,things)=>{const p=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t];for(let q=0;q<8;q++)branch(p(q/8),p((q+1)/8),.012,WOOD);return things.map(([t,w,h,k])=>[p(t),w,h,linen[k],Math.atan2(b[2]-a[2],b[0]-a[0])]);};
  const washing=[...line([x0,g+3.85,cz-C/2],[x0,g+3.85,cz+C/2],.16,[[.2,.95,1.0,0],[.36,.7,.85,2],[.5,1.0,.75,1],[.65,.62,.9,0],[.8,.9,.95,3]]),...line([x0,g+3.8,cz-C/2],[x1+1.7,g+3.7,cz-1.66],.22,[[.24,1.0,.95,4],[.41,.8,.7,0],[.58,.9,.9,2],[.76,.7,.8,1]]),...line([x0,g+3.8,cz+C/2],[x1+1.7,g+3.6,cz+1.66],.2,[[.3,.85,.85,3],[.47,1.0,.95,0],[.66,.75,.8,4]])];
  // The back of the first house: a door, a window, an awning, a shelf and what stands on it.
  {const w=x1+1.64,y=height(w,cz),door=cz+.62;box(w-.03,y-.2,door,.1,2.25,1.05,hex('8fa7aa'));box(w-.07,y+.95,door+.32,.06,.12,.12,BRASS);box(w-.3,y-.35,door,.7,.45,1.4,OLD);
   for(const s of [-1,1])branch([w-1.0,y+2.35,door+s*.85],[w,y+2.05,door+s*.85],.035,WOOD);for(let k=0;k<6;k++)quad([w-1.05,y+2.36,door-.95+k*.317],[w-1.05,y+2.36,door-.95+(k+1)*.317],[w,y+2.8,door-.95+(k+1)*.317],[w,y+2.8,door-.95+k*.317],k%2?CREAM:hex('d3a9a1'));
   box(w-.02,y+1.0,cz-.85,.09,1.1,.9,hex('5f7478'));for(const s of [-1,1])box(w-.06,y+.98,cz-.85+s*.62,.07,1.14,.32,hex('9db2b8'));box(w-.12,y+.86,cz-.85,.34,.14,1.1,WOOD);for(let k=0;k<6;k++)spray(w-.16,y+1.0,cz-1.27+k*.17,4,.24,.05,.8);
   for(const [a,h,r,c] of [[-1.62,.42,.24,hex('b98778')],[-1.15,.3,.2,hex('c9b79a')],[1.62,.55,.3,hex('8fa9ad')]]){cone(w-.42,y-.05,cz+a,r*.8,r,h,c,10);if(a<0)spray(w-.42,y+h-.08,cz+a,8,.5,.08,.9);else cone(w-.42,y+h-.07,cz+a,r*.96,r*.96,.03,WATER,10);}
   box(w-.35,y+.02,cz-.32,.28,.34,.5,PALE);cone(w-.35,y+.36,cz-.42,.06,.05,.2,hex('9fc0c4'),8);cone(w-.35,y+.36,cz-.22,.05,.04,.15,CREAM,8);}
  // The second house shows its kitchen side: a shutter, a rack of plates and a row of drying persimmons under the eave.
  {const w=cz+C-1.5,x=cx,y=height(x,w);box(x-.75,y+.95,w,.95,1.0,.08,hex('5f7478'));for(const s of [-1,1])box(x-.75+s*.7,y+.93,w-.03,.4,1.04,.07,hex('c9b79a'));for(let q=0;q<2;q++){box(x+.95,y+.9+q*.48,w-.14,1.3,.06,.3,WOOD);for(let k=0;k<5;k++)for(const o of [-.02,.02])for(let e=0;e<8;e++){const a=e/8*PI*2,b=(e+1)/8*PI*2,X=x+.45+k*.25,Y=y+1.13+q*.48;tri([X,Y,w-.16+o],[X+cos(a)*.11,Y+sin(a)*.16,w-.16+o],[X+cos(b)*.11,Y+sin(b)*.16,w-.16+o],(k+q)%2?CREAM:hex('b7c9d0'));}}
   branch([x-1.7,y+2.2,w-.22],[x+1.7,y+2.2,w-.22],.018,WOOD);for(let k=0;k<11;k++){const X=x-1.55+k*.31;branch([X,y+2.2,w-.22],[X,y+1.73,w-.22],.006,PALE);for(let q=0;q<2;q++)sphere(X,y+1.96-q*.2,w-.22,.06,.075,.06,hex('cf8f5f'),6,4);}
   box(x-.75,y-.1,w-.42,1.5,.42,.42,PALE);for(let k=0;k<5;k++)spray(x-1.3+k*.28,y+.3,w-.42,5,.3,.06,.8);}
  sceneryBatch(cx+1,cz,9);
  for(const [[x,y,z],w,h,c,a] of washing){for(const o of [0,.02])quad([o,0,-w/2],[o,0,w/2],[o,-h,w*.47],[o,-h+.05,-w*.48],o?tone(c,.93):c);for(const s of [-.4,.4])box(0,-.05,s*w,.04,.1,.04,PALE);hang(x,y+.02,z,x*.7+z*.9,PI/2-a,1.7);}
  // Flat stones lead in from the road.
  for(let k=0;k<13;k++){const x=x0-C+1.2+k*1.02,z=cz+.28*sin(k*2.1),r=.36+.07*sin(k*1.7);for(let q=0;q<7;q++){const a=q/7*PI*2,b=(q+1)/7*PI*2;tri(ground(x,z),ground(x+cos(a)*r,z+sin(a)*r*.82),ground(x+cos(b)*r,z+sin(b)*r*.82),[LIME,OLD,CREAM][k%3]);}}
  sceneryBatch(cx-3,cz,9,true);
 }
}

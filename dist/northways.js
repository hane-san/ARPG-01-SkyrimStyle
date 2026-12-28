const {bywayKit,SHADOW}=await import('./byways.js'+new URL(import.meta.url).search);
const {NORTHLAND}=await import('./northland.js'+new URL(import.meta.url).search);
// Byways of the wide district north of the small island (Issue #21, D038). Grid travel only, like the ones on the small
// island: rock and roots stand on the borders and corners between cells, so no cell that could be reached is lost.
// Three places on the way round the bay: a wall of layered rock with clefts, a tree whose roots stand over the road, and a
// cape in the water that is another shape from every shore. Then three that change the ground (D039, see northland.js): a
// lookout over the gorge, a hollow of white flowers, and stones across a still pool.
export const NORTHWAYS=Object.freeze({
 // The wall stands on the line between two columns of cells, beside the road where it climbs.
 wall:-1.5,clefts:[-28,-29,-30],
 // The tree stands over the border between two cells of the road through the hollow; its feet stand on the corners of both.
 roots:[6.5,-36],feet:[[5.5,-36.5],[6.5,-36.5],[7.5,-36.5],[5.5,-35.5],[6.5,-35.5],[7.5,-35.5]],
 // Three shores to see the cape from, with the way one looks. A plate at each shows the shape it has from the next.
 views:[[4,-24,1],[9,-31,2],[16,-25,3]],
 // One more gate in the hedge, on the beach, so that the way leads round the bay.
 gate:[9,-31,10,-31],
 // Sides of road cells where no fence is set: the wall takes the first, the others stay open under the roots.
 faced:['-2,-29>-1,-29'],open:['6,-36>6,-35','7,-36>7,-35'],
 // The way along the rim of the gorge, from the road to the lookout, and the last cell of its planks.
 rim:[[-7,-40],[-7,-50],[-6,-50]],lookout:[-4,-50]});
// Posts of an older footbridge, left standing in the pool: place in cells, thickness, height over the water. Their reflections
// are drawn by the water itself.
export const POOL_POSTS=Object.freeze([[18.62,-23.5,.11,2.5],[18.95,-23.66,.11,2.45],[18.8,-23.02,.1,1.7],[19.14,-23.16,.1,2.1],[19.06,-22.6,.1,1.35],[19.4,-22.72,.09,.7],[19.3,-22.16,.1,1.75],[19.64,-22.3,.09,1.1],[23.1,-22.62,.1,1.5],[23.72,-22.95,.1,2.2],[24.02,-23.2,.09,1.2]]);
// The outline of the cape from each of the three shores, from left to right and as a share of its height, and the arch where one
// can look through. The plates are cut after these, and a test holds them against the rock itself.
export const CAPE_SHAPES=Object.freeze([
 // From the west: the fin on the right, clear of the broad back; the arch hides behind it, but for its shoulder.
 {wide:.62,line:[[.01,0],[.012,.3],[.07,.36],[.12,.46],[.15,.62],[.19,.78],[.24,.88],[.37,.95],[.52,.96],[.6,.88],[.69,.83],[.72,.6],[.745,.3],[.752,.05],[.765,.05],[.775,.3],[.8,.5],[.82,.74],[.85,.88],[.9,.97],[.93,.97],[.96,.86],[.985,.6],[.99,0]]},
 // From the north: the arch at the left hand, the long back, the fin.
 {wide:1,line:[[.01,0],[.012,.79],[.1,.79],[.2,.75],[.33,.72],[.4,.85],[.54,.86],[.6,.88],[.66,.98],[.88,1],[.895,.9],[.9,.5],[.908,.04],[.922,.04],[.932,.5],[.955,.66],[.975,.69],[.99,.64],[1,0]],hole:[.2,.38,.31]},
 // From the east: the broad back, and the arch that stands free on its right.
 {wide:.7,line:[[.01,0],[.03,.72],[.07,.82],[.13,.88],[.19,.94],[.28,.98],[.36,.98],[.46,.92],[.62,.91],[.72,.95],[.97,.96],[.99,.86],[1,0]],hole:[.6,.72,.38]}]);
// What gets through the crown of the great tree: shade with moving gaps of light in it, and full shade under the arch of the
// roots. Only what lies lower than the arch is in it. With reduced motion the clock stands still, and so do they.
export const leafShade=(x,z,top)=>`float leafShade(vec3 p,float clock){
 vec2 d=p.xz-vec2(${(x+SHADOW[0]*9).toFixed(2)},${(z+SHADOW[1]*9).toFixed(2)});
 float far=length(d*vec2(.86,1.));
 if(far>14.||p.y>${top.toFixed(2)})return 0.;
 vec2 w=p.xz*1.55+.16*sin(clock*vec2(.8,.63)+p.zx*.45);
 float gaps=sin(w.x+1.8*sin(w.y*.71))*sin(w.y*1.13+1.5*sin(w.x*.57));
 float arch=1.-smoothstep(3.2,4.6,length((p.xz-vec2(${x.toFixed(2)},${z.toFixed(2)}))*vec2(.55,1.)));
 return max(arch,(1.-smoothstep(9.5,14.,far))*(1.-.9*smoothstep(.12,.42,gaps)));
}`;
// The water behind the spit hardly moves: it takes on the colour of the sky, and the old posts stand in it upside down. A line
// drawn up from the eye's point on the water meets a post or it does not, so there is no second picture of the world to paint.
export const stillWater=north=>{
 if(!north)return 'vec3 stillWater(vec3 col,vec2 p,vec3 ray,vec3 low,vec3 high,float clock){return col;}';
 const f=v=>v.toFixed(3),[px,pz]=north.poolAt,[rx,rz]=NORTHLAND.pool.reach;
 return `float mirrored(vec2 p,vec3 up,vec4 post){vec2 w=post.xy-p;float t=dot(w,up.xz)/max(.0001,dot(up.xz,up.xz));float side=length(w-up.xz*t);return step(0.,t)*(1.-smoothstep(post.z*.75,post.z*1.25+.004*t,side))*(1.-smoothstep(post.w-.12,post.w+.06,up.y*t));}
vec3 stillWater(vec3 col,vec2 p,vec3 ray,vec3 low,vec3 high,float clock){
 vec2 q=(p-vec2(${f(px)},${f(pz)}))/vec2(${f(rx+2.5)},${f(rz+2.5)});q*=q;
 float still=1.-smoothstep(.72,1.,dot(q,q));
 if(still<=0.)return col;
 vec3 up=vec3(ray.x+.0035*sin(p.y*3.1+clock*.5),abs(ray.y)+.004*sin(p.x*1.7+p.y*2.3-clock*.4),ray.z+.0035*sin(p.x*2.7-clock*.45));
 float grazing=1.-smoothstep(.03,.6,abs(ray.y));
 col=mix(col,mix(low,high,smoothstep(.02,.5,up.y))+uDusk*sunGlow(normalize(up)),still*(.34+.5*grazing));
 float post=0.;
 ${POOL_POSTS.map(([i,j,r,h])=>{const [x,z]=north.at([i,j]);return `post=max(post,mirrored(p,up,vec4(${f(x)},${f(z)},${f(r)},${f(h)})));`;}).join('\n ')}
 return mix(col,vec3(.50,.50,.47),post*still*(.45+.4*grazing));
}`;};
// Everything is built from its own seed, one place after the other.
export function buildNorthways({box,cone,sphere,branch,quad,tri,height,hex,sceneryBatch,addBox,addCircle,cellCentre,CELL:C,north}){
 const {rnd,blend,tone,leaf,spray,vine,ground,LIME,OLD,MOSS,WOOD,PALE,CREAM,LEAF,BRASS}=bywayKit({tri,branch,height,hex},880417),{sin,cos,PI,min,max,hypot,abs}=Math;
 // The same beds of stone run through the wall and through the cape: colour, thickness and how far each stands out.
 const BEDS=[['d9cdb2',.95,.0],['c7a88f',.5,-.2],['e6dcc6',1.2,.14],['b5a794',.32,-.24],['cfb69a',.8,.02],['b78f82',.42,-.16],['ddd3bd',1.05,.12],['a19585',.26,-.24],['c9bca3',.75,.04],['d8bfa6',.6,-.08],['b9b7ab',.9,.1]].map(([c,t,o])=>({c:hex(c),t,o}));
 // The beds dip a little towards the sea, all of them alike, so a line that ends at a cleft goes on behind it.
 const dip=(x,z)=>.055*(x+3)-.02*(z+188),levels=(from,to)=>{const list=[];let y=-6,k=0;while(y<to+3){const b=BEDS[k%BEDS.length];if(y+b.t>from-3)list.push({y,b,k});y+=b.t;k++;}list.push({y,b:BEDS[k%BEDS.length],k});return list;};
 const rough=(a,b)=>sin(a*1.7+b*2.3)*.5+sin(a*.63-b*1.9+1.2)*.35+sin(a*3.1+b*.8)*.15;
 // A block of layered rock: an outline seen from above, a floor below the ground and a top that may slope.
 const layered=({x,z,hx,hz,top,lean=[0,0],taper=.12,wild=.16,step=.95,square=.42,cap=MOSS})=>{
  const n=max(10,Math.round((hx+hz)*4/step)),plan=[];for(let k=0;k<n;k++){const a=k/n*PI*2,c=cos(a),s=sin(a);plan.push([Math.sign(c)*abs(c)**square*hx,Math.sign(s)*abs(s)**square*hz]);}
  const low=min(...plan.map(([a,b])=>height(x+a,z+b)))-1,list=levels(low,max(...plan.map(([a,b])=>top(x+a,z+b)))),foot=height(x,z);
  // One corner of one bed. `edge` 0 is the lower rim of the bed, 1 the upper one.
  const at=([a,b],k,edge)=>{const X=x+a,Z=z+b,T=top(X,Z),y=min(T,list[k].y+edge*list[k].b.t+dip(X,Z)),l=hypot(a,b)||1,h=max(0,y-foot),q=1-taper*h/max(3,T-foot),o=.8*list[k].b.o*min(1,hx,hz)+wild*(1.5*rough(a*1.3+x,b*1.3+z)+.6*rough(a*.8+list[k].k*1.7,b*.8+list[k].k*.9));return [x+a*q+a/l*o+lean[0]*h,max(low,y),z+b*q+b/l*o+lean[1]*h];};
  for(let k=0;k+1<list.length;k++)for(let s=0;s<n;s++){const p=plan[s],q=plan[(s+1)%n],a=at(p,k,0),b=at(q,k,0),c=at(q,k,1),d=at(p,k,1);if(c[1]<=low&&d[1]<=low)continue;
   const topA=top(x+p[0],z+p[1]),topB=top(x+q[0],z+q[1]);if(a[1]>=topA-.001&&b[1]>=topB-.001)continue;
   quad(a,b,c,d,tone(list[k].b.c,1+.055*rough(s*2.1,list[k].k*3.3)));
   const e=at(p,k+1,0),f=at(q,k+1,0);if(d[1]<topA-.001||c[1]<topB-.001)quad(d,c,f,e,tone(list[k].b.c,.93));}
  // The top: turf, or bare stone.
  const rim=plan.map(p=>{let k=0;while(k+2<list.length&&list[k].y+list[k].b.t+dip(x+p[0],z+p[1])<top(x+p[0],z+p[1]))k++;return at(p,k,1);}),mid=[rim.reduce((v,p)=>v+p[0],0)/n,top(x,z)+.18,rim.reduce((v,p)=>v+p[2],0)/n];
  for(let s=0;s<n;s++)tri(mid,rim[(s+1)%n],rim[s],blend(cap,LEAF[s%4],cap===MOSS?.35:0));
  return {rim,mid};
 };

 // 07. A wall of layered rock, where the road climbs. Three clefts are cut into it: a footpath goes through one and the road
 // through another; through the thinnest only the eye passes, and finds the sky.
 {
  const [X]=cellCentre(NORTHWAYS.wall,0),row=j=>cellCentre(0,j)[1],[s,m,n]=NORTHWAYS.clefts.map(row);
  // Each block: from and to on the line, half its thickness, how high its two ends stand above the sea, and whether one can walk into it.
  const blocks=[[s+11.5,s+9.6,.85,12.4,12,.3],[s+6.1,s+2.05,1.6,14.7,16.2,0],[s-1.7,m+.24,1.55,17.4,19.4,.75],[m-.26,m-2.75,1.5,20.6,20.2,.75],[m-3.7,n+2.7,1.45,19.2,18.4,.7],[n-2.6,n-6.1,1.6,20.4,19,0],[n-10.1,n-12.3,.9,18.6,18.1,.3]];
  for(const [a,b,w,h0,h1,shift] of blocks){
   const z=(a+b)/2,hz=abs(a-b)/2,x=X+shift,top=(u,v)=>h0+(h1-h0)*min(1,max(0,(a-v)/(a-b)))+.45*rough(v*.9,u*1.1);
   const {rim}=layered({x,z,hx:w,hz,top,taper:.07,wild:hz<2?.11:.15,step:.72,square:.24});
   for(let k=0;k<rim.length;k+=2)spray(...rim[k].map((v,q)=>q===1?v-.05:v),4,rnd(.3,.65),.05,.9);
   addBox(x,z,w+.12,hz,'byway-strata');
  }
  // The two thin clefts end at the height of the hip: below them the wall is one.
  layered({x:X+.75,z:(s-1.9+n+2.9)/2,hx:1.42,hz:(s-1.9-n-2.9)/2,top:(u,v)=>height(u,v)+1.02+.12*rough(v*1.3,u),taper:0,wild:.1,step:.72,square:.16,cap:hex('c9bca3')});
  // Stones that came down, on the side away from the road, and ferns that hold on in the soft beds.
  for(let k=0;k<16;k++){const x=X+rnd(2.7,5),z=rnd(n-1.5,s+5);if([s,m,n].some(c=>abs(z-c)<1.5))continue;const r=rnd(.16,.42);sphere(x,height(x,z)+r*.35,z,r,r*.7,r*.9,BEDS[k%11].c,6,3);}
  for(const [z,h] of [[s-3.2,2.9],[s-5.2,1.7],[m-1.4,3.3],[n-4,2.4],[s+4.2,2.6]]){const x=X-1.05;spray(x-(z>s?.5:-.55),height(x,z)+h,z,7,.55,.06,.2);}
  sceneryBatch(X+.4,m,24);
 }

 // 09. A tree that once grew on a bank. The bank is gone, the roots still stand, and the road goes through under them; at the
 // far end light falls through the leaves.
 {
  const [x,z]=cellCentre(...NORTHWAYS.roots),g=height(x,z),bark=['8d8071','9b8e7c','82766a','a79a86'].map(hex),spring=g+5.3;
  // A bent tube that grows thinner: a run of rings along a smooth curve through the given points.
  const tube=(pts,r0,r1,sides=7,cuts=4)=>{
   const P=k=>pts[max(0,min(pts.length-1,k))],line=[];for(let k=0;k+1<pts.length;k++)for(let c=0;c<cuts;c++){const t=c/cuts;line.push([0,1,2].map(q=>.5*(2*P(k)[q]+(P(k+1)[q]-P(k-1)[q])*t+(2*P(k-1)[q]-5*P(k)[q]+4*P(k+1)[q]-P(k+2)[q])*t*t+(3*P(k)[q]-P(k-1)[q]-3*P(k+1)[q]+P(k+2)[q])*t**3)));}line.push(P(pts.length-1));
   let side=null,last=null;line.forEach((p,k)=>{const a=line[max(0,k-1)],b=line[min(line.length-1,k+1)],l=hypot(...b.map((v,q)=>v-a[q])),d=b.map((v,q)=>(v-a[q])/l);if(!side)side=abs(d[1])>.8?[1,0,0]:[0,1,0];const e=side[0]*d[0]+side[1]*d[1]+side[2]*d[2];side=side.map((v,q)=>v-d[q]*e);const m=hypot(...side);side=side.map(v=>v/m);const o=[d[1]*side[2]-d[2]*side[1],d[2]*side[0]-d[0]*side[2],d[0]*side[1]-d[1]*side[0]],t=k/(line.length-1),r=r0+(r1-r0)*t,ring=[];
    for(let s=0;s<sides;s++){const u=s/sides*PI*2,w=r*(1+.13*sin(s*2.7+k*.6)+.08*sin(k*1.9+s));ring.push(p.map((v,q)=>v+(side[q]*cos(u)+o[q]*sin(u))*w));}
    if(last)for(let s=0;s<sides;s++)quad(last[s],last[(s+1)%sides],ring[(s+1)%sides],ring[s],bark[(s*3+(s*s>>1)+(k>>3))%4]);last=ring;});return line;};
  // Six great roots, each on a corner of the cells below; each parts into toes where it meets the ground.
  NORTHWAYS.feet.forEach((f,n)=>{const [fx,fz]=cellCentre(...f),y=height(fx,fz),dx=fx-x,dz=fz-z,l=hypot(dx,dz),u=[dx/l,dz/l],on=(t,h,s=0)=>[x+dx*t-u[1]*s,h,z+dz*t+u[0]*s],bow=.35*(n%2?1:-1),far=l>5;
   tube([on(.04,spring+1.7),on(.3,spring+(far?.75:.35),bow),on(.66,g+(far?4.35:3.9),bow),on(.94,y+2.1,bow*.4),on(1,y+.5),on(1.03,y-.6)],.72,.42);addCircle(fx,fz,.55,'byway-root');
   for(let k=0;k<4;k++){const a=Math.atan2(u[1],u[0])+(k-1.5)*.95,r=rnd(1.0,1.55),e=[fx+cos(a)*r,0,fz+sin(a)*r];e[1]=height(e[0],e[2])-.12;tube([[fx+cos(a)*.1,y+.75,fz+sin(a)*.1],[fx+cos(a)*r*.5,y+.3,fz+sin(a)*r*.5],e],.24,.06,5,2);}
   // A thinner root beside it, and one that lets go of the arch and hangs.
   const v=on(.8,0,bow+(n%3-1)*.6);tube([on(.2,spring+.9,-bow),on(.55,g+4.3,-bow*1.6),[v[0]+dx*.1,height(v[0],v[2])+1.7,v[2]+dz*.1],[fx-u[0]*.35-u[1]*bow*2,y-.2,fz-u[1]*.35+u[0]*bow*2]],.2,.13,5,3);});
  // Between the legs the roots are laced, high enough to walk under.
  for(const s of [-1,1])for(const [a,b] of [[-1,0],[0,1]])for(let k=0;k<3;k++){const Z=z+s*C/2,p=[x+a*C,Z],q=[x+b*C,Z],t0=.12+.1*k,h=3.1+.55*k+max(0,max(height(...p),height(...q),height((p[0]+q[0])/2,Z))-g),A=[p[0]+(q[0]-p[0])*(k%2?.06:.02),g+h-.35,Z],B=[p[0]+(q[0]-p[0])*(.95-t0*.4),g+h+.35,Z-s*.35];tube([A,[(A[0]+B[0])/2,g+h+.35-.12*k,Z+s*(.12-.1*k)],B],.13,.07,5,3);}
  // Rootlets hang from the arch; the lowest ends well over the head.
  for(let k=0;k<34;k++){const a=rnd(-7,7),b=rnd(-2.9,2.9);if(abs(b)<.5)continue;const h=g+4.55-abs(a)*.13,l=rnd(.5,1.5);branch([x+a,h,z+b],[x+a+rnd(-.1,.1),max(g+2.75,h-l),z+b+rnd(-.1,.1)],.018,bark[k%4]);if(k%3===0)spray(x+a,max(g+2.95,h-l+.1),z+b,3,.2,.05,-.4);}
  // The trunk, twisted by the wind, and its crown in broad tiers.
  tube([[x-.5,spring-.35,z+.1],[x+.1,spring+1.4,z],[x+.7,spring+3.6,z-.5],[x+.3,spring+6,z-.9],[x+1.1,spring+8.3,z-.5]],1.75,.62,9);
  const tiers=[[4.2,6.2,-2.3,3.3],[-3.6,6.9,-1.2,3.1],[.6,7.4,2.9,3],[1.7,9.6,-1.2,3.7],[-1.2,9.4,1.2,2.8],[6.2,7.6,.8,2.4],[-1.6,8.5,-3.9,2.5]];
  for(const [a,h,b,r] of tiers){const c=blend(hex('7d9a7c'),hex('a3b88b'),min(1,max(0,(h-6)/4)));tube([[x+.4,spring+min(h-1.6,6.4),z-.6],[x+a*.55,spring+h-.9,z+b*.55],[x+a,spring+h-.1,z+b]],.3,.12,5,2);
   sphere(x+a,spring+h,z+b,r,r*.36,r*.9,c,11,5);sphere(x+a+.5,spring+h+r*.2,z+b-.4,r*.68,r*.3,r*.62,tone(c,1.09),9,4);sphere(x+a-.4,spring+h-r*.16,z+b+.3,r*.72,r*.22,r*.66,tone(c,.86),9,3);
   for(let k=0;k<22;k++){const u=rnd(0,PI*2),q=rnd(.78,1.02);leaf(x+a+cos(u)*r*q,spring+h+rnd(-.28,.2)*r*.5,z+b+sin(u)*r*q*.9,u,rnd(-.6,.2),rnd(.45,.8),.17,LEAF[k%4]);}}
  // Moss and ferns on the shoulders of the roots.
  for(const f of NORTHWAYS.feet){const [fx,fz]=cellCentre(...f);for(let k=0;k<3;k++)spray(fx+rnd(-.7,.7),height(fx,fz)+rnd(.0,.25),fz+rnd(-.7,.7),6,rnd(.4,.75),.07,.7);}
  for(let k=0;k<12;k++){const a=rnd(0,PI*2),r=rnd(.6,1.6);spray(x+cos(a)*r,spring+rnd(.6,1.1),z+sin(a)*r,5,rnd(.35,.6),.07,.6);}
  vine([[x-3.2,spring+.6,z-3.1],[x-3.4,g+4,z-3.5],[x-3.3,g+3,z-3.55]],.22,.28);vine([[x+3.4,spring+.5,z+3.2],[x+3.6,g+3.9,z+3.5],[x+3.5,g+2.9,z+3.6]],.22,.28);
  sceneryBatch(x,z,13);
 }

 // 26. A cape in the bay. From the west a fin of rock beside a broad back, from the north a long back with an arch, from the
 // east a gate post before a hill: one rock, and one has to walk round it to know.
 {
  const cx=cellCentre(NORTHWAYS.views[1][0],0)[0]-2,cz=cellCentre(0,NORTHWAYS.views[0][1])[1],at=(a,b)=>[cx+a,cz+b];
  const back=(u,v)=>13.4-.030*(u-cx+5.5)**2-.045*(v-cz+1)**2+.4*rough(u*.5,v*.5);
  // The broad back, the fin that stands off its seaward corner, and the pier of the arch.
  const [mx,mz]=at(-2,-1.2),main=layered({x:mx,z:mz,hx:7.4,hz:6.2,top:back,taper:.24,wild:.4,step:1.35,square:.62});
  const [nx,nz]=at(-12,4.6);layered({x:nx,z:nz,hx:1.75,hz:2.1,top:(u,v)=>11.6-.5*abs(u-nx)-.35*abs(v-nz),lean:[-.05,.075],taper:.55,wild:.2,step:.9,square:.7,cap:hex('d9cdb2')});
  const [px,pz]=at(12.4,-11.4);layered({x:px,z:pz,hx:2,hz:2.2,top:(u,v)=>9.7+.2*(u-px)-.1*(v-pz),lean:[.02,-.03],taper:.22,wild:.25,step:1,square:.7});
  // The arch between them, in the same beds.
  {const from=at(2.6,-3.6),run=[px+.5-from[0],pz-.3-from[1]],l=hypot(...run),u=run.map(v=>v/l),N=13,R=6,bed=(y,X,Z)=>{let v=-6,k=0;while(v+BEDS[k%11].t+dip(X,Z)<y){v+=BEDS[k%11].t;k++;}return BEDS[k%11].c;};
   // The hole begins where the back ends and closes at the pier.
   const under=t=>3.0+4.2*sin(min(1,max(0,(t-.3)/.58))*PI)**.55,over=t=>11.2-1.6*t+.35*sin(t*7),half=t=>2.4-.5*sin(t*PI),P=(t,y,s)=>{const w=s*(half(t)+.2*rough(t*9+y*.7,s*2+y*.3));return [from[0]+run[0]*t-u[1]*w,y,from[1]+run[1]*t+u[0]*w];},y=(t,q)=>under(t)+(over(t)-under(t))*q/R;
   for(let k=0;k<N;k++){const a=k/N,b=(k+1)/N;for(const s of [-1,1])for(let r=0;r<R;r++)quad(P(a,y(a,r),s),P(b,y(b,r),s),P(b,y(b,r+1),s),P(a,y(a,r+1),s),bed((y(a,r)+y(b,r+1))/2,from[0]+run[0]*a,from[1]+run[1]*a));
    quad(P(a,under(a),-1),P(b,under(b),-1),P(b,under(b),1),P(a,under(a),1),hex('8d8579'));quad(P(a,over(a),-1),P(b,over(b),-1),P(b,over(b),1),P(a,over(a),1),blend(MOSS,LEAF[k%4],.35));}}
  // Low reefs run out to the north-east: at some time this was the end of the land.
  for(const [a,b,r,h] of [[16.6,-13.2,1.2,.7],[19,-14.6,.95,.45],[21.3,-15.2,1.1,.55],[23.4,-16.4,.8,.35],[-14.4,7,.8,.4],[8.6,2.4,.7,.35]]){const [u,v]=at(a,b);sphere(u,h*.2,v,r,h,r*.8,BEDS[(r*20|0)%11].c,7,4);}
  // Three pines on the back, bent the same way, give it a size.
  for(const [a,b,s] of [[-6,-1.6,1],[-4.2,.6,.8],[.4,-1.4,.9]]){const [u,v]=at(a,b),y=back(u,v)-.1;branch([u,y-.4,v],[u+.35*s,y+1.5*s,v],.13*s,WOOD);branch([u+.35*s,y+1.5*s,v],[u+1.0*s,y+2.5*s,v-.1],.09*s,WOOD);for(const [d,h,r] of [[.7,2.2,.85],[1.5,2.7,1.05],[.4,2.95,.7]])sphere(u+d*s,y+h*s,v,r*s,r*.4*s,r*.85*s,LEAF[(r*20|0)%4],8,4);}
  for(let k=0;k<main.rim.length;k+=2)spray(...main.rim[k],4,rnd(.5,.9),.08,.8);
  sceneryBatch(cx+2,cz-3,30);
  // White water around the feet, a hand above the highest wave.
  for(const [u,v,a,b] of [[mx,mz,7.7,6.5],[nx,nz,2.1,2.4],[px,pz,2.3,2.6]])for(let k=0;k<22;k++){const p=k/22*PI*2,q=(k+1)/22*PI*2,o=.35+.3*sin(k*2.3),e=.35+.3*sin(((k+1)%22)*2.3),on=(t,w)=>[u+Math.sign(cos(t))*abs(cos(t))**.66*(a+w),.13,v+Math.sign(sin(t))*abs(sin(t))**.66*(b+w)];if(k%5!==4)quad(on(p,-.4),on(q,-.4),on(q,e),on(p,o),hex('d7e2dd'));}
  sceneryBatch(cx,cz-3,22,true);
  // At each shore a stone with a plate of brass: the shape that waits at the next one.
  NORTHWAYS.views.forEach(([i,j,h],n)=>{const [vx,vz]=cellCentre(i,j),f=[[0,-1],[1,0],[0,1],[-1,0]][h],r=[-f[1],f[0]],X=vx+f[0]*3.75+r[0]*.98,Z=vz+f[1]*3.75+r[1]*.98,y=height(X,Z),W=.8,H=.46,P=(u,v,o)=>[X+r[0]*(u-.5)*W+f[0]*((v-.5)*H*.62+o),y+.82+v*H*.8,Z+r[1]*(u-.5)*W+f[1]*((v-.5)*H*.62+o)];
   box(X,y-.6,Z,.5,1.36,.5,OLD);box(X,y+.72,Z,.66,.1,.66,LIME);const back2=hex('5d7377'),bright=hex('e2c98a'),{wide,line,hole}=CAPE_SHAPES[(n+1)%3];
   quad(P(0,0,.02),P(1,0,.02),P(1,1,.02),P(0,1,.02),back2);for(const [a,b] of [[[0,0],[1,0]],[[1,0],[1,1]],[[1,1],[0,1]],[[0,1],[0,0]]])branch(P(...a,0),P(...b,0),.022,BRASS);
   const px=u=>.5+(u-.5)*.86*wide,py=v=>.2+v*.64;for(let k=0;k+1<line.length;k++){const [a,p]=line[k],[b,q]=line[k+1];quad(P(px(a),.2,-.012),P(px(b),.2,-.012),P(px(b),py(q),-.012),P(px(a),py(p),-.012),bright);}
   if(hole){const [a,b,t]=hole;for(let k=0;k<6;k++){const p=k/6,q=(k+1)/6,e=u=>py(t*sin(u*PI)**.55);quad(P(px(a+(b-a)*p),.2,-.024),P(px(a+(b-a)*q),.2,-.024),P(px(a+(b-a)*q),e(q),-.024),P(px(a+(b-a)*p),e(p),-.024),back2);}}
   quad(P(.05,.17,-.012),P(.95,.17,-.012),P(.95,.2,-.012),P(.05,.2,-.012),hex('a9c4c6'));
   sceneryBatch(X,Z,2);});
  // Flat stones lead down to the first shore from the road.
  const path=[[1,-21],[2,-21],[2,-22],[3,-22],[3,-23],[4,-23],[4,-24]].map(p=>cellCentre(...p));let k=0;for(let n=1;n<path.length;n++){const [a,b]=[path[n-1],path[n]];for(let q=0;q<5;q++,k++){const t=q/5,X=a[0]+(b[0]-a[0])*t+.3*sin(k*2.1),Z=a[1]+(b[1]-a[1])*t+.3*cos(k*1.7),r=.36+.08*sin(k*1.7);for(let e=0;e<7;e++){const p=e/7*PI*2,o=(e+1)/7*PI*2;tri(ground(X,Z),ground(X+cos(p)*r,Z+sin(p)*r*.82),ground(X+cos(o)*r,Z+sin(o)*r*.82),[LIME,OLD,CREAM][k%3]);}}}
  sceneryBatch(26,-140,18,true);
 }

 // 08. The lookout. A way of flat stones follows the rim of the gorge to two old towers of rock; between them the planks run
 // out over the edge, and at their end the whole gorge lies open.
 {
  const D=north.deck,L=D.level,z=D.z,W=D.half-.1,grey=['b3a78f','a79b84','bdb29b','9f947e'].map(hex),beam=hex('8b7f6c');
  for(let x=D.x0-.55,k=0;x<D.x1-.2;x+=.47,k++){const a=x,b=Math.min(D.x1,x+.41),e=.06*rnd(0,1);box((a+b)/2,L-.1,z+e-.03,b-a,.1,2*W+.2+e,grey[(k*7+(k>>2))%4]);}
  // A sill of stone where the planks begin.
  box(D.x0-.75,L-.5,z,.62,.56,2*W+.9,OLD);box(D.x0-.75,L+.06,z,.7,.05,2*W+1,LIME);
  for(const s of [-1,1]){
   for(let k=0;k<6;k++){const a=D.x0-.6+(D.x1-D.x0+.4)*k/6,b=D.x0-.6+(D.x1-D.x0+.4)*(k+1)/6,h=.62-.06*k;box((a+b)/2,L-.1-h,z+s*1.55,b-a,h,.3,beam);}
   // Struts lean back to the foot of the slope.
   for(const [x,b] of [[D.x1-2.6,-33.2],[D.x1-8.6,-35.6]]){const foot=[b,height(b,z+s*2)+.1,z+s*2];branch(foot,[x,L-.55,z+s*1.55],.2,beam);sphere(foot[0],foot[1]-.1,foot[2],.62,.42,.62,OLD,7,3);}
   // The rail: posts, a broad hand rail and two thin rods, so that the depth shows between them.
   const n=11,x0=D.x0+.15,step=(D.x1-.1-x0)/n;for(let k=0;k<=n;k++)box(x0+step*k,L-.34,z+s*W,.1,1.36,.1,CREAM);
   box((x0+D.x1)/2,L+1.02,z+s*W,D.x1-x0+.1,.07,.17,PALE);for(const h of [.36,.7])branch([x0,L+h,z+s*W],[D.x1-.1,L+h,z+s*W],.018,BRASS);
   addBox((x0+D.x1)/2,z+s*W,(D.x1-x0)/2,.08,'byway-rail');}
  // Two posts, not three: the middle of the view stays open.
  for(const s of [-1,1])box(D.x1-.1,L-.34,z+s*W/3,.1,1.36,.1,CREAM);box(D.x1-.1,L+1.02,z,.17,.07,2*W+.1,PALE);for(const h of [.36,.7])branch([D.x1-.1,L+h,z-W],[D.x1-.1,L+h,z+W],.018,BRASS);addBox(D.x1-.1,z,.08,W,'byway-rail');
  // Beams wedge the planks between the towers.
  for(const x of [-29.2,-31])box(x,L-.5,z,.3,.3,8.2,beam);
  // A bench at the end, along the rail.
  box(D.x1-2.6,L+.36,z+W-.42,2.6,.08,.46,PALE);for(const e of [-1,1])box(D.x1-2.6+e*1.05,L,z+W-.42,.09,.36,.4,beam);
  sceneryBatch(-31,z,17);
  const R=NORTHWAYS.rim.map(c=>cellCentre(...c));let k=0;for(let n=1;n<R.length;n++){const [a,b]=[R[n-1],R[n]],l=hypot(b[0]-a[0],b[1]-a[1]);for(let t=n===1?3.2:.4;t<l-(n===2?4.6:0);t+=1.55,k++){const X=a[0]+(b[0]-a[0])*t/l+.32*sin(k*2.1),Z=a[1]+(b[1]-a[1])*t/l+.32*cos(k*1.7),r=.37+.08*sin(k*1.7);if(k%9===7)continue;for(let e=0;e<7;e++){const p=e/7*PI*2,o=(e+1)/7*PI*2;tri(ground(X,Z),ground(X+cos(p)*r,Z+sin(p)*r*.82),ground(X+cos(o)*r,Z+sin(o)*r*.82),[LIME,OLD,CREAM][k%3]);}}}
  sceneryBatch(-44.5,-307,40,true);
  // Cairns on the side of the gorge.
  for(const [i,j] of [[-6.62,-41.5],[-6.58,-45.5],[-6.6,-48.5]]){const [x,Z]=cellCentre(i,j);let y=height(x,Z)-.06;for(let q=0;q<5;q++){const r=.44-.075*q,h=.2-.02*q;sphere(x+rnd(-.05,.05),y+h*.6,Z+rnd(-.05,.05),r,h,r*.9,[OLD,LIME,CREAM][(q+(j|0)+99)%3],7,3);y+=h*1.15;}}
  sceneryBatch(-41.6,-307,32);
 }

 // 20. A hollow of white flowers. From afar its rim is a white line on the hill; within, the near ground rises on every side,
 // and nothing is left but flowers and sky.
 {
  const [x,z]=cellCentre(...NORTHLAND.hollow.at),{crest}=NORTHLAND.hollow,white=['f7f4ea','ece9dd','fffdf5','e4e4da'].map(hex),stem=hex('8ea586');
  const bloom=(X,Z,s,l,n)=>{const y=height(X,Z),a=rnd(0,PI*2),tx=rnd(-.12,.12)*l,tz=rnd(-.12,.12)*l,o=[X+tx,y+l,Z+tz],c=white[(X*7+Z*3+900|0)%4];tri([X-.012,y-.02,Z],[X+.012,y-.02,Z],o,stem);for(let k=0;k<n;k++){const p=a+k/n*PI*2,w=PI/n*.86;tri(o,[o[0]+cos(p-w)*s,o[1]+s*.34,o[2]+sin(p-w)*s],[o[0]+cos(p+w)*s,o[1]+s*.34,o[2]+sin(p+w)*s],c);}};
  // Close on the rim, in drifts on the slopes, a few on the outer side.
  const drifts=Array.from({length:22},()=>[rnd(0,PI*2),rnd(3.4,10.5),rnd(.9,2.1)]);
  for(let k=0;k<900;k++){const a=rnd(0,PI*2),d=crest+rnd(-2.3,2.3)*rnd(.3,1);bloom(x+cos(a)*d,z+sin(a)*d,rnd(.11,.19),rnd(.16,.4),k%3?4:5);}
  for(const [a,d,r] of drifts)for(let k=0;k<26;k++){const b=rnd(0,PI*2),q=r*Math.sqrt(rnd(0,1));bloom(x+cos(a)*d+cos(b)*q,z+sin(a)*d+sin(b)*q,rnd(.12,.2),rnd(.18,.44),5);}
  for(let k=0;k<520;k++){const a=rnd(0,PI*2),d=14+9*rnd(0,1)**1.6;bloom(x+cos(a)*d,z+sin(a)*d,rnd(.11,.17),rnd(.14,.3),4);}
  for(let k=0;k<420;k++){const a=rnd(0,PI*2),d=rnd(1.5,14.5),X=x+cos(a)*d,Z=z+sin(a)*d,y=height(X,Z),b=rnd(0,PI),h=rnd(.16,.4),w=rnd(.02,.035);tri([X-cos(b)*w,y-.02,Z-sin(b)*w],[X+cos(b)*w,y-.02,Z+sin(b)*w],[X+rnd(-.09,.09),y+h,Z+rnd(-.09,.09)],LEAF[k%4]);}
  sceneryBatch(x,z,24);
 }

 // 24. Stones across the still pool behind the spit, one bend after another. An older footbridge has left its posts beside them.
 {
  const S=NORTHLAND.stones,way=S.way.map(c=>cellCentre(...c)),[ox,oz]=north.poolAt,wet=hex('8e9791');
  const stone=(X,Z,r,top)=>{const n=9,a=rnd(0,1),rim=[],low=[];for(let k=0;k<n;k++){const p=a+k/n*PI*2,q=r*rnd(.86,1.08);rim.push([X+cos(p)*q,top-.05,Z+sin(p)*q*.92]);low.push([X+cos(p)*q*1.07,-.35,Z+sin(p)*q*.98]);}const c=[LIME,OLD,CREAM][(X*3+Z*5+1200|0)%3];for(let k=0;k<n;k++){const e=(k+1)%n;tri([X,top,Z],rim[e],rim[k],c);quad(rim[k],rim[e],low[e],low[k],wet);}};
  for(let n=1;n<way.length;n++){const [a,b]=[way[n-1],way[n]];for(let k=0;k<5;k++){const t=k/5,X=a[0]+(b[0]-a[0])*t,Z=a[1]+(b[1]-a[1])*t;if(height(X,Z)>S.level-.02)continue;const u=(b[0]-a[0])/C,v=(b[1]-a[1])/C,o=k?rnd(-.13,.13):0;stone(X-v*o,Z+u*o,k?rnd(.52,.64):.92,S.level);}}
  // A last stone for the end that lies on the sand, and two that nobody steps on.
  for(const [i,j,r] of [[20.42,-22.7,.42],[21.6,-22.35,.36],[22.45,-22.5,.4]])stone(...cellCentre(i,j),r,.16);
  POOL_POSTS.forEach(([i,j,r,h],n)=>{const [X,Z]=cellCentre(i,j),bed=height(X,Z),lean=.05*sin(n*2.3);branch([X-lean*.6,bed-.2,Z],[X+lean,h,Z+lean*.5],r,PALE);sphere(X+lean,h,Z+lean*.5,r*1.02,r*.5,r*1.02,CREAM,7,2);branch([X,-.05,Z],[X+lean*.05,.16,Z],r*1.04,wet);});
  // One pair still carries its beam.
  {const [[a,b],[c,d]]=[POOL_POSTS[0],POOL_POSTS[1]].map(([i,j])=>cellCentre(i,j)),u=(c-a)*.18,v=(d-b)*.18;branch([a-u,2.3,b-v],[c+u,2.26,d+v],.09,WOOD);}
  // Dry grass on the spit.
  for(let k=0;k<70;k++){const t=rnd(0,1)*(north.line.length-1),q=min(north.line.length-2,Math.floor(t)),f=t-q,[a,b]=[north.line[q],north.line[q+1]],X=a[0]+(b[0]-a[0])*f+rnd(-1.9,1.9),Z=a[1]+(b[1]-a[1])*f+rnd(-1.9,1.9);if(height(X,Z)>.5)spray(X,height(X,Z)-.03,Z,5,rnd(.25,.45),.028,1.1);}
  sceneryBatch(ox,oz,34);
 }
 void cone;
}

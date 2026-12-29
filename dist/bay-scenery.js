// Ground, quays, decks and the ordinary buildings of the ruined bay. Geometry only; the plan comes from bay-map.js and
// the monuments, small things and people from bay-landmarks.js.
const {BAY_CELL:C,BAY_GROUND:G,BAY_COASTS,BAY_SIZE,BRIDGE,bayDecks,bayRoads,baySolid,bayFloors,bayLots,bayHalls,bayProps,bayArcade,bayRandom,shoreDistance,groundHeight,beachAmount,deckAt,deckHeight,bayOpen,bayStep,baySecrets}=await import('./bay-map.js'+new URL(import.meta.url).search);
const {Mesh,hex,blend,tone,PAINT,WINDOWS,GROUND,LEAF,SHINE,PANEL,MOSAIC}=await import('./bay-mesh.js'+new URL(import.meta.url).search);
const {createLanes}=await import('./grid.js'+new URL(import.meta.url).search);
const {buildBayLandmarks}=await import('./bay-landmarks.js'+new URL(import.meta.url).search);
const {createAnswers}=await import('./answers.js'+new URL(import.meta.url).search);
const {HEADS}=await import('./spots.js'+new URL(import.meta.url).search);
const {buildBaySecrets}=await import('./bay-secrets.js'+new URL(import.meta.url).search);
const {buildBayRoadside}=await import('./bay-roadside.js'+new URL(import.meta.url).search);
const {sin,cos,hypot,PI,max,min,abs,floor,ceil,round,sqrt}=Math;
const key=(i,j)=>i+','+j,clamp=(v,a,b)=>max(a,min(b,v));
export const BAY_PAL=Object.freeze(Object.fromEntries(Object.entries({
 concrete:'bdb4a8',pale:'d8cfc0',dark:'6f6a70',rust:'a35c3c',teal:'5f9e9a',coral:'d98c70',mustard:'d9ab52',turquoise:'4fa1a6',cream:'eadfc6',ink:'39415a',red:'b9483c',olive:'808f58',pink:'e8aab2',plum:'7d6a94',wood:'8a6a52',
 leaf:'7f9a5a',leaf2:'9bab5e',leaf3:'5f8560',pine:'4f7461',pine2:'64856a',gold:'e3b14f',gold2:'efc765',blossom:'f0b9c6',blossom2:'f7d3d6',blossom3:'dd93ab',straw:'d9c088',plume:'efe3c4',steel:'8d99a6'}).map(([k,v])=>[k,hex(v)])));
const P=BAY_PAL;
// The evening light is baked with a sun a little higher than the disc in the sky, so that streets keep pools of gold.
const RISE=.40,LIGHT=[-1,RISE,-.13],LL=hypot(...LIGHT);
export const BAY_LIGHT=new Float32Array(LIGHT.map(v=>v/LL));

// One picture of the whole plan, read by the shaders: r the height of the evening shadow, g how open the sky is,
// b hollows where rain stays (on land) or nearness of the shore (on water), a paving.
export function bakeBayMap(){
 const step=1.25,x0=-30,z0=-30,w=672,h=612,top=new Float32Array(w*h),shade=new Float32Array(w*h),solid=new Float32Array(w*h),data=new Uint8Array(w*h*4);
 const cast=(ax,az,bx,bz,height)=>{for(let j=max(0,round((az-z0)/step));j<min(h,round((bz-z0)/step));j++)for(let i=max(0,round((ax-x0)/step));i<min(w,round((bx-x0)/step));i++){const k=j*w+i;top[k]=max(top[k],height);if(height>5)solid[k]=1;}};
 for(const l of bayLots){const t={grove:8,court:0,wheelLeg:0,crane:0,monument:16,statue:12,dish:14,ringLeg:0,pyramidLeg:12,watertower:20}[l.kind]??l.h;if(t)cast(l.x-l.w*C/2+.8,l.z-l.d*C/2+.8,l.x+l.w*C/2-.8,l.z+l.d*C/2-.8,G+t);}
 for(const b of bayHalls)cast((b.i0-.5)*C,(b.j0-.5)*C,(b.i1+.5)*C,(b.j1+.5)*C,G+b.h);
 for(const [k,s] of baySolid)if(s.kind==='saucer'){const [i,j]=k.split(',').map(Number);cast((i-.5)*C,(j-.5)*C,(i+.5)*C,(j+.5)*C,G+11);}
 cast((64.2)*C,(79.2)*C,(75.8)*C,(90.8)*C,G+25);cast((18.5)*C,(64.5)*C,(29.5)*C,(67.5)*C,G+30);cast((bayArcade.i0-.5)*C,(bayArcade.j-.5)*C,(bayArcade.i1+.5)*C,(bayArcade.j+.5)*C,G+9);
 // Sweep from the west: shadows lean east and a little south.
 const drop=RISE*step,drift=.13;
 for(let i=1;i<w;i++)for(let j=0;j<h;j++){const q=clamp(j-drift,0,h-1),a=floor(q),f=q-a,b=min(h-1,a+1),p=i-1,read=r=>max(top[r*w+p],shade[r*w+p]-drop);shade[j*w+i]=read(a)*(1-f)+read(b)*f;}
 // Openness: the building mask blurred twice.
 let blur=solid;for(const r of [5,5]){for(const [dx,dz] of [[1,0],[0,1]]){const out=new Float32Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){let s=0;for(let t=-r;t<=r;t++){const a=clamp(i+dx*t,0,w-1),b=clamp(j+dz*t,0,h-1);s+=blur[b*w+a];}out[j*w+i]=s/(2*r+1);}blur=out;}}
 // Shore distance on a coarse grid, read back smoothly.
 const cw=226,ch=206,coarse=new Float32Array(cw*ch);for(let j=0;j<ch;j++)for(let i=0;i<cw;i++)coarse[j*cw+i]=shoreDistance(-4+i*.5,-4+j*.5);
 const shore=(i,j)=>{const u=clamp((i+4)*2,0,cw-1.001),v=clamp((j+4)*2,0,ch-1.001),a=floor(u),b=floor(v),f=u-a,g=v-b,k=b*cw+a;return (coarse[k]*(1-f)+coarse[k+1]*f)*(1-g)+(coarse[k+cw]*(1-f)+coarse[k+cw+1]*f)*g;};
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const k=j*w+i,x=x0+(i+.5)*step,z=z0+(j+.5)*step,a=x/C,b=z/C,ci=round(a),cj=round(b),d=shore(a,b),id=key(ci,cj),paved=bayRoads.has(id)||bayFloors.has(id);
  data[k*4]=clamp((shade[k]+3)/90,0,1)*255;data[k*4+1]=clamp(1-blur[k]*1.25,0,1)*255;
  data[k*4+2]=(d>0?clamp(.62+.38*sin(a*1.9+sin(b*1.3)*2)*sin(b*1.7+a*.4)-beachAmount(a,b)*2,0,1):clamp(1+d/2.2,0,1))*255;
  // Paving keeps ragged edges where only one side of a cell is a street.
  let q=paved?1:0;if(paved){const u=a-ci,v=b-cj,need=(di,dj)=>bayRoads.has(key(ci+di,cj+dj))||bayFloors.has(key(ci+di,cj+dj));if(u>.36&&!need(1,0)||u<-.36&&!need(-1,0)||v>.36&&!need(0,1)||v<-.36&&!need(0,-1))q=.42;}else if(baySolid.has(id)&&!baySolid.get(id).prop&&baySolid.get(id).kind!=='grove')q=.55;
  data[k*4+3]=q*255;
 }
 return {data,w,h,x:x0,z:z0,step,shore};
}

export function buildBayScenery(){
 const rnd=bayRandom(4471),chunks=[],buckets=new Map(),glows=[],signs=[],movers=[],people=[],sheer=new Mesh(4096),map=bakeBayMap();
 const SPAN=8*C;
 // Things are gathered into 60 m squares per layer: structures (also reflected), details near the walker, and grasses.
 const LAYERS={solid:{range:1500,mirror:true},detail:{range:230,mirror:false},trim:{range:290,mirror:false},near:{range:115,mirror:false},far:{range:4000,mirror:true},ground:{range:1500,mirror:false}};
 const mesh=(x,z,layer='solid')=>{const k=layer+':'+floor(x/SPAN)+','+floor(z/SPAN);let m=buckets.get(k);if(!m){m=new Mesh();m.layer=layer;buckets.set(k,m);}return m;};
 const single=(layer='solid')=>{const m=new Mesh();m.layer=layer;buckets.set(layer+':own'+buckets.size,m);return m;};
 // Light kinds: 0 steady, 1 breathing, 2 blinking, 3 adrift.
 const glow=(x,y,z,size,colour,kind=0)=>glows.push(x,y,z,size,colour[0],colour[1],colour[2],kind/4);
 const sign=(text,x,y,z,w,h,yaw=0,style='paint')=>signs.push({text,x,y,z,w,h,yaw,style});
 const kit={rnd,mesh,single,glow,sign,movers,people,sheer,P,C,G,ground:(x,z)=>groundHeight(x/C,z/C),lanes:createLanes({cell:C,open:bayOpen,step:bayStep})};const {on,off}=kit.lanes;
 const WARM=hex('ffc27a'),COOL=hex('a8e4d8'),ROSE=hex('ff9d9a');kit.WARM=WARM;kit.COOL=COOL;kit.ROSE=ROSE;

 // ---- Ground and quay walls ----
 const soil=(i,j)=>{
  const t=.5+.5*sin(i*.37+sin(j*.29)*1.6)*sin(j*.33+i*.11);let c=blend(hex('8f9a5c'),hex('b7a865'),t);
  if(i<44&&j>58)c=blend(c,hex('7f9b78'),.5);if(j<24)c=blend(c,hex('93a77c'),.6);if(i>60&&j>64)c=blend(c,hex('8d9a70'),.45);
  return c;
 };
 const floorKinds={plaza:1,hall:2,tile:3,board:4,yard:2};
 const blockSpan=8;
 for(let bj=-4;bj<98;bj+=blockSpan)for(let bi=-4;bi<108;bi+=blockSpan){
  let steep=false,any=false;for(let b=0;b<=blockSpan;b++)for(let a=0;a<=blockSpan;a++){const i=bi+a,j=bj+b;if(map.shore(i,j)>-.8)any=true;if(any&&!steep){const h=groundHeight(i,j);if(abs(h-G)>.32&&map.shore(i,j)>-.4)steep=true;}}
  if(!any)continue;
  const q=steep?4:2,n=blockSpan*q,m=single('ground'),D=[],H=[];m.steep=steep;
  for(let b=0;b<=n;b++)for(let a=0;a<=n;a++){const i=bi+a/q,j=bj+b/q,d=steep||map.shore(i,j)<1.2?shoreDistance(i,j):map.shore(i,j);D.push(d);H.push(d>-.9?groundHeight(i,j):G);}
  const k=(a,b)=>b*(n+1)+a,rise=(a,b)=>H[k(clamp(a,0,n),clamp(b,0,n))];
  // Slopes and soil run on across the squares, so the land has no facets.
  const lay=(p,u,v)=>m.put(p,steep?[rise(u-1,v)-rise(u+1,v),2*C/q,rise(u,v-1)-rise(u,v+1)]:[0,1,0],1,soil(p[0]/C,p[2]/C));
  for(let b=0;b<n;b++)for(let a=0;a<n;a++){
   const ids=[k(a,b),k(a+1,b),k(a+1,b+1),k(a,b+1)],ds=ids.map(v=>D[v]);if(ds.every(v=>v<=0))continue;
   const pts=[[a,b],[a+1,b],[a+1,b+1],[a,b+1]].map(([u,v],t)=>[(bi+u/q)*C+.031,H[ids[t]],(bj+v/q)*C+.023]),ci=bi+(a+.5)/q,cj=bj+(b+.5)/q,id=key(round(ci),round(cj)),beach=beachAmount(ci,cj)>.3;
   m.mat(GROUND,0,beach?5:floorKinds[bayFloors.get(id)]||0).col(soil(ci,cj));
   if(ds.every(v=>v>0)){const at=[[a,b],[a+1,b],[a+1,b+1],[a,b+1]];for(const t of [0,3,2,0,2,1])lay(pts[t],...at[t]);continue;}
   const poly=[],cut=[];
   for(let t=0;t<4;t++){const u=(t+1)%4;if(ds[t]>0)poly.push(pts[t]);if(ds[t]>0!==ds[u]>0){const f=ds[t]/(ds[t]-ds[u]),c=[0,1,2].map(v=>pts[t][v]+(pts[u][v]-pts[t][v])*f);poly.push(c);cut.push(c);}}
   for(let t=2;t<poly.length;t++)for(const p of [poly[0],poly[t],poly[t-1]])lay(p,a+(p===pts[1]||p===pts[2]?1:0),b+(p===pts[2]||p===pts[3]?1:0));
   if(cut.length===2&&!beach&&(cut[0][1]>.2||cut[1][1]>.2)){const [u,v]=cut;m.mat(PAINT,70,150,3).col(hex('9b9389')).quad([u[0],-1.6,u[2]],[v[0],-1.6,v[2]],v,u,[.5,.5,1,1]);m.mat(PAINT,30,90,3).col(hex('b9b0a3'));m.quad([u[0],u[1]+.16,u[2]],[v[0],v[1]+.16,v[2]],v,u);}
  }
 }
 // The shore: an old iron railing, bent and with gaps, along the walkable quays.
 for(const name of ['toyosu','ariake','daiba','shibaura']){
  const p=BAY_COASTS[name];for(let e=0;e<p.length;e++){
   const [ax,az]=p[e],[bx,bz]=p[(e+1)%p.length],len=hypot(bx-ax,bz-az)*C,steps=round(len/3.7),nx=-(bz-az)/len*C,nz=(bx-ax)/len*C;
   for(let s=0;s<steps;s++){const pos=t=>{let i=ax+(bx-ax)*t,j=az+(bz-az)*t;const w=shoreDistance(i+nx*.09,j+nz*.09)>0?1:-1;return [i+nx*.09*w,j+nz*.09*w];},[i,j]=pos((s+.5)/steps);
    if(i<9||i>100||j<2||j>93||beachAmount(i,j)>.02||rnd()<.3)continue;if(bayDecks.some(d=>d.points.some(([u,v])=>hypot(u-i,v-j)<2.2)))continue;
    const [u0,v0]=pos(s/steps),[u1,v1]=pos((s+1)/steps),lean=(rnd()-.5)*.25,
     // Where a way leads over the railing it is gone: those lengths are bent into a sheet nobody draws.
     gone=[0,.1,.2,.3,.4,.5,.6,.7,.8,.9,1].some(t=>on((u0+(u1-u0)*t)*C,(v0+(v1-v0)*t)*C,.45)),m=(gone?new Mesh(256):mesh(i*C,j*C,'detail')).mat(PAINT,190,30,s).col(rnd()<.5?P.teal:P.pale),a=[u0*C,groundHeight(u0,v0),v0*C],b=[u1*C,groundHeight(u1,v1),v1*C];
    m.strut(a,[a[0]+lean,a[1]+1.08,a[2]],.045);for(const h of [.55,1.05])m.strut([a[0]+lean*h,a[1]+h,a[2]],[b[0],b[1]+h-(rnd()<.15?.4:0),b[2]],.03);}
  }
 }

 // ---- Trees and grasses ----
 const LEAVES={tree:[P.leaf,P.leaf2,P.leaf3],pine:[P.pine,P.pine2,P.leaf3],ginkgo:[P.gold,P.gold2,hex('d99a45')],cherry:[P.blossom,P.blossom2,P.blossom3],copper:[hex('c97b52'),hex('d99a62'),hex('a85c4c')]};
 function tree(x,z,kind='tree',size=1,y=groundHeight(x/C,z/C)){
  const m=mesh(x,z,'solid'),lean=(rnd()-.5)*1.4*size,h=(kind==='pine'?5.6:4.4)*size*(.85+.3*rnd());
  m.mat(PAINT,20,90,rnd()*255).col(P.wood);m.sway=0;
  m.strut([x,y-.3,z],[x+lean*.45,y+h*.55,z+lean*.2],.30*size,.2*size);m.strut([x+lean*.45,y+h*.55,z+lean*.2],[x+lean,y+h,z+lean*.5],.2*size,.1*size);
  const pads=kind==='pine'?[[0,1.02,2.5],[.95,.80,1.9],[-1.1,.72,2.0],[.3,.60,1.6]]:kind==='cherry'?[[0,1.05,2.9],[1.7,.9,2.2],[-1.8,.86,2.3],[.2,.92,2.4]]:[[0,1.12,2.4],[1.1,.92,1.9],[-1.2,.9,1.8]];
  // What has fallen lies in a ring below.
  if(kind==='ginkgo'||kind==='cherry'){const g=mesh(x,z,'near').mat(LEAF,0,0,5);for(let k=0;k<34*size;k++){const a=rnd()*PI*2,q=sqrt(rnd())*4.6*size,X=x+cos(a)*q,Z=z+sin(a)*q,Y=groundHeight(X/C,Z/C)+.045,w=.07+.07*rnd(),t=rnd()*PI;g.col(LEAVES[kind][floor(rnd()*3)]).quad([X-w*cos(t),Y,Z-w*sin(t)],[X+w*.7*sin(t),Y+.02,Z-w*.7*cos(t)],[X+w*cos(t),Y,Z+w*sin(t)],[X-w*.7*sin(t),Y+.02,Z+w*.7*cos(t)]);}}
  for(const [o,e,r] of pads){const a=rnd()*PI*2,px=x+lean*e+o*size*cos(a),pz=z+lean*.4+o*size*sin(a),py=y+h*e+(kind==='pine'?.2:.5)*size;if(o)m.mat(PAINT,20,90,3).col(P.wood).strut([x+lean*.5,y+h*.6,z+lean*.25],[px,py,pz],.1*size,.05*size);
   m.mat(LEAF,0,0,rnd()*255);m.leaves(rnd,px,py,pz,r*size,r*size*(kind==='pine'?.34:.62),r*size,round((kind==='pine'?17:21)*(.55+.5*size)),(kind==='cherry'?.52:.62)*size**.45,LEAVES[kind]);
   mesh(x,z,'trim').mat(LEAF,0,0,rnd()*255).leaves(rnd,px,py,pz,r*size*1.04,r*size*(kind==='pine'?.36:.66),r*size*1.04,round((kind==='pine'?26:34)*(.55+.5*size)),(kind==='cherry'?.34:.42)*size**.45,LEAVES[kind]);}
 }
 kit.tree=tree;kit.LEAVES=LEAVES;
 // Pampas stands as high as the eye: blades that would cross the walker's way part a little to its side.
 const parted=(x,z)=>{const [a,b]=off(x,z,.62);return [a-x,b-z];};
 const bare=new Set(baySecrets.flatMap(s=>[[s.i,s.j],[s.i+HEADS[s.heading][0],s.j+HEADS[s.heading][1]]]).map(c=>key(...c)));
 function clump(x,z,kind,y=groundHeight(x/C,z/C)){
  // Tall grass keeps out of the cells where something waits; it is drawn all the same, on a sheet that is thrown away, so
  // that everything after it falls where it always fell.
  const plume=kind==='susuki',m=(plume&&bare.has(key(round(x/C),round(z/C)))?new Mesh(64):mesh(x,z,'near')).mat(LEAF,0,0,rnd()*255),n=plume?11:6;
  for(let k=0;k<n;k++){
   const a=rnd()*PI*2,h=(plume?1.5:.45)*(.6+.7*rnd()),s=(plume?.5:.32)*(.4+rnd()),[ox,oz]=plume?parted(x+cos(a)*s*1.7,z+sin(a)*s*1.7):[0,0],bx=x+cos(a)*s*.4+ox,bz=z+sin(a)*s*.4+oz,tx=x+cos(a)*s*1.7+ox,tz=z+sin(a)*s*1.7+oz,w=plume?.045:.055,c=plume?blend(P.straw,P.leaf2,rnd()*.5):blend(P.leaf2,P.straw,rnd());
   m.col(c).tri([bx-w*sin(a),y-.05,bz+w*cos(a)],[bx+w*sin(a),y-.05,bz-w*cos(a)],[tx,y+h,tz],[.6,.6,1.08],[0,0,plume?1:.5]);
   if(plume&&k%2===0){m.col(blend(P.plume,P.pink,rnd()*.35));for(const o of [-.035,.035])m.tri([tx-o,y+h*.74,tz],[tx+o*1.3,y+h*.96,tz+o],[tx+cos(a)*.26,y+h*1.16,tz+sin(a)*.26],[.92,1.02,1.1],[.7,.9,1]);}
  }
 }
 kit.clump=clump;
 const petals=[hex('f2b7c4'),hex('f7e6c8'),hex('e58ea2'),hex('c7a4dc'),hex('f3cf6b')];
 for(let j=1;j<=94;j++)for(let i=1;i<=100;i++){
  const id=key(i,j),s=baySolid.get(id),road=bayRoads.has(id),paved=road||bayFloors.has(id);
  if(deckAt(i,j)||shoreDistance(i,j)<.35||(s&&!s.prop&&!['grove','wheelLeg','ringLeg','crane','court','monument'].includes(s.kind)))continue;
  const beach=beachAmount(i,j);if(beach>.5)continue;
  const n=paved?(rnd()<.34?1:0):s&&s.kind==='grove'?4:5;
  for(let k=0;k<n;k++){const edge=paved?(rnd()<.5?-1:1)*(.40+.08*rnd()):rnd()-.5,u=rnd()-.5,flip=rnd()<.5,x=(i+(flip?edge:u))*C,z=(j+(flip?u:edge))*C;if(shoreDistance(x/C,z/C)<.16||groundHeight(x/C,z/C)<.2)continue;
   clump(x,z,!paved&&rnd()<.12?'susuki':'grass');
   if(!paved&&rnd()<.17){const m=mesh(x,z,'near').mat(LEAF,0,0,9),y=groundHeight(x/C,z/C);const c=petals[floor((sin(i*.31)*sin(j*.27)*.5+.5)*3+rnd()*2)%5];for(let t=0;t<4;t++){const px=x+(rnd()-.5)*1.4,pz=z+(rnd()-.5)*1.4,h=.35+.4*rnd(),a=rnd()*PI;m.col(c);m.sway=.5;m.quad([px-.09*cos(a),y+h,pz-.09*sin(a)],[px,y+h+.09,pz],[px+.09*cos(a),y+h,pz+.09*sin(a)],[px,y+h-.05,pz+.02]);m.col(P.leaf).tri([px-.012,y,pz],[px+.012,y,pz],[px,y+h,pz]);m.sway=0;}}
  }
 }

 // ---- Ordinary buildings ----
 const spread=(x,z,yaw,w,h,y,m)=>{ // ivy hanging on a wall
  const n=round(w*h*1.05);for(let k=0;k<n;k++){const u=(rnd()-.5)*w,v=rnd()**1.6*h,s=.26+.26*rnd(),a=rnd()*PI;m.at(x,y+v,z,yaw).col(tone(LEAVES.tree[floor(rnd()*3)],.8+.35*rnd()));m.sway=.12;m.quad([u-s*cos(a),-s*sin(a)*.8,.12+.2*rnd()],[u+s*.5*sin(a),-s*.5*cos(a),.2],[u+s*cos(a),s*sin(a)*.8,.12+.2*rnd()],[u-s*.5*sin(a),s*.5*cos(a),.25]);m.end();}m.sway=0;
 };
 const roofThings=(m,x,y,z,w,d,tall)=>{
  m.mat(PAINT,90,60,rnd()*255);
  for(let k=0;k<2+rnd()*3;k++){const u=x+(rnd()-.5)*w*.6,v=z+(rnd()-.5)*d*.6;if(rnd()<.4){m.col(P.steel).lathe(u,y,v,[[1,0],[1,1.7],[.2,2.1],[0,2.1]],8);for(const [a,b] of [[-.7,-.7],[.7,-.7],[.7,.7],[-.7,.7]])m.strut([u+a,y,v+b],[u+a,y+.1,v+b],.08);}else m.col(P.concrete).box(u,y,v,2+rnd()*2.4,1.4+rnd()*1.6,1.8+rnd()*1.6);}
  if(rnd()<.8){const u=x+(rnd()-.5)*w*.5,v=z+(rnd()-.5)*d*.5,h=3+rnd()*5;m.col(P.rust).strut([u,y,v],[u,y+h,v],.07,.04);for(let k=0;k<3;k++)m.strut([u-.9+k*.2,y+h-.4-k*.5,v],[u+.9-k*.2,y+h-.4-k*.5,v],.035);if(tall)glow(u,y+h+.2,v,5.5,hex('ff5a48'),2);}
  if(rnd()<.45)m.mat(LEAF,0,0,5).leaves(rnd,x+(rnd()-.5)*w*.5,y+1.2,z+(rnd()-.5)*d*.5,2.2,1.4,2.2,18,.8,LEAVES[rnd()<.3?'copper':'tree']);
 };
 const FACES=[hex('d6b79c'),hex('c9c3ba'),hex('b98f86'),hex('a7b5b4'),hex('dcc9a0'),hex('9d93ab'),hex('cf9b84')];
 function tower(l){
  const m=mesh(l.x,l.z),r=bayRandom(l.seed),w=l.w*C-1.7,d=l.d*C-1.7,style=[1,2,1,0][floor(r()*4)],storey=style===1?3.1:2.7,c=style===1?blend(P.steel,FACES[floor(r()*7)],.4):FACES[floor(r()*7)],cut=r();
  const wall=(x,z,a,b,h)=>{m.mat(WINDOWS,style,storey*20,l.seed%251).col(c).box(x,G-.4,z,a,h+.4,b,.8,tone(P.concrete,.9));};
  let top=l.h;
  if(cut<.45&&w>10){const s=r()<.5?1:-1,a=w*(.5+.16*r()),low=l.h*(.6+.2*r());wall(l.x+s*(w-a)/2,l.z,a,d,l.h);wall(l.x-s*a/2,l.z,w-a,d*.94,low);roofThings(m,l.x-s*a/2,G+low,l.z,w-a,d,false);roofThings(m,l.x+s*(w-a)/2,G+l.h,l.z,a,d,true);}
  else if(cut<.8){ // the top storeys have opened: bare floors and columns, and things growing on them
   const solid=l.h*(.70+.1*r());wall(l.x,l.z,w,d,solid);let y=G+solid,a=w,b=d,ox=0,oz=0;m.mat(PAINT,90,80,l.seed&255);
   for(let k=0;k<4;k++){m.col(P.concrete).box(l.x+ox,y,l.z+oz,a,.32,b);for(const [u,v] of [[-.44,-.44],[.44,-.44],[.44,.44],[-.44,.44],[0,.44],[0,-.44]])if(r()<.85)m.strut([l.x+ox+u*a,y,l.z+oz+v*b],[l.x+ox+u*a+(r()-.5)*.3,y+(r()<.8?storey:storey*.5),l.z+oz+v*b],.24);if(r()<.6)m.mat(LEAF,0,0,k).leaves(rnd,l.x+ox+(r()-.5)*a*.7,y+1,l.z+oz+(r()-.5)*b*.7,1.8,1.1,1.8,14,.8,LEAVES.tree).mat(PAINT,90,80,3);if(r()<.35)glow(l.x+ox,y+1.6,l.z+oz,9,WARM,1);y+=storey;ox+=(r()-.5)*1.6;oz+=(r()-.5)*1.6;a*=.86;b*=.88;}
   m.mat(PAINT,200,0,9).col(P.rust);for(let k=0;k<7;k++)m.strut([l.x+(r()-.5)*a,y-storey,l.z+(r()-.5)*b],[l.x+(r()-.5)*a*1.1,y+r()*2,l.z+(r()-.5)*b],.035);top=y-G;
  }else{wall(l.x,l.z,w,d,l.h);m.mat(PAINT,60,40,2).col(tone(c,.86)).box(l.x,G+l.h,l.z,w*1.04,.7,d*1.04);roofThings(m,l.x,G+l.h+.7,l.z,w,d,true);}
  m.mat(PAINT,90,70,l.seed&255).col(tone(c,.72)).box(l.x,G+3.3,l.z,w+1.1,.32,d+1.1);
  const v=mesh(l.x,l.z,'trim').mat(LEAF,0,0,1);if(r()<.75)spread(l.x+(r()-.5)*w*.4,l.z+d/2,0,w*.5,8+r()*10,G,v);if(r()<.75)spread(l.x-w/2,l.z+(r()-.5)*d*.4,-PI/2,d*.6,7+r()*12,G,v);if(r()<.5)spread(l.x+w/2,l.z,PI/2,d*.6,9,G,v);
  m.at(0,0,0).end();
 }
 let block=1;
 function danchi(l){
  const m=mesh(l.x,l.z),r=bayRandom(l.seed),long=l.w>=l.d,L=(long?l.w:l.d)*C-1.8,D=min(6.4,(long?l.d:l.w)*C-1.2),storey=2.7,n=round(l.h/storey),H=n*storey,c=blend(hex('dccdb4'),[hex('c7d0c8'),hex('e0b9a4'),hex('cdbfd0')][floor(r()*3)],.55),yaw=long?0:PI/2,no=block++;
  m.at(l.x,G,l.z,yaw);
  m.mat(WINDOWS,0,storey*20,l.seed%251).col(c).box(0,-.4,0,L,H+.4,D,.82,tone(P.concrete,.92));
  const f9=mesh(l.x,l.z,'trim').at(l.x,G,l.z,yaw);
  // Real balconies on the sunny side, stair towers behind, and a number big enough to find your way home by.
  for(let f=0;f<n;f++){const y=f*storey;f9.mat(PAINT,46,60,(l.seed+f)&255).col(tone(c,1.02));for(let s=0;s<L/6.2-1;s++){if(r()<.07)continue;const x=-L/2+3.1+s*6.2;f9.box(x,y+.02,D/2+.62,6.0,.16,1.25);f9.box(x,y+.16,D/2+1.2,6.0,.88,.09,.95);f9.box(x-3.05,y,D/2+.6,.14,storey,1.2);
    if(r()<.16){const w=1.2+r()*2.4,t=[P.cream,P.pink,P.turquoise,P.mustard,hex('f1ede2')];f9.mat(PAINT,0,0,1);f9.sway=.25;for(let k=0;k*.72<w;k++)f9.col(t[floor(r()*5)]).quad([x-1.6+k*.72,y+1.15,D/2+1.32],[x-1.0+k*.72,y+1.15,D/2+1.36],[x-1.0+k*.72,y+2.15,D/2+1.3],[x-1.6+k*.72,y+2.15,D/2+1.3]);f9.sway=0;f9.mat(PAINT,46,60,3).col(tone(c,1.02));}}}
  for(let s=0;s<L/12.4-.4;s++){const x=-L/2+6.2+s*12.4;m.mat(PAINT,60,70,s+3).col(tone(c,.93)).box(x,-.4,-D/2-.9,2.7,H+1.6,1.9,.8);for(let f=1;f<n;f++)m.mat(SHINE,r()<.2?120:0,0,f*13+s).col(r()<.4?WARM:tone(P.ink,.7),r()<.35?.9:.0).box(x,f*storey-.6,-D/2-1.88,1.1,.7,.05);}
  m.mat(PAINT,70,50,1).col(tone(c,.8)).box(0,H,0,L+.5,.55,D+.6);
  for(let k=0;k<L/9;k++){const m=f9;const x=-L/2+2+r()*(L-4);if(r()<.5){m.mat(PAINT,120,0,2).col(P.steel).lathe(x,H+.5,(r()-.5)*2.4,[[1.05,0],[1.05,1.8],[.15,2.2],[0,2.2]],9);}else{m.mat(PAINT,200,0,4).col(P.steel);const h=2+r()*1.8,z=(r()-.5)*3;m.strut([x,H+.5,z],[x+.2*(r()-.5),H+.5+h,z],.04);for(let q=0;q<4;q++)m.strut([x-.75+q*.09,H+h-.1-q*.26,z],[x+.75-q*.09,H+h-.1-q*.26,z],.025);}}
  m.mat(LEAF,0,0,1);if(r()<.6)m.leaves(rnd,(r()-.5)*L*.6,H+1.1,0,2.6,1.1,1.8,20,.7,LEAVES[r()<.3?'copper':'tree']);
  m.end();f9.end();
  const e=L/2+.06,cx=cos(yaw),sz=-sin(yaw);for(const s of [-1,1])sign(String(no),l.x+s*e*cx,G+H-3.6,l.z+s*e*sz,4.4,5,yaw+s*PI/2,'number');
  const vines=mesh(l.x,l.z,'trim').mat(LEAF,0,0,1);if(long){if(r()<.8)spread(l.x+(r()-.5)*L*.6,l.z+D/2+1.2,0,7,H*.5,G,vines);spread(l.x-L/2,l.z,-PI/2,D*.9,H*.55*r()+3,G,vines);}
 }
 function frame(l){
  const m=mesh(l.x,l.z),r=bayRandom(l.seed),w=l.w*C-1.8,d=l.d*C-1.8,storey=3.5,n=max(3,round(l.h/storey)),nx=max(2,round(w/5)),nz=max(2,round(d/5));
  for(let f=0;f<=n;f++){const y=G+f*storey,open=f/n;for(let a=0;a<nx;a++)for(let b=0;b<nz;b++){const x=l.x-w/2+(a+.5)*w/nx,z=l.z-d/2+(b+.5)*d/nz,edge=r();if(f>0&&edge<.86-open*.36){m.mat(PAINT,80,120,(f*17+a)&255).col(tone(P.concrete,.9+.12*r())).box(x,y-.34,z,w/nx+.02,.34,d/nz+.02);
     if(f<n&&r()<.3)m.mat(LEAF,0,0,f).leaves(rnd,x,y+.6,z,1.9,.8,1.9,12,.7,LEAVES[r()<.25?'copper':'tree']);
     if(r()<.10)glow(x,y+1.7,z,8,r()<.7?WARM:COOL,1);
     if(f<n&&r()<.26){const s=r()<.5;m.mat(PAINT,40,60,7).col([P.turquoise,P.coral,P.cream,P.mustard][floor(r()*4)]).box(x+(s?w/nx/2*(r()<.5?-1:1):0),y,z+(s?0:d/nz/2*(r()<.5?-1:1)),s?.16:w/nx*.9,storey*(.5+.45*r()),s?d/nz*.9:.16);}}}
    if(f<n)for(let a=0;a<=nx;a++)for(let b=0;b<=nz;b++)if(r()<1-open*.35){const x=l.x-w/2+a*w/nx,z=l.z-d/2+b*d/nz;m.mat(PAINT,100,90,a+b).col(P.concrete).box(x,y-(f?0:.4),z,.5,storey*(r()<.9?1:.55)+(f?0:.4),.5,.9);}}
  m.mat(PAINT,230,0,3).col(P.rust);for(let k=0;k<14;k++){const x=l.x+(r()-.5)*w,z=l.z+(r()-.5)*d,y=G+n*storey;m.strut([x,y-1,z],[x+(r()-.5)*1.5,y+.6+r()*2.4,z+(r()-.5)*1.5],.035);}
 }
 function warehouse(l){
  const m=mesh(l.x,l.z),r=bayRandom(l.seed),w=l.w*C-1.6,d=l.d*C-1.6,h=l.h,c=[P.teal,P.coral,P.concrete,P.mustard,P.plum][floor(r()*5)],along=w>=d;
  m.at(l.x,G,l.z,along?0:PI/2);const L=max(w,d),D=min(w,d),half=D/2;
  m.mat(PAINT,120,80,l.seed&255).col(blend(c,P.concrete,.35)).box(0,-.4,0,L,h*.7+.4,D,.8);
  for(let k=0;k<ceil(L/3);k++){if(r()<.12)continue;const x0=-L/2+k*3,x1=min(L/2,x0+3);m.mat(PAINT,170,40,k).col(tone(blend(P.rust,c,.4),.8+.3*r()));m.quad([x0,h*.68,-half-.5],[x1,h*.68,-half-.5],[x1,h,0],[x0,h,0]);m.quad([x0,h*.68,half+.5],[x1,h*.68,half+.5],[x1,h,0],[x0,h,0]);}
  for(const s of [-1,1])m.mat(PAINT,120,60,9).col(c).tri([s*L/2,h*.68,-half],[s*L/2,h*.68,half],[s*L/2,h,0]);
  m.mat(PAINT,200,0,5).col(tone(c,.6)).box(0,0,half+.03,L*.28,h*.5,.14);m.mat(SHINE,0,0,3).col(WARM,.8).box(L*.3,h*.42,half+.06,1.6,1,.06);glow(...m.go([L*.3,h*.5,half+.5]),6,WARM);
  m.end();
  if(r()<.8)sign(['第三倉庫','海の荷','ДОК 7','氷'][floor(r()*4)],l.x,G+h*.56,l.z+(along?D/2+.12:0)+(along?0:0),min(6,L*.3),1.6,along?0:PI/2,'paint');
 }
 const SHOPS=['喫茶 みなと','たばこ','純喫茶 宇宙','電器のヒカリ','貝がら時計店','洋品 あけぼの','レコード 夕凪','写真 半月堂','食堂 まるかげ','КИНО','帽子の店','玩具 ロケット','くすり','果物 八百星','理容 銀河'];let shopNo=0;
 function shop(l){
  const m=mesh(l.x,l.z),r=bayRandom(l.seed),w=l.w*C-.25,d=l.d*C-.7,h=l.h+floor(r()*3)*1.1,front=l.face===0?-1:1,c=[P.cream,P.coral,P.turquoise,P.mustard,P.pink,P.pale][floor(r()*6)];
  m.at(l.x,G,l.z,front>0?0:PI);
  m.mat(PAINT,60,50,l.seed&255).col(blend(c,P.concrete,.3)).box(0,-.4,-.2,w,h+.4,d,.86);
  m.mat(WINDOWS,2,56,l.seed%251).col(tone(blend(c,P.concrete,.3),1.03)).quad([-w/2,3.4,d/2-.18],[w/2,3.4,d/2-.18],[w/2,h,d/2-.18],[-w/2,h,d/2-.18]);
  // Below: shutters painted with pictures, an awning, and here and there a window still lit.
  const body=m;{const m=mesh(l.x,l.z,'trim').at(l.x,G,l.z,front>0?0:PI);
  const bays=max(2,round(w/3.4));for(let k=0;k<bays;k++){const x=-w/2+(k+.5)*w/bays,b=w/bays-.3,z=d/2-.16,lit=r()<.38;
   if(lit){m.mat(SHINE,0,0,k).col(blend(WARM,P.pink,r()*.5),.85).quad([x-b/2,.35,z],[x+b/2,.35,z],[x+b/2,2.7,z],[x-b/2,2.7,z]);m.mat(PAINT,0,0,1).col(P.ink);for(const t of [-.5,0,.5])m.box(x+t*b,.2,z+.06,.09,2.6,.09);for(let q=0;q<4;q++)m.mat(PAINT).col([P.red,P.teal,P.mustard,P.cream][q]).box(x-b*.36+q*b*.24,.35,z+.12,.34,.35+.5*r(),.2);glow(...m.go([x,1.8,z+.7]),7,WARM);}
   else{m.mat(PAINT,90,20,k).col([P.teal,P.pale,P.plum,P.steel][floor(r()*4)]);for(let q=0;q<9;q++)m.quad([x-b/2,.15+q*.3,z+.02+(q%2)*.05],[x+b/2,.15+q*.3,z+.02+(q%2)*.05],[x+b/2,.45+q*.3,z+.07-(q%2)*.05],[x-b/2,.45+q*.3,z+.07-(q%2)*.05]);
    const sun=[P.coral,P.mustard,P.pink,P.cream][floor(r()*4)];m.mat(PAINT,30,0,1).col(sun);const pts=[];for(let q=0;q<=12;q++){const a=q/12*PI;pts.push([x+cos(a)*b*.34,.75+sin(a)*b*.34,z+.12]);}m.fan(pts);m.col(tone(sun,.86));for(let q=0;q<3;q++)m.quad([x-b*.42,.3+q*.16,z+.12],[x+b*.42,.3+q*.16,z+.12],[x+b*.42,.38+q*.16,z+.12],[x-b*.42,.38+q*.16,z+.12]);}}
  const a1=[P.red,P.teal,P.mustard,P.ink][floor(r()*4)],strips=round(w/.8);for(let k=0;k<strips;k++){const x=-w/2+k*w/strips,s=w/strips;m.mat(PAINT,20,20,1).col(k%2?a1:P.cream).quad([x,3.35,d/2-.15],[x+s,3.35,d/2-.15],[x+s,2.72,d/2+.9],[x,2.72,d/2+.9]);m.quad([x,2.72,d/2+.9],[x+s,2.72,d/2+.9],[x+s,2.5,d/2+.9],[x,2.5,d/2+.9]);}
  m.end();}
  body.mat(PAINT,80,30,1).col(P.concrete).box(0,h,-.2,w+.3,.35,d+.3);
  const text=SHOPS[shopNo++%SHOPS.length],yaw=front>0?0:PI,neon=r()<.5?'neon':'board';sign(text,...m.go([0,4.05,d/2+.02]),min(w*.78,.92*text.length+1),1.15,yaw,neon);
  const side=r()<.5?-1:1;sign(text.replace(' ','　'),...m.go([side*w*.42,h*.66,d/2+.62]),.95,3.3,yaw+PI/2,'tall');sign(text.replace(' ','　'),...m.go([side*w*.42,h*.66,d/2+.60]),.95,3.3,yaw-PI/2,'tall');
  m.end();
 }
 function grove(l){
  const n=max(2,round(l.w*l.d*1.1)),r=bayRandom(l.seed),west=l.x<44*C;for(let k=0;k<n;k++){const x=l.x+(r()-.5)*(l.w*C-3),z=l.z+(r()-.5)*(l.d*C-3);tree(x,z,r()<.55?(west?'pine':'tree'):r()<.5?'tree':r()<.5?'copper':'cherry',1+r()*.9);}
  const m=mesh(l.x,l.z,'trim');for(let k=0;k<n*2;k++){const x=l.x+(r()-.5)*(l.w*C-1),z=l.z+(r()-.5)*(l.d*C-1);if(r()<.5)m.mat(PAINT,20,170,k).col(tone(P.concrete,.8)).ball(x,groundHeight(x/C,z/C)+.2,z,.8+r()*1.2,.5+r()*.7,.8+r(),7,4);else m.mat(LEAF,0,0,k).leaves(rnd,x,groundHeight(x/C,z/C)+.7,z,1.5,.8,1.5,16,.6,LEAVES.tree);}
 }
 for(const l of bayLots){if(l.kind==='tower')tower(l);else if(l.kind==='danchi')danchi(l);else if(l.kind==='frame')frame(l);else if(l.kind==='warehouse')warehouse(l);else if(l.kind==='shop')shop(l);else if(l.kind==='grove')grove(l);}

 // ---- Decks ----
 for(const d of bayDecks){
  const styleOf={pier:[P.wood,.5],stone:[P.pale,.7],arch:[P.coral,.8],broken:[P.concrete,1.1],girder:[P.teal,1],grand:[P.pale,1],guideway:[P.concrete,1.3],suspension:[P.pale,1.2]}[d.style],half=d.half*C,m0=styleOf[0];
  for(let k=1;k<d.points.length;k++){
   const [ax,az]=d.points[k-1],[bx,bz]=d.points[k],len=d.at[k]-d.at[k-1],ux=(bx-ax)/len,uz=(bz-az)/len,px=-uz,pz=ux;
   const corner=q=>{const a=d.points[q-1],b=d.points[q],c=d.points[q+1];if(!a||!c)return 0;return Math.sign((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]));};
   const c0=corner(k-1),c1=corner(k),from=c0?-d.half:0,to=len+(c1?d.half:0),steps=max(1,round((to-from)*3));
   const at=(s,o)=>{const t=clamp(s,0,len);return [(ax+ux*s+px*o/C)*C+.027,deckHeight(d,d.at[k-1]+t)+.03,(az+uz*s+pz*o/C)*C+.019];};
   for(let q=0;q<steps;q++){
    const s0=from+(to-from)*q/steps,s1=from+(to-from)*(q+1)/steps,A=at(s0,-half),B=at(s0,half),D=at(s1,half),E=at(s1,-half),m=mesh(A[0],A[2]),mx=(A[0]+D[0])/2/C,mz=(A[2]+D[2])/2/C,over=A[1]-groundHeight(mx,mz)>.6||shoreDistance(mx,mz)<0;
    const broken=d.style==='broken'&&k===2&&q>steps-5;
    if(d.style==='pier')m.mat(GROUND,0,4).col(P.wood);else m.mat(GROUND,0,d.style==='grand'||d.style==='stone'?1:0).col(P.concrete);
    if(!broken){m.quad(A,B,D,E);if(over){const T=styleOf[1],low=p=>[p[0],p[1]-T,p[2]];m.mat(PAINT,60,60,q).col(m0);m.quad(low(A),low(E),E,A,[.7,.7,1,1]);m.quad(low(B),low(D),D,B,[.7,.7,1,1]);m.col(tone(m0,.72)).quad(low(A),low(B),low(D),low(E));if(q===steps-1&&(k===d.points.length-1||d.style==='broken'))m.quad(low(D),low(E),E,D);}}
    // Edges: a kerb and railing wherever stepping off is not possible.
    for(const side of [-1,1]){const inner0=c0&&c0===side,inner1=c1&&c1===side,mid=(s0+s1)/2;if(inner0&&mid<d.half||inner1&&mid>len-d.half||!c0&&mid<.02||broken)continue;const o=side*(half-.22),p=at(s0,o),r=at(s1,o);if(!over&&d.style!=='grand')continue;
     if(d.style!=='suspension'&&d.style!=='grand'&&d.style!=='guideway'){const m=mesh(A[0],A[2],'trim');m.mat(PAINT,150,30,q).col(d.style==='pier'?P.wood:m0).strut([p[0],p[1],p[2]],[p[0],p[1]+1.05,p[2]],.06);for(const h of [.5,1.02])if(rnd()<.92)m.strut([p[0],p[1]+h,p[2]],[r[0],r[1]+h,r[2]],.035);}
     else if(d.style==='suspension'){m.mat(PAINT,40,30,q).col(P.pale);m.quad([p[0],p[1],p[2]],[r[0],r[1],r[2]],[r[0],r[1]+.78,r[2]],[p[0],p[1]+.78,p[2]],[.8,.8,1,1]);const w=at(s0,o-side*.32),v=at(s1,o-side*.32);m.quad([w[0],w[1],w[2]],[v[0],v[1],v[2]],[r[0],r[1]+.78,r[2]],[p[0],p[1]+.78,p[2]],[.8,.8,1,1]);if(rnd()<.9)m.mat(PAINT,120,0,q).col(P.teal).strut([p[0],p[1]+1.12,p[2]],[r[0],r[1]+1.12,r[2]],.05);m.strut([p[0],p[1]+.78,p[2]],[p[0],p[1]+1.12,p[2]],.045);}
     else if(d.style==='guideway'){m.mat(PAINT,60,60,q).col(P.concrete).quad([p[0],p[1],p[2]],[r[0],r[1],r[2]],[r[0],r[1]+.7,r[2]],[p[0],p[1]+.7,p[2]],[.8,.8,1,1]);m.mat(PAINT,170,0,1).col(P.steel).strut([p[0],p[1]+.9,p[2]],[r[0],r[1]+.9,r[2]],.06);}
     else if(d.style==='grand'){m.mat(PAINT,20,40,q).col(P.pale);m.box(p[0],p[1],p[2],.34,1.05,.34);m.quad([p[0],p[1]+.86,p[2]],[r[0],r[1]+.86,r[2]],[r[0],r[1]+1.05,r[2]],[p[0],p[1]+1.05,p[2]]);const t=m.go(p);if(q%3===1){m.mat(PAINT,60,0,2).col(P.teal).strut([t[0],t[1]+1,t[2]],[t[0],t[1]+4.2,t[2]],.08);const hue=[hex('ff9a7a'),hex('ffc46a'),hex('fff0b0'),hex('a8e8c0'),hex('9ac8ff'),hex('d0a8ff')][(q/3|0)%6];m.mat(SHINE,30,0,q*9).col(hue,1).ball(t[0],t[1]+4.6,t[2],.42,.52,.42,8,6);glow(t[0],t[1]+4.6,t[2],11,hue,1);}}
    }
    // Legs.
    if(over&&q%(d.style==='suspension'?9:d.style==='pier'?3:8)===(d.style==='pier'?1:4)&&d.style!=='grand'&&d.style!=='arch'){const c=at((s0+s1)/2,0),under=shoreDistance(c[0]/C,c[2]/C)>0?groundHeight(c[0]/C,c[2]/C)-.3:-1.8,T=styleOf[1],hang=d.id==='rainbow'&&abs(c[0]/C-BRIDGE.x)<1&&c[2]/C<BRIDGE.anchors[0]&&c[2]/C>BRIDGE.anchors[1];
     if(!hang&&c[1]-T-under>1){m.mat(PAINT,60,130,q).col(tone(m0,.88));if(d.style==='pier'){for(const o of [-1,1]){const l=at((s0+s1)/2,o*(half-.4));m.strut([l[0],-1.6,l[2]],[l[0],l[1]+.9,l[2]],.16);}}
      else{const w=abs(ux)>.5?[2,half*1.7]:[half*1.7,2];m.box(c[0],under,c[2],w[0]*.62,c[1]-T-1.2-under,w[1]*.5,.75);m.box(c[0],c[1]-T-1.3,c[2],w[0],1.3,w[1]);if(rnd()<.7)m.mat(LEAF,0,0,1),spread(c[0],c[2]+w[1]*.25,0,w[0]*.6,min(8,c[1]-T-2),max(under,0),m);}}}
   }
  }
 }
 // The trees and wrecks that make room for something, and the grass that would stand before it.
 kit.cleared=new Set(baySecrets.filter(s=>s.clear).map(s=>key(s.i+HEADS[s.heading][0],s.j+HEADS[s.heading][1])));
 kit.move=(m,x,y,z,r,range,place,mirror=false)=>movers.push({...m.done(),x,y,z,r,range,mirror,place});kit.answers=createAnswers({cell:C});
 Object.assign(kit,{LEAVES,spread,roofThings,frame,map});buildBayLandmarks(kit);buildBaySecrets(kit);buildBayRoadside(kit);
 for(const m of buckets.values()){if(!m.n)continue;const L=LAYERS[m.layer],b=m.done();chunks.push({...b,layer:m.layer,range:m.range||L.range,mirror:m.mirrored??(m.layer==='ground'?!!m.steep:L.mirror)});}
 return {chunks,glows:new Float32Array(glows),sheer:sheer.done(),signs,movers,people,answers:kit.answers,embers:kit.answers.embers,map,lightDirection:BAY_LIGHT};
}

// Ground, blocks of flats, school, greenhouse and snail of the terrace of green rain (D030). Geometry only: the plan comes
// from green-map.js; playgrounds, plants, people and passing things from green-parks.js.
const {GREEN_CELL:C,GREEN_ROOF:R,GREEN_RIM,GREEN_SIZE,GREEN_GATES,STREAM,POOL_LEVEL,STEEP,greenCorners,greenRandom,planAt,greenSlabs,greenWays,wayAt,isRoof,greenHalls,hallAt,greenProps,greenThickets,seasonAt,rimDistance,pondDepth,isBuilt,groundHeight,greenHeight,greenStep,greenOpen}=await import('./green-map.js'+new URL(import.meta.url).search);
const {levelAt}=await import('./green-land.js'+new URL(import.meta.url).search);
const {Mesh,hex,blend,tone,PAINT,WINDOWS,GROUND,LEAF,SHINE,PANEL}=await import('./bay-mesh.js'+new URL(import.meta.url).search);
const {createLanes}=await import('./grid.js'+new URL(import.meta.url).search);
const {buildGreenParks}=await import('./green-parks.js'+new URL(import.meta.url).search);
const {sin,cos,abs,min,max,hypot,round,floor,ceil,PI,sqrt,atan2}=Math,key=(i,j)=>i+','+j,clamp=(v,a,b)=>max(a,min(b,v));
const TERRAZZO=6,STRATA=7;
export const GREEN_PAL=Object.freeze(Object.fromEntries(Object.entries({
 wall:'ebe4d4',pale:'f2ecdd',concrete:'c6c1b4',dark:'62666b',ink:'3b4552',iron:'5d7075',steel:'a9b4b6',copper:'82b3a0',rust:'a8643f',wood:'94735a',wood2:'b88f66',brick:'c28a6e',cream:'f0e6cc',white:'f4f2ea',
 mint:'a9d0ba',aqua:'8cc3c8',sky:'9cc4dd',salmon:'e6a48c',coral:'dd7f68',red:'cf5448',butter:'efd084',mustard:'dcae4e',lilac:'bcb1d8',plum:'836f98',pink:'f0b5c0',rose:'dc8ba0',
 leaf:'76a653',leaf2:'97bd5c',leaf3:'568a50',moss:'8a9f52',fern:'5f9d5c',fern2:'86bd6a',pine:'4a7a62',gold:'e6b248',gold2:'f1cc67',amber:'dd9440',crimson:'c65443',maple:'d9743f',blossom:'f5c6cf',blossom2:'fae0e1',blossom3:'e79fb2',straw:'dcc78c',plume:'f1e7cb',snow:'eef2f8'}).map(([k,v])=>[k,hex(v)])));
const P=GREEN_PAL;
export const ACCENT={2:P.pink,3:P.salmon,4:P.mustard,5:P.copper,6:P.sky,7:P.butter,8:P.lilac};

// ---- One picture of the plan for the shaders ----
// data: r shadow height under the western sun, g how open the sky is, b the same shadow for the eastern sun, a paving.
// seasons: r snow, g wetness, b fallen blossom, a fallen leaves.
export function bakeGreenMap(){
 const step=1.25,x0=-30,z0=-30,w=420,h=504,top=new Float32Array(w*h),solid=new Float32Array(w*h),data=new Uint8Array(w*h*4),seasons=new Uint8Array(w*h*4);
 const cast=(ax,az,bx,bz,height,rise=9)=>{for(let j=max(0,round((az-z0)/step));j<min(h,round((bz-z0)/step));j++)for(let i=max(0,round((ax-x0)/step));i<min(w,round((bx-x0)/step));i++){const k=j*w+i;top[k]=max(top[k],height);if(rise>4)solid[k]=1;}};
 for(const s of greenSlabs){const along=s.i1-s.i0>=s.j1-s.j0,cx=(s.i0+s.i1)/2*C,cz=(s.j0+s.j1)/2*C,hx=((s.i1-s.i0+1)*C-3)/2,hz=((s.j1-s.j0+1)*C-3)/2;cast(cx-(along?hx:min(hx,5.6)),cz-(along?min(hz,5.6):hz),cx+(along?hx:min(hx,5.6)),cz+(along?min(hz,5.6):hz),s.y+14.2);}
 const tall={S:12.6,G:11,M:7.4,K:6.5,L:7.5,H:4.6,T:0,J:4,A:4.4,h:6.4};for(let j=0;j<=GREEN_SIZE.j1;j++)for(let i=0;i<=GREEN_SIZE.i1;i++){let t=tall[planAt(i,j)];if(planAt(i,j)==='c')t=12.6;if(t)cast((i-.5)*C+.5,(j-.5)*C+.5,(i+.5)*C-.5,(j+.5)*C-.5,levelAt(i,j)+t);}
 // Crowns throw soft islands of shade; the ribs of the greenhouse throw bars.
 const crown={cherry:[2.6,5],cherryBig:[4.6,8],keyaki:[4,11],keyakiGreen:[3.6,10],ginkgo:[2,10],momiji:[2.2,5],persimmon:[1.9,4.6],oak:[4.4,10],mulberry:[1.8,3.6],poplar:[1.4,13],willow:[3,7],palm:[1.8,9],camellia:[1.3,3.4],pineSnow:[2,8]};
 for(const p of greenCorners){const c=crown[p.kind],k=p.street?.7:1;if(c)cast((p.i+.5)*C-c[0]*k,(p.j+.5)*C-c[0]*k,(p.i+.5)*C+c[0]*k,(p.j+.5)*C+c[0]*k,levelAt(p.i,p.j)+c[1]*k,c[1]);}
 for(const p of greenProps){const c=crown[p.kind];if(c)cast(p.x-c[0],p.z-c[0],p.x+c[0],p.z+c[0],levelAt(p.i,p.j)+c[1],c[1]);}
 for(let k=0;k<=9;k++)cast(36.55*C,(32.5+k)*C-.7,40.45*C,(32.5+k)*C+.7,levelAt(38,37)+11.5);
 const sweep=(dir,rise,drift)=>{const out=new Float32Array(w*h),drop=rise*step;for(let n=1;n<w;n++){const i=dir>0?n:w-1-n,p=i-dir;for(let j=0;j<h;j++){const q=clamp(j-drift,0,h-1),a=floor(q),f=q-a,b=min(h-1,a+1),read=r=>max(top[r*w+p],out[r*w+p]-drop);out[j*w+i]=read(a)*(1-f)+read(b)*f;}}return out;};
 const west=sweep(1,.66,.16),east=sweep(-1,.761,-.413);
 let blur=solid;for(const r of [4,5])for(const [dx,dz] of [[1,0],[0,1]]){const out=new Float32Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){let s=0;for(let t=-r;t<=r;t++)s+=blur[clamp(j+dz*t,0,h-1)*w+clamp(i+dx*t,0,w-1)];out[j*w+i]=s/(2*r+1);}blur=out;}
 // Seasons per cell, softened so that snow thins out into rain and gold.
 const cw=66,ch=80,FALL={winter:[1,0,0,0],rain:[0,1,0,.05],green:[0,.42,0,0],spring:[0,.06,.9,0],terminus:[0,0,0,.95],market:[0,0,0,.4],school:[0,0,0,.42],field:[0,.16,0,.12],wind:[0,0,.06,.08]};
 const fall=[0,1,2,3].map(n=>{let g=new Float32Array(cw*ch);for(let j=0;j<ch;j++)for(let i=0;i<cw;i++)g[j*cw+i]=(FALL[seasonAt(clamp(i-2,0,61),clamp(j-2,0,75))]||[0,0,0,0])[n];const o=new Float32Array(cw*ch);for(let j=0;j<ch;j++)for(let i=0;i<cw;i++){let s=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)s+=g[clamp(j+b,0,ch-1)*cw+clamp(i+a,0,cw-1)]*(a||b?1:2);o[j*cw+i]=s/10;}return o;});
 const pavement='=.pgyotcGPa';
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const k=j*w+i,a=(x0+(i+.5)*step)/C,b=(z0+(j+.5)*step)/C,ci=round(a),cj=round(b),c=planAt(ci,cj),paved=pavement.includes(c);
  data[k*4]=clamp((west[k]+20)/60,0,1)*255;data[k*4+1]=clamp(1-blur[k]*1.2,0,1)*255;data[k*4+2]=clamp((east[k]+20)/60,0,1)*255;
  let q=paved?1:0;if(paved){const u=a-ci,v=b-cj,need=(di,dj)=>pavement.includes(planAt(ci+di,cj+dj));if(u>.36&&!need(1,0)||u<-.36&&!need(-1,0)||v>.36&&!need(0,1)||v<-.36&&!need(0,-1))q=.42;}else if(isBuilt(ci,cj))q=.6;
  data[k*4+3]=q*255;const u=clamp(a+2,0,cw-1.001),v=clamp(b+2,0,ch-1.001),m=floor(u),n=floor(v),f=u-m,g=v-n,t=n*cw+m;for(let s=0;s<4;s++){const F=fall[s];seasons[k*4+s]=((F[t]*(1-f)+F[t+1]*f)*(1-g)+(F[t+cw]*(1-f)+F[t+cw+1]*f)*g)*255;}
 }
 return {data,seasons,w,h,x:x0,z:z0,step};
}
const SOIL={spring:'9fbf6c',terminus:'bba75c',market:'a9a368',summer:'6aa24d',winter:'939a86',green:'6f9d58',rain:'649660',school:'9ea35f',field:'9b9c5c',wind:'93b862',lawn:'7cb45c',roofs:'9aa86a'};
for(const k in SOIL)SOIL[k]=hex(SOIL[k]);
export const FLOOR_OF={'.':9,a:1,p:2,g:2,l:3,H:3,T:3,c:4,G:6,t:7,o:8,y:9};
// The wavy bricks were laid along the greenway and round the shops only; every other path is plain concrete.
export const floorOf=(i,j)=>{const c=planAt(i,j);return c==='.'&&(i>36&&i<41&&j>13&&j<58||i>41&&i<60&&j>30&&j<35)?1:FLOOR_OF[c]||0;};

export function buildGreenScenery(){
 const rnd=greenRandom(2006),chunks=[],buckets=new Map(),glows=[],signs=[],movers=[],people=[],sheer=new Mesh(2048),glass=new Mesh(8192),map=bakeGreenMap(),SPAN=8*C;
 const LAYERS={solid:{range:900,mirror:true},detail:{range:150,mirror:false},trim:{range:230,mirror:false},near:{range:95,mirror:false},far:{range:4000,mirror:true},ground:{range:900,mirror:false}};
 const mesh=(x,z,layer='solid')=>{const k=layer+':'+floor(x/SPAN)+','+floor(z/SPAN);let m=buckets.get(k);if(!m){m=new Mesh();m.sprays=true;m.layer=layer;buckets.set(k,m);}return m;};
 const single=(layer='solid')=>{const m=new Mesh();m.sprays=true;m.layer=layer;buckets.set(layer+':own'+buckets.size,m);return m;};
 const glow=(x,y,z,size,colour,kind=0)=>glows.push(x,y,z,size,colour[0],colour[1],colour[2],kind/4);
 const sign=(text,x,y,z,w,h,yaw=0,style='paint')=>signs.push({text,x,y,z,w,h,yaw,style});
 const WARM=hex('ffc982'),COOL=hex('a9ead2'),ROSE=hex('ffa6ae');
 const ground=(x,z)=>groundHeight(x/C,z/C);
 const kit={rnd,mesh,single,glow,sign,movers,people,sheer,glass,P,C,ground,WARM,COOL,ROSE,TERRAZZO,lanes:createLanes({cell:C,open:greenOpen,step:greenStep})};

 // ---- Ground ----
 const soil=(i,j)=>{let c=[0,0,0];for(const [a,b] of [[0,0],[.9,0],[-.9,0],[0,.9],[0,-.9]]){const s=SOIL[seasonAt(round(i+a),round(j+b))];c=c.map((v,k)=>v+s[k]/5);}return tone(c,.94+.10*sin(i*.9+sin(j*.7)*1.4)*sin(j*.8+i*.23));};
 const cutOut=(i,j)=>i===STREAM.i&&j>=STREAM.j0&&j<=STREAM.j1&&j!==STREAM.bridge||planAt(i,j)==='q'||planAt(i,j)==='w';
 // The real ground bends between one cell and the next and lies flat about their middles. It is drawn in squares of half a
 // cell; only where the land bends inside a square is that split in four, and in sixteen round the shore of the footprint.
 const X0=-4,Z0=-4,GW=289,GH=337,BEND=.05,high=new Float32Array(GW*GH),edge=new Float32Array(GW*GH),soils=new Map();
 for(let b=0;b<GH;b++)for(let a=0;a<GW;a++){edge[b*GW+a]=rimDistance(X0+a/4,Z0+b/4);if(edge[b*GW+a]>-1.2)high[b*GW+a]=groundHeight(X0+a/4,Z0+b/4);}
 const at4=(list,a,b)=>list[clamp(round(b),0,GH-1)*GW+clamp(round(a),0,GW-1)],soilAt=(a,b)=>{const k=a+b*1000;let c=soils.get(k);if(!c)soils.set(k,c=soil(X0+a/4,Z0+b/4));return c;};
 {
  const point=(a,b,y=at4(high,a,b))=>({p:[(X0+a/4)*C+.031,y,(Z0+b/4)*C+.023],n:[at4(high,a-1,b)-at4(high,a+1,b),C/2,at4(high,a,b-1)-at4(high,a,b+1)],d:at4(edge,a,b),c:soilAt(a,b)});
  const shore=(a,b)=>{const i=X0+a/4,j=Z0+b/4,y=groundHeight(i,j),e=.06;return {p:[i*C+.031,y,j*C+.023],n:[groundHeight(i-e,j)-groundHeight(i+e,j),2*e*C,groundHeight(i,j-e)-groundHeight(i,j+e)],d:1,c:soilAt(a,b)};};
  // The height half way along an edge: the straight line unless the land really leaves it, so that neighbours always agree.
  const half=(a,b,c,d)=>{const line=(at4(high,a,b)+at4(high,c,d))/2,own=at4(high,(a+c)/2,(b+d)/2);return abs(own-line)<BEND?[line,false]:[own,true];};
  for(let bj=-4;bj<80;bj+=8)for(let bi=-4;bi<68;bi+=8){
   const m=single('ground');m.steep=bi<38&&bi+8>18&&bj<57&&bj+8>46;
   const lay=q=>m.put(q.p,q.n,1,q.c),face=q=>{if(q.every(v=>v.d<=0))return;if(q.every(v=>v.d>0)){for(const t of [0,3,2,0,2,1])lay(q[t]);return;}
    const poly=[];for(let t=0;t<4;t++){const u=q[(t+1)%4],v=q[t];if(v.d>0)poly.push(v);if(v.d>0!==u.d>0){const f=v.d/(v.d-u.d);poly.push({...v,p:v.p.map((x,k)=>x+(u.p[k]-x)*f)});}}for(let t=2;t<poly.length;t++)for(const v of [poly[0],poly[t],poly[t-1]])lay(v);};
   for(let sb=0;sb<16;sb++)for(let sa=0;sa<16;sa++){
    const a=(bi-X0)*4+sa*2,b=(bj-Z0)*4+sb*2,ci=X0+(a+1)/4,cj=Z0+(b+1)/4,ri=round(ci),rj=round(cj);if(a+2>=GW||b+2>=GH||cutOut(ri,rj)||at4(edge,a+1,b+1)<-.6)continue;m.mat(GROUND,0,floorOf(ri,rj));
    if(ci>20&&ci<30&&cj>48&&cj<54&&pondDepth(ci,cj)>-1.1){for(let v=0;v<4;v++)for(let u=0;u<4;u++)face([shore(a+u/2,b+v/2),shore(a+u/2+.5,b+v/2),shore(a+u/2+.5,b+v/2+.5),shore(a+u/2,b+v/2+.5)]);continue;}
    const n=half(a,b,a+2,b),e=half(a+2,b,a+2,b+2),s=half(a,b+2,a+2,b+2),w=half(a,b,a,b+2),mean=(at4(high,a,b)+at4(high,a+2,b)+at4(high,a+2,b+2)+at4(high,a,b+2))/4,q=[point(a,b),point(a+2,b),point(a+2,b+2),point(a,b+2)];
    if(!n[1]&&!e[1]&&!s[1]&&!w[1]&&abs(at4(high,a+1,b+1)-mean)<BEND){face(q);continue;}
    const N=point(a+1,b,n[0]),E=point(a+2,b+1,e[0]),S=point(a+1,b+2,s[0]),W=point(a,b+1,w[0]),M=point(a+1,b+1);face([q[0],N,M,W]);face([N,q[1],E,M]);face([M,E,q[2],S]);face([W,M,S,q[3]]);
   }
  }
 }
 // Water between walls: the sides go up to wherever the ground happens to be.
 const SIDES=[[1,0],[-1,0],[0,1],[0,-1]];
 const basin=(cells,low,colour,kerb,moss=60)=>{const has=new Set(cells.map(c=>key(...c)));for(const [i,j] of cells){const m=mesh(i*C,j*C),h=C/2;m.mat(PAINT,0,moss,i+j).col(colour).quad([i*C-h,low,j*C+h],[i*C+h,low,j*C+h],[i*C+h,low,j*C-h],[i*C-h,low,j*C-h],.8);
   for(const [a,b] of SIDES){if(has.has(key(i+a,j+b)))continue;const p=(u,y=groundHeight(i+a*.5-b*u,j+b*.5+a*u))=>[(i+a*.5-b*u)*C,y,(j+b*.5+a*u)*C];m.mat(PAINT,0,moss,i+j).col(colour);for(let s=0;s<4;s++){const u=.5-s/4,v=u-.25;m.quad(p(u,low),p(v,low),p(v),p(u),[.55,.55,.95,.95]);}
    m.mat(PAINT,10,40,1).col(kerb).strut(p(.52),p(-.52),.15);}}};
 // The cut edge of the terrace, tapering into the cloud, with roots, broken pipes and a fringe of grass.
 {
  const line=[];for(let e=0;e<GREEN_RIM.length;e++){const [ax,az]=GREEN_RIM[e],[bx,bz]=GREEN_RIM[(e+1)%GREEN_RIM.length],n=ceil(hypot(bx-ax,bz-az)*2);for(let s=0;s<n;s++)line.push([ax+(bx-ax)*s/n,az+(bz-az)*s/n]);}
  const N=line.length,mid=[31,38],ring=(k,d)=>{const [i,j]=line[(k+N)%N],dx=mid[0]-i,dz=mid[1]-j,l=hypot(dx,dz),n=sin(k*.9+d*.31)*.5+sin(k*.37+d*.11)*.8,p=(d*.34+(d>.5?n*min(3,d*.22):0))/l;return [i*C+dx*p,groundHeight(i,j)+.02-d,j*C+dz*p];},depths=[0,1.5,5.2,9.4,15,23,34];
  for(let k=0;k<N;k++){const [i,j]=line[k],m=mesh(i*C,j*C,'solid').mat(STRATA,0,0,k).col([1,1,1]);/* how deep below the grass, for the layers of soil */for(let d=1;d<depths.length;d++)m.quad(ring(k,depths[d]),ring(k+1,depths[d]),ring(k+1,depths[d-1]),ring(k,depths[d-1]),[depths[d]/40,depths[d]/40,depths[d-1]/40,depths[d-1]/40]);
   const [x,y,z]=ring(k,0),s=SOIL[seasonAt(clamp(round(i),0,61),clamp(round(j),0,75))];mesh(x,z,'trim').mat(LEAF,0,0,k).leaves(rnd,x,y-.3,z,2.2,.8,2.2,9,.5,[tone(s,.8),s,tone(s,1.12)]);
   if(k%9===4){const a=ring(k,3+rnd()*9),dx=i-mid[0],dz=j-mid[1],l=hypot(dx,dz);mesh(x,z).mat(PAINT,150,60,k).col(P.concrete).strut(a,[a[0]+dx/l*3,a[1]-.2,a[2]+dz/l*3],.55);}
   if(rnd()<.3){const a=ring(k,1.2),b=ring(k,5+rnd()*5);mesh(x,z,'trim').mat(PAINT,10,120,k).col(P.wood).path([a,[(a[0]+b[0])/2-(mid[0]*C-a[0])*.012,(a[1]+b[1])/2,(a[2]+b[2])/2-(mid[1]*C-a[2])*.012],b],.07);}}
 }

 // ---- Trees and small greens, shared with the playgrounds ----
 const LEAVES={cherry:[P.blossom,P.blossom2,P.blossom3],keyaki:[P.gold,P.amber,P.gold2],keyakiGreen:[P.leaf,P.leaf2,P.leaf3],ginkgo:[P.gold2,P.gold,hex('f6d978')],momiji:[P.crimson,P.maple,P.amber],oak:[P.leaf3,P.leaf,P.moss],mulberry:[P.leaf2,P.moss,P.leaf],ivy:[P.leaf3,P.leaf,P.fern],jungle:[P.fern,P.fern2,P.leaf3],willow:[hex('a5c572'),P.leaf2,hex('88b468')],bare:[P.snow,P.snow,P.white]};
 // pads: [distance from the trunk, height, radius, flatness] for every leafy cloud of the crown.
 const TREES={cherry:{h:4.6,r:.30,pads:[[0,1.05,2.7,.6],[1.9,.86,2.1,.55],[2.0,.80,2.2,.5],[2.1,.9,1.9,.5]],size:.46},cherryBig:{h:7,r:.7,pads:[[0,1.1,4,.5],[3.4,.86,3.1,.5],[3.7,.78,3.2,.42],[3.5,.92,2.9,.48],[4.4,.66,2.5,.4],[4.2,.7,2.6,.42]],size:.58},
  keyaki:{h:9.6,r:.42,vase:true,pads:[[0,1.14,3.0,.6],[2.6,1.0,2.6,.55],[2.9,.94,2.7,.55],[2.8,1.05,2.5,.55],[3.8,.82,2.2,.5]],size:.60},ginkgo:{h:8.4,r:.30,pads:[[0,1.06,1.3,1.25],[.5,.82,1.9,.85],[.7,.60,2.2,.7],[.6,.42,2.1,.55]],size:.5},momiji:{h:3.6,r:.18,pads:[[.3,1.1,1.7,.42],[1.5,.9,1.6,.36],[1.6,.78,1.7,.34],[1.4,.62,1.4,.34]],size:.38},
  oak:{h:7.4,r:.6,pads:[[0,1.12,3.6,.62],[2.9,.94,2.9,.6],[3.1,.84,3.0,.55],[3,.76,2.7,.55]],size:.66},mulberry:{h:2.3,r:.26,pads:[[0,1.25,1.5,.6],[1.1,1.05,1.2,.55],[1.1,.95,1.2,.55]],size:.5},willow:{h:5.4,r:.4,pads:[[0,1.1,2.4,.5],[1.5,.95,2,.5],[1.5,.95,2,.5]],size:.5}};
 TREES.keyakiGreen=TREES.keyaki;LEAVES.cherryBig=LEAVES.cherry;
 // Which painted spray each of them is made of (see green-look.js); everything else is a small round-leaved shrub.
 for(const [kind,leaf] of [['keyaki',0],['keyakiGreen',0],['oak',0],['ginkgo',1],['momiji',2],['cherry',3],['ivy',4],['mulberry',4],['jungle',5],['willow',5],['bare',0]])LEAVES[kind].leaf=leaf;
 function tree(x,z,kind='oak',size=1,y=ground(x,z),leaves=LEAVES[kind]){
  const T=TREES[kind],m=mesh(x,z),h=T.h*size*(.9+.2*rnd()),lean=(rnd()-.5)*.8*size,turn=rnd()*PI*2;m.sway=0;m.mat(PAINT,10,70,rnd()*255).col(kind==='cherry'||kind==='cherryBig'?hex('7c6058'):kind.startsWith('keyaki')?hex('9a8676'):P.wood);
  const fork=T.vase?.42:.55,F=[x+lean*.4,y+h*fork,z+lean*.2];m.strut([x,y-.25,z],F,T.r*size*1.15,T.r*size*.75);
  T.pads.forEach(([o,e,r,flat],n)=>{const a=turn+n*2.4,px=x+lean+cos(a)*o*size,pz=z+lean*.4+sin(a)*o*size,py=y+h*e;mesh(x,z,'detail').mat(PAINT,10,70,n).col(tone(P.wood,.95)).strut(F,[px,py-r*size*flat*.3,pz],T.r*size*.42,T.r*size*.14);
   // The heart of the crown is one solid shape: it hides the leaves behind it, which then cost nothing (D043).
   m.mat(LEAF,0,0,250).col(tone(leaves[n%3],.98)).ball(px,py,pz,r*size*.78,r*size*flat*.78,r*size*.78,6,3);
   mesh(x,z,'trim').mat(LEAF,0,0,rnd()*240).leaves(rnd,px,py,pz,r*size,r*size*flat,r*size,round(r*r*size*1.35+7),T.size*1.25*size**.4,leaves);mesh(x,z,'detail').mat(LEAF,0,0,rnd()*255).leaves(rnd,px,py,pz,r*size*1.05,r*size*flat*1.06,r*size*1.05,round(r*r*size*2.7+9),T.size*.82*size**.4,leaves);});
  if(kind==='willow'){const t=mesh(x,z,'trim').mat(LEAF,0,0,3);for(let k=0;k<44;k++){const a=rnd()*PI*2,q=1.2+rnd()*2.4,X=x+cos(a)*q,Z=z+sin(a)*q,Y=y+h*(1.05-.1*rnd()),l=2.4+rnd()*2;t.col(leaves[k%3]);t.tri([X-.07,Y,Z],[X+.07,Y,Z],[X+(rnd()-.5)*.6,Y-l,Z+(rnd()-.5)*.6],[1,1,.8],[.1,.1,1]);}}
 }
 // Ivy over a wall patch: a sheet of leaves on the plane through (x,z) facing `yaw`.
 function ivy(x,y,z,yaw,w,h,count,leaves=LEAVES.ivy,layer='trim',size=.34){const m=mesh(x,z,layer).mat(LEAF,0,0,rnd()*255),nx=sin(yaw),nz=cos(yaw);for(let k=0;k<count;k++){const u=(rnd()-.5)*w*(1-.35*rnd()),v=rnd()*rnd()*h,s=size*(.6+.8*rnd()),X=x+nz*u+nx*.1,Z=z-nx*u+nz*.1,Y=y+v,a=rnd()*PI,c=cos(a)*s,d=sin(a)*s,o=.08+.18*rnd();m.col(tone(leaves[floor(rnd()*leaves.length)],.85+.3*rnd()));const at=(g,h)=>{const e=(g*c-h*d)*1.05,f=(g*d+h*c)*1.05;return [X+nz*e+nx*o*(h+1),Y+f,Z-nx*e+nz*o*(h+1)];};m.spray([at(-1,-1),at(1,-1),at(1,1),at(-1,1)],[nx,.3,nz],leaves.leaf??4);}}
 // Low greens in a cell or a strip.
 // A clump of grass: every blade narrow at the foot, widest below the middle, and drawn out to a bending point.
 function tuft(x,z,n=10,colours=LEAVES.jungle,tall=.7,wide=.5,layer='near',y=ground(x,z)){const m=mesh(x,z,layer).mat(LEAF,0,0,rnd()*255);for(let k=0;k<n*1.2;k++){const a=rnd()*PI*2,l=tall*(.55+.75*rnd()),q=wide*rnd(),X=x+cos(a)*q,Z=z+sin(a)*q,b=a+(rnd()-.5)*1.4,ox=cos(b)*l*.62,oz=sin(b)*l*.62,w=(.026+.026*rnd())*(.6+tall*.6),at=(f,h,v)=>[X+ox*f-v*w*sin(b),y+l*h,Z+oz*f+v*w*cos(b)];
  m.col(tone(colours[k%colours.length],.82+.34*rnd()));m.quad(at(0,0,.55),at(0,0,-.55),at(.24,.52,-1),at(.24,.52,1),[.62,.62,.95,.95]);m.tri(at(.24,.52,1),at(.24,.52,-1),at(1,.96,0),1.06,[.35,.35,1]);}}
 const bush=(x,z,r,h,colours,n=22,size=.36,y=ground(x,z))=>{mesh(x,z).mat(LEAF,0,0,rnd()*255).leaves(rnd,x,y+h*.5,z,r,h*.55,r,n,size*1.15,colours);mesh(x,z,'near').mat(LEAF,0,0,rnd()*255).leaves(rnd,x,y+h*.5,z,r*1.05,h*.6,r*1.05,round(n*1.4),size*.72,colours);};
 Object.assign(kit,{LEAVES,TREES,tree,ivy,tuft,bush});

 // ---- The numbered blocks ----
 // Five storeys, stairs on the back, balconies on the sunny side: 3.1 m bays of 2.8 m storeys, two bays to a home.
 const BAY=3.1,FLOOR=2.8,TOP=5*FLOOR;
 const phase=x0=>{let best=9,s=0;for(let k=1;k<200;k++){const f=((x0/BAY+k*.37)%1+1)%1,d=min(f,1-f);if(d<best-1e-6){best=d;s=k;}}return s;};
 const flatsAt=[];
 for(const s of greenSlabs){
  const along=s.i1-s.i0>=s.j1-s.j0,len=((along?s.i1-s.i0:s.j1-s.j0)+1)*C,wide=((along?s.j1-s.j0:s.i1-s.i0)+1)*C,n=floor((len-1.4)/BAY),body=n*BAY,D=wide<10?4.5:9.2,cx=(s.i0+s.i1)/2*C,cz=(s.j0+s.j1)/2*C,yaw=along?0:-PI/2,cy=cos(yaw),sy=sin(yaw);
  const W=(x,z)=>[cx+cy*x+sy*z,cz-sy*x+cy*z],m=single('solid'),d=single('detail'),t=single('trim'),accent=ACCENT[s.block],winter=s.block===8,walk=isRoof(s.i0,s.j0),season=winter?'winter':seasonAt(s.i0-1,s.j0),number=Number(s.name[2]);
  const G=s.y,wall=blend(hex('f3f1ea'),accent,.025*(number%3)),gable=blend(hex('dde4e6'),accent,.05),band=hex('a07a5e'),X0=(along?cx:cz)-body/2,sa=phase(X0),sb=phase(-X0),h2=(a,b)=>{const v=sin(a*127.1+b*311.7+number*17+s.block*53)*43758.5;return v-floor(v);};
  flatsAt.push({s,cx,cz,yaw,body,D,W,along});
  for(const q of [m,d,t])q.at(cx,G,cz,yaw);
  m.mat(PAINT,0,70,number).col(tone(P.concrete,.92)).box(0,-1.7,0,body+.08,1.72,D+.08,.8);
  m.mat(WINDOWS,0,56,sa).col(wall,G/25.5).quad([-body/2,0,D/2],[body/2,0,D/2],[body/2,TOP,D/2],[-body/2,TOP,D/2],[.84,.84,1,1]);
  m.mat(WINDOWS,1,56,sb).col(wall,G/25.5).quad([body/2,0,-D/2],[-body/2,0,-D/2],[-body/2,TOP,-D/2],[body/2,TOP,-D/2],[.84,.84,1,1]);
  m.mat(PAINT,10,38,number).col(gable);for(const e of [-1,1]){const x=e*body/2;m.quad([x,0,e*D/2],[x,0,-e*D/2],[x,TOP+.2,-e*D/2],[x,TOP+.2,e*D/2],[.82,.82,1,1]);}
  // Roof with a shallow eave, except where people walk.
  // From the air the long blocks beside the greenway have green roofs and the others white ones, with a hatch over every stair.
  if(!walk){m.mat(PAINT,20,120,3).col(!along&&s.i0>40?hex('86a58c'):hex('e6e6dc')).box(0,TOP,.35,body+.5,.22,D+2.2,.8);for(let u=1;u<n;u+=4)m.col(tone(P.concrete,.92)).box(-body/2+(u+.5)*BAY,TOP+.22,-.4,1.5,.42,1.5,1);for(const [x,z,w,l] of [[0,D/2+1.3,body+.5,.16],[0,-D/2-.6,body+.5,.16],[-body/2-.17,.35,.16,D+2.2],[body/2+.17,.35,.16,D+2.2]])m.box(x,TOP+.22,z,w,.34,l,.9);}
  // Balconies.
  // Most have a white parapet with a brown band along it, the others a plain steel rail.
  const paneled=h2(3,1)<.72;for(let f=1;f<5;f++){m.mat(PAINT,20,40,f).col(tone(wall,.95)).box(0,f*FLOOR-.13,D/2+.62,body,.13,1.24,.8);if(paneled){m.col(wall).box(0,f*FLOOR,D/2+1.2,body,1.05,.07,.94);m.col(band).quad([-body/2,f*FLOOR+.30,D/2+1.245],[body/2,f*FLOOR+.30,D/2+1.245],[body/2,f*FLOOR+.62,D/2+1.245],[-body/2,f*FLOOR+.62,D/2+1.245]);}else{m.mat(PAINT,110,20,f).col(P.steel).box(0,f*FLOOR+1.02,D/2+1.2,body,.07,.07,1);t.mat(PAINT,110,20,f).col(P.steel);for(let x=-body/2+.3;x<body/2;x+=.62)t.quad([x-.022,f*FLOOR,D/2+1.2],[x+.022,f*FLOOR,D/2+1.2],[x+.022,f*FLOOR+1.02,D/2+1.2],[x-.022,f*FLOOR+1.02,D/2+1.2]);}}
  for(let u=0;u<=n;u+=2){const x=-body/2+u*BAY,a=D/2,b=D/2+1.24;m.mat(PAINT,10,45,u).col(tone(wall,.97));m.quad([x-.05,0,b],[x-.05,TOP,b],[x-.05,TOP,a],[x-.05,0,a]);m.quad([x+.05,0,a],[x+.05,TOP,a],[x+.05,TOP,b],[x+.05,0,b]);m.quad([x-.05,0,b],[x+.05,0,b],[x+.05,TOP,b],[x-.05,TOP,b]);}
  // Stair towers: an open window on every half landing, a lamp inside, a canopy and letter boxes at the foot.
  const stairs=max(1,round(n/4)),deep=wide<10?.85:1.25;for(let k=0;k<stairs;k++){const x=(round((k+.5)*n/stairs)-n/2)*BAY,z=-D/2,b=z-deep,w=1.32;m.mat(PAINT,20,45,k).col(tone(wall,.98));
   for(const e of [-1,1]){m.quad([x+e*w,0,e>0?z:b],[x+e*w,0,e>0?b:z],[x+e*w,TOP+.75,e>0?b:z],[x+e*w,TOP+.75,e>0?z:b],[.82,.82,1,1]);m.quad([x+e*w-.14,0,b],[x+e*w-.14*(1-1)+(e>0?0:.0),0,b],[x+e*w,TOP+.75,b],[x+e*w-.14,TOP+.75,b]);}
   m.col(tone(P.dark,.8)).quad([x+w,0,z-.05],[x-w,0,z-.05],[x-w,TOP+.75,z-.05],[x+w,TOP+.75,z-.05],[.5,.5,.8,.8]);for(let f=0;f<5;f++){m.mat(PAINT,20,45,f).col(f?blend(wall,accent,.34):wall).box(x,f*FLOOR+(f?-.05:2.25),b+.06,w*2,f?1.18:.55,.12,.9);if(f){m.mat(SHINE,h2(k,f)<.12?150:0,0,f*9+k).col(tone(WARM,.75),.6).box(x+.5,f*FLOOR+2.35,z-.22,.34,.08,.12,1);}}
   m.mat(PAINT,20,100,1).col(tone(wall,.95)).box(x,TOP+.75,(z+b)/2-.1,w*2+.3,.16,deep+.4,.8);m.col(blend(P.pale,accent,.7)).box(x,2.28,b-.42,w*2+.35,.12,.95,.8);m.mat(SHINE,h2(k,9)<.1?160:0,0,k*7).col(WARM,.95).box(x,2.14,b-.3,.42,.09,.16,1);{const [gx,gz]=W(x,b-.4);glow(gx,G+2.05,gz,7.5,WARM,1);}
   d.mat(PAINT,90,10,k).col(P.steel);for(let q=0;q<2;q++)for(let r=0;r<5;r++)d.col(r===floor(h2(k,q)*5)?P.red:tone(P.steel,.9+.1*(r%2))).box(x-w-.62+q*.36,.75+r*.24,b+.3,.33,.21,.24,1);
   {const [gx,gz]=W(x+.94,b-.02);sign(s.name+'-'+(k+1),gx,G+2.75,gz,.72,.42,yaw+PI,'plate');}
   // Bicycles that nobody has moved for a while.
   if(h2(k,5)<.55){const bx=x+w+1.1;for(let q=0;q<2+floor(h2(k,6)*2);q++){d.at(bx+q*.62,0,b-.25,.25+h2(k,q)*.3);bicycle(d,[P.coral,P.aqua,P.mustard,P.iron][floor(h2(k,q+3)*4)]);d.end();}}}
  // Homes: washing, bedding, awnings, plants, little glass bubbles.
  const homes=floor(n/2);for(let u=0;u<homes;u++)for(let f=0;f<5;f++){
   const x=-body/2+(u+.5)*BAY*2,y=f*FLOOR,a=h2(u+3,f+1),b=h2(u+11,f+7),z=D/2+1.2;
   if(f&&a<.26){d.mat(PAINT,60,0,1).col(P.steel).strut([x-2.6,y+2.05,z-.25],[x+2.2,y+2.05,z-.25],.022);d.mat(LEAF,0,0,f);for(let q=0;q<4+b*3;q++){const X=x-2.2+q*.78,w=.24+.12*h2(q,u),l=.5+.45*h2(u,q+f);d.col([P.white,P.sky,P.butter,P.salmon,P.mint,P.white,P.lilac][floor(h2(q+u,f)*7)]);d.quad([X-w,y+2.05-l,z-.23],[X+w,y+2.05-l,z-.2],[X+w,y+2.05,z-.25],[X-w,y+2.05,z-.25],[.85,.85,1,1]);}}
   else if(f&&a<.38){d.mat(PAINT,0,0,2).col([P.pink,P.sky,P.cream,P.mint][floor(b*4)]);d.box(x-1.1+b,y+.24,z+.06,1.35,.86,.12,.9);d.box(x-1.1+b,y+1.0,z-.1,1.35,.1,.42,1);}
   else if(a<.52){const w=2.3,Y=y+2.45,c=[P.coral,P.copper,P.mustard,P.sky][floor(b*4)];for(let q=0;q<6;q++){d.mat(LEAF,0,0,3).col(q%2?P.cream:c);d.quad([x-w+q*w/3,Y-.62,z+.55],[x-w+(q+1)*w/3,Y-.62,z+.55],[x-w+(q+1)*w/3,Y,z-1.1],[x-w+q*w/3,Y,z-1.1],[.9,.9,1,1]);}}
   else if(f&&a<.545&&!walk){ // a home that has swollen into a glass bubble full of leaves
    const r=1.5;for(let q=0;q<8;q++)for(let e=0;e<4;e++){const p=(i,j)=>{const g=i/8*PI,k2=(j/4-.5)*PI*.96,[gx,gz]=W(x+cos(g)*cos(k2)*r*1.25,D/2+1.05+sin(g)*cos(k2)*r*.95);return [gx,G+y+1.45+sin(k2)*r*.92,gz];};glass.mat(0,0,90,u*7+f).col(P.white).quad(p(q,e),p(q+1,e),p(q+1,e+1),p(q,e+1));}
    m.mat(PAINT,70,20,f).col(P.copper);for(const g of [.25,.5,.75])for(let e=0;e<5;e++){const p=k=>{const k2=(k/5-.5)*PI*.96;return [x+cos(g*PI)*cos(k2)*r*1.25,y+1.45+sin(k2)*r*.92,D/2+1.05+sin(g*PI)*cos(k2)*r*.95];};m.strut(p(e),p(e+1),.035);}
    m.mat(LEAF,0,0,u).leaves(rnd,x,y+1.2,D/2+1.0,1.15,.95,.8,26,.42,LEAVES.jungle);const [gx,gz]=W(x,D/2+1.4);glow(gx,G+y+1.9,gz,10,COOL,1);}
   else if(a<.78){d.mat(PAINT,30,0,4).col(P.white).box(x+1.9,y+.02,z-.6,.78,.6,.32,.85);d.mat(LEAF,0,0,u);for(let q=0;q<3;q++)d.leaves(rnd,x-2+q*1.1*b,y+.62,z-.35,.34,.5,.24,7,.24,season==='winter'?[P.pine,P.leaf3]:LEAVES.jungle);if(b<.35&&f){d.mat(PAINT,20,0,5).col(P.pale).at(x+2.3,y+1.35,z+.12,.5,1,-.5).lathe(0,0,0,[[0,0],[.22,.05],[.34,.16]],9).end();}}
   else if(b<.4&&f){const [gx,gz]=W(x,z+.1);ivy(gx,G+y-.9,gz,yaw,2.6,1.9,season==='winter'?6:26,season==='winter'?[P.leaf3,P.snow]:LEAVES.ivy);}
  }
  // Creepers from the ground and from the roof; the oldest walls have almost disappeared under them.
  const green={rain:1.3,green:1.6,summer:1.2,spring:.8,field:1,terminus:.8,market:.6,winter:.25,school:.8,wind:.5,lawn:.5}[season]*.42||.3,hue=season==='terminus'||season==='school'?[P.maple,P.crimson,P.amber,P.leaf]:season==='winter'?[P.leaf3,P.snow,P.pine]:LEAVES.ivy;
  for(const e of [-1,1]){const [gx,gz]=W(e*body/2,(rnd()-.5)*D*.5);ivy(gx,G,gz,yaw+e*PI/2,D*.75,4+rnd()*8,round(64*green),hue,'solid',.44);}
  for(let k=0;k<3;k++){const [gx,gz]=W((rnd()-.5)*body*.9,-D/2);ivy(gx,G,gz,yaw+PI,3+rnd()*3,3+rnd()*7,round(38*green),hue,'trim');}
  for(let k=0;k<4;k++){const x=(rnd()-.5)*body*.92,[gx,gz]=W(x,D/2+1.5),l=1.5+rnd()*4;const q=mesh(gx,gz,'trim').mat(LEAF,0,0,k);for(let r=0;r<13*green;r++){const [vx,vz]=W(x+(rnd()-.5)*2.6,D/2+1.42+rnd()*.15),w=.05+.05*rnd(),Y=G+TOP+.4;q.col(hue[r%hue.length]).tri([vx-w*cy,Y,vz+w*sy],[vx+w*cy,Y,vz-w*sy],[vx,Y-l*rnd()-.4,vz],[1,1,.8],[0,0,.7]);}}
  // Up on the roof: tanks, aerials, a meadow that has been left alone.
  if(!walk){
   if(h2(1,1)<.32){const x=(h2(2,2)-.5)*body*.6;m.mat(PAINT,120,50,1).col(P.steel);for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])m.strut([x+a*1.1,TOP+.2,b*1.1],[x+a*1.1,TOP+2,b*1.1],.08);m.mat(PANEL,30,0,2).col(blend(P.cream,accent,.5)).lathe(x,TOP+2,0,[[0,0],[1.6,0],[1.7,.2],[1.7,2],[1.5,2.3],[.5,2.65],[0,2.7]],14);}
   for(let k=0;k<stairs*2;k++){const x=(h2(k,21)-.5)*body*.95,z=(h2(k,22)-.5)*D*.7,H=1.8+h2(k,23)*1.8;t.mat(PAINT,150,0,k).col(P.iron).strut([x,TOP+.2,z],[x,TOP+.2+H,z],.03);for(let q=0;q<4;q++)t.strut([x-.12,TOP+H-.1-q*.16,z-.55+q*.06],[x+.12,TOP+H-.1-q*.16,z+.55-q*.06],.014);}
   const meadow=season==='winter'?0:h2(5,5);if(meadow>.8){const [gx,gz]=W((h2(6,1)-.5)*body*.5,0),kind=season==='terminus'?'momiji':season==='spring'?'cherry':season==='school'?'ginkgo':'oak';tree(gx,gz,kind==='oak'&&meadow<.6?'mulberry':kind,.55+.25*rnd(),G+TOP+.2);}
   for(let k=0;k<7*green;k++){const [gx,gz]=W((rnd()-.5)*body*.95,(rnd()-.5)*D*.8);tuft(gx,gz,9,season==='winter'?[P.straw,P.plume]:season==='terminus'?[P.straw,P.gold,P.plume]:[P.leaf2,P.moss,P.straw],1.1,.8,'trim',G+TOP+.2);}
  }
  // Number and picture on both ends.
  for(const e of [-1,1]){const [gx,gz]=W(e*(body/2+.02),0),yw=yaw+e*PI/2;sign(s.name.replace('-','−'),gx,G+11.6,gz,D<6?3.2:4.6,D<6?1.9:2.7,yw,'number');m.mat(PAINT,0,40,s.block);emblem(m,s.block,e*(body/2+.05),6.3,0,e,D<6?1.5:2.7,blend(accent,wall,.16));}
  for(const q of [m,d,t])q.end();
  // A clipped hedge before the ground-floor gardens, and a path of slabs to every stair.
  for(let x=-body/2+1;x<body/2;x+=1.7){const [gx,gz]=W(x,wide/2-1.0);if(rnd()<.86)bush(gx,gz,.95,1.0+rnd()*.3,season==='winter'?[P.pine,P.snow,P.leaf3]:season==='spring'&&rnd()<.5?[P.rose,P.pink,P.leaf]:[P.leaf3,P.leaf,P.moss],11,.32);}
 }
 function bicycle(m,c){m.mat(PAINT,120,0,1).col(P.ink);for(const z of [-.52,.52])m.torus(0,.33,z,.31,.02,12,3,'x');m.col(c);m.path([[0,.33,-.52],[0,.78,-.2],[0,.35,.02],[0,.80,.36],[0,.33,.52]],.022);m.strut([0,.78,-.2],[0,.80,.36],.022);m.strut([0,.8,.36],[0,1.0,.33],.018);m.strut([-.24,1.0,.28],[.24,1.0,.28],.016);m.box(0,.84,-.22,.12,.06,.24,1);m.mat(PAINT,120,0,2).col(P.steel).box(0,.72,.62,.34,.22,.24,1);}
 kit.bicycle=bicycle;
 // Flat pictures for the gables, one for every block.
 function emblem(m,block,x,y,z,e,r,c){
  const p=(a,b)=>[x,y+b*r,z-e*a*r],disc=(a,b,q,n=16,s=1)=>{const l=[];for(let k=0;k<n;k++)l.push(p(a+cos(k/n*PI*2)*q,b+sin(k/n*PI*2)*q*s));m.fan(l);},shift=k=>{x+=e*.02*k;};m.col(c);
  if(block===2){for(let k=0;k<5;k++){const a=k/5*PI*2+PI/2;disc(cos(a)*.52,sin(a)*.52,.40);}shift(1);m.col(P.butter);disc(0,0,.26);}
  else if(block===3){for(const s of [-1,1]){disc(s*.46,.30,.46,14,.9);disc(s*.36,-.42,.33,12);}shift(1);m.col(P.ink);m.quad(p(-.06,-.75),p(.06,-.75),p(.05,.72),p(-.05,.72));}
  else if(block===4){m.fan([p(0,-1),p(.55,-.35),p(.62,.2),p(.3,.75),p(0,1),p(-.3,.75),p(-.62,.2),p(-.55,-.35)]);shift(1);m.col(P.pale);m.quad(p(-.03,-1.2),p(.03,-1.2),p(.02,.8),p(-.02,.8));for(let k=0;k<4;k++)for(const s of [-1,1])m.quad(p(0,-.6+k*.34),p(s*.4,-.3+k*.32),p(s*.4,-.25+k*.32),p(0,-.52+k*.34));}
  else if(block===5){disc(0,0,.56,22);for(let k=0;k<12;k++){const a=k/12*PI*2;m.tri(p(cos(a-.12)*.66,sin(a-.12)*.66),p(cos(a+.12)*.66,sin(a+.12)*.66),p(cos(a)*1.05,sin(a)*1.05));}}
  else if(block===6){for(const [a,b,s] of [[0,.1,1],[-.62,-.5,.5],[.6,-.42,.6]]){const l=[p(a,b+.95*s)];for(let k=0;k<=12;k++){const g=PI*.12-k/12*PI*1.24;l.push(p(a+cos(g)*.5*s,b-.1*s+sin(g)*.5*s));}m.fan(l);}}
  else if(block===7){const l=[];for(let k=0;k<=40;k++){const a=k/40*PI*4.6,q=.12+.70*k/40;l.push([cos(a)*q,sin(a)*q+.12]);}for(let k=0;k<40;k++){const [a,b]=l[k],[u,v]=l[k+1],w=1-.10;m.quad(p(a,b),p(u,v),p(u*w-.0,v*w),p(a*w,b*w));}m.quad(p(-.95,-.78),p(.95,-.78),p(.8,-.58),p(-.8,-.58));for(const s of [.78,.95])m.quad(p(s,-.6),p(s+.05,-.6),p(s+.12,.0),p(s+.07,.0));}
  else for(let k=0;k<6;k++){const a=k/6*PI*2+PI/6,u=cos(a),v=sin(a);m.quad(p(-v*.05,u*.05),p(u-v*.05,v+u*.05),p(u+v*.05,v-u*.05),p(v*.05,-u*.05));for(const q of [.45,.7])for(const s of [-1,1]){const b=a+s*.9,U=cos(b)*.26,V=sin(b)*.26;m.quad(p(u*q-v*.04,v*q+u*.04),p(u*q+U-v*.03,v*q+V+u*.03),p(u*q+U+v*.03,v*q+V-u*.03),p(u*q+v*.04,v*q-u*.04));}}
 }

 // ---- Ways in the air ----
 const inside=(v,c)=>clamp(v,c-.499,c+.499);
 function deckOf(w,k){ // the walking surface of one cell, round at the corners, and its two edges as lists of points
  const [i,j]=w.cells[k],[pi,pj]=w.cells[k-1]||[2*i-w.cells[k+1][0],2*j-w.cells[k+1][1]],[ni,nj]=w.cells[k+1]||[2*i-pi,2*j-pj],a=[pi-i,pj-j],b=[ni-i,nj-j],turn=a[0]*b[0]+a[1]*b[1]===0,N=5,h=(x,z)=>greenHeight(inside(x,i)*C,inside(z,j)*C),P3=(x,z)=>[x*C,h(x,z),z*C],rows=[];
  if(turn){const o=[i+(a[0]+b[0])/2,j+(a[1]+b[1])/2];for(let s=0;s<=N;s++){const t=s/N*PI/2,row=[];for(let q=0;q<=4;q++){const r=q/4;row.push(P3(o[0]-(b[0]*cos(t)+a[0]*sin(t))*r,o[1]-(b[1]*cos(t)+a[1]*sin(t))*r));}rows.push(row);}}
  else{const c=[-b[1],b[0]];for(let s=0;s<=N;s++){const row=[];for(let q=0;q<=4;q++)row.push(P3(i+b[0]*(s/N-.5)+c[0]*(q/4-.5),j+b[1]*(s/N-.5)+c[1]*(q/4-.5)));rows.push(row);}}
  return {rows,left:rows.map(r=>r[0]),right:rows.map(r=>r[4]),turn};
 }
 const surface=(m,rows)=>{for(let s=1;s<rows.length;s++)for(let q=1;q<rows[0].length;q++)m.quad(rows[s-1][q-1],rows[s-1][q],rows[s][q],rows[s][q-1]);};
 const rail=(m,line,c=P.steel,h=1.1)=>{m.mat(PAINT,90,20,3).col(c);for(let s=0;s<line.length;s++){const p=line[s];if(s%2===0||s===line.length-1)m.strut(p,[p[0],p[1]+h,p[2]],.035);if(s)for(const y of [h,h*.55])m.strut([line[s-1][0],line[s-1][1]+y,line[s-1][2]],[p[0],p[1]+y,p[2]],.03);}};
 {
  // The snail: a shell of polished stone that a road runs round.
  const w=greenWays[0],hues=[P.mint,P.aqua,P.butter,P.salmon,P.pink,P.lilac],m=single('solid'),t=single('trim'),cx=39*C,cz=49*C,G=levelAt(39,51),foot=G-1.4;
  for(let k=1;k<w.cells.length-1;k++){
   const d=deckOf(w,k),[i,j]=w.cells[k],c=hues[(k-1)%6];m.mat(TERRAZZO,0,0,40).col(blend(P.cream,c,.35));surface(m,d.rows);
   for(const edge of [d.left,d.right]){const [mx,,mz]=edge[2],inner=hypot(mx-cx,mz-cz)<C*.72;if(inner)continue;
    for(let s=1;s<edge.length;s++){const a=edge[s-1],b=edge[s],lo=foot,up=p=>[p[0],p[1]+.92,p[2]],out=(p,y)=>{const dx=p[0]-cx,dz=p[2]-cz,l=hypot(dx,dz);return [p[0]+dx/l*.42,y,p[2]+dz/l*.42];};
     // Coloured stripes wind up the shell with the road.
     m.mat(TERRAZZO,0,0,k*3+s);const bands=[[lo,.34],[.34,.67],[.67,1]];for(const [f0,f1] of bands){const y0=q=>f0===lo?lo:lo+(q[1]+.92-lo)*f0,y1=q=>lo+(q[1]+.92-lo)*f1;m.col(blend(P.cream,hues[(k-1+(f1<.4?4:f1<.7?2:0))%6],.62)).quad(out(a,y0(a)),out(b,y0(b)),out(b,y1(b)),out(a,y1(a)));}
     m.col(P.cream).quad(out(a,a[1]+.92),out(b,b[1]+.92),up(b),up(a));m.quad(a,up(a),up(b),b,[.75,1,1,.75]);if(s===3&&a[1]>G+3){const y=G+(a[1]-G)*.45+.6;const q=out(a,y),dx=a[0]-cx,dz=a[2]-cz;m.at(q[0],y,q[2],atan2(dx,dz)).mat(PAINT,40,0,2).col(P.copper).torus(0,0,0,.72,.12,16,5,'z');m.mat(SHINE,20,0,k*11).col(k%2?WARM:COOL,.8);const l=[];for(let g=0;g<12;g++)l.push([cos(g/12*PI*2)*.64,sin(g/12*PI*2)*.64,.02]);m.fan(l).end();glow(q[0]+dx*.04,y,q[2]+dz*.04,11,k%2?WARM:COOL,1);}}}
  }
  m.mat(TERRAZZO,0,0,5).col(blend(P.cream,P.salmon,.4)).box(cx,foot,cz,C,R+3-foot,C,.9);m.mat(TERRAZZO,0,0,9).col(blend(P.cream,P.pink,.5)).lathe(cx,R+3,cz,[[5.2,0],[5.0,.5],[3.8,1.9],[2.2,3.1],[.7,3.9],[0,4]],18);m.mat(SHINE,30,0,1).col(WARM,1).ball(cx,R+7.4,cz,.55,.6,.55,10,7);glow(cx,R+7.4,cz,34,WARM,1);
  // The spiral itself, painted on the top of the shell.
  m.mat(PAINT,0,0,1).col(P.coral);{const l=[];for(let k=0;k<=44;k++){const a=k/44*PI*5,q=.3+k/44*3.3;l.push([cx+cos(a)*q,R+3.15+1.95*(1-(q/3.8)**2)+1.7*(1-q/3.8),cz+sin(a)*q]);}m.path(l,.11);}
  // Its head is the way in: a soft arch with two eyes on stalks and a very small smile.
  {const x=cx,z=50.62*C;m.at(x,G-.1,z);m.mat(TERRAZZO,0,0,7).col(blend(P.cream,P.mint,.7));const arc=[];for(let k=0;k<=14;k++){const a=k/14*PI;arc.push([cos(a)*3.35,1.2+sin(a)*3.0,0]);}m.path([[3.35,0,0],...arc,[-3.35,0,0]],.62);for(const s of [-1,1]){m.path([[s*1.3,4.3,0],[s*1.8,5.7,.25],[s*2.0,6.9,.75]],.2);m.mat(PANEL,0,0,3).col(P.white).ball(s*2.02,7.35,.85,.56,.6,.56,14,10);m.mat(PAINT).col(P.ink).ball(s*2.02,7.32,1.32,.23,.29,.14,9,6);m.mat(TERRAZZO,0,0,7).col(blend(P.cream,P.mint,.7));glow(x+s*2.02,G+7.4,z+1.5,9,WARM,1);}m.mat(PAINT).col(P.rose);for(const s of [-1,1])m.ball(s*1.5,3.75,.56,.34,.22,.12,8,5);m.col(P.ink);const smile=[];for(let k=0;k<=6;k++){const a=PI*(1.2+.6*k/6);smile.push([cos(a)*.8,4.25+sin(a)*.55,.62]);}m.path(smile,.05);m.end();}
  sign('かたつむり公園',cx-5.6,G+1.2,51.35*C,2.4,.62,0,'plate');t.mat(PAINT,20,40,1).col(P.wood);t.strut([cx-6.6,G,51.34*C],[cx-6.6,G+1.6,51.34*C],.07);t.strut([cx-4.6,G,51.34*C],[cx-4.6,G+1.6,51.34*C],.07);
 }
 {
  // The glass passage between two roofs.
  const w=greenWays[1],m=single('solid'),a=42.5*C,b=45.5*C,z=48*C,half=2.6,n=9;m.mat(GROUND,0,8).col(P.concrete).quad([a,R,z+C/2],[b,R,z+C/2],[b,R,z-C/2],[a,R,z-C/2]);m.mat(PAINT,60,60,1).col(P.copper).box((a+b)/2,R-.9,z,b-a,.85,half*2+1.4,.7);
  for(let k=0;k<=n;k++){const x=a+(b-a)*k/n,ring=[];for(let q=0;q<=10;q++){const g=q/10*PI;ring.push([x,R+.2+sin(g)*3.6,z+cos(g)*half*1.25]);}m.mat(PAINT,60,40,k).col(P.copper).path(ring,.09);if(k<n){const x1=a+(b-a)*(k+1)/n;for(let q=0;q<10;q++){if(rnd()<.22)continue;const p=(X,v)=>{const g=v/10*PI;return [X,R+.2+sin(g)*3.6,z+cos(g)*half*1.25];};glass.mat(0,0,rnd()*160,k).col(P.white).quad(p(x,q),p(x1,q),p(x1,q+1),p(x,q+1));}}}
  for(const q of [2,5,8]){const g=q/10*PI;m.strut([a,R+.2+sin(g)*3.6,z+cos(g)*half*1.25],[b,R+.2+sin(g)*3.6,z+cos(g)*half*1.25],.06);}for(let k=0;k<4;k++){const x=a+2.5+k*5.2;m.mat(SHINE,20,0,k).col(WARM,1).ball(x,R+3.35,z,.2,.2,.2,8,6);glow(x,R+3.3,z,10,WARM,1);}void w;
 }
 {
  // The long slide: rollers of steel between red rails, down five storeys and along the playground.
  const w=greenWays[2],m=single('solid'),t=single('trim');for(let k=1;k<w.cells.length-1;k++){const d=deckOf(w,k),squeeze=r=>{const c=[0,1,2].map(q=>(r[0][q]+r[4][q])/2);return r.map(p=>[c[0]+(p[0]-c[0])*.62,p[1],c[2]+(p[2]-c[2])*.62]);},rows=d.turn?d.rows.map(r=>r.map((p,q)=>{const f=.19+.62*q/4;return [0,1,2].map(v=>r[0][v]+(r[4][v]-r[0][v])*f);})):d.rows.map(squeeze);
    m.mat(PANEL,170,0,4).col(P.steel);surface(m,rows);const low=rows.map(r=>r.map(p=>[p[0],p[1]-.4,p[2]]));m.mat(PAINT,60,30,k).col(P.red);for(const e of [0,4]){const L=rows.map(r=>r[e]);for(let s=1;s<L.length;s++){m.quad([L[s-1][0],L[s-1][1]-.4,L[s-1][2]],[L[s][0],L[s][1]-.4,L[s][2]],[L[s][0],L[s][1]+.62,L[s][2]],[L[s-1][0],L[s-1][1]+.62,L[s-1][2]]);m.strut([L[s-1][0],L[s-1][1]+.95,L[s-1][2]],[L[s][0],L[s][1]+.95,L[s][2]],.06);}m.strut([L[0][0],L[0][1],L[0][2]],[L[0][0],L[0][1]+.95,L[0][2]],.05);}m.col(tone(P.red,.7));for(let s=1;s<low.length;s++)m.quad(low[s-1][0],low[s-1][4],low[s][4],low[s][0]);
    t.mat(PAINT,60,0,k).col(P.iron);for(let s=1;s<rows.length;s++)for(const f of [.0,.25,.5,.75]){const A=rows[s-1],B=rows[s],p=e=>[0,1,2].map(v=>A[e][v]+(B[e][v]-A[e][v])*f+(v===1?.035:0));t.strut(p(0),p(4),.035);}
    const c=rows[2][2],y0=ground(c[0],c[2]);if(c[1]-y0>1.4){m.mat(PAINT,80,50,k).col(P.mustard);for(const e of [0,4]){const p=rows[2][e];m.strut([p[0],y0-.2,p[2]],[p[0],p[1]-.3,p[2]],.13);}m.strut([rows[2][0][0],y0+(c[1]-y0)*.5,rows[2][0][2]],[rows[2][4][0],y0+(c[1]-y0)*.5,rows[2][4][2]],.09);}}
 }
 // Walkable roofs: tiles, a kerb and a railing wherever one may not step off.
 for(const s of greenSlabs){if(!isRoof(s.i0,s.j0))continue;for(let j=s.j0;j<=s.j1;j++)for(let i=s.i0;i<=s.i1;i++){
   const x=i*C,z=j*C,m=mesh(x,z,'solid'),h=C/2+.001;m.mat(GROUND,0,8).col(P.concrete).quad([x-h,R,z+h],[x+h,R,z+h],[x+h,R,z-h],[x-h,R,z-h]);m.mat(PAINT,20,90,1).col(tone(P.concrete,.7)).quad([x-h,R-.5,z-h],[x+h,R-.5,z-h],[x+h,R-.5,z+h],[x-h,R-.5,z+h]);
   for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const link=greenStep(i,j,i+a,j+b);if(isRoof(i+a,j+b)&&(link||true))continue;const p=[x+a*h-b*h,R,z+b*h+a*h],q=[x+a*h+b*h,R,z+b*h-a*h];m.mat(PAINT,20,90,2).col(P.concrete).quad([p[0],R-.5,p[2]],[q[0],R-.5,q[2]],q,p,[.8,.8,1,1]);if(link)continue;const line=[0,.25,.5,.75,1].map(t=>[p[0]+(q[0]-p[0])*t-a*.18,R,p[2]+(q[2]-p[2])*t-b*.18]);rail(mesh(x,z,'trim'),line,P.copper,1.12);m.mat(PAINT,20,90,2).col(P.pale).box((p[0]+q[0])/2-a*.18,R,(p[2]+q[2])/2-b*.18,abs(a)?.3:C,.26,abs(b)?.3:C,.9);}
   if(rnd()<.55)tuft(x+(rnd()-.5)*6,z+(rnd()-.5)*6,8,[P.leaf2,P.moss,P.straw],.7,.4,'near',R);}}

 // ---- The greenway under glass ----
 {
  const xa=36.5*C,xb=40.5*C,xm=(xa+xb)/2,half=(xb-xa)/2,z0=32.5*C,z1=41.5*C,n=9,G=levelAt(38,37),base=G+3.4,rise=12.2,seg=12,at=(q,z)=>{const g=q/seg*PI;return [xm-cos(g)*half,base+sin(g)**.86*rise,z];};
  for(let k=0;k<=n;k++){const z=z0+(z1-z0)*k/n,m=mesh(xm,z,'solid').mat(PAINT,70,50,k).col(P.copper);const ring=[];for(let q=0;q<=seg;q++)ring.push(at(q,z));m.path(ring,.17);for(const e of [-1,1]){const x=xm+e*(half-.05);m.lathe(x,G-1.1,z,[[.42,0],[.42,1.5],[.2,1.62],[.17,3.7],[.36,4.2],[.44,4.5]],8);m.mat(PAINT,70,50,k).col(P.copper);const c=[];for(let q=0;q<=6;q++){const a=q/6*PI/2;c.push([x-e*sin(a)*1.6,G+2.0+cos(a)*1.6-.1,z]);}m.path(c,.05);}
   if(k<n){const zb=z0+(z1-z0)*(k+1)/n;for(let q=0;q<=seg;q+=2){const a=at(q,z),b=at(q,zb);m.mat(PAINT,70,50,q).col(P.copper).strut(a,b,q===6?.16:.085);}
    for(let q=0;q<seg;q++){const v=rnd();if(v<.26)continue;const a=at(q,z),b=at(q,zb),c=at(q+1,zb),d=at(q+1,z);glass.mat(0,0,rnd()<.5?rnd()*230:20,k*3+q).col(rnd()<.10?[P.aqua,P.butter,P.rose][floor(rnd()*3)]:P.white,rnd()<.08?.5:0).quad(a,b,c,d);if(v>.80){const x=(a[0]+c[0])/2,y=(a[1]+c[1])/2;mesh(xm,z,'trim').mat(LEAF,0,0,q).leaves(rnd,x,y+.15,(z+zb)/2,1.6,.5,2.4,20,.5,LEAVES.jungle);}}
    // Creepers let down from the ribs.
    for(let v=0;v<5;v++){const q=2+rnd()*8,p=at(q,z+rnd()*C),l=2+rnd()*5.5,t=mesh(xm,z,'trim');t.mat(LEAF,0,0,v);for(let s=0;s<l*3;s++){const y=p[1]-s/3,w=.10+.09*rnd();t.col(LEAVES.jungle[s%3]).quad([p[0]-w,y,p[2]],[p[0],y-w,p[2]+w],[p[0]+w,y,p[2]],[p[0],y+w*.6,p[2]-w]);}}
    if(k%3===1){const y=base+rise-3.2;m.mat(PAINT,30,0,1).col(P.copper).strut([xm,base+rise,z+C/2],[xm,y+.4,z+C/2],.03);m.mat(SHINE,16,0,k*5).col(k%2?WARM:COOL,1).ball(xm,y,z+C/2,.42,.42,.42,12,8);glow(xm,y,z+C/2,30,k%2?WARM:COOL,1);}
    if(k%2===0){const x=xa+3+rnd()*(xb-xa-10),c=hex('dff0b4');sheer.col(c,.10);sheer.quad([x,G,z+2],[x+2.6,G,z+2.6],[x-4,G+13,z+3.4],[x-6.4,G+13,z+2.8],[.0,.0,1,1]);}}}
  // End screens like opened fans.
  for(const z of [z0,z1]){const m=mesh(xm,z,'solid').mat(PAINT,70,50,2).col(P.copper);m.strut(at(0,z),at(seg,z),.14);for(let q=1;q<seg;q++)m.strut([xm,base,z],at(q,z),.07);const r=[];for(let q=0;q<=seg;q++){const g=q/seg*PI;r.push([xm-cos(g)*half*.45,base+sin(g)*rise*.42,z]);}m.path(r,.08);for(let q=0;q<seg;q++)if(rnd()<.6)glass.mat(0,0,60,q).col([P.white,P.aqua,P.butter,P.rose][floor(rnd()*4)],.12).tri([xm,base,z],at(q,z),at(q+1,z));}
  sign('緑道公園',xm,G+3.9,z0-.25,5.4,1.1,PI,'plate');sign('緑道公園',xm,G+3.9,z1+.25,5.4,1.1,0,'plate');
  // The stream in its stone channel and one small bridge.
  const x=STREAM.i*C,r=C*.5,L=STREAM.level;for(const [j0,j1] of [[STREAM.j0,STREAM.bridge-1],[STREAM.bridge+1,STREAM.j1]]){const cells=[];for(let j=j0;j<=j1;j++)cells.push([STREAM.i,j]);basin(cells,L-.8,hex('a9a894'),P.concrete,150);}
  {const z=STREAM.bridge*C,B=levelAt(STREAM.i,STREAM.bridge)+.06,m=mesh(x,z,'solid');m.mat(PAINT,20,80,1).col(P.wood2).box(x,B-.28,z,C+.4,.3,C*.98,.8);for(const e of [-1,1]){m.mat(PAINT,50,30,1).col(P.red);const a=[];for(let q=0;q<=6;q++)a.push([x-r+q/6*r*2,B+.75+sin(q/6*PI)*.4,z+e*(r-.1)]);m.path(a,.07);for(const p of a)m.strut([p[0],B,p[2]],p,.04);}}
  for(let j=STREAM.j0;j<=STREAM.j1;j++){if(j===STREAM.bridge)continue;const z=j*C,m=mesh(x,z,'solid');for(let k=0;k<3;k++){const px=x+(rnd()-.5)*5,pz=z+(rnd()-.5)*6;m.mat(LEAF,0,0,k).col(LEAVES.jungle[k]);const l=[];for(let q=0;q<9;q++){const g=.3+q/9*PI*1.8;l.push([px+cos(g)*.7,L+.04,pz+sin(g)*.7]);}m.fan(l);}}
 }


 // ---- School ----
 {
  // North wing and its two arms, three storeys; over the open corridor the south wing carries two more.
  const m=single('solid'),t=single('trim'),wall=hex('f1eadb'),trimC=hex('b9705a'),G=levelAt(26,61),wing=(i0,i1,j0,j1,y0,y1)=>{const a=(i0-.5)*C+.3,b=(i1+.5)*C-.3,c=(j0-.5)*C+.3,d=(j1+.5)*C-.3;m.mat(WINDOWS,2,80,i0*3+j0).col(wall,G/25.5);const k=[.86,.86,1,1];m.quad([a,y0,d],[b,y0,d],[b,y1,d],[a,y1,d],k);m.quad([b,y0,c],[a,y0,c],[a,y1,c],[b,y1,c],k);m.quad([b,y0,d],[b,y0,c],[b,y1,c],[b,y1,d],k);m.quad([a,y0,c],[a,y0,d],[a,y1,d],[a,y1,c],k);m.mat(PAINT,20,110,1).col(tone(P.concrete,1.02)).box((a+b)/2,y1,(c+d)/2,b-a+.8,.5,d-c+.8,.85);if(y0>2)m.col(tone(wall,.9)).quad([a,y0,c],[b,y0,c],[b,y0,d],[a,y0,d]);};
  wing(22,30,61,62,G,G+12);wing(22,23,63,64,G,G+12);wing(29,30,63,64,G,G+12);wing(22,31,65,66,G+4,G+12);
  // Clock tower.
  const x=26.5*C,z=66.5*C-.3;m.mat(PAINT,10,60,2).col(wall).box(x,G+4,z-1.6,8.6,15.4,4.2,.9);m.col(trimC).box(x,G+19.4,z-1.6,9.4,.5,5,.9);m.mat(PAINT,30,30,1).col(P.copper).lathe(x,G+19.9,z-1.6,[[3.4,0],[3.1,.6],[1.6,1.7],[.5,2.6],[.12,3.2],[.1,5.2]],12);m.mat(PANEL,0,0,3).col(P.white);{const l=[];for(let k=0;k<28;k++)l.push([x+cos(k/28*PI*2)*2.1,G+15.6+sin(k/28*PI*2)*2.1,z+.54]);m.fan(l);}m.mat(PAINT).col(trimC).torus(x,G+15.6,z+.54,2.15,.16,28,5,'z');m.col(P.ink);for(let k=0;k<12;k++){const a=k/12*PI*2;m.strut([x+cos(a)*1.7,G+15.6+sin(a)*1.7,z+.58],[x+cos(a)*1.95,G+15.6+sin(a)*1.95,z+.58],.05);}const hand=(a,l,w)=>m.strut([x,G+15.6,z+.62],[x+sin(a)*l,G+15.6+cos(a)*l,z+.62],w);hand(PI*2*(5/12),1.15,.09);hand(0,1.7,.06);glow(x,G+15.6,z+1.2,26,WARM,1);
  m.mat(PAINT).col(trimC);for(let k=0;k<5;k++){const a=k/5*PI*2+PI/2;const l=[];for(let q=0;q<10;q++)l.push([x+cos(a)*.62+cos(q/10*PI*2)*.44,G+11.2+sin(a)*.62+sin(q/10*PI*2)*.44,z+.56]);m.fan(l);}
  sign('みどりの小学校',x,G+4.45,66.5*C+.05,9,1.1,0,'paint');
  // Walls of the open rooms: brick to the knee, then tall wooden windows, and doors where one may pass.
  for(const h of greenHalls){const G=levelAt(h.i0,h.j0);for(let j=h.j0;j<=h.j1;j++)for(let i=h.i0;i<=h.i1;i++)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
   if(hallAt(i+a,j+b)===h)continue;const partner=hallAt(i+a,j+b);if(partner&&h.id==='classroom')continue;const gx=i*C+a*(C/2-.3),gz=j*C+b*(C/2-.3),door=greenStep(i,j,i+a,j+b),s=C-(a?.0:0),gym=h.id==='gym',q=mesh(gx,gz,'solid'),c=gym?hex('c9b08e'):hex('d8c5a3');
   q.at(gx,G,gz,a?PI/2:0);q.mat(PAINT,10,40,i+j);
   if(door){for(const e of [-1,1]){q.col(c).box(e*2.85,0,0,s-5.65,h.h,.22,.9);q.col(P.wood).box(e*1.88,0,0,.16,2.6,.3,1);}q.col(c).box(0,2.6,0,4,h.h-2.6,.22,1);q.col(P.wood).box(0,2.5,0,3.9,.16,.32,1);q.mat(PAINT,10,10,1).col(P.wood2).box(-2.7,.02,.18,1.7,2.45,.07,.95);q.mat(PANEL,0,0,1).col(P.aqua).box(-2.7,1.3,.23,1.2,.95,.03,1);}
   else if(gym){q.col(c).box(0,0,0,s,2.4,.24,.8);for(const e of [-3,0,3])q.col(P.wood).box(e,2.4,0,.34,4.6,.26,1);q.col(c).box(0,7,0,s,h.h-7,.24,1);q.mat(PAINT,20,10,1).col(P.copper);for(const y of [3.6,4.8,6])q.box(0,y,0,s,.07,.1,1);}
   else{q.col(h.id==='corridor'&&!partner?hex('b98a68'):c).box(0,0,0,s,.95,.24,.85);q.col(P.wood);for(const e of [-3.65,-1.85,0,1.85,3.65])q.box(e,.95,0,.13,1.75,.16,1);for(const y of [.95,1.85,2.62])q.box(0,y,0,s,.09,.18,1);q.col(c).box(0,2.7,0,s,h.h-2.7+.6,.24,1);const w=(e,v)=>{const X=gx+(a?0:e),Z=gz+(a?-e:0);return [X,G+v,Z];};if(rnd()<.8)glass.mat(0,0,40,i).col(P.white).quad(w(-3.6,1),w(3.6,1),w(3.6,2.62),w(-3.6,2.62));}
   q.end();}}
  // Ceiling and hanging lamps of the corridor and the classroom.
  m.mat(PAINT,10,70,4).col(hex('d9cbb0')).quad([21.5*C,G+3.5,64.5*C],[31.5*C,G+3.5,64.5*C],[31.5*C,G+3.5,66.5*C],[21.5*C,G+3.5,66.5*C]);for(let i=22;i<=31;i++)for(const j of [65,66]){t.mat(PAINT).col(P.iron).strut([i*C,G+3.5,j*C],[i*C,G+3.1,j*C],.02);t.mat(SHINE,i%4===1?120:0,0,i*7+j).col(WARM,.9).ball(i*C,G+2.95,j*C,.19,.16,.19,8,6);if((i+j)%2)glow(i*C,G+2.95,j*C,9,WARM,1);}
  // Low sun through the corridor windows: a pane of light on the boards for every pane of glass, and the dust standing in it.
  const zn=64.5*C+.3,amber=hex('ffb56e');for(let i=22;i<=31;i++)for(let k=0;k<4;k++){if((i===26||i===24)&&(k===1||k===2))continue;const x=i*C-3.65+k*1.83,y=G+.035,a=[x+1.5,y,zn+1.1],b=[x+3.05,y,zn+1.1],c=[x+4.7,y,zn+3.5],d=[x+3.15,y,zn+3.5];if(d[0]>31.5*C-1.6)continue;sheer.col(amber,.46).quad(a,d,c,b);if(k%2===0){sheer.col(amber,.07);sheer.quad(a,d,[x,G+2.6,zn],[x,G+1,zn],[.4,.4,1,1]);}}
  sign('6-2',24.2*C+3.9,G+2.95,65.45*C,.8,.36,PI,'plate');sign('6-1',29.2*C+3.9,G+2.95,65.45*C,.8,.36,PI,'plate');
  // The gymnasium: a barrel roof with a few panels gone, so that both skies come in.
  const g=greenHalls[2],Y=levelAt(g.i0,g.j0),xa=(g.i0-.5)*C,xb=(g.i1+.5)*C,za=(g.j0-.5)*C,zb=(g.j1+.5)*C;for(let k=0;k<=10;k++){const X=xa+(xb-xa)*k/10,arc=(q)=>[X,Y+9.4+sin(q/8*PI)*3.4,za+(zb-za)*q/8],l=[];for(let q=0;q<=8;q++)l.push(arc(q));m.mat(PAINT,60,10,k).col(P.copper).path(l,.14);if(k<10)for(let q=0;q<8;q++){if((k*7+q*5)%11<2)continue;const X1=X+(xb-xa)/10,p=(u,v)=>[u,Y+9.5+sin(v/8*PI)*3.4,za+(zb-za)*v/8];m.mat(PAINT,90,80,k).col(tone(P.aqua,.9)).quad(p(X,q),p(X,q+1),p(X1,q+1),p(X1,q));}}
  for(const X of [xa,xb]){const l=[[X,Y+9.4,za]];for(let q=1;q<8;q++)l.push([X,Y+9.4+sin(q/8*PI)*3.4,za+(zb-za)*q/8]);l.push([X,Y+9.4,zb]);m.mat(PAINT,20,50,1).col(hex('c9b08e')).fan(l);}
  // The pool that stayed in August.
  const px=34*C,pz=63*C,ph=1.5*C,W=POOL_LEVEL,water=hex('8fd6dd'),cells=[];for(let j=62;j<=64;j++)for(let i=33;i<=35;i++)cells.push([i,j]);basin(cells,W-1.15,water,P.white,20);
  m.mat(PAINT).col(hex('3f7fa8'));for(const e of [-2,-1,0,1,2])m.box(px+e*ph*.36,W-1.14,pz,.26,.02,ph*1.7,1);for(const e of [-1.5,-.5,.5,1.5]){const l=mesh(px,pz,'trim');for(let k=0;k<18;k++)l.mat(PAINT).col(k%4<2?P.red:P.white).ball(px+e*ph*.36,W+.05,pz-ph+.6+k*1.22,.11,.09,.3,6,4);}
 }

 // ---- Shops before supper: two low rows and the covered alley between them, a square with a clock at one end ----
 {
  const north=['でんき堂','パンと牛乳','八百屋　みどり','とうふ　あさひ'],south=['本と切手','だがし　五時','くすり　相生','とこや　ナギ',null,'さかな　浜や','文具と模型','写真の店',null,'せんたく　白雲','喫茶　ゆうがた'],r=greenRandom(88),G=levelAt(50,32);
  const shop=(i,j,face,name,k,ends)=>{const x=i*C,z=j*C,m=mesh(x,z),t=mesh(x,z,'detail'),yaw=face>0?0:PI,c=[P.cream,P.mint,P.butter,P.salmon,P.sky,P.lilac][k%6],lit=r()<.7;for(const q of [m,t])q.at(x,G,z,yaw);
   m.mat(PAINT,20,40,k).col(blend(hex('f1efe8'),c,.18)).box(0,-1.2,-.3,C,7.6,C-.8,.85,hex('d8d7cd'));m.mat(WINDOWS,1,60,k).col(blend(hex('f1efe8'),c,.12),G/25.5).quad([-C/2+.1,3.7,3.05],[C/2-.1,3.7,3.05],[C/2-.1,6.2,3.05],[-C/2+.1,6.2,3.05]);
   if(lit){m.mat(SHINE,r()<.2?90:0,0,k*9).col(tone(blend(WARM,c,.2),.86),.72).quad([-3.1,.45,3.06],[3.1,.45,3.06],[3.1,2.5,3.06],[-3.1,2.5,3.06],[.65,.65,1,1]);m.mat(PAINT,20,20,1).col(P.wood);for(const e of [-3.1,-1.05,1.05,3.1])m.box(e,.0,3.1,.12,2.6,.12,1);t.mat(PAINT).col(P.wood2);for(const e of [-2,0,2]){t.box(e,.0,3.6,1.6,.62,.8,.9);t.mat(LEAF,0,0,k);for(let q=0;q<7;q++){t.col([P.coral,P.gold,P.leaf,P.butter,P.rose][(q+k)%5]).ball(e-.6+(q%4)*.4,.72,3.4+(q>3?.35:0),.15,.13,.15,6,4);}t.mat(PAINT).col(P.wood2);}glow(x+sin(yaw)*4,G+1.9,z+cos(yaw)*4,20,WARM,1);}
   else{m.mat(PAINT,55,10,k).col(tone(blend(hex('c9d2d2'),c,.25),.95));for(let q=0;q<9;q++)m.quad([-3.2,.1+q*.28,3.06+(q%2)*.03],[3.2,.1+q*.28,3.06+(q%2)*.03],[3.2,.38+q*.28,3.08-(q%2)*.03],[-3.2,.38+q*.28,3.08-(q%2)*.03]);}
   for(let q=0;q<8;q++){t.mat(LEAF,0,0,1).col(q%2?P.cream:[P.red,P.copper,P.mustard,P.coral][k%4]);const a=-3.6+q*.9;t.quad([a,2.55,4.3],[a+.9,2.55,4.3],[a+.9,3.15,3.1],[a,3.15,3.1]);t.tri([a,2.55,4.3],[a+.45,2.28,4.32],[a+.9,2.55,4.3]);}
   // An end of the row that shows: rooms upstairs, a pipe, a meter, and the name once more, painted large on the wall.
   for(const w of ends){const e=w*face,X=e*(C/2+.02),q=(y,z)=>[X,y,z*-e-.3];m.mat(WINDOWS,1,60,k+3).col(blend(hex('f1efe8'),c,.12),G/25.5).quad(q(3.7,-3.2),q(3.7,3.2),q(6.2,3.2),q(6.2,-3.2));t.mat(PAINT,40,30,k).col(P.steel).strut([X+e*.08,0,-3.3],[X+e*.08,6.3,-3.3],.07);t.box(X+e*.1,1.1,-2.4,.2,.7,.5,.9);m.mat(PAINT,20,40,k).col(tone(c,.72)).quad(q(-1,-3.3),q(-1,3.3),q(.7,3.3),q(.7,-3.3));sign(name,x+w*(C/2+.05),G+2.3,z-.3*face,5.4,1.15,w*PI/2,'paint');}
   for(const q of [m,t])q.end();sign(name,x+sin(yaw)*3.14,G+3.45,z+cos(yaw)*3.14,5.8,.78,yaw,k%3===1?'neon':'board');};
  const ends=(row,k)=>[-1,1].filter(w=>!row[k+w]);north.forEach((n,k)=>shop(48+k,31,1,n,k,ends(north,k)));south.forEach((n,k)=>n&&shop(48+k,33,-1,n,k+5,ends(south,k)));
  // The backs of the near row, towards the car park: plain walls, gas bottles and a kitchen fan each.
  for(let i=48;i<=51;i++){const x=i*C,z=34*C,m=mesh(x,z),t=mesh(x,z,'detail');m.at(x,G,z);t.at(x,G,z);m.mat(PAINT,20,60,i).col(hex('ebe8df')).box(0,-1.2,-.7,C,7.0,C-1.4,.85,hex('d8d7cd'));m.mat(WINDOWS,1,60,i).col(hex('ebe8df'),G/25.5).quad([-C/2+.1,0,2.42],[C/2-.1,0,2.42],[C/2-.1,5.6,2.42],[-C/2+.1,5.6,2.42],[.86,.86,1,1]);t.mat(PAINT,60,0,i).col(P.steel);for(const e of [-2.6,-2.1])t.lathe(e,0,2.75,[[.2,0],[.2,1.1],[.08,1.3],[0,1.32]],8);t.box(1.9,2.6,2.6,.7,.7,.3,.9);t.mat(PAINT,20,20,1).col([P.sky,P.salmon,P.mint,P.butter][i%4]).box(.2,0,2.46,.9,2.05,.06,1);m.end();t.end();}
  // A roof of glass over the alley, hung with paper lamps.
  const z=32*C,xa=47.5*C,xb=58.5*C,m=single('solid'),n=20;for(let k=0;k<=n;k++){const x=xa+(xb-xa)*k/n,l=[],p=(X,q)=>[X,G+6.4+sin(q/6*PI)*1.3,z-4+q*4/3];for(let q=0;q<=6;q++)l.push(p(x,q));m.mat(PAINT,80,20,k).col(P.white).path(l,.07);if(k<n)for(let q=0;q<6;q++)if(rnd()<.8)glass.mat(0,0,rnd()*120,k).col(q%3===1?P.butter:P.white,q%3===1?.10:0).quad(p(x,q),p(x+(xb-xa)/n,q),p(x+(xb-xa)/n,q+1),p(x,q+1));}
  sign('相 生 商 店 街',xa-.3,G+6.4,z,6.2,1.15,-PI/2,'neon');sign('また あした',xb+.3,G+6.4,z,6.2,1.15,PI/2,'neon');for(const X of [xa-.2,xb+.2]){m.mat(PAINT,60,20,1).col(P.white);for(const e of [-1,1])m.strut([X,G-1,z+e*3.6],[X,G+7,z+e*3.6],.15);m.box(X,G+5.6,z,.3,.3,7.4,1);}
  // Where the row on the north side stops, a line of posts carries the roof on to the end.
  m.mat(PAINT,60,20,2).col(P.white);for(let i=52.5;i<58;i+=2)m.strut([i*C,G-1,z-3.9],[i*C,G+6.4,z-3.9],.11);
 }

 // ---- Meeting hall, children's house and library ----
 {
  let G=levelAt(51,2);const m=mesh(51*C,2*C),x=51*C,z=2*C;m.at(x,G,z);m.mat(PAINT,0,60,1).col(P.concrete).box(0,-1.5,0,7*C-1.6,1.6,3*C-2.6,.8);m.mat(WINDOWS,2,84,4).col(P.pale,G/25.5).box(0,0,0,7*C-2,4.4,3*C-3,.85,P.concrete);m.mat(PAINT,30,60,3).col(P.copper);for(let k=0;k<7;k++){const a=-3.5*C+k*C,p=(u,v)=>[a+u*C,4.5+abs(u-.5)*3.0,(v-.5)*(3*C-.4)];for(const [u0,u1] of [[0,.5],[.5,1]])m.quad(p(u0,1),p(u1,1),p(u1,0),p(u0,0));}m.end();sign('集会所',x,G+3.5,z+1.5*C-1.35,4.2,1,0,'board');
  G=levelAt(51,10);const n=mesh(51*C,10*C),X=51*C,Z=10*C;n.at(X,G,Z);const hues=[P.coral,P.butter,P.mint,P.sky,P.pink];for(let k=0;k<5;k++){const cx=(k-2)*C;n.mat(PAINT,10,50,k).col(blend(P.pale,hues[k],.5)).lathe(cx,0,0,[[3.7,0],[3.75,3.6],[3.4,4.2]],18,0,PI*2,2.2);n.mat(PAINT,10,60,k).col(hues[k]).lathe(cx,4.2,0,[[3.9,0],[3.3,1.2],[1.9,2.3],[.4,3],[0,3.05]],18,0,PI*2,2.2);for(const s of [-1,1])for(const a of [-1.5,1.5]){n.mat(SHINE,0,0,k*5).col(WARM,.7);const l=[];for(let q=0;q<14;q++)l.push([cx+a+cos(q/14*PI*2)*.85,2+sin(q/14*PI*2)*.85,s*7.75]);n.fan(s>0?l:l.reverse());n.mat(PAINT).col(P.white).torus(cx+a,2,s*7.75,.9,.1,14,4,'z');}}n.end();sign('こどもの家',X,G+3.75,Z+C*1.09,4.6,.95,0,'plate');glow(X,G+2,Z+9,18,WARM,1);
  G=levelAt(50,71);const l=single('solid'),lx=50.5*C,lz=71*C,lw=2*C-1,ld=3*C-1;l.at(lx,G,lz);l.mat(PAINT,0,60,1).col(P.concrete).box(0,-1.4,0,lw+.3,1.5,ld+.3,.8);l.mat(PAINT,10,40,1).col(hex('b98573')).box(0,0,0,lw,5.6,ld,.85);for(const s of [-1,1]){l.mat(PAINT,20,40,2).col(P.plum).quad([s*(lw/2+.6),5.3,ld/2+.6],[s*(lw/2+.6),5.3,-ld/2-.6],[0,10.4,-ld/2-.6],[0,10.4,ld/2+.6]);l.mat(PAINT,10,40,1).col(hex('b98573')).tri([-lw/2,5.6,s*ld/2],[lw/2,5.6,s*ld/2],[0,10.2,s*ld/2]);}
  // A tall arched window at each end and narrow ones along the sides, all lit.
  for(const s of [-1,1]){l.mat(SHINE,0,0,3).col(tone(WARM,.95),.85);const a=[[-2,1,s*(ld/2+.04)],[2,1,s*(ld/2+.04)]];for(let k=0;k<=10;k++)a.push([cos(k/10*PI)*2,5.2+sin(k/10*PI)*2,s*(ld/2+.04)]);l.fan(a);l.mat(PAINT).col(P.plum);for(const e of [-1,0,1])l.box(e,1,s*(ld/2+.06),.09,e?5.6:6.1,.08,1);for(const y of [2.4,3.8,5.2])l.box(0,y,s*(ld/2+.06),4,.09,.08,1);for(let k=0;k<5;k++){l.mat(SHINE,0,0,k).col(tone(WARM,.9),.8).box(s*(lw/2+.03),1.4,-ld/2+2.6+k*4.1,.04,2.9,1.2,1);l.mat(PAINT).col(P.plum).box(s*(lw/2+.05),2.7,-ld/2+2.6+k*4.1,.06,.09,1.2,1);}}
  l.mat(PAINT,20,20,3).col(hex('8f6a5e')).box(4,7,-4,1.3,4.6,1.3,.9);l.end();sign('図書館',lx,G+8.35,lz+ld/2+.1,2.2,.7,0,'plate');glow(lx,G+4,lz+ld/2+1.4,38,WARM,1);glow(lx,G+4,lz-ld/2-1.4,38,WARM,1);
 }
 // ---- The ordinary things of an estate (D043) ----
 // A parked car: its body for the distance, glass, wheels and lamps for whoever stands near. `q` picks the kind, `g` the paint.
 const PAINTS=['f2f1ec','d3d7d8','f2f1ec','8d969b','4a5058','c9d6dc','6d8196','efe6cf','a9c4bb','8a4a48','d3d7d8','e8c9b4'].map(hex),KINDS=[ // side views, nose to the right: [length, half width, roof line]
  [2.0,.80,[[-1,.62],[-.98,1.0],[-.62,1.12],[-.36,1.44],[.24,1.45],[.52,1.04],[.97,.86],[1,.56]]],[1.62,.70,[[-1,.6],[-1,1.1],[-.92,1.72],[.38,1.74],[.66,1.12],[.96,1.0],[1,.55]]],[1.86,.78,[[-1,.62],[-1,1.06],[-.78,1.48],[.22,1.52],[.54,1.06],[.97,.92],[1,.56]]],[2.2,.84,[[-1,.62],[-1,1.15],[-.95,1.82],[.38,1.84],[.68,1.14],[.96,.98],[1,.56]]]];
 function parked(x,z,yaw,q,g,season){
  const y=ground(x,z),m=mesh(x,z,'trim'),d=mesh(x,z,'detail'),e2=mesh(x,z,'near'),[len,w,line]=KINDS[floor(q*KINDS.length*.999)],c=PAINTS[floor(g*PAINTS.length)],pts=[[1,.3],[-1,.3]].concat(line).map(([u,v])=>[u*len,v]);
  const slope=(ground(x+cos(yaw)*1.4,z-sin(yaw)*1.4)-ground(x-cos(yaw)*1.4,z+sin(yaw)*1.4))/2.8;for(const v of [m,d,e2])v.at(x,y,z,yaw,1,0,Math.atan(slope));
  const narrow=v=>w-.16*clamp((v-1)/.5,0,1);m.mat(PANEL,0,0,2).col(c);for(let k=2;k<pts.length;k++){const [a,b]=pts[k-1],[e,f]=pts[k];m.quad([a,b,-narrow(b)],[a,b,narrow(b)],[e,f,narrow(f)],[e,f,-narrow(f)]);}
  for(const s of [-1,1])for(let k=2;k<pts.length-1;k++){const [a,b]=pts[k],[e,f]=pts[k+1];if(e<=a)continue;m.quad([a,.3,s*w],[e,.3,s*w],[e,f,s*narrow(f)],[a,b,s*narrow(b)],[.62,.62,1,1]);}
  // Glass between the belt and the roof, dark from outside.
  const dark=hex('3d4a50'),top=line.filter(p=>p[1]>1.3),r0=top[0],r1=top[top.length-1],b0=line[line.indexOf(r0)-1],b1=line[line.indexOf(r1)+1],W=(u,v,s)=>[u*len,v,s*(narrow(v)+.012)];d.mat(PANEL,30,0,1).col(dark);
  for(const s of [-1,1]){const mid=(r0[0]+r1[0])/2,lo=max(b0[1],b1[1])+.03,hi=r0[1]-.09;d.quad(W(b0[0]*.86+r0[0]*.14,lo,s),W(mid-.02,lo,s),W(mid-.02,hi,s),W(r0[0]+.05,hi,s));d.quad(W(mid+.02,lo,s),W(b1[0]*.86+r1[0]*.14,lo,s),W(r1[0]-.02,hi,s),W(mid+.02,hi,s));}
  const pane=(p,q2,e)=>{const n=v=>narrow(v)-.09,A=[p[0]*len+e*.015,p[1]+.02],B=[q2[0]*len+e*.015,q2[1]-.03];d.quad([A[0],A[1],-n(A[1])],[A[0],A[1],n(A[1])],[B[0],B[1],n(B[1])],[B[0],B[1],-n(B[1])]);};pane(b1,r1,1);pane(b0,r0,-1);
  for(const u of [-.62,.62])for(const s of [-1,1]){const disc=(r,o)=>{const l=[];for(let k=0;k<9;k++)l.push([u*len+cos(k/9*PI*2)*r,.31+sin(k/9*PI*2)*r,s*(w+o)]);e2.fan(l);};e2.mat(PAINT,0,0,1).col(P.ink);disc(.31,.012);e2.mat(PANEL,30,0,1).col(tone(P.steel,1.1));disc(.18,.02);}
  e2.mat(PAINT).col(P.ink).box(0,.14,0,len*2-.5,.2,w*2-.1,1);for(const s of [-1,1]){e2.mat(PANEL,0,0,1).col(P.white).box(len+.005,.62,s*(w-.26),.03,.16,.34,1);e2.mat(PAINT).col(P.red).box(-len-.005,.72,s*(w-.18),.03,.2,.2,1);}e2.mat(PAINT).col(g<.55?P.white:P.butter);for(const e of [-1,1])e2.box(e*(len+.02),.42,0,.03,.17,.33,1);
  // What the trees have let fall on it since anyone last drove.
  const fallen={spring:[P.blossom,P.blossom2],terminus:[P.gold,P.maple,P.amber],school:[P.gold2,P.gold],market:[P.gold,P.maple],summer:[P.leaf,P.leaf3],green:[P.leaf,P.fern],rain:[P.leaf3,P.fern]}[season];
  if(fallen&&g>.45)for(let k=0;k<14;k++){const u=(rnd()*1.7-.95),v=(rnd()-.5)*w*1.5,h=line.reduce((a,p,n)=>n&&p[0]>=u&&line[n-1][0]<=u?line[n-1][1]+(p[1]-line[n-1][1])*(u-line[n-1][0])/(p[0]-line[n-1][0]||1):a,.9),s=.07+.05*rnd(),t=rnd()*6;e2.mat(LEAF,0,0,k).col(fallen[k%fallen.length]).quad([u*len+cos(t)*s,h+.02,v+sin(t)*s],[u*len-sin(t)*s,h+.02,v+cos(t)*s],[u*len-cos(t)*s,h+.03,v-sin(t)*s],[u*len+sin(t)*s,h+.03,v-cos(t)*s]);}
  for(const v of [m,d,e2])v.end();
 }
 // Cars nose out in their painted bays, three to a cell, as they stood in 2008 between one row of blocks and the next.
 for(let j=0;j<76;j++)for(let i=0;i<62;i++){if(planAt(i,j)!=='P')continue;
  const lane=(a,b)=>'=.'.includes(planAt(i+a,j+b))&&planAt(i+a,j+b)!==' ',beside=(a,b)=>planAt(i+a,j+b)==='P',row=beside(1,0)||beside(-1,0),[a,b]=(row?[[0,-1],[0,1],[1,0],[-1,0]]:[[1,0],[-1,0],[0,-1],[0,1]]).sort((p,q)=>(planAt(i+q[0],j+q[1])==='=')-(planAt(i+p[0],j+p[1])==='=')).find(v=>lane(...v))||[0,1],x=i*C,z=j*C,d=mesh(x,z,'detail'),n=mesh(x,z,'near');
  const P3=(u,v,h)=>{const X=x+a*v-b*u,Z=z+b*v+a*u;return [X,ground(X,Z)+h,Z];};d.mat(PAINT,0,0,1).col(P.white);for(const u of [-3.7,-1.25,1.25,3.7])d.quad(P3(u-.06,3.6,.03),P3(u+.06,3.6,.03),P3(u+.06,-1.6,.03),P3(u-.06,-1.6,.03),.86);
  for(let k=0;k<3;k++){const u=(k-1)*2.48,h=sin(i*37.7+j*91.3+k*17.9)*9301.7,q=h-floor(h),g=q*57.3-floor(q*57.3);n.mat(PAINT,0,60,k).col(P.concrete);for(const e of [-.55,.55]){const o=P3(u+e,-1.75,0);n.box(o[0],o[1],o[2],a?.18:.55,.14,a?.55:.18,.9);}
   if(q<.74)parked(x+a*.8-b*u,z+b*.8+a*u,atan2(-b,a)+(g<.3?PI:0),q/.74,g,seasonAt(i,j));}}
 // Small houses that were there before the estate, behind their hollow-block walls.
 {const r=greenRandom(61);[[60,0],[63,1],[66,2]].forEach(([j,k])=>{const x=39.5*C,z=(j+.5)*C,y=levelAt(39,j),m=mesh(x,z),wall=[hex('ece0c8'),hex('dfe5e2'),hex('e9d9c4')][k],roof=[hex('6f7f8c'),hex('8a6a58'),hex('5f7d78')][k];m.at(x,y,z);m.mat(PAINT,0,60,1).col(P.concrete).box(0,-1.2,0,11.2,1.5,10,.8);m.mat(WINDOWS,3,60,k*5).col(wall,(y+.2)/25.5).box(0,.3,0,10.8,2.8,9.6,.9);m.box(.6,3.1,-.6,8.6,2.7,7.8,.95);
   const gable=(cx,cz,w,d,h,rise)=>{m.mat(PAINT,20,40,k).col(roof);for(const s of [-1,1])m.quad([cx-w/2-.6,h-.1,cz+s*(d/2+.6)],[cx+w/2+.6,h-.1,cz+s*(d/2+.6)],[cx+w/2+.6,h+rise,cz],[cx-w/2-.6,h+rise,cz]);m.mat(PAINT,0,20,k).col(wall);for(const s of [-1,1])m.tri([cx+s*w/2,h,cz-d/2],[cx+s*w/2,h,cz+d/2],[cx+s*w/2,h+rise-.15,cz]);};gable(.6,-.6,8.6,7.8,5.8,2.1);
   m.mat(PAINT,20,40,k).col(roof).quad([-5.9,3.0,5.4],[5.9,3.0,5.4],[5.9,3.6,3.2],[-5.9,3.6,3.2]);m.mat(PAINT,10,0,1).col(P.wood).box(-5.45,.3,1.4,.1,2.1,1.1,1);m.mat(SHINE,0,0,k).col(WARM,.9).ball(-5.6,2.6,2.3,.13);m.end();glow(x-6,y+2.6,z+2.3,8,WARM,1);
   for(const s of [-1,1]){m.mat(PAINT,0,80,k).col(hex('c9c6bd'));const X=x-6.7,Z=z+s*4.6;m.box(X,ground(X,Z)-.4,Z,.16,1.6,4.8,.85);}for(let q=0;q<4;q++)bush(x-6+r()*12,z+6.1,1,1.1,LEAVES.keyakiGreen,12,.34);});}
 // The children's centre: long, low and white, between the tennis court and the greenway.
 {const y=levelAt(31,32),m=single('solid'),white=hex('f4f2ec'),block=(i0,i1,j0,j1,h,k)=>{const a=(i0-.5)*C+.9,b=(i1+.5)*C-.9,c=(j0-.5)*C+.9,d=(j1+.5)*C-.9,x=(a+b)/2,z=(c+d)/2;m.mat(PAINT,0,40,1).col(P.concrete).box(x,y-1.3,z,b-a+.1,1.4,d-c+.1,.8);m.mat(WINDOWS,2,80,k*7).col(white,y/25.5).box(x,y+.05,z,b-a,h,d-c,.92,P.concrete);m.mat(PAINT,10,30,k).col(hex('dcdad0')).box(x,y+h,z,b-a+1.5,.34,d-c+1.5,.9);};
  block(30,33,32,33,3.9,1);block(33.6,35,33,34,3.5,2);const x=31.5*C,z=31.5*C+.9;m.mat(PAINT,10,20,2).col(P.salmon).box(x,y+2.9,z-1.2,6,.2,2.6,.9);for(const e of [-2.7,2.7])m.strut([x+e,y-.4,z-2.2],[x+e,y+2.9,z-2.2],.07);m.mat(SHINE,20,0,1).col(tone(WARM,.95),.8).quad([x+1.5,y+.1,z-.04],[x-1.5,y+.1,z-.04],[x-1.5,y+2.5,z-.04],[x+1.5,y+2.5,z-.04],[.8,.8,1,1]);glow(x,y+1.8,z-1.6,18,WARM,1);sign('こどもセンター',x,y+3.4,z-2.55,4.8,.62,PI,'plate');
  const hues=[P.coral,P.butter,P.mint,P.sky,P.pink,P.lilac];for(let k=0;k<6;k++){m.mat(PAINT).col(hues[k]);const l=[];for(let q=0;q<14;q++)l.push([30*C+k*1.55-3,y+1.7+.25*(k%2),0].map((v,n)=>n===0?v-cos(q/14*PI*2)*.5:n===1?v+sin(q/14*PI*2)*.5:z-.03));m.fan(l);}}
 // Concrete steps wherever a paved path falls steeply; the ramp into the hollow has none, it was made for prams.
 {const flight=(i,j,a,b)=>{const h=t=>groundHeight(i+a*t,j+b*t),down=h(1)<h(0)?1:-1,top=max(h(0),h(1)),n=round(abs(h(1)-h(0))/.165),m=mesh(i*C,j*C),W=1.7,cross=y=>{let lo=0,hi=1;for(let k=0;k<18;k++){const t=(lo+hi)/2;if((h(t)-y)*down>0)lo=t;else hi=t;}return (lo+hi)/2;};
   for(let k=0;k<n;k++){const y=top-k*.165,t0=cross(y-.02),t1=cross(y-.185),u=(t0+t1)/2,l=abs(t1-t0)*C+.03;m.mat(PAINT,0,70,k).col(tone(P.concrete,k%2?1.03:.98)).box((i+a*u)*C,y-.6,(j+b*u)*C,a?l:W*2,.6,b?l:W*2,.8);}
   for(const s of [-1,1]){const line=[];for(let k=0;k<=8;k++){const t=k/8,X=(i+a*t)*C+b*s*(W+.15),Z=(j+b*t)*C+a*s*(W+.15);line.push([X,ground(X,Z),Z]);}rail(mesh(i*C,j*C,'trim'),line,P.white,.95);}};
  for(let j=0;j<76;j++)for(let i=0;i<62;i++)for(const [a,b] of [[1,0],[0,1]]){if(!greenOpen(i,j)||!greenOpen(i+a,j+b)||planAt(i,j)!=='.'&&planAt(i,j)!=='='||planAt(i+a,j+b)!=='.')continue;if(abs(levelAt(i,j)-levelAt(i+a,j+b))>1.6)flight(i,j,a,b);}}
 // A low white fence along the top of every bank too steep to climb.
 for(let j=0;j<76;j++)for(let i=0;i<62;i++)for(const [a,b] of [[1,0],[0,1]]){const drop=levelAt(i,j)-levelAt(i+a,j+b);if(abs(drop)<=STEEP)continue;const up=drop>0?[i,j]:[i+a,j+b];if(!greenOpen(...up))continue;const e=drop>0?.40:.60,line=[];for(let k=0;k<=4;k++){const X=(i+a*e+b*(k/4-.5))*C,Z=(j+b*e+a*(k/4-.5))*C;line.push([X,ground(X,Z),Z]);}rail(mesh(i*C,j*C,'trim'),line,P.white,1.0);}

 // ---- Beyond the fence ----
 {
  const lawn=(i,j)=>'lHT'.includes(planAt(i,j))&&planAt(i,j)!==' ';
  for(const [j,c] of [[9,P.mint],[16,P.butter],[23,P.sky],[30,P.salmon]]){const x=4.5*C,z=j*C,m=mesh(x,z),y=ground(x,z)+.25,W=13.6,D=6.6;m.at(x,y,z);m.mat(PAINT,10,30,1).col(P.concrete).box(0,-1.4,0,W+.5,1.5,D+.5,.8);m.mat(WINDOWS,3,64,j).col(blend(P.white,c,.62),(y+.1)/25.5).box(0,.1,0,W,3.0,D,.94);
   for(const s of [-1,1]){m.mat(PAINT,20,40,2).col(hex('7a8284')).quad([-W/2-.8,2.9,s*(D/2+1)],[W/2+.8,2.9,s*(D/2+1)],[W/2+.8,5.2,0],[-W/2-.8,5.2,0].map(v=>v));m.mat(PAINT).col(P.white).tri([s*W/2,3.1,-D/2],[s*W/2,3.1,D/2],[s*W/2,5.1,0]);}
   m.mat(PAINT).col(P.white);for(const e of [-3.2,-1,1.2])m.box(e,0,D/2+2.2,.12,2.7,.12,1);m.quad([-3.6,2.75,D/2+2.5],[1.6,2.75,D/2+2.5],[1.6,3.0,D/2+.4],[-3.6,3.0,D/2+.4]);m.col(P.wood2).box(-1,-.05,D/2+1.2,5,.2,2.4,.9);m.col([P.red,P.aqua,P.mustard,P.copper][(j/7|0)%4]).box(-1.8,.15,D/2+.03,1,2.1,.07,1);m.mat(SHINE).col(WARM,.8).ball(-.9,2.2,D/2+.2,.11);
   m.mat(PAINT,30,20,2).col(P.white);for(const e of [-1,1])m.box(W/2+1.6+(e>0?1.6:-1.2),0,0,.14,2.5,.14,1);m.box(W/2+1.9,2.5,0,3.7,.14,D-.6,1);m.end();glow(x-.9,y+2.2,z+D/2+.5,7,WARM,1);}
  // Fence: mesh between steel posts, climbed by morning glories; both gates stand open.
  const seg=(x0,z0,x1,z1,s)=>{const y0=ground(x0,z0),y1=ground(x1,z1),m=mesh(x0,z0,'trim').mat(PAINT,60,10,s).col(P.steel),p=(t,h)=>[x0+(x1-x0)*t,y0+(y1-y0)*t+h,z0+(z1-z0)*t];for(const t of [0,.5])m.strut(p(t,-.2),p(t,2.7),.045);for(const h of [.15,1.4,2.65])m.strut(p(0,h),p(1,h),.022);for(let k=0;k<9;k++){m.strut(p(k/9,.15),p((k+1)/9,2.65),.011);m.strut(p((k+1)/9,.15),p(k/9,2.65),.011);}m.strut(p(0,2.7),[p(0,3)[0]-.35,y0+3.0,p(0,3)[2]],.03);if(rnd()<.42)ivy((x0+x1)/2,min(y0,y1),(z0+z1)/2,x0===x1?PI/2:0,5,2.8,30,[P.leaf,P.leaf2,P.leaf3,P.lilac,P.sky]);};
  for(let j=0;j<=48;j++)for(let i=0;i<20;i++){if(rimDistance(i,j)<-.4)continue;if(lawn(i,j)!==lawn(i+1,j)&&planAt(i+1,j)!==' '&&planAt(i,j)!==' '){if(GREEN_GATES.includes(j)){const x=(i+.5)*C,z=j*C,m=mesh(x,z).mat(PAINT,30,20,j).col(P.white);for(const e of [-1,1]){const y=ground(x,z+e*3.4);m.box(x,y-.2,z+e*3.5,.7,3,.7,.9);m.ball(x,y+3.05,z+e*3.5,.34,.34,.34,10,7);m.mat(PAINT,60,0,1).col(P.steel);for(let k=0;k<5;k++)m.strut([x+e*.0+.4+k*.62,y+.2,z+e*3.3],[x+.4+k*.62,y+2.2,z+e*3.3],.03);for(const h of [.2,2.2])m.strut([x+.4,y+h,z+e*3.3],[x+2.9,y+h,z+e*3.3],.04);m.mat(PAINT,30,20,j).col(P.white);}sign(j===14?'OPEN':'WELCOME',x+.36,ground(x,z)+2.1,z-3.5,.62,.3,PI/2,'plate');sign('どなたでも',x+.36,ground(x,z)+2.1,z+3.5,.62,.3,PI/2,'plate');}else seg((i+.5)*C,(j-.5)*C,(i+.5)*C,(j+.5)*C,j);}
   if(lawn(i,j)!==lawn(i,j+1)&&planAt(i,j)!==' '&&planAt(i,j+1)!==' ')seg((i-.5)*C,(j+.5)*C,(i+.5)*C,(j+.5)*C,i);}
  // The chequered water tower.
  const x=8*C,z=39*C,y=ground(x,z),m=single('solid');m.at(x,y,z);m.mat(PAINT,40,20,1).col(P.white);const legs=6;for(let k=0;k<legs;k++){const a=k/legs*PI*2,p=(r,h,b=a)=>[cos(b)*r,h,sin(b)*r];m.strut(p(5.2,-.4),p(4,17),.26,.2);for(const [h0,h1] of [[1,6.4],[6.4,11.8],[11.8,17]]){const r=h=>5.2-1.2*h/17,b=a+PI*2/legs;m.strut(p(r(h0),h0),p(r(h1),h1,b),.05);m.strut(p(r(h0),h0,b),p(r(h1),h1),.05);m.strut(p(r(h1),h1),p(r(h1),h1,b),.09);}}m.mat(PAINT,40,20,2).col(P.steel).lathe(0,0,0,[[.8,-.4],[.7,17]],10);
  const prof=[[0,16.6],[2.4,16.8],[4.4,17.8],[5.5,19.6],[5.7,21.6],[5.5,23.6],[4.4,25.4],[2.4,26.5],[0,27]];for(let q=0;q<16;q++)for(let k=0;k+1<prof.length;k++){m.mat(PAINT,30,10,3).col((q+k)%2?hex('d8503e'):P.white);const a=q/16*PI*2,b=(q+1)/16*PI*2,p=(k2,g)=>[cos(g)*prof[k2][0],prof[k2][1],sin(g)*prof[k2][0]];m.quad(p(k,a),p(k+1,a),p(k+1,b),p(k,b));}m.mat(PAINT,40,0,1).col(P.steel).torus(0,18.6,0,6.3,.06,24,4);m.torus(0,19.6,0,6.4,.05,24,4);m.lathe(0,18.5,0,[[5,0],[6.5,0],[6.5,.12],[5,.12]],24);m.mat(SHINE,0,0,1).col(hex('ff6a58'),1).ball(0,27.4,0,.3);m.end();glow(x,y+27.5,z,24,hex('ff6a58'),2);
 }
 // ---- The house of earth, five thousand years older than the others ----
 {
  const x=16.5*C,z=37.5*C,m=single('solid'),t=single('trim'),y=levelAt(16,37)-.1;for(let k=0;k<26;k++){const a=k/26*PI*2,b=(k+1)/26*PI*2;if(k===6||k===7)continue;for(let q=0;q<5;q++){const r=v=>6.6*(1-v/5)+.5*(v/5),h=v=>.35+6.6*(v/5)**.94,p=(g,v)=>[x+cos(g)*r(v)*1.06,y+h(v)+.1*sin(g*13+v*3),z+sin(g)*r(v)];m.mat(PAINT,0,110,q).col(tone(hex('b39a63'),.82+.08*q)).quad(p(b,q),p(a,q),p(a,q+1),p(b,q+1),[.8,.8,1,1]);t.mat(LEAF,0,0,k);for(let v=0;v<5;v++){const g=a+(b-a)*rnd(),e=q+rnd(),s=p(g,e),l=p(g,max(0,e-.45));t.col(tone(hex('c2a96f'),.75+.45*rnd())).tri([s[0]-.05,s[1]+.06,s[2]],[s[0]+.05,s[1]+.06,s[2]],[l[0]*1.004-x*.004,l[1]+.04,l[2]*1.004-z*.004]);}}}
  m.mat(PAINT,0,40,1).col(P.wood);for(const e of [-1,1]){m.strut([x-1.1+e*1.5,y,z+6.6],[x-1.1+e*.2,y+4.4,z+5.4],.15);m.strut([x+e*1.3,y+6.6,z-.8],[x+e*2.2,y+8.2,z+.4],.12);}m.strut([x-2.2,y+7.3,z],[x+2.2,y+7.3,z],.2);m.mat(SHINE,70,0,9).col(hex('ff9a52'),.9).ball(x-.6,y+.55,z+3.6,.5,.35,.5,8,5);glow(x-.7,y+1.2,z+5,26,hex('ffa860'),1);glow(x,y+8.6,z,20,P.straw,3);
 }
 // Corners nobody can enter are thickets.
 for(const [i,j] of greenThickets)for(let k=0;k<4;k++)bush((i+(rnd()-.5)*.7)*C,(j+(rnd()-.5)*.7)*C,1.5,1.9,LEAVES.jungle,20,.44);

 // ---- The bones of one enormous glasshouse that once stood over everything ----
 {
  const m=single('far'),r=greenRandom(303),cx=31*C,cz=37.6*C,RX=338,RY=236,RZ=392,Y0=-34,f=(1+sqrt(5))/2,V=[[-1,f,0],[1,f,0],[-1,-f,0],[1,-f,0],[0,-1,f],[0,1,f],[0,-1,-f],[0,1,-f],[f,0,-1],[f,0,1],[-f,0,-1],[-f,0,1]],F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]],seen=new Set(),n=5,hub=new Set();
  const BONE=hex('c9dcd8'),on=v=>{const l=hypot(...v);return [cx+v[0]/l*RX,Y0+v[1]/l*RY,cz+v[2]/l*RZ];},id=p=>p.map(v=>round(v)).join(',');
  for(const [a,b,c] of F)for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){const p=(u,v)=>on([0,1,2].map(k=>V[a][k]+(V[b][k]-V[a][k])*u/n+(V[c][k]-V[a][k])*v/n)),tris=[[p(i,j),p(i+1,j),p(i,j+1)]];if(i+j<n-1)tris.push([p(i+1,j),p(i+1,j+1),p(i,j+1)]);
   for(const t of tris){if(t.every(q=>q[1]<-20))continue;const mid=[0,1,2].map(k=>(t[0][k]+t[1][k]+t[2][k])/3),lost=sin(mid[0]*.017+1)*sin(mid[2]*.013+mid[1]*.02)+(mid[0]<cx-120?.35:0)+(mid[1]>170?.25:0);if(r()<.08-.08*lost&&mid[1]>12)glass.mat(0,0,70,i*5+j).col(r()<.2?P.aqua:P.white).tri(...t);
    for(let e=0;e<3;e++){const A=t[e],B=t[(e+1)%3],k=[id(A),id(B)].sort().join('|');if(seen.has(k))continue;seen.add(k);const h=(A[1]+B[1])/2;if(r()<.24+.5*max(0,lost)&&h>10)continue;const thick=.40-.16*max(0,h)/236;m.mat(PAINT,30,0,e).col(BONE).strut(A,B,thick);hub.add(id(A)+';'+A.join(' '));hub.add(id(B)+';'+B.join(' '));}}}
  const done=new Set();for(const q of hub){const [k,p]=q.split(';');if(done.has(k))continue;done.add(k);const [x,y,z]=p.split(' ').map(Number);m.mat(PAINT,30,0,1).col(BONE).ball(x,y,z,.8,.8,.8,6,3);if(y>18&&r()<.45)glow(x,y,z,52,r()<.6?WARM:COOL,1);}
 }
 buildGreenParks({...kit,flatsAt,rail});
 for(const m of buckets.values()){if(!m.n)continue;const L=LAYERS[m.layer],b=m.done();chunks.push({...b,layer:m.layer,range:m.range||L.range,mirror:m.mirrored??(m.layer==='ground'?!!m.steep:L.mirror)});}
 // Water lies only where there is some: the footprint, the stream and the pool.
 const water=[],sheet=(x0,z0,x1,z1,y=0)=>water.push(x0,y,z0,x1,y,z0,x1,y,z1,x0,y,z0,x1,y,z1,x0,y,z1);
 for(let b=94;b<110;b++)for(let a=40;a<62;a++){const i=a/2,j=b/2;if([[0,0],[.5,0],[.5,.5],[0,.5]].some(([u,v])=>pondDepth(i+u,j+v)>-1.1))sheet(i*C,j*C,(i+.5)*C,(j+.5)*C);}
 for(let j=STREAM.j0;j<=STREAM.j1;j++)sheet((STREAM.i-.5)*C,(j-.5)*C,(STREAM.i+.5)*C,(j+.5)*C,STREAM.level);sheet(32.5*C,61.5*C,35.5*C,64.5*C,POOL_LEVEL);sheet(31.5*C,51.5*C,34.5*C,54.5*C);
 return {chunks,glows:new Float32Array(glows),sheer:sheer.done(),glass:glass.done(),waters:new Float32Array(water),signs,movers,people,map,lightDirection:GREEN_SUN};
}
const GREEN_SUN=(()=>{const v=[-1,.66,-.16],l=hypot(...v);return new Float32Array(v.map(k=>k/l));})();

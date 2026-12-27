// The ground of the island of the dawn flower (D031): sand, terraces, coral-stone walls with rounded corners, a hollow
// mountain, a sea floor, a crown of roots and an isle of cloud. Geometry only; dawn-map.js has the plan.
const {DAWN_CELL:C,HEAVEN,planAt,levelAt,standAt,bedAt,gridAt,dawnGround,dawnZone}=await import('./dawn-map.js'+new URL(import.meta.url).search);
const {hex,blend,tone,PAINT,GROUND,LEAF}=await import('./bay-mesh.js'+new URL(import.meta.url).search);
const {sin,cos,abs,min,max,hypot,round,floor,ceil,PI,sqrt}=Math,W=84,H=72,clamp=(v,a,b)=>max(a,min(b,v)),step=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};
export const STONE=1,TILE=6,ROCK=7,CLOTH=8,CLOUD=9;
const table=(()=>{const t=new Float32Array(65536);let s=1609;for(let k=0;k<65536;k++){s=Math.imul(s,1103515245)+12345>>>0;t[k]=(s>>>8&65535)/65535;}return t;})();
export const chance=(x,y,z=0)=>table[(x*157+y*8191+z*4099)&65535];
export function noise(x,y,z=0){const i=floor(x),j=floor(y),k=floor(z);let f=x-i,g=y-j,h=z-k;f=f*f*(3-2*f);g=g*g*(3-2*g);h=h*h*(3-2*h);const at=(a,b,c)=>chance(i+a,j+b,k+c),m=(a,b,t)=>a+(b-a)*t;return m(m(m(at(0,0,0),at(1,0,0),f),m(at(0,1,0),at(1,1,0),f),g),m(m(at(0,0,1),at(1,0,1),f),m(at(0,1,1),at(1,1,1),f),g),h);}
// ---- Which cells are solid masses, and how high they stand ----
const MASS={C:'C',x:'x',A:'A'};
export const massAt=(i,j)=>MASS[planAt(i,j)]||null;
const flat=(i,j)=>{const c=planAt(i,j);return c!==' '&&!MASS[c];};
const smoothField=(pick,rounds)=>{let g=new Float32Array(W*H),n=new Uint8Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const v=pick(i,j);if(v!==null){g[j*W+i]=v;n[j*W+i]=1;}}
 for(let q=0;q<rounds;q++){const o=new Float32Array(g),m=new Uint8Array(n);for(let j=0;j<H;j++)for(let i=0;i<W;i++){let s=0,w=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const x=i+a,y=j+b;if(x<0||y<0||x>=W||y>=H||!n[y*W+x])continue;const k=a||b?1:2;s+=g[y*W+x]*k;w+=k;}if(w){o[j*W+i]=s/w;m[j*W+i]=1;}}g=o;n=m;}
 return (x,z)=>{const u=clamp(x/C,0,W-1.001),v=clamp(z/C,0,H-1.001),i=floor(u),j=floor(v),f=u-i,h=v-j,k=j*W+i;return (g[k]*(1-f)+g[k+1]*f)*(1-h)+(g[k+W]*(1-f)+g[k+W+1]*f)*h;};};
const caveFloor=smoothField((i,j)=>'ol'.includes(planAt(i,j))&&planAt(i,j)!==' '?levelAt(i,j):null,5);
export const ceilingAt=(x,z)=>caveFloor(x,z)+5.7+1.5*noise(x*.11,z*.11,3)-1.1*noise(x*.4,z*.4,8);
export const hillAt=(x,z)=>{const d=1-hypot((x/C-46)/9.6,(z/C-14.5)/11.6);return max(ceilingAt(x,z)+2.4,7+17*step(0,.95,d)+4*noise(x*.05,z*.05,2)+2*noise(x*.17,z*.17,6));};
const wallTop=smoothField((i,j)=>{if(planAt(i,j)!=='C')return null;let t=-9;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if('c/HcO'.includes(planAt(i+a,j+b))&&planAt(i+a,j+b)!==' ')t=max(t,levelAt(i+a,j+b));return (t<0?levelAt(i,j):t)+3.1;},1);
const coralTop=(x,z)=>-8.6+5.4*noise(x*.055,z*.055,4)+2.2*noise(x*.19,z*.19,1);
export const massTop=(c,x,z)=>c==='C'?wallTop(x,z)+.5*step(.55,.9,noise(x*.06,z*.06,9)):c==='x'?hillAt(x,z):coralTop(x,z);

// ---- One picture of the plan for the shaders ----
// data: r shadow height of the western sun, g how open the sky is, b the eastern sun's, a lanes worn by feet.
// zones: r depth of the sea, g nearness of a shore, b wetness of the rain, a height of the ground.
export function bakeDawnMap(casts){
 const S=1.5,x0=-30,z0=-30,w=468,h=404,top=new Float32Array(w*h).fill(-20),solid=new Float32Array(w*h),data=new Uint8Array(w*h*4),zones=new Uint8Array(w*h*4),ground=new Float32Array(w*h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=x0+(i+.5)*S,z=z0+(j+.5)*S,ci=round(x/C),cj=round(z/C),m=massAt(ci,cj),k=j*w+i,c=planAt(ci,cj);ground[k]=c===' '?-7:c==='~'&&levelAt(ci,cj)<-1?dawnGround(x,z)-.4*noise(x*.05,z*.05):dawnGround(x,z);top[k]=m?massTop(m,x,z):ground[k]-.3;if(m)solid[k]=1;}
 // The lagoon ends in a ragged reef, never along the edge of the plan.
 {const open=(i,j)=>planAt(i,j)===' '&&j>54,out=new Map();for(let j=54;j<72;j++)for(let i=0;i<84;i++){if(planAt(i,j)!=='~')continue;const l=[];for(let b=-3;b<=3;b++)for(let a=-3;a<=3;a++)if(open(i+a,j+b))l.push([(i+a)*C,(j+b)*C]);if(l.length)out.set(i+','+j,l);}
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=x0+(i+.5)*S,z=z0+(j+.5)*S,l=out.get(round(x/C)+','+round(z/C));if(!l)continue;let d=99;for(const [a,b] of l)d=min(d,hypot(max(0,abs(x-a)-C/2),max(0,abs(z-b)-C/2)));const n=1+15*noise(x*.031,z*.031,5)**1.3+6*noise(x*.12,z*.12,2),t=clamp((d-n+4)/7,0,1),k=j*w+i;ground[k]=min(ground[k],-7+(ground[k]+7)*t*t*(3-2*t));}}
 for(const [x,z,rx,rz,height,soft] of casts){for(let j=max(0,floor((z-rz-z0)/S));j<=min(h-1,ceil((z+rz-z0)/S));j++)for(let i=max(0,floor((x-rx-x0)/S));i<=min(w-1,ceil((x+rx-x0)/S));i++){const u=(x0+(i+.5)*S-x)/rx,v=(z0+(j+.5)*S-z)/rz,d=soft?u*u+v*v:max(abs(u),abs(v));if(d>1)continue;const k=j*w+i;top[k]=max(top[k],height-(soft?d*soft:0));if(height-ground[k]>5)solid[k]=max(solid[k],soft?.55:1);}}
 const sweep=(dir,rise,drift)=>{const out=new Float32Array(w*h).fill(-20),drop=rise*S;for(let n=1;n<w;n++){const i=dir>0?n:w-1-n,p=i-dir;for(let j=0;j<h;j++){const q=clamp(j-drift,0,h-1),a=floor(q),f=q-a,b=min(h-1,a+1),read=r=>max(top[r*w+p],out[r*w+p]-drop);out[j*w+i]=read(a)*(1-f)+read(b)*f;}}return out;};
 // The two suns of dawn-look.js: their slopes, and how far a shadow drifts north or south with every step.
 const west=sweep(1,.70,-.18),east=sweep(-1,.646,-.104);
 const soften=(from,...rs)=>{let g=from;for(const r of rs)for(const [dx,dz] of [[1,0],[0,1]]){const o=new Float32Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){let s=0;for(let t=-r;t<=r;t++)s+=g[clamp(j+dz*t,0,h-1)*w+clamp(i+dx*t,0,w-1)];o[j*w+i]=s/(2*r+1);}g=o;}return g;};
 const blur=soften(solid,3,4),deep=soften(ground.map(v=>v<-2.4?1:v>-.3?0:.34*step(-.3,-1.6,v)),3,4),land=soften(ground.map((v,k)=>v>-.12||top[k]>.5&&solid[k]>.9?1:0),1,2),rain=soften(ground.map((_,k)=>dawnZone(round((x0+(k%w+.5)*S)/C),round((z0+(floor(k/w)+.5)*S)/C))==='mangrove'?1:0),6,7);
 const lane=(i,j)=>{const c=planAt(i,j);return '.yRjwBrY'.includes(c)&&c!==' '||c==='f'&&dawnZone(i,j)==='banyan';};
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const k=j*w+i,a=(x0+(i+.5)*S)/C,b=(z0+(j+.5)*S)/C,ci=round(a),cj=round(b);
  data[k*4]=clamp((west[k]+20)/70,0,1)*255;data[k*4+1]=clamp(1-blur[k]*1.15,0,1)*255;data[k*4+2]=clamp((east[k]+20)/70,0,1)*255;
  let q=lane(ci,cj)?1:0;if(q){const u=a-ci,v=b-cj;if(u>.30&&!lane(ci+1,cj)||u<-.30&&!lane(ci-1,cj)||v>.30&&!lane(ci,cj+1)||v<-.30&&!lane(ci,cj-1))q=.34;}data[k*4+3]=q*255;
  zones[k*4]=clamp(deep[k],0,1)*255;zones[k*4+1]=clamp(land[k]*1.6,0,1)*255;zones[k*4+2]=clamp(rain[k],0,1)*255;zones[k*4+3]=clamp((ground[k]+20)/60,0,1)*255;
 }
 return {data,zones,w,h,x:x0,z:z0,step:S};
}

// ---- Colours of the ground ----
const SOIL=Object.fromEntries(Object.entries({sand:'f4e7c6',village:'9fbf62',wood:'78a44e',mangrove:'8f8a62',basho:'a9b45a',banyan:'6f9a4a',castle:'cdbf9c',stars:'7fa06c',star:'fff4de',cave:'c2b49c',sea:'e9e2c4',cape:'a7c863',grove:'9cba6a',hill:'86a95a'}).map(([k,v])=>[k,hex(v)]));
// The lower ledges of the stair of light lie under the sea like everything around them.
const sunk=(i,j)=>planAt(i,j)==='i'&&standAt(i,j)<-1.5;
function soil(i,j){const c=planAt(i,j),z=dawnZone(i,j);if('sbdUJ~q'.includes(c)&&c!==' ')return SOIL.sand;if(c==='S')return SOIL.star;if(c==='m')return SOIL.mangrove;if('aAL'.includes(c)||sunk(i,j))return SOIL.sea;if('olx'.includes(c))return SOIL.cave;if('cHCOg'.includes(c)&&z==='castle')return SOIL.castle;return SOIL[z]||SOIL.wood;}
const FLOOR_OF={s:1,b:1,d:1,U:1,q:1,'~':1,j:1,S:9,J:9,m:4,w:4,B:4,c:3,'/':3,O:3,H:3,C:0,o:6,l:6,x:6,a:7,V:7,A:7,L:7,k:8,p:8,Y:8,f:5,u:5,K:5};
const floorOf=(i,j)=>{const c=planAt(i,j),z=dawnZone(i,j);if(FLOOR_OF[c]!==undefined)return FLOOR_OF[c];if(sunk(i,j))return 7;if(z==='village'||z==='grove')return 2;if(z==='basho')return 8;if(z==='banyan')return 5;if(z==='mangrove')return 4;return 0;};

export function buildDawnLand(kit){
 const {mesh,single,rnd,P}=kit;
 // ---- Floors ----
 // Under the stair of light the rock is cut away: it starts deeper than the ledges it climbs to.
 const stairBed=(i,j)=>{const land=gridAt(i,j);return gridAt(i,j,true).map((h,k)=>min(land[k],h-.6));};
 // A cell that is part of a wall still has ground where the wall's corner has been rounded away.
 const near=(i,j,a,b)=>{let s=0,n=0;for(const [x,y] of [[i,j],[i+a,j],[i,j+b],[i+a,j+b]])if(flat(x,y)){const g=planAt(x,y)==='i'?stairBed(x,y):gridAt(x,y),u=(a+1)/2-(x-i)+0,q=(b>0===(y===j))?2:0,r=(a>0===(x===i))?2:0;void u;s+=g[q*3+r];n++;}return n?s/n:null;};
 const cellGrid=(i,j)=>{if(flat(i,j))return gridAt(i,j);const c=[near(i,j,-1,-1),near(i,j,1,-1),near(i,j,-1,1),near(i,j,1,1)],have=c.filter(v=>v!==null);if(!have.length)return null;const m=have.reduce((s,v)=>s+v,0)/have.length,[a,b,d,e]=c.map(v=>v??m);return [a,(a+b)/2,b,(a+d)/2,m,(b+e)/2,d,(d+e)/2,e];};
 const slope=(x,z)=>{const e=1.6,h=dawnGround(x,z),d=(a,b)=>{const v=dawnGround(x+a,z+b)-h;return abs(v)>1.5?0:v;};return [-(d(e,0)-d(-e,0)),2*e,-(d(0,e)-d(0,-e))];};
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const c=planAt(i,j);if(c===' '||c==='A'&&!cellGrid(i,j))continue;const land=cellGrid(i,j);if(!land)continue;
  const g=c==='i'?stairBed(i,j):land;
  const x=i*C,z=j*C,m=mesh(x,z,levelAt(i,j)<-3?'deep':'ground').mat(GROUND,0,floorOf(i,j)),tint=.95+.09*sin(i*.9+sin(j*.7)*1.4)*sin(j*.8+i*.23),own=soil(i,j),sea=c==='~';
  const p=(a,b)=>{const X=x+(a-1)*C/2,Z=z+(b-1)*C/2;return [X,g[b*3+a]-(sea?.9*step(.35,.75,noise(X*.06,Z*.06,5)):0),Z];},shade=(a,b)=>{let q=[0,0,0],n=0;for(const [u,v] of [[0,0],[a-1,0],[0,b-1],[a-1,b-1]]){const s=planAt(i+u,j+v)===' '?own:soil(i+u,j+v);q=q.map((e,k)=>e+s[k]);n++;}return tone(q.map(e=>e/n),tint);};
  for(let b=0;b<2;b++)for(let a=0;a<2;a++){const q=[[a,b],[a,b+1],[a+1,b+1],[a+1,b]],t=(a+b)%2?[0,1,2,0,2,3]:[1,2,3,1,3,0];for(const k of t){const [u,v]=q[k],pt=p(u,v);m.put(pt,slope(pt[0]+(1-u)*.2,pt[2]+(1-v)*.2),1,shade(u,v));}}
  // Where a neighbour lies lower the edge is faced with stone, and at the reef's end it goes down into the blue.
  if(!flat(i,j))continue;
  for(const [a,b,e] of [[1,0,[[2,2],[2,1],[2,0]]],[-1,0,[[0,0],[0,1],[0,2]]],[0,1,[[0,2],[1,2],[2,2]]],[0,-1,[[2,0],[1,0],[0,0]]]]){
   const d=planAt(i+a,j+b);if(MASS[d])continue;const o=d===' '?null:d==='i'?stairBed(i+a,j+b):gridAt(i+a,j+b),at=([u,v])=>o?o[(b?2-v:v)*3+(a?2-u:u)]:-8;if(!e.some(q=>g[q[1]*3+q[0]]-at(q)>.03))continue;
   const terraces='kpY'.includes(c)||dawnZone(i,j)==='basho'&&c!=='~',cut=dawnZone(i,j)==='castle',f=mesh(x,z,'solid').mat(terraces||cut?STONE:ROCK,terraces?0:cut?1:0,terraces?120:60,i*7+j).col(terraces?hex('c9bd9e'):cut?hex('e2d6b8'):hex('d8cdb0'));
   for(let k=0;k<2;k++){const A=p(...e[k]),B=p(...e[k+1]),la=at(e[k]),lb=at(e[k+1]),rows=max(1,ceil(max(A[1]-la,B[1]-lb)/2.6)),pt=(Q,l,s)=>{const y=Q[1]+(l-Q[1])*s,out=(Q[1]-y)*(terraces?.05:cut?.08:.16)+(terraces||cut||s===0?0:(noise(Q[0]*.3,y*.4,Q[2]*.3)-.3)*1.0);return [Q[0]+a*out,y,Q[2]+b*out];};
    for(let r=0;r<rows;r++)f.quad(pt(A,la,(r+1)/rows),pt(B,lb,(r+1)/rows),pt(B,lb,r/rows),pt(A,la,r/rows),r===rows-1?[.78,.78,1,1]:1);
    if(terraces)f.box((A[0]+B[0])/2+a*.02,(A[1]+B[1])/2-.05,(A[2]+B[2])/2+b*.02,b?C/2:.5,.24,a?C/2:.5,1);}
  }
 }
 // ---- Masses with rounded corners ----
 // The outline of a set of cells, softened, on a grid of four to a cell.
 const N=4,w=W*N+1,h=H*N+1;
 const outline=(inside,r=2)=>{let f=new Float32Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){let s=0;for(const [a,b] of [[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]])s+=inside(round((i+a)/N-.5+1e-6),round((j+b)/N-.5+1e-6))?.25:0;f[j*w+i]=s;}
  for(const [dx,dz] of [[1,0],[0,1]]){const o=new Float32Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){let s=0;for(let t=-r;t<=r;t++)s+=f[clamp(j+dz*t,0,h-1)*w+clamp(i+dx*t,0,w-1)];o[j*w+i]=s/(2*r+1);}f=o;}return f;};
 const across=(f,each)=>{for(let j=0;j+1<h;j++)for(let i=0;i+1<w;i++){const k=j*w+i,q=[f[k],f[k+w],f[k+w+1],f[k+1]];if(q.every(v=>v<.5))continue;const at=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]].map(([a,b])=>[(a/N-.5)*C,(b/N-.5)*C]),poly=[],cuts=[];
  for(let t=0;t<4;t++){const u=(t+1)%4;if(q[t]>=.5)poly.push(at[t]);if(q[t]>=.5!==q[u]>=.5){const s=(q[t]-.5)/(q[t]-q[u]),e=[at[t][0]+(at[u][0]-at[t][0])*s,at[t][1]+(at[u][1]-at[t][1])*s];poly.push(e);cuts.push([e,q[t]>=.5]);}}each(poly,cuts);}};
 for(const id of ['C','x','A']){
  const f=outline((i,j)=>planAt(i,j)===id);
  // Outward at a point of the outline: neighbouring panels ask at the same corner, so they meet there.
  const field=(x,z)=>{const u=clamp((x/C+.5)*N,0,w-1.001),v=clamp((z/C+.5)*N,0,h-1.001),a=floor(u),b=floor(v),s=u-a,t=v-b,k=b*w+a;return (f[k]*(1-s)+f[k+1]*s)*(1-t)+(f[k+w]*(1-s)+f[k+w+1]*s)*t;};
  const outward=([x,z])=>{const e=1.9,gx=field(x-e,z)-field(x+e,z),gz=field(x,z-e)-field(x,z+e),l=hypot(gx,gz)||1;return [gx/l,gz/l];};
  const rough=id!=='C',lid=id==='C'?hex('d9cfae'):id==='x'?SOIL.hill:hex('d99a8c');
  across(f,(poly,cuts)=>{
   const [cx,cz]=poly[0],layer=id==='A'?'deep':'solid',y=(x,z)=>massTop(id,x,z),m=mesh(cx,cz,layer);
   m.mat(id==='C'?STONE:id==='A'?ROCK:GROUND,id==='C'?1:0,id==='C'?70:0,3).col(lid);if(id==='A')m.col(tone(blend(hex('e79c88'),hex('8fb7a6'),step(.35,.7,noise(cx*.05,cz*.05,7))),.9));
   for(let t=2;t<poly.length;t++){const q=[poly[0],poly[t],poly[t-1]].map(([x,z])=>[x,y(x,z),z]);for(const v of q){const e=1.2;m.put(v,[y(v[0]-e,v[2])-y(v[0]+e,v[2]),2*e,y(v[0],v[2]-e)-y(v[0],v[2]+e)]);}}
   for(let t=0;t+1<cuts.length;t+=2){
    let [a,b]=[cuts[t][0],cuts[t+1][0]];if(cuts[t][1])[a,b]=[b,a];const dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz);if(l<1e-4)continue;let nx=-dz/l,nz=dx/l;const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];
    // Outward is the side where the cell is not part of the mass.
    if(planAt(round((mid[0]+nx*1.9)/C),round((mid[1]+nz*1.9)/C))===id){nx=-nx;nz=-nz;}
    const na=outward(a),nb=outward(b),beside=(q,n)=>[round((q[0]+n[0]*2.4)/C),round((q[1]+n[1]*2.4)/C)],[oi,oj]=beside(mid,[nx,nz]),foot=(q,n)=>{const [i,j]=beside(q,n),o=planAt(i,j);return (o===' '?-8:MASS[o]?massTop(o,...q):o==='i'?min(...stairBed(i,j)):levelAt(i,j))-(rough?1.4:.9);},damp=(q,n)=>id==='x'&&'ol'.includes(planAt(...beside(q,n)))?1.7:2.4;
    const ya=y(...a),yb=y(...b),fa=min(foot(a,na),ya-.4),fb=min(foot(b,nb),yb-.4),inCave=id==='x'&&'ol'.includes(planAt(oi,oj)),rows=id==='x'?5:id==='C'?3:3;
    const s=mesh(cx,cz,layer).mat(id==='C'?STONE:ROCK,id==='C'?(planAt(oi,oj)==='T'||planAt(oi,oj)==='S'?2:1):inCave?210:0,id==='C'?70:0,round(mid[0]+mid[1]*3)).col(id==='C'?hex('e6dabd'):id==='A'?blend(hex('e8a594'),hex('b7c9b0'),noise(mid[0]*.08,mid[1]*.08,2)):inCave?hex('c9b79c'):hex('dbd0b6'));
    const pt=(q,n,top,low,r)=>{const yy=top+(low-top)*r,out=(rough?(noise(q[0]*.22,yy*.3,q[1]*.22)-.55)*damp(q,n)*(r===0?.2:1):(1-(1-r)**2)*(top-low)*.055+(r===0?.10:0));return [q[0]+n[0]*out,yy,q[1]+n[1]*out];};
    for(let r=0;r<rows;r++){const A=pt(a,na,ya,fa,(r+1)/rows),B=pt(b,nb,yb,fb,(r+1)/rows),D=pt(b,nb,yb,fb,r/rows),E=pt(a,na,ya,fa,r/rows),up=(dx*nz-dz*nx)<0;up?s.quad(A,B,D,E,r===rows-1?[.72,.72,1,1]:1):s.quad(B,A,E,D,r===rows-1?[.72,.72,1,1]:1);}
    if(id==='C'){const e=mesh(cx,cz,'detail').mat(STONE,1,50,5).col(hex('efe5ca')),I=.75,p=(q,top,o,d)=>{const n=q===a?na:nb;return [q[0]+n[0]*o,top+d,q[1]+n[1]*o];};e.quad(p(a,ya,.16,-.02),p(b,yb,.16,-.02),p(b,yb,.10,.5),p(a,ya,.10,.5));e.quad(p(a,ya,.10,.5),p(b,yb,.10,.5),p(b,yb,-I,.5),p(a,ya,-I,.5));e.quad(p(a,ya,-I,.5),p(b,yb,-I,.5),p(b,yb,-I,-.1),p(a,ya,-I,-.1));}
   }
  });
 }
 // ---- The roof of the cave, seen from below, with everything that has been dripping there since the beginning ----
 {
  const at=(a,b)=>{const x=(38.5+a/3)*C,z=(9.5+b/3)*C;return [x,ceilingAt(x,z),z];},c=hex('b9a78e');
  const covered=(x,z)=>{const i=round(x/C),j=round(z/C);return planAt(i,j)!==' '&&i>=39&&i<=54&&j>=10&&j<=24;};
  for(let b=0;b<45;b++)for(let a=0;a<48;a++){const q=[at(a,b),at(a+1,b),at(a+1,b+1),at(a,b+1)],mx=(q[0][0]+q[2][0])/2,mz=(q[0][2]+q[2][2])/2;let open=false;for(const [u,v] of [[0,0],[5,0],[-5,0],[0,5],[0,-5]])if('ol'.includes(planAt(round((mx+u)/C),round((mz+v)/C)))&&covered(mx,mz))open=true;if(!open)continue;mesh(mx,mz,'solid').mat(ROCK,230,0,3).col(tone(c,.9)).quad(q[0],q[1],q[2],q[3]);}
  // The hill's own lid over the hollow, and a stone brow over each mouth.
  const f=outline((i,j)=>'xol'.includes(planAt(i,j))&&planAt(i,j)!==' '||planAt(i,j)==='f'&&j>=22&&j<=24&&i===40);
  across(f,(poly,cuts)=>{const inner=poly.every(([x,z])=>planAt(round(x/C),round(z/C))==='x');const [cx,cz]=poly[0];if(!inner){const m=mesh(cx,cz,'solid').mat(GROUND,0,0,3).col(SOIL.hill);for(let t=2;t<poly.length;t++)for(const [x,z] of [poly[0],poly[t],poly[t-1]]){const e=1.2;m.put([x,hillAt(x,z)-.02,z],[hillAt(x-e,z)-hillAt(x+e,z),2*e,hillAt(x,z-e)-hillAt(x,z+e)]);}}
   for(let t=0;t+1<cuts.length;t+=2){const [a,b]=[cuts[t][0],cuts[t+1][0]],mi=round((a[0]+b[0])/2/C),mj=round((a[1]+b[1])/2/C);if(!'olf'.includes(planAt(mi,mj)))continue;const m=mesh(cx,cz,'solid').mat(ROCK,0,0,9).col(hex('d8cdb2')),y=q=>ceilingAt(...q)-.4;m.quad([a[0],y(a),a[1]],[b[0],y(b),b[1]],[b[0],hillAt(...b),b[1]],[a[0],hillAt(...a),a[1]],[.7,.7,1,1]);}});
  for(let j=10;j<=24;j++)for(let i=39;i<=54;i++){if(!'ol'.includes(planAt(i,j)))continue;for(let k=0;k<9;k++){const u=(rnd()-.5)*C*1.1,v=(rnd()-.5)*C*1.1,x=i*C+u,z=j*C+v,y=ceilingAt(x,z),edge=hypot(u,v)/C,l=(.5+2.4*rnd()**2)*(edge<.3?.6:1.1);mesh(x,z,'detail').mat(ROCK,235,0,k).col(tone(hex('d6c5a6'),.85+.3*rnd())).lathe(x,y+.3-l,z,[[0,0],[.04+.02*l,l*.35],[.09+.05*l,l*.75],[.22+.10*l,l]],6);
    if(edge>.44&&rnd()<.55&&planAt(i,j)==='o'){const g=levelAt(i,j),t=.4+1.2*rnd();mesh(x,z,'detail').mat(ROCK,235,0,k).col(hex('dccbae')).lathe(x,g-.1,z,[[.34+.1*t,0],[.2+.05*t,t*.4],[.07,t*.85],[0,t]],7);}}}
 }
 // ---- The isle of heaven ----
 {
  const f=outline((i,j)=>planAt(i,j)==='n',3),m0=[79.2*C,52.6*C];
  across(f,(poly,cuts)=>{const [cx,cz]=poly[0],m=mesh(cx,cz,'heaven').mat(CLOUD,0,0,1).col([1,1,1]);for(let t=2;t<poly.length;t++)for(const [x,z] of [poly[0],poly[t],poly[t-1]])m.put([x,HEAVEN+.04*sin(x*.9)*cos(z*.7),z],[.12*sin(x*.5),1,.12*cos(z*.6)]);void cuts;});
  const edge=[];across(f,(_,cuts)=>{for(let t=0;t+1<cuts.length;t+=2)edge.push([(cuts[t][0][0]+cuts[t+1][0][0])/2,(cuts[t][0][1]+cuts[t+1][0][1])/2]);});
  edge.forEach(([x,z],k)=>{const dx=x-m0[0],dz=z-m0[1],l=hypot(dx,dz)||1,r=2.3+2.0*chance(k,3),way=abs(z-48*C)<5&&x<78.6*C||abs(x-79*C)<6&&z>56*C;mesh(x,z,'heaven').mat(CLOUD,0,0,k).ball(x+dx/l*r*.3,HEAVEN-r*(way?1.02:.62),z+dz/l*r*.3,r*1.25,r,r*1.25,9,6);if(k%3===0)mesh(x,z,'heaven').ball(x-dx/l*3,HEAVEN-4.6-2*chance(k,7),z-dz/l*3,4.2,3.4,4.2,9,5);});
  for(let k=0;k<26;k++){const a=k*2.4,q=sqrt((k+.5)/26);mesh(m0[0],m0[1],'heaven').mat(CLOUD,0,0,k).ball(m0[0]+cos(a)*q*24,HEAVEN-10-8*(1-q)-2*rnd(),m0[1]+sin(a)*q*28,7+3*rnd(),5+2*rnd(),7+3*rnd(),10,6);}
 }
 // ---- Water ----
 const water=[],sheet=(x0,z0,x1,z1,y=0)=>water.push(x0,y,z0,x0,y,z1,x1,y,z1,x0,y,z0,x1,y,z1,x1,y,z0);
 const dry=(i,j)=>{const c=planAt(i,j);return 'xol'.includes(c)&&c!==' '||i>=39&&i<=52&&j>=8&&j<=24;};
 for(let j=0;j<H;j++){let from=null;for(let i=0;i<=W;i++){const wet=i<W&&!dry(i,j)&&(planAt(i,j)===' '||levelAt(i,j)<1||'aA'.includes(planAt(i,j)));if(wet&&from===null)from=i;if(!wet&&from!==null){for(let a=from;a<i;a+=8)sheet((a-.5)*C,(j-.5)*C,(min(i,a+8)-.5)*C,(j+.5)*C);from=null;}}}
 {const X0=-.5*C,X1=(W-.5)*C,Z0=-.5*C,Z1=(H-.5)*C,F=3400;sheet(X0-F,Z0-F,X1+F,Z0);sheet(X0-F,Z1,X1+F,Z1+F);sheet(X0-F,Z0,X0,Z1);sheet(X1,Z0,X1+F,Z1);}
 // Paddies hold the sky a hand below their edge, and the pools of the cave shine at the level of its floor.
 for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(planAt(i,j)==='p')sheet((i-.5)*C+.35,(j-.5)*C+.35,(i+.5)*C-.35,(j+.5)*C-.35,levelAt(i,j)+.10);
 return {water:new Float32Array(water),soil,SOIL};
}

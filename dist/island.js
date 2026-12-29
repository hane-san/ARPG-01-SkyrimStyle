const {FEEL,readFeel}=await import('./feel.js'+new URL(import.meta.url).search);
const {ISLANDS}=await import('./islands.js'+new URL(import.meta.url).search);
const {createSight}=await import('./sight.js'+new URL(import.meta.url).search);
const {createPace}=await import('./pace.js'+new URL(import.meta.url).search);
const {createVoices}=await import('./voices.js'+new URL(import.meta.url).search);
const {createAnswers}=await import('./answers.js'+new URL(import.meta.url).search);
const {pose}=await import('./spots.js'+new URL(import.meta.url).search);
const {useGridTerrain,START_LANDFORMS,terrainHeight,terrainStep,northGround,landBefore,onFloor,height,walkable,clamp,smooth,routes,landmarks,distanceToRoute,WORLD_BOUNDS,monuments,expeditionRoute,valleyRoute,easternRoute,saltRoute,MOON_DIRECTION}=await import('./terrain.js'+new URL(import.meta.url).search);
const {CRUISE_SPEED,footStride,nearPlaneMargin,CollisionWorld,circleCollider,boxCollider,GestureInput,createMotionState,resetMotion,stepMotion,readMovementInput}=await import('./movement.js'+new URL(import.meta.url).search);
const {journeyScenes,landscapeColor,readingSeconds,JourneyNotices}=await import('./journey.js'+new URL(import.meta.url).search);
const {REGIONS,HOME_REGIONS,FAR_REGIONS,FAR_ROAD,SHORE_REGION,RegionTracker,watariRegionAt}=await import('./regions.js'+new URL(import.meta.url).search);
const {WATARI_BRIDGE,WATARI_DECK_ROWS,watariRoutes,onWatariBridge,watariDeckHeight}=await import('./watari.js'+new URL(import.meta.url).search);
const {buildWatariScenery}=await import('./watari-scenery.js'+new URL(import.meta.url).search);
const {BYWAYS,WHEEL_RATE,buildByways,cloudShade,bowlShade}=await import('./byways.js'+new URL(import.meta.url).search);
const {NORTHLAND}=await import('./northland.js'+new URL(import.meta.url).search);
const {NORTHWAYS,POOL_POSTS,leafShade,stillWater,buildNorthways}=await import('./northways.js'+new URL(import.meta.url).search);
const {createTracks,buildHomeside}=await import('./homeside.js'+new URL(import.meta.url).search);
const {buildFarside}=await import('./farside.js'+new URL(import.meta.url).search);
const {CLIFF,lampsOf,eveningAt,cliffAt,skyOver,sunAt,sunLight,eveningWater,houseAt,houseShade,buildNorthlight}=await import('./northlight.js'+new URL(import.meta.url).search);
const {RegionMusic,TRACKS}=await import('./music.js'+new URL(import.meta.url).search);
const {createChart,cellRuns}=await import('./chart.js'+new URL(import.meta.url).search);
const {ONE_SHOT,TURN_COMMANDS,GRID_CLEARANCE,CELL,GRID_ORIGIN,HEADING_NAMES,HEADINGS,AREA_SIZE,areaOf,areaKey,areaStart,edgeKey,planGates,carveMaze,GridWalker,GridGesture,keyCommand,automapCells,gridRoute,gridCells,createLanes}=await import('./grid.js'+new URL(import.meta.url).search);
// Dungeon-crawler travel is the default (producer decision 2026-11-04): the same island, one grid cell at a time.
// ?grid=0 keeps the earlier free walking for comparison and its regression checks.
const GRID_MODE=new URLSearchParams(location.search).get('grid')!=='0';
// A link may carry its own numbers for the feel of the game (D032): ?tune=turn.quarter:0.8,look.fov:52
const TUNING=new URLSearchParams(location.search).get('tune');if(TUNING!==null)readFeel(TUNING);
// The first area's ground takes level steps that match the walk (D020), before anything reads a height.
if(GRID_MODE)useGridTerrain(GRID_ORIGIN,CELL);
const canvas=document.querySelector('#world'),gl=canvas.getContext('webgl',{antialias:true,alpha:false,powerPreference:'high-performance'});
if(!gl){document.querySelector('#error').hidden=false;document.querySelector('#begin').disabled=true;throw Error('WebGL unavailable');}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const ROOTS=NORTHWAYS.roots.map((n,k)=>GRID_ORIGIN[k]+n*CELL);
const vs=`attribute vec3 aP,aN,aC;uniform mat4 uVP;uniform mat3 uPose;uniform vec3 uOffset,uEye;uniform float uYaw,uRoll,uTime,uWater;varying vec3 vC,vN,vP;varying float vD;void main(){float c=cos(uYaw),s=sin(uYaw),cr=cos(uRoll),sr=sin(uRoll);mat3 r=mat3(c,0.,-s,0.,1.,0.,s,0.,c)*mat3(cr,sr,0.,-sr,cr,0.,0.,0.,1.)*uPose;vec3 p=r*aP+uOffset;if(uWater>.5)p.y+=.055*sin(p.x*.35+uTime*.45)+.04*cos(p.z*.46-uTime*.38);vP=p;vN=r*aN;vC=aC;vD=length(p-uEye);gl_Position=uVP*vec4(p,1.);}`;
const fs=`precision highp float;
varying vec3 vC,vN,vP;varying float vD;
uniform float uTime,uWater,uFogScale,uShade;uniform vec3 uFog,uEye,uMoon,uZenith;uniform vec4 uSnow;
${cloudShade}
${bowlShade(...BYWAYS.bowl.map((n,k)=>GRID_ORIGIN[k]+n*CELL))}
${leafShade(...ROOTS,terrainHeight(...ROOTS)+5.2)}
${houseShade(houseAt(GRID_ORIGIN,CELL,terrainHeight))}
${sunLight}
${stillWater(northGround())}
${eveningWater(GRID_ORIGIN)}
void main(){
 float facing=abs(dot(normalize(vN),normalize(vec3(-.4,.85,.3))));
 vec3 col=vC*(.71+.29*facing);
 if(uWater>.5){
  vec3 ray=normalize(vP-uEye);
  float wave=sin(vP.x*.64+vP.z*.75+uTime*.5)*sin(vP.z*.43-uTime*.36);
  float ripple=sin(vP.z*2.4+vP.x*.84+wave*2.+uTime*.29);
  float glancing=1.-smoothstep(.02,.45,abs(ray.y));
  vec3 reflection=mix(uFog,uZenith,smoothstep(.02,.5,abs(ray.y)));
  col=mix(col,reflection,.08+.31*glancing)+.012*wave;
  // Break the path across the swell, always in the moon's world azimuth.
  vec2 dir=ray.xz/max(.001,length(ray.xz));
  float parallel=dot(dir,normalize(uMoon.xz));
  float path=smoothstep(.991,1.,parallel+.0018*wave);
  float silver=path*(.035+.18*smoothstep(.36,.92,ripple+.42*wave));
  col+=vec3(1.,.98,.89)*silver*(1.-smoothstep(.28,.69,abs(ray.y)));
  col=stillWater(col,vP.xz,ray,uFog,uZenith,uTime);
  if(uDusk>0.)col=eveningWater(col,vP,ray,wave,ripple);
 }else if(vC.r>1.2){
  // Somebody's window (D040): glass by day, lamplight in the evening.
  col=mix(vec3(.62,.69,.70),vC-vec3(1.,0.,0.),uDusk);
 }else if(vC.g>1.2){
  // What answers somebody with light (D050) shines by itself, by day as well.
  col=vC-vec3(0.,1.,0.);
 }else{
  col+=mix((uZenith-vec3(.42,.42,.36))*.078,vec3(.016,.012,.005),facing);
  // The far snow in the light of the hour (D041): the slopes to the west take it, the others keep a blue shade.
  if(uSnow.a>0.){vec3 n=normalize(vN);if(n.z<0.)n=-n;float lit=smoothstep(-.12,.62,dot(n,normalize(vec3(uSun.x,.3,uSun.z))));col=mix(col,vC*mix(vec3(.60,.66,.84),uSnow.rgb,lit),uSnow.a);}
  // Towards the low sun things show their dark side; what it shines upon turns warm.
  if(uDusk>0.){float a=max(0.,dot(normalize(vP-uEye),uSun));a*=a*a;col*=mix(vec3(1.),mix(vec3(1.07,.95,.85),vec3(.55,.47,.51),a),uDusk);}
 }
 if(uShade>0.)col*=1.-uShade*max(max(cloudShade(vP.xz,uTime),1.3*houseShade(vP)),max(1.5*bowlShade(vP),2.1*leafShade(vP,uTime)));
 float d=vD*uFogScale;
 float fog=1.-exp(-d*.00135);
 fog+=.085*smoothstep(26.,205.,d)*(1.-fog);
 gl_FragColor=vec4(mix(col,uFog,min(fog,.97)),1.);
}`;
function shader(type,source){const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh;}
function program(v,f){const p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,v));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p;}
const prog=program(vs,fs),loc={};for(const n of ['uVP','uPose','uOffset','uEye','uYaw','uRoll','uTime','uWater','uFog','uFogScale','uShade','uMoon','uZenith','uDusk','uSun','uSnow'])loc[n]=gl.getUniformLocation(prog,n);
const attrs=['aP','aN','aC'].map(n=>gl.getAttribLocation(prog,n));
const skyProg=program(`attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,.9999,1.);}`,`precision highp float;varying vec2 v;uniform float yaw,aspect,tanHalfFov,skyStars,skyClouds,skyShift,skyZoom;uniform vec2 skyAnchor;uniform vec3 moonDirection,skyLow,skyHigh;
${sunLight}void main(){
 vec2 q=((v*2.-1.)-skyAnchor*(1.-skyZoom))/skyZoom;vec3 cameraRay=normalize(vec3(q.x*aspect*tanHalfFov,(q.y-skyShift)*tanHalfFov,-1.));
 float c=cos(yaw),s=sin(yaw);vec3 ray=normalize(vec3(c*cameraRay.x+s*cameraRay.z,cameraRay.y,-s*cameraRay.x+c*cameraRay.z));
 vec3 col=mix(skyLow,skyHigh,smoothstep(0.,.8,ray.y));
 // World-direction cells keep stars anchored while looking around; no textures or extra draw calls.
 vec3 cell=floor(ray*360.);float star=fract(sin(dot(cell,vec3(127.1,311.7,74.7)))*43758.5453);
 col+=vec3(.72,.80,1.)*step(.998,star)*smoothstep(.02,.22,ray.y)*skyStars;
 float wisps=sin(ray.x*19.+ray.z*11.)+sin(ray.z*31.-ray.x*8.)*.45;
 col=mix(col,vec3(.9,.92,.90),skyClouds*smoothstep(.88,1.4,wisps)*smoothstep(.07,.25,ray.y)*.25);
 // Two long veils, in world space. Keep the horizon continuous with the fog.
 if(ray.y>0.){
  float day=smoothstep(.26,.8,skyLow.g);
  float height=ray.y+.007*wisps;
  float edge=.137+.013*ray.z+.014*ray.x;
  float veil=smoothstep(edge-.01,edge,height)*(1.-smoothstep(edge,edge+.05,height));
  veil*=smoothstep(-.64,1.1,wisps);
  float high=ray.y-.012*wisps+.032*ray.x;
  veil+=.78*smoothstep(.31,.318,high)*(1.-smoothstep(.318,.35,high))*smoothstep(-.8,.65,-wisps);
  float pearl=smoothstep(.0,.054,ray.y)*(1.-smoothstep(.054,.19,ray.y));
  col+=day*(vec3(.057,.031,.017)*pearl+vec3(.077,.068,.066)*veil);
  col+=day*vec3(.014,-.008,.024)*smoothstep(.12,.39,ray.y);
 }
 float alignment=clamp(dot(ray,moonDirection),-1.,1.);
 float disc=smoothstep(.9999568,.9999639,alignment);
 float marks=.018*sin(dot(ray,vec3(160.,90.,40.)))*sin(dot(ray,vec3(30.,120.,170.)));
 col=mix(col,vec3(.93,.906,.815)-marks,disc);
 col+=vec3(.012,.01,.004)*exp(-max(0.,1.-alignment)*1800.)+vec3(.026,.022,.013)*exp(-max(0.,1.-alignment)*130.);
 if(uDusk>0.){col+=uDusk*sunGlow(ray);col=mix(col,vec3(1.,.985,.90),uDusk*smoothstep(.99965,.99977,dot(ray,uSun)));}
 gl_FragColor=vec4(col,1.);
}`);
const skyLoc=Object.fromEntries(['yaw','aspect','tanHalfFov','skyShift','skyZoom','skyAnchor','moonDirection','skyLow','skyHigh','skyStars','skyClouds','uDusk','uSun'].map(n=>[n,gl.getUniformLocation(skyProg,n)]));
const skyBuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,skyBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
let seed=12815;function random(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;}const rnd=(a,b)=>a+(b-a)*random();
const hex=s=>{const n=parseInt(s.replace('#',''),16);return[n>>16&255,n>>8&255,n&255].map(x=>x/255)};
const pal={sand:hex('ded0b8'),grass:hex('b0bea0'),stone:hex('a3ada5'),bark:hex('858d7c'),olive:hex('94a995'),purple:hex('b19bbf'),pink:hex('d2afb9'),cream:hex('e4dac1'),blue:hex('9fb7b6'),red:hex('bd8d82')};
let data=[];function tri(a,b,c,color){const u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]);let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const d=Math.hypot(...n)||1;n=n.map(x=>x/d);for(const p of [a,b,c])data.push(...p,...n,...color);}
function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col);}
function sphere(x,y,z,rx,ry,rz,col,seg=10,rings=6){for(let j=0;j<rings;j++)for(let i=0;i<seg;i++){function p(j,i){const a=j/rings*Math.PI,b=i/seg*2*Math.PI;return[x+Math.sin(a)*Math.cos(b)*rx,y+Math.cos(a)*ry,z+Math.sin(a)*Math.sin(b)*rz]}quad(p(j,i),p(j+1,i),p(j+1,i+1),p(j,i+1),col);}}
function cone(x,y,z,r1,r2,h,col,seg=9){for(let i=0;i<seg;i++){const a=i/seg*Math.PI*2,b=(i+1)/seg*Math.PI*2;quad([x+Math.cos(a)*r1,y,z+Math.sin(a)*r1],[x+Math.cos(b)*r1,y,z+Math.sin(b)*r1],[x+Math.cos(b)*r2,y+h,z+Math.sin(b)*r2],[x+Math.cos(a)*r2,y+h,z+Math.sin(a)*r2],col);tri([x,y+h,z],[x+Math.cos(a)*r2,y+h,z+Math.sin(a)*r2],[x+Math.cos(b)*r2,y+h,z+Math.sin(b)*r2],col);}}
function box(x,y,z,w,h,d,col){const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],c=[x+w/2,y,z+d/2],e=[x-w/2,y,z+d/2],f=a.map((v,i)=>i===1?v+h:v),g=b.map((v,i)=>i===1?v+h:v),k=c.map((v,i)=>i===1?v+h:v),l=e.map((v,i)=>i===1?v+h:v);quad(a,e,c,b,col);quad(f,g,k,l,col);quad(a,b,g,f,col);quad(b,c,k,g,col);quad(c,e,l,k,col);quad(e,a,f,l,col);}
function branch(a,b,r,col){let axis=b.map((v,i)=>v-a[i]);const len=Math.hypot(...axis);axis=axis.map(x=>x/len);let u=Math.abs(axis[1])<.9?[0,1,0]:[1,0,0];u=[axis[1]*u[2]-axis[2]*u[1],axis[2]*u[0]-axis[0]*u[2],axis[0]*u[1]-axis[1]*u[0]];const n=Math.hypot(...u);u=u.map(x=>x/n);const v=[axis[1]*u[2]-axis[2]*u[1],axis[2]*u[0]-axis[0]*u[2],axis[0]*u[1]-axis[1]*u[0]];for(let i=0;i<6;i++){const pt=(p,i,r)=>p.map((p,j)=>p+r*(u[j]*Math.cos(i*Math.PI/3)+v[j]*Math.sin(i*Math.PI/3)));quad(pt(a,i,r),pt(a,i+1,r),pt(b,i+1,r*.65),pt(b,i,r*.65),col);}}
function torus(x,y,z,r,t,col,vertical=false){for(let i=0;i<24;i++)for(let j=0;j<5;j++){function p(i,j){const a=i/24*Math.PI*2,b=j/5*Math.PI*2,rr=r+t*Math.cos(b);return vertical?[x+rr*Math.cos(a),y+rr*Math.sin(a),z+t*Math.sin(b)]:[x+rr*Math.cos(a),y+t*Math.sin(b),z+rr*Math.sin(a)]}quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),col);}}
// A part that will move on its own (D050): built in its place among the others, then taken out and kept round its own middle.
// Free walking keeps every one of them where it always stood.
function lifted(x,y,z,build){if(!GRID_MODE){build();return null;}const rest=data;data=[];build();for(let k=0;k<data.length;k+=9){data[k]-=x;data[k+1]-=y;data[k+2]-=z;}const mesh=batch();data=rest;return [mesh,x,y,z];}
const LIVE={poplars:[],chairs:[],figures:[],umbrellas:[],houses:[],lanterns:[]};
function batch(){const arr=new Float32Array(data);const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,arr,gl.STATIC_DRAW);const b={buffer,count:data.length/9};data=[];return b;}
// Grid mode lays the roads on the grid and puts every prop that blocks a step at a cell centre, so a cell is
// either open or taken: no half-blocked edges, no posts in the middle of a road. Free walking (?grid=0) keeps the
// original layout. Terrain heights never change; only drawn roads and prop positions follow the grid.
const travelRoutes=GRID_MODE?routes.map(points=>gridRoute(points,GRID_ORIGIN,CELL,walkable)):routes;
// Existing seeded scenery keeps its original admission rules; adding a road must not reshuffle distant props.
const legacyTravelRoutes=travelRoutes.slice(0,travelRoutes.length-watariRoutes.length);
const routeDistance=(x,z)=>distanceToRoute(x,z,legacyTravelRoutes);
const watariRouteDistance=(x,z)=>distanceToRoute(x,z,travelRoutes);
const roadCells=new Set(),claimedCells=new Set(),approachKept=new Set();
if(GRID_MODE)for(const points of routes)for(const [i,j] of gridCells(points,GRID_ORIGIN,CELL,walkable))roadCells.add(i+','+j);
const cellIndex=(x,z)=>[Math.round((x-GRID_ORIGIN[0])/CELL),Math.round((z-GRID_ORIGIN[1])/CELL)];
const cellCentre=(i,j)=>[GRID_ORIGIN[0]+i*CELL,GRID_ORIGIN[1]+j*CELL];
// Props never take a pinch cell: one whose open neighbours would lose their local connection (judged on the bare
// terrain within three cells, with already-taken cells counted as blocked). Sandbars and narrow shores stay passable.
const terrainSteps=GRID_MODE?new GridWalker(new CollisionWorld([],{height,walkable}),{origin:GRID_ORIGIN,cell:CELL}):null;
// Grid travel looks along the lines between cell centres. What is drawn there and is not solid passes through the eye, so
// small things that would stand on such a line are put down beside it (#18). Free walking keeps every spot as it was.
const besideLane=GRID_MODE?createLanes({origin:GRID_ORIGIN,open:(i,j)=>walkable(...cellCentre(i,j)),step:(i,j,a,b)=>terrainSteps.canStep(i,j,a,b)}).off:(x,z)=>[x,z];
const QUARTERS=[[0,-1],[1,0],[0,1],[-1,0]];
// A corridor or dead-end cell (two or fewer dry neighbours you can step to) is never taken either: a chain of such cells
// is how a sandbar or a narrow spit reaches somewhere, and filling it from one end would cut the far end off.
const corridorCell=(i,j)=>QUARTERS.filter(([di,dj])=>terrainSteps.canStep(i,j,i+di,j+dj)).length<=2;
function pinchCell(i,j){
 if(corridorCell(i,j))return true;
 const open=QUARTERS.map(([di,dj])=>[i+di,j+dj]).filter(([a,b])=>!claimedCells.has(a+','+b)&&terrainSteps.canStep(i,j,a,b));
 if(open.length<2)return false;
 const seen=new Set([open[0].join(',')]),queue=[open[0]];
 while(queue.length){
  const [a,b]=queue.pop();
  for(const [di,dj] of QUARTERS){
   const c=a+di,d=b+dj,key=c+','+d;
   if((c===i&&d===j)||Math.abs(c-i)>3||Math.abs(d-j)>3||seen.has(key)||claimedCells.has(key)||!terrainSteps.canStep(a,b,c,d))continue;
   seen.add(key);queue.push([c,d]);
  }
 }
 return open.some(c=>!seen.has(c.join(',')));
}
// The nearest free, dry cell (searching up to two rings when asked). Roads and taken cells are skipped.
function claimCell(x,z,search=false,accept=null){
 const [i0,j0]=cellIndex(x,z);let best=null;
 for(let ring=0;ring<=(search?3:0)&&!best;ring++)for(let dj=-ring;dj<=ring;dj++)for(let di=-ring;di<=ring;di++){
  if(Math.max(Math.abs(di),Math.abs(dj))!==ring)continue;
  const key=(i0+di)+','+(j0+dj),[cx,cz]=cellCentre(i0+di,j0+dj);
  if(roadCells.has(key)||claimedCells.has(key)||approachKept.has(key)||!walkable(cx,cz)||pinchCell(i0+di,j0+dj)||(accept&&!accept(i0+di,j0+dj)))continue;
  const d=Math.hypot(cx-x,cz-z);if(!best||d<best.d)best={key,cx,cz,d};
 }
 if(!best)return null;claimedCells.add(best.key);return [best.cx,best.cz];
}
// Someone to talk to needs a cell beside them to stand on: a road cell, or a free cell that is then kept free.
function approachCell(i,j){
 for(const [di,dj] of QUARTERS){const a=i+di,b=j+dj,key=a+','+b;if(!terrainSteps.canStep(a,b,i,j)&&!terrainSteps.canStep(i,j,a,b))continue;if(roadCells.has(key))return key;if(!claimedCells.has(key)&&walkable(...cellCentre(a,b)))return key;}
 return null;
}
// Gateways stay on their road cell: the path runs straight through between their posts.
function gatewayCell(x,z){if(!GRID_MODE)return [x,z];const [i,j]=cellIndex(x,z);claimedCells.add(i+','+j);return cellCentre(i,j);}
function gridProp(place,blocks=()=>true,search=false){
 if(!GRID_MODE)return place;
 return (x,z,...rest)=>{if(!blocks(...rest))return place(x,z,...rest);const c=claimCell(x,z,search);return c?place(c[0],c[1],...rest):undefined;};
}
const [tx,tz]=gatewayCell(23,8),[sx,sz]=gatewayCell(-4,-13);
// In grid mode the torii stands on the line between its road cell and the one before it (D020): you walk through the
// gate between two steps, and never stand inside it with a post filling the view to either side.
const toriiZ=(()=>{if(!GRID_MODE)return tz;const [i,j]=cellIndex(tx,tz);return roadCells.has(i+','+(j+1))?tz+CELL/2:roadCells.has(i+','+(j-1))?tz-CELL/2:tz;})();
// Issue #21 set pieces own these rectangles (x0,x1,z0,z1): no random tree or rock grows inside them in either mode.
// Set pieces sit on cell centres in both modes, so they fit the grid's cells exactly whatever the cell size.
const snapCentre=(x,z)=>cellCentre(...cellIndex(x,z)),cellRect=([x,z],i0,i1,j0,j1)=>[x+(i0-.5)*CELL,x+(i1+.5)*CELL,z+(j0-.5)*CELL,z+(j1+.5)*CELL];
const GLASSHOUSE=snapCentre(-19,5),HAMLET=snapCentre(17,-15),PINWHEELS=snapCentre(-21,-20),POND=snapCentre(-10,-73.5);
const RESERVED=[cellRect(GLASSHOUSE,-1,1,0,1),cellRect(HAMLET,-1,1,-1,1),cellRect(PINWHEELS,0,1,-1,1),cellRect(POND,0,0,0,0)];
const reserved=(x,z)=>RESERVED.some(([x0,x1,z0,z1])=>x>=x0&&x<=x1&&z>=z0&&z<=z1);
if(GRID_MODE)for(const [x0,x1,z0,z1] of RESERVED){const [i0,j0]=cellIndex(x0,z0),[i1,j1]=cellIndex(x1,z1);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const [x,z]=cellCentre(i,j);if(reserved(x,z))claimedCells.add(i+','+j);}}
// The avenue's poplars take the cells beside the landing road before anything else can.
const avenueSpots=[];
if(GRID_MODE){const cells=gridCells(routes[0],GRID_ORIGIN,CELL,walkable);for(let k=1;k<cells.length-1;k++){const [i,j]=cells[k],[pi,pj]=cells[k-1],z=cellCentre(i,j)[1];if(z>25||z<4||k%2)continue;const di=i-pi,dj=j-pj;for(const side of [-1,1]){const a=i-dj*side,b=j+di*side,key=a+','+b;const [x,zz]=cellCentre(a,b);if(!roadCells.has(key)&&!claimedCells.has(key)&&walkable(x,zz)){claimedCells.add(key);if(key!==BYWAYS.cloister.join(','))avenueSpots.push([x,zz]);}}}}
// Free walking (?grid=0) keeps the original open landing road: the avenue is a grid-mode piece only.
const path=travelRoutes[0];
const tintBlend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function terrainColor(x,z){
 const h=height(x,z);
 let col=pal.grass;
 col=tintBlend(col,hex('b7adbc'),(1-smooth(-18,-8,x))*(1-smooth(-42,-32,z))*smooth(-95,-80,z));
 if(z<-128){
  col=x<-150?tintBlend(pal.grass,hex('c2bea4'),.65):hex('abbba6');
  if(Math.abs(x-.15*(z+400))<55&&z<-280&&z>-580)col=hex('b9b3a6');
  if(x>240&&z<-450&&z>-610)col=hex('d0ccbc');
 }
 if(x>435){
  col=x<670?hex('d5d0ba'):x<820?hex('a4b7ad'):hex('bdc1aa');
  if(z<-745)col=hex('d5c9bb');
  if(x>1025&&z<-690)col=hex('c4c4b9');
 }
 if(h<1.8)col=pal.sand;

 if(h>=1.8)col=landscapeColor(x,z,col);
 const wr=watariRegionAt(x,z);if(x>96&&wr){const colors={watariCoast:'ddd7be',watariForest:'688c6f',watariRed:'b77961',watariFlowers:'a6b780',watariCanal:'99aaa7',watariLibrary:'a9a0b3',watariTemple:'c5b498',watariStars:'7c8b9a',watariCliff:'9caeac'};col=hex(h<1.5?'d2c8b0':colors[wr.id]);}
 // The hollow in the north (D039): the turf turns pale where the flowers stand close, so its rim is a white line from afar.
 const north=northGround();if(north&&terrainStep(x,z)===2&&z<-128){const d=north.ring(x,z);col=tintBlend(col,hex('f3f0e6'),.92*smooth(9.5,11.8,d)*(1-smooth(15.5,19.5,d)));col=tintBlend(col,hex('b9b39d'),(1-smooth(.1,.42,h))*(1-smooth(3,6,north.beyondPool(x,z))));}
 const v=x>64&&(z>=-128||terrainStep(x,z)===2)?(Math.sin(x*13.17+z*47.31)*43758.5453%1)*.012:rnd(-.012,.012);return col.map(c=>clamp(c+v,0,1));
}
// Clip path ribbons to the exact ground triangles: continuous paths without hovering over hills.
const roadSegments=[];
for(const points of travelRoutes)for(let i=1;i<points.length;i++){
 const [ax,az]=points[i-1],[bx,bz]=points[i],len=Math.hypot(bx-ax,bz-az),w=GRID_MODE?(Math.min(az,bz)<-128?3:2.5):Math.min(az,bz)<-128?4.2:1.45,nx=-(bz-az)/len*w,nz=(bx-ax)/len*w;
 // Grid roads turn square corners: each straight run reaches half a road width past its end.
 const ex=GRID_MODE?(bx-ax)/len*w:0,ez=GRID_MODE?(bz-az)/len*w:0;
 roadSegments.push({polygon:[[ax-ex+nx,az-ez+nz],[bx+ex+nx,bz+ez+nz],[bx+ex-nx,bz+ez-nz],[ax-ex-nx,az-ez-nz]],minX:Math.min(ax,bx)-w,maxX:Math.max(ax,bx)+w,minZ:Math.min(az,bz)-w,maxZ:Math.max(az,bz)+w,ends:[[ax,az],[bx,bz]],w});
}
function clipRoad(polygon,triangle){
 let out=polygon;
 const cross=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
 for(let i=0;i<3&&out.length;i++){
  const a=triangle[i],b=triangle[(i+1)%3],input=out;out=[];
  for(let j=0;j<input.length;j++){
   const p=input[j],q=input[(j+1)%input.length],dp=cross(a,b,p),dq=cross(a,b,q);
   if(dp>=-.00001)out.push(p);
   if((dp>=0)!==(dq>=0)){const t=dp/(dp-dq);out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);}
  }
 }
 return out;
}
const roadChunks=[];
// Grid roads are a deeper, trodden earth, so the way stays readable across pale sand and meadow.
const ROAD_COLOUR=hex(GRID_MODE?'c4b391':'d5cbb1');

const terrainChunks=[];
for(let tz=WORLD_BOUNDS.minZ;tz<WORLD_BOUNDS.maxZ;tz+=64)for(let tx=WORLD_BOUNDS.minX;tx<WORLD_BOUNDS.maxX;tx+=64){
 // Preserve two-metre detail in the original island, with a light eight-metre distant mesh.
 const step=tx>=-64&&tx<320&&tz>=-128?2:8;
 const tileRoads=roadSegments.filter(r=>r.maxX>=tx&&r.minX<=tx+64&&r.maxZ>=tz&&r.minZ<=tz+64);
 const patch=(x,z,step)=>{
  const a=[x,terrainHeight(x,z),z],b=[x+step,terrainHeight(x+step,z),z],c=[x+step,terrainHeight(x+step,z+step),z+step],d=[x,terrainHeight(x,z+step),z+step];
  // The bridge is an elevated structural floor above water, never a terrain embankment.
  if(Math.max(a[1],b[1],c[1],d[1])<-.2)return;
  tri(a,d,b,terrainColor(x+step/3,z+step/3));tri(b,d,c,terrainColor(x+step*.66,z+step*.66));
 };
 for(let z=tz;z<tz+64;z+=step)for(let x=tx;x<tx+64;x+=step){
  if(terrainStep(x+step/2,z+step/2)===step){patch(x,z,step);continue;}
  // Finer ground in the north (D039). The two random numbers the old, coarse square took are still taken, so that everything
  // that is scattered after it stays where it has always been.
  if(Math.max(landBefore(x,z),landBefore(x+step,z),landBefore(x+step,z+step),landBefore(x,z+step))>=-.2){rnd();rnd();}
  for(let b=0;b<step;b+=2)for(let a=0;a<step;a+=2)patch(x+a,z+b,2);
 }
 if(data.length)terrainChunks.push({...batch(),x:tx+32,z:tz+32,r:46});
 for(let z=tz;z<tz+64;z+=step)for(let x=tx;x<tx+64;x+=step)for(const road of tileRoads){
  if(road.maxX<x||road.minX>x+step||road.maxZ<z||road.minZ>z+step)continue;
  for(const triangle of [[[x,z],[x+step,z],[x,z+step]],[[x+step,z],[x+step,z+step],[x,z+step]]]){
   if(onWatariBridge(x+step/2,z+step/2)&&x>=32&&x<104)continue;
   const p=clipRoad(road.polygon,triangle),point=a=>[a[0],height(a[0],a[1])+.015,a[1]];
   for(let i=1;i<p.length-1;i++)tri(point(p[0]),point(p[i]),point(p[i+1]),ROAD_COLOUR);
  }
 }
 if(data.length)roadChunks.push({...batch(),x:tx+32,z:tz+32,r:46});
}
const terrain={count:terrainChunks.reduce((n,b)=>n+b.count,0)};
// Low islands soften the horizon around the miniature inland sea.
for(let i=0;i<19;i++){const a=i/19*Math.PI*2,r=rnd(1650,2300);sphere(Math.cos(a)*r,-8,Math.sin(a)*r,rnd(90,240),rnd(25,80),rnd(70,180),hex(i%2?'aebfba':'b5c4be'),12,5);}
const distant=batch();
// Issue #21: a snow ridge far beyond the northern sea, with a nearer blue range. Real world-space geometry:
// it turns out of view and returns to the same place, and the islands in front of it pass across it.
for(const [x,z,h,r] of [[-1100,-2150,300,330],[-820,-2280,420,380],[-560,-2200,360,300],[-300,-2320,470,360],[-40,-2240,400,320],[220,-2300,450,350],[480,-2190,330,280],[760,-2280,410,360],[1020,-2200,300,300]]){
 cone(x,-6,z,r,0,h,hex('a9b6c3'),10);cone(x,h*.6-6,z,r*.41,0,h*.4+.6,hex('eef1f1'),10);
}
for(const [x,z,h,r] of [[-700,-1750,150,260],[-380,-1820,190,280],[-60,-1760,160,240],[260,-1800,200,300],[600,-1740,140,250]])cone(x,-6,z,r,0,h,hex('9db0bd'),9);
const mountains=batch();
const obstacles=[],steppingStones=[];
// Walls large enough to press a face against use their drawn eye-level footprint plus this margin, so the 0.18 m
// near plane never enters the model, even looking along a wall in landscape (aspect up to 2.4). About 0.11 m.
const CAMERA_FOV=68,CAMERA_NEAR=.18,WALL_MARGIN=nearPlaneMargin(CAMERA_NEAR,CAMERA_FOV,2.4);
// Looking around after a press-in narrows the view a little toward the distance (D020); free walking keeps 68 always.
let viewFov=CAMERA_FOV;
// The zoom magnifies around the pressed spot itself (D024), like a pinch: that spot stays under the finger while the
// scene grows around it. zoomAnchor is the spot in normalised device coordinates (x right, y up).
const zoomAnchor=[0,0];const zoomScale=()=>Math.tan(CAMERA_FOV*Math.PI/360)/Math.tan(viewFov*Math.PI/360);
// D027: the zoom moves like a slow lens rather than a snap. Its amount is a critically damped spring on the logarithm of
// the magnification, so it starts from rest, gathers gently and settles without overshoot, and a release mid-way turns
// back smoothly. The view's own anchor follows the pressed spot; it only glides when a new press lands mid-zoom.
let zoomLevel=0,zoomSpeed=0;const viewAnchor=[0,0];
function updateZoom(dt,looking){
 const target=looking?1:0,w=looking?FEEL.look.zoomIn:FEEL.look.zoomOut,e=zoomLevel-target,decay=Math.exp(-w*dt),carry=zoomSpeed+w*e;
 zoomLevel=target+(e+carry*dt)*decay;zoomSpeed=(zoomSpeed-carry*w*dt)*decay;
 if(zoomLevel<0){zoomLevel=0;zoomSpeed=Math.max(0,zoomSpeed);}if(zoomLevel>1){zoomLevel=1;zoomSpeed=Math.min(0,zoomSpeed);}
 if(!looking&&zoomLevel<1e-3&&Math.abs(zoomSpeed)<.02){zoomLevel=0;zoomSpeed=0;}
 if(zoomLevel<.02){viewAnchor[0]=zoomAnchor[0];viewAnchor[1]=zoomAnchor[1];}
 else{const a=1-Math.exp(-dt*5);viewAnchor[0]+=(zoomAnchor[0]-viewAnchor[0])*a;viewAnchor[1]+=(zoomAnchor[1]-viewAnchor[1])*a;}
 viewFov=zoomLevel===0?CAMERA_FOV:Math.atan(Math.tan(CAMERA_FOV*Math.PI/360)*(Math.tan(FEEL.look.fov*Math.PI/360)/Math.tan(CAMERA_FOV*Math.PI/360))**zoomLevel)*360/Math.PI;
}
// Portrait grid travel lifts the horizon a little (a lens shift, D023): the view keeps its 68 degrees but shows more of
// the land ahead and less empty sky, above the bottom bar. Free walking and landscape screens keep a centred horizon.
const portraitShift=()=>GRID_MODE?clamp((1/pictureShape-1)*.875,0,1)*FEEL.eye.lift:0;
const addCircle=(x,z,r,kind='solid')=>obstacles.push(circleCollider(x,z,r,kind));
const addBox=(x,z,hx,hz,kind='solid')=>obstacles.push(boxCollider(x,z,hx,hz,kind));
function rock(x,z,s){let y=terrainHeight(x,z);sphere(x,y+s*.23,z,s,s*.55,s*.72,pal.stone,7,4);if(s>.7&&y>.3)addCircle(x,z,s*.6);}
rock=gridProp(rock,s=>s>.7);
for(let i=0;i<85;i++){let a=rnd(0,Math.PI*2),r=rnd(.82,1.07),x=Math.cos(a)*35*r,z=Math.sin(a)*39*r;if(terrainHeight(x,z)>-.4&&routeDistance(x,z)>2.8&&!reserved(x,z))rock(x,z,rnd(.3,1.2));}
// A few worn stepping stones lead inland.
for(let i=0;i<22;i++){const t=i/21,j=Math.floor(t*(path.length-1)),u=t*(path.length-1)-j;const a=path[Math.min(j,path.length-2)],b=path[Math.min(j+1,path.length-1)],x=a[0]*(1-u)+b[0]*u+rnd(-.5,.5),z=a[1]*(1-u)+b[1]*u; sphere(x,terrainHeight(x,z)+.025,z,.36,.065,.25,hex('bdbfb0'),7,3);steppingStones.push([x,z]);}
function olive(x,z,s=1){const y=terrainHeight(x,z);branch([x,y,z],[x+.12*s,y+2.15*s,z],.12*s,pal.bark);for(let i=0;i<4;i++){const a=i*2.4,dx=Math.cos(a)*.7*s,dz=Math.sin(a)*.65*s;branch([x,y+1.1*s,z],[x+dx,y+2.5*s,z+dz],.06*s,pal.bark);sphere(x+dx,y+2.6*s,z+dz,.85*s,.5*s,.72*s,i%2?pal.olive:hex('a8b7a1'),9,5);}addCircle(x,z,.1*s,'tree');}
olive=gridProp(olive);
for(let i=0;i<64;i++){const x=rnd(-29,29),z=rnd(-30,27);if(terrainHeight(x,z)<1.2||routeDistance(x,z)<3||reserved(x,z)||Math.hypot(x+4,z+12)<6||Math.hypot(x-23,z-8)<4)continue;olive(x,z,rnd(.8,1.25));}
// Surreal plants: striped umbrella fungi and curled sea ferns.
function mushroom(x,z,s,hue=0){const y=terrainHeight(x,z),c=[pal.purple,pal.pink,pal.blue][hue];cone(x,y,z,.1*s,.15*s,1.65*s,pal.cream,8);sphere(x,y+1.65*s,z,.9*s,.37*s,.9*s,c,18,6);for(let j=0;j<3;j++)torus(x,y+(1.68+j*.09)*s,z,(.78-j*.19)*s,.025*s,j%2?pal.cream:pal.pink);for(let i=0;i<5;i++){const a=i*1.26;sphere(x+Math.cos(a)*.44*s,y+1.94*s,z+Math.sin(a)*.44*s,.07*s,.025*s,.07*s,pal.cream,5,3);}addCircle(x,z,.12*s,'plant');}
mushroom=gridProp(mushroom);
const PASSAGE=cellCentre(...BYWAYS.cloister);
function fern(x,z,s){const y=terrainHeight(x,z);for(let i=0;i<4;i++){const a=i*1.5,dx=Math.cos(a),dz=Math.sin(a);let p=[x,y,z];for(let j=1;j<=8;j++){const t=j/8,b=[x+dx*Math.sin(t*2.6)*.8*s,y+t*2.1*s,z+dz*Math.sin(t*2.6)*.8*s];branch(p,b,.035*s,j%2?pal.purple:pal.pink);if(j>2&&j<7)sphere(b[0]+dz*.18*s,b[1],b[2]-dx*.18*s,.21*s,.07*s,.11*s,j%2?pal.blue:pal.pink,6,3);p=b;}sphere(p[0],p[1],p[2],.13*s,.14*s,.13*s,pal.cream,7,4);}}
for(const [x,z,s,c] of [[-4,24,1.25,0],[-6,23,.65,1],[-3,22,.7,2],[15,21,1.45,1],[17,19,.75,0],[19,22,.5,2],[-14,6,1.6,0],[-16,7,.9,2],[-13,8,.6,1],[9,-4,1.1,0],[10,-7,.65,1],[-24,-10,1.4,2],[-46,22,1.2,1]])if(!reserved(x,z))mushroom(x,z,s,c);
for(let i=0;i<34;i++){const x=rnd(-28,28),z=rnd(-29,30);if(terrainHeight(x,z)>1&&routeDistance(x,z)>2.4&&!reserved(x,z)){const at=besideLane(x,z,1.2),s=rnd(.45,.9);if(!GRID_MODE||Math.hypot(at[0]-PASSAGE[0],at[1]-PASSAGE[1])>6.4)fern(...at,s);}}
// Tiny pastel grass, flowers, and salt-worn pebbles.
for(let i=0;i<600;i++){const x=rnd(-34,34),z=rnd(-38,38),y=terrainHeight(x,z);if(y<1||routeDistance(x,z)<2)continue;const s=rnd(.12,.35),c=i%5===0?pal.pink:hex('a0b393');tri([x-.09,y,z],[x,y+s,z],[x+.09,y,z],c);tri([x,y,z-.09],[x,y+s,z],[x,y,z+.09],c);if(i%11===0)sphere(x,y+s,z,.07,.06,.07,pal.cream,5,3);}
// Torii, with a subdued vermilion pigment washed by sea air.
const ty=terrainHeight(tx,toriiZ);for(const x of [tx-1.55,tx+1.55]){cone(x,ty,toriiZ,.17,.14,3.8,pal.red,9);box(x,ty-.02,toriiZ,.6,.18,.6,pal.stone);}box(tx,ty+2.9,toriiZ,3.8,.2,.22,pal.red);box(tx,ty+3.65,toriiZ,4.6,.25,.43,pal.red);box(tx,ty+3.91,toriiZ,4.9,.1,.54,hex('76877e'));box(tx,ty+3.1,toriiZ,.3,.5,.14,pal.cream);addCircle(tx-1.55,toriiZ,.14,'gate');addCircle(tx+1.55,toriiZ,.14,'gate');
// An empty, open-sided hill shrine. The floor remains walkable.
const sy=terrainHeight(sx,sz);box(sx,sy-.2,sz,5.5,.25,4.5,pal.stone);box(sx,sy+.05,sz,4.6,.18,3.7,hex('b5aa94'));for(const x of [sx-2,sx+2])for(const z of [sz-1.5,sz+1.5]){box(x,sy+.2,z,.16,2.7,.16,pal.bark);addCircle(x,z,.06,'pillar');}box(sx,sy+2.8,sz,4.5,.18,3.8,pal.bark);
for(const sign of [-1,1]){const a=[sx-2.9,sy+2.9,sz+sign*2.3],b=[sx+2.9,sy+2.9,sz+sign*2.3],c=[sx+2.9,sy+4,sz],d=[sx-2.9,sy+4,sz];quad(a,b,c,d,hex('889c98'));}box(sx,sy+4,sz,6,.13,.18,hex('7c8f8a'));cone(sx,sy+.2,sz,.48,.4,.6,pal.stone,8);
// Shore lanterns and a weathered landing jetty.
function lantern(x,z){const y=terrainHeight(x,z);cone(x,y,z,.3,.18,.2,pal.stone);box(x,y+.2,z,.19,.7,.19,pal.stone);box(x,y+.9,z,.48,.45,.48,pal.cream);cone(x,y+1.35,z,.45,0,.3,pal.stone,4);addCircle(x,z,.14,'lantern');LIVE.lanterns.push([x,y,z]);}
lantern=gridProp(lantern,undefined,true);
for(const p of [[-6,-8],[-1,-8],[19,12],[26,12],[-29,22]])lantern(...p);
for(let i=0;i<18;i++)box(7.5,.35,33+i*.5,2.1,.12,.43,hex(i%2?'a6a895':'b1b09c'));for(const z of [34,37,40])for(const x of [6.4,8.6]){cone(x,-1,z,.1,.08,2,pal.bark);}
// An old mooring ring and a few ribbons at the far end of the sandbar.
// On the grid it stands beside the window that frames the sea there (D036).
{const [mx,mz]=GRID_MODE?[-46.9,26.1]:[-48,22],my=GRID_MODE?Math.max(-.6,terrainHeight(mx,mz)):terrainHeight(mx,mz);cone(mx,my,mz,.1,.08,2.8,pal.bark);for(let i=0;i<3;i++){const x=mx+i*.24,y=my+2.65;quad([x,y,mz],[x+.15,y,mz],[x+.22,y-.8,mz+.1],[x+.06,y-.92,mz+.1],[pal.pink,pal.purple,pal.cream][i]);}}
const world=batch();
// Northern scenery is split into small batches, so a phone need not draw plants behind it.
const scenery=[];
// decal: flat paint lying on the ground (gravel, dots, water) is drawn with a depth offset, like the roads, so it never flickers.
function sceneryBatch(x,z,r,decal=false){scenery.push({...batch(),x,z,r:r+(GRID_MODE?CELL:0),decal});}
function umbrella(x,z,s,tint){const y=terrainHeight(x,z);branch([x,y,z],[x+.2*s,y+3.2*s,z],.14*s,pal.bark);cone(x+.2*s,y+3.05*s,z,1.55*s,.15*s,.65*s,tint,12);sphere(x+.2*s,y+3.7*s,z,.4*s,.16*s,.4*s,pal.cream,8,3);for(let i=0;i<3;i++){const a=i*2.094;branch([x,y+1.8*s,z],[x+Math.cos(a)*1.15*s,y+3.1*s,z+Math.sin(a)*1.15*s],.055*s,pal.pink);}addCircle(x,z,.12*s,'tree');LIVE.umbrellas.push([x,z,s]);}
umbrella=gridProp(umbrella);
function signpost(x,z){const y=terrainHeight(x,z);box(x,y,z,.12,1.25,.12,pal.bark);box(x+.28,y+1,z,.85,.2,.1,pal.cream);addCircle(x,z,.045,'signpost');}
signpost=gridProp(signpost,undefined,true);
// Tall lavender umbrellas enclose the west path; the path itself stays generous and clear.
for(let i=0;i<42;i++){const x=rnd(-51,-16),z=rnd(-79,-37);if(terrainHeight(x,z)>1.3&&routeDistance(x,z)>3.3)umbrella(x,z,rnd(.85,1.6),i%3?pal.purple:pal.pink);}
for(const [x,z] of [[-32,-52],[-41,-61],[-28,-67],[-18,-47]])if(routeDistance(x,z)>2.5)mushroom(x,z,.9,2);
for(const p of [[-13,-31],[-24,-48],[-38,-65]])lantern(...p);
signpost(-12.6,-34);sceneryBatch(-31,-56,32);
// Olive rows with low, broken retaining walls follow the hillside rather than blocking the route.
for(const z of [-61,-68,-75])for(let x=20;x<=48;x+=6){if(terrainHeight(x,z)>1&&routeDistance(x,z)>3.2)olive(x,z,.95);}
for(const z of [-62.8,-69.8,-76.8])for(let x=17;x<49;x+=1.2){if(terrainHeight(x,z)>.9&&routeDistance(x,z)>2.7)box(x,terrainHeight(x,z)-.12,z,1.1,.38,.48,hex('b1b8a6'));}
// A small field shelter and empty bench look across the eastern sea.
const hx=44,hz=-72,hy=terrainHeight(hx,hz);for(const x of [hx-1.5,hx+1.5])box(x,hy,hz,.13,2,.13,pal.bark);box(hx,hy+2,hz,3.8,.14,2.5,hex('adb5a0'));box(hx,hy+.45,hz,2.6,.14,.6,pal.bark);addBox(hx,hz,1.15,.23,'bench');for(const x of [hx-1.5,hx+1.5])addCircle(x,hz,.05,'pillar');
lantern(32,-62);signpost(17,-58);sceneryBatch(33,-69,29);
// Glass cove: a curved sand beach, shell spirals, reeds and pale shoreline stones.
for(let i=0;i<18;i++){const a=2.1+i/17*1.7,x=47+Math.cos(a)*25.8,z=-44+Math.sin(a)*14.8;if(terrainHeight(x,z)>0&&routeDistance(x,z)>2.6)rock(x,z,rnd(.35,.75));}
for(let i=0;i<24;i++){const x=rnd(24,42),z=rnd(-60,-53),y=terrainHeight(x,z);if(y<.25||y>1.6||routeDistance(x,z)<2)continue;for(let j=0;j<3;j++)branch([x+j*.13,y,z],[x+j*.13+.13,y+rnd(.7,1.4),z],.025,j%2?pal.blue:pal.cream);}
const cx=33,cz=-55,cy=terrainHeight(cx,cz);for(let i=0;i<26;i++){const a=i*.49,r=.08+i*.035;sphere(cx+Math.cos(a)*r,cy+.035,cz+Math.sin(a)*r,.09,.045,.07,pal.cream,5,3);}
sceneryBatch(34,-52,22);
// An open flower ridge leads to a high, quiet headland. No foliage obscures the sea here.
for(let i=0;i<1000;i++){const x=rnd(-53,53),z=rnd(-112,-31),y=terrainHeight(x,z);if(y<1||routeDistance(x,z)<2||z<-96)continue;const s=rnd(.18,.45),c=x<-15?pal.pink:pal.cream;tri([x-.11,y,z],[x,y+s,z],[x+.11,y,z],c);tri([x,y,z-.11],[x,y+s,z],[x,y,z+.11],c);if(i%7===0)sphere(x,y+s,z,.1,.07,.1,pal.purple,5,3);}
for(const [x,z] of [[-18,-77],[-11,-84],[9,-90]])umbrella(x,z,.8,pal.blue);
for(let i=0;i<12;i++){const a=i/12*Math.PI*2,x=6+Math.cos(a)*7,z=-104+Math.sin(a)*5;if(routeDistance(x,z)>3)rock(x,z,rnd(.5,1.1));}
// Three cloth streamers, a low bench, and a sea-facing stone circle make the cape legible from afar.
// Grid mode gives the streamers and the bench their own cells beside the cape road.
{const [fx,fz]=GRID_MODE?claimCell(4.6,-105,true):[4.6,-105],[bx,bz]=GRID_MODE?claimCell(9,-103,true):[9,-103];
for(const x of [fx-1.4,fx,fx+1.4]){const y=terrainHeight(x,fz);branch([x,y,fz],[x,y+4,fz],.065,pal.bark);quad([x,y+3.9,fz],[x+.85,y+3.72,fz],[x+.82,y+2.4,fz],[x+.12,y+2.55,fz],x<fx+.5?pal.pink:pal.cream);addCircle(x,fz,.05,'flagpole');}
box(bx,terrainHeight(bx,bz)+.4,bz,2.5,.15,.65,pal.bark);for(const x of [bx-.9,bx+.9])box(x,terrainHeight(x,bz),bz,.15,.45,.5,pal.stone);
addBox(bx,bz,1.1,.24,'bench');}
lantern(3,-96);signpost(-2,-86);sceneryBatch(0,-88,78);
// Broad landscapes beyond the first cape. Each district has its own culled buffer.
function quietTree(x,z,s=1,tint=pal.olive){
 const y=terrainHeight(x,z);cone(x,y,z,.16*s,.09*s,3.1*s,pal.bark,5);
 if(z<-650&&x<150){
  // Slender, darker silhouettes give the far headland a colder, quieter feel.
  for(let i=0;i<3;i++)cone(x,y+(1.5+i*.85)*s,z,(1.2-i*.22)*s,.08*s,2.1*s,tintBlend(tint,pal.bark,.24),8);
 }else if(x<-230&&z<-300){
  // Salt winds have pressed the harbour pines into low, leaning crowns.
  branch([x,y+2.1*s,z],[x+1.25*s,y+3.1*s,z+.3*s],.09*s,pal.bark);
  sphere(x+.8*s,y+3*s,z,1.8*s,.48*s,1.25*s,tint,8,4);
  sphere(x+1.7*s,y+3.35*s,z+.2*s,1.15*s,.4*s,.85*s,tint,7,3);
 }else{
  sphere(x,y+3.3*s,z,1.45*s,.85*s,1.25*s,tint,7,4);
  sphere(x+.7*s,y+3.6*s,z-.5*s,.95*s,.65*s,.9*s,tint,6,3);
 }
 addCircle(x,z,.12*s,'tree');
}
quietTree=gridProp(quietTree);
function shoreHouse(x,z,w=6){
 const y=terrainHeight(x,z),h=w*.65;box(x,y,z,w,h,w*.8,hex('d0c9b4'));
 const ridge=y+h+w*.27;quad([x-w*.6,y+h,z-w*.5],[x+w*.6,y+h,z-w*.5],[x+w*.6,ridge,z],[x-w*.6,ridge,z],hex('879995'));
 quad([x-w*.6,ridge,z],[x+w*.6,ridge,z],[x+w*.6,y+h,z+w*.5],[x-w*.6,y+h,z+w*.5],hex('96a69e'));
 box(x,y+.5,z+w*.405,w*.22,h*.65,.06,pal.bark);
 for(const a of [-.3,.3])box(x+a*w,y+h*.56,z+w*.41,w*.15,h*.25,.08,pal.blue);
 // Walls span z -0.4w..0.4w; the door and window frames stand up to 0.41w+0.04 on the front face.
 addBox(x,z+w*.005+.02,w*.5+WALL_MARGIN,w*.405+.02+WALL_MARGIN,'house');LIVE.houses.push([x,z,w,LIVE.houses.length]);
}
const rawShoreHouse=shoreHouse;
shoreHouse=gridProp(shoreHouse,undefined,true);
// Widely spaced signposts each take their own one-metre culling circle; a shared distant centre hid posts in plain view.
for(const [x,z] of [[-20,-145],[-2,-192],[-109,-224],[-245,-273],[-270,-416],[-223,-489],[-127,-559],[-111,-675],[-69,-777],[9,-815],[217,-632],[302,-510],[279,-391],[166,-291],[64,-222]])if(routeDistance(x,z)>3.5){signpost(x,z);sceneryBatch(x,z,1);}
// Grove clusters leave long stretches open so the sea and monuments remain useful bearings.
for(const [gx,gz,tint] of [[-90,-200,pal.olive],[-170,-265,pal.olive],[-310,-390,pal.purple],[-185,-470,pal.olive],[-140,-620,pal.olive],[-120,-750,pal.blue],[85,-690,pal.olive],[240,-600,pal.olive],[280,-450,pal.olive],[145,-270,pal.purple]]){
 for(let i=0;i<36;i++){const x=gx+rnd(-42,42),z=gz+rnd(-36,36);if(terrainHeight(x,z)>2.8&&routeDistance(x,z)>9)quietTree(x,z,rnd(1.1,2.4),i%5?tint:pal.pink);}
 for(let i=0;i<8;i++){const x=gx+rnd(-40,40),z=gz+rnd(-35,35),y=terrainHeight(x,z);if(y<2||routeDistance(x,z)<7)continue;const h=rnd(.6,1.3),[a,b]=besideLane(x,z,1.1),c=terrainHeight(a,b);cone(a,c,b,.15,.1,h,pal.cream,5);sphere(a,c+h,b,.55,.2,.55,pal.pink,7,3);}
 sceneryBatch(gx,gz,70);
}
// A hillside harbour town with a long sea-facing lane and pale tiled roofs.
for(const [x,z,w] of [[-323,-312,7],[-329,-326,6],[-327,-343,7],[-296,-322,6],[-293,-338,7],[-298,-354,6],[-337,-350,5],[-334,-366,6]])if(routeDistance(x,z)>7)shoreHouse(x,z,w);
for(let i=0;i<26;i++){const x=-349+i*.8,z=-351,y=terrainHeight(x,z);box(x,y-.05,z,.75,.16,2.2,pal.stone);}
lantern(-317,-327);lantern(-300,-345);sceneryBatch(-319,-341,64);
// Dark, layered rock walls follow a dry, gently graded floor through the gorge.
for(let i=0;i<18;i++){const z=-296-i*14,centre=.15*(z+400);for(const sign of [-1,1]){const x=centre+sign*rnd(35,48);if(routeDistance(x,z)<9)continue;const y=terrainHeight(x,z),h=rnd(8,18),r=rnd(3,6);for(let j=0;j<3;j++)cone(x,y+j*h/3,z,r*(1-j*.14),r*(.9-j*.14),h/3,hex(j%2?'9da8a0':'b3b6a7'),7);addCircle(x,z,r+WALL_MARGIN,'gorge-rock');}}
for(const p of [[23,-326],[-7,-410],[-25,-508]])lantern(...p);
sceneryBatch(0,-425,180);
// Terraced rice paddies and olive rows, with generous gaps where the walking path crosses.
for(let row=0;row<7;row++){const z=-462-row*14;for(let x=-278;x<-168;x+=4){if(routeDistance(x,z)<8||terrainHeight(x,z)<3)continue;const y=terrainHeight(x,z);box(x,y-.15,z,3.8,.5,1.1,hex('aab5a1'));for(let j=0;j<3;j++){const zz=z-3-j*2,yy=terrainHeight(x,zz);tri([x-.13,yy,zz],[x,yy+.65,zz],[x+.13,yy,zz],hex('b4bf9d'));}}}
for(const x of [-273,-175])for(const z of [-477,-519,-547])if(terrainHeight(x,z)>3&&routeDistance(x,z)>8)quietTree(x,z,1.8);
shoreHouse(-252,-551,7);sceneryBatch(-224,-511,95);
// White quarry walls, stepped away from the traversable lane.
for(let i=0;i<5;i++){const x=352+i*6,z=-515-i*12,y=terrainHeight(x,z);box(x,y-.3,z,13,7+i*1.6,16,hex(i%2?'c5c7b8':'d6d0bc'));addBox(x,z,6.5+WALL_MARGIN,8+WALL_MARGIN,'quarry');}
for(const [x,z] of [[300,-548],[293,-530],[328,-493]])rock(x,z,2.5);
sceneryBatch(345,-541,80);
// Five monumental, walk-around geometries. Their ground-level openings remain passable.
// Upright pillar colliders use the hexagonal base radius (the widest part) plus the near-plane margin.
// The pyramid's leaning struts are not upright, so their base circles are unchanged (see Issue #18 follow-up).
for(const m of monuments){const {x,z,size:r,kind}=m,y=terrainHeight(x,z);
 if(kind==='ring'){
  torus(x,y+r+5,z,r,1.1,pal.cream,true);
  for(const a of [-1,1]){const px=x+a*r*.77;branch([px,terrainHeight(px,z),z],[px,y+14,z],.65,pal.stone);addCircle(px,z,.65+WALL_MARGIN,'sculpture');}
  LIVE.ring={x,y:y+r+5,z,size:r,beads:[]};
  for(let i=0;i<5;i++){const a=i*Math.PI/2.5,at=[x+Math.cos(a)*r,y+r+5+Math.sin(a)*r,z];LIVE.ring.beads.push(lifted(...at,()=>sphere(...at,1.35,1.35,1.35,pal.blue,8,5)));}
 }else if(kind==='pyramid'){
  const apex=[x,y+46,z],corners=[[-r,-r],[r,-r],[r,r],[-r,r]];
  for(let i=0;i<4;i++){const [a,b]=corners[i],[c,d]=corners[(i+1)%4],base=[x+a,terrainHeight(x+a,z+b),z+b],next=[x+c,terrainHeight(x+c,z+d),z+d];branch(base,apex,.85,pal.cream);branch(base,next,.65,pal.stone);addCircle(x+a,z+b,.68,'sculpture');}
  // An inner floating diamond marks the middle without enclosing the player.
  LIVE.diamond=lifted(x,y+22,z,()=>{for(let i=0;i<4;i++){const a=i*Math.PI/2,b=(i+1)*Math.PI/2;tri([x,y+26,z],[x+Math.cos(a)*7,y+18,z+Math.sin(a)*7],[x+Math.cos(b)*7,y+18,z+Math.sin(b)*7],i%2?pal.blue:pal.pink);}});
 }else if(kind==='sphere'){
  sphere(x,y+34,z,r,r,r,pal.blue,24,14);LIVE.hoops=[lifted(x,y+34,z,()=>torus(x,y+34,z,r+1,.45,pal.cream,true)),lifted(x,y+34,z,()=>torus(x,y+34,z,r+2,.4,pal.cream))];
  for(const sign of [-1,1]){const px=x+sign*19;branch([px,terrainHeight(px,z),z],[px,y+34,z],.65,pal.stone);branch([px,y+34,z],[x,y+34,z],.4,pal.cream);addCircle(px,z,.65+WALL_MARGIN,'sculpture');}
 }else if(kind==='cube'){
  LIVE.cube=lifted(x,y+17,z,()=>box(x,y+17,z,r,r,r,hex('c5b5c9')));
  for(const a of [-1,1])for(const b of [-1,1]){const px=x+a*(r/2+1),pz=z+b*(r/2+1);branch([px,terrainHeight(px,pz),pz],[px,y+42,pz],.45,pal.stone);addCircle(px,pz,.45+WALL_MARGIN,'sculpture');}
  for(const level of [y+16,y+41]){box(x,level,z-r/2-1,r+3,.5,.5,pal.cream);box(x,level,z+r/2+1,r+3,.5,.5,pal.cream);box(x-r/2-1,level,z,.5,.5,r+3,pal.cream);box(x+r/2+1,level,z,.5,.5,r+3,pal.cream);}
 }else if(kind==='spiral'){
  LIVE.stairs={x,y,z};
  for(const phase of [0,Math.PI]){let last=null;for(let i=0;i<=64;i++){const t=i/64,a=t*Math.PI*3+phase,p=[x+Math.cos(a)*12,y+6+t*34,z+Math.sin(a)*12];if(last)branch(last,p,.8,phase?pal.pink:pal.blue);last=p;}}
  for(const sign of [-1,1]){const px=x+sign*17;branch([px,terrainHeight(px,z),z],[px,y+40,z],.4,pal.cream);addCircle(px,z,.4+WALL_MARGIN,'sculpture');}
 }
 sceneryBatch(x,z,Math.max(70,r*2));
}

// The eastern islands: low salt basins, a reed garden, windmills and a sea-facing ruin.
// All additions use local culled batches; the original landing and skyline stay intact.
for(const [x,z] of [[382,-462],[501,-496],[646,-443],[815,-419],[1009,-559],[1097,-671],[975,-805],[751,-773],[594,-633],[478,-598]]){
 if(terrainHeight(x,z)>1&&routeDistance(x,z)>7){signpost(x,z);sceneryBatch(x,z,1);}
}
for(let i=0;i<22;i++){
 const x=376+i*6,z=-482-i*1.05;
 if(terrainHeight(x,z)>0&&routeDistance(x,z)>9)rock(x,z,rnd(1.2,2.8));
}
sceneryBatch(448,-499,120);
// Mirror-like ceramic salt trays follow the ground instead of floating through the hillside.
for(const [cx,cz] of [[557,-477],[589,-470],[562,-546],[604,-551],[626,-527]]){
 const w=18,d=13;
 for(let iz=0;iz<d;iz+=2)for(let ix=0;ix<w;ix+=2){
  const x=cx+ix-w/2,z=cz+iz-d/2;
  if(routeDistance(x+1,z+1)<7)continue;
  quad([x,terrainHeight(x,z)+.055,z],[x,terrainHeight(x,z+2)+.055,z+2],[x+2,terrainHeight(x+2,z+2)+.055,z+2],[x+2,terrainHeight(x+2,z)+.055,z],hex((ix+iz)%6?'b8cecc':'d6deda'));
 }
 for(let i=0;i<12;i++){const x=cx+rnd(-w/2,w/2),z=cz+rnd(-d/2,d/2);if(routeDistance(x,z)>8)cone(x,terrainHeight(x,z)+.06,z,.45,.12,.32,pal.cream,5);}
}
shoreHouse(544,-530,7);lantern(579,-488);sceneryBatch(590,-516,90);
// A sunken water garden: reeds trace actual water pockets and leave the lane open.
for(let i=0;i<380;i++){
 const u=rnd(676,793),v=rnd(-459,-339);
 if(terrainHeight(u,v)<.2||routeDistance(u,v)<8)continue;
 const [x,z]=besideLane(u,v,.8),y=terrainHeight(x,z);
 const h=rnd(1.2,3),tint=i%3?pal.olive:pal.blue;
 for(const s of [-1,1])tri([x+s*.16,y,z],[x+s*.35,y+h,z+.3],[x,y+h*.45,z],tint);
 if(i%3===0)sphere(x,y+h,z,.09,.34,.09,pal.cream,5,3);
}
for(const [x,z] of [[691,-401],[762,-431],[782,-388]])if(terrainHeight(x,z)>1&&routeDistance(x,z)>9)umbrella(x,z,2,pal.blue);
lantern(724,-395);sceneryBatch(735,-403,100);
const movingSails=[];
function windmill(x,z,h){
 const y=terrainHeight(x,z);cone(x,y,z,2.8,1.5,h,hex('d7ceba'),10);cone(x,y+h,z,2.3,0,3.5,pal.blue,10);
 const hub=y+h-2;
 sphere(x,hub,z+1.9,.6,.6,.6,pal.stone,8,5);
 sceneryBatch(x,z,h+18);
 for(let i=0;i<4;i++){
  const a=i*Math.PI/2+.22,px=r=>Math.cos(a)*r,py=r=>Math.sin(a)*r;
  branch([px(1),py(1),0],[px(11),py(11),0],.12,pal.bark);
  quad([px(3),py(3),0],[px(10),py(10),0],[px(10)-Math.sin(a)*2.2,py(10)+Math.cos(a)*2.2,0],[px(3)-Math.sin(a)*1.1,py(3)+Math.cos(a)*1.1,0],i%2?pal.cream:hex('c4b6c8'));
 }
 movingSails.push({...batch(),x,z,r:h+18,offset:new Float32Array([x,hub,z+2]),phase:movingSails.length*.7});
 addCircle(x,z,2.8);
}
windmill=gridProp(windmill,undefined,true);
for(const [x,z,h] of [[878,-507,16],[927,-491,19],[945,-544,15]])windmill(x,z,h);
for(let i=0;i<440;i++){
 const x=rnd(846,976),z=rnd(-573,-463),y=terrainHeight(x,z);if(y<1||routeDistance(x,z)<8)continue;
 const col=i%3?pal.purple:pal.cream;tri([x-.3,y,z],[x,y+rnd(.6,1.2),z],[x+.3,y,z],col);
}
sceneryBatch(911,-520,110);
// A white lighthouse can be seen from both sides of the eastern loop.
const lx=1132,lz=-645,ly=terrainHeight(lx,lz);
cone(lx,ly,lz,4,2.5,30,hex('e1d9c5'),14);cone(lx,ly+30,lz,3.3,3.3,1,pal.stone,14);
cone(lx,ly+31,lz,2.5,2.5,3,pal.blue,12);cone(lx,ly+34,lz,3.5,.1,3,pal.cream,14);
for(let i=0;i<8;i++){const a=i*Math.PI/4;branch([lx+Math.cos(a)*2.6,ly+31,lz+Math.sin(a)*2.6],[lx+Math.cos(a)*2.6,ly+34,lz+Math.sin(a)*2.6],.07,pal.stone);}
box(lx,ly,lz+3.9,1.8,3,.12,pal.bark);addCircle(lx,lz,4);
for(const [x,z] of [[1090,-624],[1125,-674],[1151,-637]])if(terrainHeight(x,z)>1&&routeDistance(x,z)>9)rock(x,z,2.5);
sceneryBatch(1123,-646,90);
// Roofless reading room: the path passes between columns and rows of pale stone books.
for(const dx of [-16,16])for(const dz of [-23,-8,8,23]){
 const x=1075+dx,z=-755+dz,y=terrainHeight(x,z),h=dz===23?6:11;
 cone(x,y,z,1.2,1,h,pal.cream,8);box(x,y+h,z,3,.7,3,pal.stone);addCircle(x,z,1.2+WALL_MARGIN,'column');
 if(dz<8)branch([x,y+h+.6,z],[x,terrainHeight(x,z+15)+11.6,z+15],.65,pal.stone);
}
for(const dx of [-25,25])for(let i=0;i<9;i++){
 const x=1075+dx,z=-779+i*6,y=terrainHeight(x,z);
 box(x,y,z,1.4,2.8+(i%3)*.5,2.5,[pal.blue,pal.cream,pal.pink][i%3]);addBox(x,z,.7+WALL_MARGIN,1.25+WALL_MARGIN,'books');
}
lantern(1062,-738);sceneryBatch(1075,-755,80);
// Open shell circle and small pink groves on the returning shore.
for(let i=0;i<28;i++){
 const a=i*Math.PI*2/28,x=865+Math.cos(a)*24,z=-850+Math.sin(a)*24;
 if(terrainHeight(x,z)>.3&&routeDistance(x,z)>8){cone(x,terrainHeight(x,z),z,1.1,.2,2.7,i%2?pal.cream:pal.pink,5);addCircle(x,z,.8);}
}
sceneryBatch(865,-850,65);
for(const [gx,gz] of [[820,-804],[936,-791],[698,-719],[548,-595]]){
 for(let i=0;i<20;i++){const x=gx+rnd(-22,22),z=gz+rnd(-20,20);if(terrainHeight(x,z)>1&&routeDistance(x,z)>9)quietTree(x,z,rnd(1.5,2.4),i%4?pal.pink:pal.blue);}
 sceneryBatch(gx,gz,55);
}

// Water is an actual surface: walking remains on dry land.
for(let z=-2700;z<2700;z+=90)for(let x=-2700;x<2700;x+=90)quad([x,0,z],[x,0,z+90],[x+90,0,z+90],[x+90,0,z],hex('a5c2be'));
const sea=batch();
// Threadlike shoreline ripples. Their low contrast keeps the sea calm. They float just above the highest wave
// (0.1 m) so the moving sea never cuts through them and makes them flicker.
for(let i=0;i<110;i++){const a=i/110*Math.PI*2,r=1.015,x=Math.cos(a)*35*r,z=Math.sin(a)*39*r;if(terrainHeight(x,z)>.2)continue;const dx=-Math.sin(a)*rnd(.5,1.8),dz=Math.cos(a)*rnd(.5,1.8);quad([x-dx,.12,z-dz],[x-dx+.08,.12,z-dz+.08],[x+dx+.08,.12,z+dz+.08],[x+dx,.12,z+dz],hex('cedad0'));}
const foam=batch();
// Soft, low clouds hang over the distant islands.
for(let i=0;i<13;i++){const a=i/13*Math.PI*2,r=rnd(950,1600),x=Math.cos(a)*r,z=Math.sin(a)*r,y=rnd(160,230);for(let j=0;j<3;j++)sphere(x+j*45,y+j*3,z,75,12,30,hex('d4dbd2'),9,5);}
const clouds=batch();
const npcs=[];
function islander(x,z,name,lines,tint){
 const cloth=hex(tint),ink=hex('677279');
 cone(0,.04,0,.55,.23,1.27,cloth,8);box(0,.25,.29,.27,1.02,.025,pal.cream);box(0,.95,.02,.57,.12,.53,hex('acaa99'));
 // Long sleeves, a narrow stole and a pale, expressionless Noh-inspired mask.
 for(const s of [-1,1]){sphere(s*.39,1.06,0,.27,.4,.22,cloth,7,4);branch([s*.4,1.1,.05],[s*.45,.86,.26],.075,pal.cream);}cone(0,1.22,0,.12,.12,.25,pal.cream);sphere(0,1.57,-.02,.28,.37,.21,ink,10,7);sphere(0,1.56,.115,.245,.32,.115,hex('e8ddc5'),14,9);
 for(const s of [-1,1]){sphere(s*.087,1.61,.222,.051,.014,.014,ink,7,4);sphere(s*.087,1.685,.205,.06,.009,.013,hex('92817c'),6,3);}sphere(0,1.535,.241,.027,.063,.025,pal.cream,7,5);sphere(0,1.445,.22,.04,.011,.012,hex('ab817f'),8,4);
 for(let i=0;i<4;i++)box((i-1.5)*.095,1.82,-.025,.08,.14,.24,ink);
 box(-.2,.02,.1,.19,.1,.37,ink);box(.2,.02,.1,.19,.1,.37,ink);
 npcs.push({x,z,y:terrainHeight(x,z),name,lines,mesh:batch(),last:-100,index:0,angle:0,bow:null,r:2,offset:new Float32Array([x,terrainHeight(x,z),z])});addCircle(x,z,.46,'islander');
}
if(GRID_MODE){const place=islander;islander=(x,z,...rest)=>{const c=claimCell(x,z,true,(i,j)=>approachCell(i,j)!==null);if(!c)return;const [i,j]=cellIndex(...c),key=approachCell(i,j);if(key&&!roadCells.has(key))approachKept.add(key);return place(c[0],c[1],...rest);};}
islander(6.3,18.2,'浜のひと',['……ようこそ。潮が、あなたを連れてきた。','この島では、どこへ急ぐこともありません。'], 'a3b4b2');
islander(20.5,5.3,'面を干すひと',['こんにちは。今日は、いい凪ですね。','あの花は、昨日まで青かったのですよ。'], 'b4a7bd');
islander(-6,-15.5,'丘のひと',['おかえりなさい。……はじめまして、でしたか。','海の向こうにも、きっと、誰かの島がある。'], 'b6bba0');
islander(-24,22,'潮待ちのひと',['道が見えるうちは、向こうまで歩けます。','あの小さな島は、夢のつづきなのだそうです。'], 'c4ada8');
islander(-39,-58,'傘を数えるひと',['よく、ここまで。森は、雨のない日にも傘をさす。','道をぐるりと辿れば、風の畑に出られます。'], 'b9a6bc');
islander(39,-67,'風を編むひと',['葉の裏まで、海の色でしょう。','畑の先を右へ。硝子のような入江があります。'], 'b7b999');
islander(3,-101,'岬のひと',['ここからなら、来た道まで海のなか。','また、あの浜で会いましょう。'], 'a9b6bd');
islander(-307,-338,'港のひと',['ようこそ、凪見へ。屋根の向こうまで、潮の匂いです。','丘の輪が見えたら、来た道がわかります。'], 'a6b4b1');
islander(3,-392,'石を聴くひと',['この谷には、海より古い音が残っています。','岩の間を抜けると、ひかりの棚田です。'], 'b9b4a4');
islander(-123,-582,'空を測るひと',['空っぽのまま、空を支えているのです。','あちらの天球は、夜を待っています。'], 'b4a7bd');
islander(312,-522,'白い石のひと',['石を切るたびに、別の空が見つかりました。','あの四角い影も、いつか海へ帰るのでしょう。'], 'c7bcb1');
islander(441,-465,'潮を渡るひと',['この先にも、まだ島があるのです。','東へ一巡りすると、白い石の道へ戻れます。'], 'b7bfba');
islander(586,-490,'塩を集めるひと',['海をすくって、空を干しているところです。','葦の庭へは北の道。南は、短い帰り道です。'], 'c9c3ac');
islander(741,-395,'水路のひと',['足音が、葉の向こうまで届きました。','風車が見えたら、灯台ももう遠くありません。'], 'a5b9b2');
islander(902,-504,'風を読むひと',['風がなくても、ここで待っています。','白い灯台まで、道はつながっていますよ。'], 'b8abc1');
islander(1101,-660,'灯を守るひと',['遠くまで、来ましたね。あの浜も同じ海です。','灯台の南には、屋根のない図書室があります。'], 'c9c6b5');
islander(1086,-745,'頁をめくるひと',['ここにある本は、まだ誰も書いていません。','帰りには、砂の星を数えていってください。'], 'b1b9c0');
islander(854,-834,'星砂のひと',['一つずつ、波が置いていったのです。','西へ辿れば、塩田を通って元の島へ戻れます。'], 'c7b1b5');

// A little human scale between the monumental landmarks. Generate additions last,
// so the existing seeded plants, colliders and islanders keep their positions.
function emptyChair(x,z){
 const y=terrainHeight(x,z);
 box(x,y+.57,z,.9,.11,.85,pal.bark);box(x,y+.6,z-.37,.9,.7,.09,pal.bark);
 for(const dx of [-.33,.33])for(const dz of [-.3,.3]){
  const ground=terrainHeight(x+dx,z+dz);box(x+dx,ground,z+dz,.09,y+.6-ground,.09,pal.stone);
 }
 addBox(x,z,.42,.39,'chair');
}
// A quiet scene, like an islander, keeps a free cell beside it to stand on and look from.
const scenes=journeyScenes.map(scene=>{if(!GRID_MODE)return scene;const c=claimCell(scene.x,scene.z,true,(i,j)=>approachCell(i,j)!==null);if(!c)return scene;const key=approachCell(...cellIndex(...c));if(key&&!roadCells.has(key))approachKept.add(key);return {...scene,x:c[0],z:c[1]};});
for(const scene of scenes){
 const {x,z,kind}=scene,y=terrainHeight(x,z);
 if(kind==='boat'){
  // Open ribs, a broken seat and an oar pointing to the water.
  LIVE.boat=lifted(x,y,z,()=>{
  for(const sign of [-1,1]){
   quad([x,y+.16,z-2.3],[x+sign*1.05,y+.7,z-1.2],[x+sign*1.05,y+.7,z+1.6],[x,y+.2,z+2.4],hex(sign<0?'9a9e89':'b4ad93'));
   branch([x,y+.16,z-2.3],[x+sign*1.05,y+.7,z-1.2],.055,pal.cream);
  }
  for(let i=0;i<6;i++)box(x,y+.25,z-1.4+i*.58,1.45,.07,.16,pal.bark);
  box(x-.12,y+.5,z+.2,1.7,.08,.45,pal.cream);
  branch([x+1.3,y+.1,z-1.8],[x+1.6,y+.3,z+2.9],.045,pal.bark);
  box(x+1.6,y+.25,z+2.6,.32,.06,.8,pal.bark);});addBox(x,z,1.05,2.35,'boat');
 }else if(kind==='chairs'){
  for(const [a,b] of [[x-1.1,z],[x+1.1,z-.6]])LIVE.chairs.push(lifted(a,y,b,()=>emptyChair(a,b)));
  box(x,y+.5,z+.8,.7,.1,.6,pal.stone);
  for(const dx of [-.15,.15])cone(x+dx,y+.6,z+.8,.08,.1,.13,pal.cream,7);
  addBox(x,z+.8,.32,.27,'table');
 }else if(kind==='post'){
  branch([x-1.8,y+.12,z],[x+1.6,y+.3,z+1.2],.13,pal.bark);
  box(x-.2,y+.38,z+.5,1.1,.16,.55,pal.cream);
  for(let i=0;i<3;i++)rock(x-1+i*.6,z-1.1,.4+i*.1);
 }else if(kind==='washing'){
  for(const dx of [-3.8,3.8]){
   const py=terrainHeight(x+dx,z);branch([x+dx,py,z],[x+dx,py+3.5,z],.07,pal.bark);addCircle(x+dx,z,.06,'washing-post');
  }
  branch([x-3.8,terrainHeight(x-3.8,z)+3.3,z],[x+3.8,terrainHeight(x+3.8,z)+3.3,z],.016,pal.bark);
  for(let i=0;i<3;i++){
   // On the grid the way leads under the line, so the sheets hang to either side of its middle.
   const xx=x+(GRID_MODE?[-3.5,-2,1.5][i]:-2.8+i*2.1),yy=terrainHeight(xx,z)+3.1;
   quad([xx,yy,z],[xx+1.4,yy+.06,z],[xx+1.3,yy-1.8,z+.25],[xx+.05,yy-1.8,z+.15],i===1?pal.blue:pal.cream);
  }
  box(x+2,y,z+1.3,.7,.4,.6,pal.bark);
 }else if(kind==='shelter'){
  for(const dx of [-2.6,2.6])for(const dz of [-1.5,1.5]){
   const px=x+dx,pz=z+dz,py=terrainHeight(px,pz);branch([px,py,pz],[px,y+3.7,pz],.1,pal.bark);addCircle(px,pz,.08,'shelter-post');
  }
  box(x,y+3.7,z,6,.16,3.8,pal.blue);box(x,y+.55,z-.9,3.6,.14,.65,pal.bark);
  addBox(x,z-.9,1.75,.3,'bench');
  box(x+2.5,y+1.2,z,1.1,.9,.09,pal.cream);
 }else if(kind==='window'){
  for(const dx of [-2,2]){
   box(x+dx,y,z,.7,4.7,.8,pal.stone);addBox(x+dx,z,.33,.38,'window');
  }
  box(x,y+3.8,z,4.7,.6,.8,pal.cream);box(x,y+.6,z,3.4,.3,.65,pal.stone);
  addBox(x,z,1.7,.3,'window-sill');
  for(let i=0;i<5;i++)rock(x-3+i*.8,z+2.2,.3+i*.04);
 }else if(kind==='shells'){
  box(x,y,z,1.9,.4,1.3,pal.stone);addBox(x,z,.85,.55,'shell-stone');
  for(let i=0;i<3;i++)sphere(x-.5+i*.48,y+.44,z,.14,.07,.1,i===1?pal.pink:pal.cream,7,3);
 }
 sceneryBatch(x,z,18);
}

// Issue #21 set pieces, packed into the small first island. They use their own seeded random stream, so the
// older seeded layout (plants, verges, islanders) keeps every position. Each piece is its own culled batch.
let vignetteSeed=40213;const vrnd=(a,b)=>{vignetteSeed=(1664525*vignetteSeed+1013904223)>>>0;return a+(b-a)*vignetteSeed/4294967296;};
const spot=(x,z)=>GRID_MODE?claimCell(x,z,true):[x,z];
// Paint on the sea floats just above the highest wave (0.1 m) so the moving surface never cuts through it.
const SEA_PAINT=.12;
// Discs never overlap one another either: two coplanar paints fighting for the same pixel would flicker too.
const seaPainted=[],seaDisc=(x,z,r,col,sides=8)=>{if(seaPainted.some(([a,b,q])=>Math.hypot(a-x,b-z)<q+r+.1))return;seaPainted.push([x,z,r]);for(let k=0;k<sides;k++){const a=k/sides*Math.PI*2,b=(k+1)/sides*Math.PI*2;tri([x,SEA_PAINT,z],[x+Math.cos(a)*r,SEA_PAINT,z+Math.sin(a)*r],[x+Math.cos(b)*r,SEA_PAINT,z+Math.sin(b)*r],col);}};
const flatDisc=(x,z,r,lift,col,sides=10)=>{for(let k=0;k<sides;k++){const a=k/sides*Math.PI*2,b=(k+1)/sides*Math.PI*2,p=(t)=>[x+Math.cos(t)*r,terrainHeight(x+Math.cos(t)*r,z+Math.sin(t)*r)+lift,z+Math.sin(t)*r];tri([x,terrainHeight(x,z)+lift,z],p(a),p(b),col);}};
// 1. The avenue beyond: slender poplars frame the landing road and lead the eye to the bright distance.
for(const [x,z] of avenueSpots){const y=terrainHeight(x,z);LIVE.poplars.push(lifted(x,y,z,()=>{branch([x,y,z],[x,y+3.4,z],.13,pal.bark);sphere(x,y+4.4,z,.95,2.7,.95,hex('8ea58c'),8,5);sphere(x+.2,y+5.6,z-.1,.6,1.4,.6,hex('9db39a'),7,4);}));addCircle(x,z,.14,'tree');}
sceneryBatch(3,14,16);
// 2. The glass house: an open white frame with glass glints, geometric beds, a basin and a gravel aisle.
// Three cells wide and two deep: the aisle row is open from either gable end, the far row holds beds and a basin.
{
 const C=CELL,[gx,gz]=GLASSHOUSE,zA=gz,zB=gz+C,x0=gx-1.5*C,x1=gx+1.5*C,z0=zA-C/2,z1=zB+C/2,zm=(z0+z1)/2,y=terrainHeight(gx,zm),wall=3.4,ridge=5.8,frame=hex('eef0e6'),glint=hex('d9e9e6');
 const posts=[x0,gx-C/2,gx+C/2,x1];
 const post=(x,z)=>{branch([x,terrainHeight(x,z)-.1,z],[x,y+wall,z],.07,frame);addCircle(x,z,.07,'greenhouse-post');};
 for(const x of posts)for(const z of [z0,z1])post(x,z);
 for(const x of [x0,x1])post(x,zm);
 for(const z of [z0,z1])branch([x0,y+wall,z],[x1,y+wall,z],.06,frame);
 for(const x of [x0,x1])branch([x,y+wall,z0],[x,y+wall,z1],.06,frame);
 branch([x0,y+ridge,zm],[x1,y+ridge,zm],.06,frame);
 for(const x of posts)for(const z of [z0,z1])branch([x,y+wall,z],[x,y+ridge,zm],.05,frame);
 for(let x=x0+.7;x<x1-.5;x+=1.5)for(const z of [z0,z1])quad([x,y+wall+.02,z],[x+.22,y+wall+.02,z],[x+.22,y+ridge,zm],[x,y+ridge,zm],glint);
 // Low glazed sills along both long sides: the house is entered from either gable end.
 for(const z of [z0,z1])for(const [x,half] of GRID_MODE&&z===z0?[[gx-(1.5*C+1.55)/2,(1.5*C-1.55)/2],[gx+(1.5*C+1.55)/2,(1.5*C-1.55)/2]]:[[gx,1.5*C]]){box(x,terrainHeight(gx,z)-.2,z,2*half,.75,.22,hex('d4d6c8'));addBox(x,z,half,.11,'greenhouse-sill');}
 // Grid travel leaves a doorway in the middle of the north side (D036).
 for(let x=x0+.4;x<x1;x+=.9)for(const z of [z0,z1]){const door=GRID_MODE&&z===z0&&Math.abs(x-gx)<1.55;branch([x,door?y+2.7:terrainHeight(x,z)+.5,z],[x,y+wall,z],.015,glint);}
 // Geometric beds and a still basin take the far row.
 for(const bx of [gx-C,gx+C]){const by=terrainHeight(bx,zB),half=C*.34;box(bx,by-.1,zB,half*2,.55,half*2,hex('a99f88'));for(let i=0;i<5;i++)for(let j=0;j<5;j++){const fx=bx-half*.8+i*half*.4,fz=zB-half*.8+j*half*.4,c=[pal.pink,pal.purple,pal.cream,pal.blue][(i+j)%4];branch([fx,by+.45,fz],[fx,by+.95,fz],.02,pal.olive);sphere(fx,by+1,fz,.2,.14,.2,c,6,3);}addBox(bx,zB,half,half,'greenhouse-bed');}
 {const by=terrainHeight(gx,zB),half=C*.3;box(gx,by-.1,zB,half*2,.6,half*2,pal.stone);quad([gx-half+.2,by+.52,zB-half+.2],[gx+half-.2,by+.52,zB-half+.2],[gx+half-.2,by+.52,zB+half-.2],[gx-half+.2,by+.52,zB+half-.2],hex('acd0d2'));cone(gx,by+.5,zB,.18,.1,1.1,pal.cream,7);sphere(gx,by+1.6,zB,.32,.2,.32,pal.cream,8,4);addCircle(gx,zB,half,'greenhouse-basin');}
 // Hanging pots along the aisle; on the grid they hang to either side of the way.
 for(let x=x0+2.2,k=0;x<x1;x+=2.25,k++){if(GRID_MODE&&Math.abs(x-gx)<1)continue;const z=zA+(GRID_MODE?(k%2?-1.8:1.8):0);branch([x,y+wall,z],[x,y+wall-.9,z],.012,pal.bark);sphere(x,y+wall-1.05,z,.24,.2,.24,pal.olive,7,4);}
 sceneryBatch(gx,zm,Math.hypot(1.5*C,C)+1.5);
 // Gravel aisle along the open row (a ground decal). On the grid byways.js lays the floor instead.
 if(!GRID_MODE)for(let x=x0;x<x1;x+=1.5)quad([x,terrainHeight(x,zA-1.3)+.03,zA-1.3],[x,terrainHeight(x,zA+1.3)+.03,zA+1.3],[x+1.5,terrainHeight(x+1.5,zA+1.3)+.03,zA+1.3],[x+1.5,terrainHeight(x+1.5,zA-1.3)+.03,zA-1.3],hex((x*2|0)%2?'ddd5c3':'d6cfbe'));
 if(!GRID_MODE)sceneryBatch(gx,zA,1.5*C+2,true);
}
// 3. The sky hamlet: small houses, a laundry line, a little glass pyramid, an outdoor table and islands afloat.
{
 const C=CELL,[hx,hz]=HAMLET,at=(i,j)=>[hx+i*C,hz+j*C];
 rawShoreHouse(...at(0,0),4.2);rawShoreHouse(...at(-1,1),3.6);
 {const [lx,lz]=at(0,-1),y=terrainHeight(lx,lz);for(const dx of [-1.9,1.9]){branch([lx+dx,terrainHeight(lx+dx,lz),lz],[lx+dx,y+2.4,lz],.05,pal.bark);addCircle(lx+dx,lz,.06,'laundry-post');}
  branch([lx-1.9,y+2.3,lz],[lx+1.9,y+2.3,lz],.012,pal.bark);
  for(let i=0;i<3;i++){const x=lx-1.6+i*1.2;quad([x,y+2.28,lz],[x+.9,y+2.28,lz],[x+.85,y+1.2,lz+.08],[x+.05,y+1.25,lz+.05],[pal.cream,pal.pink,pal.blue][i]);}}
 {const [x,z]=at(1,1),y=terrainHeight(x,z),apex=[x,y+3.6,z],c=[[-1.7,-1.7],[1.7,-1.7],[1.7,1.7],[-1.7,1.7]];
  for(let i=0;i<4;i++){const [a,b]=c[i],[d,e]=c[(i+1)%4];tri([x+a,y,z+b],[x+d,y,z+e],apex,hex(i%2?'cfe2e8':'dbe9ec'));branch([x+a,y,z+b],apex,.04,pal.cream);}
  addCircle(x,z,1.6,'glass-pyramid');}
 {const [x,z]=at(-1,-1),y=terrainHeight(x,z);box(x,y+.72,z,1.1,.08,1.1,pal.cream);box(x,y,z,.12,.72,.12,pal.bark);emptyChair(x-1.05,z+.2);emptyChair(x+1.05,z-.2);cone(x,y+2.2,z,1.5,.05,.5,pal.pink,10);branch([x,y+.8,z],[x,y+2.2,z],.03,pal.bark);}
 for(const [x,z,y,s] of [[55,-20,20,1.2],[60,5,22,1],[45,-40,20,.9],[38,10,26,.8]]){
  cone(x,y-6*s,z,.15,3*s,6*s,hex('a5aa9c'),8);cone(x,y,z,3*s,2.8*s,.35,pal.grass,10);
  box(x-.4*s,y+.35,z,1.6*s,1.2*s,1.3*s,hex('e2d8c2'));quad([x-1.3*s,y+.35+1.2*s,z-.75*s],[x+.5*s,y+.35+1.2*s,z-.75*s],[x+.5*s,y+.35+1.9*s,z],[x-1.3*s,y+.35+1.9*s,z],pal.blue);quad([x-1.3*s,y+.35+1.9*s,z],[x+.5*s,y+.35+1.9*s,z],[x+.5*s,y+.35+1.2*s,z+.75*s],[x-1.3*s,y+.35+1.2*s,z+.75*s],hex('8fa7aa'));
  sphere(x+1.4*s,y+1.1*s,z+.5*s,.7*s,.9*s,.7*s,pal.olive,7,4);
  for(let k=0;k<4;k++){const a=k*1.6;branch([x+Math.cos(a)*s,y-1.5*s,z+Math.sin(a)*s],[x+Math.cos(a)*1.2*s,y-4.5*s-k*.4,z+Math.sin(a)*1.2*s],.04,pal.bark);}
 }
 sceneryBatch(hx,hz,60);
}
// 4. The pinwheel hill: two small windmills with different sails and curved lavender rows.
{
 const pinwheel=(x,z,h,tint,blades,phase)=>{
  const y=terrainHeight(x,z);cone(x,y,z,1.5,.85,h,hex('e2d9c4'),9);cone(x,y+h,z,1.15,0,1.6,tint,9);box(x,y,z+1.42,.7,1.3,.1,pal.bark);addCircle(x,z,1.5,'pinwheel');
  const hub=y+h-.9;sphere(x,hub,z+1,.28,.28,.28,pal.stone,6,4);sceneryBatch(x,z,h+7);
  for(let i=0;i<blades;i++){const a=i*Math.PI*2/blades,px=r=>Math.cos(a)*r,py=r=>Math.sin(a)*r;branch([0,0,0],[px(4.4),py(4.4),0],.05,pal.bark);quad([px(1.2),py(1.2),0],[px(4.4),py(4.4),0],[px(4.4)-Math.sin(a)*1.2,py(4.4)+Math.cos(a)*1.2,0],[px(1.2)-Math.sin(a)*.5,py(1.2)+Math.cos(a)*.5,0],i%2?pal.cream:tint);}
  movingSails.push({...batch(),x,z,r:h+7,offset:new Float32Array([x,hub,z+1.15]),phase});
 };
 const [px,pz]=PINWHEELS;pinwheel(px,pz-CELL,7,pal.pink,4,.3);pinwheel(px,pz+CELL,6,pal.blue,6,1.4);
 // Curved lavender rows on the slope east of the windmills.
 for(let row=0;row<4;row++)for(let k=0;k<30;k++){const a=-.9+k*.06,r=5+row*1.5,x=px+CELL*1.7+Math.cos(a+Math.PI)*r,z=pz+Math.sin(a+Math.PI)*r*.9;if(!reserved(x,z)||terrainHeight(x,z)<1.5)continue;const y=terrainHeight(x,z);tri([x-.18,y,z],[x,y+.55,z],[x+.18,y,z],row%2?pal.purple:hex('c2b3cf'));tri([x,y,z-.18],[x,y+.55,z],[x,y,z+.18],row%2?pal.purple:hex('c2b3cf'));}
 sceneryBatch(px+CELL*.5,pz,CELL*2);
}
// 5. The sky terraces: a water channel follows the terrace line, with two sluice gates and a plank bridge.
{
 const water=hex('a8c8c9');let last=null;
 for(let x=17;x<=47;x+=1.5){const z=-65.4+Math.sin(x*.25)*.45,y=terrainHeight(x,z);if(y<1){last=null;continue;}const p=[x,y+.07,z];if(last)quad([last[0],last[1],last[2]-.35],[p[0],p[1],p[2]-.35],[p[0],p[1],p[2]+.35],[last[0],last[1],last[2]+.35],water);last=p;}
 for(let x=17;x<=45.5;x+=1.5){const z=-65.4+Math.sin((x+.75)*.25)*.45;if(terrainHeight(x,z)<1||terrainHeight(x+1.5,z)<1)continue;box(x+.75,Math.min(terrainHeight(x,z),terrainHeight(x+1.5,z))-.05,z+.45,1.5,.22,.12,hex('b8b9a8'));}
 sceneryBatch(32,-66,20,true);
 for(const gx of [26,39.5]){const gz=-65.4+Math.sin(gx*.25)*.45,gy=terrainHeight(gx,gz);for(const d of [-.5,.5])box(gx,gy,gz+d,.14,1,.14,pal.bark);box(gx,gy+.35,gz,.12,.55,1,hex('8d8a78'));}
 {const bz=-65.4+Math.sin(36*.25)*.45;box(36,terrainHeight(36,bz)+.12,bz,1.6,.1,1.4,pal.bark);}
 sceneryBatch(32,-66,20);
}
// 6. The singing gate: two stacked rock pillars and an arch over the north road, with wind-cut spires around.
{
 // The gate straddles the road: on the grid, the road cell nearest the old north road, and turned across the road's run.
 let x=-10,z=-28.5,acrossX=true;
 if(GRID_MODE){let best=null;for(const key of roadCells){const [i,j]=key.split(',').map(Number),[cx,cz]=cellCentre(i,j),d=Math.hypot(cx-x,cz-z);if(!best||d<best.d)best={i,j,cx,cz,d};}
  x=best.cx;z=best.cz;acrossX=roadCells.has(best.i+','+(best.j-1))||roadCells.has(best.i+','+(best.j+1));}
 const y=terrainHeight(x,z),across=(d)=>acrossX?[x+d,z]:[x,z+d],leg=CELL*.43;LIVE.gate=[[],x,y,z];
 for(const s of [-1,1]){const [lx,lz]=across(s*leg),ly=terrainHeight(lx,lz);for(let k=0;k<4;k++)sphere(lx+(acrossX?s*.08*k:(k%2?.18:-.18)),ly+.9+k*1.3,lz+(acrossX?(k%2?.18:-.18):s*.08*k),1.25-k*.07,.9,1.1,hex(k%2?'9aa39c':'aeb3a6'),8,4);addCircle(lx,lz,1.1,'windgate');}
 for(let k=0;k<=8;k++){const a=Math.PI*k/8,[ax,az]=across(-Math.cos(a)*leg);LIVE.gate[0].push([ax,y+5.5+Math.sin(a)*1.7,az]);sphere(ax,y+5.5+Math.sin(a)*1.7,az,.95,.72,1,hex(k%2?'a4aca3':'b6b9ab'),7,4);}
 for(const [dx,dz,h] of [[-6,-4,4.2],[6.5,2,5],[-5.5,5,3.2],[5.5,-5,3.6]]){const p=spot(x+dx,z+dz);if(!p||routeDistance(p[0],p[1])<2)continue;cone(p[0],terrainHeight(p[0],p[1]),p[1],.85,.12,h,hex('a2aaa2'),6);addCircle(p[0],p[1],.7,'wind-spire');}
 sceneryBatch(x,z,18);
}
// 7. The snow-ridge cliff: low parapet stones along the headland's edge face the far snow ridge.
{
 for(let k=0;k<36;k++){const a=k/36*Math.PI*2,x=6+Math.cos(a)*15.5,z=-96+Math.sin(a)*19.5,y=terrainHeight(x,z);if(y<2||y>6.5||routeDistance(x,z)<2.6)continue;box(x,y-.15,z,1.3,.6,.55,hex(k%2?'c6c4b4':'b7b8a9'));}
 sceneryBatch(6,-96,22);
}
// 8. The blue far meadow: white flowers, a still pond with a stone rim, and three tall pale stones for distance.
{
 for(let i=0;i<620;i++){const x=vrnd(-30,6),z=vrnd(-94,-66),y=terrainHeight(x,z);if(y<1.2||routeDistance(x,z)<1.9||Math.hypot(x-POND[0],z-POND[1])<3)continue;const s=vrnd(.16,.34),c=i%4?pal.cream:hex('c9d8e4');tri([x-.1,y,z],[x,y+s,z],[x+.1,y,z],hex('a8b99d'));sphere(x,y+s,z,.08,.05,.08,c,5,3);}
 const [qx,qz]=POND;for(let k=0;k<12;k++){const a=k/12*Math.PI*2,px=qx+Math.cos(a)*2.55,pz=qz+Math.sin(a)*2.55;sphere(px,terrainHeight(px,pz)+.08,pz,.38,.16,.3,pal.stone,6,3);}addCircle(qx,qz,2.3,'pond');
 for(const [mx,mz,h] of [[-5.5,-91.5,3.2],[-23.5,-82.5,2.6],[-1,-78,2.2]]){const p=spot(mx,mz);if(!p)continue;box(p[0],terrainHeight(p[0],p[1])-.1,p[1],.55,h,.4,hex('e3e0d4'));addCircle(p[0],p[1],.4,'menhir');}
 sceneryBatch(-12,-80,25);
 flatDisc(qx,qz,2.4,.06,hex('a9cdd2'),14);sceneryBatch(qx,qz,3,true);
}
// 9. The meadow road: tall grass with seed heads rides the hill beside the road.
{
 for(let i=0;i<260;i++){const t=vrnd(0,1),side=i%2?1:-1,off=vrnd(2.6,7),x=8+11*t-17/20.2*off*side,z=-40-17*t-11/20.2*off*side,y=terrainHeight(x,z);if(y<1||routeDistance(x,z)<2.5)continue;const h=vrnd(.5,1.1);tri([x-.12,y,z],[x+.1,y+h,z+.1],[x+.12,y,z],i%3?hex('b4c29c'):hex('c5c8a0'));if(i%4===0)sphere(x+.1,y+h,z+.1,.07,.12,.07,hex('e1dcc0'),5,3);}
 sceneryBatch(13,-48,18);
}
// 10. The willow water: drooping willows and soft colour patches on the cove, painted rather than mirrored.
{
 for(const [wx,wz] of [[26,-51],[21.5,-46.5],[30.5,-51]]){const p=spot(wx,wz);if(!p)continue;const [x,z]=p,y=terrainHeight(x,z);branch([x,y,z],[x+.2,y+3.3,z],.16,pal.bark);sphere(x+.2,y+3.6,z,1.3,.7,1.3,hex('9fb59a'),8,4);
  for(let k=0;k<16;k++){const a=k/16*Math.PI*2,r=vrnd(.8,1.5),top=[x+.2+Math.cos(a)*r*.6,y+3.7,z+Math.sin(a)*r*.6];branch(top,[x+.2+Math.cos(a)*r,y+vrnd(1,1.8),z+Math.sin(a)*r],.035,k%3?hex('a9bf98'):hex('b9b7cf'));}addCircle(x,z,.25,'willow');}
 // Painted, not mirrored: small patches only a step away from the sea's own colour.
 for(let i=0;i<40;i++){const x=vrnd(28,44),z=vrnd(-53,-41);if(terrainHeight(x,z)>-.35)continue;seaDisc(x,z,vrnd(.4,.9),tintBlend(hex('a5c2be'),[hex('cfc7df'),hex('bcd6d1'),hex('dccbd2'),hex('c3d7b6')][i%4],.55),7);}
 sceneryBatch(32,-48,19);
}
// 11. A Sunday shore: still figures with parasols, round clipped trees, boats, and ground painted in dots.
{
 for(const [fx,fz,c,parasol] of [[35,-60,hex('c99ba5'),true],[39.5,-60,hex('8fa2bd'),false],[44,-60,hex('d6c08e'),true],[44,-64.5,hex('a7b98f'),false]]){const p=spot(fx,fz);if(!p)continue;const [x,z]=p,y=terrainHeight(x,z);LIVE.figures.push(lifted(x,y,z,()=>{cone(x,y,z,.32,.1,1.25,c,8);sphere(x,y+1.42,z,.15,.17,.15,hex('e3d6c3'),7,4);if(parasol){branch([x+.2,y+.9,z],[x+.2,y+2.1,z],.02,pal.bark);cone(x+.2,y+1.95,z,.9,.04,.35,c,10);}}));addCircle(x,z,.32,'figure');}
 for(const [tx2,tz2] of [[39.5,-64.5],[30.5,-60]]){const p=spot(tx2,tz2);if(!p)continue;const y=terrainHeight(p[0],p[1]);branch([p[0],y,p[1]],[p[0],y+2.2,p[1]],.1,pal.bark);sphere(p[0],y+3,p[1],1.15,1.15,1.15,hex('8fa48a'),10,6);addCircle(p[0],p[1],.12,'tree');}
 for(const [bx,bz,c] of [[40,-50,pal.pink],[46,-48.5,pal.cream]]){box(bx,.02,bz,.9,.35,2.4,hex('a38f78'));branch([bx,.35,bz],[bx,2.6,bz],.03,pal.bark);tri([bx,.6,bz],[bx,2.5,bz],[bx,.6,bz+1.4],c);}
 const dots=[hex('d9a7a0'),hex('9fb5c9'),hex('e1cf98'),hex('a5c09a'),hex('c4a8cf')];
 sceneryBatch(40,-58,29);
 // Dots on a jittered lattice: they never overlap, so no two coplanar colours fight for a pixel.
 for(let gx=32;gx<47;gx+=.5)for(let gz=-66;gz<-56;gz+=.5){if(vrnd(0,1)<.45)continue;const x=gx+vrnd(.1,.4),z=gz+vrnd(.1,.4),y=terrainHeight(x,z);if(y<.5||routeDistance(x,z)<1.7)continue;const d=.09;quad([x-d,y+.03,z-d],[x+d,y+.03,z-d],[x+d,y+.03,z+d],[x-d,y+.03,z+d],dots[(((gx*2+gz*6)|0)%5+5)%5]);}
 sceneryBatch(40,-61,12,true);
}
// 12. The sky shallows: pale plates on the shallow sea either side of the sandbar take the colour of the sky.
{
 // Soft, round glints rather than tiles: close to the sea colour, paler where the water is shallowest.
 for(let i=0;i<150;i++){const x=vrnd(-47,-15),z=vrnd(9,35),h=terrainHeight(x,z);if(h>-.05||h<-1.9)continue;const t=Math.min(1,-h/1.9),c=[.81-.04*t,.88-.03*t,.87-.03*t];seaDisc(x,z,vrnd(.8,2)*(1.2-t*.5),c,9);}
 for(const [px,pz] of [[-38,17],[-27,27],[-42,26]]){branch([px,-.6,pz],[px,1.3,pz],.06,pal.bark);}
 sceneryBatch(-31,22,24);
}

// D020: the new landforms near the landing (grid mode only). A lookout knoll with a lone pine and a cairn, a small pond
// ringed by reeds, stones and lily pads, and beach grass on the dunes. Their own seeded stream leaves every other
// seeded layout where it was.
if(GRID_MODE){
 let seed=90121;const srnd=(a,b)=>{seed=(1664525*seed+1013904223)>>>0;return a+(b-a)*seed/4294967296;};
 const [kx,kz]=START_LANDFORMS.knoll,[px,pz,prx,prz]=START_LANDFORMS.pond;
 // The pine takes the knoll's top cell (or the nearest free one) and really blocks it; the cairn sits at its foot.
 const top=spot(kx,kz);
 if(top){const [x,z]=top,y=terrainHeight(x,z);branch([x,y,z],[x+.1,y+3.6,z],.17,pal.bark);
  for(let k=0;k<4;k++)cone(x+.05*k,y+(1.5+k*.85),z,1.75-k*.38,0,1.55-k*.18,hex(k%2?'6f8f7c':'7d9c86'),10);addCircle(x,z,.32,'tree');
  for(let k=0;k<5;k++){const r=.42-k*.07;sphere(x+1.25,y+.12+k*.2,z+.9,r,.12,r*.85,k%2?pal.stone:hex('b7beb4'),7,3);}}
 // Reeds and stones on the pond's dry rim, lily pads on the water.
 for(let i=0;i<90;i++){const a=srnd(0,Math.PI*2),r=srnd(1.45,1.85),x=px+Math.cos(a)*prx*r,z=pz+Math.sin(a)*prz*r,y=terrainHeight(x,z);
  if(y<.2||y>1.7||roadCells.has(cellIndex(x,z).join(',')))continue;
  if(i%6===0)sphere(x,y+.08,z,.32,.16,.26,pal.stone,6,3);
  else for(let j=0;j<3;j++)branch([x+j*.1,y,z],[x+j*.1+srnd(-.08,.08),y+srnd(.7,1.35),z+srnd(-.06,.06)],.022,j%2?hex('a8b28f'):pal.cream);}
 for(let i=0;i<9;i++){const a=srnd(0,Math.PI*2),r=srnd(0,.75),x=px+Math.cos(a)*prx*r,z=pz+Math.sin(a)*prz*r;if(terrainHeight(x,z)<-.15)seaDisc(x,z,srnd(.35,.6),i%3?hex('9db58f'):hex('d7b7c0'),7);}
 // Beach grass on the dunes.
 for(const [dx,dz,rx,rz] of START_LANDFORMS.dunes)for(let i=0;i<70;i++){const x=dx+srnd(-1,1)*rx,z=dz+srnd(-1,1)*rz,y=terrainHeight(x,z);
  if(y<.6||roadCells.has(cellIndex(x,z).join(',')))continue;const s=srnd(.3,.65),c=i%4?hex('b7bf9a'):pal.cream;
  tri([x-.07,y,z],[x+srnd(-.15,.15),y+s,z],[x+.07,y,z],c);tri([x,y,z-.07],[x,y+s*.9,z+srnd(-.15,.15)],[x,y,z+.07],c);}
 sceneryBatch(8,10,32);
}

// Issue #38: real bridge deck, beams, continuous rails and piers. One cell wide, clear for turning and looking.
{
 const {minX,maxX,z,halfWidth:w}=WATARI_BRIDGE;
 for(let x=minX;x<maxX;x+=1.5){const end=Math.min(maxX,x+1.5),a=watariDeckHeight(x),b=watariDeckHeight(end);
  for(let row=0;row<WATARI_DECK_ROWS.length-1;row++){const za=WATARI_DECK_ROWS[row],zb=WATARI_DECK_ROWS[row+1],c=hex(Math.floor(x/1.5)%3?'c0b5a0':'aa9d88');
   const p=[x,watariDeckHeight(x,za),za],q=[end,watariDeckHeight(end,za),za],r=[x,watariDeckHeight(x,zb),zb],s=[end,watariDeckHeight(end,zb),zb];tri(p,r,q,c);tri(q,r,s,c);
  }
  for(const side of [-1,1]){const zz=z+side*w,a=watariDeckHeight(x,zz),b=watariDeckHeight(end,zz);
   quad([x,a-.48,zz],[end,b-.48,zz],[end,b,zz],[x,a,zz],hex('807f75'));
   if(x<maxX-3.75)branch([x,a+.9,zz],[end,b+.9,zz],.085,hex('8d8779'));
   if(x<maxX-3.75)branch([x,a+.43,zz],[end,b+.43,zz],.055,hex('a19984'));
  }
 }
 for(let x=minX;x<maxX-3.75;x+=7.5){const y=watariDeckHeight(x);
  for(const side of [-1,1]){const zz=z+side*w,y=watariDeckHeight(x,zz);box(x,y-.3,zz,.24,1.45,.24,hex('8c887c'));box(x,-2.8,zz-.35*side,.85,y+2.4,1.1,hex('9c9d92'));}
  box(x,y-.65,z,.6,.22,w*2,hex('777e76'));
 }
 for(const side of [-1,1])addBox((minX+maxX-3.75)/2,z+side*w,(maxX-minX-3.75)/2,.16,'bridge-rail');
 sceneryBatch((minX+maxX)/2,z,43);
}
// The byways of the small island (D036): where one step or one turn changes what is seen. Grid travel only.
const hangings=[],falls=[];
if(GRID_MODE)buildByways({box,cone,sphere,branch,quad,tri,height:terrainHeight,hex,sceneryBatch,addBox,addCircle,cellCentre,CELL,hang:(x,y,z,phase,yaw=0,swing=1)=>hangings.push({...batch(),x,z,r:2,offset:new Float32Array([x,y,z]),phase,yaw,swing}),
 turn:(x,y,z,r,rate)=>movingSails.push({...batch(),x,z,r,offset:new Float32Array([x,y,z]),phase:0,rate}),
 fall:(x,y,z,period,speed,r)=>falls.push({...batch(),x,z,r,offset:new Float32Array([x,y,z]),top:y,period,speed})});
if(GRID_MODE)buildNorthways({box,cone,sphere,branch,quad,tri,height:terrainHeight,hex,sceneryBatch,addBox,addCircle,cellCentre,CELL,north:northGround()});
if(GRID_MODE)buildNorthlight({box,cone,sphere,branch,quad,tri,height:terrainHeight,hex,sceneryBatch,cellCentre,CELL,origin:GRID_ORIGIN,hang:(x,y,z,phase,yaw=0,swing=1,r=2)=>hangings.push({...batch(),x,z,r,offset:new Float32Array([x,y,z]),phase,yaw,swing})});
const watariTaken=buildWatariScenery({box,cone,sphere,branch,torus,quad,tri,height,hex,sceneryBatch,addBox,addCircle,WALL_MARGIN,claimCell:GRID_MODE?claimCell:null,routeDistance:watariRouteDistance});

// Low wooden fences run along stretches of the grid roads, so a road reads as a path to follow. They stand on the cell
// boundary beside the road and really block that side; regular gaps, junctions, plazas near named places, set pieces,
// islanders and their approach cells stay open, so every place can still be reached (grid-check walks it all).
if(GRID_MODE){
 const buckets=new Map(),blockedSides=new Set(),C=CELL;
 const nearPlace=(x,z)=>landmarks.some(([,,lx,lz,r])=>Math.hypot(x-lx,z-lz)<Math.max(r,C*1.6))||scenes.some(sc=>Math.hypot(x-sc.x,z-sc.z)<C*1.5)||npcs.some(n=>Math.hypot(x-n.x,z-n.z)<C*1.5)||reserved(x,z);
 for(const key of roadCells){
  const [i,j]=key.split(',').map(Number),[cx,cz]=cellCentre(i,j);if(cx>64&&cz>=-128)continue;
  const roadNeighbours=QUARTERS.filter(([di,dj])=>roadCells.has((i+di)+','+(j+dj))).length;
  if(roadNeighbours!==2||nearPlace(cx,cz))continue;
  for(const [di,dj] of QUARTERS){
   const nkey=(i+di)+','+(j+dj),[nx,nz]=cellCentre(i+di,j+dj);
   if(roadCells.has(nkey)||approachKept.has(nkey)||!walkable(nx,nz)||nearPlace(nx,nz))continue;
   // About three sides in five are fenced, decided by a fixed pattern so the gaps stay where they are.
   const hash=((i*73856093)^(j*19349663)^((di+2)*83492791)^((dj+2)*2654435761))>>>0;
   if(hash%5>=3||BYWAYS.faced.includes(key+'>'+nkey)||NORTHWAYS.faced.includes(key+'>'+nkey)||NORTHWAYS.open.includes(key+'>'+nkey))continue;
   const bx=cx+di*C/2,bz=cz+dj*C/2,ax=dj!==0,side=key+'>'+nkey;blockedSides.add(side);
   const tileKey=Math.floor(bx/64)+','+Math.floor(bz/64);let list=buckets.get(tileKey);if(!list)buckets.set(tileKey,list=[]);list.push([bx,bz,ax]);
   addBox(bx,bz,ax?C/2:.06,ax?.06:C/2,'fence');
  }
 }
 for(const [tileKey,list] of buckets){
  const [tx2,tz2]=tileKey.split(',').map(Number);
  for(const [bx,bz,alongX] of list){
   const ends=alongX?[[bx-C/2,bz],[bx+C/2,bz]]:[[bx,bz-C/2],[bx,bz+C/2]];
   for(let k=0;k<=4;k++){const t=k/4,px=ends[0][0]+(ends[1][0]-ends[0][0])*t,pz=ends[0][1]+(ends[1][1]-ends[0][1])*t,py=height(px,pz);box(px,py-.05,pz,.14,1.05,.14,hex('9a8f78'));}
   for(const h of [.45,.85]){const [a,b]=ends;branch([a[0],height(a[0],a[1])+h,a[1]],[b[0],height(b[0],b[1])+h,b[1]],.035,hex('b3a78c'));}
  }
  sceneryBatch(tx2*64+32,tz2*64+32,48);
 }
}
// Small patches break up long uniform verges without filling every empty view.
// Their spacing follows the route; the road surface and sightlines stay clear.
let vergeIndex=0;
for(const points of [expeditionRoute,valleyRoute,easternRoute,saltRoute])for(let i=1;i<points.length;i++){
 const [ax,az]=points[i-1],[bx,bz]=points[i],length=Math.hypot(bx-ax,bz-az),pieces=Math.ceil(length/65);
 for(let j=0;j<pieces;j++){
  const t=(j+.5)/pieces,side=vergeIndex++%2?1:-1;
  const cx=ax+(bx-ax)*t-(bz-az)/length*side*13,cz=az+(bz-az)*t+(bx-ax)/length*side*13;
  for(let k=0;k<16;k++){
   const x=cx+rnd(-6,6),z=cz+rnd(-6,6),y=height(x,z);
   if(y<.4||routeDistance(x,z)<8)continue;
   const c=x>820?pal.purple:z<-300&&x<0?hex('b6b48a'):pal.olive,h=rnd(.35,.85);
   tri([x-.16,y,z],[x+.15,y+h,z+.16],[x+.16,y,z],c);
   tri([x,y,z-.16],[x+.15,y+h,z+.16],[x,y,z+.16],c);
   if(k%5===0)sphere(x+.15,y+h,z+.16,.11,.065,.11,pal.cream,5,3);
  }
  if(vergeIndex%3===0&&height(cx,cz)>.5&&routeDistance(cx,cz)>10){
   for(let k=0;k<3;k++)sphere(cx,height(cx,cz)+.15+k*.22,cz,.48-k*.12,.18,.35-k*.08,pal.stone,6,3);
  }
  sceneryBatch(cx,cz,24);
 }
}

// A few distant birds give the shore a living scale; no particle carpet or HUD.
const seabirds=[];
for(let i=0;i<5;i++){
 const x=3+i*2.2,y=i%2*.7,z=i*1.5;
 tri([x-1.8,y+.25,z],[x,y,z+.3],[x-.2,y,z-.15],pal.cream);
 tri([x+.2,y,z-.15],[x,y,z+.3],[x+1.8,y+.2,z],pal.cream);
}
const birdMesh=batch();
// D029: a silver ferry waits at the end of the landing jetty (grid travel only). It is scenery on the water: it takes no
// cell, prop or random number from the island. Its bow points west, so it is seen side-on from the landing.
const FERRY_BERTH=Object.freeze({i:0,j:1,x:7.6,z:43.3,r:6});
let ferry=null;
if(GRID_MODE){
 const hull=[hex('d8dfdc'),hex('c3cfce'),hex('b3c2c4')],brass=hex('d1aa6a'),L=6.2,ring=t=>{const w=1.22*Math.sin(Math.min(1,t*1.5+.03)*Math.PI/2)**.7*Math.min(1,(1.03-t)*4)**.5+.02,rise=.95+.5*(1-t)**2.4,keel=-.32+.62*(1-t)**3;return [[-w,rise],[-w*.88,.34],[0,keel],[w*.88,.34],[w,rise]].map(([z,y])=>[-L/2+L*t,y,z]);};
 let last=ring(0);for(let k=1;k<=14;k++){const next=ring(k/14);for(let q=0;q<4;q++)quad(last[q],next[q],next[q+1],last[q+1],hull[(q+k)%3]);for(const q of [0,4])branch(last[q],next[q],.05,brass);if(k>2&&k<14)quad([last[0][0],.46,last[0][2]*.86],[last[4][0],.46,last[4][2]*.86],[next[4][0],.46,next[4][2]*.86],[next[0][0],.46,next[0][2]*.86],hex(k%2?'a88f74':'b69d80'));last=next;}
 quad(last[0],last[1],last[3],last[4],hull[2]);
 for(const x of [-.6,.9])box(x,.74,0,.42,.1,1.9,hex('c8b18f'));
 branch([-2.35,.9,0],[-2.75,2.5,0],.05,brass);branch([-2.75,2.5,0],[-2.35,2.85,0],.05,brass);sphere(-2.3,2.58,0,.2,.26,.2,hex('ffe3ac'),9,6);
 cone(2.1,.5,0,.62,.62,.34,hex('9fb4b6'),14);for(let k=0;k<7;k++){const a=k/7*Math.PI*2;branch([2.1+Math.cos(a)*.6,.84,Math.sin(a)*.6],[2.1,1.72,0],.035,brass);}sphere(2.1,.86,0,.55,.8,.55,hex('bcd6d6'),14,8);
 ferry={...batch(),x:FERRY_BERTH.x,z:FERRY_BERTH.z,r:FERRY_BERTH.r,offset:[FERRY_BERTH.x,.02,FERRY_BERTH.z]};
}
// D030: and an old bonnet bus stands on a little timber stop by the sea, beside the long bridge. Like the ferry it is scenery
// only: it takes no cell, prop or random number, and the shallows it stands over were never walkable.
const BUS_STOP=Object.freeze({i:3,j:-1,x:32.4,z:23.9,y:1.02,r:7});
let bus=null;
if(GRID_MODE){
 const cream=hex('efe5cc'),mint=hex('7fb4a4'),deep=hex('5f9488'),wood=hex('a58f76'),post=hex('7d6e60'),glassy=hex('6d8f98'),warm=hex('ffe0a4'),ink=hex('3a444a'),T=BUS_STOP.y;
 for(let k=0;k<9;k++)box(-4.4+k*1.1,-.2,0,1.02,.2,6.6,k%2?wood:hex('b19b81'));
 for(const x of [-4.3,0,4.3])for(const z of [-2.9,2.9])branch([x,-.2,z],[x,-3.4,z],.16,post);
 // The bus itself stands three-quarters on, so its face and its side are both seen from the shore.
 const c=Math.cos(.62),n=Math.sin(.62),at=data.length;
 box(.55,.5,0,4.5,1.0,1.95,mint);box(.55,1.5,0,4.4,1.05,1.86,cream);box(.55,2.55,0,4.2,.2,1.7,cream);box(-2.35,.5,0,1.35,.78,1.5,mint);box(-2.35,1.28,0,1.2,.14,1.3,deep);box(.55,1.44,0,4.54,.09,1.98,deep);
 for(const z of [-.94,.94])for(let k=0;k<4;k++)box(-.95+k*1.02,1.68,z,.8,.66,.04,k===1||k===3?warm:glassy);
 box(-1.67,1.68,0,.04,.7,1.5,glassy);box(-1.69,2.44,0,.05,.2,.9,hex('f7efd9'));box(-3.1,.52,0,.12,.2,1.7,hex('cfd6d4'));box(2.86,.52,0,.12,.2,1.8,hex('cfd6d4'));
 for(const z of [-.52,.52])sphere(-3.04,.98,z,.1,.17,.17,warm,8,5);
 for(const x of [-2.2,1.75])for(const z of [-.93,.93])for(let k=0;k<10;k++){const a=k/10*Math.PI*2,b=(k+1)/10*Math.PI*2,w=z>0?.14:-.14,p=(g,r,q)=>[x+Math.cos(g)*r,.42+Math.sin(g)*r,z+q];quad(p(a,.42,-w),p(b,.42,-w),p(b,.42,w),p(a,.42,w),ink);tri(p(0,0,w),p(z>0?a:b,.42,w),p(z>0?b:a,.42,w),ink);tri(p(0,0,w*1.05),p(z>0?a:b,.17,w*1.05),p(z>0?b:a,.17,w*1.05),cream);}
 for(let k=at;k<data.length;k+=9){const x=data[k],z=data[k+2];data[k]=x*c+z*n+.7;data[k+2]=-x*n+z*c-.2;const u=data[k+3],v=data[k+5];if(Math.abs(u)+Math.abs(v)<=2){data[k+3]=u*c+v*n;data[k+5]=-u*n+v*c;}}
 // A round sign on a pole and a lamp for the evening.
 branch([-3.6,0,2.5],[-3.6,2.7,2.5],.05,hex('cfd6d4'));for(const f of [-1,1])for(let k=0;k<14;k++){const a=k/14*Math.PI*2,b=(k+1)/14*Math.PI*2,x=-3.6+f*.04,p=(g,r)=>[x,2.8+Math.sin(g)*r,2.5+Math.cos(g)*r];tri([x,2.8,2.5],p(f<0?a:b,.46),p(f<0?b:a,.46),mint);quad([x+f*.01,2.7,2.5-f*.34],[x+f*.01,2.7,2.5+f*.34],[x+f*.01,2.9,2.5+f*.34],[x+f*.01,2.9,2.5-f*.34],cream);}
 box(-3.4,0,-1.2,.5,.42,1.9,wood);sphere(-3.6,3.42,2.5,.13,.16,.13,warm,8,5);
 bus={...batch(),x:BUS_STOP.x,z:BUS_STOP.z,r:BUS_STOP.r,offset:[BUS_STOP.x,T,BUS_STOP.z]};
}
// D031: and a slim plank boat with one brown sail, moored in the shallows between the two. Scenery only, like them.
const SAIL_BERTH=Object.freeze({i:2,j:0,x:30.4,z:33.0,r:6});
let sail=null;
if(GRID_MODE){
 const wood=hex('b98d5f'),dark=hex('8d6646'),cloth=[hex('c0603f'),hex('d27c50')],red=hex('d8503c'),n=12,sec=k=>{const t=k/n*2-1,w=.80*Math.max(.03,1-Math.abs(t)**2.6),rise=.62*Math.abs(t)**3+(t<0?.34*t**4:0);return [[t*3.9,rise+.62,-w],[t*3.9,rise+.20,-w*.8],[t*3.9,rise*.72-.12,0],[t*3.9,rise+.20,w*.8],[t*3.9,rise+.62,w]];};
 for(let k=0;k<n;k++){const a=sec(k),b=sec(k+1);for(let q=0;q<4;q++){quad(a[q],b[q],b[q+1],a[q+1],q===0||q===3?wood:dark);quad(a[q+1],b[q+1],b[q],a[q],dark);}for(const q of [0,4])branch(a[q],b[q],.045,red);}
 for(const x of [-1.9,.1,1.8])box(x,.42,0,.32,.06,1.25,wood);
 branch([-.5,.2,0],[-.7,5.4,0],.07,dark);
 for(let r=0;r<7;r++){const y=1.25+r*.52,p=(u,h)=>[-.62+.05*u-(u-.2)*0,h+u*.30,(u*2.5-.45)*(1-.05*Math.abs(h-2.6))],bend=(u,h)=>{const q=p(u,h);q[0]+=.42*Math.sin(Math.max(0,u)*Math.PI);return q;};for(let e=0;e<4;e++){const u=e/4,v=(e+1)/4;quad(bend(u,y),bend(v,y),bend(v,y+.52),bend(u,y+.52),cloth[(r+e)%2]);quad(bend(u,y+.52),bend(v,y+.52),bend(v,y),bend(u,y),cloth[(r+e)%2]);}branch(bend(0,y),bend(1,y),.022,dark);}
 for(let k=0;k<7;k++)sphere(-2.55+.10*Math.cos(k*2.4),1.15+.05*k,.10*Math.sin(k*2.4),.07,.07,.07,hex(['e8503f','f08a35','f4c63c','58b45c','2f9fd8','4a5bc4','a566c8'][k]),7,5);
 sail={...batch(),x:SAIL_BERTH.x,z:SAIL_BERTH.z,r:SAIL_BERTH.r,offset:[SAIL_BERTH.x,.02,SAIL_BERTH.z]};
}
for(const [x,z,y] of [[-66,14,30],[-345,-330,65],[1105,-680,85]])seabirds.push({x,z,y,r:65,offset:new Float32Array(3)});
const RUN_SPEED=CRUISE_SPEED,GREETING_RADIUS=4.8;
const collisionWorld=new CollisionWorld(obstacles,{height,walkable,floor:onFloor});
const player=createMotionState(8,30,.25);player.y=height(8,30)+1.65;
// Grid cells are 3 m, centred on the landing; the walker faces north up the island.
let walker=GRID_MODE?new GridWalker(collisionWorld,{origin:GRID_ORIGIN,cell:CELL,heading:0,clearance:GRID_CLEARANCE,exempt:(i,j)=>roadCells.has(i+','+j)}):null;
if(walker){player.yaw=walker.yaw;player.y=walker.y;}
// D025: districts of 20 x 20 cells, as a dungeon has floors. Each border is a hedge, open only at gates: wherever a road
// crosses, and wherever else the ground beyond could not otherwise be reached. Watari keeps its own authored layout beyond
// its bridge, so no border runs through it. A hedge maze with a folk-art centrepiece stands in one district.
// The spit of sand in the north (D039) reaches into the strip of sea that counts as Watari; whoever walks there is still in the
// north, under its sky.
const WATARI_NORTH=GRID_ORIGIN[1]-20.5*CELL,watariHere=(x,z,current)=>GRID_MODE&&z<WATARI_NORTH?null:watariRegionAt(x,z,current);
const watariCells=new Map(),watariCell=(i,j)=>{const k=i+','+j;let v=watariCells.get(k);if(v===undefined){const [x,z]=cellCentre(i,j);v=!!watariHere(x,z);watariCells.set(k,v);}return v;};
const crossesArea=(i,j,ni,nj)=>areaKey(i,j)!==areaKey(ni,nj)&&!watariCell(i,j)&&!watariCell(ni,nj);
// The suspended dial. A small independent circuit on the slope east of the maze.
// Local coordinates run east and south. Paths are bidirectional even on the first visit.
const dialPaths=[
 [[2,4],[2,3],[1,3],[0,3],[0,2],[1,2],[1,1],[0,1],[0,0],[1,0],[2,0],[2,1]],
 [[2,4],[3,4],[3,3],[3,2],[3,1],[2,1]],
 [[2,1],[2,2]], [[0,3],[0,4],[1,4]],
 [[3,3],[4,3],[4,2],[4,1],[4,0],[3,0],[2,0]], [[4,3],[4,4]]
];
const dialWalls=new Set(),dialCell=([x,y])=>[x-16,y-25];
function layOutDial(){
 const open=new Set();
 const join=(edges,a,b)=>{edges.add(edgeKey(...a,...b));edges.add(edgeKey(...b,...a));};
 for(const path of dialPaths)for(let k=1;k<path.length;k++)join(open,dialCell(path[k-1]),dialCell(path[k]));
 join(open,[-14,-21],[-14,-20]);
 for(let i=-16;i<=-12;i++)for(let j=-25;j<=-21;j++)for(const [dx,dz] of HEADINGS){
  const next=[i+dx,j+dz];
  if(!open.has(edgeKey(i,j,...next)))join(dialWalls,[i,j],next);
 }
}
let areaGates=new Set(),mazeWalls=new Set(),maze=null,areaOrder=[];
const MAZE_W=7,MAZE_H=7;
if(GRID_MODE){
 const both=(a,b,c,d)=>walker.canStep(a,b,c,d)&&walker.canStep(c,d,a,b);
 // The maze: the nearest 7 x 7 block, inside one district and clear of its border, whose cells are all open ground (no road,
 // prop, place, islander or scene nearby) with every inner step free, and with open ground at the middle of its south and
 // north sides for the two entrances.
 const busy=(i,j)=>{const [x,z]=cellCentre(i,j),near=(px,pz,r)=>Math.hypot(px-x,pz-z)<r;return roadCells.has(i+','+j)||claimedCells.has(i+','+j)||watariCell(i,j)||landmarks.some(([,,lx,lz,r])=>near(lx,lz,Math.max(r,CELL*1.5)))||npcs.some(n=>near(n.x,n.z,CELL*2))||scenes.some(sc=>near(sc.x,sc.z,CELL*2));};
 const blockOk=(i0,j0)=>{
  const [ai,aj]=areaOf(i0,j0),[s0,t0]=areaStart(ai,aj);
  if(i0<s0+1||j0<t0+1||i0+MAZE_W>s0+AREA_SIZE-1||j0+MAZE_H>t0+AREA_SIZE-1)return false;
  for(let a=0;a<MAZE_W;a++)for(let b=0;b<MAZE_H;b++){const i=i0+a,j=j0+b;if(busy(i,j))return false;if(a+1<MAZE_W&&!both(i,j,i+1,j))return false;if(b+1<MAZE_H&&!both(i,j,i,j+1))return false;}
  const mid=i0+(MAZE_W>>1);return both(mid,j0+MAZE_H-1,mid,j0+MAZE_H)&&both(mid,j0,mid,j0-1)&&!busy(mid,j0+MAZE_H)&&!busy(mid,j0-1);
 };
 search:for(const [ai,aj] of [[0,-1],[-1,-1],[1,-1],[0,-2],[-1,-2],[1,-2],[0,0]]){
  const [s0,t0]=areaStart(ai,aj),spots=[];
  for(let j0=t0+1;j0+MAZE_H<=t0+AREA_SIZE-1;j0++)for(let i0=s0+1;i0+MAZE_W<=s0+AREA_SIZE-1;i0++)spots.push([i0,j0]);
  spots.sort((p,q)=>Math.hypot(p[0]+3,p[1]+3)-Math.hypot(q[0]+3,q[1]+3));
  for(const [i0,j0] of spots)if(blockOk(i0,j0)){maze={i0,j0};break search;}
 }
 if(maze){
  const {i0,j0}=maze,mid=i0+(MAZE_W>>1);mazeWalls=carveMaze(i0,j0,MAZE_W,MAZE_H,7349);
  const wall=(a,b,c,d)=>{mazeWalls.add(edgeKey(a,b,c,d));mazeWalls.add(edgeKey(c,d,a,b));};
  for(let a=0;a<MAZE_W;a++){if(i0+a!==mid)wall(i0+a,j0,i0+a,j0-1);if(i0+a!==mid)wall(i0+a,j0+MAZE_H-1,i0+a,j0+MAZE_H);}
  for(let b=0;b<MAZE_H;b++){wall(i0,j0+b,i0-1,j0+b);wall(i0+MAZE_W-1,j0+b,i0+MAZE_W,j0+b);}
 }
 walker.barrier=(i,j,ni,nj)=>mazeWalls.has(edgeKey(i,j,ni,nj));
 // Gates: every road crossing first, then only what keeps the rest reachable, each as near the middle of its border as the
 // ground allows.
 const roadGates=[];
 for(const k of roadCells){const [i,j]=k.split(',').map(Number);for(const [dx,dz] of HEADINGS){const ni=i+dx,nj=j+dz;if(roadCells.has(ni+','+nj)&&crossesArea(i,j,ni,nj)&&both(i,j,ni,nj))roadGates.push([i,j,ni,nj]);}}
 const middle=(i,j,ni,nj)=>{const [ai,aj]=areaOf(i,j),[bi,bj]=areaOf(ni,nj),[s0,t0]=areaStart(Math.max(ai,bi),Math.max(aj,bj));return Math.abs((ai!==bi?j-t0:i-s0)-(AREA_SIZE-1)/2);};
 const plan=planGates([0,0],both,crossesArea,middle,roadGates);
 areaGates=plan.gates;
 // One more on the beach, so that the way leads round the bay (D038). It comes last: the order of the districts stays.
 {const [a,b,c,d]=NORTHWAYS.gate;if(both(a,b,c,d)){areaGates.add(edgeKey(a,b,c,d));areaGates.add(edgeKey(c,d,a,b));}}
 // Plan district gates first, so the original route network and district order stay intact.
 layOutDial();
 walker.barrier=(i,j,ni,nj)=>dialWalls.has(edgeKey(i,j,ni,nj))||mazeWalls.has(edgeKey(i,j,ni,nj))||(crossesArea(i,j,ni,nj)&&!areaGates.has(edgeKey(i,j,ni,nj)));
 for(const k of plan.seen){const [i,j]=k.split(',').map(Number);if(watariCell(i,j))continue;const a=areaKey(i,j);if(!areaOrder.includes(a))areaOrder.push(a);}
 // Hedges along every closed border (and the maze walls) where both sides are dry ground; folk-painted gate arches at gates.
 const HEDGE=[hex('6d8c6a'),hex('78966f'),hex('668463'),hex('80a07a')],GATE=[hex('c9806e'),hex('6f8fb3'),hex('d1aa5a'),hex('8f7bb0'),hex('5f9a8a')];
 const buckets=new Map(),bucketOf=(x,z)=>{const key=Math.floor(x/64)+','+Math.floor(z/64);let b=buckets.get(key);if(!b){b=[];buckets.set(key,b);}return b;};
 const hedgeAt=(i,j,ni,nj,tall)=>{const [ax,az]=cellCentre(i,j),[bx,bz]=cellCentre(ni,nj),mx=(ax+bx)/2,mz=(az+bz)/2;if(!walkable(ax,az)||!walkable(bx,bz)||!walkable(mx,mz))return;bucketOf(mx,mz).push(['h',mx,mz,ax!==bx,tall,(i*7+j*13)&3]);};
 const seenEdge=new Set();
 for(const k of plan.seen){const [i,j]=k.split(',').map(Number);for(const [dx,dz] of HEADINGS){const ni=i+dx,nj=j+dz,e=edgeKey(Math.min(i,ni),Math.min(j,nj),Math.max(i,ni),Math.max(j,nj));if(seenEdge.has(e))continue;seenEdge.add(e);
  if(crossesArea(i,j,ni,nj)){if(areaGates.has(edgeKey(i,j,ni,nj))){const [ax,az]=cellCentre(i,j),[bx,bz]=cellCentre(ni,nj);bucketOf((ax+bx)/2,(az+bz)/2).push(['g',(ax+bx)/2,(az+bz)/2,ax!==bx,0,(areaOrder.indexOf(areaKey(ni,nj))+areaOrder.indexOf(areaKey(i,j))+GATE.length*4)%GATE.length]);}else hedgeAt(i,j,ni,nj,true);}
  else if(mazeWalls.has(edgeKey(i,j,ni,nj))||dialWalls.has(edgeKey(i,j,ni,nj)))hedgeAt(i,j,ni,nj,false);}}
 if(maze){const {i0,j0}=maze;for(let a=0;a<MAZE_W;a++)for(let b=0;b<MAZE_H;b++)for(const [dx,dz] of HEADINGS){const i=i0+a,j=j0+b,ni=i+dx,nj=j+dz,outside=ni<i0||nj<j0||ni>=i0+MAZE_W||nj>=j0+MAZE_H;if(outside&&mazeWalls.has(edgeKey(i,j,ni,nj))){const e=edgeKey(Math.min(i,ni),Math.min(j,nj),Math.max(i,ni),Math.max(j,nj));if(!seenEdge.has(e)){seenEdge.add(e);hedgeAt(i,j,ni,nj,false);}}}}
 for(const [key,items] of buckets){
  let cx=0,cz=0;
  for(const [kind,x,z,acrossX,tall,v] of items){
   cx+=x;cz+=z;
   // acrossX: the two cells differ in x, so the hedge or gate runs north to south along the shared side.
   const along=(t)=>acrossX?[x,z+t]:[x+t,z],H=tall?2.9:2.3;
   if(kind==='h'){
    for(const t of [-CELL/4,CELL/4]){const [px,pz]=along(t),y=height(px,pz);box(px,y-.4,pz,acrossX?.9:CELL/2+.06,H+.4,acrossX?CELL/2+.06:.9,HEDGE[(v+(t>0?1:0))&3]);sphere(px,y+H,pz,acrossX?.5:CELL/4,.32,acrossX?CELL/4:.5,HEDGE[(v+2)&3],7,3);}
    if(v===1){const [px,pz]=along(CELL*.18),y=height(px,pz);sphere(px+(acrossX?.48:0),y+H*.6,pz+(acrossX?0:.48),.12,.12,.12,pal.pink,5,3);}
   }else{
    // A gate: two painted posts on the border line, a lintel with a carved band, and a small lantern; the path between is clear.
    const col=GATE[v],y=height(x,z);
    for(const t of [-CELL*.43,CELL*.43]){const [px,pz]=along(t);box(px,height(px,pz)-.2,pz,.42,3.6,.42,col);box(px,height(px,pz)+3.25,pz,.56,.22,.56,pal.cream);}
    const [lx,lz]=along(0);box(lx,y+3.45,lz,acrossX?.5:CELL*.98,.32,acrossX?CELL*.98:.5,col);box(lx,y+3.77,lz,acrossX?.62:CELL*1.06,.14,acrossX?CELL*1.06:.62,pal.cream);
    for(const t of [-CELL*.2,0,CELL*.2]){const [px,pz]=along(t);sphere(px,y+3.6,pz,.12,.12,.12,t===0?pal.cream:GATE[(v+2)%GATE.length],6,3);}
    cone(lx,y+2.8,lz,.18,.12,.4,pal.cream,6);
   }
  }
  sceneryBatch(cx/items.length,cz/items.length,64);
 }
 // A porcelain dial with one missing arc. The offset amber bead changes sides on the way back.
 {
  const [x,z]=cellCentre(-14,-24),y=height(x,z)+4.55,ivory=hex('eee8d5'),ink=hex('73959d'),amber=hex('d59a73');
  const point=t=>[x+1.7*Math.cos(t),y+1.7*Math.sin(t),z-.19*Math.cos(t)];LIVE.dial={x,y,z,point,from:29*Math.PI/16+.07,to:2*Math.PI-.07};
  for(let k=0;k<29;k++)branch(point(k*Math.PI/16),point((k+1)*Math.PI/16),.089,k%8?ivory:ink);
  sphere(x+1.53,y-.56,z-.17,.21,.21,.21,amber,9,5);
  sphere(x,y,z,.28,.28,.28,ivory,9,5);
  // Paired marks on the return lane, off the lines between the centres of the walkable cells.
  for(const j of [-21,-22,-23,-24]){
   const [px,centre]=cellCentre(-13,j),sx=px+CELL*.37,pz=centre+CELL/2,sy=height(sx,pz);
   box(sx,sy-.12,pz,.26,1.29,.26,ivory);
   box(sx,sy+.86,pz,.29,.11,.29,ink);
   sphere(sx,sy+1.45,pz,.13,.13,.13,amber,7,4);
  }
  // Little porcelain inlays lead round the longer bend. Nothing blocks a step.
  for(const [a,b] of [...dialPaths[0], [2,5], [3,5], [4,5], [5,5]]){
   const [px,pz]=cellCentre(...dialCell([a,b]));
   for(let k=-1;k<=1;k++){
    const sx=px+k*.33,sz=pz+.24*Math.abs(k);
    cone(sx,height(sx,sz)-.08,sz,.15,.14,.13,k?ivory:ink,6);
   }
  }
  // A low crescent of flowers catches the turn at the lookout.
  for(let k=0;k<18;k++){
   const angle=k*.18,px=x+2.98*Math.cos(angle),pz=z+CELL+2.82*Math.sin(angle),py=height(px,pz);
   const top=py+.37+.16*Math.sin(k*4);
   box(px,py-.06,pz,.04,top-py+.06,.04,ink);
   sphere(px,top,pz,.12,.11,.12,k%3?ivory:pal.pink,5,3);
  }
  sceneryBatch(x,z,46);
 }
 // The maze's centrepiece: a carved, painted folk pillar where its four middle cells meet, ringed with flowers.
 if(maze){const {i0,j0}=maze,[ax,az]=cellCentre(i0+3,j0+3),x=ax+CELL/2,z=az+CELL/2,y=height(x,z);
  // Where its ways end: the cells with three hedges round them, and which way the last one lies.
  LIVE.maze={heart:{x,z},ends:[]};
  for(let a=0;a<MAZE_W;a++)for(let b=0;b<MAZE_H;b++){const i=i0+a,j=j0+b,open=HEADINGS.map(([dx,dz],h)=>mazeWalls.has(edgeKey(i,j,i+dx,j+dz))?-1:h).filter(h=>h>=0);if(open.length===1){const [cx,cz]=cellCentre(i,j);LIVE.maze.ends.push({x:cx,z:cz,h:(open[0]+2)%4,top:2.52});}}
  const bands=[hex('c9806e'),pal.cream,hex('6f8fb3'),hex('d1aa5a'),pal.cream,hex('8f7bb0')];
  bands.forEach((c,k)=>cone(x,y+k*.62,z,.38-k*.025,.36-k*.025,.62,c,8));
  sphere(x,y+bands.length*.62+.3,z,.42,.36,.42,hex('d1aa5a'),8,4);
  for(let k=0;k<4;k++){const a=k*Math.PI/2+.4;box(x+Math.cos(a)*.5,y+2.2,z+Math.sin(a)*.5,.5,.16,.16,k%2?hex('c9806e'):hex('6f8fb3'));}
  for(let k=0;k<14;k++){const a=k/14*Math.PI*2,r=.95;sphere(x+Math.cos(a)*r,height(x+Math.cos(a)*r,z+Math.sin(a)*r)+.12,z+Math.sin(a)*r,.13,.1,.13,k%3?pal.pink:pal.cream,5,3);}
  sceneryBatch(x,z,30);}
}
// The calm lets go (D050): what answers whoever stands still, on the first island (homeside.js) and further out (farside.js). It
// is added last, over a layout that is finished: nothing of it blocks a step or takes a random number.
const homeAnswers=GRID_MODE?createAnswers({cell:CELL,origin:GRID_ORIGIN}):null,movers=[];
if(homeAnswers){
 homeAnswers.who.reduced=reduced;
 const kit={answers:homeAnswers,made:build=>{const rest=data;data=[];build();const mesh=batch();data=rest;return mesh;},move:(mesh,x,y,z,r,range,place)=>movers.push({mesh,x,y,z,r,range,place}),
  ground:height,hex,tri,box,cone,sphere,branch,quad,C:CELL,centre:cellCentre,off:besideLane};
 const flat=([i,j])=>{const [x,z]=cellCentre(i,j);return [x,height(x,z),z];},cloisterRow=cellCentre(1,BYWAYS.columns),beam=height(1,cloisterRow[1])+4.7+1.02,lane=cellCentre(...BYWAYS.lane),bowl=cellCentre(...BYWAYS.bowl),lamps=lampsOf(GRID_ORIGIN),across=cellCentre(...NORTHWAYS.views[2]),named=name=>npcs.find(n=>n.name===name);
 buildHomeside({...kit,spots:{...LIVE,pond:START_LANDFORMS.pond,basin:[GLASSHOUSE[0],GLASSHOUSE[1]+CELL],prism:[HAMLET[0]+CELL,HAMLET[1]+CELL],sill:[lane[0]+CELL/2+.62,height(lane[0]+CELL/2+1.64,lane[1])+2.39,lane[1]+.3],
  strata:flat([-4.35,-10.5]),bowl:{x:bowl[0],z:bowl[1],low:3.86,rim:5.42,wide:4.3,prof:[[0,0],[.16,.004],[.34,.05],[.52,.16],[.68,.32],[.82,.54],[.93,.8],[1,1]]},mirror:POND,channel:[19,46,x=>-65.4+Math.sin(x*.25)*.45,[[36,.8],[26,.12],[39.5,.12]]],shells:[33,-55],
  columns:{middle:[.55,cloisterRow[1]],top:beam,heads:[-2.6,-1.4,-.1,1.2,2.5,3.7].map(x=>[x,beam+.09,cloisterRow[1]])},window:flat(BYWAYS.frames[2]),roots:flat(NORTHWAYS.roots),feet:NORTHWAYS.feet.map(([i,j])=>cellCentre(i,j)),stones:NORTHLAND.stones.way,hollow:cellCentre(...NORTHLAND.hollow.at),
  lamps:[lamps[0],lamps[2]].map(([x,y,z])=>[x+.12,y,z,...across]),basket:houseAt(GRID_ORIGIN,CELL,height),lookout:cellCentre(...NORTHWAYS.lookout)}});
 const seat=kind=>{const s=scenes.find(v=>v.kind===kind);return [s.x,s.z];},corner=(x,z,w,d)=>Math.max(...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>height(x+a*w/2,z+b*d/2)))+.15,taken=list=>list.filter(([x,z])=>watariTaken.has(x+','+z));
 const listener=named('石を聴くひと');
 buildFarside({...kit,spots:{...LIVE,listener:listener&&[listener.x,listener.z],paddies:[-224,-511],salt:[[557,-477],[589,-470],[562,-546],[604,-551],[626,-527]],reeds:[735,-403],sails:movingSails.filter(s=>!s.rate),light:[lx,ly+32.5,lz],room:[1075,-755],curtain:seat('window'),stars:seat('shells'),waiting:seat('shelter'),
  bridge:{from:WATARI_BRIDGE.minX,to:WATARI_BRIDGE.maxX-3.75,every:7.5,z:WATARI_BRIDGE.z,wide:WATARI_BRIDGE.halfWidth,top:watariDeckHeight},quay:taken([[105.5,22.5],[120.5,30]])[0],deepwood:[[16,-5],[16,-6],[16,-7],[17,-7],[18,-7],[18,-8],[18,-9],[18,-10],[18,-11]],redcut:[[18,-12],[19,-12],[20,-12],[20,-13],[20,-14],[21,-14],[22,-14],[23,-14]],upland:[195.5,-22.5],
  canal:taken([143,150.5,158,165.5,173].map(x=>[x,45])).map(([x,z])=>[x,corner(x,z,6,2.2)+.24,z]),shelves:taken([[195.5,37.5],[195.5,22.5],[203,22.5],[218,22.5],[218,45]]).map(([x,z])=>[x,corner(x,z,4.8,1.6)+3.32,z]),garden:[203,30],altar:[248,corner(248,0,5,5)+3.8,0],sky:[210.5,height(210.5,-105)+1.4,-112.5],cliff:[248,-60]}});
 for(const npc of npcs)npc.bow=homeAnswers.answer({x:npc.x,z:npc.z,near:CELL+1,far:CELL+4,up:.5,down:.5});
}
// Whoever walks on sand leaves a row of prints behind (D050). The oldest is taken up again for the newest.
const tracks=GRID_MODE?createTracks():null,PRINT=(()=>{const l=[],ring=(cx,cz,a,b)=>{for(let k=0;k<8;k++){const t=k/8*Math.PI*2,u=(k+1)/8*Math.PI*2;l.push([cx,cz],[cx+Math.cos(u)*a,cz+Math.sin(u)*b],[cx+Math.cos(t)*a,cz+Math.sin(t)*b]);}};ring(0,.05,.055,.10);ring(.006,-.10,.042,.05);return l;})();
const printData=new Float32Array(PRINT.length*9),printMesh=tracks?{buffer:gl.createBuffer(),count:PRINT.length*tracks.most}:null;
if(tracks){gl.bindBuffer(gl.ARRAY_BUFFER,printMesh.buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(printMesh.count*9),gl.DYNAMIC_DRAW);}
const softGround=(x,z)=>height(x,z)>.16&&surfaceAt(x,z)==='sand';
function layPrint(slot,x,z,dx,dz,foot){
 const c=terrainColor(x,z).map(v=>v*.86);if(onRoad(x,z))ROAD_COLOUR.forEach((v,i)=>c[i]=v*.86);
 PRINT.forEach(([u,v],k)=>{const s=u*foot,X=x-dz*s+dx*v,Z=z+dx*s+dz*v;printData.set([X,height(X,Z)+.022,Z,0,1,0,...c],k*9);});
 gl.bindBuffer(gl.ARRAY_BUFFER,printMesh.buffer);gl.bufferSubData(gl.ARRAY_BUFFER,slot*printData.byteLength,printData);
}
const camera={x:player.x,y:player.y,z:player.z,yaw:player.yaw};
let previous={...camera},accumulator=0;
function resetCameraHistory(){Object.assign(camera,{x:player.x,y:player.y,z:player.z,yaw:player.yaw});Object.assign(previous,camera);accumulator=0;}

// Fresh presses and taps queue up (at most three) so quick presses are never lost, even mid-step or on a busy frame.
let gridGesture=new GridGesture(),sideHeld=null,sideActed=false,sidePointer=null,pendingCommands=[],keyOrder=[],automapKey=null,automapShown=true;
// The same query as in the style sheet: too low for the upright picture (D034).
const tooLow=matchMedia('(orientation:landscape) and (max-height:479px)');let resting=false;
let started=false,paused=false,muted=false,contextLost=false,time=0,last=performance.now(),gestures=new GestureInput(),keys=new Set(),shownPlaces=new Set(),lastGreetingDistance=null;
const notices=new JourneyNotices(),seenScenes=new Set(),sceneDwell=new Map();
const placeNode=document.querySelector('#place'),greetingNode=document.querySelector('#greeting'),travelBook=document.querySelector('#travel-book');
let noticeContent=null,paintedNotice=null,previousMovement=false,stillFor=1;
// Every island has a pace of its own: how sharp a picture this machine can paint there in time (D042).
const homePace=createPace();let stageScale=1;
// The picture is upright on every screen, at most three wide to four high (D034); the style sheet keeps the same shape.
const FRAME=3/4;
// The lens goes by the shape of the picture on the screen, not by its pixels: those are whole numbers, and a view that moved a
// little whenever the sharpness changes would be seen (D042).
let pictureShape=FRAME;
function resize(){pictureShape=Math.min(innerWidth,innerHeight*FRAME)/innerHeight;const d=Math.min(devicePixelRatio||1,1.5)*stageScale,w=Math.round(Math.min(innerWidth,innerHeight*FRAME)*d),h=Math.round(innerHeight*d);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);}}addEventListener('resize',resize);resize();
// On the grid the eye would rest exactly on lines that the sea and the ground are cut along. A triangle with a corner exactly
// beside the eye has no place in the picture, and the renderer then smears it over up to half of it (D036). So the picture is
// taken from two centimetres beside the line. One is already enough; a few millimetres are not. The far islands need none of
// it: their ground is cut differently, and there the same shift would only roughen the paving.
const EYE_ASIDE=GRID_MODE?[.023,.019]:[0,0];
function vp(){const ex=camera.x+EYE_ASIDE[0],ez=camera.z+EYE_ASIDE[1];const k=zoomScale(),f=k/Math.tan(CAMERA_FOV*Math.PI/360),aspect=pictureShape,n=CAMERA_NEAR,far=2600,proj=[f/aspect,0,0,0,0,f,0,0,-viewAnchor[0]*(1-k),-(k*portraitShift()+viewAnchor[1]*(1-k)),(far+n)/(n-far),-1,0,0,2*far*n/(n-far),0];const c=Math.cos(camera.yaw),s=Math.sin(camera.yaw),view=[c,0,s,0,0,1,0,0,-s,0,c,0,-c*ex+s*ez,-camera.y,-s*ex-c*ez,1],out=new Float32Array(16);for(let j=0;j<4;j++)for(let i=0;i<4;i++){let v=0;for(let k=0;k<4;k++)v+=proj[k*4+i]*view[j*4+k];out[j*4+i]=v;}return out;}
const DRAW_ORIGIN=[0,0,0],CLOUD_SHADE=.15,WORLD_SCENERY_BOUNDS={x:0,z:-25,r:100},CAMERA_AXES=['x','y','z','yaw'];
let drawnVertices=0,drawCalls=0;const {face,visible}=createSight(CAMERA_FOV);
// Things that move when somebody stands still or comes near (D050). Whatever is drawn upright and as it was built takes the
// plain pose, which every other mesh relies upon.
const PLAIN_POSE=new Float32Array([1,0,0,0,1,0,0,0,1]);
function drawMovers(clock){
 let posed=false;
 for(const m of movers){
  if(!visible(m,m.range))continue;let bound=false;
  m.place(clock,(at,shape)=>{
   if(!bound){bound=true;gl.bindBuffer(gl.ARRAY_BUFFER,m.mesh.buffer);for(let i=0;i<3;i++){gl.enableVertexAttribArray(attrs[i]);gl.vertexAttribPointer(attrs[i],3,gl.FLOAT,false,36,i*12);}gl.uniform1f(loc.uYaw,0);gl.uniform1f(loc.uRoll,0);gl.uniform1f(loc.uWater,0);}
   posed=true;gl.uniform3fv(loc.uOffset,at);gl.uniformMatrix3fv(loc.uPose,false,shape);gl.drawArrays(gl.TRIANGLES,0,m.mesh.count);drawnVertices+=m.mesh.count;drawCalls++;
  });
 }
 if(posed)gl.uniformMatrix3fv(loc.uPose,false,PLAIN_POSE);
}
function draw(b,offset=DRAW_ORIGIN,yaw=0,water=0,roll=0){gl.bindBuffer(gl.ARRAY_BUFFER,b.buffer);for(let i=0;i<3;i++){gl.enableVertexAttribArray(attrs[i]);gl.vertexAttribPointer(attrs[i],3,gl.FLOAT,false,36,i*12);}gl.uniform3fv(loc.uOffset,offset);gl.uniform1f(loc.uYaw,yaw);gl.uniform1f(loc.uRoll,roll);gl.uniform1f(loc.uWater,water);gl.drawArrays(gl.TRIANGLES,0,b.count);drawnVertices+=b.count;drawCalls++;}
const sailAngle=sail=>(reduced?0:time*(sail.rate??.065)+(sail.more||0))+sail.phase;
function render(dt=0){
 // Before the picture, never after it: a canvas that changes its size is wiped clean.
 const pace=(stage?.pace||homePace).frame(dt);if(pace.scale!==stageScale){stageScale=pace.scale;resize();}
 face(camera,pictureShape);
 // The second island draws itself with its own shaders, from the same eye, lens and zoom.
 if(stage){
  const drawn=stage.render({x:camera.x,y:camera.y,z:camera.z,yaw:camera.yaw,zoom:zoomScale(),anchor:viewAnchor,shift:portraitShift(),tangent:Math.tan(CAMERA_FOV*Math.PI/360),aspect:pictureShape,mirror:pace.mirror},time,canvas.width,canvas.height);
  drawnVertices=drawn.vertices;drawCalls=drawn.calls;
  return;
 }
 drawnVertices=0;drawCalls=0;gl.disable(gl.DEPTH_TEST);gl.useProgram(skyProg);gl.bindBuffer(gl.ARRAY_BUFFER,skyBuf);const a=gl.getAttribLocation(skyProg,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 gl.uniform1f(skyLoc.yaw,camera.yaw);gl.uniform1f(skyLoc.aspect,pictureShape);gl.uniform1f(skyLoc.tanHalfFov,Math.tan(CAMERA_FOV*Math.PI/360));gl.uniform1f(skyLoc.skyShift,portraitShift());gl.uniform1f(skyLoc.skyZoom,zoomScale());gl.uniform2f(skyLoc.skyAnchor,viewAnchor[0],viewAnchor[1]);gl.uniform3fv(skyLoc.moonDirection,MOON_DIRECTION);gl.uniform3fv(skyLoc.skyLow,skyMood.low);gl.uniform3fv(skyLoc.skyHigh,skyMood.high);gl.uniform1f(skyLoc.skyStars,skyMood.stars);gl.uniform1f(skyLoc.uDusk,skyMood.dusk);gl.uniform3fv(skyLoc.uSun,sunAt(skyMood.sun,sunNow));gl.uniform1f(skyLoc.skyClouds,skyMood.clouds);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(prog);gl.uniformMatrix4fv(loc.uVP,false,vp());gl.uniformMatrix3fv(loc.uPose,false,PLAIN_POSE);gl.uniform3f(loc.uEye,camera.x,camera.y,camera.z);gl.uniform1f(loc.uTime,reduced?0:time);gl.uniform3fv(loc.uFog,skyMood.low);gl.uniform3fv(loc.uMoon,MOON_DIRECTION);gl.uniform3fv(loc.uZenith,skyMood.high);gl.uniform1f(loc.uDusk,skyMood.dusk);gl.uniform3fv(loc.uSun,sunNow);
 // The far snow ridge keeps its shape through a thinner haze; everything else uses the ordinary fog.
 // Before the cliff that haze lifts as the light turns, and the snow stands out in gold and rose.
 gl.uniform1f(loc.uShade,0);gl.uniform1f(loc.uFogScale,.32-.17*skyMood.glow);gl.uniform4f(loc.uSnow,...skyMood.snow,skyMood.glow);draw(mountains);gl.uniform4f(loc.uSnow,1,1,1,0);gl.uniform1f(loc.uFogScale,skyMood.fog);
 // The shadows of the clouds cross the land and the sea of grid travel (D036); the clouds themselves have none.
 if(GRID_MODE)gl.uniform1f(loc.uShade,CLOUD_SHADE);
 draw(distant);draw(sea,DRAW_ORIGIN,0,1);for(const chunk of terrainChunks)if(visible(chunk))draw(chunk);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-1,-1);for(const chunk of roadChunks)if(visible(chunk))draw(chunk);gl.disable(gl.POLYGON_OFFSET_FILL);draw(foam);
 if(visible(WORLD_SCENERY_BOUNDS,650))draw(world);
 for(const chunk of scenery){if(!visible(chunk))continue;if(chunk.decal){gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-2,-2);draw(chunk);gl.disable(gl.POLYGON_OFFSET_FILL);}else draw(chunk);}gl.uniform1f(loc.uShade,0);draw(clouds);if(GRID_MODE)gl.uniform1f(loc.uShade,CLOUD_SHADE);
 for(const sail of movingSails)if(visible(sail))draw(sail,sail.offset,0,0,sailAngle(sail));
 for(const h of hangings)if(visible(h,90))draw(h,h.offset,h.yaw,0,reduced?0:h.swing*(.07*Math.sin(time*1.15+h.phase)+.035*Math.sin(time*2.3+h.phase*2.1)));
 // Falling water repeats itself every period, so it can slide down for ever; with reduced motion it hangs still.
 for(const f of falls)if(visible(f,130)){f.offset[1]=f.top-(reduced?0:time*f.speed%f.period);draw(f,f.offset);}
 for(const flock of seabirds){
  if(!visible(flock,550))continue;
  const phase=reduced?0:time*.055;
  flock.offset[0]=flock.x+Math.sin(phase)*40;flock.offset[1]=flock.y+(reduced?0:Math.sin(phase*2)*2);flock.offset[2]=flock.z+Math.cos(phase)*30;
  draw(birdMesh,flock.offset,-phase,0,reduced?0:Math.sin(phase)*.15);
 }
 if(ferry&&visible(ferry,420)){ferry.offset[1]=reduced?.02:.02+.07*Math.sin(time*.9);draw(ferry,ferry.offset,reduced?0:.03*Math.sin(time*.31),0,reduced?0:.022*Math.sin(time*.7));}
 if(bus&&visible(bus,420))draw(bus,bus.offset);
 if(sail&&visible(sail,420)){sail.offset[1]=reduced?.02:.02+.06*Math.sin(time*.8+1);draw(sail,sail.offset,.62+(reduced?0:.035*Math.sin(time*.37)),0,reduced?0:.03*Math.sin(time*.62+2));}
 for(const npc of npcs){if(!visible(npc,420))continue;const bow=npc.bow&&npc.bow.go&&npc.bow.since<2.2?.26*Math.sin(npc.bow.since/2.2*Math.PI)**2:0;if(bow)gl.uniformMatrix3fv(loc.uPose,false,pose(0,bow));draw(npc.mesh,npc.offset,npc.angle);if(bow)gl.uniformMatrix3fv(loc.uPose,false,PLAIN_POSE);}
 if(tracks?.laid){gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-2,-2);draw(printMesh);gl.disable(gl.POLYGON_OFFSET_FILL);}
 drawMovers(reduced?0:time);
}

function showNotice(kind,key,title,words,duration){
 // Nothing is announced out in the mist: it would go unread, and would hold back the words that wait on the shore.
 if(crossing||!notices.show(kind,key,time,duration))return false;
 noticeContent={kind,key,title,words};return true;
}
function paintNotices(){
 const active=notices.current(time),identity=active?active.kind+':'+active.key:null;
 if(identity===paintedNotice)return;
 paintedNotice=identity;
 const isPlace=active?.kind==='place',isWords=!!active&&!isPlace;
 placeNode.style.opacity=isPlace?1:0;placeNode.setAttribute('aria-hidden',String(!isPlace));
 greetingNode.style.opacity=isWords?1:0;greetingNode.setAttribute('aria-hidden',String(!isWords));
 if(!active)return;
 if(isPlace){document.querySelector('#place-jp').textContent=noticeContent.title;document.querySelector('#place-en').textContent=noticeContent.words;}
 else{document.querySelector('#speaker').textContent=noticeContent.title;document.querySelector('#words').textContent=noticeContent.words;}
}
const announcedPlaces=new Set();
// Regions (Issue #21): the sky and fog drift toward each place's colours, and its own music crossfades in.
// D025: in grid travel each district has one piece and one sky, so crossing a gate changes the whole mood at once. The first
// island is the first district and keeps the shore. A district holding a named place of the wider island takes that place's
// music, sky and name; the others take the remaining pieces in the order they are reached. Watari keeps its own regions.
const areaRegions=new Map();
if(GRID_MODE){
 const used=new Set(['shore']),sources=[...HOME_REGIONS,...FAR_REGIONS,FAR_ROAD],named=new Map();
 for(const r of FAR_REGIONS){const [i,j]=cellIndex(r.x,r.z),k=areaKey(i,j);if(!named.has(k))named.set(k,r);}
 const pool=[...FAR_REGIONS.map(r=>r.track),FAR_ROAD.track,...HOME_REGIONS.map(r=>r.track)].filter((t,n,a)=>a.indexOf(t)===n);
 // Districts without a named place take these original names, in the order they are reached.
 const DISTRICT_NAMES=['草笛の原','白い垣根の里','古い石垣の野','風見の小径','鈴蘭の窪地','灯りの並木','花冠の丘','織り布の村はずれ','木靴の道','はぐれ羊の原','糸杉の囲い','月見の段','苔の回廊','藍染めの野','麦わらの迷い道','鳥笛の林','砂糖菓子の丘','彩り石の庭','旅芸人の広場','時計草の垣','雲母の原','小人の柵','蜂蜜色の野','提灯の小径','万華鏡の野','羽根飾りの丘','紙風船の原','刺繍の小道','貝殻笛の浜','木彫りの並び','星草の囲い','綿毛の段','焼き物の里','風鈴の坂','麻糸の野','葡萄棚の路','鳩笛の原','色硝子の垣','麦星の丘','夢見草の野','銀鈴の小径','藁人形の畑','古時計の庭','花模様の坂'];
 const count=new Map(),trackOf=new Map(),nearKeys=k=>{const [a,b]=k.split(',').map(Number);return [[a+1,b],[a-1,b],[a,b+1],[a,b-1]].map(([x,y])=>x+','+y);};
 let unnamed=0;
 areaOrder.forEach((key,n)=>{
  if(key==='0,0'){areaRegions.set(key,SHORE_REGION);trackOf.set(key,'shore');return;}
  const place=named.has(key)?named.get(key).name:DISTRICT_NAMES[unnamed++%DISTRICT_NAMES.length];
  // No two neighbouring districts play the same piece, so crossing a gate always changes it: neighbours already given a
  // piece, and named neighbours still waiting for theirs, are avoided. A named place keeps its own piece unless a neighbour
  // already plays it (several named places once shared one); otherwise the first unused piece, else the least used.
  const near=new Set(nearKeys(key).map(k=>trackOf.get(k)||named.get(k)?.track).filter(Boolean));
  let track=named.get(key)?.track;
  if(!track||nearKeys(key).some(k=>trackOf.get(k)===track)){const open=pool.filter(t=>!near.has(t));track=open.find(t=>!used.has(t))||open.sort((a,b)=>(count.get(a)||0)-(count.get(b)||0))[0]||pool[n%pool.length];}
  used.add(track);trackOf.set(key,track);count.set(track,(count.get(track)||0)+1);
  const src=named.get(key)||sources.find(r=>r.track===track);
  areaRegions.set(key,{id:'area:'+key,area:n+1,name:'第'+(n+1)+'区　'+place,en:'AREA '+(n+1)+(named.has(key)?' · '+src.en:''),track,sky:src.sky});
 });
}
const areaRegionAt=(x,z)=>{const [i,j]=cellIndex(x,z);return areaRegions.get(areaKey(i,j))||SHORE_REGION;};
const evening=eveningAt(GRID_ORIGIN,CELL),cliff=cliffAt(GRID_ORIGIN,CELL),sunNow=new Float32Array(3);
// How far the hour has gone on the cliff, 0 to 1. It runs only while one is there, and nobody writes it down.
let cliffHour=0;
const regionTracker=new RegionTracker(GRID_MODE?.45:.7,GRID_MODE?(x,z,current)=>watariHere(x,z,current)||areaRegionAt(x,z):undefined),skyMood={low:new Float32Array(SHORE_REGION.sky[0]),high:new Float32Array(SHORE_REGION.sky[1]),fog:1,stars:0,clouds:0,dusk:0,sun:CLIFF.hours[0][4],glow:0,snow:[1,1,1]},announcedRegions=new Set();
let music=null;
function announceRegion(region){if(!announcedRegions.has(region.id)&&showNotice('place','region:'+region.id,region.name,region.en,FEEL.words.place))announcedRegions.add(region.id);}
function updateRegion(dt){
 if(stage){
  const entered=stage.updateRegion(player.x,player.z,dt);
  if(entered&&!crossing)music?.play(entered.track);
  if(entered)announceRegion(entered);
  music?.tick();return;
 }
 const entered=regionTracker.update(player.x,player.z,dt),region=regionTracker.current;
 if(entered){music?.play(region.track);if(entered!==SHORE_REGION&&!entered.quiet&&!announcedRegions.has(entered.id)&&showNotice('place','region:'+entered.id,entered.name,entered.en,FEEL.words.place))announcedRegions.add(entered.id);}
 const k=1-Math.exp(-dt*FEEL.air.home);
 // At the water's edge of the northern bay it is always evening (D040), and nowhere else: it comes and goes with one's steps.
 // On the cliff before the snow the hour goes on while one stays (D041). With reduced motion it rests in the gold.
 const home=GRID_MODE&&!region.id.startsWith('watari'),bay=home?evening(player.x,player.z):0,high=home?cliff(player.x,player.z):0;
 cliffHour=high===0?0:reduced?CLIFF.rest:Math.min(1,cliffHour+dt/FEEL.air.cliff);
 const want=skyOver(region.sky,bay,high,cliffHour);
 for(let i=0;i<3;i++){skyMood.low[i]+=(want.low[i]-skyMood.low[i])*k;skyMood.high[i]+=(want.high[i]-skyMood.high[i])*k;skyMood.snow[i]+=(want.snow[i]-skyMood.snow[i])*k;}
 // The sun is set in its place while nobody can see it, and an evening that fades away takes its sun with it, where it stood.
 if(want.dusk>0)skyMood.sun=skyMood.dusk===0?want.sun:skyMood.sun+(want.sun-skyMood.sun)*k;
 for(const n of ['dusk','glow']){skyMood[n]+=(want[n]-skyMood[n])*k;if(want[n]===0&&skyMood[n]<.002)skyMood[n]=0;}
 skyMood.fog+=((region.fogScale??1)-skyMood.fog)*k;skyMood.stars+=((region.stars??0)-skyMood.stars)*k;skyMood.clouds+=((region.id.startsWith('watari')?1:0)-skyMood.clouds)*k;
 music?.tick();
}
function inputHeld(){return GRID_MODE?gridGesture.held||!!sideHeld||keys.size>0:gestures.held||keys.size>0;}
// The newest held key wins; a held slide repeats; a buffered press (key or tap) is never lost while a step plays.
function heldCommand(){
 if(gridGesture.held&&gridGesture.command)return gridGesture.available();
 if(sideHeld)return sideHeld;
 for(let i=keyOrder.length-1;i>=0;i--){const c=keyCommand(keyOrder[i]);if(c)return c;}
 return null;
}
const compassNode=document.querySelector('#compass');let compassTurn=null;
let lookYaw=0,activeCommand=null,bumpedCommand=null,bumpedAt=null,busyAt=-9;
function gridUpdate(dt){
 if(walker.action)busyAt=time;
 // A finger that rests arms the held mode (a tap of vibration says so where supported) and sets the zoom's centre on the spot
 // under it (D024): the scene magnifies around it.
 if(gridGesture.held&&!gridGesture.armed&&gridGesture.arm(performance.now()/1000,0,gridGesture.rest.pictures)){const r=canvas.getBoundingClientRect();zoomAnchor[0]=clamp((gridGesture.x-r.left)/Math.max(1,r.width)*2-1,-1,1);zoomAnchor[1]=clamp(1-(gridGesture.origin.y-r.top)/Math.max(1,r.height)*2,-1,1);holdClick();}
 // Looking around (D016/D017/D021): from the press-in the view zooms in a little on the pressed spot; sliding sideways moves
 // the eyes from there, easing into 45 degrees either way, and only the eyes: the heading never
 // changes by looking; a flick turns. Letting go settles the view gently back on the heading.
 const looking=gridGesture.glancing;
 lookYaw+=(-gridGesture.look*Math.PI/2-lookYaw)*(1-Math.exp(-dt*(looking?FEEL.look.follow:FEEL.look.back)));
 // Settled means settled: the easing would otherwise creep toward zero forever.
 if(!looking&&Math.abs(lookYaw)<1e-4)lookYaw=0;
 // Only a press-in leans into the distance (D049), and eases back out when the finger lifts.
 updateZoom(dt,gridGesture.zooming);
 const held=heldCommand();if(!gridGesture.held)strides=0;
 // Letting go (or changing direction) mid-step slows to a stop on the cell being entered.
 if(held!==activeCommand)walker.easeOut();
 walker.update(dt);
 // A flick or key press for another turn, made while the last part of a turn is still settling, chains straight on
 // (D022): no waiting for the landing and the pause, and the view carries on from where it is. Held keys keep the pause.
 {const a=walker.action;if(a&&a.kind==='turn'){const fresh=pendingCommands[0]||null,g=gridGesture.held?gridGesture.available():null,next=fresh&&TURN_COMMANDS.has(fresh)?fresh:g&&TURN_COMMANDS.has(g)?g:null;
  if(next&&walker.command(next,{look:lookYaw,chain:true})==='turn'){if(next===fresh)pendingCommands.shift();else gridGesture.take(next);lookYaw=0;activeCommand=next;}}}
 // The next command: at once when nothing is playing, and during the last part of what is, where the two can overlap (D042).
 if(!walker.action||walker.blends(pendingCommands[0]||held)){
  const fresh=pendingCommands[0]||null,command=fresh||held;
  // A fresh press that arrives during the short pause after a turn waits for it, rather than being dropped.
  if(!(command&&TURN_COMMANDS.has(command)&&walker.cooldown>0)){if(fresh)pendingCommands.shift();activeCommand=command;}
  // Holding against a wall bumps once, not over and over: a repeated nudge reads as camera shake.
  // A fresh press, a turn or a new direction may bump again.
  const where=walker.i+','+walker.j+','+walker.heading;
  if(command&&!(TURN_COMMANDS.has(command)&&walker.cooldown>0)&&!(command===bumpedCommand&&where===bumpedAt&&!fresh)){
   // Touch walks deliberately (D016): every touch step, and the side-step buttons, is one eased cell with a short rest,
   // so holding on walks cell by cell rather than gliding. Flicked turns and steps back act once per slide.
   const fromGesture=!fresh&&gridGesture.held&&command===gridGesture.available(),fromSide=!fresh&&!fromGesture&&sideHeld===command;
   // The far islands are places to run through (D029): there a held upward flick breaks into a run after a few walked cells.
   const run=!!stage&&fromGesture&&command==='forward'&&strides>=FEEL.walk.runAfter;
   const slow=(fromGesture||fromSide)&&!TURN_COMMANDS.has(command)&&!run;
   // The short rest spaces out a walk that is held on; a new flick is a new wish and need not wait for it.
   if(slow&&strides===0&&fromGesture)walker.rest=0;
   // A turn starts from where the glance already is, and the glance hands over to it, so the view never jumps.
   const result=walker.command(command,{quick:keys.has('ShiftLeft')||keys.has('ShiftRight'),slow,run,look:TURN_COMMANDS.has(command)?lookYaw:0,hold:command===held&&!slow&&!(fromGesture&&ONE_SHOT.has(command))});
   if(result==='turn')lookYaw=0;
   const newFlick=fromGesture&&strides===0;
   if(result)strides=result==='step'&&fromGesture&&command==='forward'?strides+1:0;
   if(result&&!fresh&&gridGesture.held)gridGesture.take(command);
   if(result&&fromSide)sideActed=true;
   if(result==='step'){const [x,z]=walker.center(walker.i,walker.j);footstep(surfaceAt(x,z),CELL/FEEL.walk.glide);}
   // Boarding is a choice: a new press or flick does it at once, while a walk held on into the boat only stops there.
   if(result==='blocked'&&command==='forward'&&(fresh||newFlick||berthReady>.35)&&berthAhead())cross(berthAhead());
   if(result==='blocked'&&stage)hintShut(command);
   if(result==='blocked'){bumpedCommand=command;bumpedAt=where;}else if(result){bumpedCommand=null;}
  }
  if(!held&&!fresh)bumpedCommand=null;
 }
 player.x=walker.x;player.z=walker.z;player.y=walker.y;player.yaw=walker.yaw+lookYaw;
 if(stage)touchCell();
 {const turn=Math.round(player.yaw*180/Math.PI*2)/2;if(turn!==compassTurn){compassTurn=turn;compassNode.style.transform='rotate('+turn+'deg)';}}player.travelled=walker.travelled;player.actualSpeed=walker.speed;
 drawAutomap();
}
// D031: on the island of the dawn flower the heart of each place hands over a thread, and every knot of that colour comes
// undone. It happens on arriving, whichever way one came; a closed way only says in a word what it is waiting for.
let found=0,touched=null,shutSaid=null,shutAt=-1e9;
function touchCell(){
 const at=walker.i+','+walker.j;if(at===touched)return;const [x,z]=walker.center(walker.i,walker.j);if(Math.hypot(walker.x-x,walker.z-z)>1.6)return;
 touched=at;const goal=stage.touch(walker.i,walker.j);if(!goal)return;
 found++;notices.clear();showNotice('scene','found:'+goal.id,goal.title,goal.words,readingSeconds(goal.words)+1);seenScenes.add('found:'+goal.id);foundSound(goal.sound,stage.progress?.found||0);automapKey=null;
}
function hintShut(command){
 const turn={forward:0,strafeRight:1,back:2,strafeLeft:3}[command];if(turn===undefined)return;
 const [dx,dz]=HEADINGS[(walker.heading+turn)%4],shut=stage.shutAt(walker.i+dx,walker.j+dz);if(!shut||shut.id===shutSaid&&time-shutAt<9)return;
 // The walker asked, so the answer goes before whatever the landscape was saying; only a find is left to finish.
 const said=notices.current(time);if(said&&!String(said.key).startsWith('found:'))notices.clear();
 if(showNotice('scene','shut:'+shut.id,shut.title,shut.words,4.2)){shutSaid=shut.id;shutAt=time;}
}
// D029, D030: the far islands. Facing a ferry or the old bus shows where it goes; one more step forward boards it. Their
// scenery, music and shaders are fetched and built only then, behind a bank of mist, so the first island starts as before.
// Each island's words and files are in the register (islands.js); what stands here is only where its ride waits.
const loadIsland=id=>import('./'+id+'.js'+new URL(import.meta.url).search);
const STAGES=Object.fromEntries(ISLANDS.map(island=>[island.id,island]));
const RIDES={ferry:{berth:FERRY_BERTH,back:[0,0],mark:drawBoat},bus:{berth:BUS_STOP,back:[BUS_STOP.i-1,BUS_STOP.j],mark:drawBus},sail:{berth:SAIL_BERTH,back:[SAIL_BERTH.i-1,SAIL_BERTH.j],mark:drawSail}};
const homeWalker=walker,crossingNode=document.querySelector('#crossing'),BERTH_WORDS=Object.assign({},...ISLANDS.map(island=>island.board));
const CROSSING_WORDS=Object.assign({island:['凪の島へ','NAGI']},...ISLANDS.map(island=>island.crossing));
const BERTHS=new Map(ISLANDS.map(({id,by})=>[RIDES[by].berth.i+','+RIDES[by].berth.j,id])),built={},fetched={};
let stage=null,crossing=null,berthReady=0,berthHinted=null,ashore=0,strides=0;
const berthAt=(i,j)=>stage?stage.berthAt(i,j):BERTHS.get(i+','+j)||null;
function berthAhead(){const [dx,dz]=HEADINGS[walker.heading];return berthAt(walker.i+dx,walker.j+dz);}
function watchBerths(dt){
 // The pier ends in the view of the bridge; once its name has faded, a word about where the way goes on.
 if(ashore>0){ashore-=dt;if(ashore<=0&&stage&&walker.steps===0&&walker.turns===0)showNotice('scene',stage.id+':ashore',...STAGES[stage.id].ashore,5.5);}
 const kind=walker.action?.kind,to=crossing||kind==='turn'||kind==='step'?null:berthAhead();
 if(!to){berthReady=0;berthHinted=null;return;}
 berthReady+=dt;if(!stage)fetchStage(to).catch(()=>{});
 if(berthHinted!==to&&berthReady>.25&&showNotice('scene','berth:'+to,...BERTH_WORDS[stage?stage.id+'>'+to:to],4.5))berthHinted=to;
}
function fetchStage(id){return fetched[id]||=loadIsland(id).catch(error=>{fetched[id]=null;throw error;});}
async function openStage(id){
 const module=await fetchStage(id);
 // Two frames, so the mist and its words are on the screen before the long build.
 await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
 if(!built[id]){built[id]=module[STAGES[id].create]({gl,reduced,GridWalker,visible});music?.add(built[id].tracks);}
 return built[id];
}
function goAshore(next,to){
 const from=stage?.id;homeAnswers?.forget();tracks?.forget();stage=next;const pace=stage?.pace||homePace;pace.arrive();stageScale=pace.scale;resize();
 document.body.classList.toggle('far-island',!!stage);
 if(stage)walker=stage.arrive(to);
 else{
  // Off the ferry at the landing, off the bus on the grass beside its stop, or off the little sail on the shore by it.
  const [i,j]=RIDES[STAGES[from]?.by]?.back||[0,0];
  walker=homeWalker;Object.assign(walker,{i,j,heading:0,action:null,tail:null,carry:null,cooldown:0,rest:0,speed:0,yaw:0});[walker.x,walker.z]=walker.center(i,j);walker.y=walker.eyeHeight(walker.x,walker.z);
  regionTracker.current=SHORE_REGION;regionTracker.candidate=null;skyMood.low.set(SHORE_REGION.sky[0]);skyMood.high.set(SHORE_REGION.sky[1]);skyMood.fog=1;skyMood.stars=skyMood.clouds=skyMood.dusk=skyMood.glow=0;
 }
 touched=walker.i+','+walker.j;activeCommand=bumpedCommand=bumpedAt=null;pendingCommands=[];lookYaw=0;zoomLevel=zoomSpeed=0;viewFov=CAMERA_FOV;busyAt=-9;berthReady=0;berthHinted=null;automapKey=null;
 Object.assign(player,{x:walker.x,y:walker.y,z:walker.z,yaw:walker.yaw});resetCameraHistory();
}
async function cross(to){
 if(crossing||!walker||contextLost)return;
 crossing=to;resetInput();notices.clear();paintNotices();music?.rest();
 const [title,en]=CROSSING_WORDS[to],pause=ms=>new Promise(done=>setTimeout(done,ms)),since=performance.now();
 crossingNode.querySelector('b').textContent=title;crossingNode.querySelector('small').textContent=en;{const by=STAGES[STAGES[to]?to:stage?.id]?.by;for(const kind of Object.keys(RIDES))crossingNode.classList.toggle('by-'+kind,by===kind);}crossingNode.hidden=false;void crossingNode.offsetWidth;crossingNode.classList.add('misty');
 let failed=false;
 try{
  await pause(reduced?200:950);
  const next=to==='island'?null:STAGES[to]?await openStage(to):stage;
  if(!contextLost)goAshore(next,STAGES[to]?'first':to);
 }catch(error){failed=true;console.warn('No crossing to '+to+' today.',error);}
 // The words stay long enough to be read, however quick the crossing was.
 await pause(Math.max(0,2100-(performance.now()-since)));
 last=performance.now();crossingNode.classList.remove('misty');crossing=null;restWhenLow();
 if(contextLost)return;
 const region=stage?stage.region:regionTracker.current;music?.play(region.track);
 if(failed)showNotice('scene','berth:rest',...(STAGES[to]||STAGES[stage?.id]||STAGES.bay).fails,4.5);
 else if(stage){announcedRegions.delete(region.id);announceRegion(region);if(STAGES[to])ashore=5.2;}
 setTimeout(()=>{if(!crossing)crossingNode.hidden=true;},reduced?0:1300);
}
function update(dt){
 if(GRID_MODE)gridUpdate(dt);
 else{
  const input=readMovementInput(gestures.held?gestures.value:null,keys);
  stepMotion(player,input,dt,collisionWorld);
  updateFootsteps(player.travelled,dt);
 }
 updateRegion(dt);updateNearSounds(dt);{const answers=stage?stage.answers:homeAnswers;if(answers)hearAnswers(answers,dt);if(!stage)tracks?.walk(player.x,player.z,softGround,layPrint);}
 if(walker)watchBerths(dt);
 for(const npc of stage?stage.npcs:npcs){
  const dist=Math.hypot(player.x-npc.x,player.z-npc.z);
  if(dist>14){npc.encounter=false;continue;}
  const target=Math.atan2(player.x-npc.x,player.z-npc.z),diff=Math.atan2(Math.sin(target-npc.angle),Math.cos(target-npc.angle));
  npc.angle+=diff*(1-Math.exp(-dt*1.5));
  const words=npc.lines[npc.index%npc.lines.length];
  if(dist<(GRID_MODE?Math.max(GREETING_RADIUS,CELL+.8):GREETING_RADIUS)&&!npc.encounter&&time-npc.last>23&&showNotice('greeting',npc.name,npc.name,words,readingSeconds(words))){
   lastGreetingDistance=dist;npc.last=time;npc.encounter=true;npc.index++;chime();
  }
 }
 for(const [name,en,x,z,r] of stage?stage.places:landmarks){
  // On the grid a place is announced from any cell that touches it, even a small one.
  if(Math.hypot(player.x-x,player.z-z)>=(GRID_MODE?Math.max(r,CELL*.8):r))continue;
  shownPlaces.add(name);
  if(!announcedPlaces.has(name)&&showNotice('place',name,name,en,FEEL.words.place))announcedPlaces.add(name);
 }
 for(const scene of stage?stage.scenes:scenes){
  if(seenScenes.has(scene.id))continue;
  const dx=scene.x-player.x,dz=scene.z-player.z,dist=Math.hypot(dx,dz);
  const facing=(-Math.sin(player.yaw)*dx-Math.cos(player.yaw)*dz)/Math.max(dist,.01);
  if(dist<scene.radius&&facing>.45&&player.actualSpeed<.5&&!inputHeld()&&!(walker&&walker.action)){
   const dwell=(sceneDwell.get(scene.id)||0)+dt;sceneDwell.set(scene.id,dwell);
   if(dwell>FEEL.words.still&&showNotice('scene',scene.id,scene.name,scene.words,readingSeconds(scene.words)))seenScenes.add(scene.id);
  }else sceneDwell.delete(scene.id);
 }
 // The quiet travelling state lingers 0.8 s, so the travel-book button does not blink between single steps.
 stillFor=player.actualSpeed>1?0:stillFor+dt;
 const moving=stillFor<.8;
 if(moving!==previousMovement){previousMovement=moving;document.body.classList.toggle('travelling',moving);}
 paintNotices();
}
function frame(now){
 // Nothing can be drawn after a lost context, so the simulation stops with it.
 if(contextLost)return;
 const dt=clamp((now-last)/1000,0,1/15);last=now;if(GRID_MODE)gridGesture.painted();
 if(started&&!paused){accumulator+=dt;const step=1/60;while(accumulator>=step){previous.x=player.x;previous.y=player.y;previous.z=player.z;previous.yaw=player.yaw;time+=step;update(step);accumulator-=step;}
  // A yaw that moved by more than half a turn in one step is a reset, never a motion to interpolate through.
  if(Math.abs(player.yaw-previous.yaw)>Math.PI)previous.yaw=player.yaw;
  const alpha=accumulator/step;for(const k of CAMERA_AXES)camera[k]=previous[k]+(player[k]-previous[k])*alpha;
 }else if(!started){time+=dt;resetCameraHistory();}
 if(!tooLow.matches)render(dt);requestAnimationFrame(frame);
}requestAnimationFrame(frame);

// Grid mode: input is cleared, and a step already under way lands on its cell (at most 0.21 s); nothing repeats.
function stopMovement(){if(GRID_MODE){pendingCommands=[];keyOrder=[];sideHeld=null;sidePointer=null;for(const b of document.querySelectorAll('.side-step'))b.classList.remove('pressed');return;}resetMotion(player);resetCameraHistory();footDistance=0;feetMoving=false;}
function settleInput(){
 if(GRID_MODE)return;
 const i=readMovementInput(gestures.held?gestures.value:null,keys);
 if(!i.turn)player.yawRate=0;
 if(!i.forward&&!i.strafe){player.localForward=player.localSide=player.vx=player.vz=player.actualSpeed=player.travelled=player.blockedFor=player.runSeconds=player.surge=0;resetCameraHistory();footDistance=0;feetMoving=false;}
}
// The small button that lies within a thumb's error of this spot, or nothing.
// The map is large enough to be hit, and nobody wants it unfolded by a step taken just above it.
let missed=null;const barControls=['#side-left','#open-book','#step-back','#side-right'].map(id=>document.querySelector(id));
function nearControl(x,y){
 let best=null,least=FEEL.touch.near;
 for(const b of barControls){const r=b.getBoundingClientRect();if(!r.width)continue;const d=Math.hypot(Math.max(r.left-x,0,x-r.right),Math.max(r.top-y,0,y-r.bottom));if(d<=least){least=d;best=b;}}
 return best;
}
function releaseCapture(id){if(id!==null&&canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);}
canvas.addEventListener('pointerdown',e=>{
 if(!started||paused||contextLost||crossing)return;
 if(GRID_MODE){
  // A tap that just misses a button was meant for the button (D049): it neither walks nor zooms. A flick from there is a flick.
  const near=e.pointerType==='touch'?nearControl(e.clientX,e.clientY):null;
  if(!gridGesture.begin(e,canvas.getBoundingClientRect(),e.timeStamp/1000,time-busyAt<.8?FEEL.look.patience:0,!!near))return;
  missed=near;
  e.preventDefault();canvas.setPointerCapture(e.pointerId);canvas.focus({preventScroll:true});resumeAudio();return;
 }
 const old=gestures.id,claimed=gestures.begin(e,canvas.getBoundingClientRect());
 if(old!==null&&!gestures.held){stopMovement();releaseCapture(old);}
 if(!claimed)return;
 e.preventDefault();canvas.setPointerCapture(e.pointerId);canvas.focus({preventScroll:true});resumeAudio();
});
canvas.addEventListener('pointermove',e=>{
 if(GRID_MODE){if(gridGesture.move(e,e.timeStamp/1000))e.preventDefault();return;}
 const wasHeld=gestures.held;
 if(gestures.move(e))e.preventDefault();else if(wasHeld&&!gestures.held)settleInput();
});
function finishPointer(e){
 if(GRID_MODE){const owner=gridGesture.id,result=gridGesture.end(e,e.timeStamp/1000);if(result){
   releaseCapture(owner);
   if(result==='near'&&missed.id==='open-book')openBook();
   const queued=result==='tap'?'forward':result==='near'?missed.dataset.command:typeof result==='string'?result:null;
   if(queued&&started&&!paused&&pendingCommands.length<3)pendingCommands.push(queued);
  }
  return;}
 const owner=gestures.id;if(gestures.end(e)){settleInput();releaseCapture(owner);}
}
// Capture-phase window listeners also see releases outside the canvas after capture was lost.
// A touch the system takes away (a swipe up from the edge, a call) is not a tap or a flick (D049).
function cancelPointer(e){if(!GRID_MODE)return finishPointer(e);const owner=gridGesture.id;if(gridGesture.cancel(e))releaseCapture(owner);}
addEventListener('pointerup',finishPointer,true);addEventListener('pointercancel',cancelPointer,true);
canvas.addEventListener('lostpointercapture',e=>{if(e.pointerId===(GRID_MODE?gridGesture.id:gestures.id))resetInput();});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
const gameKeys=new Set(['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight']);if(GRID_MODE){gameKeys.add('KeyN');gameKeys.add('KeyX');}
addEventListener('keydown',e=>{
 if(!started&&e.code==='Enter'){begin();return;}
 // H opens the book and M unfolds the map; the same key puts it away again, and the other one changes over.
 if(started&&e.code==='KeyH'&&!e.repeat){e.preventDefault();if(openSheet===travelBook)closeBook();else openBook();return;}
 if(started&&GRID_MODE&&e.code==='KeyM'&&!e.repeat){e.preventDefault();if(openSheet===chartSheet)closeBook();else openChart();return;}
 if(paused||contextLost||crossing)return;
 if(started&&gameKeys.has(e.code)&&document.activeElement===canvas){
  e.preventDefault();
  // A physically held key can keep repeating after a dialog or blur cleared it.
  // Only a fresh press may start movement again.
  if(e.repeat&&!keys.has(e.code))return;
  if(GRID_MODE&&!e.repeat){const command=keyCommand(e.code);if(command){if(pendingCommands.length<3)pendingCommands.push(command);keyOrder=keyOrder.filter(k=>k!==e.code).concat(e.code);}}
  keys.add(e.code);resumeAudio();
 }
 if(GRID_MODE&&started&&!paused&&e.code==='KeyN'&&!e.repeat)toggleAutomapMode();
 if(e.code==='Escape')resetInput();
});
addEventListener('keyup',e=>{keys.delete(e.code);keyOrder=keyOrder.filter(k=>k!==e.code);settleInput();});
function resetInput(){keys.clear();const owner=GRID_MODE?gridGesture.reset():gestures.reset();stopMovement();releaseCapture(owner);}
addEventListener('blur',resetInput);addEventListener('orientationchange',resetInput);
canvas.addEventListener('blur',resetInput);
// Pausing, muting or hiding the page fades the whole mix out over 0.16 s before the audio clock stops (D024): stopping
// the clock mid-waveform was the 'pop' heard when the travel book opened. Resuming fades back in the same way.
const MASTER_LEVEL=.22;let audioHold=null;
function rampMaster(level,seconds){if(!audioCtx||!master)return;const t=audioCtx.currentTime,g=master.gain;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(level,t+seconds);}
function suspendAudio(now=false){
 if(!audioCtx||audioCtx.state==='closed')return;
 clearTimeout(audioHold);
 if(now){audioCtx.suspend().catch(()=>{});return;}
 rampMaster(0,.16);
 audioHold=setTimeout(()=>{if(audioCtx.state!=='closed'&&(paused||muted||document.hidden||contextLost))audioCtx.suspend().catch(()=>{});},190);
}
function resumeAudio(){
 if(paused||muted||contextLost||document.hidden||!audioCtx||audioCtx.state==='closed')return;
 clearTimeout(audioHold);
 if(audioCtx.state==='running'){if(master&&master.gain.value<MASTER_LEVEL-1e-3)rampMaster(MASTER_LEVEL,.3);return;}
 audioCtx.resume().then(()=>{music?.resync();rampMaster(MASTER_LEVEL,.35);}).catch(()=>{});
}
const DISTRICT_NOTE='島は20×20マスの区画に分かれ、境は垣根。門をくぐると音楽と空が変わります。右上の矢印は北。';
// Two sheets may lie over the walk, one at a time: the travel book and the unfolded map (D049). Under either of them the walk,
// its words and its music rest.
const chartSheet=document.querySelector('#chart-sheet');let openSheet=null;
const mayOpen=()=>started&&!crossing&&!contextLost&&(!paused||!!openSheet);
function showSheet(sheet){
 if(openSheet){const old=openSheet;openSheet=sheet;old.close();}
 else{openSheet=sheet;paused=true;resetInput();notices.clear();paintNotices();suspendAudio();document.body.classList.add('reading');}
 sheet.showModal();
}
function openBook(){
 if(!mayOpen()||openSheet===travelBook)return;
 const here=stage?stage.region:regionTracker.current;
 const note=document.querySelector('#book-description');
 const district=GRID_MODE&&here===SHORE_REGION?'第1区　':'';
 note.textContent=district+here.name+'　／　曲「'+(stage?stage.tracks:TRACKS)[here.track].title+'」';
 // On the first island both ways out are offered; on a far one, the way home by whatever brought you.
 const far=stage&&STAGES[stage.id];
 for(const {by,book} of ISLANDS){const b=document.querySelector('#take-'+by);b.hidden=!GRID_MODE||!!far&&far.by!==by;b.textContent=far?far.book.home:book.out;}
 for(const {id,book} of ISLANDS)document.querySelector('#'+book.credit[0]).hidden=stage?.id!==id;
 {const row=document.querySelector('#book-threads'),p=stage?.progress;row.hidden=!p;if(p){row.replaceChildren(...p.threads.map(t=>{const s=document.createElement('i');s.style.setProperty('--dye',t.colour);s.classList.toggle('held',t.held);return s;}));row.setAttribute('aria-label','見つけた糸　'+p.found+' / '+p.of);}}
 document.querySelector('#book-rest').hidden=!!stage;
 if(GRID_MODE){
  document.querySelector('.district-note').textContent=far?far.book.note:DISTRICT_NOTE;
  // One row reads differently on a far island: a held flick runs there.
  document.querySelector('.moves dd').textContent=stage?'一歩前へ。押し続けて走る':'一歩前へ。押したままで続く';
 }
 if(GRID_MODE&&here===areaRegions.get('-1,-1')){
  note.append(document.createElement('br'),'南東の白い石をたどって、環の下から海の方へ。');
 }
 showSheet(travelBook);
 // The book always opens at its heading, whatever was scrolled to last time (D026).
 travelBook.scrollTop=0;
}
function openChart(){
 if(!GRID_MODE||!mayOpen()||openSheet===chartSheet)return;
 const here=stage?stage.region:regionTracker.current;
 document.querySelector('#chart-island').textContent=stage?stage.name:'凪の島';document.querySelector('#chart-title').textContent=here===SHORE_REGION?'第1区　'+here.name:here.name;
 document.querySelector('#chart-legend').innerHTML=[stage?null:['gate','門'],['islander',stage?'住人':'島民'],[stage?'walked':'walked home','歩いた所'],stage?.progress?['next','次の糸']:null].filter(Boolean).map(([k,v])=>'<span class="'+k+'">'+v+'</span>').join('');
 showSheet(chartSheet);chart.unfold();markSmallMap();
}
// Puts away whichever sheet is open.
function closeBook(){
 if(!openSheet||resting)return;
 const sheet=openSheet;openSheet=null;sheet.close();chart.fold();paused=false;resetInput();last=performance.now();document.body.classList.remove('reading');canvas.focus({preventScroll:true});resumeAudio();
 restWhenLow();
}
// D034: on a screen too low for the upright picture (a phone on its side) the page asks to be held upright, and the walk,
// its words and its music rest as they do behind the travel book. Standing it up again carries on from the same spot.
function restWhenLow(){
 if(tooLow.matches){if(started&&!paused&&!crossing){resting=paused=true;resetInput();suspendAudio();}}
 else if(resting){resting=paused=false;resetInput();last=performance.now();canvas.focus({preventScroll:true});resumeAudio();}
}
if(tooLow.addEventListener)tooLow.addEventListener('change',restWhenLow);else tooLow.addListener(restWhenLow);
document.querySelector('#open-book').addEventListener('click',openBook);
document.querySelector('#open-book').addEventListener('pointerdown',resetInput);
for(const id of ['close-book','resume-journey','close-chart','fold-chart'])document.querySelector('#'+id).addEventListener('click',closeBook);
for(const sheet of [travelBook,chartSheet]){
sheet.addEventListener('cancel',e=>{e.preventDefault();closeBook();});
// Some browsers put a sheet away by themselves (a second Escape, the back gesture): the walk goes on all the same.
// The word that a sheet was closed arrives a moment later; by then it may have been opened again.
sheet.addEventListener('close',()=>{if(openSheet===sheet&&!sheet.open)closeBook();});
// A tap beside the sheet puts it away, if the finger also came down there.
let beside=false;const outside=e=>{const r=sheet.getBoundingClientRect();return e.target===sheet&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom);};
sheet.addEventListener('pointerdown',e=>{beside=outside(e);});sheet.addEventListener('click',e=>{if(beside&&outside(e))closeBook();beside=false;});
sheet.addEventListener('keydown',e=>{
 if(e.code!=='Tab')return;
 const buttons=[...sheet.querySelectorAll('button:not(:disabled)')].filter(b=>b.getClientRects().length),first=buttons[0],lastButton=buttons[buttons.length-1];
 if(e.shiftKey&&document.activeElement===first){e.preventDefault();lastButton.focus();}
 else if(!e.shiftKey&&document.activeElement===lastButton){e.preventDefault();first.focus();}
});
}
// One ride out for every island in the register, and the line that says what it was made from.
for(const {id,by,book} of ISLANDS){
 const button=document.createElement('button'),credit=document.createElement('p');button.id='take-'+by;button.type='button';button.textContent=book.out;button.hidden=!GRID_MODE;
 button.addEventListener('click',()=>{closeBook();cross(stage?'island':id);});document.querySelector('.book-rides').append(button);
 credit.id=book.credit[0];credit.className='book-footnote';credit.textContent=book.credit[1];credit.hidden=true;document.querySelector('.book-foot').before(credit);
}
document.querySelector('#open-chart').hidden=!GRID_MODE;document.querySelector('#open-chart').addEventListener('click',openChart);
document.querySelector('#sound-toggle').addEventListener('click',e=>{
 muted=!muted;e.currentTarget.setAttribute('aria-pressed',String(muted));e.currentTarget.textContent=muted?'音を聴く':'音を休める';
 if(muted)suspendAudio();else resumeAudio();
});
document.querySelector('#subtitles-toggle').addEventListener('click',e=>{
 notices.setEnabled(!notices.enabled);paintNotices();e.currentTarget.setAttribute('aria-pressed',String(!notices.enabled));e.currentTarget.textContent=notices.enabled?'字幕を休める':'字幕を読む';
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){resetInput();suspendAudio();}else if(started)resumeAudio();});
addEventListener('pagehide',()=>{resetInput();suspendAudio(true);});
addEventListener('pageshow',()=>{resetInput();last=performance.now();});
// Native selection, drag, callout, and pinch gestures must never steal a game drag.
for(const event of ['contextmenu','selectstart','dragstart'])document.addEventListener(event,e=>e.preventDefault());
for(const event of ['gesturestart','gesturechange','gestureend'])document.addEventListener(event,e=>{if(started)e.preventDefault();},{passive:false});
canvas.addEventListener('touchstart',e=>{if(started)e.preventDefault();},{passive:false});
canvas.addEventListener('touchmove',e=>{if(started)e.preventDefault();},{passive:false});
let holdClicks=0,audioCtx,master,nearBus,seaGains=null,footBuffers={},footDistance=0,feetMoving=false,footSide=0,footstepCount=0,lastFootSurface=null;
// Footsteps follow each drawn ribbon's own half-width (1.45 m or 4.2 m) plus the original 0.15 m margin.
const onRoad=(x,z)=>roadSegments.some(r=>distanceToRoute(x,z,[r.ends])<r.w+.15);
// The floors of the stone passage and of the glass house (D036).
const inCell=(x,z,[i,j])=>GRID_MODE&&cellIndex(x,z).join()===i+','+j;
const paved=(x,z)=>inCell(x,z,BYWAYS.cloister)||[-1,0,1].some(d=>inCell(x,z,[BYWAYS.glasshouse[0]+d,BYWAYS.glasshouse[1]]));
function surfaceAt(x,z){
 if(stage)return stage.surfaceAt(x,z);
 if(onWatariBridge(x,z)||onFloor(x,z)||paved(x,z))return 'stone';
 if((Math.abs(x-sx)<2.35&&Math.abs(z-sz)<1.9)||steppingStones.some(([a,b])=>((x-a)/.38)**2+((z-b)/.29)**2<1))return 'stone';
 if(height(x,z)<1.05||onRoad(x,z))return 'sand';
 return 'grass';
}
function makeFootBuffer(surface,variant){
 const duration=surface==='stone'?.12:surface==='sand'?.2:.17;
 const buffer=audioCtx.createBuffer(1,Math.ceil(audioCtx.sampleRate*duration),audioCtx.sampleRate),samples=buffer.getChannelData(0);
 let low=0,phase=0;
 for(let i=0;i<samples.length;i++){
  const t=i/audioCtx.sampleRate,white=Math.random()*2-1;low+=(white-low)*.14;
  phase+=2*Math.PI*(115+variant*12)*Math.exp(-t*9)/audioCtx.sampleRate;
  const attack=Math.min(1,t/.005),body=Math.sin(phase)*Math.exp(-t*42);
  let sound;
  if(surface==='stone')sound=body*.58+low*Math.exp(-t*65)*.75+white*Math.exp(-t*240)*.12;
  else if(surface==='sand')sound=(low*.95+white*.16)*Math.exp(-t*23)+body*.2;
  else sound=(low*.55+white*.24)*Math.exp(-t*30)+body*.24;
  // Taper both ends; dry textures stay gentle and never produce a sustained hiss.
  samples[i]=sound*attack*Math.min(1,(duration-t)/.025);
 }
 return buffer;
}
function audio(){try{
 audioCtx=new(window.AudioContext||window.webkitAudioContext)();master=audioCtx.createGain();master.gain.value=MASTER_LEVEL;master.connect(audioCtx.destination);
 nearBus=audioCtx.createGain();nearBus.gain.value=FEEL.sound.near;nearBus.connect(master);
 openNearSounds();
 const buffer=audioCtx.createBuffer(1,audioCtx.sampleRate*4,audioCtx.sampleRate),v=buffer.getChannelData(0);let b=0;
 for(let i=0;i<v.length;i++){b=(b+(Math.random()*2-1)*.018)/1.018;v[i]=b*3;}
 const noise=audioCtx.createBufferSource();noise.buffer=buffer;noise.loop=true;
 const filter=audioCtx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=650;
 const gain=audioCtx.createGain();gain.gain.value=FEEL.sound.sea;noise.connect(filter);filter.connect(gain);gain.connect(master);noise.start();
 const lfo=audioCtx.createOscillator(),lg=audioCtx.createGain();lfo.frequency.value=.09;lg.gain.value=FEEL.sound.sea*.375;lfo.connect(lg);lg.connect(gain.gain);lfo.start();seaGains=[gain.gain,lg.gain];
 for(const surface of ['sand','grass','stone'])footBuffers[surface]=[makeFootBuffer(surface,0),makeFootBuffer(surface,1)];
 music=new RegionMusic(audioCtx,master,{level:FEEL.sound.music});for(const far of Object.values(built))music.add(far.tracks);music.play((stage?stage.region:regionTracker.current).track);
 audioCtx.resume().catch(()=>{});
}catch{}}
// The two levels that sound all the time follow the tuning panel; everything else reads feel.js when it next happens.
function retuneSound(){
 if(!audioCtx||!music)return;const to=(param,value)=>param.setTargetAtTime(value,audioCtx.currentTime,.08);
 to(music.bus.gain,FEEL.sound.music);to(nearBus.gain,FEEL.sound.near);to(seaGains[0],FEEL.sound.sea);to(seaGains[1],FEEL.sound.sea*.375);
}
function footstep(surface,speed){
 if(!audioCtx||audioCtx.state!=='running'||!footBuffers[surface])return;
 const source=audioCtx.createBufferSource(),gain=audioCtx.createGain();
 source.buffer=footBuffers[surface][footSide%2];source.playbackRate.value=.94+Math.random()*.12;
 gain.gain.value=FEEL.sound.steps*(1+Math.min(speed/RUN_SPEED,1)*2/3);
 source.connect(gain);
 let pan;
 if(audioCtx.createStereoPanner){pan=audioCtx.createStereoPanner();pan.pan.value=footSide%2?.1:-.1;gain.connect(pan);pan.connect(master);}else gain.connect(master);
 const echoes=!stage&&inCell(player.x,player.z,BYWAYS.cloister)?stoneEcho(source,gain.gain.value):[];
 source.onended=()=>{source.disconnect();gain.disconnect();if(pan)pan.disconnect();setTimeout(()=>{for(const node of echoes)node.disconnect();},600);};
 source.start();footSide++;footstepCount++;lastFootSurface=surface;
}
// Sounds that belong to one spot go through a quiet bus of their own (D036): steps come back twice from the vault of the
// stone passage, and the vessels under the eaves of the hut ring now and then for whoever stands near.
function stoneEcho(source,level){
 const nodes=[];
 for(const [delay,share] of [[.12,.5],[.27,.24]]){
  const late=audioCtx.createDelay(.4),dull=audioCtx.createBiquadFilter(),g=audioCtx.createGain();
  late.delayTime.value=delay;dull.type='lowpass';dull.frequency.value=1500;g.gain.value=level*share*2;
  source.connect(late);late.connect(dull);dull.connect(g);g.connect(nearBus);nodes.push(late,dull,g);
 }
 return nodes;
}
const HUT=GRID_MODE?cellCentre(...BYWAYS.hut):null,VESSELS=[659.26,880,987.77,1174.66,1318.51];
let nextRing=2,rings=0;
// Water that runs and sails that turn are heard from about twenty metres (D037), each from its own side: the fall and the
// wheel share one loop of small drops, the two pinwheels one slow breath that swells as a sail goes by.
const RUNNING_WATER=GRID_MODE?[[...cellCentre(...BYWAYS.aqueduct[4]),.8],[...cellCentre(...BYWAYS.wheel),1],[...cellCentre(...BYWAYS.aqueduct[2]),.35]]:[];
const PINWHEEL_SAILS=GRID_MODE?[[PINWHEELS[0],PINWHEELS[1]-CELL,4,.3],[PINWHEELS[0],PINWHEELS[1]+CELL,6,1.4]]:[];
// Further north (D038) the wind is heard in the clefts of the wall, and in the crown of the great tree.
const CLEFTS=GRID_MODE?NORTHWAYS.clefts.map((j,k)=>[...cellCentre(NORTHWAYS.wall,j),[.8,1,.6][k],k*2.1]).concat([[...cellCentre(...NORTHWAYS.lookout),.9,4.4]]):[],CROWN=GRID_MODE?[...ROOTS,1,.8]:null;
let nearLoops=null,nearTick=0,paddle=0,knocks=0;const nearLevels={water:0,sails:0,wind:0,leaves:0};
function openNearSounds(){
 if(!GRID_MODE)return;
 const rate=audioCtx.sampleRate,n=rate*4,drops=audioCtx.createBuffer(1,n,rate),v=drops.getChannelData(0);
 for(let k=0;k<260;k++){
  // One drop: a short tone that slides up. It runs over the end of the loop into its beginning, so the loop has no seam.
  const at=Math.random()*n|0,f=420*3.2**Math.random(),length=rate*(.02+Math.random()*.05)|0,loud=.05+.16*Math.random()**2;
  for(let i=0;i<length;i++){const t=i/rate,e=Math.min(1,i/60)*(1-i/length)**2;v[(at+i)%n]+=loud*e*Math.sin(2*Math.PI*f*t*(1+t*5));}
 }
 let low=0;for(let i=0;i<n;i++){low+=((Math.random()*2-1)-low)*.22;const seam=Math.min(1,i/2000,(n-i)/2000);v[i]+=low*.05*seam;}
 // Air: plain noise, faded into itself at the end of the loop. The filters make a cleft or a crown of leaves of it.
 const air=audioCtx.createBuffer(1,n,rate),w=air.getChannelData(0),fade=rate*.25|0;for(let i=0;i<n;i++)w[i]=(Math.random()*2-1)*.5;for(let i=0;i<fade;i++){const t=i/fade;w[n-fade+i]=w[n-fade+i]*Math.sqrt(1-t)+w[i]*Math.sqrt(t);}
 const loop=(cut,type,buffer=drops,narrow=1)=>{const source=audioCtx.createBufferSource(),filter=audioCtx.createBiquadFilter(),gain=audioCtx.createGain(),pan=audioCtx.createStereoPanner?audioCtx.createStereoPanner():null;
  source.buffer=buffer;source.loop=true;if(buffer===air)source.loopStart=fade/rate;filter.type=type;filter.frequency.value=cut;filter.Q.value=narrow;gain.gain.value=0;source.connect(filter);filter.connect(gain);if(pan){gain.connect(pan);pan.connect(nearBus);}else gain.connect(nearBus);source.start();return {gain:gain.gain,pan:pan&&pan.pan};};
 nearLoops={water:loop(2600,'lowpass'),sails:loop(300,'lowpass'),wind:loop(430,'bandpass',air,5),leaves:loop(3400,'bandpass',air,.6)};
}
function placeNearLoops(dt){
 if(!nearLoops||(nearTick-=dt)>0)return;nearTick=.12;
 const loudest=list=>{let best=0,side=0;for(const [x,z,share] of list){const dx=x-player.x,dz=z-player.z,d=Math.hypot(dx,dz),level=stage?0:share*Math.max(0,1-d/21)**1.6;if(level>best){best=level;side=(dx*Math.cos(player.yaw)-dz*Math.sin(player.yaw))/Math.max(d,2);}}return [best,side*.6];};
 const breath=PINWHEEL_SAILS.map(([x,z,blades,phase])=>[x,z,reduced?.4:.3+.7*(.5+.5*Math.sin(blades*(time*.065+phase)))**2]);
 // Gusts come and go slowly; with reduced motion the air is even.
 const gust=([x,z,share,phase])=>[x,z,share*(reduced?.6:.35+.65*(.5+.5*Math.sin(time*.47+phase)*Math.sin(time*.19+phase*.6)))],wind=CLEFTS.map(gust),leaves=CROWN?[gust(CROWN)]:[];
 for(const [name,list,full] of [['water',RUNNING_WATER,.5],['sails',breath,1.6],['wind',wind,.5],['leaves',leaves,.09]]){const [level,side]=loudest(list),node=nearLoops[name];nearLevels[name]=level;node.gain.setTargetAtTime(level*full,audioCtx.currentTime,.15);if(node.pan)node.pan.setTargetAtTime(side,audioCtx.currentTime,.15);}
}
// Every paddle that meets the water gives a small knock of wood.
function knock(){
 const [x,z]=RUNNING_WATER[1],d=Math.hypot(x-player.x,z-player.z),step=Math.floor(time*WHEEL_RATE/(Math.PI/8));if(step===paddle)return;paddle=step;
 if(reduced||d>16)return;knocks++;const t=audioCtx.currentTime+.01,o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='triangle';o.frequency.setValueAtTime(210+(step%3)*14,t);o.frequency.exponentialRampToValueAtTime(120,t+.09);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.11*(1-d/16)**1.5,t+.006);g.gain.exponentialRampToValueAtTime(.00005,t+.16);o.connect(g);g.connect(nearBus);o.start(t);o.stop(t+.18);o.onended=()=>{o.disconnect();g.disconnect();};
}
// Things that answer the walker (D046) move on every step; what they call out is heard for about thirty metres, from its side.
let voices=null;
function hearAnswers(answers,dt){
 answers.update(dt,player.x,player.y,player.z,player.yaw);
 for(const {voice,note,level,x,z} of answers.take()){
  if(!audioCtx||audioCtx.state!=='running')continue;const dx=x-player.x,dz=z-player.z,d=Math.hypot(dx,dz);
  (voices||=createVoices(audioCtx,nearBus)).sing(voice,note,level,Math.max(0,1-d/34)**1.5,(dx*Math.cos(player.yaw)-dz*Math.sin(player.yaw))/Math.max(d,2)*.6);
 }
}
function updateNearSounds(dt){
 if(!HUT||!audioCtx||audioCtx.state!=='running')return;
 placeNearLoops(dt);if(stage)return;knock();
 const d=Math.hypot(player.x-HUT[0],player.z-HUT[1]);if(d>15){nextRing=Math.min(nextRing,1.2);return;}
 nextRing-=dt;if(nextRing>0)return;
 nextRing=2.2+Math.random()*4.2;rings++;
 const level=.075*(1-d/15)**1.5,count=1+(Math.random()*2.4|0);
 for(let k=0;k<count;k++){
  const t=audioCtx.currentTime+.02+k*(.16+Math.random()*.2),f=VESSELS[Math.random()*VESSELS.length|0];
  for(const [ratio,share,length] of [[1,1,2.4],[2.76,.22,.9]]){
   const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='sine';o.frequency.value=f*ratio;
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level*share/(1+k*.4),t+.008);g.gain.exponentialRampToValueAtTime(.00005,t+length);
   o.connect(g);g.connect(nearBus);o.start(t);o.stop(t+length+.02);o.onended=()=>{o.disconnect();g.disconnect();};
  }
 }
}
function updateFootsteps(distance,dt){
 if(distance<.0008){footDistance=0;feetMoving=false;return;}
 const speed=distance/dt,stride=.72+speed*.24;
 if(!feetMoving){footDistance=stride*.75;feetMoving=true;}
 footDistance+=distance;
 if(footDistance>=stride){footDistance%=stride;footstep(surfaceAt(player.x,player.z),speed);}
}
// The press-in is silent (D025): the zoom itself is the cue. A device that can vibrate still gives a faint tap.
function holdClick(){holdClicks++;try{navigator.vibrate?.(8);}catch{}}
function chime(){if(!audioCtx||audioCtx.state!=='running')return;for(const [i,f] of [523.25,783.99].entries()){const o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime+i*.15;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+2);o.connect(g);g.connect(master);o.start(t);o.stop(t+2);}}
// Something found (D031): plucked notes of the southern scale climbing one step further for every thread, a slow swell of
// the sea for the stone that holds the tide, and the whole scale at once for the morning.
const FOUND_NOTES=[293.66,369.99,392,440,554.37,587.33,739.99,783.99,880,1108.73,1174.66];
function foundSound(kind,count){
 if(!audioCtx||audioCtx.state!=='running')return;const t0=audioCtx.currentTime,note=(f,t,length,level,type='triangle')=>{const o=audioCtx.createOscillator(),q=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;q.type='sine';o.frequency.value=f;q.frequency.value=f*2.002;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+Math.min(.02,length*.1));g.gain.exponentialRampToValueAtTime(.0001,t+length);o.connect(g);q.connect(g);g.connect(master);o.start(t);q.start(t);o.stop(t+length+.02);q.stop(t+length+.02);o.onended=()=>{o.disconnect();q.disconnect();g.disconnect();};};
 if(kind==='tide'){[146.83,220,293.66].forEach((f,k)=>note(f,t0+k*.5,4.5,.05,'sine'));note(587.33,t0+1.6,3,.03);return;}
 if(kind==='dawn'){FOUND_NOTES.forEach((f,k)=>note(f,t0+k*.13,4.6-k*.1,.030));[146.83,220].forEach(f=>note(f,t0,6,.05,'sine'));return;}
 for(let k=0;k<=Math.max(2,count+1);k++)note(FOUND_NOTES[k],t0+k*.105,1.9,.036);
}
// A small hand-drawn automap of visited cells, as in a dungeon crawler. North is always up.
const automap=document.querySelector('#automap'),automapCtx=automap?.getContext('2d');
// Dark glass with pale visited cells, sand-coloured roads, walls where a step is blocked, islanders and a large
// heading arrow. North is always up.
const npcCells=npcs.map(n=>cellIndex(n.x,n.z));
// D025, D049: two views of the small map. The wide one (the default) shows the whole 20 x 20 district at once: its ground
// faintly, roads, the cells you have walked brighter, its hedged border with the gates, the maze walls and you; on a far island
// a window of about the same width goes along with you. N, or the unfolded map, switches to the close view of the cells around
// you. A tap unfolds the large map.
let automapMode='area';const areaGround=new Map();
function districtGround(i,j){if(stage)return stage.open(i,j);const k=i+','+j;let v=areaGround.get(k);if(v===undefined){const [x,z]=cellCentre(i,j);v=walkable(x,z)?1:0;areaGround.set(k,v);}return v;}
// D027: the map is drawn as one calm surface. Cells meet on whole device pixels, so no seams or stray lines run between
// them; roads are drawn as continuous paths; hedges are soft green rather than bright white; and the labels sit in their
// own strip along the top, so no border or gate ever runs through the text.
const MAP_HEAD=18;
// The arrow lies over the map as a small picture of its own, so turning only turns the arrow (D042). The whole map used to be
// painted anew for every few degrees, in the very moment that has the least time to spare.
const mapArrow=document.querySelector('#map-arrow'),arrowAt={x:0,y:0,size:0,seen:null};
function placeArrow(cx,cy,unit){
 arrowAt.x=automap.offsetLeft+automap.clientLeft+cx;arrowAt.y=automap.offsetTop+automap.clientTop+cy;arrowAt.seen=null;
 if(arrowAt.size!==unit){arrowAt.size=unit;mapArrow.style.width=mapArrow.style.height=2*unit+'px';mapArrow.style.margin=-unit+'px';mapArrow.style.setProperty('--line',Math.max(1,unit*.16)/unit);}
}
function turnArrow(){
 const degrees=Math.round(-player.yaw*180/Math.PI*2)/2;if(degrees===arrowAt.seen)return;arrowAt.seen=degrees;
 mapArrow.style.transform='translate('+arrowAt.x.toFixed(2)+'px,'+arrowAt.y.toFixed(2)+'px) rotate('+degrees+'deg)';
}
function drawAutomap(){
 if(!walker||!automapCtx)return;
 paintAutomap();if(automapShown)turnArrow();
}
function paintAutomap(){
 const key=automapMode+','+walker.i+','+walker.j+','+walker.heading+','+walker.visited.size+','+(stage?.progress?.found??'')+found+','+(stage?stage.region.id:'')+','+automapShown+','+innerWidth+'x'+innerHeight;
 if(key===automapKey)return;automapKey=key;
 automap.hidden=!automapShown;mapArrow.toggleAttribute('hidden',!automapShown);if(!automapShown)return;
 const size=automap.clientWidth||148,ratio=Math.min(devicePixelRatio||1,2);
 if(automap.width!==Math.round(size*ratio)){automap.width=automap.height=Math.round(size*ratio);}
 const c=automapCtx;c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,size,size);
 c.fillStyle='rgba(36,59,70,.82)';c.fillRect(0,0,size,size);
 const w=size-14,h=size-MAP_HEAD-7,box=Math.min(w,h),frame={c,size,ratio,ox:7+(w-box)/2,oy:MAP_HEAD+(h-box)/2,box};
 if(automapMode==='area'){
  if(!stage){drawDistrict(frame);return;}
  stage.drawChart(frame,placeArrow,RIDES[STAGES[stage.id].by].mark);mapHeader(c,size,stage.region.name);
  automap.setAttribute('aria-label','地図：'+stage.name+'、'+stage.region.name+'。'+HEADING_NAMES[walker.heading]+'を向いています。タップで大きくひらきます。');return;
 }
 const radius=5,unit=box/(radius*2+1),i0=walker.i-radius,j0=walker.j-radius,n=radius*2+1;
 const snap=v=>Math.round(v*ratio)/ratio,X=i=>snap(frame.ox+(i-i0)*unit),Y=j=>snap(frame.oy+(j-j0)*unit);
 // The ground around you shows faintly; the cells you have walked are brighter.
 for(let j=j0;j<j0+n;j++)for(let i=i0;i<i0+n;i++){
  if(!districtGround(i,j))continue;c.fillStyle=walker.visited.has(i+','+j)?'rgba(161,199,201,.86)':'rgba(186,215,218,.18)';c.fillRect(X(i),Y(j),X(i+1)-X(i),Y(j+1)-Y(j));
 }
 drawRoads(c,i0,j0,n,X,Y,unit,unit*.42);
 // Walls, as in a dungeon map: a line on each side of a visited cell that cannot be stepped through.
 c.strokeStyle='#f3efe0';c.lineWidth=Math.max(1.5,unit*.16);c.lineCap='round';c.beginPath();
 for(const [di,dj] of automapCells(walker,radius)){
  const i=walker.i+di,j=walker.j+dj,x0=X(i),y0=Y(j),x1=X(i+1),y1=Y(j+1);
  if(!walker.canStep(i,j,i,j-1)){c.moveTo(x0,y0);c.lineTo(x1,y0);}
  if(!walker.canStep(i,j,i+1,j)){c.moveTo(x1,y0);c.lineTo(x1,y1);}
  if(!walker.canStep(i,j,i,j+1)){c.moveTo(x0,y1);c.lineTo(x1,y1);}
  if(!walker.canStep(i,j,i-1,j)){c.moveTo(x0,y0);c.lineTo(x0,y1);}
 }
 c.stroke();
 // Islanders appear once a visited cell touches theirs.
 c.fillStyle='#d98aa7';
 for(const [i,j] of stage?stage.npcCells:npcCells){
  if(i<i0||j<j0||i>=i0+n||j>=j0+n)continue;
  if(metAt(i,j)){c.beginPath();c.arc(X(i)+unit/2,Y(j)+unit/2,unit*.28,0,Math.PI*2);c.fill();}
 }
 for(let j=j0;j<j0+n;j++)for(let i=i0;i<i0+n;i++){const to=berthAt(i,j);if(to)RIDES[STAGES[STAGES[to]?to:stage.id].by].mark(c,X(i)+unit/2,Y(j)+unit/2,unit*.42);}
 placeArrow(X(walker.i)+unit/2,Y(walker.j)+unit/2,unit*.9);
 mapHeader(c,size,HEADING_NAMES[walker.heading]+'向き · 近く');
 automap.setAttribute('aria-label','地図（近く）：'+HEADING_NAMES[walker.heading]+'を向いています。歩いたマス '+walker.visited.size+'。タップで大きくひらきます。');
}
const metAt=(i,j)=>{for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++)if(walker.visited.has((i+di)+','+(j+dj)))return true;return false;};
// Roads as paths: each road cell joins its road neighbours centre to centre, faint where unwalked and bright where walked.
function drawRoads(c,i0,j0,n,X,Y,unit,width){
 const road=(i,j)=>stage?stage.road(i,j):roadCells.has(i+','+j),seen=(i,j)=>walker.visited.has(i+','+j),mid=(i,j)=>[X(i)+(X(i+1)-X(i))/2,Y(j)+(Y(j+1)-Y(j))/2];
 c.lineCap='round';c.lineJoin='round';c.lineWidth=width;
 for(const bright of [false,true]){
  c.strokeStyle=bright?'#ecdcb0':'rgba(232,214,168,.42)';c.fillStyle=c.strokeStyle;c.beginPath();
  for(let j=j0;j<j0+n;j++)for(let i=i0;i<i0+n;i++){
   if(!road(i,j)||(bright&&!seen(i,j)))continue;const [x,y]=mid(i,j);let joined=false;
   for(const [ni,nj] of [[i+1,j],[i,j+1]]){if(ni>=i0+n||nj>=j0+n||!road(ni,nj)||(bright&&!seen(ni,nj)))continue;const [nx,ny]=mid(ni,nj);c.moveTo(x,y);c.lineTo(nx,ny);joined=true;}
   if(!joined&&!road(i-1,j)&&!road(i,j-1)){c.moveTo(x,y);c.lineTo(x+.01,y);}
  }
  c.stroke();
 }
}
// A little boat with its lamp: where a ferry waits.
function drawBoat(c,x,y,s){
 c.fillStyle='#f4f1e2';c.beginPath();c.moveTo(x-s*1.25,y-s*.2);c.quadraticCurveTo(x,y+s*1.5,x+s*1.25,y-s*.2);c.closePath();c.fill();
 c.fillStyle='#ffbb77';c.beginPath();c.arc(x,y-s*.75,s*.42,0,Math.PI*2);c.fill();
}
// A little bus with lit windows: where the old one stops.
function drawBus(c,x,y,s){
 c.fillStyle='#8fc7b5';c.fillRect(x-s*1.3,y-s*.9,s*2.6,s*1.5);c.fillStyle='#ffe2a8';c.fillRect(x-s*1.05,y-s*.65,s*2.1,s*.55);
 c.fillStyle='#22343c';for(const e of [-.7,.7]){c.beginPath();c.arc(x+e*s,y+s*.62,s*.34,0,Math.PI*2);c.fill();}
}
// A little boat under one brown sail.
function drawSail(c,x,y,s){
 c.fillStyle='#f4f1e2';c.beginPath();c.moveTo(x-s*1.3,y+s*.1);c.quadraticCurveTo(x,y+s*1.3,x+s*1.3,y+s*.1);c.closePath();c.fill();
 c.fillStyle='#e0784f';c.beginPath();c.moveTo(x-s*.2,y-s*1.5);c.quadraticCurveTo(x+s*1.3,y-s*.8,x+s*.9,y-s*.1);c.lineTo(x-s*.2,y-s*.1);c.closePath();c.fill();
}
function mapHeader(c,size,label){
 c.font='600 10.5px system-ui,-apple-system,sans-serif';c.textBaseline='middle';c.fillStyle='rgba(243,240,226,.88)';
 // A long name ends before the N.
 const room=size-38;if(c.measureText(label).width>room){while(label&&c.measureText(label+'…').width>room)label=label.slice(0,-1);label+='…';}
 c.textAlign='left';c.fillText(label,8,MAP_HEAD/2+1);
 // North is always up: a small pointer and N at the right of the strip.
 const x=size-9;c.textAlign='right';c.fillText('N',x,MAP_HEAD/2+1);c.beginPath();c.moveTo(x-12,MAP_HEAD/2-3);c.lineTo(x-9,MAP_HEAD/2+4);c.lineTo(x-15,MAP_HEAD/2+4);c.closePath();c.fill();
}
// The district's own hedged border with its gates, and the maze walls inside it that one has come to.
function districtRim(ai,aj){
 const [i0,j0]=areaStart(ai,aj),key=ai+','+aj,rim=[],hedges=[],gates=[];
 for(let t=0;t<AREA_SIZE;t++)rim.push([i0+t,j0,i0+t,j0-1],[i0+t,j0+AREA_SIZE-1,i0+t,j0+AREA_SIZE],[i0,j0+t,i0-1,j0+t],[i0+AREA_SIZE-1,j0+t,i0+AREA_SIZE,j0+t]);
 for(const edge of rim){const [i,j,ni,nj]=edge;if(areaGates.has(edgeKey(i,j,ni,nj)))gates.push(edge);else if(districtGround(i,j)&&districtGround(ni,nj)&&!watariCell(i,j)&&!watariCell(ni,nj))hedges.push(edge);}
 for(const walls of [mazeWalls,dialWalls])for(const e of walls){const [a,b]=e.split('>'),[i,j]=a.split(',').map(Number),[ni,nj]=b.split(',').map(Number);if((i<ni||j<nj)&&areaKey(i,j)===key&&(walker.visited.has(a)||walker.visited.has(b)))hedges.push([i,j,ni,nj]);}
 return {hedges,gates};
}
function drawDistrict({c,size,ratio,ox,oy,box}){
 const [ai,aj]=areaOf(walker.i,walker.j),[i0,j0]=areaStart(ai,aj),unit=box/AREA_SIZE,snap=v=>Math.round(v*ratio)/ratio,X=i=>snap(ox+(i-i0)*unit),Y=j=>snap(oy+(j-j0)*unit);
 for(let j=j0;j<j0+AREA_SIZE;j++)for(let i=i0;i<i0+AREA_SIZE;i++){
  if(!districtGround(i,j))continue;c.fillStyle=walker.visited.has(i+','+j)?'rgba(161,199,201,.86)':'rgba(186,215,218,.22)';
  c.fillRect(X(i),Y(j),X(i+1)-X(i),Y(j+1)-Y(j));
 }
 drawRoads(c,i0,j0,AREA_SIZE,X,Y,unit,Math.max(1.6,unit*.5));
 c.lineCap='round';c.strokeStyle='#abd0bf';c.lineWidth=Math.max(1.4,unit*.32);c.beginPath();
 const {hedges,gates}=districtRim(ai,aj),side=(i,j,ni,nj)=>{const x=ni>i?X(i+1):ni<i?X(i):null,y=nj>j?Y(j+1):nj<j?Y(j):null;if(x!==null){c.moveTo(x,Y(j));c.lineTo(x,Y(j+1));}else{c.moveTo(X(i),y);c.lineTo(X(i+1),y);}};
 for(const h of hedges)side(...h);
 c.stroke();
 // Gates, as small bright marks on the border.
 c.fillStyle='#fff2ce';
 for(const [i,j,ni,nj] of gates){const x=(X(i)+X(ni))/2+unit/2,y=(Y(j)+Y(nj))/2+unit/2;c.beginPath();c.arc(x,y,Math.max(1.8,unit*.36),0,Math.PI*2);c.fill();}
 if(ai===0&&aj===0){drawBoat(c,X(FERRY_BERTH.i)+unit/2,Y(FERRY_BERTH.j)+1.5,3.1);drawBus(c,X(BUS_STOP.i)+unit/2,Y(BUS_STOP.j)+unit/2+1.5,2.9);drawSail(c,X(SAIL_BERTH.i)+unit/2+1,Y(SAIL_BERTH.j)+unit/2+1,2.9);}
 placeArrow(X(walker.i)+unit/2,Y(walker.j)+unit/2,Math.max(unit*1.3,4.6));
 const name=placeNameAt(walker.i,walker.j);mapHeader(c,size,name);
 automap.setAttribute('aria-label','地図：'+name+'。'+HEADING_NAMES[walker.heading]+'を向いています。タップで大きくひらきます。');
}
// What the maps of the first island call a place: its district with its number, or a region of Watari.
function placeNameAt(i,j){const w=watariCell(i,j)?watariHere(...cellCentre(i,j)):null;if(w)return w.name;const key=areaKey(i,j),r=areaRegions.get(key),n=r?.area||areaOrder.indexOf(key)+1;return key==='0,0'?'第1区　'+SHORE_REGION.name:r?r.name:n>0?'第'+n+'区':'区画の外';}
// The unfolded map (D049). On the first island it shows the districts one has set foot in, and their gates; on a far island its
// whole ground, as the small map always did. Names stand only where one has been. What waits to be found is not on it.
const districtShapes=new Map();
function districtShape(key,count){
 let s=districtShapes.get(key);if(s&&s.count===count)return s;
 const [ai,aj]=key.split(',').map(Number),[i0,j0]=areaStart(ai,aj),shape=runs=>{const p=new Path2D();for(const [i,j,n] of runs)p.rect(i,j,n,1);return p;},seen=(i,j)=>walker.visited.has(i+','+j),{hedges,gates}=districtRim(ai,aj);
 s={count,i0,j0,gates,ground:shape(cellRuns(i0,j0,AREA_SIZE,AREA_SIZE,(i,j)=>!!districtGround(i,j))),walked:shape(cellRuns(i0,j0,AREA_SIZE,AREA_SIZE,seen)),roads:new Path2D(),walkedRoads:new Path2D(),hedges:new Path2D()};
 for(let j=j0;j<j0+AREA_SIZE;j++)for(let i=i0;i<i0+AREA_SIZE;i++)if(roadCells.has(i+','+j))for(const [a,b] of [[i+1,j],[i,j+1]])if(roadCells.has(a+','+b))for(const p of seen(i,j)&&seen(a,b)?[s.roads,s.walkedRoads]:[s.roads]){p.moveTo(i+.5,j+.5);p.lineTo(a+.5,b+.5);}
 for(const [i,j,ni,nj] of hedges){const x=ni>i?i+1:i,y=nj>j?j+1:j;s.hedges.moveTo(x,y);s.hedges.lineTo(ni===i?x+1:x,nj===j?y+1:y);}
 districtShapes.set(key,s);return s;
}
// Lines beside the cells one has walked where no step goes, for looking close.
function wallShape(){
 const p=new Path2D();
 for(const k of walker.visited){const [i,j]=k.split(',').map(Number);for(const [a,b,x,y,v,w] of [[i,j-1,i,j,1,0],[i+1,j,i+1,j,0,1],[i,j+1,i,j+1,1,0],[i-1,j,i,j,0,1]])if(!walker.canStep(i,j,a,b)){p.moveTo(x,y);p.lineTo(x+v,y+w);}}
 return p;
}
function chartSubject(){
 const here={i:walker.i,j:walker.j,yaw:walker.yaw},walls=wallShape(),people=(stage?stage.npcCells:npcCells).filter(([i,j])=>metAt(i,j)),names=[];
 const lines=(c,path,colour,width)=>{c.strokeStyle=colour;c.lineWidth=width;c.stroke(path);},dot=(c,view,i,j,r)=>{const [x,y]=view.at(i,j);c.beginPath();c.arc(x,y,r,0,7);c.lineWidth=1.4;c.stroke();c.fill();};
 const rides=stage?stage.chart.berths.map(b=>({...b,by:STAGES[stage.id].by,text:b.to==='island'?'凪の島へ':STAGES[stage.id].crossing[b.to]?.[0]||BERTH_WORDS[stage.id+'>'+b.to][0]})):ISLANDS.map(({id,by,crossing})=>({i:RIDES[by].berth.i,j:RIDES[by].berth.j,by,text:crossing[id][0]}));
 const over=(c,view,gates)=>{
  c.strokeStyle='#22343c';
  if(view.u>7){c.fillStyle='#e79ab6';for(const [i,j] of people)dot(c,view,i+.5,j+.5,Math.min(6,view.u*.26));}
  c.fillStyle='#fff2ce';for(const [i,j,ni,nj] of gates)dot(c,view,(i+ni+1)/2,(j+nj+1)/2,Math.max(2.2,Math.min(6,view.u*.24)));
  for(const b of rides){const [x,y]=view.at(b.i+.5,b.j+.5);RIDES[b.by].mark(c,x,y,Math.max(4,Math.min(9,view.u*.45)));}
 };
 const ride=rides.map(b=>({i:b.i+.5,j:b.j+.5,text:b.text,kind:'ride'}));
 if(stage){
  const trail=new Path2D();for(const k of walker.visited){const [i,j]=k.split(',').map(Number);trail.rect(i,j,1,1);}
  for(const r of stage.chart.regions())names.push({i:r.i+.5,j:r.j+.5,text:r.name,kind:r.here?'here':'name'});
  return {area:{i0:0,j0:0,i1:stage.chart.wide,j1:stage.chart.high},walker:here,names:[...names.filter(n=>n.kind==='here'),...ride,...names.filter(n=>n.kind!=='here')],
   paint(c,view){stage.chart.paint(c);c.lineCap='round';c.lineJoin='round';c.fillStyle=stage.chart.walked;c.fill(trail);if(view.u>13)lines(c,walls,'rgba(250,246,230,.85)',.09);},
   over(c,view){stage.chart.over(c,view);over(c,view,[]);}};
 }
 const count=new Map(),spots=new Map();
 for(const k of walker.visited){const [i,j]=k.split(',').map(Number),a=areaKey(i,j),name=placeNameAt(i,j);count.set(a,(count.get(a)||0)+1);if(!spots.has(name)){const w=watariCell(i,j)?watariHere(...cellCentre(i,j)):null,[i0,j0]=areaStart(...areaOf(i,j)),at=w?cellIndex(w.x,w.z):[i0+AREA_SIZE/2,j0+AREA_SIZE/2];spots.set(name,{i:at[0]+(w?.5:0),j:at[1]+(w?.5:0),text:name.replace(/^第(\d+)区　/,'$1　'),kind:'name'});}}
 const shapes=[...count].map(([key,n])=>districtShape(key,n)),i0=Math.min(...shapes.map(s=>s.i0)),j0=Math.min(...shapes.map(s=>s.j0)),current=placeNameAt(walker.i,walker.j);
 for(const [name,n] of spots)if(name===current)n.kind='here';
 const all=[...spots.values()].sort((a,b)=>Math.hypot(a.i-here.i,a.j-here.j)-Math.hypot(b.i-here.i,b.j-here.j)),gates=shapes.flatMap(s=>s.gates);
 return {area:{i0,j0,i1:Math.max(...shapes.map(s=>s.i0))+AREA_SIZE,j1:Math.max(...shapes.map(s=>s.j0))+AREA_SIZE},walker:here,names:[...all.filter(n=>n.kind==='here'),...ride,...all.filter(n=>n.kind!=='here')],
  paint(c,view){
   c.lineCap='round';c.lineJoin='round';for(const s of shapes){c.fillStyle='rgba(186,215,218,.22)';c.fill(s.ground);c.fillStyle='rgba(161,199,201,.8)';c.fill(s.walked);}
   for(const s of shapes){lines(c,s.roads,'rgba(232,214,168,.42)',.44);lines(c,s.walkedRoads,'#ecdcb0',.44);}
   if(view.u>13)lines(c,walls,'rgba(250,246,230,.85)',.09);for(const s of shapes)lines(c,s.hedges,'#abd0bf',.24);
  },over(c,view){over(c,view,gates);}};
}
const chart=createChart({sheet:chartSheet,canvas:document.querySelector('#chart'),subject:chartSubject});
for(const [id,act] of [['farther','farther'],['nearer','nearer'],['whole','whole'],['here','here']])document.querySelector('#chart-'+id).addEventListener('click',chart[act]);
chartSheet.addEventListener('keydown',e=>{
 const step=48,move={ArrowUp:[0,step],ArrowDown:[0,-step],ArrowLeft:[step,0],ArrowRight:[-step,0]}[e.code];
 if(move)chart.drag(...move);else if(e.key==='+'||e.key===';'||e.key==='=')chart.nearer();else if(e.key==='-')chart.farther();else if(e.key==='0')chart.here();else return;
 e.preventDefault();
});
// Which small map goes along on the walk: wide, close, or none.
const smallMaps=[...document.querySelectorAll('.chart-small button')];
function markSmallMap(){const now=automapShown?automapMode:'none';for(const b of smallMaps)b.setAttribute('aria-pressed',String(b.dataset.map===now));}
for(const b of smallMaps)b.addEventListener('click',()=>{automapShown=b.dataset.map!=='none';if(automapShown)automapMode=b.dataset.map;automapKey=null;markSmallMap();});
function toggleAutomapMode(){automapMode=automapMode==='area'?'near':'area';automapKey=null;drawAutomap();}
if(automap){automap.addEventListener('pointerdown',resetInput);automap.addEventListener('click',openChart);automap.addEventListener('keydown',e=>{if(e.code==='Enter'||e.code==='Space'){e.preventDefault();openChart();}});automap.addEventListener('contextmenu',e=>e.preventDefault());}

if(GRID_MODE){
 document.body.classList.add('grid-mode');
 {const label=document.querySelector('#open-book span');if(label)label.textContent='メニュー';}
 canvas.setAttribute('aria-label',canvas.getAttribute('aria-label').split('。')[0]+'。マス目を一つずつ歩きます。W/Sで一マス前後、A/Dで横へ一マス、Q/Eまたは左右矢印で90度向きを変え、Xで振り返ります。画面下半分では、上へはじくと一歩前へ（押したままで一歩ずつ進み続ける）、下へはじくと一歩後ろへ、左右へはじくとすぐに90度向きを変えます。画面のどこでも指をじっと置くと、その場所を中心に景色が静かに大きくなり、そのまま左右へ滑らせると見渡せます（左右45度ほどまで）。向きは変わりません。歩く・向きを変えるのは画面の下半分だけです。カニ歩きは画面下の左右の隅にある薄いボタンで、まん中下のvで一マス後ろへ。メニューは左下、地図は右下で、地図は触れると大きくひらきます。軽く触れると一マス進みます。');
 // The title keeps the essentials only (D026); the menu has the whole table.
 const notes=document.querySelector('.notes p');if(notes)notes.innerHTML='マス目をひとつずつ歩く旅。<br><b>はじく</b>：上で前へ、下で後ろへ、左右で向きを変える。<br><b>じっと置く</b>：その場所を拡大。そのまま滑らせて見渡す。<br>カニ歩き・メニュー・地図は画面の下に。';
 // The menu's controls are a short table of gesture and result (D026): readable at a glance, short enough that the sound
 // and subtitle switches stay in view on a phone. Keyboard notes show only where there is a keyboard.
 const book=document.querySelector('.book-controls');
 if(book)book.innerHTML='<h3>マス目を歩く</h3><dl class="moves">'
  +[['上へはじく','一歩前へ。押したままで続く'],['軽く触れる','一歩前へ'],['下へはじく・<b>v</b>','一歩後ろへ'],['左右へはじく','向きを変える'],['<b>‹ ›</b>','カニ歩き。押したままで続く'],['指をじっと置く','その場所を拡大'],['そのまま左右へ','見渡す（45度ほどまで）'],['地図をタップ','大きくひらく']].map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')
  +'</dl><p class="district-note">'+DISTRICT_NOTE+'</p><p class="keyboard-notes">PC：W / S で前後 ／ A / D で横へ一マス ／ Q E ・ ← → で向き替え ／ X で振り返る<br>Shift で早足 ／ M で地図をひらく ／ N で小さな地図の切り替え ／ H でしおり</p>';
}
// Side-step buttons (D016): pressing one is a step sideways; holding it walks on, one eased cell at a time. A press too
// quick to act before release is queued, so it is never lost. They never take focus, so the walk is not interrupted.
const sideButtons=[...document.querySelectorAll('.side-step')];
function releaseSide(e){
 if(e&&e.pointerId!==sidePointer)return;
 const command=sideHeld;if(command&&!sideActed&&started&&!paused&&pendingCommands.length<3)pendingCommands.push(command);
 sideHeld=null;sidePointer=null;for(const b of sideButtons)b.classList.remove('pressed');
}
for(const button of sideButtons){
 button.addEventListener('pointerdown',e=>{
  e.preventDefault();if(!GRID_MODE||!started||paused||contextLost||crossing||sidePointer!==null||e.button>0)return;
  sideHeld=button.dataset.command;sideActed=false;sidePointer=e.pointerId;button.classList.add('pressed');
  try{button.setPointerCapture(e.pointerId);}catch{}resumeAudio();
 });
 button.addEventListener('pointerup',releaseSide);button.addEventListener('pointercancel',releaseSide);button.addEventListener('lostpointercapture',releaseSide);
 button.addEventListener('contextmenu',e=>e.preventDefault());
}
addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;const list=document.body.classList;if(!list.contains('touch-ui'))automapKey=null;list.add('touch','touch-ui');},true);
// Touch screens get the bottom bar layout (D023): < メニュー … map > with a step-back v in the middle.
if(matchMedia('(pointer:coarse),(hover:none)').matches)document.body.classList.add('touch-ui');
let ready=false;
function begin(){if(started||contextLost||!ready||tooLow.matches)return;started=true;notices.clear();document.body.classList.add('playing');canvas.focus();audio();if(stage){announceRegion(stage.region);ashore=5.2;}}
const beginButton=document.querySelector('#begin');beginButton.addEventListener('click',begin);
const allowBegin=()=>{ready=true;if(!contextLost){beginButton.disabled=false;beginButton.removeAttribute('aria-busy');}};
// ?stage=bay, ?stage=green and ?stage=dawn start on a far island: a direct way back to it, and for its own checks.
const directStage=GRID_MODE&&new URLSearchParams(location.search).get('stage');
if(directStage&&Object.hasOwn(STAGES,directStage))openStage(directStage).then(next=>{if(!contextLost)goAshore(next,'first');},error=>console.warn('Starting on the first island.',error)).then(allowBegin);
else allowBegin();
// ?tune=1 brings the tuning panel (D032): the numbers of feel.js under your thumb while you walk. Nobody else ever loads it.
const loadTune=()=>import('./tune.js'+new URL(import.meta.url).search);
if(TUNING!==null&&GRID_MODE)loadTune().then(({openTunePanel})=>openTunePanel({canvas,changed:retuneSound})).catch(error=>console.warn('No tuning panel today.',error));
// A lost GPU context leaves a blank island: release input, stop footsteps, greetings and sound, and ask for a reload.
canvas.addEventListener('webglcontextlost',()=>{
 contextLost=true;resetInput();notices.clear();paintNotices();suspendAudio();document.body.classList.remove('travelling');beginButton.disabled=true;
 const error=document.querySelector('#error');error.textContent='島を読み込めませんでした。ページを開き直してください。';error.hidden=false;
});
// Minimal diagnostic state for development; no interface is added during play.
window.nagi={get release(){return document.querySelector('meta[name="nagi-release"]')?.content||'local'},get position(){return{x:player.x,z:player.z,yaw:player.yaw}},get camera(){return{...camera}},get turningRate(){return player.yawRate},get continuousRun(){return player.runSeconds},get surge(){return player.surge},get collisionChecks(){return collisionWorld.checks},get actualSpeed(){return player.actualSpeed},get blockedFor(){return player.blockedFor},get monuments(){return monuments.length},get renderedVertices(){return drawnVertices},get drawCalls(){return drawCalls},get started(){return started},get speed(){return Math.hypot(player.vx,player.vz)},get dragging(){return gestures.held},get fov(){return viewFov},get greetingDistance(){return lastGreetingDistance},get footsteps(){return footstepCount},get audioState(){return audioCtx?.state||'unavailable'},get footSurface(){return lastFootSurface},get worldVertices(){return terrain.count+roadChunks.reduce((n,b)=>n+b.count,0)+world.count+sea.count+scenery.reduce((n,b)=>n+b.count,0)+movingSails.reduce((n,b)=>n+b.count,0)+birdMesh.count},get places(){return [...shownPlaces]},get islanders(){return (stage?stage.npcs:npcs).length},get quality(){return stage?{...stage.quality,mirror:stage.renderer.mirror.on}:null},get greeted(){return npcs.reduce((a,n)=>a+n.index,0)},get stage(){return stage?.id||'island'},get crossing(){return crossing},get region(){return (stage?stage.region:regionTracker.current).id},get musicTrack(){return music?.trackId||null},get skyHorizon(){return [...skyMood.low]},get grid(){return walker?{held:gridGesture.held,map:automapMode,area:areaKey(walker.i,walker.j),areaNumber:(areaRegions.get(areaKey(walker.i,walker.j))?.area)||0,gates:areaGates.size,maze:maze?[maze.i0,maze.j0]:null,compass:compassTurn,zoomAnchor:[...zoomAnchor],zoom:zoomScale(),look:lookYaw,holdClicks,cell:CELL,road:roadCells.has(walker.i+','+walker.j),i:walker.i,j:walker.j,heading:walker.heading,steps:walker.steps,turns:walker.turns,bumps:walker.bumps,visited:walker.visited.size,busy:walker.busy,automap:!automap.hidden,unfolded:openSheet===chartSheet?{x:chart.view.x,y:chart.view.y,u:chart.view.u,least:chart.view.least}:null}:null}};

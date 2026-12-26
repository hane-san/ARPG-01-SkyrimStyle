// The second island: the ruined bay as a stage that island.js can walk on with its own controls, sound and pages.
// It is loaded only when someone boards the ferry (or opens ?stage=bay), so the first island starts as before.
const {BAY_CELL,BAY_SIZE,bayWorld,bayFloods,baySolid,bayOpen,bayRoads,bayProps,bayResidents,bayScenes,bayPlaces,bayRegionAt,baySurface,deckAt,BAY_ARRIVAL,BAY_LANDING}=await import('./bay-map.js'+new URL(import.meta.url).search);
const {buildBayScenery}=await import('./bay-scenery.js'+new URL(import.meta.url).search);
const {createBayRenderer}=await import('./bay-render.js'+new URL(import.meta.url).search);
const {paintBaySigns}=await import('./bay-signs.js'+new URL(import.meta.url).search);
const {BAY_TRACKS}=await import('./bay-music.js'+new URL(import.meta.url).search);
const {max}=Math;
const LOW=new Set(['grove','wheelLeg','ringLeg','crane','court','monument','frame']);
const MOOD_COLOURS=['sunColour','cloudLit','cloudShade','light','shade'],MOOD_NUMBERS=['power','sun','lamps','stars','fog','ring','mist'];
const copyMood=m=>({bands:m.bands.map(b=>new Float32Array(b)),...Object.fromEntries(MOOD_COLOURS.map(k=>[k,new Float32Array(m[k])])),...Object.fromEntries(MOOD_NUMBERS.map(k=>[k,m[k]]))});
export const BAY_NAME='夕凪の湾';
export function createBayStage({gl,reduced,GridWalker,visible}){
 const scenery=buildBayScenery();scenery.signs=paintBaySigns(scenery.signs,scenery.lightDirection,bayWorld.height);
 const renderer=createBayRenderer(gl,scenery,{reduced}),cell=(i,j)=>[i*BAY_CELL,j*BAY_CELL];
 // The meshes live on the graphics card now; the copies they were built in (some 50 MB) can go.
 scenery.chunks=scenery.movers=scenery.people=[];scenery.glows=scenery.sheer=scenery.signs=null;
 const newWalker=at=>new GridWalker(bayWorld,{origin:[0,0],cell:BAY_CELL,...at});
 let walker=newWalker(BAY_ARRIVAL),region=bayRegionAt(...cell(BAY_ARRIVAL.i,BAY_ARRIVAL.j)),candidate=null,heldFor=0;const mood=copyMood(region.mood);
 const meshes=new Map(renderer.people.map(p=>[p.id,p]));
 const npcs=bayResidents.map(r=>{const m=meshes.get(r.id),[x,z]=cell(r.i,r.j);return {x,z,y:m.offset[1],name:r.name,lines:r.lines,last:-100,index:0,get angle(){return m.angle;},set angle(v){m.angle=v;}};});
 const scenes=bayScenes.map(s=>({...s,x:s.i*BAY_CELL,z:s.j*BAY_CELL,radius:s.radius}));
 const boats=new Map(bayProps.filter(p=>p.kind==='boat').map(p=>[p.i+','+p.j,p.to]));
 // Quality follows the machine: when frames stay slow the mirror goes first, then a little sharpness.
 const quality={level:0,slow:0,scale:1,mean:.0167,before:0,trial:0,paced:false};
 // A screen that only refreshes thirty times a second (power saving) gains nothing from that, so the mirror comes back.
 function pace(dt){
  if(dt<=0||dt>=.3)return;const q=quality;q.mean+=(dt-q.mean)*.03;q.slow=q.slow*.985+(dt>(q.paced?.045:.0265)?1:0)*.015;
  if(q.trial>0){q.trial-=dt;if(q.trial<=0&&q.mean>q.before*.87){q.level=0;q.slow=0;q.paced=true;renderer.mirror.on=true;}return;}
  if(q.slow<=.72||q.level>=2)return;
  q.level++;q.slow=.2;if(q.level===1){renderer.mirror.on=false;if(!q.paced){q.before=q.mean;q.trial=3;}}else q.scale=.78;
 }
 // The mirror is only drawn when there is water to see it in: a few rays across the view look for some.
 let wateryAt=-1,watery=true;
 function seesWater(view,time){
  if(time-wateryAt<.25&&time>=wateryAt)return watery;wateryAt=time;watery=false;const half=Math.atan(view.tangent*view.aspect)*1.05,shore=scenery.map.shore;
  search:for(let r=-3;r<=3;r++){const a=view.yaw+half*r/3,dx=-Math.sin(a)/BAY_CELL,dz=-Math.cos(a)/BAY_CELL;for(let d=2;d<230;d+=5+d*.04){const i=view.x/BAY_CELL+dx*d,j=view.z/BAY_CELL+dz*d;if(shore(i,j)<-.05||bayFloods.some(f=>f.r?Math.hypot(i-f.i,j-f.j)<f.r:i>f.i0&&i<f.i1&&j>f.j0&&j<f.j1)){watery=true;break search;}if(baySolid.has(Math.round(i)+','+Math.round(j))&&!baySolid.get(Math.round(i)+','+Math.round(j)).prop&&!LOW.has(baySolid.get(Math.round(i)+','+Math.round(j)).kind))break;}}
  return watery;
 }
 const order=[...renderer.chunks];let sortedAt=-1;
 // The chart of the whole bay is drawn once from the same shoreline the walker stands on.
 const SCALE=6,chart=document.createElement('canvas');
 function drawChart(){
  const w=BAY_SIZE.i1+1,h=BAY_SIZE.j1+1;chart.width=w*SCALE;chart.height=h*SCALE;const c=chart.getContext('2d'),img=c.createImageData(w*SCALE,h*SCALE);
  for(let y=0;y<h*SCALE;y++)for(let x=0;x<w*SCALE;x++){const d=scenery.map.shore((x+.5)/SCALE-.5,(y+.5)/SCALE-.5),k=(y*w*SCALE+x)*4,a=d>.14?92:d>-.12?230:0;img.data[k]=a===92?178:226;img.data[k+1]=a===92?204:232;img.data[k+2]=a===92?204:216;img.data[k+3]=a;}
  c.putImageData(img,0,0);c.lineCap='round';c.lineJoin='round';
  const on=(i,j)=>bayRoads.has(i+','+j),line=(colour,width,pick)=>{c.strokeStyle=colour;c.lineWidth=width;c.beginPath();for(const k of bayRoads){const [i,j]=k.split(',').map(Number);if(!pick(i,j))continue;for(const [a,b] of [[i+1,j],[i,j+1]])if(on(a,b)&&pick(a,b)){c.moveTo((i+.5)*SCALE,(j+.5)*SCALE);c.lineTo((a+.5)*SCALE,(b+.5)*SCALE);}}c.stroke();};
  line('rgba(236,220,176,.62)',SCALE*.9,()=>true);line('rgba(247,236,205,.95)',SCALE*1.5,(i,j)=>!!deckAt(i,j));
 }
 drawChart();
 const stage={
  id:'bay',name:BAY_NAME,tracks:BAY_TRACKS,npcs,npcCells:bayResidents.map(r=>[r.i,r.j]),scenes,places:bayPlaces,quality,renderer,scenery,mood,
  get walker(){return walker;},get region(){return region;},
  // Back on the pier (or at the far landing), with every cell walked before still on the chart.
  arrive(to){const old=walker;walker=newWalker(to==='landing'?BAY_LANDING:BAY_ARRIVAL);walker.edges=old.edges;for(const k of old.visited)walker.visited.add(k);region=bayRegionAt(walker.x,walker.z);Object.assign(mood,copyMood(region.mood));candidate=null;return walker;},
  // Which way the boat in a cell goes, or null.
  boatAt(i,j){return boats.get(i+','+j)||null;},
  surfaceAt:baySurface,open:(i,j)=>bayOpen(i,j)?1:0,road:(i,j)=>bayRoads.has(i+','+j),
  updateRegion(x,z,dt){
   const next=bayRegionAt(x,z);let entered=null;
   if(next===region)candidate=null;else{if(candidate!==next){candidate=next;heldFor=0;}heldFor+=dt;if(heldFor>=.6){region=entered=next;candidate=null;}}
   const m=region.mood,k=1-Math.exp(-dt*.42);for(let b=0;b<4;b++)for(let q=0;q<3;q++)mood.bands[b][q]+=(m.bands[b][q]-mood.bands[b][q])*k;for(const n of MOOD_COLOURS)for(let q=0;q<3;q++)mood[n][q]+=(m[n][q]-mood[n][q])*k;for(const n of MOOD_NUMBERS)mood[n]+=(m[n]-mood[n])*k;
   return entered;
  },
  render(view,time,w,h,dt=0){
   pace(dt);
   // Nearest first, so hidden walls behind near ones cost nothing.
   if(time-sortedAt>.4||time<sortedAt){sortedAt=time;for(const c of order)c.near=(c.x-view.x)**2+(c.z-view.z)**2;order.sort((a,b)=>a.near-b.near);renderer.chunks.splice(0,order.length,...order);}
   const {x,y,z,yaw,zoom,anchor,shift,tangent}=view,aspect=w/h,f=zoom/tangent,c=Math.cos(yaw),s=Math.sin(yaw),V=[c,0,s,0,0,1,0,0,-s,0,c,0,-c*x+s*z,-y,-s*x-c*z,1];
   const project=(n,far)=>{const p=[f/aspect,0,0,0,0,f,0,0,-anchor[0]*(1-zoom),-(zoom*shift+anchor[1]*(1-zoom)),(far+n)/(n-far),-1,0,0,2*far*n/(n-far),0],out=new Float32Array(16);for(let j=0;j<4;j++)for(let i=0;i<4;i++){let v=0;for(let k=0;k<4;k++)v+=p[k*4+i]*V[j*4+k];out[j*4+i]=v;}return out;};
   renderer.render({x,y,z,yaw,zoom,anchor,shift,tangent,aspect,water:seesWater({x,z,yaw,tangent,aspect},time),vp:project(.22,3600),mirrorVP:project(1.1,3600),visible},mood,time,w,h);
   return renderer.stats;
  },
  // The bay fits the map's frame; the walked cells glow on it.
  drawChart({c,ox,oy,box},arrow,boat){
   const n=max(BAY_SIZE.i1+1,BAY_SIZE.j1+1),u=box/n,x0=ox+(box-(BAY_SIZE.i1+1)*u)/2,y0=oy+(box-(BAY_SIZE.j1+1)*u)/2;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(chart,x0,y0,(BAY_SIZE.i1+1)*u,(BAY_SIZE.j1+1)*u);
   c.fillStyle='rgba(255,200,132,.92)';const s=max(u*1.15,1.25);for(const k of walker.visited){const [i,j]=k.split(',').map(Number);c.fillRect(x0+(i+.5)*u-s/2,y0+(j+.5)*u-s/2,s,s);}
   for(const k of boats.keys()){const [i,j]=k.split(',').map(Number);boat(c,x0+(i+.5)*u,y0+(j+.5)*u,3);}
   arrow(c,x0+(walker.i+.5)*u,y0+(walker.j+.5)*u,5.2);
  }
 };
 return stage;
}

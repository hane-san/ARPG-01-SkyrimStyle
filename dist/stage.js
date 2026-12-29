// What every far island has in common (D029, D030): a walker on its own cells, moods that blend from region to region,
// a chart, and a pace for its pictures. bay.js and green.js only say what is theirs.
const {FEEL}=await import('./feel.js'+new URL(import.meta.url).search);
const {createPace}=await import('./pace.js'+new URL(import.meta.url).search);
const {max,min,exp,atan,sin,cos,hypot,round}=Math;
// Where one has walked, on every chart of a far island.
const WALKED='#f0c58c';
const MOOD_COLOURS=['sunColour','cloudLit','cloudShade','light','shade'];
export function createStage(plan,{GridWalker,visible}){
 const {id,name,cell,world,arrivals,renderer,scenery,regionAt,residents,berths}=plan,MOOD_NUMBERS=['power','sun','lamps','stars','fog','ring','mist',...plan.moodNumbers||[]];
 const copyMood=m=>({bands:m.bands.map(b=>new Float32Array(b)),...Object.fromEntries(MOOD_COLOURS.map(k=>[k,new Float32Array(m[k])])),...Object.fromEntries(MOOD_NUMBERS.map(k=>[k,m[k]]))});
 // The meshes live on the graphics card now; the copies they were built in (some 50 MB) can go.
 scenery.chunks=scenery.movers=scenery.people=[];scenery.glows=scenery.sheer=scenery.glass=scenery.signs=null;
 const first=arrivals.first,newWalker=at=>new GridWalker(world,{origin:[0,0],cell,...at});
 let walker=newWalker(first),region=regionAt(first.i*cell,first.j*cell),candidate=null,heldFor=0;const mood=copyMood(region.mood);
 const meshes=new Map(renderer.people.map(p=>[p.id,p]));
 const npcs=residents.map(r=>{const m=meshes.get(r.id);return {x:r.i*cell,z:r.j*cell,y:m.offset[1],name:r.name,lines:r.lines,last:-100,index:0,get angle(){return m.angle;},set angle(v){m.angle=v;}};});
 const scenes=plan.scenes.map(s=>({...s,x:s.i*cell,z:s.j*cell,radius:s.radius}));
 const pace=createPace();
 // What answers the walker (D046). An island without any has none, and pays nothing.
 const answers=scenery.answers||null;if(answers)answers.who.reduced=!!plan.reduced;
 // The mirror is only drawn when there is water to see it in: a few rays across the view look for some.
 let wateryAt=-1,watery=true;
 function seesWater(view,time){
  if(time-wateryAt<.25&&time>=wateryAt)return watery;wateryAt=time;watery=false;const half=atan(view.tangent*view.aspect)*1.05;
  search:for(let r=-3;r<=3;r++){const a=view.yaw+half*r/3,dx=-sin(a)/cell,dz=-cos(a)/cell;for(let d=2;d<plan.waterReach;d+=5+d*.04){const i=view.x/cell+dx*d,j=view.z/cell+dz*d;if(plan.water(i,j)){watery=true;break search;}if(plan.tall(round(i),round(j)))break;}}
  return watery;
 }
 const order=[...renderer.chunks];let sortedAt=-1;
 // The chart (D049): its ground is painted once; the roads are lines on it, in cells, so they stay sharp however near one looks.
 const chart=plan.paintChart(document.createElement('canvas')),wide=plan.size.i1+1,high=plan.size.j1+1,sheet={paper:document.createElement('canvas'),of:null,marked:new Set()};let roads=null;
 const drawRoads=c=>{c.lineCap='round';c.lineJoin='round';for(const l of roads||(roads=plan.chartLines())){if(l.fill){c.fillStyle=l.fill;c.fill(l.path);}else{c.strokeStyle=l.colour;c.lineWidth=l.width;c.stroke(l.path);}}};
 // The chart with the way walked so far, for the small map: it is kept, and a step only adds the cell it came to.
 function walkedPaper(){
  const p=sheet.paper.getContext('2d'),k=chart.width/wide;
  if(sheet.of!==walker.visited){sheet.of=walker.visited;sheet.marked.clear();sheet.paper.width=chart.width;sheet.paper.height=chart.height;p.drawImage(chart,0,0);p.setTransform(k,0,0,k,0,0);drawRoads(p);}
  p.setTransform(k,0,0,k,0,0);p.fillStyle=WALKED;
  for(const cellKey of walker.visited){if(sheet.marked.has(cellKey))continue;sheet.marked.add(cellKey);const [i,j]=cellKey.split(',').map(Number);p.fillRect(i,j,1,1);}
  return sheet.paper;
 }
 const stage={
  id,name,tracks:plan.tracks,npcs,npcCells:residents.map(r=>[r.i,r.j]),scenes,places:plan.places,pace,renderer,scenery,mood,answers,
  get walker(){return walker;},get region(){return region;},
  // Back where the ferry or the bus stops, with every cell walked before still on the chart.
  arrive(to){answers?.forget();const old=walker;walker=newWalker(arrivals[to]||first);walker.edges=old.edges;for(const k of old.visited)walker.visited.add(k);region=regionAt(walker.x,walker.z);Object.assign(mood,copyMood(region.mood));candidate=null;return walker;},
  // Which way the boat or bus in a cell goes, or null.
  berthAt(i,j){return berths.get(i+','+j)||null;},
  surfaceAt:plan.surfaceAt,open:plan.open,road:plan.road,
  // The fourth island (D031) opens as it is walked: a cell may hand something over, and a closed way may say what it waits for.
  touch(i,j){const found=plan.touch?.(i,j)||null;if(found)walker.edges.clear();return found;},
  shutAt(i,j){return plan.shut?.(i,j)||null;},
  get progress(){return plan.progress?.()||null;},
  updateRegion(x,z,dt){
   const next=regionAt(x,z);let entered=null;
   if(next===region)candidate=null;else{if(candidate!==next){candidate=next;heldFor=0;}heldFor+=dt;if(heldFor>=FEEL.air.dwell){region=entered=next;candidate=null;}}
   const m=region.mood,k=1-exp(-dt*FEEL.air.far);for(let b=0;b<4;b++)for(let q=0;q<3;q++)mood.bands[b][q]+=(m.bands[b][q]-mood.bands[b][q])*k;for(const n of MOOD_COLOURS)for(let q=0;q<3;q++)mood[n][q]+=(m[n][q]-mood[n][q])*k;for(const n of MOOD_NUMBERS)mood[n]+=(m[n]-mood[n])*k;
   return entered;
  },
  render(view,time,w,h){
   renderer.mirror.on=view.mirror!==false;
   // Nearest first, so hidden walls behind near ones cost nothing.
   if(time-sortedAt>.4||time<sortedAt){sortedAt=time;for(const c of order)c.near=(c.x-view.x)**2+(c.z-view.z)**2;order.sort((a,b)=>a.near-b.near);renderer.chunks.splice(0,order.length,...order);}
   // Tiles meet exactly at cell centres, where a walker stands; a corner exactly in the eye's own plane confuses the depth of
   // the whole tile. A centimetre and a bit to the side keeps every corner clear of it.
   const {y,yaw,zoom,anchor,shift,tangent}=view,x=view.x+.013,z=view.z+.017,aspect=view.aspect||w/h,f=zoom/tangent,c=cos(yaw),s=sin(yaw),V=[c,0,s,0,0,1,0,0,-s,0,c,0,-c*x+s*z,-y,-s*x-c*z,1];
   const project=(n,far)=>{const p=[f/aspect,0,0,0,0,f,0,0,-anchor[0]*(1-zoom),-(zoom*shift+anchor[1]*(1-zoom)),(far+n)/(n-far),-1,0,0,2*far*n/(n-far),0],out=new Float32Array(16);for(let j=0;j<4;j++)for(let i=0;i<4;i++){let v=0;for(let k=0;k<4;k++)v+=p[k*4+i]*V[j*4+k];out[j*4+i]=v;}return out;};
   renderer.render({x,y,z,yaw,zoom,anchor,shift,tangent,aspect,water:seesWater({x,z,yaw,tangent,aspect},time),vp:project(.22,3600),mirrorVP:project(1.1,3600),visible},mood,time,w,h);
   return renderer.stats;
  },
  // The small map: a window on the chart, some twenty cells wide, that goes along with the walker. The whole island at that size
  // was a cell to the pixel (D049).
  drawChart({c,ox,oy,box},arrow,berth,span=22){
   const n=min(span,max(wide,high)),u=box/n,from=(at,size)=>size<=n-2?(size-n)/2:max(-1,min(size+1-n,at+.5-n/2)),i0=from(walker.i,wide),j0=from(walker.j,high),at=(i,j)=>[ox+(i+.5-i0)*u,oy+(j+.5-j0)*u];
   c.save();c.beginPath();c.rect(ox,oy,box,box);c.clip();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
   c.drawImage(walkedPaper(),ox-i0*u,oy-j0*u,wide*u,high*u);plan.overlay?.(c,at,u,{x0:ox,y0:oy,x1:ox+box,y1:oy+box,bead:8.5});
   for(const k of berths.keys())berth(c,...at(...k.split(',').map(Number)),3.4);
   c.restore();arrow(...at(walker.i,walker.j),5.8);
  },
  // The unfolded map: the whole ground in cells, what lies over it in pixels, and the regions one has set foot in.
  chart:{wide,high,walked:WALKED,paint(c){c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(chart,0,0,wide,high);drawRoads(c);},
   over(c,view){plan.overlay?.(c,(i,j)=>view.at(i+.5,j+.5),view.u,{x0:0,y0:0,x1:view.w,y1:view.h,bead:17});},
   berths:[...berths].map(([k,to])=>{const [i,j]=k.split(',').map(Number);return {i,j,to};}),
   regions(){
    // A name stands on the open cell nearest to the middle of its own ground.
    const cells=new Map(),seen=new Set();for(const k of walker.visited){const [i,j]=k.split(',').map(Number);seen.add(regionAt(i*cell,j*cell));}
    for(let j=0;j<high;j++)for(let i=0;i<wide;i++){if(!plan.open(i,j))continue;const r=regionAt(i*cell,j*cell);if(!seen.has(r))continue;let list=cells.get(r);if(!list)cells.set(r,list=[]);list.push([i,j]);}
    return [...cells].map(([r,list])=>{const x=list.reduce((n,p)=>n+p[0],0)/list.length,y=list.reduce((n,p)=>n+p[1],0)/list.length,[i,j]=list.reduce((a,b)=>hypot(b[0]-x,b[1]-y)<hypot(a[0]-x,a[1]-y)?b:a);return {name:r.name,here:r===region,i,j};});
   }
  }
 };
 // One corner of the first picture is painted here, behind the mist, with something of everything in it. A phone prepares each
 // way of painting when it is first used, and used to do so in the middle of the first turn towards it.
 renderer.warm(mood);
 return stage;
}
// Roads on a chart, as whole cells: a way two cells wide is one broad way and no lattice. With a width they are lines instead.
export function chartRoads(roads,colour,pick=()=>true,width=0){
 const path=new Path2D();
 for(const k of roads){const [i,j]=k.split(',').map(Number);if(!pick(i,j))continue;if(!width){path.rect(i,j,1,1);continue;}for(const [a,b] of [[i+1,j],[i,j+1]])if(roads.has(a+','+b)&&pick(a,b)){path.moveTo(i+.5,j+.5);path.lineTo(a+.5,b+.5);}}
 return width?{path,colour,width}:{path,fill:colour};
}

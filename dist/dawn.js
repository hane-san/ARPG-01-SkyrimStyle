// The fourth island (D031): seven threads, a sun asleep under the sea, and a morning that opens like a flower.
// Loaded only when someone takes the plank boat (or opens ?stage=dawn), on the same stage as the bay and the terrace.
const map=await import('./dawn-map.js'+new URL(import.meta.url).search),{DAWN_CELL,DAWN_SIZE,DAWN_ARRIVAL,planAt,levelAt,wayAt,dawnGoals,dawnGates,dawnThreads,dawnHeld,dawnTouch,dawnNext,dawnShut,dawnCount,dawnOpen,dawnEver,dawnRoad,dawnWorld,dawnRegionAt,dawnSurface,dawnResidents,dawnScenes,dawnPlaces,isSea,isTall}=map;
const {buildDawnScenery}=await import('./dawn-scenery.js'+new URL(import.meta.url).search),{createDawnLook}=await import('./dawn-look.js'+new URL(import.meta.url).search);
const {createBayRenderer}=await import('./bay-render.js'+new URL(import.meta.url).search),{paintBaySigns}=await import('./bay-signs.js'+new URL(import.meta.url).search),{createStage,chartRoads}=await import('./stage.js'+new URL(import.meta.url).search);
const {DAWN_TRACKS}=await import('./dawn-music.js'+new URL(import.meta.url).search);
export const DAWN_NAME='明けもどろの島';
export function createDawnStage({gl,reduced,GridWalker,visible}){
 // How far something has come since its thread was found: 0 before, 1 when it stands. Nothing unfolds for reduced motion.
 const since=new Map(),state={amount(id,t,delay=0,span=2){if(!dawnHeld(id))return 0;if(reduced)return 1;let s=since.get(id);if(s===undefined||t<s)since.set(id,s=t);const k=Math.max(0,Math.min(1,(t-s-delay)/span));return k*k*(3-2*k);},next:dawnNext};
 const scenery=buildDawnScenery(state);scenery.signs=paintBaySigns(scenery.signs,scenery.lightDirection,dawnWorld.height,true);
 // Asked for on every frame, so that what has been found goes on opening even while nobody is looking at it.
 const weave=t=>(state.amount('tide',t),state.amount('born',t),[...dawnThreads.map(id=>state.amount(id,t,2.5,5)),state.amount('woven',t,.5,5)]);
 const renderer=createBayRenderer(gl,scenery,{reduced,look:createDawnLook(scenery.waters,weave)}),SCALE=8,{round}=Math;
 return createStage({
  id:'dawn',reduced,name:DAWN_NAME,cell:DAWN_CELL,size:DAWN_SIZE,world:dawnWorld,arrivals:{first:DAWN_ARRIVAL},renderer,scenery,tracks:DAWN_TRACKS,
  moodNumbers:['west','east','banks','towers','cover','rain','petals','motes','bubbles','milky','deep','flower','arc','isle'],
  regionAt:dawnRegionAt,residents:dawnResidents,scenes:dawnScenes,places:dawnPlaces,berths:new Map([['32,62','island']]),
  surfaceAt:dawnSurface,open:(i,j)=>dawnOpen(i,j)?1:0,road:dawnRoad,waterReach:60,water:isSea,tall:isTall,
  touch:dawnTouch,shut:dawnShut,progress:()=>({found:dawnCount(),of:dawnThreads.length,threads:dawnThreads.map(id=>({id,colour:'#'+dawnGoals.find(g=>g.id===id).colour,held:dawnHeld(id)}))}),
  paintChart(chart){
   const w=DAWN_SIZE.i1+1,h=DAWN_SIZE.j1+1;chart.width=w*SCALE;chart.height=h*SCALE;const c=chart.getContext('2d'),img=c.createImageData(w*SCALE,h*SCALE);
   for(let y=0;y<h*SCALE;y++)for(let x=0;x<w*SCALE;x++){
    const i=(x+.5)/SCALE-.5,j=(y+.5)/SCALE-.5,a=round(i),b=round(j),p=planAt(a,b),k=(y*w*SCALE+x)*4;let v=[70,140,190,0];
    if(p==='~'||p==='m')v=[126,206,206,p==='m'?150:levelAt(a,b)<-1.5?70:130];else if(p==='n')v=[255,255,255,150];else if('aAL'.includes(p))v=[60,120,170,120];else if('=i'.includes(p)||p===' ')v=[0,0,0,0];
    else if('ol'.includes(p))v=[96,84,112,215];else if('CHh'.includes(p))v=[238,226,196,215];else if('sbSUJjd'.includes(p))v=[246,232,196,210];else if(dawnEver(a,b))v=[190,214,150,170];else v=[104,158,96,185];
    img.data.set(v,k);
   }
   c.putImageData(img,0,0);const roads=new Set();for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(dawnRoad(i,j)&&!wayAt(i,j))roads.add(i+','+j);chartRoads(c,roads,SCALE,'rgba(255,240,200,.75)',SCALE*.8);return chart;
  },
  // Drawn afresh over the chart: ways that have opened, knots still tied, and where the birds are circling.
  overlay(c,at,u,frame){
   const dot=(i,j,r,fill,rim)=>{const [x,y]=at(i,j);c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=fill;c.fill();if(rim){c.lineWidth=1;c.strokeStyle=rim;c.stroke();}};
   for(const g of dawnGates){const colour='#'+dawnGoals.find(q=>q.id===g.needs).colour,open=dawnHeld(g.needs),line=g.cells.length>1;if(line&&open){const rainbow=g.kind==='rainbow',cells=g.cells;c.lineCap='round';for(const [wide,style] of rainbow?[[u*1.5,'rgba(255,255,255,.85)'],[u*.9,g.id==='arch'?'#f08a35':'#a566c8']]:[[u*1.1,g.kind==='bar'?'#f6e8c4':g.kind==='stair'?'#ffe6a0':'#d9b98a']]){c.lineWidth=Math.max(1.4,wide);c.strokeStyle=style;c.beginPath();cells.forEach(([i,j],k)=>{const [x,y]=at(i,j);k?c.lineTo(x,y):c.moveTo(x,y);});c.stroke();}}
    if(!open&&g.kind!=='rainbow'&&g.kind!=='stair')dot(...g.cells[line?Math.floor(g.cells.length/2):0],Math.max(1.8,u*.62),colour,'rgba(70,50,60,.75)');}
   // Seven small beads under the island, one for every thread.
   dawnThreads.forEach((id,k)=>{const g=dawnGoals.find(q=>q.id===id),x=frame.x0+frame.wide/2+(k-3)*8.5,y=frame.y0+frame.high+4.2;c.beginPath();c.arc(x,y,2.5,0,7);c.fillStyle=dawnHeld(id)?'#'+g.colour:'rgba(255,255,255,.14)';c.fill();c.lineWidth=.9;c.strokeStyle=dawnHeld(id)?'rgba(255,255,255,.7)':'rgba(255,255,255,.4)';c.stroke();});
   const n=dawnNext();if(n){const [x,y]=at(n.i,n.j),r=Math.max(3.4,u*1.25);c.lineWidth=1.6;c.strokeStyle='rgba(60,50,80,.7)';c.beginPath();c.arc(x,y,r+.9,0,7);c.stroke();c.strokeStyle='#ffffff';c.beginPath();c.arc(x,y,r,0,7);c.stroke();dot(n.i,n.j,r*.5,'#'+n.colour);}
  }
 },{GridWalker,visible});
}

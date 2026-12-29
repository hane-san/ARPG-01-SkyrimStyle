// The third island (D030): a terrace of old flats, playgrounds and one great greenhouse, floating on a sea of cloud.
// It is loaded only when someone takes the old bus (or opens ?stage=green), on the same stage as the bay.
const {GREEN_CELL,GREEN_SIZE,GREEN_ARRIVAL,inStream,greenWorld,greenOpen,greenRoad,greenProps,greenPads,greenResidents,greenScenes,greenPlaces,greenRegionAt,greenSurface,isBuilt,isWater,isRoof,pondDepth,rimDistance,planAt,wayAt}=await import('./green-map.js'+new URL(import.meta.url).search);
const {buildGreenScenery}=await import('./green-scenery.js'+new URL(import.meta.url).search);
const {createGreenLook}=await import('./green-look.js'+new URL(import.meta.url).search);
const {createBayRenderer}=await import('./bay-render.js'+new URL(import.meta.url).search);
const {paintBaySigns}=await import('./bay-signs.js'+new URL(import.meta.url).search);
const {createStage,chartRoads}=await import('./stage.js'+new URL(import.meta.url).search);
const {GREEN_TRACKS}=await import('./green-music.js'+new URL(import.meta.url).search);
export const GREEN_NAME='緑雨の台';
export function createGreenStage({gl,reduced,GridWalker,visible}){
 const scenery=buildGreenScenery();scenery.signs=paintBaySigns(scenery.signs,scenery.lightDirection,greenWorld.height,true);
 const renderer=createBayRenderer(gl,scenery,{reduced,look:createGreenLook(scenery.waters)}),SCALE=8,{round}=Math;
 return createStage({
  id:'green',reduced,name:GREEN_NAME,cell:GREEN_CELL,size:GREEN_SIZE,world:greenWorld,arrivals:{first:GREEN_ARRIVAL},renderer,scenery,tracks:GREEN_TRACKS,
  moodNumbers:['west','east','banks','towers','scales','cover','rain','snow','petals','leaves','motes','aurora','damp'],
  regionAt:greenRegionAt,residents:greenResidents,scenes:greenScenes,places:greenPlaces,berths:new Map(greenProps.filter(p=>p.to).map(p=>[p.i+','+p.j,p.to])),
  surfaceAt:greenSurface,open:(i,j)=>greenOpen(i,j)?1:0,road:greenRoad,waterReach:15,
  // Only the water in the hollow mirrors the estate, and nobody sees it from farther off than its banks; stream and pool show the sky.
  water:(i,j)=>pondDepth(i,j)>.05||planAt(round(i),round(j))==='w',tall:(i,j)=>isBuilt(i,j)&&!isRoof(i,j),
  paintChart(chart){
   const w=GREEN_SIZE.i1+1,h=GREEN_SIZE.j1+1;chart.width=w*SCALE;chart.height=h*SCALE;const c=chart.getContext('2d'),img=c.createImageData(w*SCALE,h*SCALE);
   // Land, water, the rim, and every block of flats as it stands.
   for(let y=0;y<h*SCALE;y++)for(let x=0;x<w*SCALE;x++){
    const i=(x+.5)/SCALE-.5,j=(y+.5)/SCALE-.5,a=round(i),b=round(j),d=rimDistance(i,j),k=(y*w*SCALE+x)*4;let v=[178,204,204,0];
    if(d>=0){v=d<.16?[226,232,216,225]:isBuilt(a,b)?[238,231,206,175]:isWater(a,b)&&('qw'.includes(planAt(a,b))||inStream(a,b))||pondDepth(i,j)>0?[120,178,206,210]:greenOpen(a,b)?[168,204,176,96]:planAt(a,b)==='P'?[196,196,190,150]:'fs'.includes(planAt(a,b))?[112,158,112,190]:[130,168,140,130];}
    img.data.set(v,k);
   }
   c.putImageData(img,0,0);const roads=new Set();for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(greenRoad(i,j))roads.add(i+','+j);
   chartRoads(c,roads,SCALE,'rgba(236,220,176,.6)',SCALE*.8);const high=new Set([...roads].filter(k=>wayAt(...k.split(',').map(Number))||isRoof(...k.split(',').map(Number))));chartRoads(c,high,SCALE,'rgba(255,214,150,.95)',SCALE*1.1);
   c.fillStyle='rgba(158,214,150,.9)';for(const k of greenPads){const [i,j]=k.split(',').map(Number);c.beginPath();c.arc((i+.5)*SCALE,(j+.5)*SCALE,SCALE*.42,0,7);c.fill();}
   return chart;
  }
 },{GridWalker,visible});
}

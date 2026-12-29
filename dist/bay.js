// The second island: the ruined bay as a stage that island.js can walk on with its own controls, sound and pages.
// It is loaded only when someone boards the ferry (or opens ?stage=bay), so the first island starts as before.
const {BAY_CELL,BAY_SIZE,bayWorld,bayFloods,baySolid,bayOpen,bayRoads,bayProps,bayResidents,bayScenes,bayPlaces,bayRegionAt,baySurface,deckAt,BAY_ARRIVAL,BAY_LANDING}=await import('./bay-map.js'+new URL(import.meta.url).search);
const {buildBayScenery}=await import('./bay-scenery.js'+new URL(import.meta.url).search);
const {createBayRenderer}=await import('./bay-render.js'+new URL(import.meta.url).search);
const {paintBaySigns}=await import('./bay-signs.js'+new URL(import.meta.url).search);
const {createStage,chartRoads}=await import('./stage.js'+new URL(import.meta.url).search);
const {BAY_TRACKS}=await import('./bay-music.js'+new URL(import.meta.url).search);
const LOW=new Set(['grove','wheelLeg','ringLeg','crane','court','monument','frame']);
export const BAY_NAME='夕凪の湾';
export function createBayStage({gl,reduced,GridWalker,visible}){
 const scenery=buildBayScenery();scenery.signs=paintBaySigns(scenery.signs,scenery.lightDirection,bayWorld.height);
 const renderer=createBayRenderer(gl,scenery,{reduced}),{shore}=scenery.map,SCALE=6;
 return createStage({
  id:'bay',reduced,name:BAY_NAME,cell:BAY_CELL,size:BAY_SIZE,world:bayWorld,arrivals:{first:BAY_ARRIVAL,landing:BAY_LANDING},renderer,scenery,tracks:BAY_TRACKS,
  regionAt:bayRegionAt,residents:bayResidents,scenes:bayScenes,places:bayPlaces,berths:new Map(bayProps.filter(p=>p.kind==='boat').map(p=>[p.i+','+p.j,p.to])),
  surfaceAt:baySurface,open:(i,j)=>bayOpen(i,j)?1:0,road:(i,j)=>bayRoads.has(i+','+j),waterReach:230,
  water:(i,j)=>shore(i,j)<-.05||bayFloods.some(f=>f.r?Math.hypot(i-f.i,j-f.j)<f.r:i>f.i0&&i<f.i1&&j>f.j0&&j<f.j1),
  tall:(i,j)=>{const s=baySolid.get(i+','+j);return !!s&&!s.prop&&!LOW.has(s.kind);},
  // The chart is drawn once from the same shoreline the walker stands on.
  paintChart(chart){
   const w=BAY_SIZE.i1+1,h=BAY_SIZE.j1+1;chart.width=w*SCALE;chart.height=h*SCALE;const c=chart.getContext('2d'),img=c.createImageData(w*SCALE,h*SCALE);
   for(let y=0;y<h*SCALE;y++)for(let x=0;x<w*SCALE;x++){const d=shore((x+.5)/SCALE-.5,(y+.5)/SCALE-.5),k=(y*w*SCALE+x)*4,a=d>.14?92:d>-.12?230:0;img.data[k]=a===92?178:226;img.data[k+1]=a===92?204:232;img.data[k+2]=a===92?204:216;img.data[k+3]=a;}
   c.putImageData(img,0,0);chartRoads(c,bayRoads,SCALE,'rgba(236,220,176,.62)',SCALE*.9);chartRoads(c,bayRoads,SCALE,'rgba(247,236,205,.95)',SCALE*1.5,(i,j)=>!!deckAt(i,j));
   return chart;
  }
 },{GridWalker,visible});
}

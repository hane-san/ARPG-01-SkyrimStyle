// The second island: the ruined bay (Toyosu, Ariake, Daiba, the bridge and the Shibaura loop). Pure data and rules:
// no DOM, WebGL or audio. Everything is measured in cells (I east, J south); one cell is 7.5 m in the game and 37.5 m of
// the real place, so the plan is 1:5. The coastlines are the real ones (Ministry of Land, Infrastructure, Transport and
// Tourism, National Land Numerical Information, administrative boundaries; simplified and turned 37 degrees so that the
// streets of the bay run along the grid). What was moved on purpose is written down in docs/bay-ruins.md.
const {waymarks}=await import('./spots.js'+new URL(import.meta.url).search);
export const BAY_CELL=7.5,BAY_GROUND=3;
const {hypot,min,max,abs,floor,round,sin,cos,PI}=Math;
const clamp=(v,a,b)=>max(a,min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
export function bayRandom(seed){let s=seed>>>0;return ()=>{s=s+0x6D2B79F5>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}

// ---- Coastlines (cells) ----
export const BAY_COASTS=Object.freeze({
 toyosu:[[53.4,44.4],[53,34.1],[53.7,33.3],[86.5,31.7],[89.4,31.8],[89.4,37.6],[92.6,37.6],[92.6,31.9],[94.7,31.9],[105,32.1],[105,39.3],[100.4,39.2],[100.8,46.8],[98.1,48.9],[56.1,46.4]],
 ariake:[[49.4,49.1],[51.1,48.6],[57.1,49.2],[58,51],[57.9,53.9],[62.2,54.1],[64.3,52.3],[93.4,54],[93.3,57],[93.1,60.3],[97.7,60.6],[100.2,59.7],[105,52],[108,60],[108,88],[103.4,91.1],[91.6,84.2],[85.5,92.8],[80.2,95.2],[61.9,88],[62,86],[48.3,85.3],[47.9,76.3]],
 daiba:[[26.7,60.8],[28.2,58.9],[31.4,58.2],[34.1,57.3],[35.7,55.4],[36.2,52.6],[35.8,50.4],[33.6,49.9],[33.7,47.8],[43.6,48.4],[44.2,49.5],[42.8,72.8],[42.1,84],[40.7,84.8],[30.1,84.1],[29.6,93.4],[5,93.2],[5.5,85.5],[8.9,85.2],[9.5,81.8],[1,81.2],[1.2,69],[7.8,60.1],[11,60.3],[12.1,60],[16.6,60.5],[26.4,61.1]],
 battery3:[[25.9,48.1],[28.3,45.2],[31.4,44.9],[35,47.5],[35,49.9],[32.6,51.1],[29.4,52.4]],
 battery6:[[18.7,41.8],[17,39.6],[19.2,37.9],[20.2,37.7],[22.4,40.7],[20.2,42.1]],
 shibaura:[[23.6,21.2],[21.6,20.2],[20.6,17.6],[17.5,15.6],[12,15.4],[10,9],[6,6.4],[-1,9],[-9,9],[-9,-8],[46,-8],[37.9,.6]],
 mole1:[[62.3,50.7],[59.8,50.5],[59.6,49.8],[60.2,49.4],[82.1,50.6],[82.6,51.3],[82,51.9]],
 mole2:[[86.4,52.2],[84.8,51.9],[84.7,51.3],[85.2,50.8],[101.2,51.8],[101.9,52.3],[101,53]],
 mole3:[[9.1,54.6],[7.7,54.8],[7.4,54.2],[7.8,53.6],[15.1,51.2],[15.4,52.2],[14.9,52.7]],
 mole4:[[17,51.7],[16.3,50.8],[23.7,47.7],[24.4,48.5],[23.8,49.3]],
 harumi:[[53.7,19.8],[53,7.4],[63.4,7],[63.2,2.7],[52.9,3.2],[52,-8],[112,-8],[106,19.6],[102.1,18.8],[76,20]],
 shinagawa:[[-14,28.3],[-2.2,23.8],[2.9,27.5],[5.4,29.4],[-4.1,43.1],[-14,41]]
});
const COASTS=Object.entries(BAY_COASTS).map(([name,p])=>({name,p,x0:min(...p.map(q=>q[0])),x1:max(...p.map(q=>q[0])),z0:min(...p.map(q=>q[1])),z1:max(...p.map(q=>q[1]))}));
function polygonDistance(p,x,z){
 let d=Infinity,inside=false;
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const ax=p[j][0],az=p[j][1],bx=p[i][0],bz=p[i][1],dx=bx-ax,dz=bz-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1);
  d=min(d,hypot(x-ax-dx*t,z-az-dz*t));
  if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)inside=!inside;
 }
 return inside?d:-d;
}
// Signed distance to the nearest shore in cells: positive on land, negative on water (exact near the shore).
export function shoreDistance(i,j){
 let best=-6;
 for(const c of COASTS){if(i<c.x0-3||i>c.x1+3||j<c.z0-3||j>c.z1+3)continue;const d=polygonDistance(c.p,i,j);if(d>best)best=d;}
 return best;
}
const coastOf=name=>BAY_COASTS[name];

// ---- Ground ----
const noise=(x,z)=>sin(x*.71+sin(z*.43)*1.7)*sin(z*.62+x*.19)*.5+sin(x*1.9+z*1.3)*sin(z*1.7-x*.8)*.25;
// Flooded floors lie a hand's breadth under the sea's mirror, so the walker crosses the reflection itself.
export const BAY_FLOOD=-.14;
export const bayFloods=Object.freeze([
 {id:'pyramid',i0:64.5,j0:81.4,i1:75.5,j1:88.6},
 {id:'saucer',i:84,j:73.5,r:2.5}
]);
export function groundHeight(i,j){
 const shore=shoreDistance(i,j);
 let h=BAY_GROUND+noise(i,j)*.13;
 // The mound at the point, with the ring that the evening sun passes through.
 h+=2.6*Math.exp(-(((i-57)/1.5)**2+((j-36)/1.4)**2)*1.1)+2.2*Math.exp(-(((i-57)/1.4)**2+((j-43.4)/1.1)**2)*1.2);
 h+=1.5*Math.exp(-(((i-96.5)/2)**2+((j-44)/2)**2));
 h+=1.8*Math.exp(-(((i-7)/2.6)**2+((j-66.5)/2.4)**2));
 h+=1.3*Math.exp(-(((i-95)/3)**2+((j-72)/3.4)**2));
 // Battery number three: the stone rim, the bank just behind it and the sunken court, as the real one has.
 const bank=polygonDistance(coastOf('battery3'),i,j);
 if(bank>0){
  const gate=ease((i-32.2)/.9)*(1-ease((abs(j-48.6)-.55)/.5));
  h=BAY_GROUND+mix(3.3*ease(bank/.7)*(1-ease((bank-1.15)/1.5)),0,gate)+noise(i,j)*.08;
 }
 // The crescent beach: sand slides under the water between the two arms of the bay.
 const beach=beachAmount(i,j);
 if(beach>0)h=mix(h,mix(-.75,BAY_GROUND,ease((shore+.35)/3)),beach);
 for(const f of bayFloods){
  const d=f.r?f.r-hypot(i-f.i,j-f.j):min(i-f.i0,f.i1-i,j-f.j0,f.j1-j);
  if(d>-.95)h=mix(h,BAY_FLOOD,clamp((d+.95)/.95,0,1));
 }
 // Beaten-down lanes: roads stay level so that the walk along them is calm.
 return h;
}
export function beachAmount(i,j){
 if(i<26||i>39.5||j<49.5||j>61.5)return 0;
 const d=polygonDistance(coastOf('daiba'),i,j);if(d<-3)return 0;
 return ease((i-26.4)/1.6)*(1-ease((i-38.3)/.9))*ease((j-50)/1.4)*(1-ease((j-60.3)/.9));
}

// ---- Decks: bridges, piers and the one guideway that can be walked ----
// Each deck follows a centre line in cells; heights are metres at the listed points, eased between them, and level around
// a corner so both lanes of a turn meet.
const deck=(id,half,points,extra={})=>{
 const at=[0];for(let k=1;k<points.length;k++)at.push(at[k-1]+hypot(points[k][0]-points[k-1][0],points[k][1]-points[k-1][1]));
 return Object.freeze({id,half,points,at,length:at[at.length-1],...extra});
};
export const bayDecks=Object.freeze([
 deck('pier',.5,[[50.5,39],[53.2,39],[54.6,39]],{h:[1.75,1.9,BAY_GROUND],style:'pier'}),
 deck('fujimi',.5,[[56,45.4],[56,46.6],[56,48],[56,49.2],[56,50.5]],{h:[BAY_GROUND,3.5,4.3,3.5,BAY_GROUND],style:'stone'}),
 deck('kiyari',1,[[74.5,45.9],[74.5,47.3],[74.5,50],[74.5,52.7],[74.5,54.1]],{h:[BAY_GROUND,4.2,6.4,4.2,BAY_GROUND],style:'arch'}),
 deck('stub',1,[[80.5,33.4],[80.5,30],[80.5,26.6]],{h:[BAY_GROUND,6.3,9.4],style:'broken'}),
 deck('nozomi',1,[[49.6,60.5],[47.4,60.5],[45.6,60.5],[43.8,60.5],[41.9,60.5]],{h:[BAY_GROUND,4.4,5.7,4.4,BAY_GROUND],style:'girder'}),
 deck('yume',1,[[50.4,79.5],[48,79.5],[45.2,79.5],[42.4,79.5],[40.4,79.5]],{h:[BAY_GROUND,4.6,6.2,4.6,BAY_GROUND],style:'grand'}),
 deck('guideway',.5,[[57.4,70],[54.4,70],[52,70],[45,70],[38,70],[35.4,70],[32.4,70]],{h:[BAY_GROUND,5.6,9.6,10.4,9.6,5.6,BAY_GROUND],style:'guideway'}),
 deck('rainbow',1,[[40.5,50.9],[40.5,43.5],[24.5,43.5],[24.5,30],[24.5,14],[24.5,3.5],[15.5,3.5],[15.5,12.5],[21.4,12.5]],
  {h:[BAY_GROUND,7.6,16.2,18,15.6,12.2,9,5.9,BAY_GROUND],style:'suspension'}),
 deck('quay',.5,[[21,16.6],[21,21.4]],{h:[BAY_GROUND,1.8],style:'pier'})
]);
export const BRIDGE=Object.freeze({x:24.5,towers:[39.5,21.5],anchors:[45.2,14.6],towerTop:56,half:1});
function deckProfile(d,s){
 const {at,h}=d;let k=1;while(k<at.length-1&&s>at[k])k++;
 const a=at[k-1],b=at[k];let lo=a,hi=b;
 // Around a real corner the deck is level for one half width, so inner and outer lanes agree.
 if(turns(d,k-1))lo=min(b,a+d.half);if(turns(d,k))hi=max(lo+1e-6,b-d.half);
 return mix(h[k-1],h[k],clamp((s-lo)/(hi-lo),0,1));
}
const turns=(d,k)=>{const p=d.points;if(k<=0||k>=p.length-1)return false;return (p[k][0]===p[k-1][0])!==(p[k+1][0]===p[k][0]);};
export function deckHeight(d,s){return deckProfile(d,clamp(s,0,d.length));}
// The deck over a point, or null. `s` runs along the centre line.
export function deckAt(i,j){
 for(const d of bayDecks){
  let best=null;
  for(let k=1;k<d.points.length;k++){
   const [ax,az]=d.points[k-1],[bx,bz]=d.points[k],len=d.at[k]-d.at[k-1],t=((i-ax)*(bx-ax)+(j-az)*(bz-az))/(len*len),u=clamp(t,0,1);
   const ox=abs(i-ax-(bx-ax)*u),oz=abs(j-az-(bz-az)*u),off=max(ox,oz);
   if(off<=d.half+1e-6&&(!best||off<best.off))best={deck:d,s:d.at[k-1]+u*len,off};
  }
  if(best){best.height=deckProfile(d,best.s);return best;}
 }
 return null;
}

// ---- Cells ----
export const BAY_SIZE=Object.freeze({i0:0,j0:0,i1:104,j1:95});
const key=(i,j)=>i+','+j,edge=(i,j,ni,nj)=>key(i,j)+'>'+key(ni,nj);
export const bayRoads=new Set(),baySolid=new Map(),bayWalls=new Set(),bayFloors=new Map(),bayLots=[];
const wall=(a,b,c,d)=>{bayWalls.add(edge(a,b,c,d));bayWalls.add(edge(c,d,a,b));};
function road(...points){
 for(let k=1;k<points.length;k++){
  let [i,j]=points[k-1];const [ni,nj]=points[k],di=Math.sign(ni-i),dj=Math.sign(nj-j);
  bayRoads.add(key(i,j));while(i!==ni||j!==nj){i+=di;j+=dj;bayRoads.add(key(i,j));}
 }
}
const floorRect=(kind,i0,j0,i1,j1)=>{for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)bayFloors.set(key(i,j),kind);};
// Streets. The long axis of Toyosu looks due west at the evening sun.
road([55,39],[98,39]);road([55,40],[98,40]);
road([54,35],[54,43]);road([54,43],[56,43],[56,53],[60,53]);road([60,34],[60,46]);road([60,46],[88,46]);
road([74,40],[74,60]);road([75,40],[75,60]);road([80,39],[80,27]);road([81,39],[81,27]);
road([87,33],[87,47]);road([96,34],[96,46]);road([87,39],[96,39]);
road([50,60],[92,60]);road([50,61],[76,61]);road([50,51],[50,84]);road([60,53],[60,69]);
road([74,61],[74,80]);road([75,61],[75,80]);road([50,69],[98,69]);road([92,56],[92,84]);road([66,60],[66,69]);
road([50,79],[74,79]);road([50,80],[74,80]);road([62,80],[62,86]);road([79,69],[79,90]);road([79,84],[92,84]);
road([49,60],[41,60]);road([49,61],[41,61]);road([49,79],[41,79]);road([49,80],[41,80]);
road([41,50],[41,83]);road([40,50],[40,62]);road([33,49],[41,49]);
road([10,62],[41,62]);road([24,62],[24,92]);road([25,62],[25,92]);road([8,79],[41,79]);road([8,80],[41,80]);road([32,63],[32,79]);
road([10,62],[10,79]);road([24,72],[41,72]);road([10,72],[24,72]);
for(const d of bayDecks)for(let j=BAY_SIZE.j0;j<=BAY_SIZE.j1;j++)for(let i=BAY_SIZE.i0;i<=BAY_SIZE.i1;i++){const at=deckAt(i,j);if(at&&at.deck===d&&at.off<=d.half-.4)bayRoads.add(key(i,j));}
floorRect('plaza',56,70,72,78);floorRect('plaza',62,81,78,89);floorRect('plaza',18,63,30,71);floorRect('plaza',33,74,40,84);
floorRect('board',10,61,37,63);floorRect('plaza',80,70,88,77);floorRect('plaza',20,84,29,90);floorRect('plaza',17,5,23,11);
floorRect('tile',76,59,90,61);

// A lot is a piece of ground a building or thicket fills; its cells cannot be entered.
function lot(kind,i,j,w,d,h=0,extra={}){
 const cells=[];for(let b=j;b<j+d;b++)for(let a=i;a<i+w;a++)cells.push([a,b]);
 const item={kind,i,j,w,d,h,seed:(i*7349+j*911+w*31+d)>>>0,x:(i+(w-1)/2)*BAY_CELL,z:(j+(d-1)/2)*BAY_CELL,...extra};
 for(const [a,b] of cells)baySolid.set(key(a,b),item);
 bayLots.push(item);return item;
}
const free=(i,j,w,d)=>{for(let b=j;b<j+d;b++)for(let a=i;a<i+w;a++)if(shoreDistance(a,b)<.42||baySolid.has(key(a,b))||bayRoads.has(key(a,b))||bayFloors.has(key(a,b))||deckAt(a,b)||beachAmount(a,b)>.15)return false;return true;};
// Halls you can walk into: walls on the rim, openings where named, pillars between cells.
export const bayHalls=[];
function hall(id,i0,j0,i1,j1,doors,h,extra={}){
 const open=new Set(doors.map(([a,b,c,d])=>edge(a,b,c,d)));
 const side=(a,b,c,d)=>{if(!open.has(edge(a,b,c,d)))wall(a,b,c,d);};
 for(let i=i0;i<=i1;i++){side(i,j0,i,j0-1);side(i,j1,i,j1+1);}
 for(let j=j0;j<=j1;j++){side(i0,j,i0-1,j);side(i1,j,i1+1,j);}
 floorRect(extra.floor||'hall',i0,j0,i1,j1);bayHalls.push({id,i0,j0,i1,j1,doors,h,...extra});
}
hall('marketWest',62,34,72,38,[[67,38,67,39],[62,36,61,36],[72,36,73,36]],15);
hall('marketEast',75,34,79,38,[[77,38,77,39],[75,36,74,36]],12);
// The arcade: a covered street between two rows of shuttered shops.
export const bayArcade=Object.freeze({i0:77,i1:89,j:60});

// Landmarks first (they decide what the rest may fill).
lot('towerPair',19,65,3,3,46,{id:'sphereWest'});lot('towerPair',27,65,3,3,40,{id:'sphereEast'});
lot('ship',3,77,7,2,20);
lot('gateTower',21,87,2,3,54,{id:'gateWest'});lot('gateTower',27,87,2,3,54,{id:'gateEast'});
lot('capsule',13,66,2,2,38);lot('dish',13,87,3,3,24);
lot('pyramidLeg',67,82,1,1);lot('pyramidLeg',73,82,1,1);lot('pyramidLeg',67,88,1,1);lot('pyramidLeg',73,88,1,1);
lot('monument',64,73,1,2,46);lot('crane',88,34,1,1,40);lot('crane',94,35,1,1,46);
lot('wheelLeg',36,81,1,1);lot('wheelLeg',38,81,1,1);lot('wheelLeg',36,84,1,1);lot('wheelLeg',38,84,1,1);
lot('sento',90,62,2,2,7);lot('watertower',70,63,1,1,27);
lot('ringLeg',57,38,1,1);lot('ringLeg',57,41,1,1);
lot('court',20,8,1,1,0,{id:'loopTree'});
// The saucer hall: a ring wall with gates west, north and south, open to the sky in the middle.
for(let b=69;b<=78;b++)for(let a=79;a<=89;a++){
 const r=hypot(a-84,b-73.5);if(r<3.05||r>4.35)continue;
 if((b===73&&a<84)||(a===84))continue;
 baySolid.set(key(a,b),{kind:'saucer'});
}
// Shops of the arcade.
for(let i=77;i<=89;i+=2){if(i<=88){lot('shop',i,59,min(2,90-i),1,6.5,{face:2});lot('shop',i,61,min(2,90-i),1,6.5,{face:0});}}

// Filling. Seeded, never on streets, floors, decks, shores or already used ground.
const seeded=bayRandom(20261226);
function fill(kind,list,h){for(const [i,j,w,d] of list){if(free(i,j,w,d))lot(kind,i,j,w,d,h[0]+floor(seeded()*(h[1]-h[0])));}}
// Toyosu: towers of flats south of the avenue, sheds and thickets round the old yard.
fill('tower',[[62,42,2,2],[65,42,2,3],[68,42,2,2],[71,42,2,3],[77,42,2,2],[80,42,2,3],[83,42,2,2]],[38,66]);
fill('frame',[[83,35,3,2],[57,43,2,2]],[14,22]);
fill('warehouse',[[89,42,3,2],[98,34,2,4],[93,42,2,2]],[8,10]);
fill('shop',[[90,38,2,1],[98,42,2,1]],[5,7]);
// Ariake: slabs of flats in parallel rows, the way Showa and Soviet planners both drew them.
fill('danchi',[[62,56,4,1],[62,58,4,1],[68,56,6,1],[68,58,6,1],[77,56,6,1],[84,56,7,1],[52,63,7,1],[52,65,7,1],[52,67,7,1],[61,63,4,1],[61,65,4,1],[61,67,4,1],[68,65,5,1],[68,67,5,1],[77,64,6,1],[77,66,6,1],[84,64,5,1],[84,66,7,1]],[14,25]);
fill('frame',[[52,56,3,2],[56,56,3,2],[94,62,2,2],[53,53,2,2],[90,71,2,3],[94,64,3,2]],[12,26]);
fill('tower',[[52,82,2,2],[56,82,2,3],[81,80,2,2],[84,80,3,2],[88,80,2,3],[95,76,2,2],[96,80,2,2],[52,72,3,2],[52,75,3,3],[95,71,2,2]],[24,52]);
fill('grove',[[69,53,4,2],[77,53,4,1],[82,53,3,2],[94,66,4,2],[81,87,3,2],[96,84,2,2],[76,70,2,3],[76,75,2,3],[65,53,3,2]],[0,1]);
// Daiba: hotels and department stores by the beach, pines on the cape, thickets in the great empty squares.
fill('tower',[[42,53,1,3],[42,64,1,3],[35,65,3,2],[38,65,2,2],[34,68,2,3],[13,74,3,2],[17,74,2,3],[28,74,3,3],[20,74,3,2]],[20,44]);
fill('frame',[[37,68,3,2],[11,82,3,2],[17,82,3,2],[26,82,2,1],[27,76,2,2],[16,66,2,2],[34,75,2,2]],[10,24]);
fill('danchi',[[12,76,4,1],[18,78,4,1],[26,78,5,1]],[12,18]);
fill('grove',[[3,70,3,2],[7,69,2,3],[4,74,3,2],[8,64,1,2],[6,87,4,2],[11,90,3,2],[17,90,3,1],[33,63,2,1],[36,63,2,1],[12,64,2,1],[28,72,3,1],[20,70,2,1],[34,82,1,2]],[0,1]);
// Shibaura: warehouses along the wharf outside the loop.
fill('warehouse',[[11,5,3,3],[11,10,3,3],[28,1,3,4],[27,7,3,3],[18,14,3,1]],[8,13]);
fill('tower',[[6,1,3,2],[11,1,3,2],[32,1,2,2]],[26,48]);
// Single things that stand in a cell of their own.
export const bayProps=[];
function prop(kind,i,j,extra={}){if(baySolid.has(key(i,j)))return false;const item={kind,i,j,x:i*BAY_CELL,z:j*BAY_CELL,seed:(i*193+j*7919)>>>0,...extra};if(extra.solid!==false)baySolid.set(key(i,j),{kind,prop:true});bayProps.push(item);return true;}
prop('statue',19,60);
prop('boat',51,40,{solid:true,to:'island'});prop('boat',20,21,{solid:true,to:'point'});
prop('phone',61,41);prop('postbox',73,41);prop('tram',69,41);prop('busstop',59,68);prop('busstop',78,68);prop('busstop',42,61);prop('kiosk',73,62);prop('rocketRide',30,64);prop('panda',29,69);prop('carousel',35,77);
prop('vending',61,62);prop('vending',88,58);prop('vending',39,63);prop('bigtree',30,48);prop('kettle',29,49);prop('piano',18,8);prop('televisions',66,62);prop('satellite',69,75);prop('mosaic',57,74);prop('mosaic',71,71);
prop('pine',37,51);prop('pine',12,61);prop('pine',15,61);prop('pine',34,62);prop('pine',9,66);prop('globe',26,74);prop('clock',26,63);prop('umbrellas',36,60,{solid:false});prop('whale',67,36,{solid:false});prop('hull',91,34,{solid:false});
prop('car',69,46);prop('car',84,40);prop('car',59,60);prop('car',50,74);prop('car',41,67);prop('car',25,36);prop('car',24,27);prop('car',25,18);prop('car',24,10);prop('car',12,72);prop('car',88,69);prop('car',29,43);
prop('truck',77,46);prop('truck',95,40);prop('truck',38,80);prop('robot',47,60,{solid:false});

// Weeds win everywhere else: single trees, clumps of pampas, rubble and forgotten cars on open ground, never on a street,
// a floor, a deck or the sand, and never two in a row, so nothing is ever closed off.
{
 const rnd=bayRandom(77031),quiet=(i,j)=>{for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)if(baySolid.get(key(i+a,j+b))?.prop)return false;return true;};
 const kept=new Set(['54,41','53,41','54,42','33,60','86,37','65,35','67,57','62,74','34,80','31,49','19,10','21,16','21,15']);
 for(let j=1;j<=94;j++)for(let i=1;i<=99;i++){
  const k=key(i,j),roll=rnd(),pick=rnd();
  if(roll>.24||kept.has(k)||baySolid.has(k)||bayRoads.has(k)||bayFloors.has(k)||shoreDistance(i,j)<.6||deckAt(i,j)||beachAmount(i,j)>.05||(polygonDistance(coastOf('battery3'),i,j)>0)||!quiet(i,j))continue;
  const west=i<44,wild=pick<.5?(west&&j>58?'pine':j>50&&pick<.2?'ginkgo':'tree'):pick<.72?'susuki':pick<.82?'rubble':pick<.9?'car':pick<.95?'lampost':'antenna';
  prop(wild,i,j,{solid:wild!=='susuki'});
 }
}

// The concrete blocks that hold the great bridge's cables: nobody walks through one (#18).
for(const j of [14,15])for(const i of [23,26])baySolid.set(key(i,j),{kind:'anchorage'});

// ---- Residents: caretaking machines and the few people who stayed ----
export const bayResidents=Object.freeze([
 {id:'ferryman',i:54,j:41,name:'渡し守',look:'ferry',lines:['舟は、呼べば来るよ。\n急ぐ人が、いなくなったからね。','西をごらん。橋の向こうに日が沈む。\nここでは、ずっと沈みかけなんだ。','地面に、小さな灯りが三つ並んでいたらね。\nその先は、寄り道していい場所だよ。']},
 {id:'weigher',i:65,j:35,name:'目方をはかる機械',look:'robot',lines:['ホンジツノ　ニュウカ：ヒカリ、八キロ。\n……テンジョウカラ、デス。','クジラハ　ウリモノデハ　アリマセン。\nミンナ、ソウ　イイマス。']},
 {id:'welder',i:86,j:37,name:'船を直す人',look:'person',lines:['この船はもう浮かばない。\nでも、直しかけのまま置いてはいけなくて。','起重機は、朝になると少し向きが変わる。\n風のせいだと思うことにしている。']},
 {id:'laundress',i:67,j:57,name:'干しものをする人',look:'person',lines:['五階の人の分も、ついでにね。\nいつ帰ってきてもいいように。','ここの棟は、隣の国の団地とそっくりなんだって。\n図面だけ、海を渡ったのかしら。']},
 {id:'shopkeeper',i:83,j:60,name:'商店街の売り子',look:'robot',lines:['イラッシャイマセ。\nキョウハ　アメガ　ゼンピン　ムリョウデス。','シャッターノ　エハ、ワタシガ　カキマシタ。\nニ、三ジュウネン　カケテ。']},
 {id:'cosmonaut',i:62,j:74,name:'宇宙服の人',look:'cosmonaut',lines:['帰ってきたら、誰もいなかった。\nだから、広場の時計だけ合わせておいた。','空の輪は、昔ぼくらが途中まで作ったものだ。\nきれいだろう。途中だから。']},
 {id:'guide',i:70,j:81,name:'案内の機械',look:'robot',lines:['コノサキ、サカサマノ　ヤネ。\nミズノナカニ、タダシイ　ヤネ。','トウジツケンハ、ドノヒデモ　ツカエマス。']},
 {id:'wheelman',i:34,j:80,name:'観覧車の番人',look:'person',lines:['一周に、いまは一晩かかる。\n降りるころには朝だよ。','灯りは数えないほうがいい。\nときどき、ひとつ多いから。']},
 {id:'announcer',i:24,j:66,name:'放送係',look:'robot',lines:['コチラハ、球体放送。\nホンジツモ、ホウソウ事故ハ　アリマセン。','ダレモ　ミテイナクテモ、\nテンキヨホウハ　ツヅケマス。']},
 {id:'bather',i:33,j:60,name:'浜の人',look:'person',lines:['海が赤いうちに、足だけひたすの。\nそれで一日が終わったことになる。','あの橋、夜は七色だったのよ。\nいまは空のほうが、七色ね。']},
 {id:'gunner',i:31,j:49,name:'台場の守り手',look:'person',lines:['砲台は、一度も撃たなかった。\nそれがここの、いちばんの自慢です。','石垣は二百年まえのもの。\n新しいものから、先に壊れましたね。']},
 {id:'gardener',i:19,j:10,name:'環の庭師',look:'person',lines:['ぐるりと降りてきたでしょう。\n目が回るくらいが、ちょうどいい。','車の音がしなくなって、鳥が戻りました。\n輪の中は、風がないから。']}
]);
// ---- What waits where a way ends (D047) ----
// Each stands on the last cell of a way and looks along `heading`; the thing itself is straight ahead. They are found by
// wandering: nothing counts, lists or keeps them. `clear` says that the tree or the wreck of that cell makes room.
export const baySecrets=Object.freeze([
 ['signals',14,6,0,'信号機のなる木','熟したものから、青になる。\n赤いのは、まだ酸っぱい。',true],
 ['harp',19,16,2,'橋をひく','車の音がやんでから、\n風が、端から端までひいている。'],
 ['cannon',27,48,3,'一度だけ鳴る大砲','二百年、一度も撃っていない。\nこれは、数に入れないでほしい。'],
 ['puppets',61,42,1,'影絵の窓','部屋の人は、もう越していった。\n影だけが、稽古をつづけている。'],
 ['scales',70,42,2,'光をはかる天秤','本日の入荷、夕日をひと皿。\nつりあうものが、見あたらない。',true],
 ['claw',76,33,1,'起重機の見習い','外の大きいのに憧れて、\nつかむ練習を、つづけている。',true],
 ['bottle',88,33,1,'びんの中の進水式','本物は、まだ直しかけ。\n先に、こちらが海へ出た。'],
 ['lost',94,44,0,'忘れもの係の倉庫','傘は、持ち主の足音を待っている。\nちがっても、いちおう開いてみる。'],
 ['cinema',77,65,1,'棟のあいだの映画館','上映は、誰かが立ちどまったら。\n馬は、まだ一度も着いていない。',true],
 ['laundry',70,57,1,'ひとりで踊る洗濯もの','着る人が帰ってくるまで、\n練習をしているそうです。',true],
 ['letters',62,64,3,'配りそびれた手紙','宛て先の棟は、もうない。\nそれでも、ときどき飛んでみる。',true],
 ['aquarium',82,67,0,'海だったころの部屋','水はみんな引いたのに、\nこの部屋だけ、返し忘れている。'],
 ['lift',42,67,0,'呼んでいない昇降機','上へまいります、と言って、\n海をのせて、降りてきた。'],
 ['greeting',80,54,0,'向こう岸の窓','誰かが、窓をひとつずつつけて、\nあいさつを送ってくる。'],
 ['flyer',53,74,1,'飛ぶはずだった車','広告では、来年だった。\nいまも、ときどき試している。',true],
 ['stars',52,71,1,'野ざらしの天象儀','屋根がなくなったので、\n本物のとなりに映している。',true],
 ['band',87,81,0,'閉会式の楽団','閉会のあいさつが、まだない。\nだから、演奏もつづいている。',true],
 ['jelly',93,84,3,'泳ぐ傘','雨の降らなくなった街で、\n傘は、泳ぐことをおぼえた。'],
 ['angler',87,89,2,'星を釣る機械','街の下にも、空があるらしい。\n小さいのは、上の空へ返している。'],
 ['visitor',51,85,3,'ひとつ多い灯り','観覧車の灯りを数えると、\nときどき、ひとつ余る。'],
 ['bones',35,84,2,'夜のクジラ','市場の天井から降りて、\n暗いあいだだけ、泳ぎに来る。'],
 ['horn',5,65,3,'霧に返事をする笛','ここにいます、と鳴らすと、\nしばらくして、ここにも、と返る。'],
 ['pinwheels',6,92,3,'風を待つ岸','かざぐるまにも、順番がある。\nいちばん手前は、すこし気が早い。'],
 ['clocks',12,75,2,'そろわない時計','どれも、自分が正しいと思っている。\n人が来ると、いちおう合わせる。'],
 ['train',15,66,2,'車の屋根の終着駅','線路の先がなくなった日に、\nここを終点と決めたらしい。',true]
].map(([id,i,j,heading,name,words,clear=false])=>Object.freeze({id,i,j,heading,name,words,clear})));
// ---- Quiet scenes: look for a moment and words appear ----
export const bayScenes=Object.freeze([
 {id:'bay-ring',i:57,j:39.5,radius:26,name:'夕日をくぐらせる輪',words:'輪の真ん中に、日が落ちていく。\n誰が測ったのか、狂いがない。'},
 {id:'bay-whale',i:67,j:36,radius:22,name:'市場のクジラ',words:'天井から、大きな骨が吊られている。\n値札には「見るだけ」とある。'},
 {id:'bay-hull',i:91,j:35,radius:24,name:'直しかけの船',words:'船の名は、途中まで塗り直されている。\n最後の一文字を、海が待っている。'},
 {id:'bay-tv',i:66,j:62,radius:12,name:'積まれたテレビ',words:'砂嵐の中に、ときどき歌番組が映る。\n拍手だけが、よく聞こえる。'},
 {id:'bay-cosmos',i:64,j:73.5,radius:24,name:'のぼっていく塔',words:'細い軌跡の先に、小さな船。\n六十年、のぼりつづけている。'},
 {id:'bay-pyramid',i:70,j:85,radius:26,name:'逆さまの殿堂',words:'四つの角錐が、水の下でまっすぐ立つ。\nどちらが本物か、足もとが知っている。'},
 {id:'bay-wheel',i:37,j:81,radius:30,name:'灯りの残る観覧車',words:'ひとつだけ、窓のあたたかい箱がある。\nゆっくり、てっぺんへ向かっている。'},
 {id:'bay-statue',i:19,j:60,radius:15,name:'灯をかかげる人',words:'火のあったところに、鳥が巣をかけた。\n夜になると、そこだけ明るい。'},
 {id:'bay-battery',i:30,j:48,radius:14,name:'砲台あとの桜',words:'火薬のかわりに、花びらが積もっている。\n季節は、もう数えていない。'},
 {id:'bay-midspan',i:24.5,j:30,radius:11,name:'橋のまんなか',words:'海の上で、街がふたつとも見える。\nどちらへ帰るのだったか、少し忘れる。'},
 {id:'bay-loop',i:20,j:8,radius:14,name:'環の底の木',words:'道がひとまわりする間に、\n一本の木が、ここまで大きくなった。'},
 // Told half a cell ahead of the last cell, where the thing is seen.
 ...baySecrets.map(q=>({id:'secret:'+q.id,i:q.i+[0,.5,0,-.5][q.heading],j:q.j+[-.5,0,.5,0][q.heading],radius:5,name:q.name,words:q.words}))
]);

// ---- Places, regions, skies ----
export const bayPlaces=Object.freeze([
 ['夕凪の突端','TOYOSU POINT',54,39,2],['見るだけの市場','THE OLD MARKET',67,36,4],['直しかけの船溜まり','THE SLIPWAY',90,38.5,4],
 ['途切れた橋','BRIDGE TO NOWHERE',80.5,28,1.6],['木遣りの橋','THE ARCH BRIDGE',74.5,50,2],['おなじ窓の団地','ROWS OF WINDOWS',66,57,4],
 ['有明銀座','ARIAKE GINZA',83,60,5],['のぼる塔の広場','COSMOS SQUARE',62,75,3.4],['円盤会館','THE SAUCER HALL',84,73.5,2.4],
 ['逆さ角錐の殿堂','THE INVERTED HALL',70,85,4],['夢の大橋','THE LANTERN BRIDGE',45.2,79.5,2.4],['一晩でまわる観覧車','THE SLOW WHEEL',36,79.5,3],
 ['空の軌道','THE EMPTY LINE',45,70,3],['球体の放送塔','THE SPHERE TOWER',24,66,2.6],['夕浜','THE EVENING BEACH',33,60,3],
 ['灯をかかげる人','THE LANTERN BEARER',19,61,1.6],['第三台場','BATTERY NO. 3',30,49,1.9],['虹の橋','THE RAINBOW BRIDGE',24.5,30,4],
 ['環の庭','THE LOOP GARDEN',20,9,2.6],['石の船の岬','CAPE OF THE STONE SHIP',10,78,2.6],['凱旋門の団地','THE GATE TOWERS',24.5,88,1.8]
].map(([name,en,i,j,r])=>Object.freeze([name,en,i*BAY_CELL,j*BAY_CELL,r*BAY_CELL])));

const c=h=>[parseInt(h.slice(0,2),16)/255,parseInt(h.slice(2,4),16)/255,parseInt(h.slice(4,6),16)/255];
// A mood is one whole evening: four sky bands from the horizon to the zenith, the sun, the two cloud tones, the light it
// throws and what is lit below. `sun` is the height of the disc (negative: already set), `lamps` how much is alight.
const mood=(bands,sunColour,cloudLit,cloudShade,light,shade,more)=>Object.freeze({bands:bands.map(c),sunColour:c(sunColour),cloudLit:c(cloudLit),cloudShade:c(cloudShade),light:c(light),shade:c(shade),power:1,sun:.075,lamps:.5,stars:0,fog:1,ring:.5,mist:.4,...more});
const region=(id,name,en,track,rects,m)=>Object.freeze({id:'bay-'+id,name,en,track,rects,mood:m});
export const BAY_REGIONS=Object.freeze([
 region('bridge','虹の橋','THE RAINBOW BRIDGE','bayBridge',[[22,14,27,46],[27,41,42,46]],mood(['ffbe6a','ff8172','9b62bd','26357f'],'fff0c0','ffb48c','6a4b91','ffab6c','6a6cb0',{sun:.06,ring:.8,lamps:.75,stars:.25,fog:.8})),
 region('battery','第三台場','BATTERY NO. 3','bayBattery',[[25,44,35,53]],mood(['f0e6a4','b4d39c','5fa39c','2a5880'],'fff6c8','f3eab8','5b8a88','ffdc94','5f8f96',{sun:.035,lamps:1,stars:.2,ring:.35,mist:.8})),
 region('loop','環の庭','THE LOOP GARDEN','bayLoop',[[-10,-10,46,22]],mood(['fff1dc','eed3d6','aebcdf','7192c6'],'fffdf0','fffaf0','a9a6c6','ffe6c6','93a3cb',{sun:.095,lamps:.4,ring:.55,mist:.7})),
 region('market','見るだけの市場','THE OLD MARKET','bayMarket',[[61,24,85,47]],mood(['ffe3a6','f7bd8c','8db6b0','2e6c86'],'fff3c4','ffdba6','6d8b94','ffc684','5d8b98',{sun:.085,lamps:.45,ring:.45})),
 region('dock','直しかけの船溜まり','THE SLIPWAY','bayDock',[[86,24,106,49]],mood(['ffa272','e46f7c','7d5b9c','2a3d76'],'ffe0a8','ff9d7c','5e4581','ff9660','60609f',{sun:.045,lamps:.7,stars:.15})),
 region('point','夕凪の突端','TOYOSU POINT','bayPoint',[[44,24,60,48]],mood(['ffd596','ff9f7e','c68dae','456a9c'],'fff2c8','ffc39a','806898','ffb274','7580ad',{sun:.075,lamps:.5,ring:.6,fog:.72})),
 region('arcade','有明銀座','ARIAKE GINZA','bayArcade',[[76,57,93,63]],mood(['ffc4a2','de8cb0','8a78c0','37478f'],'ffe6b4','ffb49c','6c5a9c','ffb082','7a72b4',{sun:.03,lamps:1,stars:.3})),
 region('flats','おなじ窓の団地','ROWS OF WINDOWS','bayFlats',[[48,46,106,68]],mood(['ffc9ac','d993b8','887fc2','384a92'],'ffe9bc','ffbca4','6f609f','ffb488','7a78b8',{sun:.035,lamps:.95,stars:.25})),
 region('pyramid','逆さ角錐の殿堂','THE INVERTED HALL','bayPyramid',[[61,79,106,96]],mood(['ff8a6e','c95388','5b3d94','1b2055'],'ffd59a','ff8f80','4d3479','ff7f64','5b4a94',{sun:.03,lamps:.85,stars:.7,ring:.9,fog:.85})),
 region('cosmos','のぼる塔の広場','COSMOS SQUARE','bayCosmos',[[48,66,106,79]],mood(['fadcc0','a6d2c4','4f99ae','213e7c'],'fff6da','f6e2cc','4e7f9a','ffd6a2','4f86a4',{sun:.05,lamps:.6,stars:.45,ring:1,fog:.85})),
 region('wheel','一晩でまわる観覧車','THE SLOW WHEEL','bayWheel',[[27,73,60,86]],mood(['ff9fbc','8f6fce','3e4daa','0f153d'],'ffc4b4','e08fc0','3b3a80','c98fc4','4d58aa',{sun:-.05,power:.55,lamps:1.25,stars:1,ring:.7})),
 region('cape','石の船の岬','CAPE OF THE STONE SHIP','bayCape',[[0,64,16,96],[16,82,32,96]],mood(['e6ebdf','b8cfd6','7f9fc0','47638d'],'fffbe6','f4f2e6','7c93ae','f6e4c4','7f9bb8',{sun:.055,lamps:.45,mist:1.2,fog:1.35,ring:.35})),
 region('beach','夕浜','THE EVENING BEACH','bayBeach',[[0,46,48,96]],mood(['ffdcc2','ffafbf','b7a3de','6b90d2'],'fff4d6','ffd6cc','a088bc','ffc2a6','9a93cc',{sun:.065,lamps:.6,ring:.6}))
]);
export const BAY_HOME=BAY_REGIONS.find(r=>r.id==='bay-point');
const regionCells=new Map();
export function bayRegionAt(x,z){
 const i=round(x/BAY_CELL),j=round(z/BAY_CELL),k=key(i,j);let r=regionCells.get(k);
 if(!r){r=BAY_REGIONS.find(q=>q.rects.some(([a,b,p,s])=>i>=a&&i<=p&&j>=b&&j<=s))||BAY_HOME;regionCells.set(k,r);}
 return r;
}

// ---- Standing and stepping ----
const standing=new Map();
export function bayOpen(i,j){
 const k=key(i,j);let v=standing.get(k);
 if(v===undefined){
  v=false;
  if(i>=BAY_SIZE.i0&&i<=BAY_SIZE.i1&&j>=BAY_SIZE.j0&&j<=BAY_SIZE.j1&&!baySolid.has(k)){
   const at=deckAt(i,j),on=at&&at.off<=at.deck.half-.4;
   // Beside a deck's end the ground is free again once the deck has come down to it.
   v=on||(!(at&&abs(at.height-groundHeight(i,j))>.8)&&shoreDistance(i,j)>=.42&&shoreOk(i,j));
  }
  standing.set(k,v);
 }
 return v;
}
// The moles, the bird island and the far shores are scenery.
const reachable=['toyosu','ariake','daiba','battery3','shibaura'].map(coastOf);
const shoreOk=(i,j)=>groundHeight(i,j)>-.3&&reachable.some(p=>polygonDistance(p,i,j)>0)&&i<99.6&&!(j<22&&(j<1||i<9||i>35));
export function bayHeight(x,z){
 const i=x/BAY_CELL,j=z/BAY_CELL,a=round(i),b=round(j),at=deckAt(a,b);
 if(at&&at.off<=at.deck.half-.4){const here=deckAt(i,j);if(here&&here.deck===at.deck)return here.height;return at.height;}
 return groundHeight(i,j);
}
export const bayWalkable=(x,z)=>bayOpen(round(x/BAY_CELL),round(z/BAY_CELL));
// A step joins two open cells whose floors meet at the shared side: a deck and the ground beside it never do.
export function bayStep(i,j,ni,nj){
 if(abs(ni-i)+abs(nj-j)!==1||!bayOpen(i,j)||!bayOpen(ni,nj)||bayWalls.has(edge(i,j,ni,nj)))return false;
 const t=.49,a=bayHeight((i+(ni-i)*t)*BAY_CELL,(j+(nj-j)*t)*BAY_CELL),b=bayHeight((ni+(i-ni)*t)*BAY_CELL,(nj+(j-nj)*t)*BAY_CELL);
 // Nor does anyone step down the outer face of a rampart.
 return abs(a-b)<.75&&abs(bayHeight(i*BAY_CELL,j*BAY_CELL)-bayHeight(ni*BAY_CELL,nj*BAY_CELL))<3.3;
}
export const bayWorld=Object.freeze({
 height:bayHeight,walkable:bayWalkable,
 move(x,z,dx,dz){const i=round(x/BAY_CELL),j=round(z/BAY_CELL),ni=round((x+dx)/BAY_CELL),nj=round((z+dz)/BAY_CELL);return bayStep(i,j,ni,nj)?{x:x+dx,z:z+dz}:{x,z};}
});
export const BAY_ARRIVAL=Object.freeze({i:51,j:39,heading:3}),BAY_LANDING=Object.freeze({i:21,j:21,heading:0});
export function bayReach(i=BAY_ARRIVAL.i,j=BAY_ARRIVAL.j){
 const seen=new Map([[key(i,j),null]]),queue=[[i,j]];
 for(let n=0;n<queue.length;n++){const [a,b]=queue[n];for(const [di,dj] of [[0,-1],[1,0],[0,1],[-1,0]]){const k=key(a+di,b+dj);if(!seen.has(k)&&bayStep(a,b,a+di,b+dj)){seen.set(k,[a,b]);queue.push([a+di,b+dj]);}}}
 return seen;
}
export function baySurface(x,z){
 const i=round(x/BAY_CELL),j=round(z/BAY_CELL),at=deckAt(i,j);
 if(at&&at.off<=at.deck.half-.4)return at.deck.style==='pier'?'sand':'stone';
 if(beachAmount(i,j)>.4||groundHeight(i,j)<.3)return 'sand';
 return bayRoads.has(key(i,j))||bayFloors.has(key(i,j))?'stone':'grass';
}
// Three little lamps in a row, where the way to one of the places that wait turns off (D047).
export const bayMarks=waymarks(baySecrets,BAY_ARRIVAL,bayStep,{skip:(i,j)=>!!deckAt(i,j)});

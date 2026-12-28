// The ground of the northern byways (Issue #21, D038, D039): a hollow, a spit of sand with still water behind it, and floors
// that carry the walker over water and over the edge of the gorge. Grid travel only: useGridTerrain asks for it, and without
// it the land is the old one. Pure numbers, nothing is drawn here. Places are given in cells; terrain.js and northways.js share them.
export const NORTHLAND=Object.freeze({
 // Two-metre ground instead of eight, in metres: west, east, north, south, all of them multiples of eight. All that changes
 // lies within it, but for the spit's southern flank, which runs on into the fine ground that has always been there.
 fine:[112,216,-224,-128],
 // The hollow of white flowers: how low its floor lies, how high its rim is, and how far from the middle it all happens.
 hollow:{at:[22,-29],floor:2.6,rim:6.2,flat:2.6,crest:12.5,outer:29},
 // A spit of sand grows from the beach and curls round; the water behind it is still.
 spit:{line:[[16.5,-25.4],[16.7,-24],[17.1,-22.8],[18.2,-21.5],[19.6,-21],[22,-21],[23.6,-21.1],[24.4,-21.9]],top:.85,crest:2.3,fall:.32},
 pool:{at:[20.7,-22.55],reach:[26,9.6]},
 // Stones across it, one bend after another; the floor over them is one line, so nobody has to jump.
 stones:{way:[[20,-24],[20,-23],[21,-23],[21,-22],[22,-22],[22,-21]],level:.34,half:.8},
 // The lookout: three cells of planks that start flush with the rim of the gorge and run out between two old rocks.
 deck:{row:-50,from:-6.56,to:-3.56,half:2.4}});
const northEase=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
export const northLine=(x,z,line)=>{let best=Infinity;for(let k=1;k<line.length;k++){const [ax,az]=line[k-1],[bx,bz]=line[k],dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));best=Math.min(best,Math.hypot(x-ax-dx*t,z-az-dz*t));}return best;};
// `old` is the height of the land as it was.
export function northland(origin,cell,old){
 const at=([i,j])=>[origin[0]+i*cell,origin[1]+j*cell],{hollow:H,spit:S,pool:P,stones,deck:D}=NORTHLAND;
 const [hx,hz]=at(H.at),[px,pz]=at(P.at),line=S.line.map(at),way=stones.way.map(at),box=(list,m)=>[Math.min(...list.map(p=>p[0]))-m,Math.max(...list.map(p=>p[0]))+m,Math.min(...list.map(p=>p[1]))-m,Math.max(...list.map(p=>p[1]))+m];
 const inside=([a,b,c,d],x,z)=>x>=a&&x<=b&&z>=c&&z<=d,shore=box([...line,[px-P.reach[0],pz-P.reach[1]],[px+P.reach[0],pz+P.reach[1]]],12),over=box(way,stones.half);
 const deck={x0:origin[0]+D.from*cell,x1:origin[0]+D.to*cell,z:origin[1]+D.row*cell,half:D.half};deck.level=old(deck.x0,deck.z);
 // How far from the middle of the hollow a place is, on a ring that is not quite round.
 const ring=(x,z)=>{const a=x-hx,b=z-hz,d=Math.hypot(a,b);return d*(1+.05*Math.sin(3*Math.atan2(b,a)+1)+.025*Math.sin(5*Math.atan2(b,a)));};
 // How far outside the pool a place is, in metres; less than nothing within it.
 const beyondPool=(x,z)=>{const u=(x-px)/P.reach[0],v=(z-pz)/P.reach[1],r=(u**4+v**4)**.25;return (r-1)*(Math.abs(u)>Math.abs(v)?P.reach[0]:P.reach[1]);};
 const ground=(x,z,h)=>{
  const d=ring(x,z);
  if(d<H.outer&&h>-1){const rim=Math.max(H.rim,h);return d<H.crest?H.floor+(rim-H.floor)*northEase(H.flat,H.crest,d):h+(rim-h)*(1-northEase(H.crest,H.outer,d));}
  if(!inside(shore,x,z))return h;
  const s=beyondPool(x,z);
  // The pool falls away quickly at its edge, so that its shore stays a clean line; the beach behind it is a little higher.
  if(s<0)h=Math.min(h,Math.max(-1.6,s*.34));else if(h>-.4)h=Math.max(h,Math.min(.42,s*.3));
  return Math.max(h,S.top-Math.max(0,northLine(x,z,line)-S.crest)*S.fall*(1+.12*Math.sin(x*.31)));
 };
 const onStones=(x,z)=>inside(over,x,z)&&northLine(x,z,way)<=stones.half,onDeck=(x,z)=>x>=deck.x0&&x<=deck.x1&&Math.abs(z-deck.z)<=deck.half;
 return {at,ground,ring,beyondPool,deck,way,line,poolAt:[px,pz],
  // Whether a floor lies over the land here, and how high it is.
  onFloor:(x,z)=>onDeck(x,z)||onStones(x,z),
  floor:(x,z,h)=>onDeck(x,z)?Math.max(h,deck.level):onStones(x,z)?Math.max(h,stones.level):h};
}

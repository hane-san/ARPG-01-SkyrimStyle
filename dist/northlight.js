// The evenings (Issue #21, D038, D040, D041). The last three byways of the north: the evening that stays at the water's edge of the bay, with lamps
// across the water and reeds against the sun; and, back in the daylight of the meadow, a house that lies at anchor in the air
// with its shadow on the grass. Grid travel only. Its random numbers are its own.
// And the cliff of the small island, where the sky before the far snow has an hour.
const {bywayKit,SHADOW}=await import('./byways.js'+new URL(import.meta.url).search);
const {northLine}=await import('./northland.js'+new URL(import.meta.url).search);
export const NORTHLIGHT=Object.freeze({
 // Along this line of cells it is always evening; so many metres from it the evening begins to thin, and so many away it is day.
 shore:[[4,-21],[4,-25],[6,-29],[9,-30.5],[13,-28],[16,-25],[17.5,-21.7],[24.4,-21.9]],near:11,far:32,
 sky:[[.91,.73,.60],[.45,.50,.66]],
 // The sun stands low over the western shore: degrees south of west, and over the horizon.
 sun:[12,7.5],
 // Three boathouses on stilts off the western shore: middle in metres from the origin of the grid, width, depth, roof.
 boathouses:[[37.4,-171.2,3.9,3.7,'9a8f8c'],[37.6,-165,4.6,4.4,'8b95a0'],[38.6,-158.4,3.9,3.6,'a88f82']],
 // The house in the air: where its middle hangs, how high its deck lies over the grass below, half its length and half its width.
 house:{at:[16.68,-31.5],up:12,hull:[5.4,2.8],roof:[2.3,1.9,3.5]}});
// The direction of the sun when it stands so many degrees over the sea.
export function sunAt(degrees,out=[0,0,0]){const az=NORTHLIGHT.sun[0]*Math.PI/180,alt=degrees*Math.PI/180;out[0]=-Math.cos(alt)*Math.cos(az);out[1]=Math.sin(alt);out[2]=Math.cos(alt)*Math.sin(az);return out;}
export const SUNSET=Object.freeze(sunAt(NORTHLIGHT.sun[1]));
// The cliff that looks to the far snow (D041): the one place where the sky knows an hour. Whoever comes finds the blue of the
// day; whoever stays sees it turn to gold and then to dusk, once, and there it rests. Walking away brings the day back.
// Middle in cells, metres of the whole sky and metres to the first breath of it. Each hour: how far on (0 to 1), the sky at the
// horizon and overhead, how much of an evening it is, the height of the sun, and the light on the snow. The first is the day.
export const CLIFF=Object.freeze({at:[-.35,-17.2],near:10,far:29,rest:.5,
 hours:[[0,null,null,0,21,[1.02,1,.95]],[.5,[.95,.83,.64],[.52,.61,.73],.62,12,[1.12,.94,.68]],[1,[.90,.64,.57],[.37,.39,.58],1,3.2,[1.16,.72,.66]]]});
export function cliffAt(origin,cell){const x0=origin[0]+CLIFF.at[0]*cell,z0=origin[1]+CLIFF.at[1]*cell,{near,far}=CLIFF;
 return (x,z)=>{const t=Math.max(0,Math.min(1,(far-Math.hypot(x-x0,z-z0))/(far-near)));return t*t*(3-2*t);};}
// What the sky wants to be: the sky of the district, the hour on the cliff over it, and over both the evening of the bay.
export function skyOver(sky,bay,cliff,hour){
 const h=Math.max(0,Math.min(1,hour)),k=h<CLIFF.hours[1][0]?0:1,a=CLIFF.hours[k],b=CLIFF.hours[k+1],u=(h-a[0])/(b[0]-a[0]),t=u*u*(3-2*u),mix=(p,q,s)=>p+(q-p)*s,both=(p,q,s)=>p.map((v,i)=>mix(v,q[i],s));
 const at=n=>both(both(sky[n],both(a[n+1]||sky[n],b[n+1],t),cliff),NORTHLIGHT.sky[n],bay),dusk=cliff*mix(a[3],b[3],t);
 return {low:at(0),high:at(1),dusk:dusk+(1-dusk)*bay,sun:dusk+bay>0?(dusk*mix(a[4],b[4],t)+bay*NORTHLIGHT.sun[1])/(dusk+bay):CLIFF.hours[0][4],glow:cliff*Math.min(1,h/CLIFF.hours[1][0])**1.5,snow:both(a[5],b[5],t)};
}
// How much of an evening it is at a place, from 0 to 1.
export function eveningAt(origin,cell){
 const line=NORTHLIGHT.shore.map(([i,j])=>[origin[0]+i*cell,origin[1]+j*cell]),{near,far}=NORTHLIGHT;
 return (x,z)=>{const t=Math.max(0,Math.min(1,(far-northLine(x,z,line))/(far-near)));return t*t*(3-2*t);};
}
// The light of the low sun, for the sky and for whatever mirrors it.
export const sunLight=`uniform float uDusk;uniform vec3 uSun;
vec3 sunGlow(vec3 ray){float a=max(0.,1.-dot(ray,uSun));return vec3(.21,.09,.0)*exp(-a*9.)+vec3(.24,.19,.11)*exp(-a*190.);}
`;
// Lamps: windows whose red goes beyond one. By day they are glass, in the evening somebody is at home. Each lays a broken road
// of light on the water below it.
export const LAMP=[1.99,.77,.40];
export const lampsOf=origin=>NORTHLIGHT.boathouses.flatMap(([x,z,w,d],n)=>(n===1?[-1.2,1.2]:[0]).map(o=>[origin[0]+x+w/2,1.25+1.35,origin[1]+z+o]));
export const eveningWater=origin=>`vec3 eveningWater(vec3 col,vec3 p,vec3 ray,float wave,float ripple){
 float flat_=max(.001,length(ray.xz));vec2 d=ray.xz/flat_;
 float along=dot(d,normalize(uSun.xz)),low=1.-smoothstep(.05,.34,abs(ray.y));
 col*=mix(vec3(1.),vec3(.98,.88,.88),uDusk);
 col+=uDusk*vec3(.95,.52,.24)*low*(smoothstep(.93,1.,along+.012*wave)*(.07+.34*smoothstep(.2,.95,ripple+.5*wave))+.05*smoothstep(.3,1.,along));
 float lit=0.;
 ${lampsOf(origin).map(([x,y,z])=>`{vec2 w=vec2(${x.toFixed(2)},${z.toFixed(2)})-p.xz;float t=dot(w,d);if(t>0.){float side=abs(w.x*d.y-w.y*d.x)+.25*wave,rise=abs(ray.y)/flat_*t;lit+=(1.-smoothstep(.12,.55+.006*t,side))*smoothstep(.2,1.3,rise)*(1.-smoothstep(${(y+.4).toFixed(2)},${(y+3.4).toFixed(2)},rise));}}`).join('\n ')}
 return col+uDusk*vec3(1.,.62,.26)*min(1.,lit)*(.16+.34*smoothstep(-.1,.8,ripple+.4*wave));
}`;
// The one still shade under the house: its hull and its roof, each thrown from its own height to the north-east, as the shade of
// the great bowl is. Written once, for the light and for the test that holds it against the house.
export const houseAt=(origin,cell,height)=>{const {at,up}=NORTHLIGHT.house,x=origin[0]+at[0]*cell,z=origin[1]+at[1]*cell;return [x,height(x,z)+up,z];};
export const houseShade=([x,y,z])=>{
 const {hull:[a,b],roof:[c,d,r]}=NORTHLIGHT.house,f=n=>n.toFixed(3);
 return `float houseShade(vec3 p){
 float up=${f(y)}-p.y;vec2 q=p.xz-vec2(${f(x)},${f(z)})-vec2(${f(SHADOW[0])},${f(SHADOW[1])})*up;
 if(up<4.||abs(q.x)>9.||abs(q.y)>9.)return 0.;
 vec2 h=pow(abs(q)/vec2(${f(a)},${f(b)}),vec2(2.4));
 vec2 e=abs(q-vec2(${f(SHADOW[0]*r-.4)},${f(SHADOW[1]*r)}))-vec2(${f(c)},${f(d)});
 return max(1.-smoothstep(.78,1.2,h.x+h.y),1.-smoothstep(-.22,.22,max(e.x,e.y)));
}`;};
// Reeds: cell, how many, how far they spread, how tall, and whether the wind takes them.
export const REEDS=Object.freeze([
 [16.42,-23.62,22,1.1,2.9,1],[16.5,-22.62,26,1.3,3.2,1],[16.28,-22.05,16,1,2.6,0],[16.05,-24.25,16,.9,2.5,0],[15.05,-24.42,20,1.2,2.8,1],[14.5,-24.75,18,1.2,2.6,0],[14.05,-25.35,12,1,2.2,0],
 [17.52,-22.62,18,.9,2.7,0],[17.62,-23.35,14,.8,2.4,0],[18.47,-22.52,20,.9,2.7,1],[19.95,-22.62,15,.7,2.7,1],[20.5,-21.7,16,.9,2.4,0],[22.62,-23.62,16,1,2.4,0],[23.4,-21.72,14,.8,2.3,0]]);
export function buildNorthlight({box,cone,sphere,branch,quad,tri,height,hex,sceneryBatch,cellCentre,CELL:C,origin,hang}){
 const {rnd,tone,leaf,spray,vine,LIME,OLD,WOOD,PALE,CREAM,LEAF,BRASS}=bywayKit({tri,branch,height,hex},290641),{sin,cos,PI,min,max,abs,hypot}=Math;

 // 22. Lamps across the water.
 const dark=hex('6f6558'),plank=['a3957f','988a75','ac9e88'].map(hex);
 NORTHLIGHT.boathouses.forEach(([mx,mz,w,d,tint],n)=>{
  const x=origin[0]+mx,z=origin[1]+mz,y=1.25,h=2.15,roof=hex(tint),wall=plank[n%3],x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2;
  for(const a of [x0+.25,x,x1-.25])for(const b of [z0+.25,z1-.25])branch([a,height(a,b)-.3,b],[a,y,b],.11,dark);
  box(x,y-.16,z,w+.9,.16,d+.7,PALE);
  // Walls of upright boards, two tones.
  for(let k=0;k<8;k++)for(const s of [z0,z1])quad([x0+w*k/8,y,s],[x0+w*(k+1)/8,y,s],[x0+w*(k+1)/8,y+h,s],[x0+w*k/8,y+h,s],k%2?wall:tone(wall,.93));
  for(let k=0;k<8;k++)for(const s of [x0,x1])quad([s,y,z0+d*k/8],[s,y,z0+d*(k+1)/8],[s,y+h,z0+d*(k+1)/8],[s,y+h,z0+d*k/8],k%2?wall:tone(wall,.93));
  // The roof runs towards the water, so its gable looks across.
  const top=y+h+1.35,e=.45;for(const s of [-1,1])for(let k=0;k<5;k++){const a=k/5,b=(k+1)/5,Z=t=>z+s*(d/2+e)*(1-t),Y=t=>y+h-.28+(top-y-h+.28)*t;quad([x0-e,Y(a),Z(a)],[x1+e,Y(a),Z(a)],[x1+e,Y(b)+.04,Z(b)],[x0-e,Y(b)+.04,Z(b)],k%2?roof:tone(roof,1.06));}
  for(const s of [x0,x1])tri([s,y+h,z0],[s,y+h,z1],[s,top-.1,z],tone(wall,.97));
  // Lit windows: over the water, on both sides, and beside the door.
  const pane=(p,q,r,s,bar)=>{quad(p,q,r,s,LAMP);const m=(a,b)=>a.map((v,k)=>(v+b[k])/2);branch(m(p,q),m(s,r),.025,bar);branch(m(p,s),m(q,r),.025,bar);for(const [a,b] of [[p,q],[q,r],[r,s],[s,p]])branch(a,b,.045,CREAM);};
  const across=(X,Z,s,v=.5)=>pane([X+s*.03,y+.7,Z-v],[X+s*.03,y+.7,Z+v],[X+s*.03,y+1.85,Z+v],[X+s*.03,y+1.85,Z-v],CREAM);
  for(const o of n===1?[-1.2,1.2]:[0])across(x1,z+o,1,n===1?.75:.95);across(x0,z+(n===1?1.15:.95),-1);
  for(const s of [-1,1])pane([x-.5,y+.85,(s>0?z1:z0)+s*.03],[x+.5,y+.85,(s>0?z1:z0)+s*.03],[x+.5,y+1.8,(s>0?z1:z0)+s*.03],[x-.5,y+1.8,(s>0?z1:z0)+s*.03],CREAM);
  quad([x0-.03,y,z-.75],[x0-.03,y,z+.1],[x0-.03,y+1.85,z+.1],[x0-.03,y+1.85,z-.75],hex('5f7378'));
  box(x+w*.2,top-.5,z+.5,.34,.95,.34,OLD);
 });
 {
  const [ax,az]=[origin[0]+37.6,origin[1]-165],y=1.25;
  // Boards from the beach to the middle one, and from one to the next.
  for(let k=0;k<7;k++){const t=k/6,x=origin[0]+31.75+t*3.1,g=height(x,az-.35)+.06;box(x,max(g,.25+t*.9)-.05,az-.35,.42,.07,1.15,plank[k%3]);}
  for(const s of [-1,1])for(let k=0;k<4;k++)box(ax-.4,y-.1,az+s*(2.75+k*.36),1.1,.07,.3,plank[(k+1)%3]);
  // What they left outside: a net over a rail, floats, a boat under the northern house.
  for(const z of [-1.4,1.4])branch([ax-2.9,height(ax-2.9,az+1.9+z*.4)-.2,az+1.9+z*.4],[ax-2.9,y+1.05,az+1.9+z*.4],.04,dark);branch([ax-2.9,y+1,az+1.3],[ax-2.9,y+1,az+2.5],.03,dark);
  for(let k=0;k<7;k++)branch([ax-2.9,y+1,az+1.35+k*.19],[ax-2.75+.06*sin(k*2),y+.1,az+1.45+k*.17],.012,LIME);
  for(let k=0;k<3;k++)sphere(ax-2.55,y+.16,az-1.5-k*.34,.15,.15,.15,[hex('c98f74'),CREAM,hex('8fa3a6')][k],7,4);
  const bx=origin[0]+41.6,bz=origin[1]-171.4;for(let k=0;k<6;k++){const u=-1.7+k*.57,v=u+.57,W=t=>.62*Math.sqrt(max(0,1-(t/1.75)**2)),Y=t=>.12+.16*(t/1.7)**2;for(const s of [-1,1]){quad([bx+u,-.14,bz+s*W(u)*.45],[bx+v,-.14,bz+s*W(v)*.45],[bx+v,Y(v)+.16,bz+s*W(v)],[bx+u,Y(u)+.16,bz+s*W(u)],hex('7c8f96'));}quad([bx+u,-.02,bz-W(u)*.6],[bx+v,-.02,bz-W(v)*.6],[bx+v,-.02,bz+W(v)*.6],[bx+u,-.02,bz+W(u)*.6],PALE);}
  box(bx+.2,.1,bz,.22,.05,1,PALE);
  sceneryBatch(ax+1,az,13);
 }

 // 27. Reeds against the sun. Thin blades and plumes, all of them solid colour: what makes them dark is the light behind.
 const straw=['8f8a62','7f8059','a0966c'].map(hex),plume=['b7a07f','a78f72'].map(hex);
 const reed=(x,y,z,h,yaw)=>{
  const lx=rnd(-.13,.13)*h,lz=rnd(-.13,.13)*h,c=straw[(rnd(0,3)|0)%3],at=t=>[x+lx*t*t,y+h*t,z+lz*t*t],dx=cos(yaw),dz=sin(yaw),w=.017;
  const a=at(0),m=at(.55),b=at(1);for(const [p,q] of [[a,m],[m,b]]){tri([p[0]-dx*w,p[1],p[2]-dz*w],[p[0]+dx*w,p[1],p[2]+dz*w],q,c);tri([p[0]+dz*w,p[1],p[2]-dx*w],[p[0]-dz*w,p[1],p[2]+dx*w],q,c);}
  for(let k=0;k<4;k++){const p=at(.3+k*.15+rnd(0,.08)),t=yaw+k*2.4+rnd(-.4,.4),l=h*rnd(.2,.3),X=cos(t),Z=sin(t),s=.03,e=[p[0]+X*l*.5,p[1]+l*.62,p[2]+Z*l*.5],f=[p[0]+X*l,p[1]+l*.42,p[2]+Z*l];tri([p[0],p[1]-.02,p[2]],[e[0]-Z*s,e[1],e[2]+X*s],[e[0]+Z*s,e[1],e[2]-X*s],c);tri([e[0]-Z*s,e[1],e[2]+X*s],f,[e[0]+Z*s,e[1],e[2]-X*s],c);}
  const o=plume[(rnd(0,2)|0)%2],l=rnd(.3,.46);for(let k=0;k<3;k++){const t=yaw+k*2.1,X=cos(t),Z=sin(t);tri([b[0],b[1]-.05,b[2]],[b[0]+X*.09+lx*.12,b[1]+l*.45,b[2]+Z*.09+lz*.12],[b[0]+X*.05+lx*.4,b[1]+l,b[2]+Z*.05+lz*.4],o);tri([b[0],b[1]-.05,b[2]],[b[0]-X*.06+lx*.1,b[1]+l*.4,b[2]-Z*.06+lz*.1],[b[0]+X*.05+lx*.4,b[1]+l,b[2]+Z*.05+lz*.4],tone(o,.93));}
 };
 for(const [i,j,n,spread,tall,sways] of REEDS){
  const [x,z]=cellCentre(i,j),base=height(x,z);
  for(let k=0;k<n;k++){const a=rnd(0,PI*2),r=spread*Math.sqrt(rnd(0,1)),X=cos(a)*r,Z=sin(a)*r*1.5,bed=max(-1,height(x+X,z+Z))-.1,h=tall*rnd(.68,1.08);if(sways)reed(X,bed-base,Z,h-min(0,bed),rnd(0,PI));else reed(x+X,bed,z+Z,h-min(0,bed),rnd(0,PI));}
  if(sways)hang(x,base,z,i*3+j,0,.42,5);else sceneryBatch(x,z,5);
 }

 // 18. The house that lies at anchor in the air. Planks and a keel like a boat's, a cabin, a tree in a tub, somebody's washing;
 // a rope goes down to a stone in the grass. Its shadow is in the light itself (houseShade) and does not move.
 {
  const [x,y,z]=houseAt(origin,C,height),[L,B]=NORTHLIGHT.house.hull,[ra,rb,rh]=NORTHLIGHT.house.roof,strake=['d9d2c2','c4bcab','8fa7aa','cfc7b6'].map(hex);
  const W=u=>B*max(0,1-abs(u/L)**2.4)**(1/2.4),K=u=>2.1*max(0,1-(u/L)**2)**.55,P=(u,t)=>{const a=t*PI/2;return [x+u,y-K(u)*sin(a),W(u)*cos(a)];},n=14;
  const U=k=>-L*cos(PI*k/n);
  for(let k=0;k<n;k++)for(const s of [-1,1])for(let q=0;q<4;q++){const c=[P(U(k),q/4),P(U(k+1),q/4),P(U(k+1),(q+1)/4),P(U(k),(q+1)/4)].map(([a,b,w])=>[a,b,z+s*w]);quad(...c,strake[q]);}
  for(let k=0;k<n;k++)quad([x+U(k),y,z-W(U(k))],[x+U(k+1),y,z-W(U(k+1))],[x+U(k+1),y,z+W(U(k+1))],[x+U(k),y,z+W(U(k))],k%2?PALE:tone(PALE,1.05));
  branch([x-L+.4,y-.9,z],[x-1.6,y-2.2,z],.09,WOOD);branch([x-1.6,y-2.2,z],[x+1.6,y-2.2,z],.09,WOOD);branch([x+1.6,y-2.2,z],[x+L-.4,y-.9,z],.09,WOOD);
  // A low rail round the deck.
  let last=[null,null];for(let k=1;k<n;k++)[-1,1].forEach((s,q)=>{const p=[x+U(k)*.97,y+.72,z+s*W(U(k))*.95];branch([p[0],y,p[2]],p,.035,CREAM);if(last[q])branch(last[q],p,.022,CREAM);last[q]=p;});
  // The cabin.
  const hx=x-.4,w=ra-.45,d=rb-.45,h=2.1,wall=hex('ece6d8'),tile=hex('b98d7f');
  box(hx,y,z,2*w,h,2*d,wall);
  for(const s of [-1,1])for(let k=0;k<4;k++){const a=k/4,b=(k+1)/4,Z=t=>z+s*rb*(1-t),Y=t=>y+h-.2+(rh-h+.2)*t;quad([hx-ra,Y(a),Z(a)],[hx+ra,Y(a),Z(a)],[hx+ra,Y(b)+.03,Z(b)],[hx-ra,Y(b)+.03,Z(b)],k%2?tile:tone(tile,1.07));}
  for(const s of [-1,1])tri([hx+s*w,y+h,z-d],[hx+s*w,y+h,z+d],[hx+s*w,y+rh-.1,z],wall);
  const glass=hex('9fb9bf');for(const s of [-1,1]){for(const o of [-.75,.75]){quad([hx+o-.32,y+.8,z+s*(d+.02)],[hx+o+.32,y+.8,z+s*(d+.02)],[hx+o+.32,y+1.55,z+s*(d+.02)],[hx+o-.32,y+1.55,z+s*(d+.02)],glass);box(hx+o,y+.68,z+s*(d+.1),.8,.1,.2,WOOD);for(let k=0;k<4;k++)leaf(hx+o-.3+k*.2,y+.78,z+s*(d+.14),rnd(0,PI*2),.6,.26,.08,LEAF[k]);}}
  quad([hx+w+.02,y,z-.38],[hx+w+.02,y,z+.38],[hx+w+.02,y+1.75,z+.38],[hx+w+.02,y+1.75,z-.38],hex('6f8c93'));quad([hx-w-.02,y+.8,z-.35],[hx-w-.02,y+.8,z+.35],[hx-w-.02,y+1.55,z+.35],[hx-w-.02,y+1.55,z-.35],glass);
  box(hx-.9,y+rh-.75,z+.6,.34,1,.34,OLD);
  // The tree in its tub at the stern, the washing between the cabin and the mast at the bow.
  cone(x+3.4,y,z,.42,.55,.6,WOOD,9);branch([x+3.4,y+.5,z],[x+3.45,y+1.7,z+.05],.07,WOOD);for(const [a,b,c,r] of [[0,2.2,0,.85],[.45,1.9,.3,.55],[-.4,1.95,-.3,.6]])sphere(x+3.4+a,y+b,z+c,r,r*.8,r,LEAF[(r*10|0)%4],8,5);
  branch([x-4.3,y,z],[x-4.3,y+2.6,z],.05,WOOD);branch([x-4.3,y+2.4,z],[hx-w,y+2,z],.012,WOOD);for(let k=0;k<3;k++){const u=x-4+k*.52,t=y+2.36-.12*k;quad([u,t,z],[u+.42,t-.06,z],[u+.4,t-.8,z+.07],[u+.03,t-.76,z+.05],[CREAM,hex('9fb6c0'),hex('d9b0a4')][k]);}
  for(let k=0;k<7;k++){const u=-3.6+k*1.2,s=k%2?1:-1,p=[x+u,y+.02,z+s*W(u)*.98];vine([p,[p[0]+.05,p[1]-rnd(.5,.9),p[2]+s*.12],[p[0]+rnd(-.1,.1),p[1]-rnd(1.1,1.9),p[2]+s*.05]],.3,.26);}
  // The rope, and the stone that holds it, on the corner of a cell.
  const [ax,az]=cellCentre(15.5,-31.5),g=height(ax,az),bow=[x-L+.35,y-.35,z];let p=bow;for(let k=1;k<=6;k++){const t=k/6,q=[bow[0]+(ax-bow[0])*t+.35*sin(PI*t),bow[1]+(g+.62-bow[1])*t,bow[2]+(az-bow[2])*t];branch(p,q,.035,CREAM);p=q;}
  sphere(ax,g+.24,az,.62,.46,.55,OLD,8,5);branch([ax,g+.45,az],[ax,g+.75,az],.05,BRASS);spray(ax+.5,g-.02,az+.2,6,.4,.05,.9);
  sceneryBatch(x,z,12);
 }
 void hypot;
}

// Small places that answer whoever comes to them (D046, D047), for all the far islands: how one is built and moved round
// its own middle, and the marks on the ground that lead to it. No DOM, WebGL or audio; the plans of the islands read this
// file as well as their scenery.
const {softly}=await import('./answers.js'+new URL(import.meta.url).search);
const {sin,cos,max,min,hypot,PI,atan2}=Math,TAU=PI*2;
export const HEADS=Object.freeze([[0,-1],[1,0],[0,1],[-1,0]]);
export const clamp=(v,a=0,b=1)=>max(a,min(b,v)),mix=(a,b,t)=>a+(b-a)*t,part=(v,a,b)=>softly((v-a)/(b-a));
// A turn about the upright, then a nod, then a lean, and a size (and a height of its own, if it is squeezed).
export const pose=(yaw,nod=0,lean=0,s=1,h=s)=>{const c=cos(yaw),d=sin(yaw),cp=cos(nod),sp=sin(nod),cr=cos(lean),sr=sin(lean);return [(c*cr+d*sr*sp)*s,sr*cp*s,(-d*cr+c*sr*sp)*s,(-c*sr+d*cr*sp)*h,cr*cp*h,(d*sr+c*cr*sp)*h,d*cp*s,-sp*s,c*cp*s];};
// A flat disc, seen from above, and a sheet with two faces.
export const disc=(m,x,y,z,a,b=a,n=20)=>{const l=[];for(let k=0;k<n;k++){const t=-k/n*TAU;l.push([x+cos(t)*a,y,z+sin(t)*b]);}m.fan(l);return m;};
export const both=(m,l)=>{m.fan(l);m.fan([...l].reverse());return m;};

// Where to turn: on the way from `from` to each hidden place, the last few partings of the ways. `step(i,j,ni,nj)` says where
// one can walk; `skip(i,j)` where no mark may lie; `prefer(i,j)` picks the cells to be marked instead of the partings.
export function waymarks(places,from,step,{skip=()=>false,prefer=null,most=2,gap=4,reach=12}={}){
 const key=(i,j)=>i+','+j,TURNS=[[0,-1],[1,0],[0,1],[-1,0]],back=new Map([[key(from.i,from.j),null]]),queue=[[from.i,from.j]],marks=[],used=new Set();
 // Straight on first, then the turns, as the ways were laid.
 for(const [i,j] of queue)for(const [a,b] of TURNS){const k=key(i+a,j+b);if(!back.has(k)&&step(i,j,i+a,j+b)){back.set(k,[i,j]);queue.push([i+a,j+b]);}}
 for(const s of places){
  const line=[[s.i,s.j]];while(line.length<reach){const next=back.get(key(...line[line.length-1]));if(!next)break;line.push(next);}
  for(let n=1,last=-9,made=0;n<line.length&&made<most;n++){
   const [i,j]=line[n],[a,b]=line[n-1],[c,d]=line[n+1]||[2*i-a,2*j-b],ways=TURNS.filter(([x,y])=>step(i,j,i+x,j+y)).length;
   if(ways<3||n-last<gap||skip(i,j)||used.has(key(i,j))||prefer&&!prefer(i,j,n))continue;
   last=n;made++;used.add(key(i,j));marks.push(Object.freeze({id:s.id,i,j,heading:TURNS.findIndex(([x,y])=>i+x===a&&j+y===b),seen:TURNS.findIndex(([x,y])=>c+x===i&&d+y===j)}));
  }
 }
 return Object.freeze(marks);
}

// spot(i,j,h,f,s,y): a place `f` metres ahead of whoever stands on cell i,j and looks along heading h, `s` to their right.
// Everything in it is given by how far to the right, how high, and how far toward the walker.
export function createSpots({cell:C,ground,answers,mesh,move,places=[]}){
 const {who}=answers;
 const spot=(i,j,h,f=0,s=0,y=null)=>{
  const [fx,fz]=HEADS[h],rx=-fz,rz=fx,X=i*C+fx*f+rx*s,Z=j*C+fz*f+rz*s,Y=y??ground(X,Z),yaw=-h*PI/2;
  const S={i,j,h,x:X,y:Y,z:Z,yaw,to:(u,v,w=0)=>[X+rx*u-fx*w,Y+v,Z+rz*u-fz*w],floor:(u,w)=>ground(X+rx*u-fx*w,Z+rz*u-fz*w)-Y,
   // Stands still, in with everything else that does.
   stand(build,layer='detail'){const m=mesh(X,Z,layer);m.at(X,Y,Z,yaw);build(m);m.end();return S;},
   // Moves: draw(time,put) with put(right,up,toward,turn,nod,lean,size).
   act(m,r,draw,range=95,shy=false){move(m,X,Y+1,Z,r,range,(t,dr)=>draw(t,(u,v,w,a=0,b=0,c=0,s=1,k=s)=>dr(shy?answers.aside(S.to(u,v,w)):S.to(u,v,w),pose(yaw+a,b,c,s,k))));return S;},
   ember(r,light,range=95){answers.ember(X,Z,r,(t,put)=>light(t,(u,v,w,size,c,k)=>{const [a,b,d]=S.to(u,v,w);put(a,b,d,size,c,k);}),range);return S;},
   answer:o=>answers.answer({x:X,z:Z,y:Y,place:S.id,...o}),
   // Which way the walker is, seen from a point of the place, as a turn of something that faces the walker's cell.
   toward(u=0,w=0){const [a,,b]=S.to(u,0,w);return who.x>1e5?0:((atan2(who.x-a,who.z-b)-yaw+PI*3)%TAU+TAU)%TAU-PI;},
   away(u=0,w=0){const [a,,b]=S.to(u,0,w);return hypot(who.x-a,who.z-b);}};
  return S;
 };
 // A thing with its own front, wherever it stands: put(right, up, toward, turn, nod, lean, size), as for the hidden places.
 const place=(x,y,z,yaw=0)=>{const c=cos(yaw),d=sin(yaw),T={x,y,z,yaw,to:(u,v,w=0)=>[x+u*c+w*d,y+v,z-u*d+w*c],
  act(m,r,range,draw,shy=false){move(m,x,y+1,z,r,range,(t,dr)=>draw(t,(u,v,w,a=0,b=0,q=0,s=1,k=s)=>dr(shy?answers.aside(T.to(u,v,w)):T.to(u,v,w),pose(yaw+a,b,q,s,k))));return T;},
  ember(r,range,light){answers.ember(x,z,r,(t,put)=>light(t,(u,v,w,size,col,k)=>{const [a,b,e]=T.to(u,v,w);put(a,b,e,size,col,k);}),range);return T;},
  answer:o=>answers.answer({x,z,y,...o})};return T;};
 // What is heard, and when: [seconds since it was set off, a voice], over again every `period` seconds if it has one.
 const cue=(thing,w,list,period=0)=>{let was=-1;answers.each(()=>{if(!w.go){was=-1;return;}const now=period?w.since%period:w.since,from=now<was?-1:was;for(const [at,voice] of list)if(at>from&&at<=now)answers.say(voice,thing);was=now;});};
 // One of the hidden places, by its name.
 const at=(id,f,s=0,y=null)=>{const q=places.find(v=>v.id===id);return Object.assign(spot(q.i,q.j,q.heading,f,s,y),{id});};
 return {spot,at,place,cue};
}

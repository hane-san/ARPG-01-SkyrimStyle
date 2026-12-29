// What answers along the ways of the terrace of green rain (D048): stairs that light up floor by floor for whoever goes past, a
// black cat that knows where the hidden places are, a summer dance without dancers. The houses are empty, and everybody is at
// home. Where the stairs are is told by the scenery (`noted`), the things in the parks turn round by themselves (green-parks.js).
// Nothing met here is counted, listed or kept.
const {GREEN_CELL:C,POOL_LEVEL,greenHeight,greenPads,greenProps,greenRandom,greenSecrets,greenStep,greenTrails}=await import('./green-map.js'+new URL(import.meta.url).search);
const {hex,tone,blend,PAINT,LEAF,SHINE,PANEL}=await import('./bay-mesh.js'+new URL(import.meta.url).search);
const {softly}=await import('./answers.js'+new URL(import.meta.url).search);
const {clamp,mix,part,pose,both}=await import('./spots.js'+new URL(import.meta.url).search);
const {createBirds}=await import('./birds.js'+new URL(import.meta.url).search);
const {sin,cos,abs,min,max,hypot,floor,PI,atan2}=Math,TAU=PI*2;
// Sparrows: cell, a little aside of its middle, how many.
export const greenFlocks=Object.freeze([[44,12,6],[45,35,7],[37,9,6],[23,31,6],[21,59,7],[9,30,6],[45,40,6],[33,67,5]]);
// The way the cat goes from every mark to its hidden place: the shortest one, cell by cell.
export const catWays=greenTrails.map(m=>{
 const s=greenSecrets.find(q=>q.id===m.id),key=(i,j)=>i+','+j,back=new Map([[key(m.i,m.j),null]]),queue=[[m.i,m.j]];
 for(const [i,j] of queue){if(i===s.i&&j===s.j)break;for(const [a,b] of [[0,-1],[1,0],[0,1],[-1,0]])if(!back.has(key(i+a,j+b))&&hypot(i+a-m.i,j+b-m.j)<16&&greenStep(i,j,i+a,j+b)){back.set(key(i+a,j+b),[i,j]);queue.push([i+a,j+b]);}}
 const way=[[s.i,s.j]];while(back.get(key(...way[0])))way.unshift(back.get(key(...way[0])));
 return Object.freeze({id:m.id,i:m.i,j:m.j,way});
});
export function buildGreenRoadside(kit){
 const {answers,noted,made,move,place,cue,P,WARM,COOL,ROSE}=kit,{who}=answers,own=greenRandom(4802);
 const GOLD=hex('ffd98a'),PALE=hex('fff1c4'),SKY=hex('a9dcff'),INK=hex('2c2f3c'),arc=(n,f)=>Array.from({length:n+1},(_,k)=>f(k/n));
 const all=kind=>greenProps.filter(q=>q.kind===kind).map(p=>place(p.x,greenHeight(p.x,p.z),p.z)),prop=(kind,n=0)=>all(kind)[n],near=(T,m)=>hypot(who.x-T.x,who.z-T.z)<m;
 // Notes that rise from something and go out: what was struck last, and the three before it.
 const notes=(T,r,range,w,at,hues=[GOLD,COOL,ROSE],up=1.2,size=5)=>T.ember(r,range,(t,put)=>{if(w.k<0||w.a<=0)return;for(let k=0;k<4;k++){const n=w.k-k;if(n<0||n>=w.tune.length||w.tune[n]===null)continue;const s=w.hit+k*w.beat,f=s/1.7;if(f<1){const [u,v,z]=at(n);put(u+.10*sin(s*3+n),v+(who.reduced?.2:up*f),z,size,hues[n%hues.length],.75*(1-f)*w.a);}}});

 // ---- The stairs light up one floor after another, as they used to when somebody came home ----
 noted.stairs.forEach((s,n)=>{
  const w=answers.answer({x:s.x,z:s.z,y:s.y,near:12.5,far:16,light:true,up:1.7,down:4,tune:[0,0,0,0,0],beat:.31,with:'click',level:.007}),run=n%4===1;
  answers.ember(s.x,s.z,7,(t,put)=>{if(w.a<=0)return;for(let f=0;f<5;f++){const on=w.on?part(who.reduced?9:w.since,f*.31,f*.31+.12):softly(w.a);if(on<=0)continue;const [x,y,z]=s.at(0,.8+2.64*(f+.5)+1.75,-.18);put(x,y,z,8.5,f===4&&run?PALE:WARM,.62*on);}
   // On some of them somebody is late for supper: one can see them pass the landings.
   if(run&&w.go&&w.on&&w.since>1.6&&w.since<5.1){const v=(w.since-1.6)/3.5,q=v*4.2,[x,y,z]=s.at(.55*sin(q*PI),.8+2.64*q+1.0,-.05);put(x,y,z,5,COOL,.85*sin(min(1,v*8)*PI/2)*(v>.92?(1-v)*12:1));}},95);
  if(run)cue({x:s.x,z:s.z},w,[...Array(11)].map((_,k)=>[1.6+k*.31,['step',k%2?3:1,.05-.002*k]]).concat([[5.2,['wood',-12,.05]],[5.5,['bell',7,.010]]]));
 });

 // ---- A black cat sits by the chalk marks. It goes ahead, waits, and stops where it had wanted to be all along ----
 {
  const ASIDE=2.15,ways=catWays.map(w=>{const pts=w.way.map(([i,j],k)=>{const a=w.way[k-1],b=w.way[k+1],turns=a&&b&&(a[0]-i)*(b[0]-i)+(a[1]-j)*(b[1]-j)===0;let x=0,z=0;for(const [p,q] of a&&!turns?[[a,[i,j]]]:[[a,[i,j]],[[i,j],b]])if(p&&q){x-=(q[1]-p[1])*ASIDE;z+=(q[0]-p[0])*ASIDE;}return [i*C+x,j*C+z];});return {...w,pts,end:pts.length-1,go:pts.length>1?[0,1].map(k=>mix(pts[0][k],pts[1][k],.32)-[w.i,w.j][k]*C):[0,0]};});
  let now=null,s=0,v=0,yaw=0,gait=0,sit=1,tired='',rest=0,mewed=0;
  const spot=q=>{const p=now.pts,k=min(now.end-1,floor(q)),f=q-k;return [mix(p[k][0],p[k+1][0],f),mix(p[k][1],p[k+1][1],f)];};
  answers.each(dt=>{
   if(rest>0)rest-=dt;else tired='';
   if(now){const [x,z]=spot(s),d=hypot(who.x-x,who.z-z);if(d>34||d>15&&!answers.seen(x,z)&&s>=now.end-.4){if(s>.5){tired=now.id;rest=70;}now=null;}}
   // Somebody else's way: it lets them go, and is found at the mark they do pass.
   if(now&&v<.1&&!who.reduced){const [x,z]=spot(s),d=hypot(who.x-x,who.z-z);if(d>9&&!answers.seen(x,z)&&now.way.every(([i,j])=>hypot(i*C-who.x,j*C-who.z)>6)&&ways.some(q=>q.id!==now.id&&q.end>1&&q.id!==tired&&hypot(who.x-q.i*C,who.z-q.j*C)<d-6&&!answers.seen(q.i*C+q.go[0],q.j*C+q.go[1])))now=null;}
   if(!now){let w=null,b=30;for(const q of ways){const d=hypot(who.x-q.i*C,who.z-q.j*C);if(d<b&&q.end>1&&q.id!==tired&&(d>13||!answers.seen(q.i*C+q.go[0],q.j*C+q.go[1]))){w=q;b=d;}}if(!w)return;now=w;s=.32;v=0;sit=1;mewed=0;const [x,z]=spot(s);yaw=atan2(who.x-x,who.z-z);}
   if(who.reduced){v=0;sit=1;return;}
   const [x,z]=spot(s),d=hypot(who.x-x,who.z-z);
   // It keeps a cell and a bit ahead of whoever follows, and does not mind if nobody does.
   let at=-1,best=2.2;now.way.forEach(([i,j],k)=>{const q=hypot(i*C-who.x,j*C-who.z)/C;if(q<best){best=q;at=k;}});
   const goal=at<0||d>14&&s>at?s:min(now.end-.05,max(s,at+1.35)),want=clamp((goal-s)*C*2.6,0,17);v+=clamp(want-v,-60*dt,30*dt);s=min(now.end-.05,s+v*dt/C);gait+=v*dt;
   sit=clamp(sit+(v<.5?dt*3.2:-dt*9));const [nx,nz]=spot(min(now.end-.001,s+.04)),run=atan2(nx-x,nz-z),there=s>=now.end-.2,to=v>.5||there?run:atan2(who.x-x,who.z-z),turn=((to-yaw+PI*3)%TAU+TAU)%TAU-PI;yaw+=turn*min(1,dt*(v>.5?14:5));
   if(!mewed&&d<11){mewed=1;answers.say(['mew',2,.05],{x,z});}else if(mewed===1&&s>=now.end-.2&&d<9){mewed=2;answers.say(['mew',5,.035],{x,z});}
  });
  const black=hex('23222c'),white=hex('f3efe6'),K=1.7,at=()=>{const [x,z]=spot(s);return [x,greenHeight(x,z)+.02,z];};
  const draw=(m,r,put)=>move(m,30*C,20,36*C,400,900,(t,dr)=>{if(!now||hypot(who.x-spot(s)[0],who.z-spot(s)[1])>60)return;put(t,at(),(p,a,b,c,q=K,h=q)=>dr(p,pose(a,b,c,q,h)));});
  const from=(p,u,v,w,a=yaw)=>[p[0]+K*(u*cos(a)+w*sin(a)),p[1]+K*v,p[2]+K*(-u*sin(a)+w*cos(a))],hop=()=>.05*abs(sin(gait*1.5))*(1-sit);
  const sitting=made(m=>{m.mat(PAINT,20,0,1).col(black).ball(0,.13,-.06,.115,.135,.13,11,8);m.ball(0,.23,.005,.080,.130,.085,10,7);for(const e of [-1,1]){m.strut([e*.045,.20,.065],[e*.045,.02,.095],.028,.022);m.ball(e*.095,.055,-.02,.045,.055,.085,8,5);}m.col(white);m.ball(0,.225,.066,.045,.060,.030,8,5);for(const e of [-1,1])m.ball(e*.045,.018,.108,.027,.018,.036,7,4);m.mat(PANEL,120,0,1).col(P.gold2).ball(0,.300,.082,.017);},1400),
   lying=made(m=>{m.mat(PAINT,20,0,1).col(black).loft([[.045,.24,-.24],[.080,.235,-.13],[.082,.24,.02],[.070,.25,.13],[.045,.275,.20]].map(([q,y,z])=>arc(9,v=>{const a=v*TAU*.9;return [cos(a)*q,y+sin(a)*q*1.05,z];})),true);m.ball(0,.24,-.20,.070,.070,.07,8,5);m.col(white).ball(0,.225,.185,.040,.045,.035,7,5);},1024),
   leg=made(m=>{m.mat(PAINT,20,0,1).col(black).strut([0,0,0],[0,-.17,.01],.028,.020);m.col(white).ball(0,-.185,.022,.024,.018,.034,6,4);},200),
   head=made(m=>{m.mat(PAINT,20,0,1).col(black).ball(0,0,0,.078,.070,.072,11,8);for(const e of [-1,1]){m.lathe(e*.045,.045,-.005,[[.030,0],[.016,.035],[0,.070]],5);m.strut([e*.02,-.02,.066],[e*.10,-.012,.052],.0022);}m.col(white).ball(0,-.026,.056,.034,.024,.024,7,5);m.col(P.rose).ball(0,-.010,.077,.008,.006,.005,5,3);},900),eyes=made(m=>{for(const e of [-1,1]){m.mat(PAINT,60,0,1).col(hex('ffd84a'),.75).ball(e*.030,.012,.062,.017,.018,.012,8,5);m.mat(PAINT).col(INK).ball(e*.030,.012,.0735,.005,.014,.003,5,4);}},256),tail=made(m=>m.mat(PAINT,20,0,1).col(black).strut([0,0,0],[0,.10,0],.021,.020),64),tip=made(m=>m.mat(PAINT,20,0,1).col(white).strut([0,0,0],[0,.07,0],.020,.006),64);
  draw(sitting,1,(t,p,dr)=>{if(sit>.5)dr(p,yaw,0,0,K,K*(.86+.14*part(sit,.5,1)));});draw(lying,1,(t,p,dr)=>{if(sit<=.5)dr([p[0],p[1]+hop(),p[2]],yaw,.10*sin(gait*3)*(v>1?1:0),0);});
  draw(leg,1,(t,p,dr)=>{if(sit>.5)return;for(const [u,w,g] of [[-.045,.13,0],[.045,.13,.5],[-.05,-.18,PI],[.05,-.18,PI+.5]])dr(from([p[0],p[1]+hop(),p[2]],u,.20,w),yaw,-.95*sin(gait*3+g)*clamp(v/3),0);});
  const face=t=>{const q=sit>.5,[x,,z]=at(),a=who.x>1e5?yaw:atan2(who.x-x,who.z-z),turn=q?clamp(((a-yaw+PI*3)%TAU+TAU)%TAU-PI,-1.3,1.3):0;return [q?.385-.05*(1-part(sit,.5,1)):.315,q?.045:.25,yaw+turn*(who.reduced?0:1),q&&t?.06*sin(t*.7):0];};
  draw(head,1,(t,p,dr)=>{const [y,z,a,l]=face(t);dr(from([p[0],p[1]+(sit>.5?0:hop()),p[2]],0,y,z),a,0,l);});draw(eyes,1,(t,p,dr)=>{if(t&&(t*.6)%2.9<.09)return;const [y,z,a,l]=face(t);dr(from([p[0],p[1]+(sit>.5?0:hop()),p[2]],0,y,z),a,0,l);});
  const curl=(t,p,run)=>{let q=sit>.5?[0,.05,-.17]:[0,.27+hop()/K,-.26],a=sit>.5?-1.25:-.55;const out=[];for(let k=0;k<5;k++){const side=(sit>.5?.55:.25)*sin((t||0)*1.5-k*.75);out.push([q,a,side]);q=[q[0]+.092*sin(side),q[1]+.092*cos(a)*cos(side),q[2]+.092*sin(a)*cos(side)];a+=sit>.5?.42:.16;}out.forEach(([u,b,c],k)=>run(from(p,...u),b,c,k));};
  draw(tail,1,(t,p,dr)=>curl(t,p,(q,b,c,k)=>{if(k<4)dr(q,yaw,b,-c);}));draw(tip,1,(t,p,dr)=>curl(t,p,(q,b,c,k)=>{if(k===4)dr(q,yaw,b,-c);}));
 }

 // ---- Chalk on the road: whoever goes along the rings plays them ----
 {
  const T=prop('rakugaki'),scale=[0,2,4,7,9,12,14,16],at=k=>-3+k*.85,hit=scale.map(()=>9),lit=made(m=>{m.mat(SHINE,0,0,1).col(GOLD,.9);for(let k=0;k<20;k++){const p=(q,R)=>[cos(q/20*TAU)*R,0,-sin(q/20*TAU)*R];m.quad(p(k,.42),p(k+1,.42),p(k+1,.31),p(k,.31));}},128);let last=[1e9,1e9];
  answers.each(dt=>{const x=who.x-T.x,z=who.z-T.z;for(let k=0;k<8;k++){hit[k]+=dt;const a=at(k),over=abs(x)<1.3&&(last[1]-a)*(z-a)<=0&&last[1]!==z&&abs(last[1]-z)<3||abs(z)<1.3&&(last[0]-a*.5)*(x-a*.5)<=0&&last[0]!==x&&abs(last[0]-x)<3&&abs(x)<4;if(over&&hit[k]>.4){hit[k]=0;answers.say(['pluck',scale[k]+12,.05],{x:T.x,z:T.z+a});}}last=[x,z];});
  // To whoever comes near, somebody not to be seen shows how it is done: from the near end, one ring after the other.
  const w=T.answer({near:9.2,far:14,light:true,up:.1,down:.1,tune:[null,...scale.map(()=>0),null],beat:.24,again:7,with:'step',level:.0001});let was=-1,end=1;answers.each(()=>{if(w.k===was||who.reduced)return;was=w.k;if(was===0)end=who.z<T.z?1:-1;const k=end>0?was-1:8-was;if(w.on&&was>0&&k>=0&&k<8&&!(abs(who.x-T.x)<1.3&&abs(who.z-T.z)<3.6)){hit[k]=0;answers.say(['pluck',scale[k]+12,.04],{x:T.x,z:T.z+at(k)});}});
  T.act(lit,4,60,(t,put)=>{for(let k=0;k<8;k++)if(hit[k]<1.4)for(const u of k%3===2?[-.42,.42]:[0])put(u,.06,at(k),0,0,0,(who.reduced?1:1+.35*hit[k])*(hit[k]<1?1:max(.01,(1.4-hit[k])*2.5)));});
  T.ember(4,60,(t,put)=>{for(let k=0;k<8;k++)if(hit[k]<1.4)put(0,.2+(who.reduced?0:.9*hit[k]),at(k),7,[GOLD,ROSE,SKY][k%3],.7*(1-hit[k]/1.4));});
 }

 // ---- Five o'clock: figures come out round the stem of the clock, and the loudspeakers repeat it a street later ----
 {
  const T=prop('clock'),tune=[7,4,0,4,7,12,9,7,null,5,9,7,4,2,7,0,null,null],w=T.answer({near:19,far:26,up:1.6,down:2.6,tune,beat:.52,again:26,with:'bell',level:.045}),late=[];
  for(const S of all('speaker')){const d=hypot(S.x-T.x,S.z-T.z)/C*.09;late.push([S,d]);}let was=-1;const wait=[];
  answers.each(dt=>{if(w.k!==was){was=w.k;const n=w.on&&was>=0?tune[was]:null;if(n!==null&&n!==undefined)for(const [S,d] of late)if(near(S,60))wait.push([.35+d,S,n]);}for(let k=wait.length-1;k>=0;k--){wait[k][0]-=dt;if(wait[k][0]<=0){const [,S,n]=wait.splice(k,1)[0];answers.say(['horn',n+12,.020],S);}}});
  const hues=[P.red,P.butter,P.sky,P.mint,P.pink,P.white].map(c=>tone(c,1)),H=5.7;hues.forEach((c,h)=>T.act(made(m=>{m.mat(PAINT,20,20,1).col(c).lathe(0,.10,0,[[.17,0],[.13,.24],[.07,.42]],10);m.col(hex('efc9a8')).ball(0,.62,0,.125,.125,.120,10,7);m.col(h%2?INK:hex('6b4a34')).ball(0,.675,-.025,.132,.100,.125,10,6);m.col(INK);for(const e of [-1,1]){m.strut([e*.06,.10,0],[e*.06,-.04,.01],.03);m.ball(e*.045,.62,.112,.012,.016,.006,5,3);m.strut([e*.10,.44,0],[e*.23,.52,.10],.028);}m.mat(SHINE,30,0,h*9).col(h%2?WARM:PALE,1).ball(.25,.44,.12,.055,.07,.055,7,5);},1024),2,150,(t,put)=>{const f=softly(w.a);if(f<=.02)return;const a=h/6*TAU+w.since*.36;put(sin(a)*(.42+.98*f),H+.10*f*abs(sin(w.since*3.0+h)),cos(a)*(.42+.98*f),a+PI/2,0,.09*sin(w.since*6+h),1.25*f);}));
  T.act(made(m=>{m.mat(PAINT,20,40,1).col(P.wood2).lathe(0,-.12,0,[[.30,0],[1.72,.03],[1.72,.10],[.30,.12]],24);m.mat(PANEL,90,0,1).col(P.gold2).torus(0,-.05,0,1.73,.03,28,5);},900),2,170,(t,put)=>{const f=softly(w.a);if(f>.02)put(0,H,0,0,0,0,.25+.75*f,1);});
 }

 // ---- Machines that are still full ----
 {
  const T=prop('vending'),w=T.answer({near:9.6,wait:1.1,up:1.1,down:.7,voice:['click',-3,.05]}),l=T.answer({near:14,light:true,up:.3,down:3});cue(T,w,[[.25,['drum',19,.05]],[.55,['wood',9,.05]],[.9,['wood',12,.02]]]);
  T.act(made(m=>{m.mat(PANEL,90,10,1).col(P.coral).at(0,.075,0,0,1,0,PI/2).lathe(0,-.13,0,[[.055,0],[.075,.02],[.075,.24],[.055,.26]],12).end();m.mat(PAINT).col(P.white).at(0,.075,0,0,1,0,PI/2).lathe(0,-.05,0,[[.077,0],[.077,.10]],12).end();},400),1.4,45,(t,put)=>{if(w.a<=0)return;const f=softly(clamp((w.on?w.since-.45:9)/1.1));put(.35+.30*f,.02,.0+1.35*f,-.5*f,f*9,0,1.3*min(1,w.a*6));});
  T.ember(2,70,(t,put)=>{if(l.a>0)for(const [u,k] of [[-1,0],[.35,1]]){const blink=who.reduced?1:.75+.25*sin(t*5+k*2);put(u,1.95,.05,9,k?COOL:ROSE,.5*l.a*blink);put(u-.36+.72*((floor(t*3)+k)%6)/5,1.0,.0,3,GOLD,.8*l.a);}});
  // The capsule rolls out, opens, and what was in it is a star, folded very small.
  const G=prop('gachapon'),g=G.answer({near:9.6,wait:1.3,up:1.6,down:.9}),s=G.answer({near:9.6,wait:1.3,light:true,up:2.2,down:1});cue(G,g,[[.05,['click',2,.05]],[.5,['click',4,.05]],[1.0,['wood',14,.04]],[2.0,['glass',12,.04]],[2.15,['glass',16,.035]]]);
  const half=made(m=>{m.mat(PAINT,30,0,1).col(P.sky,.12);for(let k=0;k<3;k++)for(let q=0;q<12;q++){const p=(a,b)=>[cos(b/12*TAU)*cos(a/3*PI/2)*.12,sin(a/3*PI/2)*.12,-sin(b/12*TAU)*cos(a/3*PI/2)*.12];both(m,[p(k,q),p(k,q+1),p(k+1,q+1),p(k+1,q)]);}},400);
  G.act(half,1.6,45,(t,put)=>{if(g.a<=0)return;const f=clamp((g.on?g.since-.9:9)/.9),o=g.on?part(g.since,1.8,2.3):1,z=.2+1.15*softly(f),e=min(1,g.a*6);put(.5,.13,z,.4,(1-f)*-7-1.3*o,0,e);put(.5,.13,z,.4,(1-f)*-7+PI+.2*o,0,e);});
  G.ember(2.2,60,(t,put)=>{const o=who.reduced?+(s.a>.5):s.on?part(s.since,1.9,2.8):s.a;if(o>0){const [u,v,z]=[.5,.35+1.15*o,1.35];put(u,v,z,13,GOLD,.9*o);if(!who.reduced)for(let k=0;k<5;k++){const a=t*1.4+k*TAU/5;put(u+cos(a)*.34*o,v+sin(a*1.3)*.16,z+sin(a)*.34*o,4,[ROSE,SKY,PALE][k%3],.7*o);}}});
 }

 // ---- The summer dance has begun again. The dancers have come as they are ----
 {
  const T=prop('yagura'),don=[0,null,0,0,null,0,null,null],w=T.answer({near:23,far:30,up:2.6,down:3.4,tune:don,beat:.30,again:.0001,with:'drum',level:.050}),l=T.answer({near:23,far:30,light:true,up:2,down:3}),N=7;cue(T,w,[[.15,['wood',12,.02]],[.75,['wood',12,.02]],[1.05,['wood',14,.02]],[1.95,['wood',12,.016]]],2.4);
  // Three steps on, one back, and a clap: `ring` is how far round, `lift` which foot is up.
  const step=()=>{const b=w.since/.6,k=floor(b),f=softly(b-k),go=n=>[0,1,2,3,2.5][n],q=floor(k/4)*2.5+mix(go(k%4),go(k%4+1),f);return [q*.15,b,k%4];},dancer=(k,run)=>{const f=softly(w.a);if(f<=.02)return;const [q,b,n]=step(),a=k/N*TAU+q,R=3.36;run([sin(a)*R,0,cos(a)*R],a+PI/2,f,b+k*.0,n,k);};
  const geta=made(m=>{m.mat(PAINT,20,80,1).col(P.wood).box(0,.055,0,.10,.022,.25,.98);for(const z of [-.06,.05])m.box(0,0,z,.095,.058,.022,1);m.mat(PAINT).col(P.red);for(const e of [-1,1])m.path([[0,.08,.075],[e*.038,.105,.02],[e*.045,.078,-.035]],.009);},400),fans=[P.sky,P.coral,P.butter].map((c,h)=>made(m=>{m.mat(PAINT,10,30,1).col(P.wood).strut([0,-.20,0],[0,.02,0],.011);const n=16,rim=(z,s)=>arc(n-1,v=>{const a=v*TAU*(n-1)/n;return [cos(a*s)*.17,.15+sin(a*s)*.15,z];});m.mat(LEAF,0,0,1).col(c,.10).fan(rim(.004,1));m.fan(rim(-.004,-1));m.mat(PAINT).col(P.white);for(const s of [1,-1]){const l=arc(8,v=>{const a=v*TAU*8/9;return [cos(a*s)*.055,.17+sin(a*s)*.055,.007*s];});m.fan(l);}m.col(tone(c,.7)).torus(0,.15,0,.160,.008,16,4,'z');},500));
  T.act(geta,4.2,70,(t,put)=>{for(let k=0;k<N;k++)dancer(k,([x,y,z],a,f,b)=>{for(const e of [0,1]){const h=max(0,sin((b+e)*PI))*.12,c=e?.10:-.10;put(x+cos(a)*c,.02+h,z-sin(a)*c,a,-h*1.6,0,1.2*f);}});});
  fans.forEach((m,h)=>T.act(m,4.2,90,(t,put)=>{for(let k=h;k<N;k+=3)dancer(k,([x,y,z],a,f,b,n)=>{const up=1.30+.24*sin(b*PI)+(n===3?.12:0),c=.26+.10*sin(b*PI*.5);put(x+cos(a)*c+sin(a)*.18,up*f+.2*(1-f),z-sin(a)*c+cos(a)*.18,a+.5*sin(b*PI),-.3,.55*sin(b*PI),1.45*f);});}));
  T.ember(6,120,(t,put)=>{if(l.a<=0)return;for(let k=0;k<10;k++){const a=k/10*TAU,b=who.reduced||w.k<0?.5:max(0,1-w.hit/.35)*(don[w.k]===0?1:.3);put(cos(a)*3.1,6.05,sin(a)*3.1,8+4*b,k%2?WARM:ROSE,(.35+.45*b)*l.a);}});
 }

 // ---- Lily pads are drums, and the frogs on their rims do not care for company ----
 [...greenPads].forEach((id,n)=>{
  const [i,j]=id.split(',').map(Number),T=place(i*C,.17,j*C,n*1.9),w=T.answer({cells:[id],light:true,up:.12,down:.8,voice:['glass',[0,2,4,7,9,12,14,16][n%8]-12,.07]}),f=T.answer({near:8.6,far:13,up:.5,down:.05,voice:['frog',4-n%5,.045]});cue(T,f,[[.42,['splash',5,.03]]]);
  const green=[hex('74b757'),hex('a7d06c'),hex('4f9b6a')][n%3];T.act(made(m=>{m.mat(PANEL,20,0,1).col(green).ball(0,.10,0,.13,.10,.15,10,7);m.ball(0,.185,.085,.095,.060,.085,9,6);for(const e of [-1,1]){m.ball(e*.055,.240,.095,.034,.036,.032,7,5);m.ball(e*.11,.05,-.05,.05,.05,.10,7,4);m.mat(PAINT,60,0,1).col(hex('ffe9a0'),.3).ball(e*.060,.248,.118,.022,.024,.014,7,4);m.mat(PAINT).col(INK).ball(e*.060,.248,.131,.012,.008,.005,5,3);m.mat(PANEL,20,0,1).col(green);}m.col(blend(green,P.cream,.7)).ball(0,.09,.07,.085,.07,.085,8,5);},1024),5,80,(t,put)=>{const s=f.on&&f.go?min(1,f.since/.55):f.a>.02?1:0;if(s>=1)return;put(3.3+1.6*s,.05+1.5*s*(1-s)*1.4-.25*s*s,0,PI/2,-.9*(s-.3)*(s>0?1:0),0,1.35);});
  const ring=made(m=>{m.mat(PAINT).col(hex('dff6ff'),.55);for(let k=0;k<24;k++){const p=(a,R)=>[cos(a/24*TAU)*R,0,-sin(a/24*TAU)*R];m.quad(p(k,1),p(k+1,1),p(k+1,.93),p(k,.93));}},128);
  T.act(ring,8,70,(t,put)=>{if(who.reduced)return;if(w.on&&w.since<2.2)for(let k=0;k<3;k++){const q=w.since-k*.35;if(q>0&&q<1.5)put(0,-.13,0,0,0,0,4.2+2.1*q);}if(f.on&&f.since>.5&&f.since<2)put(4.9,-.12,0,0,0,0,.2+.9*(f.since-.5));});
  T.ember(4.5,70,(t,put)=>{if(w.a>0)for(let k=0;k<9;k++){const a=k/9*TAU,q=who.reduced?.5:min(1,w.since/1.4);put(cos(a)*3.6,.25+.7*q,sin(a)*3.6,5,k%2?COOL:PALE,.75*w.a*(1-.6*q));}});
 });
 // ---- The octopus blows bubbles ----
 {
  const T=prop('octopus'),w=T.answer({near:20,far:26,up:1,down:3}),l=T.answer({near:20,far:26,light:true,up:1,down:3});cue(T,w,[[.8,['drop',-7,.02]],[2.2,['drop',-3,.018]],[3.4,['drop',0,.016]]],5.2);
  T.act(made(m=>{m.mat(PANEL,30,0,1).col(hex('dff6ff'),.35).torus(0,0,0,1,.045,22,5,'z');m.col(P.white,.7).ball(-.55,.60,.0,.13,.10,.04,6,4);},400),4,90,(t,put)=>{if(w.a>0)for(let k=0;k<7;k++){const f=(t*.17+k/7)%1;put(-.2+.8*sin(k*2.4+f*3)*f*1.6,4.25+3.4*f*f+.3*f,1.75+1.6*f,.3*sin(t+k),0,0,(.08+.27*min(1,f*3))*(f>.94?(1-f)*16:1)*w.a);}});
  T.ember(4,90,(t,put)=>{if(l.a>0)put(-.2,4.3,1.6,9,COOL,.35*l.a);});
 }

 // ---- Instruments left alone: the organ at school, the piano in the snow ----
 {
  const O=prop('organ'),a=[0,4,7,9,7,4,5,2,0,null,2,5,9,7,5,4,2,null,null],w=O.answer({near:12,wait:.7,light:true,tune:a,beat:.44,again:5,with:'horn',level:.026}),key=n=>-.53+(n%10)*.115;notes(O,1.5,45,w,n=>[key(a[n]+1),.95,.35]);
  O.act(made(m=>m.mat(SHINE,20,0,1).col(PALE,.9).box(0,0,0,.09,.014,.17,1),64),1,30,(t,put)=>{if(!who.reduced&&w.k>=0&&w.a>0&&a[w.k]!==null&&a[w.k]!==undefined&&w.hit<.36)put(key(a[w.k]+1),.732,.37);});
  const S=prop('piano'),b=[12,7,4,7,11,7,2,7,9,5,0,5,7,null,4,null,2,5,9,12,11,7,null,null],v=S.answer({near:14,wait:.7,light:true,tune:b,beat:.40,again:6,with:'glass',level:.040}),k2=n=>-.66+n*.10;notes(S,2,60,v,n=>[k2(b[n]),1.0,.6],[SKY,PALE,hex('d9c8ff')],2.1,6);
  S.act(made(m=>m.mat(SHINE,20,0,1).col(SKY,.9).box(0,0,0,.09,.014,.19,1),64),1,40,(t,put)=>{if(!who.reduced&&v.k>=0&&v.a>0&&b[v.k]!==null&&b[v.k]!==undefined&&v.hit<.34)put(k2(b[v.k]),.875,.62);});
  // The jukebox knows one song that is not in any of the lists on it.
  const J=prop('jukebox'),c=[0,7,4,7,-3,4,0,4,5,12,9,12,7,2,5,null],u=J.answer({near:11,light:true,up:.6,down:2,tune:c,beat:.24,again:.9,with:'pluck',level:.040});J.ember(2,60,(t,put)=>{if(u.a<=0)return;for(let k=0;k<9;k++){const f=k/8,g=who.reduced?.6:.35+.65*max(0,sin(t*5-k*.8));put(-cos(f*PI)*.44,.85+sin(f*PI)*.44,.16,5.5,[ROSE,GOLD,COOL][k%3],g*u.a);}});notes(J,2,60,u,n=>[(n%5-2)*.18,1.5,.2],[ROSE,GOLD,COOL],1.0);
 }

 // ---- Somebody is still swimming lengths ----
 {
  const T=place(34*C,POOL_LEVEL,63*C),LONG=2.55*C,w=T.answer({near:27,far:33,up:2,down:4}),lap=11.5,where=s=>{const f=(s/lap)%2,g=f<1?f:2-f,e=softly(clamp((g-.04)/.92));return [1.75,(e-.5)*LONG,f<1?1:-1,min(1,min(g,1-g)*12)];};let s=0;
  answers.each(dt=>{if(who.reduced||w.a<=0)return;const was=s;s=(s+dt*(.35+.65*w.a))%(lap*2);if(floor(was/1.15)!==floor(s/1.15)&&w.a>.4){const [u,z]=where(s);answers.say(['splash',4,.016],{x:T.x+u,z:T.z+z});}});
  T.act(made(m=>{m.mat(PAINT,20,10,1).col(P.white).ball(0,.02,0,.15,.13,.17,11,7);m.col(P.coral);for(const e of [-1,1])m.torus(0,.02,0,.153,.012,16,4,'x');m.mat(PANEL,60,0,1).col(INK);for(const e of [-1,1])m.ball(e*.055,.02,.150,.035,.025,.018,7,4);},700),12,120,(t,put)=>{if(w.a<.05)return;const [u,z,d,g]=where(s);put(u,.04+.03*sin(s*5.4)-.25*(1-min(1,w.a*2)),z,d>0?0:PI,0,.35*sin(s*2.73)*g,1.35);});
  T.act(made(m=>{m.mat(PAINT).col(hex('e8fbff'),.5);for(const e of [-1,1])both(m,[[0,0,0],[e*.10,0,-.02],[e*1.0,0,-1.9],[e*.86,0,-1.9]]);},64),12,90,(t,put)=>{if(w.a<.3)return;const [u,z,d,g]=where(s);if(g>.2)for(const q of [.5,1])put(u,.03,z,d>0?0:PI,0,0,q*g*(.9+.1*sin(s*6)));});
  T.ember(12,90,(t,put)=>{if(w.a<.3)return;const [u,z,d,g]=where(s),f=(s/1.15)%1,e=floor(s/1.15)%2?1:-1;for(let k=0;k<6;k++)put(u+e*(.35+.10*sin(k*2)),.05+1.5*f*(1-f)*(1+.3*sin(k*3)),z+d*(.35+.16*cos(k*2.4))-d*.6*f,3.2,hex('e8fbff'),.8*(1-f)*g);});
 }

 // ---- Heaps of leaves that somebody jumps into ----
 all('leafPile').forEach((T,n)=>{
  const w=T.answer({near:9.4,far:14,up:.2,down:2,voice:['rustle',0,.11]}),N=26,fly=[...Array(N)].map((_,k)=>[own()*TAU,.5+1.7*own(),2.0+2.3*own(),own()*6,1.5+3*own()]);cue(T,w,[[.12,['squeal',-3,.010]],[1.6,['rustle',4,.03]]]);
  [P.gold,P.maple,P.crimson].forEach((c,h)=>T.act(made(m=>{m.mat(LEAF,0,0,h).col(c);both(m,[[0,0,-.13],[.075,.015,-.03],[.05,0,.08],[0,.02,.14],[-.05,0,.08],[-.075,.015,-.03]]);},32),4,80,(t,put)=>{if(!w.on||!w.go||w.since>4.4)return;for(let k=h;k<N;k+=3){const [a,r,v,g,q]=fly[k],s=w.since,top=v/4.6,y=s<top?.5+v*s*1.6-3.6*s*s:max(.55-.25*r,.5+v*top*1.6-3.6*top*top-(s-top)*(.75+.1*q)),down=y<=.56-.25*r;put(cos(a)*r*min(1,s*1.6)+(down?0:.16*sin(s*3+g)),max(.05,y),sin(a)*r*min(1,s*1.6),g+(down?0:s*q),down?.2:.9*sin(s*3.1+g),down?0:.8*cos(s*2.7+g),1.5*clamp((4.4-s)*2));}},true));void n;
 });

 // ---- The potato cart whistles, and the tofu seller's horn says what he sells ----
 {
  const T=prop('potatoCart'),w=T.answer({near:15,far:20,up:.9,down:2.4});cue(T,w,[[.3,['horn',19,.020]],[1.0,['horn',21,.020]],[1.7,['horn',19,.016]]],11);T.ember(2.5,90,(t,put)=>{if(w.a>0&&!who.reduced)for(let k=0;k<9;k++){const f=(t*.45+k/9)%1;put(.5+.25*sin(t*1.3+k*2.3)*f+.4*f,3.5+2.1*f,0,6+13*f,hex('f3ece4'),.34*w.a*sin(f*PI));}});
  const S=place(52*C,greenHeight(52*C,31*C),31*C),h=S.answer({near:17,far:23,up:.5,down:.5});cue(S,h,[[.5,['horn',12,.022]],[1.3,['horn',14,.026]]],13);
 }

 // ---- On the roof: whoever waits by the telescope is given a shower of stars ----
 {
  const T=prop('telescope'),w=T.answer({near:9.6,wait:1.8,light:true,up:2,down:3,voice:['shimmer',0,.025]}),fall=[...Array(9)].map((_,k)=>[own()*TAU,24+22*own(),30+16*own(),k*.71+own()*.3,own()*.5]);
  T.ember(60,60,(t,put)=>{if(w.a<=0||who.reduced)return;for(const [a,r,h,at,g] of fall){const s=(w.since-at)%6.4;if(s<0||s>1.05)continue;const f=s/1.05;for(let k=0;k<7;k++){const q=f-k*.022;if(q>0)put(cos(a)*r+(-22*q),h-13*q-g*4*q,sin(a)*r+9*q,(15-1.7*k),k?SKY:PALE,(1-k/7)*sin(f*PI)*w.a);}}});
 }

 // ---- A ball that somebody let go at the top of a slope. It is quicker than whoever is coming up ----
 for(const [i,j,a,b,LONG,c] of [[11,5,1,0,5.4,'e2574c'],[12,4,1,0,4.8,'f2c84b'],[29,49,0,1,4.2,'4f9fd0']]){
  const side=2.25,x0=i*C-b*side,z0=j*C+a*side,at=s=>{const x=x0+a*s*C,z=z0+b*s*C;return [x,greenHeight(x,z),z];},T=place(...at(0));let s=0,v=0,off=false,hop=0,up=0;
  answers.each(dt=>{const [x,,z]=at(s),d=hypot(who.x-x,who.z-z),d0=hypot(who.x-x0,who.z-z0);if(who.reduced){s=v=0;off=false;return;}
   if(!off){if(s===0&&hypot(who.x-(x0+a*C*2.4),who.z-(z0+b*C*2.4))<17&&d0>5)off=true;return;}
   if(s>1&&v<.05&&d>24&&d0>24&&!answers.seen(x,z)&&!answers.seen(x0,z0)){s=v=0;off=false;return;}
   const fall=(at(s)[1]-at(min(LONG,s+.08))[1])/(.08*C);v=max(0,v+(fall*9.8*.55-.42-.10*v-(s>LONG-.8?2.2*v:0))*dt);if(s<.6&&v<1.2)v=1.2;if(s>=LONG)v=0;s=min(LONG,s+v*dt/C);
   up+=hop*dt;hop-=9.8*dt;if(up<=0){up=0;if(hop<-.6&&v>1.6)answers.say(['wood',-4,min(.05,-hop*.014)],{x,z});hop=v>1.6?min(2.6,max(-hop*.45,fall>.12?1.5+.8*own():0)):0;}});
  move(made(m=>{const n=12,c1=hex(c);for(let k=0;k<n;k++){const p=(q,h)=>{const g=q/n*TAU,y=-1+h/6*2,r=Math.sqrt(max(0,1-y*y));return [cos(g)*r*.22,y*.22,-sin(g)*r*.22];};m.mat(PANEL,10,0,1).col(floor(k/2)%2?P.white:c1);for(let h=0;h<6;h++)m.quad(p(k,h),p(k+1,h),p(k+1,h+1),p(k,h+1));}},700),T.x+a*C*3,T.y,T.z+b*C*3,26,120,(t,dr)=>{const [x,y,z]=at(s);dr([x,y+.24+up,z],pose(atan2(a,b),s*C/.22%TAU,.4));},true);
 }

 // ---- What the clay pots have been humming all this time; and sparks ----
 for(const T of all('pot')){const w=T.answer({near:11,up:1.8,down:3,tune:[0,null,-5,null],beat:1.9,again:.5,with:'horn',level:.022}),l=T.answer({near:11,light:true,up:2.2,down:3});T.ember(3,80,(t,put)=>{if(l.a>0)for(let k=0;k<20;k++){const f=((who.reduced?0:t*.13)+k/20)%1,a=f*11+k*.1,r=.25+1.1*f*f;put(cos(a)*r,2.15+3.4*f,sin(a)*r,4+3*f,k%2?GOLD:hex('ff9f6a'),.75*l.a*sin(f*PI));}});void w;}
 {const T=prop('fireCircle'),w=T.answer({near:12,up:.6,down:3,voice:['click',-7,.05]});cue(T,w,[[.6,['click',-9,.03]],[1.7,['click',-5,.025]]],2.6);T.ember(3,95,(t,put)=>{if(w.a>0)for(let k=0;k<16;k++){const f=(t*(.35+.03*(k%4))+k/16)%1;put(.5*sin(k*2.4+f*4)*(1-.3*f),.6+3.9*f,.5*cos(k*2.4+f*3),3.2*(1-f*.5),k%3?hex('ffb060'):hex('ff7a4a'),.95*w.a*(1-f));}});}

 // ---- Lanterns over the street brighten one after another ahead of whoever walks under them ----
 {const T=prop('lanterns');answers.ember(T.x,T.z,20,(t,put)=>{if(who.x>1e5)return;for(let k=0;k<22;k++){const x=T.x-18.5+k*1.8,z=T.z+(k%2?1.4:-1.4),d=hypot(who.x-x,who.z-z),b=clamp(1-d/11);if(b>0)put(x,T.y+5.06,z,7+6*b,k%3?WARM:PALE,.62*softly(b));}},80);}

 // ---- Water from the sprinklers holds a rainbow, for whoever comes from the right side; that is, for everybody ----
 for(const T of all('sprinkler')){const w=T.answer({near:13,far:17,light:true,up:1.8,down:3}),hues=['ff8f7a','ffc56b','fff2b8','9fe6b8','8fc9ff','c9a0ff'].map(hex);
  // Every drop has its own colour; together, and only while they fall, they are the bow.
  T.act(made(m=>{for(let h=0;h<6;h++)for(let k=0;k<46;k++){const g=(k+.5+.5*(own()-.5))/46*PI,R=2.62-h*.125-.05*own(),q=.026+.022*own(),x=cos(g)*R,y=sin(g)*R*.92+.1;m.mat(SHINE,0,0,1).col(hues[h],.95);both(m,[[x-q,y,0],[x,y-q*1.7,0],[x+q,y,0],[x,y+q*1.7,0]]);}},8192),4,80,(t,put)=>{const f=who.reduced?+(w.a>.5):softly(w.a);if(f<=.01||who.x>1e5)return;put(0,(1-f)*-.5+(who.reduced?0:.02*sin(t*9)),0,atan2(who.x-T.x,who.z-T.z),0,0,1,f);});
  T.ember(4,80,(t,put)=>{if(w.a>0&&who.x<1e5){const a=atan2(who.x-T.x,who.z-T.z);for(let h=0;h<6;h++)for(const e of [-1,1])put(e*(2.5-h*.12)*cos(a),.35,-e*(2.5-h*.12)*sin(a),7,hues[h],.16*w.a);}});}

 // ---- Letters that would rather fly ----
 all('mailbox').forEach((T,n)=>{const w=T.answer({near:9.6,far:14,up:.5,down:.4});cue(T,w,[[.55,['wings',9,.035]]]);const at=s=>{const a=n*1.3+s*1.25,r=min(2.4,s*1.1);return [sin(a)*r,1.35+.3*s+.34*s*s,.3+(1-cos(a))*r*.5];},yaw=s=>{const p=at(s),q=at(s+.05);return atan2(q[0]-p[0],q[2]-p[2]);},go=()=>w.on&&w.go&&w.since>.45&&w.since<5.4?w.since-.45:-1;
  T.act(made(m=>{m.mat(PAINT).col(P.white,.55).strut([0,0,-.12],[0,.0,.10],.035,.012);m.col(P.coral).ball(0,.02,.015,.018,.012,.018,5,3);},128),6,90,(t,put)=>{const s=go();if(s>=0)put(...at(s),yaw(s),-.35,0,1.6*clamp(s*4)*clamp((4.95-s)*2));},true);
  T.act(made(m=>{m.mat(PAINT).col(P.white,.55);both(m,[[0,0,.08],[.24,.02,-.02],[.20,0,-.10],[0,0,-.08]]);m.col(P.red);both(m,[[.16,.022,.02],[.24,.028,-.02],[.22,.022,-.06]]);},64),6,90,(t,put)=>{const s=go();if(s<0)return;const f=.75*sin(t*17),z=1.6*clamp(s*4)*clamp((4.95-s)*2);for(const e of [0,PI])put(...at(s),yaw(s)+e,e?.35:-.35,f,z);},true);});

 // ---- The stone children by the pond: somebody has put hats on them, in the moment one looked away ----
 {
  const T=prop('jizo'),w=T.answer({near:26,far:34,unseen:true,up:.02,down:.02});
  T.act(made(m=>{m.mat(PAINT,0,60,1).col(hex('d9b979')).lathe(0,0,0,[[.36,0],[.30,.045],[.14,.15],[0,.20]],16);m.col(hex('b8935a'));for(const [R,y] of [[.35,.004],[.24,.082],[.13,.158]])m.torus(0,y,0,R,.010,18,4);m.mat(PAINT).col(P.red);for(const e of [-1,1])m.strut([e*.17,.09,.02],[e*.10,-.16,.08],.010);},900),3,80,(t,put)=>{if(w.a>.5)for(let k=0;k<5;k++){const s=.8+.2*(k%2);put(-1.8+k*.9,.985*s,0,k*.7,.06*sin(k*2),.07*cos(k*3),s);}});
 }

 // ---- Birds ----
 {const birds=createBirds({answers,move,P});greenFlocks.forEach(([i,j,n],q)=>birds.flock(i*C,greenHeight(i*C,j*C),j*C,n,'sparrow',q));}
}

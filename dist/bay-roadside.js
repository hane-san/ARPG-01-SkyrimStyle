// What answers along the ways of the ruined bay (D047): lamps that come on ahead of whoever walks, a crossing that is a
// keyboard, a telephone that stops ringing just as one arrives. Everything here was left running, and is glad of company.
// Where the things stand is told by the scenery (`noted`); nothing met here is counted, listed or kept.
const {BAY_CELL:C,BAY_GROUND:G,BAY_FLOOD,bayFloods,bayHeight,bayProps}=await import('./bay-map.js'+new URL(import.meta.url).search);
const {hex,tone,PAINT,SHINE,PANEL}=await import('./bay-mesh.js'+new URL(import.meta.url).search);
const {softly}=await import('./answers.js'+new URL(import.meta.url).search);
const {clamp,mix,pose,both}=await import('./spots.js'+new URL(import.meta.url).search);
const {sin,cos,abs,min,max,hypot,floor,PI,atan2}=Math,TAU=PI*2;
// Pigeons on the squares and gulls by the water: cell, how many, which.
export const bayFlocks=Object.freeze([[23,62,7,0],[34,76,6,0],[60,72,7,0],[66,75,8,0],[74,47,6,0],[82,79,7,0],[42,56,6,1],[24,86,7,1],[95,61,5,0]]);
export function buildBayRoadside(kit){
 const {answers,noted,made,move,P,WARM,ROSE}=kit,{who}=answers;
 const GOLD=hex('ffd98a'),PALE=hex('fff1c4'),SKY=hex('a9dcff');
 // A thing with its own front: put(right, up, toward, turn, nod, lean, size), as for the hidden places.
 const place=(x,y,z,yaw=0)=>{const c=cos(yaw),d=sin(yaw),T={x,y,z,yaw,to:(u,v,w=0)=>[x+u*c+w*d,y+v,z-u*d+w*c],
  act(m,r,range,draw){move(m,x,y+1,z,r,range,(t,dr)=>draw(t,(u,v,w,a=0,b=0,q=0,s=1,k=s)=>dr(T.to(u,v,w),pose(yaw+a,b,q,s,k))));return T;},
  ember(r,range,light){answers.ember(x,z,r,(t,put)=>light(t,(u,v,w,size,col,k)=>{const [a,b,e]=T.to(u,v,w);put(a,b,e,size,col,k);}),range);return T;},
  answer:o=>answers.answer({x,z,y,...o})};return T;};
 const prop=kind=>{const p=bayProps.find(q=>q.kind===kind);return [p.x,bayHeight(p.x,p.z),p.z];};

 // ---- Lamps that nobody has mended come on ahead of the walker, one after another, and go out again behind ----
 for(const [x,y,z,c,size] of noted.unlit){const w=answers.answer({x,z,near:size>8?25:13,light:true,up:.45,down:5,voice:['click',0,.008]});
  // It takes them a moment to remember how.
  answers.ember(x,z,3,(t,put)=>{if(w.a>0)put(x,y,z+.02,size*(.7+.3*w.a),c,w.a*(w.on&&w.a<1&&!who.reduced?.45+.55*abs(sin(w.a*17)):.95));},120);}

 // ---- A crossing is a keyboard; where the paint has gone, so has the note ----
 {
  const key=made(m=>{m.mat(SHINE,0,0,1).col(hex('ffa62e'),.95).quad([-.4,0,1.8],[.4,0,1.8],[.4,0,-1.8],[-.4,0,-1.8]);},16),scale=[0,2,4,7,9,12,14,16,19];
  for(const q of noted.zebras){const has=k=>q.stripes.includes(k-4),up=scale.map((n,k)=>has(k)?n:null),T=place(q.x,0,q.z,q.along?0:PI/2),w=answers.answer({x:q.x,z:q.z,near:13,far:15,light:true,up:.2,down:.9,tune:up,beat:.105,with:'pluck',level:.05});
   T.act(key,8,95,(t,put)=>{if(w.a<=0)return;for(const k of q.stripes){const o=(q.along?1:-1)*k*1.55,s=w.since-(k+4)*w.beat,f=who.reduced?.6*w.a:w.on?s>0?max(0,1-s/1.5):0:0;if(f>0){const h=w=>{const [x,,z]=T.to(o,0,w);return bayHeight(x,z);},a=h(1.6),b=h(-1.6);put(o,(a+b)/2+.12,0,0,-atan2(a-b,3.2),0,.35+.65*softly(min(1,f*2)));}}});
   T.ember(8,95,(t,put)=>{if(w.a>0)for(const k of q.stripes){const s=w.since-(k+4)*w.beat,f=who.reduced?.3*w.a:w.on&&s>0?max(0,1-s/1.2):0,o=(q.along?1:-1)*k*1.55,[x,,z]=T.to(o,0,0);if(f>0)put(o,bayHeight(x,z)+.25+.5*(1-f),0,7,k%2?GOLD:SKY,.55*f);}});}
 }

 // ---- The telephone rings, and stops just before anybody can answer it ----
 {
  const [x,y,z]=prop('phone'),T=place(x,y,z),far=T.answer({near:27,far:30,light:true}),here=T.answer({near:9.5,far:14,light:true,up:.2,down:.6});let clock=0;
  answers.each(dt=>{if(!far.on||here.on){clock=1.7;return;}const a=clock;clock+=dt;if(clock>=2.6)clock-=2.6;for(let k=0;k<10;k++){const at=k*.075;if(a>clock?clock>at:a<at&&clock>=at)answers.say(['bell',k%2?17:14,.022],T);}});
  T.ember(4,130,(t,put)=>{const ring=far.on&&!here.on&&clock<.8;put(0,1.9,.65,ring&&!who.reduced?15+4*sin(t*60):9,hex('bfe8dc'),ring?.9:.35);if(here.on&&here.since<4)put(0,2.9,0,6,ROSE,max(0,.8-here.since*.2));});
 }

 // ---- A bird that lives in the televisions goes from one to the next ----
 {
  const rows=[...new Set(noted.screens.map(s=>s.row))],path=rows.flatMap(r=>{const l=noted.screens.filter(s=>s.row===r);return r%2?l.reverse():l;}),[x,y,z]=prop('televisions'),n=path.length,STEP=.62,w=answers.answer({x,z,y,near:13,light:true,up:1,down:1,voice:['click',0,.03]});
  const pane=made(m=>m.mat(SHINE,0,0,1).col(hex('ffe9c2'),.95).quad([-.265,-.23,0],[.265,-.23,0],[.265,.23,0],[-.265,.23,0]),16),body=made(m=>{m.mat(PAINT).col(hex('27303c'));m.fan([[-.075,0,0],[0,-.028,0],[.06,-.005,0],[.095,.012,0],[.055,.026,0],[-.02,.02,0]]);},32),wing=made(m=>{m.mat(PAINT).col(hex('27303c'));both(m,[[-.03,0,0],[.035,0,0],[-.01,.12,0]]);},32);
  const now=()=>{if(!w.go)return null;const q=w.since/STEP%(n+3),k=floor(q);return k<n?[path[k],q-k,k]:null;};
  // Its own light goes with it, so that dead sets come on for as long as it takes to cross them.
  move(pane,x,y+1.8,z,5,80,(t,dr)=>{const q=now();if(q){const [s,f]=q;if(f>.04&&f<.96)dr(s.at,pose(s.yaw));}else if(who.reduced&&w.a>0)for(const s of path)if(!s.on)dr(s.at,pose(s.yaw,0,0,max(.02,w.a)));});
  const at=(s,u,v)=>[s.at[0]+u*cos(s.yaw)+.012*sin(s.yaw),s.at[1]+v,s.at[2]-u*sin(s.yaw)+.012*cos(s.yaw)];
  const bird=(t,run)=>{const q=now();if(!q)return;const [s,f,k]=q,e=s.row%2?-1:1;run(s,e*mix(-.18,.18,f),.05*sin(f*PI)+.03*sin(k*2),e);};
  move(body,x,y+1.8,z,5,80,(t,dr)=>bird(t,(s,u,v,e)=>dr(at(s,u,v),e>0?pose(s.yaw):pose(s.yaw).map((q,k)=>k<3?-q:q))),true);
  move(wing,x,y+1.8,z,5,80,(t,dr)=>bird(t,(s,u,v)=>{const f=cos(t*17);dr(at(s,u,v),pose(s.yaw,0,0,1,abs(f)<.12?.12:f));}),true);
 }

 // ---- Vending machines: the dark one in the middle is only shy, and gives something for nothing ----
 {
  const front=made(m=>m.mat(SHINE,30,0,1).col(hex('fff3c8'),.95).quad([-.475,-.425,0],[.475,-.425,0],[.475,.425,0],[-.475,.425,0]),16),can=c=>made(m=>{m.at(0,0,0,0,1,0,PI/2);m.mat(PANEL,0,60,1).col(c).lathe(0,-.075,0,[[0,0],[.036,0],[.042,.012],[.042,.138],[.036,.15],[0,.15]],12);m.col(P.cream).lathe(0,-.02,0,[[.0428,0],[.0428,.045]],12);m.end();},512),cans=[can(P.coral),can(P.turquoise),can(P.mustard)];
  noted.vending.forEach(([x,y,z,yaw],k)=>{const T=place(x,y,z,yaw),w=T.answer({near:8.2,light:true,up:.7,down:2,voice:['click',0,.05]});
   T.act(front,3,95,(t,put)=>{if(w.a>.02&&(who.reduced||w.a>=1||sin(w.a*40)>-.2))put(-.05,1.375,-.15);});
   T.act(cans[k%3],3,95,(t,put)=>{const s=who.reduced?w.on?9:0:w.on?w.since-1.1:-1;if(s<0||s===0)return;const u=softly(clamp(s/1.7)),d=1.25*u;put(-.05+.12*sin(k*2)*u,.05,-.12+d,0,d/.042,0,1.15);});
   let told=9;answers.each(()=>{const s=w.on&&w.go?w.since:0;if(told<1.1&&s>=1.1)answers.say(['wood',5,.07],T);told=s;});
   T.ember(3,95,(t,put)=>{if(w.a>0)put(-.05,1.4,.4,8*w.a,hex('fff0c0'),.5*w.a);});});
 }

 // ---- Rides without a coin ----
 {
  const [x,y,z,yaw]=noted.panda,T=place(x,y,z,yaw),w=T.answer({near:11,up:.8,down:2.4,tune:[0,4,7,4,0,4,7,12,null,9,7,4,2,0,null,null],beat:.24,again:.6,with:'glass',level:.02});
  T.act(made(m=>{const s=1.25;m.at(0,0,0,0,s);m.mat(PAINT,30,20,1).col(P.concrete).box(0,-.1,0,1.5,.3,1);m.end();},64),2,230,(t,put)=>put(0,0,0));
  T.act(made(m=>{m.at(0,0,0,0,1.25);m.mat(PAINT,30,20,1).col(hex('efe9dc')).ball(0,1.0,0,.52,.48,.8,10,7);m.ball(0,1.62,.72,.44,.4,.4,10,7);m.col(P.ink);for(const s of [-1,1]){m.ball(s*.32,1.98,.66,.14,.14,.09,6,4);m.ball(s*.16,1.67,1.07,.1,.12,.06,6,4);m.strut([s*.36,.2,.45],[s*.34,.85,.45],.15);m.strut([s*.36,.2,-.45],[s*.34,.85,-.45],.15);}m.col(P.red).box(0,1.38,-.05,.5,.12,.5);m.end();}),3,230,(t,put)=>{const a=.13*w.a*sin(t*3.3);put(0,.12*abs(a)*3,0,0,a,.03*w.a*sin(t*1.65));});
 }
 {
  const [x,y,z]=noted.rocket,T=place(x,y,z,.6),w=T.answer({near:12,up:1.2,down:2.4,voice:['horn',12,.02]}),l=T.answer({near:12,light:true});
  T.act(made(m=>{m.mat(PAINT,60,10,1).col(P.red).lathe(0,-1.2,0,[[.3,0],[.75,.8],[.75,2.2],[.4,3.4],[0,4.1]],12);m.col(P.cream).lathe(0,.8,0,[[.78,0],[.78,.4]],12);for(let k=0;k<3;k++){const a=k/3*TAU;m.col(P.mustard);both(m,[[cos(a)*.6,-.4,sin(a)*.6],[cos(a)*1.6,-1.8,sin(a)*1.6],[cos(a)*.35,-1.2,sin(a)*.35]]);}m.mat(PANEL,0,0,1).col(hex('b8dcd4')).ball(.62,1.7,0,.35,.35,.35,8,6);}),5,300,(t,put)=>put(0,1.2+.10*w.a*(1+sin(t*2.6)),0,0,.06*w.a*sin(t*1.7),-.55+.16*w.a*sin(t*2.6)));
  T.ember(4,130,(t,put)=>{if(l.a>0)for(let k=0;k<5;k++){const f=who.reduced?k/5:(t*1.4+k/5)%1;put(-.75-.6*f,.35-.25*f+.2,.10*sin(k*3),(5+7*f)*l.a,k%2?ROSE:GOLD,.7*(1-f)*l.a);}});
 }
 {// The carousel has kept its seven horses. It takes a while to come up to speed, and longer to give up.
  const [x,y,z]=noted.carousel,T=place(x,y,z),tune=[0,4,7,12,7,4,2,5,9,14,9,5,4,7,11,16,11,7,12,7,4,0,null,null],w=T.answer({near:21,far:25,tune,beat:.27,with:'glass',level:.026,again:.27}),l=T.answer({near:21,far:25,light:true,up:1.4,down:3});let a=0,v=0;
  answers.each(dt=>{if(who.reduced){a=v=0;return;}v+=clamp((w.go?.62:0)-v,-dt*.09,dt*.16);a+=v*dt;});
  // A carved horse at the gallop: chest, neck and head, a mane, a flying tail, and the pole through its saddle.
  const horse=(c,c2)=>made(m=>{m.mat(PAINT,14,0,1).col(c,.10).ball(0,.30,.20,.23,.27,.36,10,7);m.ball(0,.30,-.28,.24,.28,.36,10,7);m.ball(0,.28,-.02,.21,.23,.40,10,6);m.strut([0,.40,.42],[0,.86,.70],.17,.105);m.strut([0,.90,.68],[0,.76,.99],.105,.062);m.ball(0,.90,.70,.10,.11,.11,8,6);m.ball(0,.755,1.0,.062,.058,.06,7,5);
   for(const e of [-1,1]){m.strut([e*.05,.97,.68],[e*.06,1.10,.70],.030,.006);for(const [z,a,b,d,f] of [[.40,-.12,.66,-.02,.50],[-.42,-.10,-.62,-.44,-.90]]){const l=e>0?1:.72;m.strut([e*.13,.18,z],[e*.14,a,b*l],.085,.050);m.strut([e*.14,a,b*l],[e*.14,d-.1*(1-l),f*l+(z>0?.02:0)],.046,.034);m.col(P.ink,.1).ball(e*.14,d-.1*(1-l),f*l,.050,.042,.055,6,4);m.col(c,.10);}}
   m.col(c2,.12);for(let k=0;k<6;k++){const u=k/5,y=.98-.50*u,z=.60-.26*u;m.ball(0,y,z-.02,.034,.080,.075,6,4);}m.path([[0,.42,-.62],[0,.46,-.82],[0,.30,-1.02],[0,.05,-1.12]],.055);m.col(P.red,.10).box(0,.50,-.10,.34,.07,.44);m.col(hex('d8b264'),.12).box(0,.55,-.30,.26,.12,.05);m.torus(0,.30,.16,.262,.018,16,4,'z');m.col(P.ink);for(const e of [-1,1])m.ball(e*.088,.92,.76,.018,.022,.020,5,4);},2048);
  [hex('efe9dc'),P.pink,P.turquoise,P.mustard].forEach((c,o)=>T.act(horse(c,[P.mustard,P.cream,P.cream,P.red][o]),4,300,(t,put)=>{for(let k=o;k<8;k+=4){if(k===5)continue;const b=k/8*TAU+a;put(cos(b)*2.5,1.1+.35*sin(k*2.4+a*4),sin(b)*2.5,-b);}}));
  T.act(made(m=>{m.mat(PAINT,20,0,1).col(hex('c9a25e'));for(let k=0;k<8;k++){const b=k/8*TAU,q=[cos(b)*2.5,.3,sin(b)*2.5];m.strut(q,[q[0],3.7,q[2]],.04);}}),4,300,(t,put)=>put(0,0,0,-a));
  T.ember(5,160,(t,put)=>{if(l.a>0)for(let k=0;k<16;k++){const b=k/16*TAU,on=who.reduced||(k+floor(t*6))%3===0;put(cos(b)*3.72,3.45,sin(b)*3.72,on?8:5,k%2?GOLD:ROSE,(on?.8:.25)*l.a);}});
 }

 // ---- Things that still keep time, or listen, or play ----
 {
  const [x,y,z]=prop('tram'),T=place(x,y,z,PI/2),w=T.answer({near:17,light:true,up:1.6,down:4,tune:[14,14],beat:.34,with:'bell',level:.05});
  // The lights go on from the front to the back, as when a driver gets in.
  T.ember(8,160,(t,put)=>{for(let k=0;k<5;k++){const f=clamp(w.a*5-k);if(f>0)for(const e of [-1,1])put(e*1.5,2.35,4.6-k*2.3,10,WARM,.34*f);}if(w.a>0){put(0,1.2,6.4,20*w.a,PALE,.8*w.a);put(0,2.6,6.3,9,WARM,.5*w.a);}});
 }
 {const [x,y,z]=prop('clock');place(x,y,z).answer({near:13,tune:[4,0,7,2,null,7,4,9,5],beat:.62,again:22,with:'bell',level:.04,light:true});}
 {// A paper aeroplane goes round the world while somebody is watching.
  const [x,y,z]=prop('globe'),T=place(x,y+4.6,z),w=T.answer({y,near:16,up:2,down:3,voice:['shimmer',-7,.03]}),at=t=>{const b=t*.85,R=3.25;return [cos(b)*R,1.2*sin(b*1.0+.6),sin(b)*R];};
  T.act(made(m=>{m.mat(PAINT,0,0,1).col(hex('fbf3df'),.15);for(const e of [-1,1])both(m,[[0,0,.36],[e*.27,.05,-.24],[0,.0,-.18]]);m.col(hex('d9cdb0'));both(m,[[0,0,.34],[0,-.10,-.22],[0,0,-.20]]);},64),5,160,(t,put)=>{if(w.a<=0)return;const p=at(t),q=at(t+.05);put(...p,atan2(q[0]-p[0],q[2]-p[2]),-1.2*(q[1]-p[1]),-.35,3*w.a);});
  T.ember(5,160,(t,put)=>{if(w.a>0)for(let k=1;k<12;k++)put(...at(t-k*.09),8-k*.5,k%2?PALE:SKY,.7*w.a*(1-k/12));});
 }
 {// It still calls home. To whoever waits a little, home answers.
  const [x,y,z]=prop('satellite'),T=place(x,y,z),w=T.answer({near:18,light:true,tune:[12,null,12,null,12,null,null,null],beat:.42,with:'glass',level:.03,again:1.2}),r=T.answer({near:14,wait:4,light:true,up:.4,down:1,voice:['shimmer',5,.045]});
  T.ember(6,200,(t,put)=>{const b=w.k>=0&&w.k<6&&w.k%2===0?max(0,1-w.hit/.5):0;put(0,2.7,0,6+12*b,hex('ff6a5a'),.3+.7*b);if(r.on&&(who.reduced||r.since<2.2))for(let k=0;k<18;k++){const f=who.reduced?.45:r.since/2.0-k*.022;if(f>0&&f<1)put(mix(22,-16,f),mix(30,13,f),-26,(10-k*.4)*sin(f*PI),k%2?PALE:SKY,(1-k/18)*.95);}});
 }
 {// The piano knows a piece as far as the last note but one.
  const [x,y,z]=prop('piano'),T=place(x,y,z,PI/2+.3),tune=[4,7,12,11,7,4,5,9,14,12,9,5,2,7,11,14,12,11,null,null],w=T.answer({near:13,wait:.6,light:true,tune,beat:.36,again:5,with:'pluck',level:.05}),key=n=>-.66+((n+3)*3%10)*.146;
  T.act(made(m=>m.mat(SHINE,20,0,1).col(hex('fff0c4'),.9).quad([-.062,0,.17],[.062,0,.17],[.062,0,-.17],[-.062,0,-.17]),16),2,60,(t,put)=>{if(w.k>=0&&w.k<18&&w.hit<.3)put(key(tune[w.k]),.858,.55);});
  T.ember(2,60,(t,put)=>{if(w.k<0||w.a<=0)return;for(let k=0;k<5;k++){const n=w.k-k;if(n<0||n>=18)continue;const s=w.hit+k*w.beat,f=s/1.9;if(f<1)put(key(tune[n])+.12*sin(s*3+n),1.0+1.3*f,.5,5,n%2?GOLD:ROSE,.8*(1-f));}});
 }
 {// The kettle is always just about to boil; for company, it does.
  const [x,y,z]=prop('kettle'),T=place(x,y,z),w=T.answer({near:10,up:2.2,down:4,voice:['breath',5,.05]}),l=T.answer({near:10,light:true,up:1.5,down:3});
  T.ember(3,95,(t,put)=>{put(0,.28,.15,8+6*l.a+(who.reduced?0:1.2*sin(t*11)),hex('ff9a5a'),.4+.4*l.a);if(w.a>0)for(let k=0;k<8;k++){const f=(t*.42+k/8)%1;put(.36+.28*f+.10*sin(t*1.7+k*2),.86+1.5*f,0,4+9*f,hex('dfe8ee'),.30*w.a*sin(f*PI));}});
 }

 // ---- Birds ----
 {
  const kinds=[[hex('8f97ad'),hex('6d7590'),hex('5fa08a')],[hex('f4f1e8'),hex('b9c3cc'),hex('f4f1e8')]],bodies=kinds.map(([c,c2,neck],o)=>made(m=>{m.mat(PAINT,0,0,1).col(c).ball(0,.13,-.01,.066,.062,.125,9,6);m.col(neck).strut([0,.15,.07],[0,.235,.105],.045,.032);m.col(c2).ball(0,.250,.118,.034,.033,.040,7,5);m.col(o?P.mustard:P.ink).strut([0,.246,.15],[0,.238,.185],.010,.003);m.col(c2);m.quad([-.035,.135,-.11],[.035,.135,-.11],[.045,.125,-.225],[-.045,.125,-.225]);m.quad([-.045,.123,-.225],[.045,.123,-.225],[.035,.13,-.11],[-.035,.13,-.11]);m.col(P.coral);for(const e of [-1,1])m.strut([e*.025,.085,0],[e*.028,0,.012],.006);},1024)),folded=kinds.map(([,c2])=>made(m=>{m.mat(PAINT,0,0,1).col(c2);for(const e of [-1,1])m.ball(e*.055,.145,-.045,.018,.045,.12,6,4);},256)),
   spread=kinds.map(([c,c2])=>made(m=>{m.mat(PAINT,0,0,1).col(c2);both(m,[[0,0,.07],[.17,.02,.055],[.34,0,-.03],[.16,0,-.075],[0,0,-.06]]);m.col(tone(c,1.05));},64));
  bayFlocks.forEach(([i,j,n,kind],q)=>{
   const x=i*C,z=j*C,y=bayHeight(x,z),w=answers.answer({x,z,near:10.5,far:17,up:2.1,down:6.5,voice:['wings',0,.09],bye:[kind?'squeal':'coo',0,.02]}),birds=[...Array(n)].map((_,k)=>{const a=k*2.4+q,r=.5+1.5*((k*5)%n)/n;return {x:cos(a)*r,z:sin(a)*r,face:a*1.7,k,late:((k*3)%n)/n*.35};}),H=kind?11:9.2;
   const fly=(b,t)=>{const u=clamp((w.a-b.late*.5)/(1-b.late*.5)),s=softly(u),a=t*(.75+.05*(b.k%3))+b.k*.55,R=5.2+1.1*sin(b.k*2.1);return [mix(x+b.x,x+cos(a)*R,s),(y+b.z*0)+H*s+(s>0?.7*sin(t*1.1+b.k)*s:0),mix(z+b.z,z+sin(a)*R,s),s,a];};
   const each=(t,run)=>{for(const b of birds){const [X,Y,Z,s,a]=fly(b,t);if(s<=0){const e=t*.9+b.k*1.9,nod=max(0,sin(e*2.3))*max(0,sin(e*.7));run(b,[X,y,Z],b.face+.5*sin(e*.21),t?.9*nod:.0,0,0);}else{const yaw=mix(b.face,-a,min(1,s*3));run(b,answers.aside([X,Y,Z]),yaw,-.35*(w.on?1-s:0),.28*s,s);}}};
   move(bodies[kind],x,y+4,z,9,kind?130:110,(t,dr)=>each(t,(b,p,yaw,nod,lean)=>dr(p,pose(yaw,nod,lean,1.4))),true);
   move(folded[kind],x,y+1,z,5,70,(t,dr)=>each(t,(b,p,yaw,nod,lean,s)=>{if(s<=0)dr(p,pose(yaw,nod,lean,1.4));}));
   move(spread[kind],x,y+4,z,9,kind?130:110,(t,dr)=>each(t,(b,p,yaw,nod,lean,s)=>{if(s<=0)return;const f=(.15+.85*(w.on?1-.55*s:.5))*sin(t*(kind?9:15)+b.k*1.3)+.15,g=kind?2:1.5,c=cos(yaw),d=sin(yaw);for(const e of [1,-1])dr([p[0],p[1]+.21,p[2]],[e*c*cos(f)*g,sin(f)*g,-e*d*cos(f)*g,0,g,0,d*g,0,c*g]);}),true);});
 }

 // ---- Two small sweepers in the covered street, who stop to let people pass ----
 for(const [o,from,to,v,c] of [[2.45,78,88,.85,P.turquoise],[-2.5,88,78,.7,P.coral]]){
  const z=60*C+o,x0=min(from,to)*C,x1=max(from,to)*C;let x=from*C,dir=from<to?1:-1,yaw=dir*PI/2,look=0,met=false,run=0;
  answers.each(dt=>{if(who.reduced)return;const d=hypot(who.x-x,who.z-z),near=d<(met?5:3.9);if(near&&!met)answers.say(['wood',12,.05],{x,z});if(!near&&met)answers.say(['click',0,.02],{x,z});met=near;look+=clamp((near?1:0)-look,-dt*1.5,dt*3);
   if(!near){x+=dir*v*dt;run+=dt;if(x>x1){x=x1;dir=-1;}if(x<x0){x=x0;dir=1;}}const want=near?atan2(who.x-x,who.z-z):dir*PI/2,q=((want-yaw+PI*3)%TAU+TAU)%TAU-PI;yaw+=clamp(q,-dt*2.6,dt*2.6);});
  const body=made(m=>{m.mat(PAINT,30,10,1).col(c).lathe(0,.06,0,[[.27,0],[.31,.06],[.31,.17],[.24,.24],[0,.25]],18);m.mat(PAINT).col(P.cream).torus(0,.17,0,.312,.018,20,4);m.col(P.ink).box(0,.12,.27,.26,.07,.07);m.mat(SHINE,30,0,2).col(hex('a8e4d8'),1);for(const e of [-1,1])m.ball(e*.06,.155,.305,.020,.020,.012,6,4);m.mat(PAINT).col(P.red).ball(0,.33,-.05,.035,.035,.035,6,4);m.strut([0,.29,-.05],[0,.33,-.05],.010);}),brush=made(m=>{m.mat(PAINT).col(P.mustard);for(let k=0;k<9;k++){const a=k/9*TAU;m.strut([0,.05,0],[cos(a)*.15,.015,sin(a)*.15],.010,.004);}},256);
  const X=(x0+x1)/2,far=(x1-x0)/2+2,h=()=>bayHeight(x,z);
  move(body,X,G+.3,z,far,95,(t,dr)=>dr([x,h()+.02*look*abs(sin(t*4)),z],pose(yaw,-.12*look,0,1.1)));
  move(brush,X,G+.3,z,far,60,(t,dr)=>{for(const e of [-1,1])dr([x+cos(yaw)*e*.24+sin(yaw)*.24,h(),z-sin(yaw)*e*.24+cos(yaw)*.24],pose(run*9*e,0,0,1.1));});
  answers.ember(X,z,far,(t,put)=>{put(x+sin(yaw)*.38,h()+.18,z+cos(yaw)*.38,2.4+2*look,hex('a8e4d8'),.4+.4*look);},60);
 }

 // ---- Where the square lies under water, every step leaves a ring ----
 {
  const wet=(x,z)=>{const i=x/C,j=z/C;return bayFloods.some(f=>f.r?hypot(i-f.i,j-f.j)<f.r-.15:i>f.i0+.15&&i<f.i1-.15&&j>f.j0+.15&&j<f.j1-.15);},rings=[];let gone=0,px=0,pz=0,side=1;
  answers.each(dt=>{for(const r of rings)r.s+=dt;while(rings.length&&rings[0].s>2.4)rings.shift();const d=hypot(who.x-px,who.z-pz);px=who.x;pz=who.z;if(who.reduced||d>3||d<.0005)return;gone+=d;if(gone<1.35)return;gone=0;if(!wet(px,pz))return;side=-side;const a=who.yaw;rings.push({x:px+cos(a)*.16*side,z:pz-sin(a)*.16*side,s:0});if(rings.length>9)rings.shift();if(side>0)answers.say(['drop',4+(rings.length*5)%8,.012],{x:px,z:pz});});
  const ring=made(m=>m.mat(SHINE,0,0,1).col(hex('e8f6ff'),.6).torus(0,0,0,1,.010,30,3),1024);
  for(const f of bayFloods){const x=(f.r?f.i:(f.i0+f.i1)/2)*C,z=(f.r?f.j:(f.j0+f.j1)/2)*C,R=(f.r?f.r:hypot(f.i1-f.i0,f.j1-f.j0)/2)*C,mine=r=>f.r?hypot(r.x-x,r.z-z)<R:abs(r.x-x)<(f.i1-f.i0)/2*C&&abs(r.z-z)<(f.j1-f.j0)/2*C;
   move(ring,x,BAY_FLOOD,z,R,R+40,(t,dr)=>{for(const r of rings)if(mine(r))for(const o of [0,.4]){const u=(r.s-o)/2;if(u>0&&u<1)dr([r.x,BAY_FLOOD+.17,r.z],pose(0,0,0,.12+1.5*u,.6*(1-u)));}});}
 }
}
